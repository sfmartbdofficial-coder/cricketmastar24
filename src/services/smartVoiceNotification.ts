import { getBcp47ForLangCode } from '../data/languages';
import { getFirstName } from './userProfile';
import { cricketAudio } from '../utils/audio';

export const FCM_CRICKET_TOPIC = 'all_cricket_fans';

export const ALL_SMART_ALERT_TYPES = [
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
] as const;

export type SmartAlertType = (typeof ALL_SMART_ALERT_TYPES)[number];

export interface SmartAlertPrefs {
  tossAlert: boolean;
  wicketAlert: boolean;
  matchEndAlert: boolean;
  fiftyAlert: boolean;
  hundredAlert: boolean;
  inningsEndAlert: boolean;
  rainAlert: boolean;
  matchResumedAlert: boolean;
  superOverAlert: boolean;
  matchWinnerAlert: boolean;
  matchStartAlert: boolean;
  hatTrickAlert: boolean;
  manOfTheMatchAlert: boolean;
  fourAlert: boolean;
  voiceEnabled: boolean;
}

export type SmartAlertToggleKey = Exclude<keyof SmartAlertPrefs, 'voiceEnabled'>;

export const DEFAULT_SMART_ALERT_PREFS: SmartAlertPrefs = {
  tossAlert: true,
  wicketAlert: true,
  matchEndAlert: true,
  fiftyAlert: true,
  hundredAlert: true,
  inningsEndAlert: true,
  rainAlert: true,
  matchResumedAlert: true,
  superOverAlert: true,
  matchWinnerAlert: true,
  matchStartAlert: true,
  hatTrickAlert: true,
  manOfTheMatchAlert: true,
  fourAlert: true,
  voiceEnabled: true
};

export const ALERT_TYPE_TO_PREF_KEY: Record<SmartAlertType, SmartAlertToggleKey> = {
  toss: 'tossAlert',
  wicket: 'wicketAlert',
  match_end: 'matchEndAlert',
  fifty: 'fiftyAlert',
  hundred: 'hundredAlert',
  innings_end: 'inningsEndAlert',
  rain: 'rainAlert',
  match_resumed: 'matchResumedAlert',
  super_over: 'superOverAlert',
  match_winner: 'matchWinnerAlert',
  match_start: 'matchStartAlert',
  hat_trick: 'hatTrickAlert',
  man_of_the_match: 'manOfTheMatchAlert',
  four: 'fourAlert'
};

export interface CricketAlertEventMeta {
  id: SmartAlertType;
  prefKey: SmartAlertToggleKey;
  orderBn: string;
  emoji: string;
  labelBn: string;
  descBn: string;
  labelEn: string;
  sampleDetailBn: string;
}

