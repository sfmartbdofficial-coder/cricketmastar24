/* Firebase Cloud Messaging & 14-Event Background Push Service Worker for cricketmaster24.com */

const IDB_NAME = 'cm_smart_alerts_db';
const IDB_VERSION = 2;
const IDB_STORE = 'config';
const IDB_SEEN_STORE = 'seen_events';
const IDB_KEY = 'user_alert_state';

const VALID_SW_ALERT_TYPES = new Set([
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

const SW_TYPE_TO_PREF_KEY = {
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

let cachedState = {
  deviceId: '',
  userName: 'Friend',
  langCode: 'bn',
  topic: 'all_cricket_fans',
  lastAckSeq: 0,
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

const SW_BANGLA_TEMPLATES = {
  toss: {
    title: '🪙 টস জিতেছে!',
    text: (n, detail) => detail || `${n} ভাই, টস হয়ে গেছে!`
  },
  wicket: {
    title: '🔥 উইকেট পড়েছে!',
    text: (n, detail) => detail || `${n} ভাই, উইকেট পড়ে গেছে!`
  },
  match_end: {
    title: '🏁 খেলা শেষ হয়েছে!',
    text: (n, detail) => detail || `${n} ভাই, খেলা শেষ হয়েছে!`
  },
  fifty: {
    title: '⭐ ৫০ রান পূর্ণ!',
    text: (n, detail) => detail || `${n} ভাই, ব্যাটার ৫০ রান করেছেন!`
  },
  hundred: {
    title: '💯 ১০০ রান পূর্ণ!',
    text: (n, detail) => detail || `${n} ভাই, ব্যাটার সেঞ্চুরি করেছেন!`
  },
  innings_end: {
    title: '⏸️ ইনিংস শেষ হয়েছে!',
    text: (n, detail) => detail || `${n} ভাই, ইনিংস শেষ হয়েছে!`
  },
  rain: {
    title: '🌧️ বৃষ্টির কারণে খেলা বন্ধ!',
    text: (n, detail) => detail || `${n} ভাই, বৃষ্টির কারণে খেলা বন্ধ!`
  },
  match_resumed: {
    title: '☀️ খেলা আবার শুরু হয়েছে!',
    text: (n, detail) => detail || `${n} ভাই, বিরতির পর খেলা আবার শুরু!`
  },
  super_over: {
    title: '⚡ সুপার ওভার শুরু!',
    text: (n, detail) => detail || `${n} ভাই, ম্যাচ টাই! সুপার ওভার শুরু!`
  },
  match_winner: {
    title: '🏆 খেলায় জয়ী ঘোষণা!',
    text: (n, detail) => detail || `${n} ভাই, ম্যাচ জয়ী দল নির্ধারিত!`
  },
  match_start: {
    title: '🏏 খেলা শুরু হয়েছে!',
    text: (n, detail) => detail || `${n} ভাই, খেলা শুরু হয়ে গেছে!`
  },
  hat_trick: {
    title: '🎯 হ্যাটট্রিক হয়েছে!',
    text: (n, detail) => detail || `${n} ভাই, টানা ৩ বলে ৩ উইকেট! হ্যাটট্রিক!`
  },
  man_of_the_match: {
    title: '🏅 ম্যান অফ দ্যা ম্যাচ!',
    text: (n, detail) => detail || `${n} ভাই, ম্যান অফ দ্যা ম্যাচ ঘোষণা হয়েছে!`
  },
  four: {
    title: '4️⃣ দারুণ চার!',
    text: (n, detail) => detail || `${n} ভাই, দারুণ বাউন্ডারি চার হয়েছে!`
  }
};

function openAlertDb() {
  return new Promise((resolve, reject) => {
    try {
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
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

async function readSmartStateFromIdb() {
  try {
    const db = await openAlertDb();
    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const getReq = tx.objectStore(IDB_STORE).get(IDB_KEY);
        getReq.onsuccess = () => {
          const val = getReq.result;
          db.close();
          if (val && typeof val === 'object') {
            cachedState = { ...cachedState, ...val };
          }
          resolve(cachedState);
        };
        getReq.onerror = () => {
          db.close();
          resolve(cachedState);
        };
      } catch {
        db.close();
        resolve(cachedState);
      }
    });
  } catch {
    return cachedState;
  }
}

async function writeSmartStateToIdb(nextState) {
  cachedState = { ...cachedState, ...nextState };
  try {
    const db = await openAlertDb();
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(cachedState, IDB_KEY);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          resolve();
        };
      } catch {
        db.close();
        resolve();
      }
    });
  } catch {
    // ignore IDB write fallback
  }
}

const memorySeenSet = new Set();

async function checkAndMarkSeenEventId(eventId) {
  if (!eventId) return true;
  if (memorySeenSet.has(eventId)) return false;

  try {
    const db = await openAlertDb();
    const isNew = await new Promise((resolve) => {
      try {
        if (!db.objectStoreNames.contains(IDB_SEEN_STORE)) {
          db.close();
          resolve(true);
          return;
        }
        const tx = db.transaction(IDB_SEEN_STORE, 'readwrite');
        const store = tx.objectStore(IDB_SEEN_STORE);
        const getReq = store.get(eventId);
        getReq.onsuccess = () => {
          if (getReq.result) {
            db.close();
            resolve(false);
          } else {
            store.put(Date.now(), eventId);
            tx.oncomplete = () => {
              db.close();
              resolve(true);
            };
            tx.onerror = () => {
              db.close();
              resolve(true);
            };
          }
        };
        getReq.onerror = () => {
          db.close();
          resolve(true);
        };
      } catch {
        db.close();
        resolve(true);
      }
    });

    if (isNew) {
      memorySeenSet.add(eventId);
      if (memorySeenSet.size > 400) {
        const first = memorySeenSet.values().next().value;
        if (first) memorySeenSet.delete(first);
      }
    }
    return isNew;
  } catch {
    memorySeenSet.add(eventId);
    return true;
  }
}

function getCleanFirstName(userName) {
  const raw = String(userName || '').trim();
  if (!raw || raw.toLowerCase() === 'cricket fan') return 'বন্ধু';
  return raw.split(/\s+/)[0] || 'বন্ধু';
}

function isSwAlertEnabled(alertType, state) {
  const prefKey = SW_TYPE_TO_PREF_KEY[alertType];
  if (!prefKey) return true;
  return state[prefKey] !== false;
}

function buildLocalizedNotification(alertType, state, customTitle, customBody, matchLabel) {
  const tpl = SW_BANGLA_TEMPLATES[alertType] || SW_BANGLA_TEMPLATES.match_start;
  const firstName = getCleanFirstName(state.userName);
  const baseText = tpl.text(firstName, customBody);
  const title = customTitle || tpl.title;
  const body =
    matchLabel && !baseText.includes(matchLabel) ? `${baseText} • ${matchLabel}` : baseText;
  const spokenText = `${firstName} ভাই, ${body}`;

  return {
    title,
    body,
    spokenText,
    langCode: state.langCode || 'bn'
  };
}

function buildDeepLinkUrl(params) {
  const q = new URLSearchParams();
  if (params.matchId) q.set('matchId', params.matchId);
  q.set('tab', 'live');
  if (params.alertType) q.set('type', params.alertType);
  if (params.eventId) q.set('eventId', params.eventId);
  if (params.speakText) q.set('speakAlert', params.speakText);
  if (params.langCode) q.set('lang', params.langCode);
  return `/?${q.toString()}`;
}

async function showSmartOsNotification(rawAlertType, details) {
  const alertType = VALID_SW_ALERT_TYPES.has(rawAlertType) ? rawAlertType : 'match_start';
  const eventId = details.eventId ? String(details.eventId).trim() : '';

  // Strict deduplication check
  if (eventId) {
    const isNew = await checkAndMarkSeenEventId(eventId);
    if (!isNew) return false;
  }

  const state = await readSmartStateFromIdb();

  // Respect user's individual ON/OFF preference for each of the 14 events
  if (!details.ignoreToggle && !isSwAlertEnabled(alertType, state)) {
    return false;
  }

  const built = buildLocalizedNotification(
    alertType,
    state,
    details.title,
    details.body,
    details.matchLabel
  );

  const matchId = details.matchId ? String(details.matchId) : '';
  const speakText = details.speakText || built.spokenText;
  const langCode = details.langCode || built.langCode;
  const vibrate =
    alertType === 'wicket' || alertType === 'hat_trick'
      ? [300, 100, 300, 100, 450]
      : [220, 100, 240];

  const targetUrl =
    details.url ||
    buildDeepLinkUrl({
      matchId,
      alertType,
      eventId,
      speakText,
      langCode
    });

  // Notify open/backgrounded window clients to play sound/TTS if Voice is ON
  if (state.voiceEnabled !== false) {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('cm-voice-alerts');
        bc.postMessage({
          type: 'PLAY_BACKGROUND_VOICE_ALERT',
          alertType,
          eventId,
          matchId,
          speakText,
          langCode
        });
        bc.close();
      }
      const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of clientList) {
        client.postMessage({
          type: 'PLAY_BACKGROUND_VOICE_ALERT',
          alertType,
          eventId,
          matchId,
          speakText,
          langCode
        });
      }
    } catch {
      // ignore broadcast fallback
    }
  }

  await self.registration.showNotification(built.title, {
    body: built.body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: eventId ? `cm-evt-${eventId}` : `cm-smart-${alertType}`,
    renotify: !eventId,
    requireInteraction: true,
    silent: false,
    vibrate,
    data: {
      alertType,
      eventId,
      matchId,
      matchLabel: details.matchLabel || '',
      speakText,
      langCode,
      voiceEnabled: state.voiceEnabled !== false,
      url: targetUrl
    }
  });

  return true;
}

