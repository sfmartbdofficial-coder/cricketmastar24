import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Sparkles,
  Mic,
  Crown,
  CalendarClock,
  CheckCircle2,
  User,
  Volume2
} from 'lucide-react';
import { CricketMatch, CricketNews } from '../types/cricket';
import { pickLang, t } from '../data/i18n';
import { getBcp47ForLangCode } from '../data/languages';
import { formatUserGreetingName, UserProfile } from '../services/userProfile';
import { ADMOB_UNIT_IDS } from '../services/adMobManager';
import { SmartAlertPrefs } from '../services/smartVoiceNotification';
import { SmartVoiceAlertPanel } from './SmartVoiceAlertPanel';

export interface FeaturedVideoItem {
  id: string;
  matchId: string;
  show: string;
  title: string;
  duration: string;
  image: string;
}

type QuickMoreTarget =
  | 'schedule'
  | 'series'
  | 'points'
  | 'fantasy'
  | 'rankingsMen'
  | 'auction'
  | 'players'
  | 'preferences';

interface CricketGuruHomeProps {
  matches: CricketMatch[];
  selectedMatchId: string;
  newsList: CricketNews[];
  featuredVideos?: FeaturedVideoItem[];
  isRefreshingScores: boolean;
  isPremium: boolean;
  lang: 'en' | 'bn';
  langCode: string;
  onOpenMatchDetails: (
    matchId: string,
    subTab?: 'broadcast' | 'commentary' | 'scorecard' | 'fantasy' | 'live' | 'signals' | 'poll'
  ) => void;
  onOpenSeries: (seriesName: string, tab?: 'matches' | 'table' | 'stats' | 'squads' | 'news') => void;
  onNavigateMore: (subView: QuickMoreTarget, withInterstitial?: boolean) => void;
  onOpenTab: (tab: 'matches' | 'ai' | 'feed') => void;
  onToggleMatchBell?: () => void;
  onOpenSearch?: () => void;
  onOpenPremium: () => void;
  onSelectPlayer?: (name: string) => void;
  forcedSubTab?: 'featured' | 'live';
  onSubTabChange?: (subTab: 'featured' | 'live') => void;
  onOpenUpcomingPage?: () => void;
  userProfile?: UserProfile | null;
  onOpenProfile?: () => void;
  smartPrefs?: SmartAlertPrefs;
  onToggleSmartPref?: (key: keyof SmartAlertPrefs) => void;
  onSetAllSmartPrefs?: (enabled: boolean) => void;
  pushEnabled?: boolean;
  onRequestPush?: () => Promise<void> | void;
  onToast?: (msg: string) => void;
}

