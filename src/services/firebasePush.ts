import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  setDoc,
  setLogLevel,
  Firestore
} from 'firebase/firestore';
import { getMessaging, getToken, isSupported, onMessage, Messaging } from 'firebase/messaging';
import firebaseAppletConfig from '../../firebase-applet-config.json';
import {
  buildSmartAlertMessage,
  extractEnabledAlertsMap,
  FCM_CRICKET_TOPIC,
  getLastAckSeq,
  getOrCreateDeviceId,
  hasSeenNotificationEvent,
  isAlertTypeEnabled,
  loadSmartAlertPrefs,
  markNotificationEventSeen,
  normalizeSmartAlertType,
  setLastAckSeq,
  SmartAlertPrefs,
  SmartAlertType,
  speakSmartAlert,
  syncSmartAlertStateToSwAndIdb,
  triggerSmartVoiceAlert
} from './smartVoiceNotification';
import { cricketAudio } from '../utils/audio';
import { loadUserProfile } from './userProfile';

export const firebaseConfig = firebaseAppletConfig;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string | null;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string | null;
    providerInfo: Array<{
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const auth = getAuth(getFirebaseApp());
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let firebaseApp: FirebaseApp | null = null;
let firestoreDb: Firestore | null = null;
let connectionTested = false;

export function getFirebaseApp(): FirebaseApp {
  if (firebaseApp) return firebaseApp;
  if (getApps().length > 0) {
    firebaseApp = getApps()[0];
    return firebaseApp;
  }
  firebaseApp = initializeApp(firebaseConfig);
  return firebaseApp;
}

setLogLevel('silent');

export function getFirebaseDb(): Firestore {
  if (firestoreDb) return firestoreDb;
  const app = getFirebaseApp();
  firestoreDb = getFirestore(app, firebaseAppletConfig.firestoreDatabaseId);
  return firestoreDb;
}

export async function testFirestoreConnection(): Promise<void> {
  if (connectionTested) return;

  const hasValidConfig = Boolean(
    firebaseConfig?.apiKey &&
      firebaseConfig?.projectId &&
      firebaseConfig?.projectId !== 'remixed-project-id' &&
      firebaseConfig?.firestoreDatabaseId
  );
  if (!hasValidConfig) {
    console.error('Please check your Firebase configuration.');
    return;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (typeof window !== 'undefined') {
      window.addEventListener(
        'online',
        () => {
          void testFirestoreConnection();
        },
        { once: true }
      );
    }
    return;
  }

  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.visibilityState === 'visible') {
          void testFirestoreConnection();
        }
      },
      { once: true }
    );
    return;
  }

  connectionTested = true;

  const db = getFirebaseDb();
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      await new Promise((resolve) => setTimeout(resolve, 4000));
      if (
        (typeof navigator !== 'undefined' && navigator.onLine === false) ||
        (typeof document !== 'undefined' && document.visibilityState === 'hidden')
      ) {
        connectionTested = false;
        return;
      }
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch {
        // Transient mobile network / WebChannel stall; app continues smoothly in local-first mode
      }
    }
  }
}

getFirebaseApp();
if (typeof window !== 'undefined') {
  const scheduleConnectionTest = () => {
    window.setTimeout(() => {
      void testFirestoreConnection();
    }, 2500);
  };
  if (document.readyState === 'complete') {
    scheduleConnectionTest();
  } else {
    window.addEventListener('load', scheduleConnectionTest, { once: true });
  }
}

export interface PushPermissionResult {
  status: 'granted' | 'denied' | 'default' | 'unsupported';
  token?: string;
  topic?: string;
  message: string;
}

const FCM_TOKEN_STORAGE_KEY = 'cm_fcm_token_v1';

export function getSavedFcmToken(): string | undefined {
  try {
    return localStorage.getItem(FCM_TOKEN_STORAGE_KEY) || undefined;
  } catch {
    return undefined;
  }
}

export async function registerSmartPushServiceWorker(): Promise<ServiceWorkerRegistration | undefined> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return undefined;
  try {
    const reg = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
      scope: '/firebase-cloud-messaging-push-scope'
    });
    return reg;
  } catch {
    return undefined;
  }
}

async function syncDeviceSubscriptionToServer(params: {
  prefs: SmartAlertPrefs;
  fcmToken?: string;
}): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  try {
    const deviceId = getOrCreateDeviceId();
    const res = await fetch('/api/notifications/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId,
        fcmToken: params.fcmToken,
        topic: FCM_CRICKET_TOPIC,
        lastAckSeq: getLastAckSeq(),
        enabledAlerts: extractEnabledAlertsMap(params.prefs)
      })
    });
    if (res.ok) {
      const data = (await res.json()) as { lastAckSeq?: number };
      if (typeof data.lastAckSeq === 'number') {
        setLastAckSeq(data.lastAckSeq);
      }
    }
  } catch {
    // Offline fallback: will sync automatically on next online event
  }
}

