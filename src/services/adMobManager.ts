export const ADMOB_UNIT_IDS = {
  APP_OPEN: 'ca-app-pub-3940256099942544/9257395921',
  OVER_INTERSTITIAL: 'ca-app-pub-3940256099942544/1033173712',
  NAV_INTERSTITIAL: 'ca-app-pub-3940256099942544/8691691433',
  OVER_GAP_NATIVE: 'ca-app-pub-3940256099942544/2247696110',
  IN_PAGE_BANNER: 'ca-app-pub-3940256099942544/6300978111'
} as const;

const SESSION_APP_OPEN_KEY = 'cm_admob_app_open_session_v2';
const STORAGE_APP_OPEN_TS_KEY = 'cm_admob_app_open_last_ts_v2';
const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;
const THREE_MINUTES_MS = 3 * 60 * 1000;
const OVER_INTERSTITIAL_COOLDOWN_MS = 120 * 1000;
const NAV_INTERSTITIAL_COOLDOWN_MS = 90 * 1000;
const NAV_TO_OVER_BLOCK_MS = 60 * 1000;
const QUICK_SWITCH_WINDOW_MS = 1000;

export interface BannerCreative {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
}

export const BANNER_CREATIVES: BannerCreative[] = [
  {
    id: 'cr-1',
    title: 'Ad - Ultra-Fast Live',
    subtitle: 'Live Cricket Scores & Fast Ball Alerts',
    cta: 'Install'
  },
  {
    id: 'cr-2',
    title: 'Ad - Ultra-Fast Live',
    subtitle: 'HD Cricket Highlights & Match Schedules',
    cta: 'Open'
  },
  {
    id: 'cr-3',
    title: 'Ad - Ultra-Fast Live',
    subtitle: 'Cricket Gear Store • Official Team Jerseys',
    cta: 'Shop'
  },
  {
    id: 'cr-4',
    title: 'Ad - Ultra-Fast Live',
    subtitle: 'Real-Time Match Stats & Series Tracker',
    cta: 'Learn More'
  }
];

class AdMobFrequencyManager {
  private interstitialTimestamps: number[] = [];
  private lastOverInterstitialAt = 0;
  private lastNavInterstitialAt = 0;
  private lastNavAttemptAt = 0;

  private pruneGlobalHistory(now: number) {
    this.interstitialTimestamps = this.interstitialTimestamps.filter(
      (ts) => now - ts < THREE_MINUTES_MS
    );
  }

  private hasGlobalInterstitialCapacity(now: number): boolean {
    this.pruneGlobalHistory(now);
    // Policy: no more than 2 interstitials in 3 minutes
    return this.interstitialTimestamps.length < 2;
  }

  /**
   * Placement 1: App Open Ad
   * - Show only once per session (not on resume)
   * - Frequency cap: 1 per 4 hours
   */
  public shouldShowAppOpenAd(isPremium: boolean, now = Date.now()): boolean {
    if (isPremium) return false;
    try {
      if (sessionStorage.getItem(SESSION_APP_OPEN_KEY) === '1') {
        return false;
      }
      const lastRaw = localStorage.getItem(STORAGE_APP_OPEN_TS_KEY);
      if (lastRaw) {
        const lastTs = Number(lastRaw);
        if (Number.isFinite(lastTs) && now - lastTs < FOUR_HOURS_MS) {
          return false;
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  public markAppOpenShown(now = Date.now()) {
    try {
      sessionStorage.setItem(SESSION_APP_OPEN_KEY, '1');
      localStorage.setItem(STORAGE_APP_OPEN_TS_KEY, String(now));
    } catch {
      // ignore storage errors
    }
  }

  /**
   * Placement 2: Every 3 Overs Interstitial (Live Match)
   * - Triggers when overNumber % 3 === 0
   * - Min 120s gap between 2 Placement-2 interstitials
   * - Do not show if Placement 3 just showed within 60s
   * - Max 2 interstitials in 3 minutes globally
   */
  public canShowOverInterstitial(overNumber: number, isPremium: boolean, now = Date.now()): boolean {
    if (isPremium) return false;
    if (overNumber <= 0 || overNumber % 3 !== 0) return false;
    if (now - this.lastOverInterstitialAt < OVER_INTERSTITIAL_COOLDOWN_MS) return false;
    if (now - this.lastNavInterstitialAt < NAV_TO_OVER_BLOCK_MS) return false;
    if (!this.hasGlobalInterstitialCapacity(now)) return false;
    return true;
  }

  public recordOverInterstitialShown(now = Date.now()) {
    this.lastOverInterstitialAt = now;
    this.interstitialTimestamps.push(now);
    this.pruneGlobalHistory(now);
  }

  /**
   * Placement 3: Navigation Interstitial
   * - Max 1 interstitial per 90s for navigation
   * - If user quickly switches tabs (< 2.5s), skip ad
   * - Max 2 interstitials in 3 minutes globally
   */
  public canShowNavigationInterstitial(isPremium: boolean, now = Date.now()): boolean {
    const isQuickSwitch = this.lastNavAttemptAt > 0 && now - this.lastNavAttemptAt < QUICK_SWITCH_WINDOW_MS;
    this.lastNavAttemptAt = now;

    if (isPremium || isQuickSwitch) return false;
    if (now - this.lastNavInterstitialAt < NAV_INTERSTITIAL_COOLDOWN_MS) return false;
    if (!this.hasGlobalInterstitialCapacity(now)) return false;
    return true;
  }

  public recordNavigationInterstitialShown(now = Date.now()) {
    this.lastNavInterstitialAt = now;
    this.interstitialTimestamps.push(now);
    this.pruneGlobalHistory(now);
  }
}

export const adMobManager = new AdMobFrequencyManager();
