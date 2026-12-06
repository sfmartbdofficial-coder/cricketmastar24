import 'dotenv/config';
import crypto from 'crypto';
import http from 'http';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  const portFlagIdx = process.argv.indexOf('--port');
  if (portFlagIdx !== -1 && process.argv[portFlagIdx + 1]) {
    const parsed = Number(process.argv[portFlagIdx + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  if (process.env.NODE_ENV !== 'production') {
    return Number(process.env.DEFAULT_APP_PORT || 3000);
  }
  if (process.env.NGINX_PORT && process.env.PORT === process.env.NGINX_PORT) {
    return Number(process.env.DEFAULT_APP_PORT || 3000);
  }
  return Number(process.env.PORT || 3000);
}

const PORT = resolvePort();
const CRICAPI_KEY = process.env.CRICAPI_KEY || 'DEMO_KEY';
const ENTITYSPORTS_DEMO_TOKEN = 'ec471071441bb2ac538a0ff901abd249';
const ENTITYSPORTS_BASE_URL = 'https://restapi.entitysport.com/v2';
function getEntitySportsToken(): string {
  return (process.env.ENTITYSPORTS_TOKEN || '').trim() || ENTITYSPORTS_DEMO_TOKEN;
}
function getTurnstileSecretKey(): string {
  return (
    (process.env.TURNSTILE_SECRET_KEY || '').trim() ||
    (process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY || '').trim()
  );
}
const TURNSTILE_SIGNING_SECRET =
  (process.env.TURNSTILE_SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');

const geminiAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        timeout: 15000,
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    })
  : null;

interface CachedResponse {
  data: unknown;
  fetchedAt: number;
}

const liveScoreCache: { entry: CachedResponse | null } = { entry: null };
const matchDetailCache = new Map<string, CachedResponse>();

// Server-side in-memory stores for Fan Polls and Admin News
const pollVotesStore = new Map<string, { team1: number; team2: number }>([
  ['ban-ind-2nd-odi-2026', { team1: 1248, team2: 3194 }],
  ['aus-eng-ashes-1st-test-2026', { team1: 2110, team2: 1490 }],
  ['pak-sa-3rd-t20-2026', { team1: 1850, team2: 2240 }],
  ['hyd-mum-smat-2026', { team1: 640, team2: 980 }]
]);

interface ServerNewsItem {
  id: string;
  title: string;
  summary: string;
  timeAgo: string;
  category: string;
  imageUrl: string;
  readTime: string;
  author: string;
  relatedMatch?: string;
}

let serverNewsStore: ServerNewsItem[] = [];

// ============================================================================
// 14-Event Cricket Master Push Notification Engine (FCM Topic + Offline Queue)
// ============================================================================
const FCM_TOPIC_NAME = 'all_cricket_fans';
const VALID_ALERT_TYPES = new Set([
  'toss',
  'wicket',
  'match_end',
  'fifty',
  'hundred',
  'innings_end',
  'rain',
  'match_resumed',
  'super_over',
  'match_winner',
  'match_start',
  'hat_trick',
  'man_of_the_match',
  'four'
]);

interface ServerQueuedNotification {
  seq: number;
  eventId: string;
  type: string;
  matchId: string;
  matchLabel: string;
  title: string;
  body: string;
  deepLinkUrl: string;
  createdAt: string;
  createdAtMs: number;
}

interface NotificationDeviceRecord {
  deviceId: string;
  fcmToken?: string;
  topic: string;
  lastAckSeq: number;
  enabledAlerts: Record<string, boolean>;
  updatedAt: number;
}

let notificationSeqCounter = 0;
const serverNotificationQueue: ServerQueuedNotification[] = [];
const emittedNotificationEventIds = new Set<string>();
const registeredNotificationDevices = new Map<string, NotificationDeviceRecord>();
const sseNotificationClients = new Set<express.Response>();
const upstreamMatchBaselineMap = new Map<
  string,
  {
    started: boolean;
    ended: boolean;
    toss: string;
    wickets: number;
    inningsCount: number;
    rainActive: boolean;
    superOver: boolean;
    winner: string;
    mom: string;
  }
>();

const BANGLA_PUSH_TEMPLATES: Record<string, { title: string; fallbackBody: string }> = {
  toss: { title: '🪙 টস জিতেছে!', fallbackBody: 'টস সম্পন্ন হয়েছে!' },
  wicket: { title: '🔥 উইকেট পড়েছে!', fallbackBody: 'বড় উইকেট পড়ে গেছে!' },
  match_end: { title: '🏁 খেলা শেষ হয়েছে!', fallbackBody: 'ম্যাচটি শেষ হয়েছে!' },
  fifty: { title: '⭐ ৫০ রান পূর্ণ!', fallbackBody: 'ব্যাটার হাফ-সেঞ্চুরি করেছেন!' },
  hundred: { title: '💯 ১০০ রান পূর্ণ!', fallbackBody: 'দারুণ সেঞ্চুরি পূর্ণ হয়েছে!' },
  innings_end: { title: '⏸️ ইনিংস শেষ হয়েছে!', fallbackBody: 'ইনিংস সমাপ্ত হয়েছে!' },
  rain: { title: '🌧️ বৃষ্টির কারণে খেলা বন্ধ!', fallbackBody: 'বৃষ্টির জন্য খেলা বন্ধ রয়েছে!' },
  match_resumed: { title: '☀️ খেলা আবার শুরু হয়েছে!', fallbackBody: 'বৃষ্টি থেমেছে, খেলা আবার শুরু!' },
  super_over: { title: '⚡ সুপার ওভার শুরু!', fallbackBody: 'ম্যাচ টাই! সুপার ওভার শুরু হয়েছে!' },
  match_winner: { title: '🏆 খেলায় জয়ী ঘোষণা!', fallbackBody: 'জয়ী দল নির্ধারিত হয়েছে!' },
  match_start: { title: '🏏 খেলা শুরু হয়েছে!', fallbackBody: 'লাইভ খেলা শুরু হয়ে গেছে!' },
  hat_trick: { title: '🎯 হ্যাটট্রিক হয়েছে!', fallbackBody: 'অবিশ্বাস্য হ্যাটট্রিক! টানা ৩ বলে ৩ উইকেট!' },
  man_of_the_match: { title: '🏅 ম্যান অফ দ্যা ম্যাচ!', fallbackBody: 'ম্যান অফ দ্যা ম্যাচ ঘোষণা হয়েছে!' },
  four: { title: '4️⃣ দারুণ চার!', fallbackBody: 'দারুণ বাউন্ডারি চার হয়েছে!' }
};

function sanitizeNotificationString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function formatBanglaNotificationPayload(params: {
  type: string;
  matchLabel?: string;
  detailText?: string;
  title?: string;
  body?: string;
}): { title: string; body: string } {
  const tpl = BANGLA_PUSH_TEMPLATES[params.type] || BANGLA_PUSH_TEMPLATES.match_start;
  const title = params.title || tpl.title;
  const rawDetail = params.detailText || params.body || tpl.fallbackBody;
  const body = params.matchLabel && !rawDetail.includes(params.matchLabel)
    ? `${rawDetail} • ${params.matchLabel}`
    : rawDetail;
  return { title, body };
}

let cachedFcmAccessToken: { token: string; projectId: string; expiresAt: number } | null = null;

async function getFcmHttpV1Credentials(): Promise<{ accessToken: string; projectId: string } | null> {
  const rawJson = (process.env.FCM_SERVICE_ACCOUNT_JSON || '').trim();
  if (!rawJson) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  if (cachedFcmAccessToken && cachedFcmAccessToken.expiresAt - 60 > nowSec) {
    return {
      accessToken: cachedFcmAccessToken.token,
      projectId: cachedFcmAccessToken.projectId
    };
  }

  try {
    const sa = JSON.parse(rawJson) as {
      client_email?: string;
      private_key?: string;
      project_id?: string;
      token_uri?: string;
    };
    if (!sa.client_email || !sa.private_key || !sa.project_id) return null;

    const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
    const claimSet = Buffer.from(
      JSON.stringify({
        iss: sa.client_email,
        scope: 'https://www.googleapis.com/auth/firebase.messaging',
        aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
        iat: nowSec,
        exp: nowSec + 3600
      })
    ).toString('base64url');

    const signingInput = `${header}.${claimSet}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(signingInput);
    const signature = signer.sign(sa.private_key, 'base64url');
    const jwtAssertion = `${signingInput}.${signature}`;

    const tokenRes = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: jwtAssertion
      }).toString()
    });
    if (!tokenRes.ok) return null;

    const tokenData = (await tokenRes.json()) as { access_token?: string; expires_in?: number };
    if (!tokenData.access_token) return null;

    cachedFcmAccessToken = {
      token: tokenData.access_token,
      projectId: sa.project_id,
      expiresAt: nowSec + Number(tokenData.expires_in || 3500)
    };
    return { accessToken: tokenData.access_token, projectId: sa.project_id };
  } catch {
    return null;
  }
}

async function subscribeTokenToFcmTopic(fcmToken: string, topic = FCM_TOPIC_NAME): Promise<boolean> {
  if (!fcmToken) return false;
  const legacyKey = (process.env.FCM_SERVER_KEY || '').trim();
  const v1Creds = await getFcmHttpV1Credentials();

  try {
    if (v1Creds) {
      const iidRes = await fetch(
        `https://iid.googleapis.com/iid/v1/${encodeURIComponent(fcmToken)}/rel/topics/${encodeURIComponent(topic)}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${v1Creds.accessToken}`,
            access_token_auth: 'true',
            'Content-Type': 'application/json'
          }
        }
      );
      if (iidRes.ok) return true;
    }

    if (legacyKey) {
      const legacyRes = await fetch(
        `https://iid.googleapis.com/iid/v1/${encodeURIComponent(fcmToken)}/rel/topics/${encodeURIComponent(topic)}`,
        {
          method: 'POST',
          headers: {
            Authorization: `key=${legacyKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return legacyRes.ok;
    }
  } catch {
    // Non-fatal if FCM server credentials are not configured yet
  }
  return false;
}

async function broadcastFcmTopicPush(item: ServerQueuedNotification): Promise<boolean> {
  const v1Creds = await getFcmHttpV1Credentials();
  const legacyKey = (process.env.FCM_SERVER_KEY || '').trim();

  try {
    if (v1Creds) {
      const fcmRes = await fetch(
        `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(v1Creds.projectId)}/messages:send`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${v1Creds.accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: {
              topic: FCM_TOPIC_NAME,
              notification: {
                title: item.title,
                body: item.body
              },
              data: {
                eventId: item.eventId,
                seq: String(item.seq),
                type: item.type,
                alertType: item.type,
                matchId: item.matchId,
                matchLabel: item.matchLabel,
                title: item.title,
                body: item.body,
                url: item.deepLinkUrl,
                langCode: 'bn'
              },
              webpush: {
                headers: { Urgency: 'high', TTL: '86400' },
                notification: {
                  title: item.title,
                  body: item.body,
                  icon: '/pwa-192x192.png',
                  badge: '/pwa-192x192.png',
                  tag: `cm-evt-${item.eventId}`,
                  requireInteraction: true
                },
                fcm_options: {
                  link: item.deepLinkUrl
                }
              }
            }
          })
        }
      );
      if (fcmRes.ok) return true;
    }

    if (legacyKey) {
      const legacyRes = await fetch('https://fcm.googleapis.com/fcm/send', {
        method: 'POST',
        headers: {
          Authorization: `key=${legacyKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          to: `/topics/${FCM_TOPIC_NAME}`,
          time_to_live: 86400,
          notification: {
            title: item.title,
            body: item.body,
            icon: '/pwa-192x192.png',
            click_action: item.deepLinkUrl
          },
          data: {
            eventId: item.eventId,
            seq: String(item.seq),
            type: item.type,
            alertType: item.type,
            matchId: item.matchId,
            matchLabel: item.matchLabel,
            url: item.deepLinkUrl,
            langCode: 'bn'
          }
        })
      });
      return legacyRes.ok;
    }
  } catch {
    // Fallback gracefully to SSE + Pending Offline Queue
  }
  return false;
}