export const CRICKET_ALERT_EVENTS: CricketAlertEventMeta[] = [
  {
    id: 'toss',
    prefKey: 'tossAlert',
    orderBn: '১',
    emoji: '🪙',
    labelBn: 'কে টস জিতছে',
    descBn: 'টস জেতার সাথে সাথে কে ব্যাট/বোলিং নিলো জানাবে',
    labelEn: 'Toss Winner',
    sampleDetailBn: 'বাংলাদেশ টসে জিতে আগে ব্যাট করবে'
  },
  {
    id: 'wicket',
    prefKey: 'wicketAlert',
    orderBn: '২',
    emoji: '🔥',
    labelBn: 'উইকেট পড়লে',
    descBn: 'প্রতিটি উইকেট পতনের তাৎক্ষণিক খবর',
    labelEn: 'Wicket Fallen',
    sampleDetailBn: 'বড় উইকেট পড়ে গেছে!'
  },
  {
    id: 'match_end',
    prefKey: 'matchEndAlert',
    orderBn: '৩',
    emoji: '🏁',
    labelBn: 'খেলা শেষ হইলে',
    descBn: 'ম্যাচ সমাপ্ত হওয়ার সাথে সাথে নোটিফিকেশন',
    labelEn: 'Match Ended',
    sampleDetailBn: 'ম্যাচটি শেষ হয়েছে'
  },
  {
    id: 'fifty',
    prefKey: 'fiftyAlert',
    orderBn: '৪',
    emoji: '⭐',
    labelBn: '৫০ হইলে',
    descBn: 'ব্যাটার হাফ-সেঞ্চুরি পূর্ণ করলে অ্যালার্ট',
    labelEn: 'Half-Century (50)',
    sampleDetailBn: 'মেহেদী হাসান মিরাজ ৫০ রান পূর্ণ করেছেন'
  },
  {
    id: 'hundred',
    prefKey: 'hundredAlert',
    orderBn: '৫',
    emoji: '💯',
    labelBn: '১০০ হইলে',
    descBn: 'ব্যাটার সেঞ্চুরি পূর্ণ করলে অ্যালার্ট',
    labelEn: 'Century (100)',
    sampleDetailBn: 'দারুণ সেঞ্চুরি! ১০০ রান পূর্ণ'
  },
  {
    id: 'innings_end',
    prefKey: 'inningsEndAlert',
    orderBn: '৬',
    emoji: '⏸️',
    labelBn: 'ইনিংস শেষ হইলে',
    descBn: '১ম ইনিংস শেষ ও টার্গেট আপডেট',
    labelEn: 'Innings Break',
    sampleDetailBn: '১ম ইনিংস শেষ হয়েছে, লক্ষ্য ১৬৯ রান'
  },
  {
    id: 'rain',
    prefKey: 'rainAlert',
    orderBn: '৭',
    emoji: '🌧️',
    labelBn: 'বৃষ্টি হইলে',
    descBn: 'বৃষ্টির কারণে খেলা সাময়িক বন্ধ হলে জানাবে',
    labelEn: 'Rain Delay',
    sampleDetailBn: 'বৃষ্টির কারণে খেলা আপাতত বন্ধ'
  },
  {
    id: 'match_resumed',
    prefKey: 'matchResumedAlert',
    orderBn: '৮',
    emoji: '☀️',
    labelBn: 'খেলা বন্ধ আবার শুরু হইলে',
    descBn: 'বৃষ্টি বা বিরতির পর খেলা পুনরায় শুরু হলে জানাবে',
    labelEn: 'Play Resumed',
    sampleDetailBn: 'বৃষ্টি থেমেছে, খেলা আবার শুরু হয়েছে'
  },
  {
    id: 'super_over',
    prefKey: 'superOverAlert',
    orderBn: '৯',
    emoji: '⚡',
    labelBn: 'সুপার ওভার',
    descBn: 'ম্যাচ টাই হয়ে সুপার ওভার শুরু হলে অ্যালার্ট',
    labelEn: 'Super Over',
    sampleDetailBn: 'ম্যাচ টাই! সুপার ওভার শুরু হয়েছে'
  },
  {
    id: 'match_winner',
    prefKey: 'matchWinnerAlert',
    orderBn: '১০',
    emoji: '🏆',
    labelBn: 'খেলায় কে জিতছে',
    descBn: 'ম্যাচ জয়ী দল ও ফলাফল জানাবে',
    labelEn: 'Match Winner',
    sampleDetailBn: 'খুলনা ৫ উইকেটে জিতেছে!'
  },
  {
    id: 'match_start',
    prefKey: 'matchStartAlert',
    orderBn: '১১',
    emoji: '🏏',
    labelBn: 'খেলা শুরু হইলে',
    descBn: '১ম বলের সাথে সাথে লাইভ ম্যাচ শুরু হওয়ার খবর',
    labelEn: 'Match Started',
    sampleDetailBn: 'ম্যাচের প্রথম বল শুরু হয়ে গেছে!'
  },
  {
    id: 'hat_trick',
    prefKey: 'hatTrickAlert',
    orderBn: '১২',
    emoji: '🎯',
    labelBn: 'হ্যাটট্রিক হইলে',
    descBn: 'বোলার টানা ৩ বলে ৩ উইকেট নিলে অ্যালার্ট',
    labelEn: 'Hat-Trick',
    sampleDetailBn: 'মুস্তাফিজের অবিশ্বাস্য হ্যাটট্রিক!'
  },
  {
    id: 'man_of_the_match',
    prefKey: 'manOfTheMatchAlert',
    orderBn: '১৩',
    emoji: '🏅',
    labelBn: 'ম্যান অফ দ্যা ম্যাচ',
    descBn: 'ম্যাচ সেরা খেলোয়াড়ের নাম ঘোষণা হলে জানাবে',
    labelEn: 'Man of the Match',
    sampleDetailBn: 'ম্যান অফ দ্যা ম্যাচ: মেহেদী হাসান মিরাজ'
  },
  {
    id: 'four',
    prefKey: 'fourAlert',
    orderBn: '১৪',
    emoji: '4️⃣',
    labelBn: 'খেলায় ৪ হইলে',
    descBn: 'বাউন্ডারি চার মারার সাথে সাথে অ্যালার্ট',
    labelEn: 'Boundary (4)',
    sampleDetailBn: 'দারুণ কভার ড্রাইভে ৪ রান!'
  }
];