export async function persistSmartAlertConfig(params: {
  userName: string;
  langCode: string;
  prefs: SmartAlertPrefs;
  fcmToken?: string;
}): Promise<void> {
  const token = params.fcmToken || getSavedFcmToken();
  await syncSmartAlertStateToSwAndIdb({
    userName: params.userName,
    langCode: params.langCode,
    prefs: params.prefs,
    fcmToken: token
  });

  // Sync device subscription + all 14 toggles + FCM topic to server queue registry
  void syncDeviceSubscriptionToServer({ prefs: params.prefs, fcmToken: token });

  // Also persist to Firestore when Firebase Auth user is signed in
  try {
    const app = getFirebaseApp();
    const auth = getAuth(app);
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const db = getFirebaseDb();
    const path = `users/${currentUser.uid}`;
    const docData: Record<string, unknown> = {
      uid: currentUser.uid,
      userName: (params.userName || 'Cricket Fan').slice(0, 60),
      langCode: (params.langCode || 'bn').slice(0, 10),
      tossAlert: Boolean(params.prefs.tossAlert),
      wicketAlert: Boolean(params.prefs.wicketAlert),
      matchStartAlert: Boolean(params.prefs.matchStartAlert),
      voiceEnabled: Boolean(params.prefs.voiceEnabled),
      topic: FCM_CRICKET_TOPIC,
      enabledAlerts: extractEnabledAlertsMap(params.prefs),
      updatedAt: new Date().toISOString()
    };
    if (token) {
      docData.fcmToken = token.slice(0, 512);
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid), docData, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  } catch {
    // Non-blocking fallback when user hasn't signed in with Google Auth yet
  }
}

export interface ServerQueuedNotificationPayload {
  seq: number;
  eventId: string;
  type: SmartAlertType;
  matchId: string;
  matchLabel: string;
  title: string;
  body: string;
  deepLinkUrl: string;
  createdAt: string;
}

let isFlushingPending = false;