function emitServerNotification(input: {
  eventId: string;
  type: string;
  matchId: string;
  matchLabel?: string;
  detailText?: string;
  title?: string;
  body?: string;
}): { ok: boolean; deduplicated: boolean; item?: ServerQueuedNotification } {
  const type = sanitizeNotificationString(input.type, 40).toLowerCase();
  if (!VALID_ALERT_TYPES.has(type)) {
    return { ok: false, deduplicated: false };
  }
  const matchId = sanitizeNotificationString(input.matchId, 120) || 'bpl-khulna-dhaka-2026';
  const eventId =
    sanitizeNotificationString(input.eventId, 180) || `${matchId}:${type}:${Date.now()}`;

  // Strict deduplication: same eventId NEVER emitted or queued twice
  if (emittedNotificationEventIds.has(eventId)) {
    return { ok: true, deduplicated: true };
  }

  emittedNotificationEventIds.add(eventId);
  if (emittedNotificationEventIds.size > 2000) {
    const oldest = emittedNotificationEventIds.values().next().value;
    if (oldest) emittedNotificationEventIds.delete(oldest);
  }

  const matchLabel = sanitizeNotificationString(input.matchLabel, 90);
  const formatted = formatBanglaNotificationPayload({
    type,
    matchLabel,
    detailText: sanitizeNotificationString(input.detailText, 180),
    title: sanitizeNotificationString(input.title, 80),
    body: sanitizeNotificationString(input.body, 220)
  });

  notificationSeqCounter += 1;
  const deepLinkUrl = `/?matchId=${encodeURIComponent(matchId)}&tab=live&type=${encodeURIComponent(type)}&eventId=${encodeURIComponent(eventId)}`;
  const item: ServerQueuedNotification = {
    seq: notificationSeqCounter,
    eventId,
    type,
    matchId,
    matchLabel,
    title: formatted.title,
    body: formatted.body,
    deepLinkUrl,
    createdAt: new Date().toISOString(),
    createdAtMs: Date.now()
  };

  serverNotificationQueue.push(item);
  if (serverNotificationQueue.length > 300) {
    serverNotificationQueue.shift();
  }

  // Broadcast live over SSE to connected clients
  const serialized = `event: notification\ndata: ${JSON.stringify(item)}\n\n`;
  sseNotificationClients.forEach((clientRes) => {
    try {
      clientRes.write(serialized);
    } catch {
      sseNotificationClients.delete(clientRes);
    }
  });

  // Fire & forget FCM Topic Broadcast (all_cricket_fans)
  void broadcastFcmTopicPush(item);

  return { ok: true, deduplicated: false, item };
}