function buildBeginnerFriendlyLine(match: CricketMatch, activeCode: string): string {
  const t1Lead = match.winProbability.team1 >= match.winProbability.team2;
  const favName = t1Lead ? match.team1.shortName : match.team2.shortName;
  const favPct = Math.max(match.winProbability.team1, match.winProbability.team2);
  const shortVenue = match.venue.split(',')[0];

  if (match.status === 'upcoming') {
    return pickLang(activeCode, {
      en: `Starts ${match.startTime} • ${shortVenue}`,
      hi: `शुरू होगा: ${match.startTime} • स्थान: ${shortVenue}`,
      bn: `খেলা শুরু হবে: ${match.startTime} • ভেন্যু: ${shortVenue}`,
      ur: `شروع ہوگا: ${match.startTime} • مقام: ${shortVenue}`,
      ar: `يبدأ ${match.startTime} • ${shortVenue}`,
      fa: `شروع: ${match.startTime} • ${shortVenue}`
    });
  }

  if (match.status === 'completed') {
    return match.statusText;
  }

  if (match.format === 'TEST') {
    return pickLang(activeCode, {
      en: `Simple summary: ${match.team1.shortName} holds a big lead • ${favName} ahead (${favPct}%)`,
      hi: `सरल सार: ${match.team1.shortName} बड़ी बढ़त में • ${favName} आगे (${favPct}%)`,
      bn: `সহজ কথায়: ${match.team1.shortName} বড় ব্যবধানে এগিয়ে • জেতার সম্ভাবনা ${favName} (${favPct}%)`,
      ur: `آسان خلاصہ: ${match.team1.shortName} بڑی برتری میں • ${favName} آگے (${favPct}%)`,
      ar: `ملخص بسيط: ${match.team1.shortName} يتقدم بفارق كبير • ${favName} (${favPct}%)`,
      fa: `خلاصه ساده: ${match.team1.shortName} پیش است • شانس برد ${favName} (${favPct}%)`
    });
  }

  if (match.target && match.team2.score !== 'Yet to Bat') {
    const runsMade = parseInt(match.team2.score.split('/')[0] || '0', 10) || 0;
    const needed = Math.max(0, match.target - runsMade);
    const wktsLeft = Math.max(0, 10 - (match.team2.wickets ?? 0));
    return pickLang(activeCode, {
      en: `Simple summary: ${match.team2.shortName} needs ${needed} runs (${wktsLeft} wkts left) • ${favName} leads (${favPct}%)`,
      hi: `सरल सार: ${match.team2.shortName} को जीत के लिए ${needed} रन चाहिए (${wktsLeft} विकेट शेष) • ${favName} आगे (${favPct}%)`,
      bn: `সহজ কথায়: ${match.team2.shortName}-এর জিততে দরকার ${needed} রান (হাতে ${wktsLeft} উইকেট) • এগিয়ে ${favName} (${favPct}%)`,
      ur: `آسان خلاصہ: ${match.team2.shortName} کو جیت کے لیے ${needed} رنز درکار ہیں (${wktsLeft} وکٹیں باقی) • ${favName} آگے (${favPct}%)`,
      ar: `ملخص بسيط: يحتاج ${match.team2.shortName} إلى ${needed} جرية (${wktsLeft} ويكيت متبقية) • ${favName} يتقدم (${favPct}%)`,
      fa: `خلاصه ساده: ${match.team2.shortName} به ${needed} ران نیاز دارد (${wktsLeft} ویکت باقی) • ${favName} (${favPct}%)`
    });
  }

  return pickLang(activeCode, {
    en: `Live play • ${favName} leads (${favPct}%)`,
    hi: `मैच लाइव है • अभी ${favName} आगे (${favPct}%)`,
    bn: `খেলা চলছে • বর্তমান হিসাবে এগিয়ে ${favName} (${favPct}%)`,
    ur: `میچ لائیو ہے • اس وقت ${favName} آگے (${favPct}%)`,
    ar: `مباراة مباشرة • يتقدم ${favName} (${favPct}%)`,
    fa: `بازی زنده است • ${favName} پیش است (${favPct}%)`
  });
}