const SMART_ALERT_PREFS_KEY = 'cm_smart_alert_prefs_v2';
const LEGACY_PREFS_KEY = 'cm_smart_alert_prefs_v1';
const SEEN_EVENT_IDS_KEY = 'cm_seen_notification_events_v1';
const LAST_ACK_SEQ_KEY = 'cm_notification_last_ack_seq_v1';
const DEVICE_ID_KEY = 'cm_push_device_id_v1';

const IDB_NAME = 'cm_smart_alerts_db';
const IDB_VERSION = 2;
const IDB_STORE = 'config';
const IDB_SEEN_STORE = 'seen_events';
const IDB_KEY = 'user_alert_state';

export interface SyncedSmartAlertState extends SmartAlertPrefs {
  deviceId: string;
  userName: string;
  langCode: string;
  bcp47: string;
  fcmToken?: string;
  topic: string;
  lastAckSeq: number;
  updatedAt: string;
}

export function isValidSmartAlertType(raw: unknown): raw is SmartAlertType {
  return typeof raw === 'string' && (ALL_SMART_ALERT_TYPES as readonly string[]).includes(raw);
}

export function normalizeSmartAlertType(raw: unknown): SmartAlertType {
  const cleaned = String(raw || '').trim().toLowerCase();
  if (isValidSmartAlertType(cleaned)) return cleaned;
  return 'match_start';
}