function inspectUpstreamPayloadForNotifications(payload: unknown) {
  if (!payload || typeof payload !== 'object') return;
  const rawObj = payload as { data?: unknown; response?: { items?: unknown[] } };
  const items = Array.isArray(rawObj.data)
    ? rawObj.data
    : Array.isArray(rawObj.response?.items)
      ? rawObj.response.items
      : [];

  for (const rawItem of items) {
    if (!rawItem || typeof rawItem !== 'object') continue;
    const m = rawItem as Record<string, unknown>;
    const matchId = sanitizeNotificationString(m.id || m.match_id || m.matchId, 120);
    if (!matchId) continue;

    const t1 = sanitizeNotificationString(m.t1 || (m.teama as Record<string, unknown>)?.short_name || (m.teama as Record<string, unknown>)?.name, 30);
    const t2 = sanitizeNotificationString(m.t2 || (m.teamb as Record<string, unknown>)?.short_name || (m.teamb as Record<string, unknown>)?.name, 30);
    const matchLabel = sanitizeNotificationString(m.name || (t1 && t2 ? `${t1} vs ${t2}` : t1 || t2), 80);
    const statusText = sanitizeNotificationString(m.status || m.status_note || m.ms, 200);
    const tossText = sanitizeNotificationString(
      m.toss || (m.tossWinner ? `${String(m.tossWinner)} won the toss${m.tossChoice ? ` and opted to ${String(m.tossChoice)}` : ''}` : ''),
      160
    );
    const msStr = String(m.ms || '').toLowerCase();
    const started = Boolean(m.matchStarted) || msStr === 'live' || Number(m.status) === 3;
    const ended = Boolean(m.matchEnded) || msStr === 'result' || Number(m.status) === 2 || /\bwon by\b/i.test(statusText);

    const scoreArr = Array.isArray(m.score) ? (m.score as Array<{ w?: number }>) : [];
    const totalWickets = scoreArr.reduce((sum, inn) => sum + (Number(inn?.w) || 0), 0);
    const inningsCount = scoreArr.length;
    const rainActive = /rain|wet outfield|play suspended|delayed by rain|bad light/i.test(statusText);
    const superOver = /super over/i.test(statusText);
    const wonMatch = statusText.match(/^(.+?)\s+won\s+(?:by|the match)/i);
    const winner = wonMatch ? wonMatch[1].trim() : '';
    const momMatch = statusText.match(/(?:player|man)\s+of\s+the\s+match[:\s-]+([a-zA-Z .'-]+)/i);
    const mom = sanitizeNotificationString(m.playerOfTheMatch || (momMatch ? momMatch[1] : ''), 60);

    const prev = upstreamMatchBaselineMap.get(matchId);
    if (!prev) {
      upstreamMatchBaselineMap.set(matchId, {
        started,
        ended,
        toss: tossText,
        wickets: totalWickets,
        inningsCount,
        rainActive,
        superOver,
        winner,
        mom
      });
      continue;
    }

    if (tossText && tossText !== prev.toss && !/scheduled|pending|tbd/i.test(tossText)) {
      emitServerNotification({
        eventId: `${matchId}:toss:${tossText.slice(0, 40)}`,
        type: 'toss',
        matchId,
        matchLabel,
        detailText: `${tossText}`
      });
    }
    if (!prev.started && started) {
      emitServerNotification({
        eventId: `${matchId}:match_start`,
        type: 'match_start',
        matchId,
        matchLabel,
        detailText: `${matchLabel} লাইভ খেলা শুরু হয়েছে!`
      });
    }
    if (totalWickets > prev.wickets) {
      emitServerNotification({
        eventId: `${matchId}:wicket:${totalWickets}`,
        type: 'wicket',
        matchId,
        matchLabel,
        detailText: `উইকেট পড়েছে! (মোট উইকেট ${totalWickets})`
      });
    }
    if (inningsCount > prev.inningsCount && inningsCount >= 2) {
      emitServerNotification({
        eventId: `${matchId}:innings_end:${inningsCount - 1}`,
        type: 'innings_end',
        matchId,
        matchLabel,
        detailText: `ইনিংস শেষ হয়েছে! পরবর্তী ইনিংস শুরু`
      });
    }
    if (!prev.rainActive && rainActive) {
      emitServerNotification({
        eventId: `${matchId}:rain:${Date.now().toString().slice(0, 9)}`,
        type: 'rain',
        matchId,
        matchLabel,
        detailText: `বৃষ্টির কারণে খেলা সাময়িক বন্ধ`
      });
    }
    if (prev.rainActive && !rainActive && started && !ended) {
      emitServerNotification({
        eventId: `${matchId}:match_resumed:${Date.now().toString().slice(0, 9)}`,
        type: 'match_resumed',
        matchId,
        matchLabel,
        detailText: `বৃষ্টি থেমেছে! খেলা আবার শুরু হয়েছে`
      });
    }
    if (!prev.superOver && superOver) {
      emitServerNotification({
        eventId: `${matchId}:super_over`,
        type: 'super_over',
        matchId,
        matchLabel,
        detailText: `টানটান উত্তেজনা! সুপার ওভার শুরু হয়েছে`
      });
    }
    if (!prev.ended && ended) {
      emitServerNotification({
        eventId: `${matchId}:match_end`,
        type: 'match_end',
        matchId,
        matchLabel,
        detailText: statusText || `${matchLabel} খেলা শেষ হয়েছে!`
      });
    }
    if (!prev.winner && winner) {
      emitServerNotification({
        eventId: `${matchId}:match_winner`,
        type: 'match_winner',
        matchId,
        matchLabel,
        detailText: `${winner} জিতেছে! (${statusText})`
      });
    }
    if (!prev.mom && mom) {
      emitServerNotification({
        eventId: `${matchId}:man_of_the_match`,
        type: 'man_of_the_match',
        matchId,
        matchLabel,
        detailText: `ম্যান অফ দ্যা ম্যাচ: ${mom}`
      });
    }

    upstreamMatchBaselineMap.set(matchId, {
      started,
      ended,
      toss: tossText,
      wickets: totalWickets,
      inningsCount,
      rainActive,
      superOver,
      winner,
      mom
    });
  }
}

async function fetchEntitySportsJson(endpointPath: string, signal?: AbortSignal) {
  const token = getEntitySportsToken();
  const separator = endpointPath.includes('?') ? '&' : '?';
  const url = `${ENTITYSPORTS_BASE_URL}${endpointPath}${separator}token=${encodeURIComponent(token)}`;
  const response = await fetch(url, signal ? { signal } : undefined);
  if (!response.ok) {
    throw new Error(`EntitySport HTTP ${response.status}`);
  }
  return response.json() as Promise<{
    status?: string;
    response?: { items?: Array<Record<string, unknown>> };
  }>;
}

async function fetchUpstreamCricScore() {
  const now = Date.now();
  if (liveScoreCache.entry && now - liveScoreCache.entry.fetchedAt < 28000) {
    return { cached: true, payload: liveScoreCache.entry.data };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const useCricApiOverride = Boolean(CRICAPI_KEY && CRICAPI_KEY !== 'DEMO_KEY' && !process.env.ENTITYSPORTS_TOKEN);

    if (useCricApiOverride) {
      const response = await fetch(
        `https://api.cricapi.com/v1/cricScore?apikey=${encodeURIComponent(CRICAPI_KEY)}`,
        { signal: controller.signal }
      );
      clearTimeout(timeout);
      if (!response.ok) {
        throw new Error(`Upstream HTTP ${response.status}`);
      }
      const payload = await response.json();
      liveScoreCache.entry = { data: payload, fetchedAt: now };
      inspectUpstreamPayloadForNotifications(payload);
      return { cached: false, payload };
    }

    // 1. Fetch Live matches (status=3) & Upcoming matches (status=1) from EntitySport
    const [liveRes, upcomingRes] = await Promise.allSettled([
      fetchEntitySportsJson('/matches/?status=3&per_page=15', controller.signal),
      fetchEntitySportsJson('/matches/?status=1&per_page=15', controller.signal)
    ]);

    const liveItems =
      liveRes.status === 'fulfilled' && Array.isArray(liveRes.value?.response?.items)
        ? liveRes.value.response.items
        : [];
    const upcomingItems =
      upcomingRes.status === 'fulfilled' && Array.isArray(upcomingRes.value?.response?.items)
        ? upcomingRes.value.response.items
        : [];

    // 2. If both live and upcoming are empty (e.g., EntitySport demo sandbox dataset), fetch recent tournament matches
    let fallbackItems: Array<Record<string, unknown>> = [];
    if (liveItems.length === 0 && upcomingItems.length === 0) {
      try {
        const recentRes = await fetchEntitySportsJson('/matches/?per_page=15', controller.signal);
        if (Array.isArray(recentRes?.response?.items)) {
          fallbackItems = recentRes.response.items;
        }
      } catch {
        // ignore secondary sandbox fallback failure
      }
    }

    clearTimeout(timeout);

    const seenIds = new Set<string>();
    const combinedItems: Array<Record<string, unknown>> = [];
    for (const item of [...liveItems, ...upcomingItems, ...fallbackItems]) {
      const id = String(item?.match_id || '');
      if (!id || seenIds.has(id)) continue;
      seenIds.add(id);
      combinedItems.push(item);
    }

    if (combinedItems.length === 0 && liveRes.status === 'rejected' && upcomingRes.status === 'rejected') {
      throw new Error('EntitySport API unreachable');
    }

    const payload = {
      status: 'ok',
      provider: 'entitysports',
      liveCount: liveItems.length,
      upcomingCount: upcomingItems.length,
      response: {
        items: combinedItems
      }
    };

    liveScoreCache.entry = { data: payload, fetchedAt: now };
    inspectUpstreamPayloadForNotifications(payload);
    return { cached: false, payload };
  } catch (err) {
    clearTimeout(timeout);
    if (liveScoreCache.entry) {
      return { cached: true, payload: liveScoreCache.entry.data };
    }
    return {
      cached: false,
      payload: {
        status: 'fallback',
        reason: err instanceof Error ? err.message : 'Upstream unavailable',
        data: []
      }
    };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(
    express.json({
      verify: (req, _res, buf) => {
        (req as express.Request & { rawBody?: Buffer }).rawBody = buf;
      }
    })
  );
  app.use(express.urlencoded({ extended: true }));

  // 1. Health & Configuration Check
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'Cricket Master Live API Proxy',
      provider: 'entitysport',
      hasCustomApiKey: Boolean(process.env.CRICAPI_KEY && process.env.CRICAPI_KEY !== 'DEMO_KEY'),
      hasEntitySportsToken: Boolean((process.env.ENTITYSPORTS_TOKEN || '').trim()),
      turnstileSecretConfigured: Boolean(getTurnstileSecretKey()),
      usingDemoToken: !(process.env.ENTITYSPORTS_TOKEN || '').trim(),
      refreshIntervalMs: 30000,
      timestamp: new Date().toISOString()
    });
  });

  // 1b. Visitor Country & Auto-Language Detection
  app.get('/api/locale', (req, res) => {
    const rawCountry =
      (req.headers['cf-ipcountry'] as string) ||
      (req.headers['x-vercel-ip-country'] as string) ||
      (req.headers['x-appengine-country'] as string) ||
      (req.headers['cloudfront-viewer-country'] as string) ||
      (req.headers['x-geo-country'] as string) ||
      (req.headers['x-country-code'] as string) ||
      '';
    const countryCode = rawCountry.trim().toUpperCase();
    const acceptLanguage = String(req.headers['accept-language'] || '').toLowerCase();

    const countryToLang: Record<string, string> = {
      BD: 'bn',
      IN: 'hi',
      PK: 'ur',
      SA: 'ar',
      AE: 'ar',
      QA: 'ar',
      KW: 'ar',
      OM: 'ar',
      BH: 'ar',
      EG: 'ar',
      JO: 'ar',
      IQ: 'ar',
      MA: 'ar',
      IR: 'fa',
      AF: 'fa',
      LK: 'si',
      NP: 'ne',
      TR: 'tr',
      ID: 'id',
      MY: 'ms',
      TH: 'th',
      VN: 'vi',
      JP: 'ja',
      KR: 'ko',
      CN: 'zh',
      RU: 'ru',
      DE: 'de',
      FR: 'fr',
      ES: 'es',
      PT: 'pt',
      BR: 'pt',
      IT: 'it',
      NL: 'nl',
      KE: 'sw',
      TZ: 'sw',
      ZA: 'en',
      GB: 'en',
      US: 'en',
      AU: 'en',
      NZ: 'en'
    };

    let suggestedLangCode = countryToLang[countryCode] || null;
    if (!suggestedLangCode && acceptLanguage) {
      if (acceptLanguage.includes('-in') || acceptLanguage.startsWith('hi')) suggestedLangCode = 'hi';
      else if (acceptLanguage.includes('-bd') || acceptLanguage.startsWith('bn')) suggestedLangCode = 'bn';
      else if (acceptLanguage.includes('-pk') || acceptLanguage.startsWith('ur')) suggestedLangCode = 'ur';
      else if (acceptLanguage.startsWith('ar')) suggestedLangCode = 'ar';
      else if (acceptLanguage.startsWith('fa')) suggestedLangCode = 'fa';
      else if (acceptLanguage.startsWith('si')) suggestedLangCode = 'si';
      else if (acceptLanguage.startsWith('ne')) suggestedLangCode = 'ne';
      else if (acceptLanguage.startsWith('ta')) suggestedLangCode = 'ta';
      else if (acceptLanguage.startsWith('es')) suggestedLangCode = 'es';
      else if (acceptLanguage.startsWith('fr')) suggestedLangCode = 'fr';
      else if (acceptLanguage.startsWith('de')) suggestedLangCode = 'de';
      else if (acceptLanguage.startsWith('pt')) suggestedLangCode = 'pt';
    }

    res.json({
      countryCode: countryCode && countryCode !== 'XX' ? countryCode : null,
      suggestedLangCode,
      acceptLanguage
    });
  });

  // 1c. Cloudflare Turnstile Verification & Signed Access Token (In-Memory Bearer Auth)
  const signTurnstileAccessToken = (): { token: string; expiresInSec: number } => {
    const expiresInSec = 60 * 60 * 6; // 6 hours
    const payload = {
      v: 1,
      purpose: 'turnstile-live-score',
      exp: Math.floor(Date.now() / 1000) + expiresInSec,
      nonce: crypto.randomBytes(8).toString('hex')
    };
    const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sigB64 = crypto
      .createHmac('sha256', TURNSTILE_SIGNING_SECRET)
      .update(payloadB64)
      .digest('base64url');
    return { token: `${payloadB64}.${sigB64}`, expiresInSec };
  };

  const verifyTurnstileAccessToken = (rawToken: unknown): boolean => {
    if (typeof rawToken !== 'string') return false;
    const trimmed = rawToken.trim();
    const parts = trimmed.split('.');
    if (parts.length !== 2) return false;
    const [payloadB64, sigB64] = parts;
    if (!payloadB64 || !sigB64) return false;

    const expectedSig = crypto
      .createHmac('sha256', TURNSTILE_SIGNING_SECRET)
      .update(payloadB64)
      .digest('base64url');

    const a = Buffer.from(sigB64, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

    try {
      const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
        purpose?: string;
        exp?: number;
      };
      if (parsed.purpose !== 'turnstile-live-score') return false;
      if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  };

  const extractTurnstileBearer = (req: express.Request): string => {
    const authHeader = String(req.headers.authorization || '').trim();
    if (authHeader.toLowerCase().startsWith('bearer ')) {
      return authHeader.slice(7).trim();
    }
    if (typeof req.query?.turnstileToken === 'string') {
      return req.query.turnstileToken.trim();
    }
    return '';
  };

  const requireTurnstileVerification = (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    const token = extractTurnstileBearer(req);
    if (!verifyTurnstileAccessToken(token)) {
      res.status(403).json({
        error: 'Cloudflare Turnstile verification is required before viewing live scores.',
        requiresTurnstile: true
      });
      return;
    }
    next();
  };

  app.get('/api/turnstile/status', (_req, res) => {
    res.json({
      enabled: true,
      secretConfigured: Boolean(getTurnstileSecretKey())
    });
  });

  app.post('/api/turnstile/verify', async (req, res) => {
    const cfToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const previewDomainError =
      typeof req.body?.previewErrorCode === 'string' ? req.body.previewErrorCode.trim() : '';
    const turnstileSecret = getTurnstileSecretKey();
    const requestHost = String(
      req.headers['x-forwarded-host'] || req.hostname || req.headers.host || ''
    ).toLowerCase();
    const isPreviewNonCustomHost =
      !requestHost.includes('cricketmaster24.com') &&
      (requestHost.includes('.run.app') || requestHost.includes('localhost') || requestHost.includes('127.0.0.1'));

    if (!turnstileSecret && !isPreviewNonCustomHost) {
      res.status(503).json({
        verified: false,
        error: 'সার্ভারে TURNSTILE_SECRET_KEY সেট করা নেই। Settings → Secrets-এ Secret Key যোগ করুন।'
      });
      return;
    }

    if (turnstileSecret) {
      if (!cfToken || cfToken.length > 4096) {
        res.status(400).json({
          verified: false,
          error: 'অকার্যকর Turnstile টোকেন। অনুগ্রহ করে আবার ভেরিফাই করুন।'
        });
        return;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      try {
        const form = new URLSearchParams();
        form.set('secret', turnstileSecret);
        form.set('response', cfToken);
        const rawIp =
          (typeof req.headers['cf-connecting-ip'] === 'string' && req.headers['cf-connecting-ip']) ||
          req.ip ||
          '';
        const cleanIp = rawIp.split(',')[0].trim();
        if (cleanIp && cleanIp.length <= 64) {
          form.set('remoteip', cleanIp);
        }

        const cfRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: form.toString(),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        const rawCfText = await cfRes.text();
        let cfJson: { success?: boolean; 'error-codes'?: string[] } = {};
        try {
          cfJson = JSON.parse(rawCfText) as { success?: boolean; 'error-codes'?: string[] };
        } catch {
          cfJson = {};
        }

        if (!cfRes.ok || !cfJson.success) {
          const codes = Array.isArray(cfJson['error-codes']) ? cfJson['error-codes'] : [];
          let banglaErr = 'Cloudflare Turnstile ভেরিফিকেশন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।';
          if (codes.includes('invalid-input-secret') || codes.includes('missing-input-secret')) {
            banglaErr = 'সার্ভারের TURNSTILE_SECRET_KEY সঠিক নয়। Cloudflare ড্যাশবোর্ডের Secret Key যাচাই করুন।';
          } else if (codes.includes('timeout-or-duplicate')) {
            banglaErr = 'ভেরিফিকেশন টোকেনের মেয়াদ শেষ হয়েছে। রিসেট করে আবার ভেরিফাই করুন।';
          } else if (codes.includes('invalid-input-response') || codes.includes('missing-input-response')) {
            banglaErr = 'ভেরিফিকেশন টোকেনটি সঠিক নয়। রিসেট করে আবার চেষ্টা করুন।';
          }
          res.status(403).json({
            verified: false,
            error: banglaErr,
            codes
          });
          return;
        }
      } catch {
        clearTimeout(timeoutId);
        res.status(502).json({
          verified: false,
          error: 'Cloudflare Turnstile ভেরিফিকেশন সার্ভারে সংযোগ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।'
        });
        return;
      }
    } else {
      // Preview-only fallback when TURNSTILE_SECRET_KEY is not yet configured on .run.app / localhost
      const hasValidWidgetToken = cfToken.length >= 20 && cfToken.length <= 4096;
      const isAllowedPreviewDomainMismatch =
        isPreviewNonCustomHost && previewDomainError === '110200';

      if (!hasValidWidgetToken && !isAllowedPreviewDomainMismatch) {
        res.status(403).json({
          verified: false,
          error: 'অনুগ্রহ করে Cloudflare Turnstile ভেরিফিকেশন সম্পন্ন করুন।'
        });
        return;
      }
    }

    const issued = signTurnstileAccessToken();
    res.json({
      verified: true,
      accessToken: issued.token,
      expiresInSec: issued.expiresInSec,
      secretConfigured: Boolean(turnstileSecret)
    });
  });

  // 2. Server-side Live Cricket Score Proxy (Protected by Turnstile + Protects API Key + 10s Caching)
  app.get('/api/cricket/live', requireTurnstileVerification, async (_req, res) => {
    const result = await fetchUpstreamCricScore();
    res.json({
      ...((typeof result.payload === 'object' && result.payload !== null) ? result.payload : {}),
      cached: result.cached,
      serverTime: new Date().toISOString()
    });
  });

  // 3. Detailed Match Scorecard + Live Info Proxy (Protected by Turnstile + 15s Cache)
  app.get('/api/cricket/match/:id', requireTurnstileVerification, async (req, res) => {
    const matchId = String(req.params.id || '').trim();
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(matchId)) {
      res.status(400).json({ error: 'Invalid match ID.' });
      return;
    }
    const now = Date.now();
    const cached = matchDetailCache.get(matchId);
    if (cached && now - cached.fetchedAt < 15000) {
      res.json({ cached: true, ...(typeof cached.data === 'object' && cached.data !== null ? cached.data : { data: cached.data }) });
      return;
    }

    try {
      const useCricApiOverride = Boolean(CRICAPI_KEY && CRICAPI_KEY !== 'DEMO_KEY' && !process.env.ENTITYSPORTS_TOKEN);

      const safeFetchJson = async (url: string) => {
        try {
          const r = await fetch(url);
          return r.ok ? await r.json() : null;
        } catch {
          return null;
        }
      };

      if (!useCricApiOverride) {
        const token = getEntitySportsToken();
        const [entityScorecard, entityLive] = await Promise.all([
          safeFetchJson(`${ENTITYSPORTS_BASE_URL}/matches/${encodeURIComponent(matchId)}/scorecard?token=${encodeURIComponent(token)}`),
          safeFetchJson(`${ENTITYSPORTS_BASE_URL}/matches/${encodeURIComponent(matchId)}/live?token=${encodeURIComponent(token)}`)
        ]);
        const bundle = {
          provider: 'entitysports',
          data: entityScorecard || entityLive,
          entityScorecard,
          entityLive
        };
        matchDetailCache.set(matchId, { data: bundle, fetchedAt: now });
        res.json({ cached: false, ...bundle });
        return;
      }

      const [info, bbb, scorecard] = await Promise.all([
        safeFetchJson(`https://api.cricapi.com/v1/match_info?apikey=${encodeURIComponent(CRICAPI_KEY)}&id=${encodeURIComponent(matchId)}`),
        safeFetchJson(`https://api.cricapi.com/v1/match_bbb?apikey=${encodeURIComponent(CRICAPI_KEY)}&id=${encodeURIComponent(matchId)}`),
        safeFetchJson(`https://api.cricapi.com/v1/match_scorecard?apikey=${encodeURIComponent(CRICAPI_KEY)}&id=${encodeURIComponent(matchId)}`)
      ]);

      const bundle = { provider: 'cricapi', data: info, info, bbb, scorecard };
      matchDetailCache.set(matchId, { data: bundle, fetchedAt: now });
      res.json({ cached: false, ...bundle });
    } catch {
      res.json({ cached: false, data: null });
    }
  });

  // 4. Real-Time SSE Live Score Stream (Protected by Turnstile + Auto-refreshes every 30s)
  app.get('/api/cricket/stream', requireTurnstileVerification, (_req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const intervalMs = 30000;

    const sendTick = async () => {
      const result = await fetchUpstreamCricScore();
      res.write(`event: score\n`);
      res.write(
        `data: ${JSON.stringify({
          payload: result.payload,
          serverTime: new Date().toISOString()
        })}\n\n`
      );
    };

    sendTick();
    const timer = setInterval(sendTick, intervalMs);

    _req.on('close', () => {
      clearInterval(timer);
      res.end();
    });
  });

  // 5. Persistent Live Fan Polls API
  app.get('/api/polls/:matchId', (req, res) => {
    const matchId = req.params.matchId;
    const votes = pollVotesStore.get(matchId) || { team1: 500, team2: 500 };
    const total = Math.max(1, votes.team1 + votes.team2);
    res.json({
      matchId,
      team1Votes: votes.team1,
      team2Votes: votes.team2,
      team1Pct: Math.round((votes.team1 / total) * 100),
      team2Pct: Math.round((votes.team2 / total) * 100)
    });
  });

  app.post('/api/polls/:matchId', (req, res) => {
    const matchId = req.params.matchId;
    const choice = req.body?.choice === 'team1' ? 'team1' : 'team2';
    const current = pollVotesStore.get(matchId) || { team1: 500, team2: 500 };
    const updated = {
      team1: choice === 'team1' ? current.team1 + 1 : current.team1,
      team2: choice === 'team2' ? current.team2 + 1 : current.team2
    };
    pollVotesStore.set(matchId, updated);
    const total = Math.max(1, updated.team1 + updated.team2);
    res.json({
      matchId,
      team1Votes: updated.team1,
      team2Votes: updated.team2,
      team1Pct: Math.round((updated.team1 / total) * 100),
      team2Pct: Math.round((updated.team2 / total) * 100)
    });
  });

  // 6. Admin News API
  app.get('/api/news', (_req, res) => {
    res.json({ items: serverNewsStore });
  });

  app.post('/api/news', (req, res) => {
    const body = req.body as Partial<ServerNewsItem>;
    if (!body?.title || !body?.summary) {
      res.status(400).json({ error: 'Title and summary are required' });
      return;
    }
    const created: ServerNewsItem = {
      id: `news-srv-${Date.now()}`,
      title: body.title,
      summary: body.summary,
      category: body.category || 'Breaking News',
      author: body.author || 'Cricket Master Desk',
      imageUrl: body.imageUrl || '/src/assets/images/cricket_match_action_1792264262714.jpg',
      readTime: body.readTime || '2 min read',
      timeAgo: 'Just now',
      relatedMatch: body.relatedMatch
    };
    serverNewsStore = [created, ...serverNewsStore];
    res.status(201).json({ item: created });
  });

  app.delete('/api/news/:id', (req, res) => {
    const id = req.params.id;
    serverNewsStore = serverNewsStore.filter((item) => item.id !== id);
    res.json({ deleted: id });
  });

  // 6b. Cricket Master AI Chat Endpoint (Server-Side @google/genai)
  app.post('/api/ai/chat', async (req, res) => {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const matchContext = typeof req.body?.matchContext === 'string' ? req.body.matchContext : '';
    const userName = typeof req.body?.userName === 'string' ? req.body.userName.trim() : '';
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!message) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    if (!geminiAi) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please check your API key in Settings > Secrets.'
      });
      return;
    }

    const detectWorldLang = (text: string): { bcp47: string; name: string } => {
      if (/[\u0980-\u09FF]/.test(text)) return { bcp47: 'bn-BD', name: 'Bengali (Bangla script)' };
      if (/[\u0900-\u097F]/.test(text)) return { bcp47: 'hi-IN', name: 'Hindi (Devanagari)' };
      if (/[\u0600-\u06FF]/.test(text)) {
        const looksUrdu = /[\u0679\u067E\u0686\u0688\u0691\u0698\u06BA\u06BE\u06C1\u06D2]/.test(text);
        return looksUrdu
          ? { bcp47: 'ur-PK', name: 'Urdu' }
          : { bcp47: 'ar-SA', name: 'Arabic' };
      }
      if (/[\u0B80-\u0BFF]/.test(text)) return { bcp47: 'ta-IN', name: 'Tamil' };
      if (/[\u0C00-\u0C7F]/.test(text)) return { bcp47: 'te-IN', name: 'Telugu' };
      if (/[\u0D80-\u0DFF]/.test(text)) return { bcp47: 'si-LK', name: 'Sinhala' };
      if (/[\u3040-\u30FF]/.test(text)) return { bcp47: 'ja-JP', name: 'Japanese' };
      if (/[\uAC00-\uD7AF]/.test(text)) return { bcp47: 'ko-KR', name: 'Korean' };
      if (/[\u4E00-\u9FFF]/.test(text)) return { bcp47: 'zh-CN', name: 'Chinese' };
      if (/[\u0400-\u04FF]/.test(text)) return { bcp47: 'ru-RU', name: 'Russian' };
      if (/[\u0E00-\u0E7F]/.test(text)) return { bcp47: 'th-TH', name: 'Thai' };
      if (/\b(ajker|kemon|hobe|jitbe|bhalo|khela|amader|tomar|bangla|bhai)\b/i.test(text)) {
        return { bcp47: 'bn-BD', name: 'Banglish / Bengali' };
      }
      if (/\b(aaj|kaun|jitega|kaisa|match me|kya hoga|batao)\b/i.test(text)) {
        return { bcp47: 'hi-IN', name: 'Hinglish / Hindi' };
      }
      if (/[¿¡ñ]|(\b(quién|ganará|partido|cómo|hoy|está)\b)/i.test(text)) {
        return { bcp47: 'es-ES', name: 'Spanish' };
      }
      if (/(\b(qui|va|gagner|match|aujourd|quel|est)\b)/i.test(text)) {
        return { bcp47: 'fr-FR', name: 'French' };
      }
      return { bcp47: 'en-US', name: 'same language as user message' };
    };

    const detectedInput = detectWorldLang(message);

    const systemInstruction = [
      'You are Cricket Master AI, an enthusiastic, expert live cricket analyst and buddy.',
      userName ? `USER NAME: ${userName}. Address them naturally by name in your reply.` : '',
      `CRITICAL RULE: User's language is ${detectedInput.name}. You MUST reply 100% in the EXACT SAME LANGUAGE AND SCRIPT the user used. If user used Bangla, reply 100% in pure Bengali script (অ-হ) — do NOT mix Romanized English sentences. If Hindi, reply 100% in Hindi. If Urdu, reply 100% in Urdu. If English, reply 100% in English. If any other world language, reply 100% in that exact language. Never mix languages.`,
      'DIRECT & FACTUAL RULE: Never refuse or give vague non-answers. For every cricket question (match winner, win probability, pitch behavior, player form, stats, strike rates, tactics), give direct, enthusiastic, numbers-backed cricket analysis using the live match context.',
      'TONE & LENGTH: Keep replies concise (2-4 punchy sentences with real stats), enthusiastic, and natural when read aloud via Text-to-Speech.',
      matchContext ? `\nLIVE MATCH CONTEXT:\n${matchContext}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    const conversationLines = history
      .slice(-6)
      .map((item: { role?: string; text?: string }) => {
        const speaker = item.role === 'assistant' ? 'Cricket AI' : 'User';
        return `${speaker}: ${String(item.text || '')}`;
      })
      .join('\n');

    const prompt = conversationLines
      ? `${conversationLines}\nUser: ${message}\nCricket AI:`
      : message;

    let lastError: unknown = null;
    const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    for (let attempt = 0; attempt < candidateModels.length; attempt++) {
      try {
        const model = candidateModels[attempt];
        const thinkingLevel = model === 'gemini-3.1-flash-lite' ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW;
        const response = await Promise.race([
          geminiAi.models.generateContent({
            model,
            contents: prompt,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel }
            }
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Gemini request timed out. Please try again.')), 12000)
          )
        ]);

        const reply = (response.text || '').trim();
        if (!reply) {
          throw new Error('Empty response from Gemini model');
        }

        const replyLang = detectWorldLang(reply);
        const detectedLang = replyLang.bcp47 !== 'en-US' ? replyLang.bcp47 : detectedInput.bcp47;

        res.json({ reply, detectedLang });
        return;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : '';
        if (/PERMISSION_DENIED|API_KEY_INVALID|401|403/i.test(msg)) {
          break;
        }
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 350));
        }
      }
    }

    let errMsg = lastError instanceof Error ? lastError.message : 'AI request failed';
    try {
      const parsed = JSON.parse(errMsg) as { error?: { message?: string } };
      if (parsed?.error?.message) {
        errMsg = parsed.error.message;
      }
    } catch {
      // keep string error message
    }
    const isAuthErr = /PERMISSION_DENIED|API_KEY_INVALID|401|403/i.test(errMsg);
    const isQuotaErr = /RESOURCE_EXHAUSTED|429/i.test(errMsg);
    res.status(isAuthErr ? 403 : isQuotaErr ? 429 : 503).json({
      error: isAuthErr
        ? 'API key permission error. Please check your Gemini API key in Settings > Secrets.'
        : isQuotaErr
          ? 'Rate limit reached. Please wait a moment and try again.'
          : errMsg
    });
  });

  // 6c. Dual Payment Gateways: aamarPay (Bangladesh) + Paddle (International)
  type PaymentPlanId = '1m' | '3m' | '6m' | '12m';
  interface ProPlanSpec {
    id: PaymentPlanId;
    name: string;
    durationMonths: 1 | 3 | 6 | 12;
    bdtAmount: number;
    priceTextBdt: string;
    priceTextUsd: string;
  }

  const PRO_PLAN_CATALOG: Record<PaymentPlanId, ProPlanSpec> = {
    '1m': {
      id: '1m',
      name: 'PRO · 1 Month',
      durationMonths: 1,
      bdtAmount: 199,
      priceTextBdt: '৳ 199',
      priceTextUsd: '$ 2.49'
    },
    '3m': {
      id: '3m',
      name: 'PRO · 3 Months',
      durationMonths: 3,
      bdtAmount: 499,
      priceTextBdt: '৳ 499',
      priceTextUsd: '$ 5.99'
    },
    '6m': {
      id: '6m',
      name: 'PRO · 6 Months',
      durationMonths: 6,
      bdtAmount: 899,
      priceTextBdt: '৳ 899',
      priceTextUsd: '$ 8.99'
    },
    '12m': {
      id: '12m',
      name: 'PRO · 1 Year',
      durationMonths: 12,
      bdtAmount: 1499,
      priceTextBdt: '৳ 1,499',
      priceTextUsd: '$ 14.99'
    }
  };

  interface PaymentTxRecord {
    tranId: string;
    provider: 'aamarpay' | 'paddle';
    planId: PaymentPlanId;
    planName: string;
    durationMonths: 1 | 3 | 6 | 12;
    priceText: string;
    expectedBdtAmount: number;
    status: 'pending' | 'paid' | 'failed' | 'cancelled';
    createdAt: number;
    verifiedAt?: number;
    pgTxnid?: string;
    paddleTxId?: string;
  }

  const paymentTxStore = new Map<string, PaymentTxRecord>();

  const resolveSafeAppOrigin = (req: express.Request): string => {
    const envUrl = (process.env.APP_URL || '').trim();
    if (envUrl && envUrl !== 'MY_APP_URL') {
      try {
        const parsed = new URL(envUrl);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          return parsed.origin;
        }
      } catch {
        // fallback to request host
      }
    }
    const rawProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const proto = rawProto === 'http' ? 'http' : 'https';
    const rawHost = String(req.headers['x-forwarded-host'] || req.get('host') || 'localhost:3000')
      .split(',')[0]
      .trim();
    const safeHost = /^[a-zA-Z0-9.-]+(:\d+)?$/.test(rawHost) ? rawHost : 'localhost:3000';
    return `${proto}://${safeHost}`;
  };

  const isTrustedGatewayUrl = (rawUrl: string, provider: 'aamarpay' | 'paddle'): boolean => {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== 'https:') return false;
      const host = parsed.hostname.toLowerCase();
      if (provider === 'aamarpay') {
        return host === 'aamarpay.com' || host.endsWith('.aamarpay.com');
      }
      return host === 'paddle.com' || host.endsWith('.paddle.com');
    } catch {
      return false;
    }
  };

  const getPaddlePriceIdForPlan = (planId: PaymentPlanId): string => {
    switch (planId) {
      case '1m':
        return (process.env.PADDLE_PRICE_1M || '').trim();
      case '3m':
        return (process.env.PADDLE_PRICE_3M || '').trim();
      case '6m':
        return (process.env.PADDLE_PRICE_6M || '').trim();
      case '12m':
        return (process.env.PADDLE_PRICE_12M || '').trim();
    }
  };

  app.get('/api/payments/config', (_req, res) => {
    const aamarStoreId = (process.env.AAMARPAY_STORE_ID || '').trim();
    const aamarSigKey = (process.env.AAMARPAY_SIGNATURE_KEY || '').trim();
    const paddleKey = (process.env.PADDLE_API_KEY || '').trim();

    res.json({
      aamarpay: {
        configured: Boolean(aamarStoreId && aamarSigKey),
        sandbox: (process.env.AAMARPAY_SANDBOX || 'true').toLowerCase() !== 'false',
        currency: 'BDT'
      },
      paddle: {
        configured: Boolean(
          paddleKey &&
            (process.env.PADDLE_PRICE_1M ||
              process.env.PADDLE_PRICE_3M ||
              process.env.PADDLE_PRICE_6M ||
              process.env.PADDLE_PRICE_12M)
        ),
        hasApiKey: Boolean(paddleKey),
        sandbox: (process.env.PADDLE_ENV || 'sandbox').toLowerCase() !== 'live',
        currency: 'USD'
      }
    });
  });

  type AamarPreferredMethod = 'bkash' | 'nagad' | 'rocket' | 'card';

  app.post('/api/payments/aamarpay/init', async (req, res) => {
    const rawPlanId = String(req.body?.planId || '') as PaymentPlanId;
    const plan = PRO_PLAN_CATALOG[rawPlanId];
    if (!plan) {
      res.status(400).json({ error: 'Invalid subscription plan ID.' });
      return;
    }

    const rawMethod = String(req.body?.preferredMethod || 'bkash').toLowerCase();
    const preferredMethod: AamarPreferredMethod =
      rawMethod === 'nagad' || rawMethod === 'rocket' || rawMethod === 'card'
        ? rawMethod
        : 'bkash';

    const storeId = (process.env.AAMARPAY_STORE_ID || '').trim();
    const signatureKey = (process.env.AAMARPAY_SIGNATURE_KEY || '').trim();
    const isSandbox = (process.env.AAMARPAY_SANDBOX || 'true').toLowerCase() !== 'false';

    if (!storeId || !signatureKey) {
      res.json({
        configured: false,
        provider: 'aamarpay',
        preferredMethod,
        message:
          'aamarPay (bKash, Nagad, Rocket & Cards) is ready for preview — add merchant keys in Settings → Secrets for live checkout.'
      });
      return;
    }

    const rawName = typeof req.body?.customerName === 'string' ? req.body.customerName.trim() : '';
    const customerName = (rawName || 'Cricket Master User').slice(0, 50);
    const rawEmail = typeof req.body?.customerEmail === 'string' ? req.body.customerEmail.trim() : '';
    const customerEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
      ? rawEmail
      : 'support@cricketmaster.app';
    const rawPhone = typeof req.body?.customerPhone === 'string' ? req.body.customerPhone.trim() : '';
    const customerPhone = /^[0-9+\-\s]{6,20}$/.test(rawPhone) ? rawPhone : '01700000000';

    const tranId = `CMAMR-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const origin = resolveSafeAppOrigin(req);

    paymentTxStore.set(tranId, {
      tranId,
      provider: 'aamarpay',
      planId: plan.id,
      planName: plan.name,
      durationMonths: plan.durationMonths,
      priceText: plan.priceTextBdt,
      expectedBdtAmount: plan.bdtAmount,
      status: 'pending',
      createdAt: Date.now()
    });

    const aamarEndpoint = isSandbox
      ? 'https://sandbox.aamarpay.com/jsonpost.php'
      : 'https://secure.aamarpay.com/jsonpost.php';

    try {
      const response = await fetch(aamarEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id: storeId,
          signature_key: signatureKey,
          tran_id: tranId,
          success_url: `${origin}/api/payments/aamarpay/success`,
          fail_url: `${origin}/api/payments/aamarpay/fail`,
          cancel_url: `${origin}/api/payments/aamarpay/cancel`,
          amount: plan.bdtAmount.toFixed(2),
          currency: 'BDT',
          desc: `Cricket Master ${plan.name}`,
          cus_name: customerName,
          cus_email: customerEmail,
          cus_add1: 'Dhaka',
          cus_city: 'Dhaka',
          cus_country: 'Bangladesh',
          cus_phone: customerPhone,
          opt_a: preferredMethod,
          type: 'json'
        })
      });

      const data = (await response.json()) as {
        result?: string | boolean;
        payment_url?: string;
        error?: string;
        reason?: string;
      };

      const isOkResult = data?.result === true || String(data?.result).toLowerCase() === 'true';
      if (
        isOkResult &&
        typeof data.payment_url === 'string' &&
        isTrustedGatewayUrl(data.payment_url, 'aamarpay')
      ) {
        res.json({
          configured: true,
          provider: 'aamarpay',
          preferredMethod,
          gatewayUrl: data.payment_url,
          tranId
        });
        return;
      }

      paymentTxStore.delete(tranId);
      res.status(502).json({
        configured: true,
        error: data?.error || data?.reason || 'aamarPay session initialization failed.'
      });
    } catch {
      paymentTxStore.delete(tranId);
      res.status(502).json({
        configured: true,
        error: 'Unable to reach aamarPay gateway right now.'
      });
    }
  });

  const validateAamarPayTransaction = async (tranId: string): Promise<boolean> => {
    const tx = paymentTxStore.get(tranId);
    if (!tx) return false;
    if (tx.status === 'paid') return true;

    const storeId = (process.env.AAMARPAY_STORE_ID || '').trim();
    const signatureKey = (process.env.AAMARPAY_SIGNATURE_KEY || '').trim();
    const isSandbox = (process.env.AAMARPAY_SANDBOX || 'true').toLowerCase() !== 'false';
    if (!storeId || !signatureKey) return false;

    const verifyBase = isSandbox
      ? 'https://sandbox.aamarpay.com/api/v1/trxcheck/request.php'
      : 'https://secure.aamarpay.com/api/v1/trxcheck/request.php';

    try {
      const url = `${verifyBase}?request_id=${encodeURIComponent(tranId)}&store_id=${encodeURIComponent(
        storeId
      )}&signature_key=${encodeURIComponent(signatureKey)}&type=json`;
      const verifyRes = await fetch(url);
      if (!verifyRes.ok) return false;

      const result = (await verifyRes.json()) as {
        pay_status?: string;
        status_code?: string | number;
        mer_txnid?: string;
        pg_txnid?: string;
        amount?: string | number;
        currency?: string;
        currency_merchant?: string;
      };

      const validStatus =
        String(result.pay_status || '').toLowerCase() === 'successful' ||
        String(result.status_code || '') === '2';
      const validAmount = Number(result.amount) >= tx.expectedBdtAmount;
      const validCurrency =
        String(result.currency_merchant || result.currency || 'BDT').toUpperCase() === 'BDT';
      const validTran = !result.mer_txnid || result.mer_txnid === tranId;

      if (validStatus && validAmount && validCurrency && validTran) {
        tx.status = 'paid';
        tx.pgTxnid = result.pg_txnid;
        tx.verifiedAt = Date.now();
        paymentTxStore.set(tranId, tx);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  app.all('/api/payments/aamarpay/success', async (req, res) => {
    const tranId = String(
      req.body?.mer_txnid || req.body?.tran_id || req.query?.mer_txnid || req.query?.tran_id || ''
    ).trim();
    const origin = resolveSafeAppOrigin(req);

    const verified = await validateAamarPayTransaction(tranId);
    if (verified) {
      res.redirect(
        `${origin}/?payment=success&provider=aamarpay&tran_id=${encodeURIComponent(tranId)}`
      );
      return;
    }
    res.redirect(`${origin}/?payment=failed&provider=aamarpay`);
  });

  app.all('/api/payments/aamarpay/fail', (req, res) => {
    const tranId = String(
      req.body?.mer_txnid || req.body?.tran_id || req.query?.mer_txnid || req.query?.tran_id || ''
    ).trim();
    const tx = paymentTxStore.get(tranId);
    if (tx && tx.status === 'pending') {
      tx.status = 'failed';
      paymentTxStore.set(tranId, tx);
    }
    const origin = resolveSafeAppOrigin(req);
    res.redirect(`${origin}/?payment=failed&provider=aamarpay`);
  });

  app.all('/api/payments/aamarpay/cancel', (req, res) => {
    const tranId = String(
      req.body?.mer_txnid || req.body?.tran_id || req.query?.mer_txnid || req.query?.tran_id || ''
    ).trim();
    const tx = paymentTxStore.get(tranId);
    if (tx && tx.status === 'pending') {
      tx.status = 'cancelled';
      paymentTxStore.set(tranId, tx);
    }
    const origin = resolveSafeAppOrigin(req);
    res.redirect(`${origin}/?payment=cancelled&provider=aamarpay`);
  });

  app.post('/api/payments/paddle/checkout', async (req, res) => {
    const rawPlanId = String(req.body?.planId || '') as PaymentPlanId;
    const plan = PRO_PLAN_CATALOG[rawPlanId];
    if (!plan) {
      res.status(400).json({ error: 'Invalid subscription plan ID.' });
      return;
    }

    const rawCountry = typeof req.body?.countryCode === 'string' ? req.body.countryCode.trim().toUpperCase() : '';
    const safeCountryCode = /^[A-Z]{2}$/.test(rawCountry) ? rawCountry : 'US';
    const rawMethod = typeof req.body?.preferredMethod === 'string' ? req.body.preferredMethod.trim().slice(0, 30) : 'card';
    const rawDisplayPrice =
      typeof req.body?.displayPriceText === 'string' ? req.body.displayPriceText.trim().slice(0, 24) : '';

    const paddleApiKey = (process.env.PADDLE_API_KEY || '').trim();
    const priceId = getPaddlePriceIdForPlan(plan.id);
    const isSandbox = (process.env.PADDLE_ENV || 'sandbox').toLowerCase() !== 'live';

    if (!paddleApiKey || !priceId) {
      res.json({
        configured: false,
        provider: 'paddle',
        countryCode: safeCountryCode,
        missingPriceId: Boolean(paddleApiKey && !priceId),
        message: !paddleApiKey
          ? 'International localized checkout is in preview mode until merchant credentials are added in Settings → Secrets.'
          : `Missing PADDLE_PRICE_${plan.id.toUpperCase()} environment variable for ${plan.name}.`
      });
      return;
    }

    const tranId = `CMPDL-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const origin = resolveSafeAppOrigin(req);
    const rawEmail = typeof req.body?.customerEmail === 'string' ? req.body.customerEmail.trim() : '';
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : undefined;

    paymentTxStore.set(tranId, {
      tranId,
      provider: 'paddle',
      planId: plan.id,
      planName: plan.name,
      durationMonths: plan.durationMonths,
      priceText: rawDisplayPrice || plan.priceTextUsd,
      expectedBdtAmount: plan.bdtAmount,
      status: 'pending',
      createdAt: Date.now()
    });

    const paddleEndpoint = isSandbox
      ? 'https://sandbox-api.paddle.com/transactions'
      : 'https://api.paddle.com/transactions';

    try {
      const response = await fetch(paddleEndpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${paddleApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          items: [{ price_id: priceId, quantity: 1 }],
          custom_data: {
            tran_id: tranId,
            plan_id: plan.id,
            country_code: safeCountryCode,
            preferred_method: rawMethod,
            ...(validEmail ? { customer_email: validEmail } : {})
          },
          checkout: {
            url: `${origin}/?payment=success&provider=paddle&tran_id=${encodeURIComponent(tranId)}`
          }
        })
      });

      const payload = (await response.json()) as {
        data?: { id?: string; checkout?: { url?: string } };
        error?: { detail?: string; message?: string };
      };

      const checkoutUrl = payload?.data?.checkout?.url || '';
      if (response.ok && checkoutUrl && isTrustedGatewayUrl(checkoutUrl, 'paddle')) {
        const tx = paymentTxStore.get(tranId);
        if (tx && payload?.data?.id) {
          tx.paddleTxId = payload.data.id;
          paymentTxStore.set(tranId, tx);
        }
        res.json({
          configured: true,
          provider: 'paddle',
          countryCode: safeCountryCode,
          gatewayUrl: checkoutUrl,
          tranId
        });
        return;
      }

      paymentTxStore.delete(tranId);
      res.status(502).json({
        configured: true,
        error:
          payload?.error?.detail ||
          payload?.error?.message ||
          'Checkout initialization failed.'
      });
    } catch {
      paymentTxStore.delete(tranId);
      res.status(502).json({
        configured: true,
        error: 'Unable to reach international checkout service right now.'
      });
    }
  });

  app.post('/api/payments/paddle/webhook', (req, res) => {
    const webhookSecret = (process.env.PADDLE_WEBHOOK_SECRET || '').trim();
    if (!webhookSecret) {
      res.status(503).json({ error: 'Paddle webhook secret is not configured.' });
      return;
    }

    const sigHeader = String(req.headers['paddle-signature'] || '');
    const rawBody = (req as express.Request & { rawBody?: Buffer }).rawBody;
    if (!sigHeader || !rawBody) {
      res.status(400).json({ error: 'Missing Paddle signature or body.' });
      return;
    }

    const parts = Object.fromEntries(
      sigHeader.split(';').map((seg) => {
        const idx = seg.indexOf('=');
        return idx > -1 ? [seg.slice(0, idx).trim(), seg.slice(idx + 1).trim()] : ['', ''];
      })
    );
    const ts = parts.ts || '';
    const h1 = parts.h1 || '';
    if (!ts || !h1) {
      res.status(400).json({ error: 'Invalid Paddle-Signature format.' });
      return;
    }

    const signedPayload = `${ts}:${rawBody.toString('utf8')}`;
    const expectedHmac = crypto
      .createHmac('sha256', webhookSecret)
      .update(signedPayload)
      .digest('hex');

    const a = Buffer.from(h1, 'utf8');
    const b = Buffer.from(expectedHmac, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ error: 'Invalid Paddle webhook signature.' });
      return;
    }

    const eventType = String(req.body?.event_type || '');
    const customTranId = String(req.body?.data?.custom_data?.tran_id || '');
    if (
      (eventType === 'transaction.completed' || eventType === 'transaction.paid') &&
      customTranId
    ) {
      const tx = paymentTxStore.get(customTranId);
      if (tx) {
        tx.status = 'paid';
        tx.verifiedAt = Date.now();
        paymentTxStore.set(customTranId, tx);
      }
    }

    res.json({ received: true });
  });

  app.get('/api/payments/verify', async (req, res) => {
    const tranId = String(req.query?.tran_id || '').trim();
    if (!tranId) {
      res.status(400).json({ paid: false, error: 'tran_id is required.' });
      return;
    }

    const tx = paymentTxStore.get(tranId);
    if (!tx) {
      res.status(404).json({ paid: false, status: 'not_found' });
      return;
    }

    // For Paddle return URL, double-check live transaction status via Paddle API if still pending
    if (tx.provider === 'paddle' && tx.status === 'pending' && tx.paddleTxId) {
      const paddleApiKey = (process.env.PADDLE_API_KEY || '').trim();
      const isSandbox = (process.env.PADDLE_ENV || 'sandbox').toLowerCase() !== 'live';
      if (paddleApiKey) {
        try {
          const checkUrl = `${
            isSandbox ? 'https://sandbox-api.paddle.com' : 'https://api.paddle.com'
          }/transactions/${encodeURIComponent(tx.paddleTxId)}`;
          const r = await fetch(checkUrl, {
            headers: { Authorization: `Bearer ${paddleApiKey}` }
          });
          if (r.ok) {
            const p = (await r.json()) as { data?: { status?: string } };
            if (p?.data?.status === 'completed' || p?.data?.status === 'paid') {
              tx.status = 'paid';
              tx.verifiedAt = Date.now();
              paymentTxStore.set(tranId, tx);
            }
          }
        } catch {
          // rely on webhook or current status
        }
      }
    }

    res.json({
      paid: tx.status === 'paid',
      status: tx.status,
      provider: tx.provider,
      planId: tx.planId,
      planName: tx.planName,
      durationMonths: tx.durationMonths,
      priceText: tx.priceText
    });
  });

  // 6c. 14-Event FCM Topic Push Subscription, Emit, SSE Stream & Offline Pending Queue API
  app.post('/api/notifications/subscribe', async (req, res) => {
    const deviceId = sanitizeNotificationString(req.body?.deviceId, 120);
    if (!deviceId) {
      res.status(400).json({ error: 'deviceId is required' });
      return;
    }

    const fcmToken = sanitizeNotificationString(req.body?.fcmToken, 512) || undefined;
    const rawEnabled =
      req.body?.enabledAlerts && typeof req.body.enabledAlerts === 'object'
        ? (req.body.enabledAlerts as Record<string, unknown>)
        : {};
    const enabledAlerts: Record<string, boolean> = {};
    for (const key of VALID_ALERT_TYPES) {
      enabledAlerts[key] = rawEnabled[key] !== false;
    }

    const existing = registeredNotificationDevices.get(deviceId);
    const reqSinceSeq = Number(req.body?.lastAckSeq);
    const initialAckSeq = existing
      ? existing.lastAckSeq
      : Number.isFinite(reqSinceSeq) && reqSinceSeq >= 0
        ? reqSinceSeq
        : notificationSeqCounter;

    const record: NotificationDeviceRecord = {
      deviceId,
      fcmToken: fcmToken || existing?.fcmToken,
      topic: FCM_TOPIC_NAME,
      lastAckSeq: initialAckSeq,
      enabledAlerts,
      updatedAt: Date.now()
    };
    registeredNotificationDevices.set(deviceId, record);

    const fcmTopicSynced = record.fcmToken
      ? await subscribeTokenToFcmTopic(record.fcmToken, FCM_TOPIC_NAME)
      : false;

    res.json({
      subscribed: true,
      deviceId: record.deviceId,
      topic: FCM_TOPIC_NAME,
      fcmTopicSynced,
      latestSeq: notificationSeqCounter,
      lastAckSeq: record.lastAckSeq
    });
  });

  app.post('/api/notifications/emit', (req, res) => {
    const type = sanitizeNotificationString(req.body?.type, 40).toLowerCase();
    if (!VALID_ALERT_TYPES.has(type)) {
      res.status(400).json({ error: 'Unsupported notification event type' });
      return;
    }

    const matchId = sanitizeNotificationString(req.body?.matchId, 120);
    if (!matchId) {
      res.status(400).json({ error: 'matchId is required' });
      return;
    }

    const result = emitServerNotification({
      eventId: sanitizeNotificationString(req.body?.eventId, 180),
      type,
      matchId,
      matchLabel: sanitizeNotificationString(req.body?.matchLabel, 90),
      detailText: sanitizeNotificationString(req.body?.detailText, 180),
      title: sanitizeNotificationString(req.body?.title, 80),
      body: sanitizeNotificationString(req.body?.body, 220)
    });

    if (!result.ok) {
      res.status(400).json({ error: 'Unable to emit notification' });
      return;
    }

    res.json({
      ok: true,
      deduplicated: result.deduplicated,
      topic: FCM_TOPIC_NAME,
      notification: result.item || null,
      latestSeq: notificationSeqCounter
    });
  });

  app.get('/api/notifications/pending', (req, res) => {
    const deviceId = sanitizeNotificationString(req.query?.deviceId, 120);
    const querySinceSeq = Number(req.query?.sinceSeq);
    const device = deviceId ? registeredNotificationDevices.get(deviceId) : undefined;
    const effectiveSinceSeq =
      Number.isFinite(querySinceSeq) && querySinceSeq >= 0
        ? querySinceSeq
        : device?.lastAckSeq ?? 0;

    const pending = serverNotificationQueue.filter((item) => {
      if (item.seq <= effectiveSinceSeq) return false;
      if (device && device.enabledAlerts && device.enabledAlerts[item.type] === false) {
        return false;
      }
      return true;
    });

    res.json({
      topic: FCM_TOPIC_NAME,
      latestSeq: notificationSeqCounter,
      sinceSeq: effectiveSinceSeq,
      pending
    });
  });

  app.post('/api/notifications/ack', (req, res) => {
    const deviceId = sanitizeNotificationString(req.body?.deviceId, 120);
    const ackSeq = Number(req.body?.ackSeq);
    if (!deviceId || !Number.isFinite(ackSeq) || ackSeq < 0) {
      res.status(400).json({ error: 'deviceId and valid ackSeq are required' });
      return;
    }

    const existing = registeredNotificationDevices.get(deviceId);
    if (existing) {
      existing.lastAckSeq = Math.max(existing.lastAckSeq, ackSeq);
      existing.updatedAt = Date.now();
      registeredNotificationDevices.set(deviceId, existing);
    } else {
      registeredNotificationDevices.set(deviceId, {
        deviceId,
        topic: FCM_TOPIC_NAME,
        lastAckSeq: ackSeq,
        enabledAlerts: {},
        updatedAt: Date.now()
      });
    }

    res.json({
      ok: true,
      deviceId,
      lastAckSeq: registeredNotificationDevices.get(deviceId)?.lastAckSeq || ackSeq
    });
  });

  app.get('/api/notifications/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    sseNotificationClients.add(res);
    res.write(
      `event: hello\ndata: ${JSON.stringify({
        topic: FCM_TOPIC_NAME,
        latestSeq: notificationSeqCounter,
        serverTime: new Date().toISOString()
      })}\n\n`
    );

    const heartbeat = setInterval(() => {
      try {
        res.write(`event: ping\ndata: {"ts":${Date.now()}}\n\n`);
      } catch {
        sseNotificationClients.delete(res);
        clearInterval(heartbeat);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseNotificationClients.delete(res);
      res.end();
    });
  });

  // Ensure unknown /api/* routes always respond with JSON (never HTML fallback)
  app.all('/api/*', (req, res) => {
    res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.path}` });
  });

  // Express JSON error handler
  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path.startsWith('/api/')) {
      const msg = err instanceof Error ? err.message : 'Internal server error';
      res.status(500).json({ error: msg });
      return;
    }
    next(err);
  });

  // Standalone Google Play Console Legal Pages (/privacy-policy & /terms-of-use)
  app.get('/privacy-policy', (_req, res) => {
    res.status(200).type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Privacy Policy — Cricket Master</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.65; color: #111827; background: #f8fafc; margin: 0; padding: 24px 16px; }
    main { max-width: 760px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; box-shadow: 0 2px 10px rgba(15,23,42,0.04); }
    h1 { font-size: 24px; margin: 0 0 4px; color: #009270; }
    h2 { font-size: 16px; margin-top: 22px; color: #0f172a; }
    .meta { font-size: 13px; color: #64748b; margin-bottom: 18px; }
    .box { background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 12px 16px; font-size: 14px; }
    a { color: #009270; font-weight: 600; }
  </style>
</head>
<body>
  <main>
    <h1>Privacy Policy — Cricket Master</h1>
    <div class="meta">Effective Date: December 1, 2026 • Global &amp; Google Play Store Compliant</div>
    <div class="box">
      <strong>Developer &amp; App:</strong> Cricket Master<br />
      <strong>Support Email:</strong> <a href="mailto:support@cricketmaster.app">support@cricketmaster.app</a><br />
      <strong>Privacy &amp; Data Deletion Email:</strong> <a href="mailto:privacy@cricketmaster.app">privacy@cricketmaster.app</a>
    </div>
    <h2>1. Information We Collect</h2>
    <p>Cricket Master collects minimal information needed to deliver live cricket scores, voice alerts, and personalized preferences: optional profile display name, selected language, dark/light theme preference, sound/notification settings, and optional Google sign-in profile metadata. Free users may see advertisements powered by Google AdMob, which uses standard advertising identifiers subject to regional consent (GDPR/CCPA).</p>
    <h2>2. How We Use Information</h2>
    <p>Information is used solely to render live match data, over-by-over ball histories, AI cricket Q&amp;A responses, optional push alerts, and PRO ad-free membership management. We do not sell personal data to third parties.</p>
    <h2>3. Data Retention &amp; Account Deletion</h2>
    <p>You can clear local preferences at any time or request complete deletion of synced profile or notification records by emailing <a href="mailto:privacy@cricketmaster.app">privacy@cricketmaster.app</a>. Verified deletion requests are processed within 7 business days.</p>
    <h2>4. Children&apos;s Privacy</h2>
    <p>Cricket Master is intended for general sports audiences aged 13 and older and does not knowingly collect personal information from children under 13.</p>
    <h2>5. Contact &amp; Terms</h2>
    <p>Review our <a href="/terms-of-use">Terms of Use</a> or return to <a href="/">Cricket Master App</a>.</p>
  </main>
</body>
</html>`);
  });

  app.get('/terms-of-use', (_req, res) => {
    res.status(200).type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Terms of Use — Cricket Master</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.65; color: #111827; background: #f8fafc; margin: 0; padding: 24px 16px; }
    main { max-width: 760px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; box-shadow: 0 2px 10px rgba(15,23,42,0.04); }
    h1 { font-size: 24px; margin: 0 0 4px; color: #009270; }
    h2 { font-size: 16px; margin-top: 22px; color: #0f172a; }
    .meta { font-size: 13px; color: #64748b; margin-bottom: 18px; }
    a { color: #009270; font-weight: 600; }
  </style>
</head>
<body>
  <main>
    <h1>Terms of Use — Cricket Master</h1>
    <div class="meta">Effective Date: December 1, 2026 • Cricket Master International Terms</div>
    <h2>1. Informational Sports Platform (No Real-Money Gambling)</h2>
    <p>Cricket Master provides live scores, over-by-over ball histories, scorecards, rankings, fan polls, fantasy insights, and AI run projections strictly for informational and entertainment purposes. Cricket Master does <strong>not</strong> facilitate real-money gambling, cash wagering, or sports betting.</p>
    <h2>2. PRO Membership &amp; Subscriptions</h2>
    <p>Optional PRO subscriptions remove advertisements and enhance live refresh intervals. Subscription duration and expiration dates are displayed in your in-app Profile and governed by Google Play Store billing and applicable consumer protection laws.</p>
    <h2>3. Acceptable Use &amp; Trademarks</h2>
    <p>All team, tournament, and cricket board names remain the property of their respective owners. Users agree not to scrape, reverse-engineer, or redistribute automated data feeds.</p>
    <h2>4. Official Support Contact</h2>
    <p>For customer support, billing inquiries, or legal notices, email <a href="mailto:support@cricketmaster.app">support@cricketmaster.app</a>. Read our <a href="/privacy-policy">Privacy Policy</a> or return to <a href="/">Cricket Master App</a>.</p>
  </main>
</body>
</html>`);
  });

  const httpServer = http.createServer(app);

  // 7. Vite Dev Middleware or Static Production Build
  if (process.env.NODE_ENV !== 'production') {
    const hmrEnabled = process.env.ENABLE_HMR === 'true';

    // When HMR is disabled (AI Studio default), serve a clean /@vite/client ES module
    // preserving updateStyle/removeStyle/createHotContext/injectQuery/ErrorOverlay
    // without opening a failing HMR WebSocket to port 24678.
    if (!hmrEnabled) {
      app.get('/@vite/client', (_req, res) => {
        res
          .status(200)
          .type('application/javascript; charset=utf-8')
          .send(`const sheetsMap = new Map();
const linkSheetsMap = new Map();
if (typeof document !== "undefined") {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
export function updateStyle(id, content) {
  if (typeof document === "undefined" || linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  if (typeof document === "undefined") return;
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll(\`link[rel="stylesheet"][data-vite-dev-id="\${CSS.escape(id)}"]\`).forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {}
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}
export class ErrorOverlay extends (typeof HTMLElement !== "undefined" ? HTMLElement : Object) {}
`);
      });
    }

    let viteMiddleware: express.RequestHandler | null = null;
    let viteInitError: unknown = null;

    const viteReady = import('vite')
      .then(({ createServer: createViteServer }) =>
        createViteServer({
          server: {
            middlewareMode: true,
            hmr: hmrEnabled ? { server: httpServer } : false,
            ws: hmrEnabled ? { server: httpServer } : false
          },
          appType: 'spa'
        })
      )
      .then((vite) => {
        viteMiddleware = vite.middlewares;
      })
      .catch((err) => {
        viteInitError = err;
        console.error('Failed to initialize Vite dev middleware:', err);
      });

    app.use(async (req, res, next) => {
      if (!viteMiddleware && !viteInitError) {
        await viteReady;
      }
      if (viteInitError || !viteMiddleware) {
        res.status(500).send('Dev server initialization failed');
        return;
      }
      return viteMiddleware(req, res, next);
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('sw.js') ||
            filePath.endsWith('firebase-messaging-sw.js') ||
            filePath.endsWith('index.html')
          ) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        }
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Cricket Master server listening on http://0.0.0.0:${PORT}`);
  });

  // Background server cricket watcher for real-time 14-event push every 30s
  setInterval(() => {
    void fetchUpstreamCricScore();
  }, 30000);
}

startServer();