export const CricketGuruHome: React.FC<CricketGuruHomeProps> = ({
  matches,
  selectedMatchId,
  newsList,
  isRefreshingScores,
  isPremium,
  lang,
  langCode,
  onOpenMatchDetails,
  onOpenTab,
  onOpenPremium,
  onOpenUpcomingPage,
  userProfile,
  onOpenProfile,
  smartPrefs,
  onToggleSmartPref,
  onSetAllSmartPrefs,
  pushEnabled = false,
  onRequestPush,
  onToast
}) => {
  const activeCode = langCode || lang || 'en';
  const liveMatches = useMemo(() => matches.filter((m) => m.status === 'live'), [matches]);
  const upcomingMatches = useMemo(() => matches.filter((m) => m.status === 'upcoming'), [matches]);
  const recentMatches = useMemo(() => matches.filter((m) => m.status === 'completed'), [matches]);

  const carouselMatches = useMemo(() => {
    const ordered = [...liveMatches, ...upcomingMatches, ...recentMatches];
    return ordered.slice(0, 5);
  }, [liveMatches, upcomingMatches, recentMatches]);

  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [filterChip, setFilterChip] = useState<'live' | 'upcoming' | string>('live');
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const heroMatch =
    carouselMatches[activeSlideIndex] ||
    liveMatches[0] ||
    matches.find((m) => m.id === selectedMatchId) ||
    matches[0];

  const slides = useMemo(
    () => (carouselMatches.length > 0 ? carouselMatches : heroMatch ? [heroMatch] : []),
    [carouselMatches, heroMatch]
  );

  const greetingName = formatUserGreetingName(userProfile?.userName);

  const scrollToSlide = (idx: number) => {
    const clamped = Math.max(0, Math.min(idx, slides.length - 1));
    setActiveSlideIndex(clamped);
    const el = carouselRef.current;
    if (el) {
      el.scrollTo({
        left: clamped * el.clientWidth,
        behavior: 'smooth'
      });
    }
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIdx = Math.max(
      0,
      Math.min(Math.round(el.scrollLeft / el.clientWidth), slides.length - 1)
    );
    if (nextIdx !== activeSlideIndex) {
      setActiveSlideIndex(nextIdx);
    }
  };

  const handleChipSelect = (chipId: string) => {
    setFilterChip(chipId);
    if (chipId === 'upcoming') {
      if (onOpenUpcomingPage) {
        onOpenUpcomingPage();
        return;
      }
      const idx = slides.findIndex((m) => m.status === 'upcoming');
      if (idx !== -1) scrollToSlide(idx);
      else onOpenTab('matches');
      return;
    }
    if (chipId === 'live') {
      const idx = slides.findIndex((m) => m.status === 'live');
      if (filterChip === 'live') {
        const targetMatch = slides[idx !== -1 ? idx : 0] || heroMatch;
        if (targetMatch) {
          onOpenMatchDetails(targetMatch.id, 'live');
          return;
        }
      }
      scrollToSlide(idx !== -1 ? idx : 0);
      return;
    }
    const matchIdx = slides.findIndex((m) => m.id === chipId);
    if (matchIdx !== -1) {
      scrollToSlide(matchIdx);
    }
  };

  const handleAskQuickPrompt = (promptText: string) => {
    try {
      sessionStorage.setItem('cm_pending_ai_prompt', promptText);
    } catch {
      // ignore storage errors
    }
    onOpenTab('ai');
  };

  const speakHeroSummary = (
    targetMatch: CricketMatch,
    leftName: string,
    leftScore: string,
    rightName: string,
    rightScore: string,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    if (!targetMatch || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const line = buildBeginnerFriendlyLine(targetMatch, activeCode);
    const summaryText = `${targetMatch.matchNum || targetMatch.series}. ${leftName} ${leftScore}, ${rightName} ${rightScore}. ${line}`;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(summaryText);
    u.lang = getBcp47ForLangCode(activeCode);
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  return (
    <div className="min-h-full bg-[#F5F6F8] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
      <div className="px-3 sm:px-6 pt-2.5 pb-4 space-y-3">
        {/* 1. FILTER & NAME BAR (Live - Upcoming --- [Name]) */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 py-0.5 min-w-0">
            <button
              type="button"
              onClick={() => handleChipSelect('live')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all min-h-[32px] border ${
                filterChip === 'live'
                  ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-white border-red-400/80 shadow-xs'
                  : 'bg-white/80 dark:bg-[#131A26] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#ef4444] animate-live-badge shrink-0" />
              <span>{t(activeCode, 'live')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleChipSelect('upcoming')}
              className={`px-3.5 py-1 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all min-h-[32px] border ${
                filterChip === 'upcoming'
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#5BE800] dark:text-black dark:border-[#5BE800]'
                  : 'bg-white/80 dark:bg-[#131A26] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800'
              }`}
            >
              {t(activeCode, 'upcoming')}
            </button>
          </div>

          {/* Right: User Name Pill (Tap to open Profile & Language Settings) */}
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 shadow-xs text-[11.5px] font-bold text-slate-800 dark:text-slate-100 shrink-0 cursor-pointer hover:border-[#16a34a] min-h-[32px] max-w-[125px]"
          >
            <User className="w-3.5 h-3.5 text-[#16a34a] shrink-0" />
            <span className="truncate">{greetingName}</span>
          </button>
        </div>

        {/* 2. SWIPEABLE FEATURED MATCH CAROUSEL */}
        {slides.length > 0 && (
          <div className="space-y-1">
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className="flex items-start overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth rounded-2xl shadow-[0_6px_20px_rgba(15,23,42,0.06)]"
            >
              {slides.map((slideMatch) => {
                const isBplFeatured = slideMatch.id === 'bpl-khulna-dhaka-2026';
                const leftTeam = isBplFeatured ? slideMatch.team2 : slideMatch.team1;
                const rightTeam = isBplFeatured ? slideMatch.team1 : slideMatch.team2;
                const leftWinPct = isBplFeatured
                  ? slideMatch.winProbability.team2
                  : slideMatch.winProbability.team1;
                const rightWinPct = isBplFeatured
                  ? slideMatch.winProbability.team1
                  : slideMatch.winProbability.team2;

                return (
                  <section
                    key={slideMatch.id}
                    onClick={() => onOpenMatchDetails(slideMatch.id, 'live')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenMatchDetails(slideMatch.id, 'live');
                      }
                    }}
                    className={`w-full shrink-0 snap-center snap-always bg-white dark:bg-[#131A26] rounded-2xl overflow-hidden cursor-pointer transition-colors ${
                      slideMatch.status === 'live'
                        ? 'border-[1.5px] border-[#ef4444]/80'
                        : 'border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {/* Top Series / Match Header Strip */}
                    <div className="bg-slate-900 dark:bg-black text-white px-3.5 py-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[12.5px] font-extrabold tracking-tight truncate">
                          {slideMatch.matchNum || slideMatch.series}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#5BE800] shrink-0" />
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) =>
                            speakHeroSummary(
                              slideMatch,
                              leftTeam.name,
                              leftTeam.score,
                              rightTeam.name,
                              rightTeam.score,
                              e
                            )
                          }
                          aria-label="Listen to match summary"
                          title={pickLang(activeCode, {
                            en: 'Listen to summary',
                            hi: 'मैच का सार सुनें',
                            bn: 'খেলা শুনে নিন',
                            ur: 'میچ کا خلاصہ سنیں',
                            ar: 'استمع إلى الملخص'
                          })}
                          className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-[#5BE800] cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>

                        {slideMatch.status === 'live' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#ef4444] text-white text-[10px] font-black uppercase tracking-wide">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-live-badge" />
                            <span>{t(activeCode, 'live').toUpperCase()}</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-white/15 text-slate-200 text-[10px] font-bold uppercase">
                            {slideMatch.status === 'upcoming'
                              ? t(activeCode, 'upcoming')
                              : t(activeCode, 'finished')}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Clean Center Matchup: Left Team vs Right Team */}
                    <div className="px-4 pt-2 pb-1.5 flex items-center justify-between gap-3">
                      {/* Left Team */}
                      <div className="flex-1 min-w-0 flex flex-col items-center text-center">
                        <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center text-xl shadow-xs">
                          {leftTeam.flag}
                        </div>
                        <div className="mt-1 text-[14.5px] font-extrabold text-slate-900 dark:text-white truncate max-w-full">
                          {leftTeam.shortName}
                        </div>
                        {slideMatch.status !== 'upcoming' ? (
                          <div className="mt-0.5 font-mono-nums text-[15px] font-black text-[#16a34a] dark:text-[#5BE800]">
                            {leftTeam.score}
                            {leftTeam.overs && leftTeam.overs !== '0.0' && (
                              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 ml-1">
                                ({leftTeam.overs})
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="mt-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {slideMatch.startTime}
                          </div>
                        )}
                      </div>

                      {/* Center VS Badge */}
                      <div className="flex flex-col items-center shrink-0">
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-black uppercase tracking-wider">
                          {pickLang(activeCode, {
                            en: 'VS',
                            hi: 'बनाम',
                            bn: 'VS',
                            ur: 'بنام',
                            ar: 'ضد'
                          })}
                        </span>
                        {isRefreshingScores && (
                          <span className="text-[9.5px] font-bold text-[#16a34a] mt-1">
                            {pickLang(activeCode, {
                              en: 'Syncing',
                              hi: 'अपडेट हो रहा है',
                              bn: 'আপডেট হচ্ছে',
                              ur: 'اپڈیٹ ہو رہا ہے',
                              ar: 'جارٍ التحديث'
                            })}
                          </span>
                        )}
                      </div>

                      {/* Right Team */}
                      <div className="flex-1 min-w-0 flex flex-col items-center text-center">
                        <div className="w-10 h-10 rounded-full bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800/70 flex items-center justify-center text-xl shadow-xs">
                          {rightTeam.flag}
                        </div>
                        <div className="mt-1 text-[14.5px] font-extrabold text-slate-900 dark:text-white truncate max-w-full">
                          {rightTeam.shortName}
                        </div>
                        {slideMatch.status !== 'upcoming' ? (
                          <div className="mt-0.5 font-mono-nums text-[15px] font-extrabold text-slate-800 dark:text-slate-100">
                            {rightTeam.score === 'Yet to Bat' ? t(activeCode, 'yetToBat') : rightTeam.score}
                            {rightTeam.overs && rightTeam.overs !== '0.0' && (
                              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 ml-1">
                                ({rightTeam.overs})
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="mt-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate max-w-[110px]">
                            {slideMatch.format}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Simple Visual Tug-of-War Win Bar + Match Status & Venue */}
                    {slideMatch.status !== 'upcoming' ? (
                      <div className="px-4 pb-2 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold font-mono-nums">
                          <span className="text-[#16a34a] dark:text-[#5BE800]">
                            {leftTeam.shortName} {leftWinPct}%
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 text-[10px] font-sans">
                            {pickLang(activeCode, {
                              en: 'Win Chance',
                              hi: 'जीत की संभावना',
                              bn: 'কে জিততে পারে',
                              ur: 'جیتنے کا امکان',
                              ar: 'فرصة الفوز',
                              fa: 'شانس برد'
                            })}
                          </span>
                          <span className="text-sky-600 dark:text-sky-400">
                            {rightTeam.shortName} {rightWinPct}%
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                          <div
                            className="bg-[#46D300] transition-all duration-300"
                            style={{ width: `${leftWinPct}%` }}
                          />
                          <div
                            className="bg-[#0284c7] transition-all duration-300"
                            style={{ width: `${Math.max(0, 100 - leftWinPct)}%` }}
                          />
                        </div>
                        <div className="pt-1 border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-2 text-[10.5px] font-semibold">
                          <span className="text-[#16a34a] dark:text-[#5BE800] truncate">
                            {slideMatch.statusText}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 truncate max-w-[46%] text-right">
                            {slideMatch.venue.split(',')[0]}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="px-4 pb-2 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                        {slideMatch.venue}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>

            {/* Match Switcher Dots */}
            <div className="flex items-center justify-center gap-1.5 pt-0.5">
              {slides.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  aria-label={`Switch to ${m.team1.shortName} vs ${m.team2.shortName}`}
                  onClick={() => scrollToSlide(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeSlideIndex
                      ? 'w-5 bg-slate-900 dark:bg-[#5BE800]'
                      : 'w-2 bg-slate-300 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* 3. CLEAN AD CONTAINER SLOT */}
        {!isPremium && (
          <section
            data-ad-unit={ADMOB_UNIT_IDS.IN_PAGE_BANNER}
            className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-3.5 flex flex-col justify-between gap-3 min-h-[126px]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-extrabold uppercase tracking-wider">
                {pickLang(activeCode, {
                  en: 'Ad · Sponsor Slot',
                  hi: 'विज्ञापन · स्पॉन्सर स्लॉट',
                  bn: 'বিজ্ঞাপন · স্পনসর স্লট',
                  ur: 'اشتہار · اسپانسر سلاٹ',
                  ar: 'إعلان · مساحة راعي'
                })}
              </span>
              <button
                type="button"
                onClick={onOpenPremium}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-[#16a34a] dark:text-[#5BE800] border border-emerald-200 dark:border-emerald-800 text-[10.5px] font-extrabold cursor-pointer"
              >
                <Crown className="w-3 h-3" />
                <span>
                  {t(activeCode, 'removeAds')} · ৳199/
                  {pickLang(activeCode, {
                    en: 'mo',
                    hi: 'माह',
                    bn: 'মাস',
                    ur: 'ماہ',
                    ar: 'شهر'
                  })}
                </span>
              </button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center text-center py-2">
              <p className="text-[14px] font-bold text-slate-700 dark:text-slate-200">
                {pickLang(activeCode, {
                  en: 'AdMob Native Display Area',
                  hi: 'AdMob नेटिव डिस्प्ले क्षेत्र',
                  bn: 'AdMob নেটিভ ডিসপ্লে এরিয়া',
                  ur: 'AdMob نیٹو ڈسپلے ایریا',
                  ar: 'منطقة عرض AdMob'
                })}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {pickLang(activeCode, {
                  en: 'Clean sponsor placement • Go PRO ৳199/mo for an ad-free view',
                  hi: 'साफ़ विज्ञापन स्थान • बिना विज्ञापन के लिए PRO ৳199/माह लें',
                  bn: 'পরিষ্কার বিজ্ঞাপনের জায়গা • PRO নিলে বিজ্ঞাপন দেখাবে না',
                  ur: 'صاف اشتہار کی جگہ • بغیر اشتہارات کے لیے PRO ৳199/ماہ لیں',
                  ar: 'مساحة إعلانية نظيفة • اشترك في PRO لإزالة الإعلانات'
                })}
              </p>
            </div>
          </section>
        )}

        {/* 4. PROMINENT "ASK AI EXPERT" BOXED CTA */}
        <section className="space-y-2">
          <button
            type="button"
            onClick={() => onOpenTab('ai')}
            className="w-full rounded-2xl bg-gradient-to-r from-[#0B111C] via-[#11241E] to-[#0B111C] text-white border-2 border-[#5BE800] shadow-[0_8px_24px_rgba(22,163,74,0.18)] px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer hover:brightness-110 transition-all"
          >
            <div className="flex items-center gap-3 min-w-0 text-left">
              <div className="w-11 h-11 rounded-xl bg-black/60 border border-[#5BE800]/60 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#5BE800]" />
              </div>
              <div className="min-w-0">
                <div className="text-[16px] font-extrabold tracking-tight text-white flex items-center gap-1.5">
                  <span>{t(activeCode, 'askAiTitle')}</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#5BE800] text-black text-[9.5px] font-black uppercase">
                    {pickLang(activeCode, {
                      en: 'VOICE',
                      hi: 'आवाज़',
                      bn: 'ভয়েস',
                      ur: 'آواز',
                      ar: 'صوت'
                    })}
                  </span>
                </div>
                <p className="text-[11.5px] text-slate-300 truncate mt-0.5">
                  {pickLang(activeCode, {
                    en: 'Ask anything about today’s match in your language',
                    hi: 'आज के मैच के बारे में अपनी भाषा में कुछ भी पूछें',
                    bn: 'সহজ ভাষায় খেলার খবর জিজ্ঞেস করুন বা শুনে নিন',
                    ur: 'آج کے میچ کے بارے میں اپنی زبان میں کچھ بھی پوچھیں',
                    ar: 'اسأل أي شيء عن مباراة اليوم بلغتك'
                  })}
                </p>
              </div>
            </div>

            <div className="w-9 h-9 rounded-full bg-[#5BE800] text-black flex items-center justify-center shrink-0">
              <Mic className="w-4 h-4" />
            </div>
          </button>

          {/* 2 Quick One-Tap Question Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() =>
                handleAskQuickPrompt(
                  pickLang(activeCode, {
                    en: `Who is likely to win ${heroMatch?.title || "today's match"} in simple words?`,
                    hi: `${heroMatch?.title || 'आज का मैच'} कौन जीत सकता है और क्यों? सरल हिंदी में बताएं`,
                    bn: `${heroMatch?.title || 'আজকের ম্যাচে'} কে জিততে পারে এবং কেন? সহজ ভাষায় বলো`,
                    ur: `${heroMatch?.title || 'آج کا میچ'} کون جیت سکتا ہے اور کیوں؟ آسان اردو میں بتائیں`,
                    ar: `من سيفوز في ${heroMatch?.title || 'مباراة اليوم'} ولماذا؟`
                  })
                )
              }
              className="px-3 py-1.5 rounded-full bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer hover:border-[#16a34a]"
            >
              🤔 {t(activeCode, 'whoWillWin')}
            </button>
            <button
              type="button"
              onClick={() =>
                handleAskQuickPrompt(
                  pickLang(activeCode, {
                    en: 'Who is batting best right now? Explain simply',
                    hi: 'अभी कौन सा बल्लेबाज़ सबसे अच्छा खेल रहा है? सरल हिंदी में बताएं',
                    bn: 'এখন কোন ব্যাটার ভালো খেলছে? সহজ বাংলায় বলো',
                    ur: 'ابھی کون سا بلے باز سب سے اچھا کھیل رہا ہے؟ آسان اردو میں بتائیں',
                    ar: 'من أفضل ضارب حالياً؟ اشرح ببساطة'
                  })
                )
              }
              className="px-3 py-1.5 rounded-full bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer hover:border-[#16a34a]"
            >
              🏏{' '}
              {pickLang(activeCode, {
                en: 'Top batter right now?',
                hi: 'अभी कौन अच्छा खेल रहा है?',
                bn: 'কে ভালো খেলছে?',
                ur: 'ابھی کون اچھا کھیل رہا ہے؟',
                ar: 'أفضل ضارب الآن؟'
              })}
            </button>
          </div>
        </section>

        {/* 4B. SMART VOICE ALERTS (14 Bangla Push Event Toggles + Voice) */}
        {smartPrefs && onToggleSmartPref && (
          <SmartVoiceAlertPanel
            langCode={activeCode}
            userName={userProfile?.userName}
            prefs={smartPrefs}
            onTogglePref={onToggleSmartPref}
            onSetAllPrefs={onSetAllSmartPrefs}
            pushEnabled={pushEnabled}
            onRequestPush={onRequestPush || (() => {})}
            matchId={heroMatch?.id}
            matchLabel={heroMatch ? `${heroMatch.team1.shortName} vs ${heroMatch.team2.shortName}` : undefined}
            onToast={onToast}
            compact
          />
        )}

        {/* 5. BELOW THE FOLD: COMPACT UPCOMING & RECENT MATCHES */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2">
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h2 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-[#16a34a]" />
                <span>{t(activeCode, 'upcomingMatches')}</span>
              </h2>
              <button
                type="button"
                onClick={() => onOpenTab('matches')}
                className="text-xs font-bold text-[#16a34a] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span>{t(activeCode, 'seeAll')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5">
              {upcomingMatches.slice(0, 3).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onOpenMatchDetails(m.id, 'live')}
                  className="w-full text-left bg-white dark:bg-[#131A26] rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-[#16a34a]/50 px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                      {m.series} • {m.format}
                    </div>
                    <div className="text-[13px] font-bold text-slate-900 dark:text-white mt-0.5">
                      {m.team1.flag} {m.team1.shortName} vs {m.team2.shortName} {m.team2.flag}
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#16a34a] font-mono-nums shrink-0">
                    {m.startTime}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h2 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#16a34a]" />
                <span>{t(activeCode, 'recentResults')}</span>
              </h2>
              <button
                type="button"
                onClick={() => onOpenTab('matches')}
                className="text-xs font-bold text-[#16a34a] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span>{t(activeCode, 'seeAll')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5">
              {recentMatches.slice(0, 3).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onOpenMatchDetails(m.id, 'scorecard')}
                  className="w-full text-left bg-white dark:bg-[#131A26] rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-[#16a34a]/50 px-3 py-2 space-y-1 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[12.5px] font-bold text-slate-900 dark:text-white">
                    <span>
                      {m.team1.flag} {m.team1.shortName} ({m.team1.score})
                    </span>
                    <span>
                      {m.team2.shortName} ({m.team2.score}) {m.team2.flag}
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#16a34a] truncate">
                    {m.statusText}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* 6. TOP STORIES PREVIEW */}
        {newsList.length > 0 && (
          <section className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h2 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#16a34a]" />
                <span>{t(activeCode, 'topStories')}</span>
              </h2>
              <button
                type="button"
                onClick={() => onOpenTab('feed')}
                className="text-xs font-bold text-[#16a34a] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span>{t(activeCode, 'seeAll')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {newsList.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  onClick={() =>
                    item.relatedMatch ? onOpenMatchDetails(item.relatedMatch, 'live') : onOpenTab('feed')
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (item.relatedMatch) onOpenMatchDetails(item.relatedMatch, 'live');
                      else onOpenTab('feed');
                    }
                  }}
                  className="bg-white dark:bg-[#131A26] rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-[#16a34a]/50 overflow-hidden cursor-pointer transition-colors flex sm:flex-col"
                >
                  <div className="w-20 h-20 sm:w-full sm:h-32 bg-slate-200 dark:bg-slate-800 shrink-0 overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2.5 flex flex-col justify-between min-w-0 flex-1">
                    <h3 className="text-[12.5px] font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">
                      {item.timeAgo}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
