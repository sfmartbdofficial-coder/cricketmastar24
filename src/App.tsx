import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';
import { MATCHES_DATA } from './data/mockCricketData';
import { newsData } from './data/newsData';
import {
  detectLanguageFromCountryOrDevice,
  hasManualLanguagePreference,
  saveManualLanguagePreference,
  clearManualLanguagePreference,
  WORLD_LANGUAGES
} from './data/languages';
import { t, isRtlLanguage, pickLang } from './data/i18n';
import {
  fetchLiveScoreFromCricApi,
  fetchMatchDetailsFromApi,
  mapCricApiPayloadToMatches,
  setTurnstileAccessToken
} from './services/cricApi';
import {
  attachForegroundPushVoiceListener,
  emitCricketNotificationToServer,
  flushPendingNotifications,
  persistSmartAlertConfig,
  registerSmartPushServiceWorker,
  requestNotificationPermission,
  ServerQueuedNotificationPayload
} from './services/firebasePush';
import {
  CRICKET_ALERT_EVENTS,
  getLastAckSeq,
  hasSeenNotificationEvent,
  isAlertTypeEnabled,
  loadSmartAlertPrefs,
  markNotificationEventSeen,
  normalizeSmartAlertType,
  saveSmartAlertPrefs,
  setLastAckSeq,
  SmartAlertPrefs,
  SmartAlertType,
  speakSmartAlert,
  triggerSmartVoiceAlert
} from './services/smartVoiceNotification';
import { CricketMatch, BallCommentary, CricketNews } from './types/cricket';
import { CricbuzzHeader } from './components/CricbuzzHeader';
import { FixedAdBanners } from './components/FixedAdBanners';
import { GoPremiumModal } from './components/GoPremiumModal';
import { CricketGuruHome } from './components/CricketGuruHome';
import { UpcomingPage } from './components/UpcomingPage';
import { CricketGuruMoreMenu } from './components/CricketGuruMoreMenu';
import { CricketGuruFlicksTab } from './components/CricketGuruFlicksTab';
import { CricketGuruFixturesTab } from './components/CricketGuruFixturesTab';
import { CricketGuruSeriesTab } from './components/CricketGuruSeriesTab';
import { LiveMatchCenter } from './components/LiveMatchCenter';
import { TurnstileGate } from './components/TurnstileGate';
import { FantasyMasterTab } from './components/FantasyMasterTab';
import { NewsAndEditorial } from './components/NewsAndEditorial';
import { RankingsView } from './components/RankingsView';
import { ScheduleView } from './components/ScheduleView';
import { PointsTableTab } from './components/PointsTableTab';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PlayerProfileModal } from './components/PlayerProfileModal';
import { SearchModal } from './components/SearchModal';
import { SeriesDetailView, SeriesTab } from './components/SeriesDetailView';
import {
  BrowseTeamsView,
  BrowseSeriesArchivesView,
  BrowsePlayersView,
  RecordsStatsView,
  NotificationSettingsView,
  NotificationPrefs
} from './components/CricbuzzMoreViews';
import {
  AuctionTrackerView,
  WorldTestChampionshipView,
  PhotosGalleryView,
  QuotesView,
  GetSupportView,
  RateAppView,
  PreferencesView,
  AboutAppView,
  PrivacyPolicyView,
  TermsOfUseView,
  ProfileView
} from './components/MoreExtraViews';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AppOpenAdOverlay, InterstitialAdOverlay } from './components/AdMobOverlays';
import { adMobManager } from './services/adMobManager';
import { cricketAudio } from './utils/audio';
import { CricketAiWidget } from './components/CricketAiWidget';
import { AskAiTab } from './components/AskAiTab';
import { WelcomeLoginModal } from './components/WelcomeLoginModal';
import { ProfileEditModal } from './components/ProfileEditModal';
import {
  clearPremiumSubscription,
  formatUserGreetingName,
  loadPremiumSubscription,
  loadUserProfile,
  PremiumSubscription,
  savePremiumSubscription,
  saveUserProfile,
  UserProfile
} from './services/userProfile';

const NEWS_STORAGE_KEY = 'cricket_master_admin_news_v1';

const FEATURED_VIDEOS = [
  {
    id: 'vid-1',
    matchId: 'ban-ind-2nd-odi-2026',
    show: 'Cricket Master Live',
    title: 'IND vs BAN 2nd ODI: Mirpur Thriller Live Analysis & Highlights',
    duration: '08:42',
    image: '/src/assets/images/cricket_captain_spotlight_1792264263316.jpg'
  },
  {
    id: 'vid-2',
    matchId: 'aus-eng-ashes-1st-test-2026',
    show: 'Comm Box',
    title: 'Ashes 2026: Day 3 Tactical Breakdown & Pace Battle',
    duration: '06:15',
    image: '/src/assets/images/cricket_match_action_1792264262714.jpg'
  },
  {
    id: 'vid-3',
    matchId: 'pak-sa-3rd-t20-2026',
    show: 'Press Conference',
    title: 'Champions Trophy & T20 World Prep: Captaincy Roundtable',
    duration: '11:20',
    image: '/src/assets/images/cricket_championship_trophy_1792264263095.jpg'
  }
];

type MoreSubView =
  | 'menu'
  | 'profile'
  | 'series'
  | 'archives'
  | 'teams'
  | 'players'
  | 'auction'
  | 'rankingsMen'
  | 'rankingsWomen'
  | 'records'
  | 'wtc'
  | 'photos'
  | 'quotes'
  | 'support'
  | 'rate'
  | 'preferences'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'points'
  | 'schedule'
  | 'fantasy'
  | 'notifications';

interface AppNavSnapshot {
  __cmNav: true;
  idx: number;
  currentTab: string;
  moreSubView: MoreSubView;
  isMatchDetailsOpen: boolean;
  selectedMatchId: string;
  selectedSeries: { name: string; tab: SeriesTab } | null;
  selectedPlayerName: string | null;
  isProfileModalOpen: boolean;
  isPremiumModalOpen: boolean;
  isSearchOpen: boolean;
}

function getNavSnapKey(s: Omit<AppNavSnapshot, '__cmNav' | 'idx'>): string {
  return JSON.stringify([
    s.currentTab,
    s.moreSubView,
    s.isMatchDetailsOpen,
    s.isMatchDetailsOpen ? s.selectedMatchId : '',
    s.selectedSeries ? `${s.selectedSeries.name}:${s.selectedSeries.tab}` : '',
    s.selectedPlayerName || '',
    s.isProfileModalOpen,
    s.isPremiumModalOpen,
    s.isSearchOpen
  ]);
}