export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `cm_${crypto.randomUUID()}`
        : `cm_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return `cm_ephemeral_${Date.now()}`;
  }
}

export function getLastAckSeq(): number {
  try {
    const raw = localStorage.getItem(LAST_ACK_SEQ_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function setLastAckSeq(seq: number): void {
  try {
    if (!Number.isFinite(seq) || seq < 0) return;
    const prev = getLastAckSeq();
    if (seq > prev) {
      localStorage.setItem(LAST_ACK_SEQ_KEY, String(seq));
    }
  } catch {
    // ignore storage quota errors
  }
}

function readSeenEventList(): string[] {
  try {
    const raw = localStorage.getItem(SEEN_EVENT_IDS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function hasSeenNotificationEvent(eventId?: string | null): boolean {
  if (!eventId) return false;
  return readSeenEventList().includes(eventId);
}

export function markNotificationEventSeen(eventId?: string | null): boolean {
  if (!eventId) return true;
  const list = readSeenEventList();
  if (list.includes(eventId)) return false;
  const updated = [eventId, ...list].slice(0, 350);
  try {
    localStorage.setItem(SEEN_EVENT_IDS_KEY, JSON.stringify(updated));
  } catch {
    // ignore quota errors
  }

  // Also record inside IndexedDB so SW & Tab share exact dedupe state
  if (typeof indexedDB !== 'undefined') {
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
        if (!db.objectStoreNames.contains(IDB_SEEN_STORE)) db.createObjectStore(IDB_SEEN_STORE);
      };
      req.onsuccess = () => {
        try {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_SEEN_STORE)) {
            db.close();
            return;
          }
          const tx = db.transaction(IDB_SEEN_STORE, 'readwrite');
          tx.objectStore(IDB_SEEN_STORE).put(Date.now(), eventId);
          tx.oncomplete = () => db.close();
          tx.onerror = () => db.close();
        } catch {
          // ignore
        }
      };
    } catch {
      // ignore
    }
  }

  return true;
}

export function loadSmartAlertPrefs(): SmartAlertPrefs {
  try {
    const raw = localStorage.getItem(SMART_ALERT_PREFS_KEY) || localStorage.getItem(LEGACY_PREFS_KEY);
    if (!raw) return DEFAULT_SMART_ALERT_PREFS;
    const parsed = JSON.parse(raw) as Partial<SmartAlertPrefs>;
    return {
      tossAlert: parsed.tossAlert !== undefined ? Boolean(parsed.tossAlert) : true,
      wicketAlert: parsed.wicketAlert !== undefined ? Boolean(parsed.wicketAlert) : true,
      matchEndAlert: parsed.matchEndAlert !== undefined ? Boolean(parsed.matchEndAlert) : true,
      fiftyAlert: parsed.fiftyAlert !== undefined ? Boolean(parsed.fiftyAlert) : true,
      hundredAlert: parsed.hundredAlert !== undefined ? Boolean(parsed.hundredAlert) : true,
      inningsEndAlert: parsed.inningsEndAlert !== undefined ? Boolean(parsed.inningsEndAlert) : true,
      rainAlert: parsed.rainAlert !== undefined ? Boolean(parsed.rainAlert) : true,
      matchResumedAlert: parsed.matchResumedAlert !== undefined ? Boolean(parsed.matchResumedAlert) : true,
      superOverAlert: parsed.superOverAlert !== undefined ? Boolean(parsed.superOverAlert) : true,
      matchWinnerAlert: parsed.matchWinnerAlert !== undefined ? Boolean(parsed.matchWinnerAlert) : true,
      matchStartAlert: parsed.matchStartAlert !== undefined ? Boolean(parsed.matchStartAlert) : true,
      hatTrickAlert: parsed.hatTrickAlert !== undefined ? Boolean(parsed.hatTrickAlert) : true,
      manOfTheMatchAlert:
        parsed.manOfTheMatchAlert !== undefined ? Boolean(parsed.manOfTheMatchAlert) : true,
      fourAlert: parsed.fourAlert !== undefined ? Boolean(parsed.fourAlert) : true,
      voiceEnabled: parsed.voiceEnabled !== undefined ? Boolean(parsed.voiceEnabled) : true
    };
  } catch {
    return DEFAULT_SMART_ALERT_PREFS;
  }
}

export function saveSmartAlertPrefs(prefs: SmartAlertPrefs): void {
  try {
    localStorage.setItem(SMART_ALERT_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore quota errors
  }
}

export function extractEnabledAlertsMap(prefs: SmartAlertPrefs): Record<SmartAlertType, boolean> {
  return {
    toss: prefs.tossAlert,
    wicket: prefs.wicketAlert,
    match_end: prefs.matchEndAlert,
    fifty: prefs.fiftyAlert,
    hundred: prefs.hundredAlert,
    innings_end: prefs.inningsEndAlert,
    rain: prefs.rainAlert,
    match_resumed: prefs.matchResumedAlert,
    super_over: prefs.superOverAlert,
    match_winner: prefs.matchWinnerAlert,
    match_start: prefs.matchStartAlert,
    hat_trick: prefs.hatTrickAlert,
    man_of_the_match: prefs.manOfTheMatchAlert,
    four: prefs.fourAlert
  };
}

function getCleanSpokenName(userName?: string | null, langCode = 'bn'): string {
  const first = getFirstName(userName);
  if (!first || first === 'Cricket Fan') {
    if (langCode === 'hi') return 'दोस्त';
    if (langCode === 'ur') return 'دوست';
    if (langCode === 'ar') return 'صديقي';
    return 'বন্ধু';
  }
  return first;
}

const BANGLA_NOTIFICATION_TEMPLATES: Record<
  SmartAlertType,
  {
    title: string;
    defaultBody: (detail?: string, matchLabel?: string) => string;
  }
> = {
  toss: {
    title: '🪙 টস জিতেছে!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}টস হয়ে গেছে!`
  },
  wicket: {
    title: '🔥 উইকেট পড়েছে!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}উইকেট পড়ে গেছে!`
  },
  match_end: {
    title: '🏁 খেলা শেষ হয়েছে!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel} ` : ''}খেলা শেষ হয়েছে!`
  },
  fifty: {
    title: '⭐ ৫০ রান পূর্ণ!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}হাফ-সেঞ্চুরি পূর্ণ হয়েছে!`
  },
  hundred: {
    title: '💯 ১০০ রান পূর্ণ!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}দুর্দান্ত সেঞ্চুরি পূর্ণ!`
  },
  innings_end: {
    title: '⏸️ ইনিংস শেষ হয়েছে!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}ইনিংস শেষ হয়েছে!`
  },
  rain: {
    title: '🌧️ বৃষ্টির কারণে খেলা বন্ধ!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}বৃষ্টি নেমেছে, খেলা বন্ধ!`
  },
  match_resumed: {
    title: '☀️ খেলা আবার শুরু হয়েছে!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}বিরতির পর খেলা আবার শুরু!`
  },
  super_over: {
    title: '⚡ সুপার ওভার শুরু!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}ম্যাচ টাই! সুপার ওভার শুরু!`
  },
  match_winner: {
    title: '🏆 খেলায় জয়ী ঘোষণা!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}জয়ী দল নির্ধারিত হয়েছে!`
  },
  match_start: {
    title: '🏏 খেলা শুরু হয়েছে!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel} ` : ''}লাইভ খেলা শুরু হয়ে গেছে!`
  },
  hat_trick: {
    title: '🎯 হ্যাটট্রিক হয়েছে!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}অবিশ্বাস্য হ্যাটট্রিক! টানা ৩ উইকেট!`
  },
  man_of_the_match: {
    title: '🏅 ম্যান অফ দ্যা ম্যাচ!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}ম্যান অফ দ্যা ম্যাচ ঘোষণা হয়েছে!`
  },
  four: {
    title: '4️⃣ দারুণ চার!',
    defaultBody: (detail, matchLabel) =>
      detail
        ? `${detail}${matchLabel ? ` • ${matchLabel}` : ''}`
        : `${matchLabel ? `${matchLabel}: ` : ''}বাউন্ডারি চার হয়েছে!`
  }
};

