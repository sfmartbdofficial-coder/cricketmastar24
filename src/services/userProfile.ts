import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import firebaseAppletConfig from '../../firebase-applet-config.json';

export const USER_PROFILE_STORAGE_KEY = 'cm_user_profile_v1';

export interface UserProfile {
  userName: string;
  userId: string;
  photoURL?: string;
  authMethod: 'name' | 'google' | 'skip';
  watchedMatches: number;
  createdAt: string;
}

let cachedAuthApp: FirebaseApp | null = null;

function getFirebaseAuthApp(): FirebaseApp {
  if (cachedAuthApp) return cachedAuthApp;
  if (getApps().length > 0) {
    cachedAuthApp = getApps()[0];
    return cachedAuthApp;
  }
  cachedAuthApp = initializeApp(firebaseAppletConfig);
  return cachedAuthApp;
}

export function generateRandomUserId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `cm_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `cm_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function loadUserProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(USER_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (!parsed.userName || !parsed.userId) return null;
    return {
      userName: parsed.userName.trim() || 'Cricket Fan',
      userId: parsed.userId,
      photoURL: typeof parsed.photoURL === 'string' && parsed.photoURL ? parsed.photoURL : undefined,
      authMethod: parsed.authMethod || 'name',
      watchedMatches: typeof parsed.watchedMatches === 'number' ? parsed.watchedMatches : 42,
      createdAt: parsed.createdAt || new Date().toISOString()
    };
  } catch {
    return null;
  }
}

export function saveUserProfile(
  input: Partial<UserProfile> & { userName: string }
): UserProfile {
  const existing = loadUserProfile();
  const cleanName = input.userName.trim() || 'Cricket Fan';
  const profile: UserProfile = {
    userName: cleanName,
    userId: input.userId || existing?.userId || generateRandomUserId(),
    photoURL: input.photoURL !== undefined ? input.photoURL : existing?.photoURL,
    authMethod: input.authMethod || existing?.authMethod || 'name',
    watchedMatches:
      typeof input.watchedMatches === 'number'
        ? input.watchedMatches
        : existing?.watchedMatches ?? 42,
    createdAt: existing?.createdAt || new Date().toISOString()
  };

  try {
    localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(profile));
    localStorage.setItem('userName', profile.userName);
    localStorage.setItem('userId', profile.userId);
  } catch {
    // ignore storage quota errors
  }

  return profile;
}

export async function signInWithGoogleProfile(): Promise<UserProfile> {
  const app = getFirebaseAuthApp();
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const result = await signInWithPopup(auth, provider);
  const user = result.user;
  const googleName = user.displayName?.trim() || user.email?.split('@')[0] || 'Cricket Fan';

  return saveUserProfile({
    userName: googleName,
    userId: user.uid,
    photoURL: user.photoURL || undefined,
    authMethod: 'google'
  });
}

export function getFirstName(userName?: string | null): string {
  const clean = (userName || '').trim();
  if (!clean) return 'Cricket Fan';
  if (clean.toLowerCase() === 'cricket fan') return 'Cricket Fan';
  return clean.split(/\s+/)[0] || clean;
}

export function getInitialLetter(userName?: string | null): string {
  const clean = (userName || '').trim();
  if (!clean) return 'C';
  return clean.charAt(0).toUpperCase();
}

export function formatUserGreetingName(userName?: string | null): string {
  const first = getFirstName(userName);
  if (first === 'Cricket Fan') return 'Cricket Fan';
  return `${first} Bhai`;
}

export function formatCricketDiaryTitle(
  userName?: string | null,
  watchedMatches = 42
): string {
  const first = getFirstName(userName);
  const possessive = first.endsWith('s') ? `${first}'` : `${first}'s`;
  return `${possessive} Cricket Diary - ${watchedMatches} Matches`;
}

export const PREMIUM_SUBSCRIPTION_STORAGE_KEY = 'cm_premium_subscription_v1';

export interface PremiumSubscription {
  isActive: boolean;
  planName: string;
  priceText: string;
  durationMonths: 1 | 3 | 6 | 12;
  purchasedAt: string;
  expiresAt: string;
}

export function loadPremiumSubscription(): PremiumSubscription | null {
  try {
    const raw = localStorage.getItem(PREMIUM_SUBSCRIPTION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PremiumSubscription>;
    if (!parsed.isActive || !parsed.expiresAt || !parsed.purchasedAt) return null;
    const expMs = new Date(parsed.expiresAt).getTime();
    if (Number.isNaN(expMs) || expMs <= Date.now()) {
      localStorage.removeItem(PREMIUM_SUBSCRIPTION_STORAGE_KEY);
      return null;
    }
    return {
      isActive: true,
      planName: parsed.planName || 'PRO · 1 Month',
      priceText: parsed.priceText || '৳ 199',
      durationMonths: parsed.durationMonths || 1,
      purchasedAt: parsed.purchasedAt,
      expiresAt: parsed.expiresAt
    };
  } catch {
    return null;
  }
}

export function savePremiumSubscription(input: {
  planName: string;
  priceText: string;
  durationMonths: 1 | 3 | 6 | 12;
}): PremiumSubscription {
  const nowMs = Date.now();
  const durationDays = input.durationMonths === 12 ? 365 : input.durationMonths * 30;
  const expiresMs = nowMs + durationDays * 24 * 60 * 60 * 1000;

  const sub: PremiumSubscription = {
    isActive: true,
    planName: input.planName,
    priceText: input.priceText,
    durationMonths: input.durationMonths,
    purchasedAt: new Date(nowMs).toISOString(),
    expiresAt: new Date(expiresMs).toISOString()
  };

  try {
    localStorage.setItem(PREMIUM_SUBSCRIPTION_STORAGE_KEY, JSON.stringify(sub));
  } catch {
    // ignore storage errors
  }

  return sub;
}

export function clearPremiumSubscription(): void {
  try {
    localStorage.removeItem(PREMIUM_SUBSCRIPTION_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function formatRemainingValidity(
  expiresAtIso: string,
  langCode: string,
  nowMs = Date.now()
): string {
  const diffMs = Math.max(0, new Date(expiresAtIso).getTime() - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (langCode.startsWith('bn')) {
    return `${days} দিন ${hours} ঘণ্টা ${minutes} মিনিট বাকি`;
  }
  if (langCode.startsWith('hi')) {
    return `${days} दिन ${hours} घंटे ${minutes} मिनट शेष`;
  }
  if (langCode.startsWith('ur')) {
    return `${days} دن ${hours} گھنٹے ${minutes} منٹ باقی`;
  }
  if (langCode.startsWith('ar')) {
    return `متبقي ${days} يوم ${hours} ساعة ${minutes} دقيقة`;
  }
  if (langCode.startsWith('fa')) {
    return `${days} روز و ${hours} ساعت و ${minutes} دقیقه باقی مانده`;
  }
  return `${days}d ${hours}h ${minutes}m left`;
}

export function formatSubscriptionDate(iso: string, langCode: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    const locale = langCode.startsWith('bn')
      ? 'bn-BD'
      : langCode.startsWith('hi')
        ? 'hi-IN'
        : langCode.startsWith('ur')
          ? 'ur-PK'
          : langCode.startsWith('ar')
            ? 'ar-SA'
            : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