export default function App() {
  const initialLocale = detectLanguageFromCountryOrDevice();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => loadUserProfile());
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);

  const [matches, setMatches] = useState<CricketMatch[]>(MATCHES_DATA);
  const [newsList, setNewsList] = useState<CricketNews[]>(() => {
    try {
      const saved = localStorage.getItem(NEWS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return newsData;
  });

  const [selectedMatchId, setSelectedMatchId] = useState<string>('bpl-khulna-dhaka-2026');
  const [isMatchDetailsOpen, setIsMatchDetailsOpen] = useState<boolean>(false);
  const [selectedSeries, setSelectedSeries] = useState<{ name: string; tab: SeriesTab } | null>(null);
  const [selectedPlayerName, setSelectedPlayerName] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [moreSubView, setMoreSubView] = useState<MoreSubView>('menu');
  const [activeSeriesTabLabel, setActiveSeriesTabLabel] = useState<string>('SAvsBAN');
  const [selectedLanguageCode, setSelectedLanguageCode] = useState<string>(initialLocale.langCode);
  const [isAutoLanguage, setIsAutoLanguage] = useState<boolean>(initialLocale.detectedBy !== 'saved');
  const [lang, setLang] = useState<'bn' | 'en'>(initialLocale.uiLang);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isAutoSimulating, setIsAutoSimulating] = useState<boolean>(false);
  const [isRefreshingScores, setIsRefreshingScores] = useState<boolean>(false);
  const [premiumSubscription, setPremiumSubscription] = useState<PremiumSubscription | null>(() =>
    loadPremiumSubscription()
  );
  const isPremium = Boolean(premiumSubscription?.isActive);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState<boolean>(false);
  const [detectedCountryCode, setDetectedCountryCode] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [pushEnabled, setPushEnabled] = useState<boolean>(
    typeof Notification !== 'undefined' && Notification.permission === 'granted'
  );
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>({
    matchStart: true,
    wickets: true,
    milestones: true,
    breakingNews: false
  });
  const [smartPrefs, setSmartPrefs] = useState<SmartAlertPrefs>(() => loadSmartAlertPrefs());
  const [turnstileAccessToken, setTurnstileAccessTokenState] = useState<string | null>(null);
  const isTurnstileVerified = Boolean(turnstileAccessToken);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [requestedSubTab, setRequestedSubTab] = useState<{
    tab: 'broadcast' | 'commentary' | 'scorecard' | 'fantasy' | 'live' | 'signals' | 'poll';
    ts: number;
  } | null>(null);
  const [showAppOpenAd, setShowAppOpenAd] = useState<boolean>(false);
  const [interstitialAd, setInterstitialAd] = useState<{
    type: 'over' | 'navigation';
    subtitle?: string;
    onAfterClose?: () => void;
  } | null>(null);
  const [activeMatchSubTab, setActiveMatchSubTab] = useState<string>('live');
  const [activeSeriesSubTab, setActiveSeriesSubTab] = useState<string>('matches');
  const [aiReturnTarget, setAiReturnTarget] = useState<
    | { type: 'match'; matchId: string; subTab: string; matchLabel: string }
    | { type: 'upcoming' }
    | { type: 'tab'; tab: string }
    | null
  >(null);

  const autoSimIntervalRef = useRef<number | null>(null);
  const lastOverProcessedRef = useRef<Map<string, number>>(new Map());
  const matchesRef = useRef<CricketMatch[]>(matches);
  matchesRef.current = matches;
  const smartPrefsRef = useRef<SmartAlertPrefs>(smartPrefs);
  smartPrefsRef.current = smartPrefs;
  const selectedLangRef = useRef<string>(selectedLanguageCode);
  selectedLangRef.current = selectedLanguageCode;
  const userProfileRef = useRef<UserProfile | null>(userProfile);
  userProfileRef.current = userProfile;
  const matchAlertBaselineRef = useRef<
    Map<
      string,
      {
        status: string;
        toss: string;
        totalWickets: number;
        team2Started: boolean;
        rainActive: boolean;
        superOver: boolean;
        winner: string;
        mom: string;
        topCommId: string;
        milestonesAwarded: Set<string>;
      }
    >
  >(new Map());
  const navStackRef = useRef<AppNavSnapshot[]>([]);
  const skipNextHistorySyncRef = useRef<boolean>(false);
  const currentNavSnapRef = useRef<AppNavSnapshot | null>(null);

  currentNavSnapRef.current = {
    __cmNav: true,
    idx: navStackRef.current.length > 0 ? navStackRef.current.length - 1 : 0,
    currentTab,
    moreSubView,
    isMatchDetailsOpen,
    selectedMatchId,
    selectedSeries,
    selectedPlayerName,
    isProfileModalOpen,
    isPremiumModalOpen,
    isSearchOpen
  };

  const selectedMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  const navigateDirectToMatchLive = useCallback((matchId?: string) => {
    if (!matchId) return;
    setSelectedMatchId(matchId);
    setIsMatchDetailsOpen(true);
    setActiveMatchSubTab('live');
    setRequestedSubTab({ tab: 'live', ts: Date.now() });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const dispatchCricketNotification = useCallback(
    async (params: {
      eventId: string;
      type: SmartAlertType;
      matchId: string;
      matchLabel?: string;
      detailText?: string;
    }) => {
      if (!params.eventId || hasSeenNotificationEvent(params.eventId)) return;

      // Mark locally & trigger OS/Sound/Voice if user has this event turned ON
      await triggerSmartVoiceAlert(params.type, {
        userName: userProfileRef.current?.userName,
        langCode: 'bn',
        prefs: smartPrefsRef.current,
        matchId: params.matchId,
        matchLabel: params.matchLabel,
        detailText: params.detailText,
        eventId: params.eventId,
        onToast: showToast
      });

      // Emit to server for FCM topic broadcast (all_cricket_fans) + offline user queue
      void emitCricketNotificationToServer({
        eventId: params.eventId,
        type: params.type,
        matchId: params.matchId,
        matchLabel: params.matchLabel,
        detailText: params.detailText
      });
    },
    [showToast]
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    document.documentElement.dir = isRtlLanguage(selectedLanguageCode) ? 'rtl' : 'ltr';
    document.documentElement.lang = selectedLanguageCode;
  }, [selectedLanguageCode]);

  // Register Service Worker, listen for FCM/SSE/Offline Queue/Deep-Links (?matchId=...&tab=live)
  useEffect(() => {
    void registerSmartPushServiceWorker();
    void attachForegroundPushVoiceListener((info) => {
      showToast(`${info.title} ${info.body}`);
    });

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const deepMatchId = params.get('matchId');
      const deepTab = params.get('tab');
      const speakText = params.get('speakAlert');
      const urlLang = params.get('lang') || 'bn';
      const alertTypeParam = normalizeSmartAlertType(params.get('type'));
      const urlEventId = params.get('eventId');

      if (deepMatchId) {
        setSelectedMatchId(deepMatchId);
        setIsMatchDetailsOpen(true);
        setActiveMatchSubTab(deepTab === 'broadcast' ? 'broadcast' : 'live');
        setRequestedSubTab({
          tab: deepTab === 'broadcast' ? 'broadcast' : 'live',
          ts: Date.now()
        });
      }

      if (urlEventId) {
        markNotificationEventSeen(urlEventId);
      }

      if (speakText) {
        cricketAudio.playSmartAlertSound(alertTypeParam);
        if (smartPrefsRef.current.voiceEnabled) {
          window.setTimeout(() => {
            speakSmartAlert(speakText, urlLang);
          }, 350);
        }
        showToast(speakText);
      }

      if (deepMatchId || speakText || urlEventId || deepTab) {
        params.delete('matchId');
        params.delete('tab');
        params.delete('speakAlert');
        params.delete('lang');
        params.delete('type');
        params.delete('eventId');
        const cleanedQuery = params.toString();
        const nextUrl = `${window.location.pathname}${cleanedQuery ? `?${cleanedQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
      }
    }

    // Flush any notifications queued on server while device was offline
    void flushPendingNotifications({ onToast: showToast });

    const handleOnlineReconnect = () => {
      void persistSmartAlertConfig({
        userName: userProfileRef.current?.userName || 'Cricket Fan',
        langCode: selectedLangRef.current || 'bn',
        prefs: smartPrefsRef.current
      });
      void flushPendingNotifications({ onToast: showToast });
    };

    const handleVisibilityFocus = () => {
      if (document.visibilityState === 'visible') {
        void flushPendingNotifications({ onToast: showToast });
      }
    };

    window.addEventListener('online', handleOnlineReconnect);
    document.addEventListener('visibilitychange', handleVisibilityFocus);

    // Real-time Server Notification Stream (SSE) for instant online push + dedupe
    let notifEventSource: EventSource | null = null;
    if (typeof EventSource !== 'undefined') {
      notifEventSource = new EventSource('/api/notifications/stream');
      notifEventSource.addEventListener('notification', (evt: MessageEvent) => {
        try {
          const item = JSON.parse(evt.data) as ServerQueuedNotificationPayload;
          if (!item || !item.eventId) return;
          if (typeof item.seq === 'number') setLastAckSeq(item.seq);
          if (hasSeenNotificationEvent(item.eventId)) return;

          const alertType = normalizeSmartAlertType(item.type);
          if (!isAlertTypeEnabled(alertType, smartPrefsRef.current)) {
            markNotificationEventSeen(item.eventId);
            return;
          }

          void triggerSmartVoiceAlert(alertType, {
            userName: userProfileRef.current?.userName,
            langCode: 'bn',
            prefs: smartPrefsRef.current,
            matchId: item.matchId,
            matchLabel: item.matchLabel,
            customTitle: item.title,
            customBody: item.body,
            eventId: item.eventId,
            onToast: showToast
          });
        } catch {
          // ignore malformed notification stream frame
        }
      });
      notifEventSource.addEventListener('hello', (evt: MessageEvent) => {
        try {
          const info = JSON.parse(evt.data) as { latestSeq?: number };
          if (typeof info.latestSeq === 'number' && info.latestSeq > getLastAckSeq()) {
            void flushPendingNotifications({ onToast: showToast });
          }
        } catch {
          // ignore
        }
      });
    }

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('cm-voice-alerts');
      bc.onmessage = (evt) => {
        const data = evt.data;
        if (data?.type === 'OPEN_MATCH_LIVE' && data.matchId) {
          navigateDirectToMatchLive(data.matchId);
        }
        if (
          (data?.type === 'PLAY_BACKGROUND_VOICE_ALERT' || data?.type === 'OPEN_MATCH_LIVE') &&
          data.speakText
        ) {
          const aType = normalizeSmartAlertType(data.alertType);
          cricketAudio.playSmartAlertSound(aType);
          if (smartPrefsRef.current.voiceEnabled) {
            speakSmartAlert(data.speakText, data.langCode || 'bn');
          }
          showToast(data.speakText);
        }
      };
    }

    const handleSwMessage = (evt: MessageEvent) => {
      const data = evt.data;
      if (data?.type === 'OPEN_MATCH_LIVE' && data.matchId) {
        navigateDirectToMatchLive(data.matchId);
      }
      if (
        (data?.type === 'PLAY_BACKGROUND_VOICE_ALERT' || data?.type === 'OPEN_MATCH_LIVE') &&
        data.speakText
      ) {
        const aType = normalizeSmartAlertType(data.alertType);
        cricketAudio.playSmartAlertSound(aType);
        if (smartPrefsRef.current.voiceEnabled) {
          speakSmartAlert(data.speakText, data.langCode || 'bn');
        }
        showToast(data.speakText);
      }
    };

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
    }

    return () => {
      notifEventSource?.close();
      bc?.close();
      window.removeEventListener('online', handleOnlineReconnect);
      document.removeEventListener('visibilitychange', handleVisibilityFocus);
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      }
    };
  }, [showToast, navigateDirectToMatchLive]);

  // Mobile Hardware / Browser Back Button Support via History API (popstate)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const initialSnap: AppNavSnapshot = {
      __cmNav: true,
      idx: 0,
      currentTab: 'home',
      moreSubView: 'menu',
      isMatchDetailsOpen: false,
      selectedMatchId,
      selectedSeries: null,
      selectedPlayerName: null,
      isProfileModalOpen: false,
      isPremiumModalOpen: false,
      isSearchOpen: false
    };
    navStackRef.current = [initialSnap];
    try {
      window.history.replaceState(initialSnap, '');
    } catch {
      // ignore restricted history environments
    }

    const applyNavSnapshot = (snap: AppNavSnapshot) => {
      const prevUi = currentNavSnapRef.current;
      skipNextHistorySyncRef.current = true;
      setCurrentTab(snap.currentTab);
      setMoreSubView(snap.moreSubView);
      setIsMatchDetailsOpen(snap.isMatchDetailsOpen);
      if (snap.selectedMatchId) {
        setSelectedMatchId(snap.selectedMatchId);
      }
      setSelectedSeries(snap.selectedSeries);
      setSelectedPlayerName(snap.selectedPlayerName);
      setIsProfileModalOpen(snap.isProfileModalOpen);
      setIsPremiumModalOpen(snap.isPremiumModalOpen);
      setIsSearchOpen(snap.isSearchOpen);

      if (
        (prevUi?.isMatchDetailsOpen && !snap.isMatchDetailsOpen) ||
        (prevUi?.selectedSeries && !snap.selectedSeries) ||
        (prevUi && prevUi.currentTab !== snap.currentTab)
      ) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as AppNavSnapshot | null;
      const currentUiSnap = currentNavSnapRef.current;

      if (state && state.__cmNav) {
        if (currentUiSnap && getNavSnapKey(state) === getNavSnapKey(currentUiSnap)) {
          return;
        }
        const targetIdx = Math.max(0, state.idx ?? 0);
        if (navStackRef.current.length > targetIdx + 1) {
          navStackRef.current = navStackRef.current.slice(0, targetIdx + 1);
        } else {
          navStackRef.current[targetIdx] = state;
        }
        setInterstitialAd(null);
        setShowAppOpenAd(false);
        applyNavSnapshot(state);
        return;
      }

      if (navStackRef.current.length > 1) {
        navStackRef.current.pop();
        const prevSnap = navStackRef.current[navStackRef.current.length - 1] || initialSnap;
        setInterstitialAd(null);
        setShowAppOpenAd(false);
        applyNavSnapshot(prevSnap);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push / Sync navigation transitions to browser history for native mobile Back behavior
  useEffect(() => {
    if (typeof window === 'undefined' || navStackRef.current.length === 0) return;

    if (skipNextHistorySyncRef.current) {
      skipNextHistorySyncRef.current = false;
      return;
    }

    const stack = navStackRef.current;
    const top = stack[stack.length - 1];
    const nextBase = {
      currentTab,
      moreSubView,
      isMatchDetailsOpen,
      selectedMatchId,
      selectedSeries,
      selectedPlayerName,
      isProfileModalOpen,
      isPremiumModalOpen,
      isSearchOpen
    };
    const nextKey = getNavSnapKey(nextBase);
    const topKey = getNavSnapKey(top);

    if (nextKey === topKey) return;

    // If user used an in-app Back/Close button returning to the exact previous stack entry
    if (stack.length >= 2 && getNavSnapKey(stack[stack.length - 2]) === nextKey) {
      stack.pop();
      try {
        window.history.back();
      } catch {
        // ignore history errors
      }
      return;
    }

    // Replace Search entry if user jumped straight from Search result into another screen
    const transitionedFromSearch =
      top.isSearchOpen &&
      !nextBase.isSearchOpen &&
      (nextBase.isMatchDetailsOpen ||
        Boolean(nextBase.selectedPlayerName) ||
        nextBase.currentTab !== top.currentTab ||
        nextBase.moreSubView !== top.moreSubView);

    if (transitionedFromSearch) {
      const replacedSnap: AppNavSnapshot = {
        __cmNav: true,
        idx: top.idx,
        ...nextBase
      };
      stack[stack.length - 1] = replacedSnap;
      try {
        window.history.replaceState(replacedSnap, '');
      } catch {
        // ignore history errors
      }
      return;
    }

    const pushedSnap: AppNavSnapshot = {
      __cmNav: true,
      idx: stack.length,
      ...nextBase
    };
    stack.push(pushedSnap);
    try {
      window.history.pushState(pushedSnap, '');
    } catch {
      // ignore history errors
    }
  }, [
    currentTab,
    moreSubView,
    isMatchDetailsOpen,
    selectedMatchId,
    selectedSeries,
    selectedPlayerName,
    isProfileModalOpen,
    isPremiumModalOpen,
    isSearchOpen
  ]);

  // Keep IndexedDB, Service Worker, and Firestore synced with User Name, Language, and 4 Alert Toggles
  useEffect(() => {
    void persistSmartAlertConfig({
      userName: userProfile?.userName || 'Cricket Fan',
      langCode: selectedLanguageCode,
      prefs: smartPrefs
    });
  }, [userProfile?.userName, userProfile?.userId, selectedLanguageCode, smartPrefs]);

  // Watch live match updates for all 14 automatic Cricket Master Bangla Push Alerts
  useEffect(() => {
    const baseline = matchAlertBaselineRef.current;

    const extractStatusHelpers = (m: CricketMatch) => {
      const st = (m.statusText || '').trim();
      const totalWickets = (m.team1.wickets ?? 0) + (m.team2.wickets ?? 0);
      const team2Started = Boolean(m.team2.score && !/yet to bat/i.test(m.team2.score));
      const rainActive = /rain|wet outfield|play suspended|delayed by rain|bad light/i.test(st);
      const superOver = /super over/i.test(st) || /super over/i.test(m.commentary[0]?.text || '');
      const wonMatch = st.match(/^(.+?)\s+won\s+(?:by|the match)/i);
      const winner = wonMatch ? wonMatch[1].trim() : '';
      const momMatch = st.match(/(?:player|man)\s+of\s+the\s+match[:\s-]+([a-zA-Z .'-]+)/i);
      const mom = momMatch ? momMatch[1].trim() : '';
      return {
        status: m.status,
        toss: (m.toss || '').trim(),
        totalWickets,
        team2Started,
        rainActive,
        superOver,
        winner,
        mom,
        topCommId: m.commentary[0]?.id || ''
      };
    };

    if (baseline.size === 0) {
      matches.forEach((m) => {
        const snap = extractStatusHelpers(m);
        const milestones = new Set<string>();
        m.activeBatsmen.forEach((b) => {
          if (b.runs >= 50) milestones.add(`50:${b.name}`);
          if (b.runs >= 100) milestones.add(`100:${b.name}`);
        });
        baseline.set(m.id, { ...snap, milestonesAwarded: milestones });
      });
      return;
    }

    matches.forEach((m) => {
      const prev = baseline.get(m.id);
      const cur = extractStatusHelpers(m);
      const matchLabel = `${m.team1.shortName} vs ${m.team2.shortName}`;

      if (!prev) {
        const milestones = new Set<string>();
        m.activeBatsmen.forEach((b) => {
          if (b.runs >= 50) milestones.add(`50:${b.name}`);
          if (b.runs >= 100) milestones.add(`100:${b.name}`);
        });
        baseline.set(m.id, { ...cur, milestonesAwarded: milestones });
        return;
      }

      const milestonesAwarded = prev.milestonesAwarded;

      // 1. Toss Winner
      if (cur.toss && cur.toss !== prev.toss && !/scheduled|pending|tbd/i.test(cur.toss)) {
        void dispatchCricketNotification({
          eventId: `${m.id}:toss:${cur.toss.slice(0, 40)}`,
          type: 'toss',
          matchId: m.id,
          matchLabel,
          detailText: cur.toss
        });
      }

      // 11. Match Start
      if (prev.status === 'upcoming' && cur.status === 'live') {
        void dispatchCricketNotification({
          eventId: `${m.id}:match_start`,
          type: 'match_start',
          matchId: m.id,
          matchLabel,
          detailText: `${matchLabel} লাইভ খেলা শুরু হয়ে গেছে!`
        });
      }

      // 2. Wicket
      if (cur.totalWickets > prev.totalWickets && cur.status === 'live') {
        void dispatchCricketNotification({
          eventId: `${m.id}:wicket:${cur.totalWickets}`,
          type: 'wicket',
          matchId: m.id,
          matchLabel,
          detailText: `${m.lastWicket ? m.lastWicket.split(' ')[0] : 'ব্যাটার'} আউট! (${cur.totalWickets} উইকেট)`
        });
      }

      // 14. Boundary Four (live stream/poll newly arriving ball commentary)
      if (cur.topCommId && cur.topCommId !== prev.topCommId && m.commentary[0]?.tag === 'FOUR') {
        void dispatchCricketNotification({
          eventId: `${m.id}:four:${cur.topCommId}`,
          type: 'four',
          matchId: m.id,
          matchLabel,
          detailText: `${m.commentary[0].batsman || 'ব্যাটার'} দারুণ চার মেরেছেন!`
        });
      }

      // 12. Hat-Trick (3 consecutive wicket deliveries)
      if (
        cur.topCommId &&
        cur.topCommId !== prev.topCommId &&
        m.commentary.length >= 3 &&
        m.commentary[0]?.tag === 'WICKET' &&
        m.commentary[1]?.tag === 'WICKET' &&
        m.commentary[2]?.tag === 'WICKET'
      ) {
        void dispatchCricketNotification({
          eventId: `${m.id}:hat_trick:${cur.topCommId}`,
          type: 'hat_trick',
          matchId: m.id,
          matchLabel,
          detailText: `${m.commentary[0].bowler || 'বোলার'} টানা ৩ বলে ৩ উইকেট নিয়ে হ্যাটট্রিক করেছেন!`
        });
      }

      // 4 & 5. Fifty & Hundred
      m.activeBatsmen.forEach((b) => {
        if (b.runs >= 100 && !milestonesAwarded.has(`100:${b.name}`)) {
          milestonesAwarded.add(`100:${b.name}`);
          milestonesAwarded.add(`50:${b.name}`);
          void dispatchCricketNotification({
            eventId: `${m.id}:hundred:${b.name}`,
            type: 'hundred',
            matchId: m.id,
            matchLabel,
            detailText: `${b.name} দুর্দান্ত সেঞ্চুরি (১০০ রান) পূর্ণ করেছেন!`
          });
        } else if (b.runs >= 50 && !milestonesAwarded.has(`50:${b.name}`)) {
          milestonesAwarded.add(`50:${b.name}`);
          void dispatchCricketNotification({
            eventId: `${m.id}:fifty:${b.name}`,
            type: 'fifty',
            matchId: m.id,
            matchLabel,
            detailText: `${b.name} ৫০ রান পূর্ণ করেছেন!`
          });
        }
      });

      // 6. Innings End
      if ((!prev.team2Started && cur.team2Started && prev.status === 'live') || (/innings break/i.test(m.statusText) && !/innings break/i.test(prev.winner))) {
        void dispatchCricketNotification({
          eventId: `${m.id}:innings_end`,
          type: 'innings_end',
          matchId: m.id,
          matchLabel,
          detailText: `${m.team1.shortName} ইনিংস শেষ (${m.team1.score})${m.target ? ` • লক্ষ্য ${m.target}` : ''}`
        });
      }

      // 7. Rain
      if (!prev.rainActive && cur.rainActive) {
        void dispatchCricketNotification({
          eventId: `${m.id}:rain:${m.team2.overs || '0.0'}`,
          type: 'rain',
          matchId: m.id,
          matchLabel,
          detailText: `বৃষ্টির কারণে ${matchLabel} খেলা সাময়িক বন্ধ রয়েছে`
        });
      }

      // 8. Match Resumed
      if (prev.rainActive && !cur.rainActive && cur.status === 'live') {
        void dispatchCricketNotification({
          eventId: `${m.id}:match_resumed:${m.team2.overs || '0.0'}`,
          type: 'match_resumed',
          matchId: m.id,
          matchLabel,
          detailText: `বৃষ্টি থেমেছে! ${matchLabel} খেলা আবার শুরু হয়েছে`
        });
      }

      // 9. Super Over
      if (!prev.superOver && cur.superOver) {
        void dispatchCricketNotification({
          eventId: `${m.id}:super_over`,
          type: 'super_over',
          matchId: m.id,
          matchLabel,
          detailText: `ম্যাচ টাই! ${matchLabel} সুপার ওভার শুরু হয়েছে!`
        });
      }

      // 3. Match End
      if (prev.status === 'live' && cur.status === 'completed') {
        void dispatchCricketNotification({
          eventId: `${m.id}:match_end`,
          type: 'match_end',
          matchId: m.id,
          matchLabel,
          detailText: m.statusText || `${matchLabel} খেলা শেষ হয়েছে!`
        });
      }

      // 10. Match Winner
      if (!prev.winner && cur.winner) {
        void dispatchCricketNotification({
          eventId: `${m.id}:match_winner`,
          type: 'match_winner',
          matchId: m.id,
          matchLabel,
          detailText: `${cur.winner} জিতেছে! (${m.statusText})`
        });
      }

      // 13. Man of the Match
      if (!prev.mom && cur.mom) {
        void dispatchCricketNotification({
          eventId: `${m.id}:man_of_the_match`,
          type: 'man_of_the_match',
          matchId: m.id,
          matchLabel,
          detailText: `ম্যান অফ দ্যা ম্যাচ হয়েছেন ${cur.mom}!`
        });
      }

      baseline.set(m.id, { ...cur, milestonesAwarded });
    });
  }, [matches, dispatchCricketNotification]);

  useEffect(() => {
    fetch('/api/locale')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.countryCode) {
          setDetectedCountryCode(data.countryCode);
        }
        if (
          !hasManualLanguagePreference() &&
          data?.suggestedLangCode &&
          WORLD_LANGUAGES.some((l) => l.code === data.suggestedLangCode)
        ) {
          setSelectedLanguageCode(data.suggestedLangCode);
          setLang(data.suggestedLangCode === 'bn' ? 'bn' : 'en');
          setIsAutoLanguage(true);
        }
      })
      .catch(() => {
        // Ignore locale API failure; timezone/device locale already applied
      });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(newsList));
    } catch {
      // ignore storage quota errors
    }
  }, [newsList]);

  useEffect(() => {
    let active = true;
    fetch('/api/news')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.items) || data.items.length === 0) return;
        setNewsList((prev) => {
          const existingIds = new Set(prev.map((n) => n.id));
          const incoming = (data.items as CricketNews[]).filter((n) => !existingIds.has(n.id));
          return incoming.length > 0 ? [...incoming, ...prev] : prev;
        });
      })
      .catch(() => {
        // Fallback to localStorage / bundled newsData
      });
    return () => {
      active = false;
    };
  }, []);

  // Verify returning aamarPay / Paddle payment redirect against server state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get('payment');
    const tranId = params.get('tran_id');
    const provider = params.get('provider');
    if (!paymentStatus) return;

    const cleanUrl = () => {
      try {
        window.history.replaceState({}, '', window.location.pathname);
      } catch {
        // ignore history cleanup errors
      }
    };

    if (paymentStatus === 'success' && tranId) {
      fetch(`/api/payments/verify?tran_id=${encodeURIComponent(tranId)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.paid && data?.planName && data?.durationMonths) {
            const saved = savePremiumSubscription({
              planName: String(data.planName),
              priceText: String(data.priceText || '৳ 199'),
              durationMonths: data.durationMonths as 1 | 3 | 6 | 12
            });
            setPremiumSubscription(saved);
            showToast(
              pickLang(selectedLangRef.current, {
                en: `Payment verified via ${provider === 'paddle' ? 'Paddle' : 'aamarPay'}! PRO Active.`,
                bn: `${provider === 'paddle' ? 'Paddle' : 'aamarPay'} পেমেন্ট সফল! Cricket Master PRO চালু হয়েছে।`,
                hi: `${provider === 'paddle' ? 'Paddle' : 'aamarPay'} भुगतान सफल! PRO सक्रिय है।`
              })
            );
          }
        })
        .catch(() => {
          // ignore verify network failure
        })
        .finally(cleanUrl);
    } else if (paymentStatus === 'failed' || paymentStatus === 'cancelled') {
      showToast(
        pickLang(selectedLangRef.current, {
          en: paymentStatus === 'cancelled' ? 'Payment was cancelled.' : 'Payment could not be completed.',
          bn: paymentStatus === 'cancelled' ? 'পেমেন্ট বাতিল করা হয়েছে।' : 'পেমেন্ট সম্পন্ন হয়নি, আবার চেষ্টা করুন।',
          hi: paymentStatus === 'cancelled' ? 'भुगतान रद्द किया गया।' : 'भुगतान पूरा नहीं हो सका।'
        })
      );
      cleanUrl();
    }
  }, []);

  const handleAddNews = async (item: Omit<CricketNews, 'id'>) => {
    const tempId = `admin-news-${Date.now()}`;
    const optimistic: CricketNews = {
      ...item,
      id: tempId
    };
    setNewsList((prev) => [optimistic, ...prev]);
    showToast(
      pickLang(selectedLanguageCode, {
        en: 'News article published!',
        hi: 'नया समाचार प्रकाशित हो गया!',
        bn: 'নতুন নিউজ প্রকাশিত হয়েছে!',
        ur: 'نئی خبر شائع ہو گئی!',
        ar: 'تم نشر الخبر بنجاح!'
      })
    );

    try {
      const res = await fetch('/api/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.item) {
          setNewsList((prev) => prev.map((n) => (n.id === tempId ? (data.item as CricketNews) : n)));
        }
      }
    } catch {
      // Kept safely in local state & localStorage
    }
  };

  const handleDeleteNews = async (id: string) => {
    setNewsList((prev) => prev.filter((item) => item.id !== id));
    showToast(
      pickLang(selectedLanguageCode, {
        en: 'News article removed',
        hi: 'समाचार हटाया गया',
        bn: 'নিউজ মুছে ফেলা হয়েছে',
        ur: 'خبر حذف کر دی گئی',
        ar: 'تم حذف الخبر'
      })
    );
    try {
      await fetch(`/api/news/${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      // Ignore network error if deleted locally
    }
  };

  const handleTurnstileVerified = useCallback(
    (token: string) => {
      setTurnstileAccessToken(token);
      setTurnstileAccessTokenState(token);
      showToast('নিরাপত্তা যাচাই সম্পন্ন হয়েছে — লাইভ স্কোর চালু হচ্ছে!');
    },
    [showToast]
  );

  const fetchLiveScore = useCallback(async (showSkeleton = false) => {
    if (!turnstileAccessToken) return;
    if (showSkeleton) setIsRefreshingScores(true);
    const result = await fetchLiveScoreFromCricApi(matchesRef.current);
    if (result.requiresTurnstile) {
      setTurnstileAccessToken(null);
      setTurnstileAccessTokenState(null);
      if (showSkeleton) setIsRefreshingScores(false);
      return;
    }
    setMatches(result.matches);
    if (showSkeleton) {
      setTimeout(() => setIsRefreshingScores(false), 320);
    }
  }, [turnstileAccessToken]);

  useEffect(() => {
    if (!turnstileAccessToken) return;
    fetchLiveScore(true);
    const refreshMs = 30000;
    let fallbackInterval: number | null = null;
    let eventSource: EventSource | null = null;

    if (typeof EventSource !== 'undefined') {
      eventSource = new EventSource(
        `/api/cricket/stream?fast=1&turnstileToken=${encodeURIComponent(turnstileAccessToken)}`
      );
      eventSource.addEventListener('score', (evt: MessageEvent) => {
        try {
          const parsed = JSON.parse(evt.data);
          if (parsed?.payload) {
            const mapped = mapCricApiPayloadToMatches(parsed.payload, matchesRef.current);
            if (mapped.source === 'api') {
              setMatches(mapped.matches);
            }
          }
        } catch {
          // Ignore malformed SSE payload
        }
      });
      eventSource.onerror = () => {
        if (!fallbackInterval) {
          fallbackInterval = window.setInterval(() => {
            fetchLiveScore(false);
          }, refreshMs);
        }
      };
    } else {
      fallbackInterval = window.setInterval(() => {
        fetchLiveScore(false);
      }, refreshMs);
    }

    return () => {
      eventSource?.close();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, [fetchLiveScore, turnstileAccessToken]);

  // 30-Second Live Scorecard, Commentary, Batters, Bowlers & Toss Sync when Match Details is open
  useEffect(() => {
    if (!turnstileAccessToken || !isMatchDetailsOpen || !selectedMatchId) return;

    let cancelled = false;
    const isApiBackedId = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(selectedMatchId) || /^\d+$/.test(selectedMatchId);

    const syncDetails = async (isInitialLoad = false) => {
      const current = matchesRef.current.find((m) => m.id === selectedMatchId);
      if (!current) return;
      if (!isInitialLoad && current.status !== 'live' && current.status !== 'upcoming') return;
      if (isInitialLoad && current.status === 'completed' && !isApiBackedId) return;

      const updated = await fetchMatchDetailsFromApi(selectedMatchId, current);
      if (!cancelled && updated) {
        setMatches((prev) => prev.map((m) => (m.id === selectedMatchId ? updated : m)));
      }
    };

    void syncDetails(true);
    const timer = window.setInterval(() => {
      void syncDetails(false);
    }, 30000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [isMatchDetailsOpen, selectedMatchId, currentTab, turnstileAccessToken]);

  // Sync real-time pre-match toss results for API-backed upcoming matches every 30s
  useEffect(() => {
    if (!turnstileAccessToken || currentTab !== 'upcoming') return;
    let cancelled = false;

    const syncUpcomingTosses = async () => {
      const apiUpcoming = matchesRef.current.filter(
        (m) =>
          m.status === 'upcoming' &&
          (/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(m.id) || /^\d+$/.test(m.id))
      );
      if (apiUpcoming.length === 0) return;

      const updates = await Promise.all(
        apiUpcoming.slice(0, 4).map((m) => fetchMatchDetailsFromApi(m.id, m))
      );
      if (cancelled) return;

      const updateMap = new Map<string, CricketMatch>();
      updates.forEach((u) => {
        if (u) updateMap.set(u.id, u);
      });
      if (updateMap.size > 0) {
        setMatches((prev) => prev.map((m) => updateMap.get(m.id) || m));
      }
    };

    void syncUpcomingTosses();
    const timer = window.setInterval(syncUpcomingTosses, 30000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [currentTab, turnstileAccessToken]);

  const handleToggleSmartPref = useCallback((key: keyof SmartAlertPrefs) => {
    setSmartPrefs((prev) => {
      const next: SmartAlertPrefs = { ...prev, [key]: !prev[key] };
      saveSmartAlertPrefs(next);
      if (key === 'tossAlert' || key === 'matchStartAlert') {
        setNotificationPrefs((np) => ({
          ...np,
          matchStart: next.matchStartAlert || next.tossAlert
        }));
      }
      if (key === 'wicketAlert') {
        setNotificationPrefs((np) => ({ ...np, wickets: next.wicketAlert }));
      }
      if (key === 'fiftyAlert' || key === 'hundredAlert') {
        setNotificationPrefs((np) => ({ ...np, milestones: next.fiftyAlert || next.hundredAlert }));
      }
      if (key === 'voiceEnabled' && !next.voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  }, []);

  const handleSetAllSmartPrefs = useCallback((enabled: boolean) => {
    setSmartPrefs((prev) => {
      const next: SmartAlertPrefs = { ...prev };
      CRICKET_ALERT_EVENTS.forEach((ev) => {
        next[ev.prefKey] = enabled;
      });
      saveSmartAlertPrefs(next);
      setNotificationPrefs({
        matchStart: enabled,
        wickets: enabled,
        milestones: enabled,
        breakingNews: enabled
      });
      return next;
    });
  }, []);

  const handleRequestPush = async () => {
    const res = await requestNotificationPermission({
      userName: userProfileRef.current?.userName || 'Cricket Fan',
      langCode: 'bn',
      prefs: smartPrefsRef.current
    });

    if (res.status === 'granted') {
      setPushEnabled(true);
      const liveMatch =
        matchesRef.current.find((m) => m.status === 'live') || matchesRef.current[0];
      const matchLabel = liveMatch
        ? `${liveMatch.team1.shortName} vs ${liveMatch.team2.shortName}`
        : undefined;
      showToast(res.message);
      await triggerSmartVoiceAlert('match_start', {
        userName: userProfileRef.current?.userName,
        langCode: 'bn',
        prefs: smartPrefsRef.current,
        matchId: liveMatch?.id,
        matchLabel,
        ignoreEventToggle: true,
        onToast: showToast
      });
      return;
    }
    showToast(res.message);
  };

  // Placement 1: App Open Ad (once per session, max 1 per 4 hours — suppressed on first-open onboarding)
  useEffect(() => {
    if (!userProfile) return;
    if (adMobManager.shouldShowAppOpenAd(isPremium)) {
      adMobManager.markAppOpenShown();
      setShowAppOpenAd(true);
    }
    // Run only on initial mount (not on resume)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Placement 2: Every 3 Overs Interstitial during Live Match
  useEffect(() => {
    if (!isMatchDetailsOpen || !selectedMatch || selectedMatch.status !== 'live') return;

    const isTeam2Batting =
      selectedMatch.team2.score &&
      selectedMatch.team2.score !== 'Yet to Bat' &&
      selectedMatch.team2.overs !== '0.0';
    const battingOvers = isTeam2Batting ? selectedMatch.team2.overs : selectedMatch.team1.overs;
    const [ovStr, ballStr] = (battingOvers || '0.0').split('.');
    const ovNum = parseInt(ovStr, 10) || 0;
    const ballNum = parseInt(ballStr, 10) || 0;

    let prevRecorded = lastOverProcessedRef.current.get(selectedMatch.id);
    if (prevRecorded === undefined) {
      // Seed baseline to the currently completed over count (e.g. 44 at 44.4)
      prevRecorded = ballNum === 6 ? ovNum + 1 : ovNum;
      lastOverProcessedRef.current.set(selectedMatch.id, prevRecorded);
      return;
    }

    let completedOver: number | null = null;
    if (ballNum === 6) completedOver = ovNum + 1;
    else if (ballNum === 0 && ovNum > 0) completedOver = ovNum;

    if (completedOver !== null && completedOver > prevRecorded) {
      lastOverProcessedRef.current.set(selectedMatch.id, completedOver);
      if (
        completedOver % 3 === 0 &&
        !interstitialAd &&
        adMobManager.canShowOverInterstitial(completedOver, isPremium)
      ) {
        adMobManager.recordOverInterstitialShown();
        setInterstitialAd({
          type: 'over',
          subtitle: `${selectedMatch.team1.shortName} v ${selectedMatch.team2.shortName} • End of Over ${completedOver}`
        });
      }
    }
  }, [matches, selectedMatch, isMatchDetailsOpen, isPremium, interstitialAd]);

  // Placement 3: Navigation Interstitial (90s cooldown, skip quick tab switching, max 2 per 3 min)
  const navigateWithInterstitial = useCallback(
    (subtitle: string, performNavigation: () => void) => {
      if (!interstitialAd && adMobManager.canShowNavigationInterstitial(isPremium)) {
        adMobManager.recordNavigationInterstitialShown();
        setInterstitialAd({
          type: 'navigation',
          subtitle,
          onAfterClose: performNavigation
        });
        return;
      }
      performNavigation();
    },
    [interstitialAd, isPremium]
  );

  const openMatchDetails = (
    matchId: string,
    tabToOpen: 'broadcast' | 'commentary' | 'scorecard' | 'fantasy' | 'live' | 'signals' | 'poll' = 'live'
  ) => {
    const targetMatch = matchesRef.current.find((m) => m.id === matchId);
    const label = targetMatch
      ? `${targetMatch.team1.shortName} v ${targetMatch.team2.shortName}`
      : 'Match Center';
    navigateWithInterstitial(label, () => {
      setSelectedMatchId(matchId);
      setIsMatchDetailsOpen(true);
      setActiveMatchSubTab(
        tabToOpen === 'broadcast'
          ? 'broadcast'
          : tabToOpen === 'fantasy'
            ? 'fantasy'
            : tabToOpen === 'signals'
              ? 'signals'
              : tabToOpen === 'poll'
                ? 'poll'
                : 'live'
      );
      setRequestedSubTab({ tab: tabToOpen, ts: Date.now() });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const closeMatchDetails = () => {
    setIsMatchDetailsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSound = () => {
    const nextSound = !soundEnabled;
    setSoundEnabled(nextSound);
    cricketAudio.setSoundEnabled(nextSound);
  };

  const handleSelectLanguage = (code: string) => {
    saveManualLanguagePreference(code);
    setIsAutoLanguage(false);
    setSelectedLanguageCode(code);
    setLang(code === 'bn' ? 'bn' : 'en');
    const langMeta = WORLD_LANGUAGES.find((l) => l.code === code);
    if (langMeta) {
      showToast(`${langMeta.flag} ${langMeta.nativeName} (${langMeta.name})`);
    }
  };

  const handleResetAutoLanguage = async () => {
    clearManualLanguagePreference();
    const detected = detectLanguageFromCountryOrDevice();
    let finalCode = detected.langCode;
    let countryLabel = detected.countryLabel;

    try {
      const res = await fetch('/api/locale');
      if (res.ok) {
        const data = await res.json();
        if (data?.suggestedLangCode && WORLD_LANGUAGES.some((l) => l.code === data.suggestedLangCode)) {
          finalCode = data.suggestedLangCode;
          countryLabel = data.countryCode || countryLabel;
        }
      }
    } catch {
      // Fallback to timezone/device detection
    }

    setIsAutoLanguage(true);
    setSelectedLanguageCode(finalCode);
    setLang(finalCode === 'bn' ? 'bn' : 'en');
    const langMeta = WORLD_LANGUAGES.find((l) => l.code === finalCode);
    showToast(
      `🌐 ${countryLabel ? `${countryLabel} → ` : ''}${langMeta?.nativeName || finalCode}`
    );
  };

  const handleSimulateBall = (matchId: string) => {
    setMatches((prevMatches) => {
      return prevMatches.map((match) => {
        if (match.id !== matchId || match.status !== 'live') return match;

        const updatedMatch = { ...match };
        const activeBatsmen = [...updatedMatch.activeBatsmen];
        const activeBowlers = [...updatedMatch.activeBowlers];
        const strikerIdx = activeBatsmen.findIndex((b) => b.isStriker);
        const striker = strikerIdx !== -1 ? { ...activeBatsmen[strikerIdx] } : null;
        const nonStrikerIdx = activeBatsmen.findIndex((b) => !b.isStriker);
        const nonStriker = nonStrikerIdx !== -1 ? { ...activeBatsmen[nonStrikerIdx] } : null;
        const bowler = activeBowlers[0] ? { ...activeBowlers[0] } : null;

        const [scorePart, wicketsPart] = updatedMatch.team2.score.split('/');
        const parsedScore = parseInt(scorePart, 10);
        const parsedWickets = parseInt(wicketsPart, 10);
        let currentRuns = Number.isNaN(parsedScore) ? 228 : parsedScore;
        let currentWickets = Number.isNaN(parsedWickets) ? 5 : parsedWickets;

        const [overStr, ballStr] = updatedMatch.team2.overs.split('.');
        const parsedOver = parseInt(overStr, 10);
        const parsedBall = parseInt(ballStr, 10);
        let currentOver = Number.isNaN(parsedOver) ? 0 : parsedOver;
        let currentBall = (Number.isNaN(parsedBall) ? 0 : parsedBall) + 1;

        let isOverComplete = false;
        if (currentBall > 6) {
          currentBall = 1;
          currentOver += 1;
          isOverComplete = true;
        }

        const ballDisplayOver = `${currentOver}.${currentBall}`;
        const rand = Math.random();
        let runScored = 0;
        let tag: BallCommentary['tag'] = 'SINGLE';
        let commText = '';
        let recentBallType: 'normal' | 'four' | 'six' | 'wicket' = 'normal';

        if (rand < 0.28) {
          runScored = 0;
          tag = 'DOT';
          recentBallType = 'normal';
          commText = `${bowler?.name || 'Bowler'} delivers a pinpoint yorker on middle stump. Jammed out back down the pitch.`;
          cricketAudio.playBatHit();
        } else if (rand < 0.62) {
          runScored = 1;
          tag = 'SINGLE';
          recentBallType = 'normal';
          commText = `Fuller delivery on the pads, nudged softly towards deep mid-wicket for a quick single.`;
          cricketAudio.playBatHit();
        } else if (rand < 0.76) {
          runScored = 2;
          tag = 'SINGLE';
          recentBallType = 'normal';
          commText = `Worked with soft hands between mid-on and deep square leg for two comfortable runs.`;
          cricketAudio.playBatHit();
        } else if (rand < 0.88) {
          runScored = 4;
          tag = 'FOUR';
          recentBallType = 'four';
          commText = `FOUR! Overpitched outside off, ${striker?.name || 'Batter'} leans into a glorious cover drive through the gap!`;
          cricketAudio.playBatHit();
          cricketAudio.playFourFanfare();
        } else if (rand < 0.95) {
          runScored = 6;
          tag = 'SIX';
          recentBallType = 'six';
          commText = `SIX! ${striker?.name || 'Batter'} clears the front leg and clobbers it deep over long-on!`;
          cricketAudio.playBatHit();
          cricketAudio.playSixCelebration();
        } else {
          runScored = 0;
          tag = 'WICKET';
          recentBallType = 'wicket';
          currentWickets += 1;
          commText = `OUT! ${bowler?.name || 'Bowler'} produces a searing inswinging yorker that shatters the stumps!`;
          cricketAudio.playBatHit();
          cricketAudio.playWicketAlert();
        }

        currentRuns += runScored;
        const newScore = `${currentRuns}/${currentWickets}`;
        const newOvers = `${currentOver}.${currentBall}`;

        if (striker && tag !== 'WICKET') {
          striker.runs += runScored;
          striker.balls += 1;
          if (runScored === 4) striker.fours += 1;
          if (runScored === 6) striker.sixes += 1;
          striker.strikeRate = (striker.runs / striker.balls) * 100;
        }

        if (striker && nonStriker) {
          if (runScored === 1 || isOverComplete) {
            striker.isStriker = !striker.isStriker;
            nonStriker.isStriker = !nonStriker.isStriker;
          }
          activeBatsmen[strikerIdx] = striker;
          activeBatsmen[nonStrikerIdx] = nonStriker;
        }

        if (bowler) {
          bowler.runs += runScored;
          if (tag === 'WICKET') bowler.wickets += 1;
          bowler.overs = `${currentOver}.${currentBall}`;
          activeBowlers[0] = bowler;
        }

        const target = updatedMatch.target || 246;
        const runsNeeded = Math.max(0, target - currentRuns);
        const totalBallsLeft = Math.max(0, 50 * 6 - (currentOver * 6 + currentBall));

        let statusText = `${updatedMatch.team2.name} need ${runsNeeded} runs in ${totalBallsLeft} balls`;
        if (runsNeeded <= 0) {
          statusText = `${updatedMatch.team2.name} won by ${10 - currentWickets} wickets!`;
          updatedMatch.status = 'completed';
          setIsAutoSimulating(false);
        } else if (currentWickets >= 10 || totalBallsLeft <= 0) {
          statusText = `${updatedMatch.team1.name} won the match!`;
          updatedMatch.status = 'completed';
          setIsAutoSimulating(false);
        }

        const winProbTeam2 = Math.min(98, Math.max(2, Math.round(72 + runScored * 2 - (tag === 'WICKET' ? 18 : 0))));
        const winProbTeam1 = 100 - winProbTeam2;

        // If simulation just finished the match, also announce Man of the Match cleanly
        if (updatedMatch.status === 'completed') {
          const topBatter = activeBatsmen[0]?.name || 'Mehidy Hasan Miraz';
          window.setTimeout(() => {
            void dispatchCricketNotification({
              eventId: `${updatedMatch.id}:man_of_the_match`,
              type: 'man_of_the_match',
              matchId: updatedMatch.id,
              matchLabel: `${updatedMatch.team1.shortName} vs ${updatedMatch.team2.shortName}`,
              detailText: `ম্যান অফ দ্যা ম্যাচ হয়েছেন ${topBatter}!`
            });
          }, 900);
        }

        const newCommentaryItem: BallCommentary = {
          id: `c-sim-${Date.now()}`,
          over: ballDisplayOver,
          ballNumber: currentBall,
          runs: runScored,
          bowler: bowler?.name || 'Mohammed Siraj',
          batsman: striker?.name || 'Shakib Al Hasan',
          text: commText,
          tag,
          timestamp: 'Just now'
        };

        const updatedRecentBalls = [
          ...updatedMatch.recentBalls.slice(1),
          { run: tag === 'WICKET' ? 'W' : `${runScored}`, type: recentBallType }
        ];

        return {
          ...updatedMatch,
          team2: {
            ...updatedMatch.team2,
            score: newScore,
            overs: newOvers,
            wickets: currentWickets
          },
          statusText,
          activeBatsmen,
          activeBowlers,
          recentBalls: updatedRecentBalls,
          commentary: [newCommentaryItem, ...updatedMatch.commentary],
          winProbability: { team1: winProbTeam1, team2: winProbTeam2 }
        };
      });
    });
  };

  useEffect(() => {
    if (isAutoSimulating) {
      autoSimIntervalRef.current = window.setInterval(() => {
        handleSimulateBall(selectedMatchId);
      }, 3400);
    } else if (autoSimIntervalRef.current) {
      clearInterval(autoSimIntervalRef.current);
      autoSimIntervalRef.current = null;
    }
    return () => {
      if (autoSimIntervalRef.current) {
        clearInterval(autoSimIntervalRef.current);
      }
    };
  }, [isAutoSimulating, selectedMatchId]);

  const handleResetSimulation = (matchId: string) => {
    setIsAutoSimulating(false);
    const original = MATCHES_DATA.find((m) => m.id === matchId);
    if (original) {
      setMatches((prev) =>
        prev.map((m) => (m.id === matchId ? JSON.parse(JSON.stringify(original)) : m))
      );
    }
  };

  const navigateMoreSubView = (sub: MoreSubView, withInterstitial = false) => {
    const go = () => {
      setIsMatchDetailsOpen(false);
      setSelectedSeries(null);
      setCurrentTab('more');
      setMoreSubView(sub);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    if (withInterstitial) {
      navigateWithInterstitial(sub === 'fantasy' ? 'Fantasy Master 11' : sub, go);
    } else {
      go();
    }
  };

  const openSeriesDetail = (seriesName: string, tab: SeriesTab = 'matches') => {
    navigateWithInterstitial(seriesName, () => {
      setIsMatchDetailsOpen(false);
      setActiveSeriesSubTab(tab);
      setSelectedSeries({ name: seriesName, tab });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const isProfileMenuOpen = currentTab === 'profile' || currentTab === 'more';

  const hasCustomGreenHeader =
    isMatchDetailsOpen ||
    selectedSeries !== null ||
    currentTab === 'upcoming' ||
    currentTab === 'videos' ||
    currentTab === 'seriesHub' ||
    (isProfileMenuOpen && moreSubView !== 'menu');

  const isEdgeToEdgeTopTab =
    isMatchDetailsOpen ||
    currentTab === 'upcoming' ||
    (!selectedSeries && (currentTab === 'videos' || currentTab === 'seriesHub'));

  const getMoreSubTitle = (sub: MoreSubView): string => {
    switch (sub) {
      case 'series':
        return t(selectedLanguageCode, 'browseSeries');
      case 'archives':
        return t(selectedLanguageCode, 'archives');
      case 'teams':
        return t(selectedLanguageCode, 'browseTeam');
      case 'players':
        return t(selectedLanguageCode, 'browsePlayer');
      case 'auction':
        return t(selectedLanguageCode, 'auctionTracker');
      case 'rankingsMen':
        return t(selectedLanguageCode, 'iccRankingsMen');
      case 'rankingsWomen':
        return t(selectedLanguageCode, 'iccRankingsWomen');
      case 'records':
        return t(selectedLanguageCode, 'records');
      case 'wtc':
        return t(selectedLanguageCode, 'iccWtc');
      case 'photos':
        return t(selectedLanguageCode, 'photos');
      case 'quotes':
        return t(selectedLanguageCode, 'quotes');
      case 'support':
        return t(selectedLanguageCode, 'getSupport');
      case 'rate':
        return t(selectedLanguageCode, 'rateApp');
      case 'preferences':
        return t(selectedLanguageCode, 'preferences');
      case 'about':
        return t(selectedLanguageCode, 'aboutApp');
      case 'privacy':
        return pickLang(selectedLanguageCode, {
          en: 'Privacy Policy',
          bn: 'গোপনীয়তা নীতি',
          hi: 'गोपनीयता नीति',
          ur: 'رازداری کی پالیسی',
          ar: 'سياسة الخصوصية'
        });
      case 'terms':
        return pickLang(selectedLanguageCode, {
          en: 'Terms Of Use',
          bn: 'ব্যবহারের শর্তাবলী',
          hi: 'उपयोग की शर्तें',
          ur: 'استعمال کی شرائط',
          ar: 'شروط الاستخدام'
        });
      case 'points':
        return t(selectedLanguageCode, 'pointsTable');
      case 'fantasy':
        return t(selectedLanguageCode, 'fantasyMaster11');
      case 'notifications':
        return t(selectedLanguageCode, 'notificationSettings');
      case 'profile':
        return pickLang(selectedLanguageCode, {
          en: 'Profile',
          hi: 'प्रोफ़ाइल',
          bn: 'প্রোফাইল',
          ur: 'پروفائل',
          ar: 'الملف الشخصي'
        });
      default:
        return t(selectedLanguageCode, 'moreTitle');
    }
  };

  const handleUpdateUserName = (newName: string) => {
    const updated = saveUserProfile({ userName: newName });
    setUserProfile(updated);
    showToast(`${updated.userName}`);
  };

  return (
    <div className="min-h-screen bg-[#f4f5f7] dark:bg-[#0B0F17] text-[#0f0f0f] dark:text-slate-100 flex flex-col transition-colors">
      {/* Main App Header (Logo + Language Switcher + Search + Bell + PRO ৳199 + Profile) */}
      {!hasCustomGreenHeader && (
        <CricbuzzHeader
          currentTab={currentTab}
          onSelectTab={(tab) => {
            const target = tab === 'matches' ? 'home' : tab;
            if (target === currentTab && !isMatchDetailsOpen && !selectedSeries) return;
            if (target === 'ai') {
              if (isMatchDetailsOpen) {
                setAiReturnTarget({
                  type: 'match',
                  matchId: selectedMatchId,
                  subTab: activeMatchSubTab,
                  matchLabel: `${selectedMatch.team1.shortName} vs ${selectedMatch.team2.shortName}`
                });
              } else if (currentTab !== 'ai') {
                setAiReturnTarget({ type: 'tab', tab: currentTab });
              }
            }
            navigateWithInterstitial(target.toUpperCase(), () => {
              setCurrentTab(target);
              setIsMatchDetailsOpen(false);
              setSelectedSeries(null);
              if (target === 'home' || target === 'profile' || target === 'more') {
                setMoreSubView('menu');
              }
            });
          }}
          lang={lang}
          selectedLanguageCode={selectedLanguageCode}
          onSelectLanguage={handleSelectLanguage}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          isPremium={isPremium}
          onOpenPremiumModal={() => setIsPremiumModalOpen(true)}
          pushEnabled={pushEnabled}
          onRequestPushPermission={handleRequestPush}
          onOpenSearch={() => setIsSearchOpen(true)}
          onResetAutoLanguage={handleResetAutoLanguage}
          isAutoLanguage={isAutoLanguage}
          userProfile={userProfile}
          onOpenProfile={() => setIsProfileModalOpen(true)}
        />
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-[66px] right-4 z-[1150] bg-[#0f0f0f] text-[#ffcc00] px-4 py-2 rounded-lg shadow-lg text-xs font-bold border border-[#ffcc00]/40">
          {toastMessage}
        </div>
      )}

      {/* Main Content Area */}
      <main
        style={{
          paddingTop: isEdgeToEdgeTopTab ? '0px' : '56px',
          paddingBottom: isPremium ? '64px' : '112px'
        }}
        className="flex-1 max-w-7xl w-full mx-auto relative z-[1]"
      >
        {/* MATCH DETAILS VIEW (Gated by Cloudflare Turnstile before viewing Live Scores) */}
        {isMatchDetailsOpen ? (
          !isTurnstileVerified ? (
            <TurnstileGate isDarkMode={isDarkMode} onVerified={handleTurnstileVerified} />
          ) : (
            <div id="match-details-page" className="px-3 sm:px-6">
            <LiveMatchCenter
              match={selectedMatch}
              lang={lang}
              langCode={selectedLanguageCode}
              isPremium={isPremium}
              onSimulateBall={handleSimulateBall}
              isAutoSimulating={isAutoSimulating}
              onToggleAutoSimulation={() => setIsAutoSimulating((p) => !p)}
              onResetSimulation={handleResetSimulation}
              onBackToMatches={closeMatchDetails}
              onOpenSchedule={() => navigateMoreSubView('schedule')}
              onOpenSeries={(seriesName, tab) => openSeriesDetail(seriesName, tab || 'matches')}
              onRequestPushPermission={handleRequestPush}
              onOpenPremiumModal={() => setIsPremiumModalOpen(true)}
              onSelectPlayer={(name) => setSelectedPlayerName(name)}
              onActiveTabChange={(subTab) => setActiveMatchSubTab(subTab)}
              onNavigateWithAd={navigateWithInterstitial}
              requestedSubTab={requestedSubTab}
              allMatches={matches}
              onSelectMatch={(id) => openMatchDetails(id, 'live')}
              userProfile={userProfile}
              onOpenProfile={() => setIsProfileModalOpen(true)}
              onOpenAskAi={(promptText) => {
                setAiReturnTarget({
                  type: 'match',
                  matchId: selectedMatchId,
                  subTab: activeMatchSubTab,
                  matchLabel: `${selectedMatch.team1.shortName} vs ${selectedMatch.team2.shortName}`
                });
                if (promptText) {
                  try {
                    sessionStorage.setItem('cm_pending_ai_prompt', promptText);
                  } catch {
                    // ignore storage errors
                  }
                }
                setIsMatchDetailsOpen(false);
                setCurrentTab('ai');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
          )
        ) : selectedSeries ? (
          !isTurnstileVerified ? (
            <TurnstileGate isDarkMode={isDarkMode} onVerified={handleTurnstileVerified} />
          ) : (
            <div className="px-3 sm:px-6">
              <SeriesDetailView
                seriesName={selectedSeries.name}
                initialTab={selectedSeries.tab}
                allMatches={matches}
                newsList={newsList}
                lang={lang}
                langCode={selectedLanguageCode}
                onBack={() => setSelectedSeries(null)}
                onSelectMatch={(id) => openMatchDetails(id, 'live')}
                onSelectPlayer={(name) => setSelectedPlayerName(name)}
                onRequestPush={handleRequestPush}
                onTabChange={(subTab) => setActiveSeriesSubTab(subTab)}
                onNavigateWithAd={navigateWithInterstitial}
              />
            </div>
          )
        ) : (
          <div id="match-center-list">
            {/* ==================== TAB 1: HOME ==================== */}
            {(currentTab === 'home' || currentTab === 'live') &&
              (!isTurnstileVerified ? (
                <TurnstileGate isDarkMode={isDarkMode} onVerified={handleTurnstileVerified} />
              ) : (
              <CricketGuruHome
                matches={matches}
                selectedMatchId={selectedMatchId}
                newsList={newsList}
                featuredVideos={FEATURED_VIDEOS}
                isRefreshingScores={isRefreshingScores}
                isPremium={isPremium}
                lang={lang}
                langCode={selectedLanguageCode}
                forcedSubTab={currentTab === 'live' ? 'live' : 'featured'}
                onSubTabChange={(subTab) => setCurrentTab(subTab === 'live' ? 'live' : 'home')}
                onOpenUpcomingPage={() => {
                  setCurrentTab('upcoming');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenMatchDetails={(id, subTab) => openMatchDetails(id, subTab || 'live')}
                onOpenSeries={(seriesName, tab) => openSeriesDetail(seriesName, tab || 'matches')}
                onNavigateMore={(subView, withInterstitial) =>
                  navigateMoreSubView(subView, withInterstitial)
                }
                onOpenTab={(tab) => {
                  if (tab === 'ai') {
                    setAiReturnTarget({ type: 'tab', tab: currentTab });
                  }
                  navigateWithInterstitial(tab.toUpperCase(), () => setCurrentTab(tab));
                }}
                onToggleMatchBell={handleRequestPush}
                onOpenSearch={() => setIsSearchOpen(true)}
                onOpenPremium={() => setIsPremiumModalOpen(true)}
                onSelectPlayer={(name) => setSelectedPlayerName(name)}
                userProfile={userProfile}
                onOpenProfile={() => setIsProfileModalOpen(true)}
                smartPrefs={smartPrefs}
                onToggleSmartPref={handleToggleSmartPref}
                onSetAllSmartPrefs={handleSetAllSmartPrefs}
                pushEnabled={pushEnabled}
                onRequestPush={handleRequestPush}
                onToast={showToast}
              />
              ))}

            {/* ==================== UPCOMING PAGE ==================== */}
            {currentTab === 'upcoming' && (
              <UpcomingPage
                matches={matches}
                isPremium={isPremium}
                lang={lang}
                langCode={selectedLanguageCode}
                userProfile={userProfile}
                onBackHome={() => {
                  setCurrentTab('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenProfile={() => setIsProfileModalOpen(true)}
                onOpenMatchDetails={(id, subTab) => openMatchDetails(id, subTab || 'live')}
                onOpenPremium={() => setIsPremiumModalOpen(true)}
                onOpenAskAi={(promptText) => {
                  setAiReturnTarget({ type: 'upcoming' });
                  if (promptText) {
                    try {
                      sessionStorage.setItem('cm_pending_ai_prompt', promptText);
                    } catch {
                      // ignore storage errors
                    }
                  }
                  setCurrentTab('ai');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* ==================== TAB 2: MATCHES (FIXTURES & LIVE) ==================== */}
            {currentTab === 'matches' &&
              (!isTurnstileVerified ? (
                <TurnstileGate isDarkMode={isDarkMode} onVerified={handleTurnstileVerified} />
              ) : (
              <CricketGuruFixturesTab
                matches={matches}
                isPremium={isPremium}
                langCode={selectedLanguageCode}
                onOpenMatchDetails={(id) => openMatchDetails(id, 'live')}
                onOpenPremium={() => setIsPremiumModalOpen(true)}
              />
              ))}

            {/* ==================== TAB 3: ASK AI (WHATSAPP CHAT) ==================== */}
            {currentTab === 'ai' && (
              <AskAiTab
                matches={matches}
                selectedMatch={selectedMatch}
                langCode={selectedLanguageCode}
                userName={userProfile?.userName || 'Cricket Fan'}
                backLabel={
                  aiReturnTarget?.type === 'match'
                    ? pickLang(selectedLanguageCode, {
                        en: `Back to Match • ${aiReturnTarget.matchLabel}`,
                        hi: `मैच पर वापस जाएँ • ${aiReturnTarget.matchLabel}`,
                        bn: `খেলায় ফিরে যান • ${aiReturnTarget.matchLabel}`,
                        ur: `میچ پر واپس جائیں • ${aiReturnTarget.matchLabel}`,
                        ar: `العودة إلى المباراة • ${aiReturnTarget.matchLabel}`
                      })
                    : aiReturnTarget?.type === 'upcoming'
                      ? pickLang(selectedLanguageCode, {
                          en: 'Back to Upcoming Matches',
                          hi: 'आगामी मैचों पर वापस जाएँ',
                          bn: 'আগের পেজে ফিরে যান',
                          ur: 'آنے والے میچز پر واپس جائیں',
                          ar: 'العودة إلى المباريات القادمة'
                        })
                      : aiReturnTarget?.type === 'tab' &&
                          (aiReturnTarget.tab === 'home' || aiReturnTarget.tab === 'live')
                        ? pickLang(selectedLanguageCode, {
                            en: 'Back to Home',
                            hi: 'होम पेज पर वापस जाएँ',
                            bn: 'হোম পেজে ফিরে যান',
                            ur: 'ہوم پیج پر واپس جائیں',
                            ar: 'العودة إلى الرئيسية'
                          })
                        : aiReturnTarget?.type === 'tab' && aiReturnTarget.tab !== 'ai'
                          ? pickLang(selectedLanguageCode, {
                              en: 'Back to Previous Screen',
                              hi: 'पिछली स्क्रीन पर वापस जाएँ',
                              bn: 'আগের পেজে ফিরে যান',
                              ur: 'پچھلی اسکرین پر واپس جائیں',
                              ar: 'العودة إلى الشاشة السابقة'
                            })
                          : pickLang(selectedLanguageCode, {
                              en: 'Back to Home',
                              hi: 'होम पेज पर वापस जाएँ',
                              bn: 'হোম পেজে ফিরে যান',
                              ur: 'ہوم پیج پر واپس جائیں',
                              ar: 'العودة إلى الرئيسية'
                            })
                }
                backBadgeText={
                  aiReturnTarget?.type === 'match'
                    ? (() => {
                        const m = matches.find((item) => item.id === aiReturnTarget.matchId) || selectedMatch;
                        return `${m.team1.shortName} ${m.team1.score}`;
                      })()
                    : undefined
                }
                onBack={() => {
                  const target = aiReturnTarget;
                  setAiReturnTarget(null);
                  if (target?.type === 'match') {
                    setSelectedMatchId(target.matchId);
                    setIsMatchDetailsOpen(true);
                    const sub =
                      target.subTab === 'broadcast' ||
                      target.subTab === 'commentary' ||
                      target.subTab === 'scorecard' ||
                      target.subTab === 'fantasy' ||
                      target.subTab === 'live' ||
                      target.subTab === 'signals' ||
                      target.subTab === 'poll'
                        ? target.subTab
                        : 'live';
                    setRequestedSubTab({ tab: sub, ts: Date.now() });
                  } else if (target?.type === 'upcoming') {
                    setIsMatchDetailsOpen(false);
                    setCurrentTab('upcoming');
                  } else if (target?.type === 'tab' && target.tab !== 'ai') {
                    setIsMatchDetailsOpen(false);
                    setCurrentTab(target.tab);
                  } else {
                    setIsMatchDetailsOpen(false);
                    setCurrentTab('home');
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* ==================== TAB 4: FEED (CRICKET STORIES & SHORTS) ==================== */}
            {(currentTab === 'feed' || currentTab === 'news') && (
              <div className="px-3 sm:px-6 pt-3 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex rounded-xl bg-white dark:bg-[#131A26] p-1 border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setCurrentTab('feed')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                        currentTab === 'feed' || currentTab === 'news'
                          ? 'bg-[#10b981] text-[#052e16]'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {pickLang(selectedLanguageCode, {
                        en: 'News Feed',
                        hi: 'समाचार फ़ीड',
                        bn: 'নিউজ ফিড',
                        ur: 'نیوز فیڈ',
                        ar: 'أخبار الكريكيت'
                      })}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentTab('videos')}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-extrabold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      {pickLang(selectedLanguageCode, {
                        en: 'Shorts & Reels',
                        hi: 'शॉर्ट्स और रील्स',
                        bn: 'শর্টস ও রিলস',
                        ur: 'شارٹس اور ریلز',
                        ar: 'مقاطع قصيرة'
                      })}
                    </button>
                  </div>
                </div>
                <NewsAndEditorial
                  lang={lang}
                  langCode={selectedLanguageCode}
                  newsList={newsList}
                  onAddNews={handleAddNews}
                  onDeleteNews={handleDeleteNews}
                  onSelectMatchFromNews={(matchId) => openMatchDetails(matchId, 'live')}
                />
              </div>
            )}

            {/* ==================== VIDEOS / SHORTS (Reachable from Feed) ==================== */}
            {currentTab === 'videos' && (
              <CricketGuruFlicksTab
                featuredVideos={FEATURED_VIDEOS}
                newsList={newsList}
                matches={matches}
                onOpenMatchVideo={(matchId) => openMatchDetails(matchId, 'broadcast')}
              />
            )}

            {/* ==================== SERIES HUB ==================== */}
            {currentTab === 'seriesHub' &&
              (!isTurnstileVerified ? (
                <TurnstileGate isDarkMode={isDarkMode} onVerified={handleTurnstileVerified} />
              ) : (
                <CricketGuruSeriesTab
                  matches={matches}
                  onOpenMatchDetails={(id) => openMatchDetails(id, 'live')}
                  onSelectPlayer={(name) => setSelectedPlayerName(name)}
                  onActiveSeriesChange={(shortLabel) => setActiveSeriesTabLabel(shortLabel)}
                />
              ))}

            {/* ==================== TAB 5: PROFILE & MORE HUB ==================== */}
            {isProfileMenuOpen && (
              <div>
                {moreSubView !== 'menu' && moreSubView !== 'schedule' && (
                  <header className="fixed top-0 left-0 right-0 h-[56px] bg-[#0B111C] text-white border-b border-slate-800 z-[1000] flex items-center gap-3 px-3 shadow-sm">
                    <button
                      type="button"
                      onClick={() =>
                        setMoreSubView(moreSubView === 'notifications' ? 'preferences' : 'menu')
                      }
                      aria-label={t(selectedLanguageCode, 'backToMoreMenu')}
                      className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h1 className="text-[18px] font-bold truncate">
                      {getMoreSubTitle(moreSubView)}
                    </h1>
                  </header>
                )}

                {moreSubView === 'menu' && (
                  <CricketGuruMoreMenu
                    langCode={selectedLanguageCode}
                    isDarkMode={isDarkMode}
                    isPremium={isPremium}
                    userProfile={userProfile}
                    onNavigateMore={(sub, withAd) => navigateMoreSubView(sub, withAd)}
                    onOpenIplArchive={() => openSeriesDetail('Indian Premier League 2026', 'matches')}
                    onOpenPremium={() => setIsPremiumModalOpen(true)}
                    onOpenPolls={() => openMatchDetails(selectedMatchId, 'poll')}
                    onOpenNews={() =>
                      navigateWithInterstitial('FEED', () => setCurrentTab('feed'))
                    }
                    onShareApp={() => {
                      const shareUrl = window.location.origin;
                      if (navigator.share) {
                        navigator
                          .share({
                            title: 'Cricket Master',
                            text: 'Follow Live Cricket Scores, Fast Line & Match Updates on Cricket Master!',
                            url: shareUrl
                          })
                          .catch(() => {
                            // user cancelled share sheet
                          });
                      } else if (navigator.clipboard) {
                        navigator.clipboard.writeText(shareUrl).catch(() => {});
                        showToast(
                          pickLang(selectedLanguageCode, {
                            en: 'App link copied to clipboard!',
                            hi: 'ऐप लिंक कॉपी हो गया!',
                            bn: 'অ্যাপ লিংক কপি হয়েছে!',
                            ur: 'ایپ لنک کاپی ہو گیا!',
                            ar: 'تم نسخ رابط التطبيق!'
                          })
                        );
                      }
                    }}
                    onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
                  />
                )}

                {moreSubView === 'schedule' && (
                  <ScheduleView
                    lang={lang}
                    langCode={selectedLanguageCode}
                    onSelectMatch={(id) => openMatchDetails(id, 'live')}
                    onBack={() => setMoreSubView('menu')}
                    onOpenSeries={(seriesName, tab) => openSeriesDetail(seriesName, tab || 'matches')}
                    onRequestPush={handleRequestPush}
                  />
                )}

                {moreSubView !== 'menu' && moreSubView !== 'schedule' && (
                  <div className="px-3 sm:px-6 pt-3 pb-4">
                    {moreSubView === 'profile' && (
                      <ProfileView
                        userProfile={userProfile}
                        isPremium={isPremium}
                        premiumSubscription={premiumSubscription}
                        langCode={selectedLanguageCode}
                        isAutoLanguage={isAutoLanguage}
                        onSelectLanguage={handleSelectLanguage}
                        onResetAutoLanguage={handleResetAutoLanguage}
                        onUpdateName={handleUpdateUserName}
                        onGoogleSynced={(profile) => {
                          setUserProfile(profile);
                          showToast(`Welcome, ${profile.userName}!`);
                        }}
                        onOpenPremium={() => setIsPremiumModalOpen(true)}
                      />
                    )}
                    {moreSubView === 'series' && (
                      <BrowseSeriesArchivesView
                        initialFilter="Ongoing"
                        onSelectSeries={(seriesName) => openSeriesDetail(seriesName, 'matches')}
                      />
                    )}
                    {moreSubView === 'archives' && (
                      <BrowseSeriesArchivesView
                        initialFilter="Archive"
                        onSelectSeries={(seriesName) => openSeriesDetail(seriesName, 'matches')}
                      />
                    )}
                    {moreSubView === 'teams' && (
                      <BrowseTeamsView onSelectPlayer={(name) => setSelectedPlayerName(name)} />
                    )}
                    {moreSubView === 'players' && (
                      <BrowsePlayersView onSelectPlayer={(name) => setSelectedPlayerName(name)} />
                    )}
                    {moreSubView === 'auction' && (
                      <AuctionTrackerView
                        langCode={selectedLanguageCode}
                        onSelectPlayer={(name) => setSelectedPlayerName(name)}
                      />
                    )}
                    {moreSubView === 'rankingsMen' && <RankingsView lang={lang} initialGender="men" />}
                    {moreSubView === 'rankingsWomen' && (
                      <RankingsView lang={lang} initialGender="women" />
                    )}
                    {moreSubView === 'records' && (
                      <RecordsStatsView onSelectPlayer={(name) => setSelectedPlayerName(name)} />
                    )}
                    {moreSubView === 'wtc' && (
                      <WorldTestChampionshipView langCode={selectedLanguageCode} />
                    )}
                    {moreSubView === 'photos' && <PhotosGalleryView />}
                    {moreSubView === 'quotes' && <QuotesView />}
                    {moreSubView === 'support' && (
                      <GetSupportView onSubmitted={(msg) => showToast(msg)} />
                    )}
                    {moreSubView === 'rate' && (
                      <RateAppView
                        onRated={(s) => showToast(`⭐ Thanks for rating Cricket Master ${s}/5!`)}
                      />
                    )}
                    {moreSubView === 'preferences' && (
                      <PreferencesView
                        langCode={selectedLanguageCode}
                        isAutoLanguage={isAutoLanguage}
                        onSelectLanguage={handleSelectLanguage}
                        onResetAutoLanguage={handleResetAutoLanguage}
                        isDarkMode={isDarkMode}
                        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
                        soundEnabled={soundEnabled}
                        onToggleSound={handleToggleSound}
                        onOpenNotifications={() => navigateMoreSubView('notifications')}
                        onOpenFantasy={() => navigateMoreSubView('fantasy')}
                        onOpenPremium={() => setIsPremiumModalOpen(true)}
                        isPremium={isPremium}
                      />
                    )}
                    {moreSubView === 'about' && (
                      <AboutAppView
                        langCode={selectedLanguageCode}
                        onOpenPrivacy={() => navigateMoreSubView('privacy')}
                        onOpenTerms={() => navigateMoreSubView('terms')}
                        onOpenSupport={() => navigateMoreSubView('support')}
                      />
                    )}
                    {moreSubView === 'privacy' && (
                      <PrivacyPolicyView langCode={selectedLanguageCode} />
                    )}
                    {moreSubView === 'terms' && (
                      <TermsOfUseView langCode={selectedLanguageCode} />
                    )}
                    {moreSubView === 'points' && (
                      <PointsTableTab lang={lang} langCode={selectedLanguageCode} />
                    )}
                    {moreSubView === 'fantasy' && (
                      <FantasyMasterTab match={selectedMatch} lang={lang} />
                    )}
                    {moreSubView === 'notifications' && (
                      <NotificationSettingsView
                        prefs={notificationPrefs}
                        onTogglePref={(key) =>
                          setNotificationPrefs((prev) => ({ ...prev, [key]: !prev[key] }))
                        }
                        smartPrefs={smartPrefs}
                        onToggleSmartPref={handleToggleSmartPref}
                        onSetAllSmartPrefs={handleSetAllSmartPrefs}
                        pushEnabled={pushEnabled}
                        onRequestPush={handleRequestPush}
                        userName={userProfile?.userName}
                        onToast={showToast}
                      />
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Bottom AdMob Banner Placeholder */}
        <FixedAdBanners
          isPremium={isPremium}
          onOpenPremiumModal={() => setIsPremiumModalOpen(true)}
          langCode={selectedLanguageCode}
          pageKey={
            isMatchDetailsOpen
              ? `match:${selectedMatchId}:${activeMatchSubTab}`
              : selectedSeries
                ? `series:${selectedSeries.name}:${activeSeriesSubTab}`
                : isProfileMenuOpen
                  ? `more:${moreSubView}`
                  : `tab:${currentTab}`
          }
        />
      </main>

      {/* 5-TAB BOTTOM NAV: Home | Matches | AI | Feed | Profile */}
      <MobileBottomNav
        currentTab={currentTab}
        liveCount={matches.filter((m) => m.status === 'live').length}
        onSelectTab={(tabId) => {
          const isSameTopView =
            tabId === currentTab && !isMatchDetailsOpen && !selectedSeries && moreSubView === 'menu';
          const executeNav = () => {
            if (tabId === 'ai') {
              if (isMatchDetailsOpen) {
                setAiReturnTarget({
                  type: 'match',
                  matchId: selectedMatchId,
                  subTab: activeMatchSubTab,
                  matchLabel: `${selectedMatch.team1.shortName} vs ${selectedMatch.team2.shortName}`
                });
              } else if (currentTab !== 'ai') {
                setAiReturnTarget({ type: 'tab', tab: currentTab });
              }
            }
            setIsMatchDetailsOpen(false);
            setSelectedSeries(null);
            setCurrentTab(tabId);
            if (tabId === 'profile' || tabId === 'more') setMoreSubView('menu');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          };
          if (isSameTopView) {
            executeNav();
            return;
          }
          navigateWithInterstitial(`Tab: ${tabId.toUpperCase()}`, executeNav);
        }}
        lang={lang}
        langCode={selectedLanguageCode}
      />

      {/* PLAYER PROFILE MODAL (Opens on tap of any Batter/Bowler/Player name) */}
      <PlayerProfileModal
        playerName={selectedPlayerName}
        onClose={() => setSelectedPlayerName(null)}
      />

      {/* GO PREMIUM MODAL (Exact Cricbuzz Plans Page) */}
      <GoPremiumModal
        isOpen={isPremiumModalOpen}
        isPremium={isPremium}
        detectedCountryCode={detectedCountryCode}
        userName={userProfile?.userName}
        onClose={() => setIsPremiumModalOpen(false)}
        onActivatePremium={(plan) => {
          const savedSub = savePremiumSubscription(
            plan || {
              planName: 'PRO · 1 Month',
              priceText: '৳ 199',
              durationMonths: 1
            }
          );
          setPremiumSubscription(savedSub);
          showToast(
            pickLang(selectedLanguageCode, {
              en: 'Premium Activated! Ads removed & Live Commentary upgraded to 5s refresh.',
              hi: 'प्रीमियम सक्रिय! सभी विज्ञापन हटा दिए गए हैं।',
              bn: 'প্রিমিয়াম সক্রিয়! সব অ্যাড বন্ধ হয়েছে এবং লাইভ আপডেট ৩ গুণ দ্রুত।',
              ur: 'پریمیم فعال! تمام اشتہارات ہٹا دیے گئے ہیں۔',
              ar: 'تم تفعيل بريميوم وإزالة الإعلانات!'
            })
          );
        }}
        onCancelPremium={() => {
          clearPremiumSubscription();
          setPremiumSubscription(null);
          showToast(
            pickLang(selectedLanguageCode, {
              en: 'Switched to standard ad-supported mode.',
              hi: 'स्टैंडर्ड मोड चालू हो गया।',
              bn: 'ফ্রি মোড চালু হয়েছে',
              ur: 'معیاری موڈ فعال ہو گیا۔',
              ar: 'تم التبديل إلى الوضع العادي.'
            })
          );
        }}
        lang={lang}
        langCode={selectedLanguageCode}
      />

      {/* GLOBAL SEARCH MODAL (Matches, Players, Teams, Series, News) */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        matches={matches}
        newsList={newsList}
        onSelectMatch={(id) => openMatchDetails(id, 'live')}
        onSelectPlayer={(name) => setSelectedPlayerName(name)}
        onOpenTeams={() => navigateMoreSubView('teams')}
        onOpenSeries={() => navigateMoreSubView('series')}
        onOpenNews={() => {
          setIsMatchDetailsOpen(false);
          setCurrentTab('feed');
        }}
        langCode={selectedLanguageCode}
      />

      {/* Placement 1: App Open Ad (Full-Screen on Launch, 1 per 4h / once per session) */}
      <AppOpenAdOverlay
        isOpen={showAppOpenAd && !isPremium}
        onClose={() => setShowAppOpenAd(false)}
        onGoPremium={() => setIsPremiumModalOpen(true)}
      />

      {/* Placements 2 & 3: Interstitial Ad (Every 3 Overs / Navigation) with 5s Close & Capping */}
      <InterstitialAdOverlay
        isOpen={Boolean(interstitialAd) && !isPremium}
        placementType={interstitialAd?.type || 'navigation'}
        subtitle={interstitialAd?.subtitle}
        onClose={() => {
          const next = interstitialAd?.onAfterClose;
          setInterstitialAd(null);
          next?.();
        }}
        onGoPremium={() => setIsPremiumModalOpen(true)}
      />

      {/* Floating Cricket Master AI Widget (Hidden on Home, Upcoming, Ask AI & Match Details where Ask AI bar is built in) */}
      {!isMatchDetailsOpen &&
        currentTab !== 'ai' &&
        currentTab !== 'home' &&
        currentTab !== 'live' &&
        currentTab !== 'upcoming' && (
        <CricketAiWidget
          matches={matches}
          selectedMatch={selectedMatch}
          isPremium={isPremium}
          langCode={selectedLanguageCode}
          userName={userProfile?.userName || 'Cricket Fan'}
        />
      )}

      {/* Top-Right Profile Quick View & Language Settings Modal */}
      <ProfileEditModal
        isOpen={isProfileModalOpen}
        userProfile={userProfile}
        isPremium={isPremium}
        premiumSubscription={premiumSubscription}
        langCode={selectedLanguageCode}
        isAutoLanguage={isAutoLanguage}
        onClose={() => setIsProfileModalOpen(false)}
        onSaveName={handleUpdateUserName}
        onSelectLanguage={handleSelectLanguage}
        onResetAutoLanguage={handleResetAutoLanguage}
        onOpenPremium={() => {
          setIsProfileModalOpen(false);
          setIsPremiumModalOpen(true);
        }}
        onGoogleSynced={(profile) => {
          setUserProfile(profile);
          showToast(profile.userName);
        }}
      />

      {/* First-Open Simple Login Popup (Shown ONLY once when no profile exists yet) */}
      {!userProfile && (
        <WelcomeLoginModal
          langCode={selectedLanguageCode}
          onComplete={(profile) => {
            setUserProfile(profile);
            void persistSmartAlertConfig({
              userName: profile.userName,
              langCode: selectedLanguageCode,
              prefs: smartPrefs
            });
            if (profile.authMethod !== 'skip') {
              void requestNotificationPermission({
                userName: profile.userName,
                langCode: selectedLanguageCode,
                prefs: smartPrefs
              }).then((res) => {
                if (res.status === 'granted') {
                  setPushEnabled(true);
                }
              });
            }
            const greetingName = formatUserGreetingName(profile.userName);
            const liveTeam =
              matches.find((m) => m.status === 'live')?.team1.shortName ||
              selectedMatch.team1.shortName ||
              'BAN';
            showToast(`${greetingName} • ${liveTeam}`);
          }}
        />
      )}

      {/* Offline Status Toast Banner */}
      <OfflineIndicator langCode={selectedLanguageCode} />
    </div>
  );
}