export async function flushPendingNotifications(options?: {
  onToast?: (msg: string) => void;
  onDeliver?: (item: ServerQueuedNotificationPayload) => void;
}): Promise<number> {
  if (typeof window === 'undefined') return 0;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 0;
  if (isFlushingPending) return 0;

  isFlushingPending = true;
  let deliveredCount = 0;

  try {
    const deviceId = getOrCreateDeviceId();
    const sinceSeq = getLastAckSeq();
    const res = await fetch(
      `/api/notifications/pending?deviceId=${encodeURIComponent(deviceId)}&sinceSeq=${encodeURIComponent(
        String(sinceSeq)
      )}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return 0;

    const payload = (await res.json()) as {
      latestSeq?: number;
      pending?: ServerQueuedNotificationPayload[];
    };
    const pending = Array.isArray(payload?.pending) ? payload.pending : [];
    if (pending.length === 0) {
      if (typeof payload?.latestSeq === 'number' && payload.latestSeq > sinceSeq) {
        setLastAckSeq(payload.latestSeq);
      }
      return 0;
    }

    const prefs = loadSmartAlertPrefs();
    const profile = loadUserProfile();
    let maxSeq = sinceSeq;

    for (const item of pending) {
      if (typeof item.seq === 'number' && item.seq > maxSeq) {
        maxSeq = item.seq;
      }
      const alertType = normalizeSmartAlertType(item.type);
      if (!isAlertTypeEnabled(alertType, prefs)) continue;
      if (item.eventId && hasSeenNotificationEvent(item.eventId)) continue;

      const result = await triggerSmartVoiceAlert(alertType, {
        userName: profile?.userName,
        langCode: 'bn',
        prefs,
        matchId: item.matchId,
        matchLabel: item.matchLabel,
        customTitle: item.title,
        customBody: item.body,
        eventId: item.eventId,
        onToast: options?.onToast
      });

      if (result.delivered) {
        deliveredCount += 1;
        options?.onDeliver?.(item);
      }
    }

    if (maxSeq > sinceSeq) {
      setLastAckSeq(maxSeq);
      await fetch('/api/notifications/ack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId, ackSeq: maxSeq })
      }).catch(() => {});

      const state = await loadUserProfile();
      await syncSmartAlertStateToSwAndIdb({
        userName: state?.userName || 'Cricket Fan',
        langCode: 'bn',
        prefs,
        fcmToken: getSavedFcmToken()
      });
    }
  } catch {
    // Retry on next reconnect
  } finally {
    isFlushingPending = false;
  }

  return deliveredCount;
}

export async function emitCricketNotificationToServer(params: {
  eventId: string;
  type: SmartAlertType;
  matchId: string;
  matchLabel?: string;
  detailText?: string;
  title?: string;
  body?: string;
}): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  try {
    const res = await fetch('/api/notifications/emit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { latestSeq?: number };
    if (typeof data.latestSeq === 'number') {
      setLastAckSeq(data.latestSeq);
    }
    return true;
  } catch {
    return false;
  }
}

let foregroundListenerAttached = false;

export async function attachForegroundPushVoiceListener(
  onForegroundMessage?: (info: {
    type: SmartAlertType;
    matchId?: string;
    eventId?: string;
    title: string;
    body: string;
    spokenText: string;
  }) => void
): Promise<void> {
  if (foregroundListenerAttached || typeof window === 'undefined') return;
  try {
    const supported = await isSupported().catch(() => false);
    if (!supported) return;
    const app = getFirebaseApp();
    const messaging: Messaging = getMessaging(app);
    foregroundListenerAttached = true;

    onMessage(messaging, (payload) => {
      const data = (payload.data || {}) as Record<string, string>;
      const eventId = data.eventId || '';
      if (eventId) {
        const isNew = markNotificationEventSeen(eventId);
        if (!isNew) return;
      }
      if (data.seq) {
        const seqNum = Number(data.seq);
        if (Number.isFinite(seqNum)) setLastAckSeq(seqNum);
      }

      const alertType = normalizeSmartAlertType(data.alertType || data.type || 'match_start');
      const prefs = loadSmartAlertPrefs();
      if (!isAlertTypeEnabled(alertType, prefs)) return;

      const profile = loadUserProfile();
      const built = buildSmartAlertMessage(alertType, {
        userName: profile?.userName,
        langCode: 'bn',
        matchLabel: data.matchLabel,
        detailText: data.body || payload.notification?.body
      });

      const title = payload.notification?.title || data.title || built.title;
      const body = payload.notification?.body || data.body || built.body;

      cricketAudio.playSmartAlertSound(alertType);
      if (prefs.voiceEnabled) {
        speakSmartAlert(built.spokenText, 'bn');
      }

      onForegroundMessage?.({
        type: alertType,
        matchId: data.matchId,
        eventId,
        title,
        body,
        spokenText: built.spokenText
      });
    });
  } catch {
    // Foreground FCM unsupported in this browser environment
  }
}

export async function requestNotificationPermission(options?: {
  userName?: string;
  langCode?: string;
  prefs?: SmartAlertPrefs;
}): Promise<PushPermissionResult> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      status: 'unsupported',
      message: 'এই ব্রাউজারে পুশ নোটিফিকেশন সাপোর্ট করে না।'
    };
  }

  try {
    const swReg = await registerSmartPushServiceWorker();
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return {
        status: permission,
        message:
          permission === 'denied'
            ? 'নোটিফিকেশন পারমিশন বন্ধ করা আছে।'
            : 'নোটিফিকেশন পারমিশন অনুমোদিত হয়নি।'
      };
    }

    const app = getFirebaseApp();
    const messagingSupported = await isSupported().catch(() => false);
    let token: string | undefined;

    if (app && messagingSupported && firebaseConfig.apiKey && firebaseConfig.projectId) {
      try {
        const messaging = getMessaging(app);
        const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY || undefined;
        token = await getToken(messaging, {
          ...(vapidKey ? { vapidKey } : {}),
          ...(swReg ? { serviceWorkerRegistration: swReg } : {})
        });
        if (token) {
          try {
            localStorage.setItem(FCM_TOKEN_STORAGE_KEY, token);
          } catch {
            // ignore storage errors
          }
        }
      } catch {
        // Fallback smoothly if VAPID key is not configured for web push server
      }
    }

    const activePrefs = options?.prefs || loadSmartAlertPrefs();
    await persistSmartAlertConfig({
      userName: options?.userName || 'Cricket Fan',
      langCode: options?.langCode || 'bn',
      prefs: activePrefs,
      fcmToken: token
    });

    // Register Background Sync tag so offline queued notifications auto-flush
    if (swReg && 'sync' in swReg) {
      try {
        await (swReg as ServiceWorkerRegistration & { sync: { register: (tag: string) => Promise<void> } }).sync.register(
          'cm-flush-pending-notifications'
        );
      } catch {
        // Background Sync optional
      }
    }

    return {
      status: 'granted',
      token,
      topic: FCM_CRICKET_TOPIC,
      message: token
        ? `FCM টপিক (${FCM_CRICKET_TOPIC}) পুশ চালু হয়েছে!`
        : `পুশ নোটিফিকেশন (${FCM_CRICKET_TOPIC}) চালু হয়েছে!`
    };
  } catch {
    return {
      status: 'unsupported',
      message: 'এই ডিভাইসে নোটিফিকেশন চালু করা যায়নি।'
    };
  }
}