export function buildSmartAlertMessage(
  type: SmartAlertType,
  options: {
    userName?: string | null;
    langCode?: string;
    matchLabel?: string;
    detailText?: string;
  }
): { title: string; body: string; spokenText: string; bcp47: string } {
  const code = options.langCode || 'bn';
  const cleanName = getCleanSpokenName(options.userName, 'bn');
  const tpl = BANGLA_NOTIFICATION_TEMPLATES[type] || BANGLA_NOTIFICATION_TEMPLATES.match_start;
  const body = tpl.defaultBody(options.detailText, options.matchLabel);
  const spokenText = `${cleanName} ভাই, ${body}`;

  return {
    title: tpl.title,
    body,
    spokenText,
    bcp47: getBcp47ForLangCode(code === 'bn' ? 'bn' : code)
  };
}

export function buildNotificationDeepLink(params: {
  matchId?: string;
  type: SmartAlertType;
  eventId?: string;
  speakText?: string;
  langCode?: string;
}): string {
  const q = new URLSearchParams();
  if (params.matchId) q.set('matchId', params.matchId);
  q.set('tab', 'live');
  q.set('type', params.type);
  if (params.eventId) q.set('eventId', params.eventId);
  if (params.speakText) q.set('speakAlert', params.speakText);
  if (params.langCode) q.set('lang', params.langCode);
  return `/?${q.toString()}`;
}

function pickBestVoiceForLang(
  voices: SpeechSynthesisVoice[],
  langCode: string,
  bcp47: string
): SpeechSynthesisVoice | undefined {
  if (!voices.length) return undefined;
  const lowerBcp = bcp47.toLowerCase();
  const baseCode = langCode.toLowerCase();

  return (
    voices.find((v) => v.lang.toLowerCase() === lowerBcp) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(`${baseCode}-`)) ||
    voices.find((v) => v.lang.toLowerCase() === baseCode) ||
    voices.find((v) => /bengali|bangla/i.test(v.name)) ||
    (baseCode === 'hi'
      ? voices.find((v) => /hindi/i.test(v.name))
      : baseCode === 'ur'
        ? voices.find((v) => /urdu/i.test(v.name))
        : undefined)
  );
}