async function flushPendingFromServerInSw() {
  const state = await readSmartStateFromIdb();
  if (!state.deviceId) return;

  try {
    const res = await fetch(
      `/api/notifications/pending?deviceId=${encodeURIComponent(state.deviceId)}&sinceSeq=${encodeURIComponent(
        String(state.lastAckSeq || 0)
      )}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return;
    const data = await res.json();
    const pending = Array.isArray(data?.pending) ? data.pending : [];
    let maxSeq = Number(state.lastAckSeq || 0);

    for (const item of pending) {
      if (!item || typeof item !== 'object') continue;
      if (Number(item.seq) > maxSeq) {
        maxSeq = Number(item.seq);
      }
      await showSmartOsNotification(item.type, {
        eventId: item.eventId,
        matchId: item.matchId,
        matchLabel: item.matchLabel,
        title: item.title,
        body: item.body,
        url: item.deepLinkUrl
      });
    }

    if (maxSeq > Number(state.lastAckSeq || 0)) {
      await writeSmartStateToIdb({ lastAckSeq: maxSeq });
      await fetch('/api/notifications/ack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId: state.deviceId, ackSeq: maxSeq })
      }).catch(() => {});
    }
  } catch {
    // Offline or server unreachable; will retry on next sync / reconnect
  }
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', () => {
  // Dedicated push scope isolated cleanly without claiming root PWA shell
});

self.addEventListener('message', (event) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'SYNC_SMART_ALERT_STATE' && msg.payload) {
    event.waitUntil(writeSmartStateToIdb(msg.payload));
    return;
  }

  if (msg.type === 'FLUSH_PENDING_NOTIFICATIONS') {
    event.waitUntil(flushPendingFromServerInSw());
    return;
  }

  if (msg.type === 'DELAYED_PUSH_TEST' && msg.payload) {
    const delayMs = Math.min(15000, Math.max(500, Number(msg.delayMs) || 4000));
    const alertType = msg.payload.alertType || 'wicket';
    event.waitUntil(
      new Promise((resolve) => setTimeout(resolve, delayMs)).then(() =>
        showSmartOsNotification(alertType, {
          ...msg.payload,
          ignoreToggle: true
        })
      )
    );
  }
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'cm-flush-pending-notifications') {
    event.waitUntil(flushPendingFromServerInSw());
  }
});

self.addEventListener('push', (event) => {
  if (!event.data) return;
  let alertType = 'match_start';
  let details = {};

  try {
    const json = event.data.json();
    const data = json?.data || {};
    const rawType = String(data.alertType || data.type || 'match_start').toLowerCase();
    if (VALID_SW_ALERT_TYPES.has(rawType)) {
      alertType = rawType;
    }
    details = {
      eventId: data.eventId || '',
      matchId: data.matchId || '',
      title: json?.notification?.title || data.title,
      body: json?.notification?.body || data.body,
      matchLabel: data.matchLabel || '',
      speakText: data.speakText || '',
      langCode: data.langCode || 'bn',
      url: data.url || json?.fcmOptions?.link || ''
    };
  } catch {
    details = {
      body: event.data.text()
    };
  }

  event.waitUntil(showSmartOsNotification(alertType, details));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const matchId = data.matchId ? String(data.matchId) : '';
  const alertType = data.alertType ? String(data.alertType) : 'match_start';
  const targetUrl =
    data.url ||
    buildDeepLinkUrl({
      matchId,
      alertType,
      eventId: data.eventId,
      speakText: data.speakText,
      langCode: data.langCode || 'bn'
    });

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsArr) => {
      for (const client of clientsArr) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({
            type: 'OPEN_MATCH_LIVE',
            matchId,
            alertType,
            eventId: data.eventId || '',
            speakText: data.speakText || '',
            langCode: data.langCode || 'bn',
            voiceEnabled: data.voiceEnabled !== false
          });
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