export function speakSmartAlert(text: string, langCode = 'bn'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const bcp47 = getBcp47ForLangCode(langCode || 'bn');

  const speakNow = () => {
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = bcp47;
      utterance.rate = 0.96;
      utterance.pitch = 1.02;
      utterance.volume = 1.0;

      const voices = synth.getVoices();
      const matchedVoice = pickBestVoiceForLang(voices, langCode || 'bn', bcp47);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      synth.speak(utterance);
    } catch {
      // ignore TTS runtime restrictions
    }
  };

  const existingVoices = window.speechSynthesis.getVoices();
  if (existingVoices.length > 0) {
    speakNow();
    return;
  }

  let handled = false;
  const onVoicesReady = () => {
    if (handled) return;
    handled = true;
    window.speechSynthesis.removeEventListener('voiceschanged', onVoicesReady);
    speakNow();
  };
  window.speechSynthesis.addEventListener('voiceschanged', onVoicesReady);
  window.setTimeout(() => {
    if (!handled) {
      handled = true;
      window.speechSynthesis.removeEventListener('voiceschanged', onVoicesReady);
      speakNow();
    }
  }, 220);
}

export async function syncSmartAlertStateToSwAndIdb(state: {
  userName: string;
  langCode: string;
  prefs: SmartAlertPrefs;
  fcmToken?: string;
}): Promise<void> {
  const payload: SyncedSmartAlertState = {
    deviceId: getOrCreateDeviceId(),
    userName: state.userName || 'Cricket Fan',
    langCode: state.langCode || 'bn',
    bcp47: getBcp47ForLangCode(state.langCode || 'bn'),
    ...state.prefs,
    fcmToken: state.fcmToken,
    topic: FCM_CRICKET_TOPIC,
    lastAckSeq: getLastAckSeq(),
    updatedAt: new Date().toISOString()
  };

  if (typeof indexedDB !== 'undefined') {
    try {
      await new Promise<void>((resolve) => {
        const req = indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
          if (!db.objectStoreNames.contains(IDB_SEEN_STORE)) {
            db.createObjectStore(IDB_SEEN_STORE);
          }
        };
        req.onsuccess = () => {
          try {
            const db = req.result;
            const tx = db.transaction(IDB_STORE, 'readwrite');
            tx.objectStore(IDB_STORE).put(payload, IDB_KEY);
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onerror = () => {
              db.close();
              resolve();
            };
          } catch {
            resolve();
          }
        };
        req.onerror = () => resolve();
      });
    } catch {
      // ignore IndexedDB unavailability
    }
  }

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration('/firebase-cloud-messaging-push-scope');
      const target = reg?.active || navigator.serviceWorker.controller;
      target?.postMessage({ type: 'SYNC_SMART_ALERT_STATE', payload });
    } catch {
      // ignore SW postMessage issues
    }
  }
}

export function isAlertTypeEnabled(type: SmartAlertType, prefs: SmartAlertPrefs): boolean {
  const prefKey = ALERT_TYPE_TO_PREF_KEY[type];
  return prefs[prefKey] !== false;
}

export async function triggerSmartVoiceAlert(
  type: SmartAlertType,
  options: {
    userName?: string | null;
    langCode?: string;
    prefs: SmartAlertPrefs;
    matchId?: string;
    matchLabel?: string;
    detailText?: string;
    customTitle?: string;
    customBody?: string;
    eventId?: string;
    ignoreEventToggle?: boolean;
    onToast?: (msg: string) => void;
  }
): Promise<{ delivered: boolean; deduplicated?: boolean; spokenText: string; title: string; body: string }> {
  const built = buildSmartAlertMessage(type, {
    userName: options.userName,
    langCode: options.langCode || 'bn',
    matchLabel: options.matchLabel,
    detailText: options.detailText
  });

  const finalTitle = options.customTitle || built.title;
  const finalBody = options.customBody || built.body;

  // Strict deduplication check if eventId is specified
  if (options.eventId) {
    if (hasSeenNotificationEvent(options.eventId)) {
      return {
        delivered: false,
        deduplicated: true,
        spokenText: built.spokenText,
        title: finalTitle,
        body: finalBody
      };
    }
    markNotificationEventSeen(options.eventId);
  }

  if (!options.ignoreEventToggle && !isAlertTypeEnabled(type, options.prefs)) {
    return {
      delivered: false,
      spokenText: built.spokenText,
      title: finalTitle,
      body: finalBody
    };
  }

  // 1. Sound + Vibration immediately
  cricketAudio.playSmartAlertSound(type);

  // 2. Spoken Text-to-Speech if Voice is ON
  if (options.prefs.voiceEnabled) {
    speakSmartAlert(built.spokenText, options.langCode || 'bn');
  }

  // 3. Toast notification in app
  options.onToast?.(`${finalTitle} ${finalBody}`);

  // 4. OS / Service Worker Push Notification with deep-link to live match page
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    const vibratePattern =
      type === 'wicket' || type === 'hat_trick' ? [300, 100, 300, 100, 450] : [220, 100, 240];
    const deepLinkUrl = buildNotificationDeepLink({
      matchId: options.matchId,
      type,
      eventId: options.eventId,
      speakText: built.spokenText,
      langCode: options.langCode || 'bn'
    });

    try {
      if ('serviceWorker' in navigator) {
        const reg =
          (await navigator.serviceWorker.getRegistration('/firebase-cloud-messaging-push-scope')) ||
          (await navigator.serviceWorker.ready.catch(() => undefined));
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(finalTitle, {
            body: finalBody,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag: options.eventId ? `cm-evt-${options.eventId}` : `cm-smart-${type}`,
            renotify: !options.eventId,
            requireInteraction: true,
            silent: false,
            vibrate: vibratePattern,
            data: {
              type,
              alertType: type,
              eventId: options.eventId || '',
              matchId: options.matchId || '',
              matchLabel: options.matchLabel || '',
              speakText: built.spokenText,
              langCode: options.langCode || 'bn',
              url: deepLinkUrl
            }
          } as NotificationOptions);
          return { delivered: true, title: finalTitle, body: finalBody, spokenText: built.spokenText };
        }
      }
      new Notification(finalTitle, {
        body: finalBody,
        tag: options.eventId ? `cm-evt-${options.eventId}` : `cm-smart-${type}`,
        silent: false
      });
    } catch {
      // Fallback notification errors safely ignored
    }
  }

  return { delivered: true, title: finalTitle, body: finalBody, spokenText: built.spokenText };
}

export async function scheduleBackgroundPushDemo(
  type: SmartAlertType,
  options: {
    userName?: string | null;
    langCode?: string;
    matchId?: string;
    matchLabel?: string;
    detailText?: string;
    delayMs?: number;
  }
): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return false;
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false;

  const built = buildSmartAlertMessage(type, {
    userName: options.userName,
    langCode: options.langCode || 'bn',
    matchLabel: options.matchLabel,
    detailText: options.detailText
  });

  const eventId = `demo:${type}:${Date.now()}`;

  try {
    const reg =
      (await navigator.serviceWorker.getRegistration('/firebase-cloud-messaging-push-scope')) ||
      (await navigator.serviceWorker.ready);
    const worker = reg?.active || navigator.serviceWorker.controller;
    if (!worker) return false;

    worker.postMessage({
      type: 'DELAYED_PUSH_TEST',
      delayMs: options.delayMs ?? 4000,
      payload: {
        alertType: type,
        eventId,
        matchId: options.matchId || 'bpl-khulna-dhaka-2026',
        matchLabel: options.matchLabel || '',
        title: built.title,
        body: built.body,
        speakText: built.spokenText,
        langCode: options.langCode || 'bn'
      }
    });
    return true;
  } catch {
    return false;
  }
}
