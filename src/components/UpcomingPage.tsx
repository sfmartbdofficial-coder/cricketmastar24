import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Crown,
  MapPin,
  Mic,
  Sparkles,
  User
} from 'lucide-react';
import { CricketMatch } from '../types/cricket';
import { formatUserGreetingName, UserProfile } from '../services/userProfile';
import { ADMOB_UNIT_IDS } from '../services/adMobManager';
import { pickLang, t } from '../data/i18n';
import { formatTossLabel } from '../utils/tossFormat';

type UpcomingFormatFilter = 'All' | 'T10' | 'T20' | 'ODI' | 'Test' | 'Hundred';

interface UpcomingPageProps {
  matches: CricketMatch[];
  isPremium: boolean;
  lang: 'en' | 'bn';
  langCode: string;
  userProfile?: UserProfile | null;
  onBackHome: () => void;
  onOpenProfile?: () => void;
  onOpenMatchDetails: (
    matchId: string,
    subTab?: 'broadcast' | 'commentary' | 'scorecard' | 'fantasy' | 'live' | 'signals' | 'poll'
  ) => void;
  onOpenPremium: () => void;
  onOpenAskAi: (promptText?: string) => void;
}

const FORMAT_FILTERS: Array<{ id: UpcomingFormatFilter; label: string }> = [
  { id: 'T10', label: 'T10' },
  { id: 'T20', label: 'T20' },
  { id: 'ODI', label: 'ODI' },
  { id: 'Test', label: 'Test' },
  { id: 'Hundred', label: 'Hundred' }
];

export const UpcomingPage: React.FC<UpcomingPageProps> = ({
  matches,
  isPremium,
  lang,
  langCode,
  userProfile,
  onBackHome,
  onOpenProfile,
  onOpenMatchDetails,
  onOpenPremium,
  onOpenAskAi
}) => {
  const activeCode = langCode || lang || 'en';
  const [selectedFormat, setSelectedFormat] = useState<UpcomingFormatFilter>('All');
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const pauseAutoSlideUntilRef = useRef<number>(0);
  const programmaticScrollUntilRef = useRef<number>(0);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef<boolean>(false);

  const upcomingMatches = useMemo(
    () => matches.filter((m) => m.status === 'upcoming'),
    [matches]
  );

  const filteredMatches = useMemo(() => {
    if (selectedFormat === 'All') return upcomingMatches;
    return upcomingMatches.filter((m) => {
      if (selectedFormat === 'T10') return m.format === 'T10';
      if (selectedFormat === 'T20') return m.format === 'T20' || m.format === 'T20I';
      if (selectedFormat === 'ODI') return m.format === 'ODI';
      if (selectedFormat === 'Test') return m.format === 'TEST';
      if (selectedFormat === 'Hundred') {
        return m.format === 'HUNDRED' || m.series.toLowerCase().includes('hundred');
      }
      return true;
    });
  }, [upcomingMatches, selectedFormat]);

  const safeIndex =
    filteredMatches.length > 0 ? Math.min(activeSlideIndex, filteredMatches.length - 1) : 0;
  const activeMatch = filteredMatches[safeIndex] || upcomingMatches[0];
  const greetingName = formatUserGreetingName(userProfile?.userName);

  const scrollToSlide = useCallback(
    (index: number, behavior: ScrollBehavior = 'smooth') => {
      const total = filteredMatches.length;
      if (total === 0) return;
      const wrapped = ((index % total) + total) % total;
      if (behavior === 'smooth') {
        programmaticScrollUntilRef.current = Date.now() + 500;
      }
      setActiveSlideIndex(wrapped);
      const container = carouselRef.current;
      if (container) {
        const width = container.clientWidth;
        if (width > 0) {
          container.scrollTo({ left: wrapped * width, behavior });
        }
      }
    },
    [filteredMatches.length]
  );

  const pauseAutoAdvance = () => {
    pauseAutoSlideUntilRef.current = Date.now() + 8000;
  };

  // Smooth auto-slide every 4.5s (pauses for 8s whenever user touches/interacts)
  useEffect(() => {
    if (filteredMatches.length <= 1) return;
    const timer = window.setInterval(() => {
      if (Date.now() < pauseAutoSlideUntilRef.current) return;
      scrollToSlide(safeIndex + 1, 'smooth');
    }, 4500);
    return () => window.clearInterval(timer);
  }, [filteredMatches.length, safeIndex, scrollToSlide]);

  const handleCarouselScroll = () => {
    if (Date.now() < programmaticScrollUntilRef.current) return;
    const container = carouselRef.current;
    if (!container || container.clientWidth <= 0) return;
    const idx = Math.round(container.scrollLeft / container.clientWidth);
    const clamped = Math.max(0, Math.min(idx, Math.max(0, filteredMatches.length - 1)));
    if (clamped !== activeSlideIndex) {
      setActiveSlideIndex(clamped);
    }
  };

  const handleSelectFormat = (fmt: UpcomingFormatFilter) => {
    setSelectedFormat((prev) => (prev === fmt ? 'All' : fmt));
    setActiveSlideIndex(0);
    pauseAutoAdvance();
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  };

  const handleAskUpcomingAi = () => {
    if (!activeMatch) {
      onOpenAskAi();
      return;
    }
    const prompt = pickLang(activeCode, {
      en: `When does ${activeMatch.team1.name} vs ${activeMatch.team2.name} (${activeMatch.matchNum || activeMatch.series}) start, which team looks stronger, and who are the key players? Explain simply.`,
      hi: `${activeMatch.team1.name} बनाम ${activeMatch.team2.name} (${activeMatch.matchNum || activeMatch.series}) मैच कब शुरू होगा, कौन सी टीम मज़बूत है और मुख्य खिलाड़ी कौन हैं? सरल हिंदी में बताएं।`,
      bn: `${activeMatch.team1.name} বনাম ${activeMatch.team2.name} (${activeMatch.matchNum || activeMatch.series}) ম্যাচ কখন শুরু হবে, কোন দল বেশি শক্তিশালী আর কারা ভালো খেলতে পারে? সহজ বাংলায় বলো`,
      ur: `${activeMatch.team1.name} بمقابلہ ${activeMatch.team2.name} (${activeMatch.matchNum || activeMatch.series}) میچ کب شروع ہوگا، کون سی ٹیم مضبوط ہے اور اہم کھلاڑی کون ہیں؟ آسان اردو میں بتائیں۔`,
      ar: `متى تبدأ مباراة ${activeMatch.team1.name} ضد ${activeMatch.team2.name} ومن الفريق الأقوى؟ اشرح ببساطة.`
    });
    onOpenAskAi(prompt);
  };

  return (
    <div className="bg-[#F5F6F8] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
      <div className="px-3 sm:px-6 pt-2.5 pb-2 space-y-3">
        {/* 1. TOP BAR INSIDE PAGE */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              aria-label={t(activeCode, 'navHome')}
              className="w-8 h-8 rounded-full bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer hover:border-[#16a34a]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 dark:bg-[#131A26] text-white border border-slate-800 text-[11.5px] font-extrabold truncate max-w-[205px] sm:max-w-xs">
              <span className="truncate">
                {activeMatch ? activeMatch.matchNum || activeMatch.series : t(activeCode, 'upcomingMatches')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 shadow-xs text-[11.5px] font-bold text-slate-800 dark:text-slate-100 shrink-0 cursor-pointer hover:border-[#16a34a] min-h-[32px] max-w-[125px]"
          >
            <User className="w-3.5 h-3.5 text-[#16a34a] shrink-0" />
            <span className="truncate">{greetingName}</span>
          </button>
        </div>

        {/* 2. SWIPEABLE HERO UPCOMING MATCH CAROUSEL */}
        {filteredMatches.length > 0 ? (
          <div className="space-y-2">
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              onTouchStart={(e) => {
                pauseAutoAdvance();
                didSwipeRef.current = false;
                if (e.touches[0]) {
                  pointerStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                }
              }}
              onTouchMove={(e) => {
                if (!pointerStartRef.current || !e.touches[0]) return;
                const dx = Math.abs(e.touches[0].clientX - pointerStartRef.current.x);
                if (dx > 10) didSwipeRef.current = true;
              }}
              onMouseDown={(e) => {
                pauseAutoAdvance();
                didSwipeRef.current = false;
                pointerStartRef.current = { x: e.clientX, y: e.clientY };
              }}
              onMouseUp={(e) => {
                if (!pointerStartRef.current) return;
                const dx = e.clientX - pointerStartRef.current.x;
                if (Math.abs(dx) > 40) {
                  didSwipeRef.current = true;
                  scrollToSlide(dx < 0 ? safeIndex + 1 : safeIndex - 1, 'smooth');
                }
                pointerStartRef.current = null;
              }}
              className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth touch-pan-x select-none"
            >
              {filteredMatches.map((match) => {
                const tossInfo = formatTossLabel(match.toss, activeCode);
                return (
                <div key={match.id} className="w-full shrink-0 snap-center">
                  <section
                    onClick={() => {
                      if (didSwipeRef.current) {
                        didSwipeRef.current = false;
                        return;
                      }
                      onOpenMatchDetails(match.id, 'live');
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenMatchDetails(match.id, 'live');
                      }
                    }}
                    className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-[0_6px_20px_rgba(15,23,42,0.06)] overflow-hidden cursor-pointer hover:border-[#16a34a]/60 transition-colors"
                  >
                    <div className="px-4 py-4 flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0 flex flex-col items-center text-center">
                        <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center text-2xl shadow-xs">
                          {match.team1.flag}
                        </div>
                        <div className="mt-2 text-[15px] font-extrabold text-slate-900 dark:text-white truncate max-w-full">
                          {match.team1.shortName}
                        </div>
                      </div>

                      <div className="flex flex-col items-center shrink-0 gap-1">
                        <span className="px-3 py-1 rounded-full bg-slate-900 dark:bg-[#5BE800] text-white dark:text-black text-[11px] font-black uppercase tracking-wider">
                          {pickLang(activeCode, { en: 'VS', hi: 'बनाम', bn: 'VS', ur: 'بنام', ar: 'ضد' })}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                          {match.format}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col items-center text-center">
                        <div className="w-12 h-12 rounded-full bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800/70 flex items-center justify-center text-2xl shadow-xs">
                          {match.team2.flag}
                        </div>
                        <div className="mt-2 text-[15px] font-extrabold text-slate-900 dark:text-white truncate max-w-full">
                          {match.team2.shortName}
                        </div>
                      </div>
                    </div>

                    {/* Toss Winner / Toss Schedule Strip Inside Card */}
                    <div
                      className={`border-t px-3.5 py-1.5 flex items-center justify-center gap-1.5 text-center text-[11.5px] font-bold ${
                        tossInfo.isCompleted
                          ? 'border-amber-200/80 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                          : 'border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0F1623] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <span aria-hidden="true" className="shrink-0">
                        🪙
                      </span>
                      <span className="truncate">{tossInfo.label}</span>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800 bg-[#F0FDF4] dark:bg-emerald-950/30 px-3.5 py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0 flex items-center gap-2 text-[11.5px] font-bold text-emerald-900 dark:text-emerald-200">
                        <CalendarClock className="w-3.5 h-3.5 text-[#16a34a] shrink-0" />
                        <span className="truncate">
                          {match.startTime} · <MapPin className="w-3 h-3 inline -mt-0.5" />{' '}
                          {match.venue.split(',')[0]}
                        </span>
                      </div>
                      <span className="text-[11px] font-extrabold text-[#16a34a] dark:text-[#5BE800] whitespace-nowrap shrink-0 inline-flex items-center">
                        <span>{t(activeCode, 'knowMore')}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </section>
                </div>
                );
              })}
            </div>

            {filteredMatches.length > 1 && (
              <div className="flex items-center justify-center gap-2.5 pt-0.5">
                <button
                  type="button"
                  aria-label="Previous upcoming match"
                  onClick={() => {
                    pauseAutoAdvance();
                    scrollToSlide(safeIndex - 1, 'smooth');
                  }}
                  className="w-6 h-6 rounded-full bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-[#16a34a] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center justify-center gap-1.5">
                  {filteredMatches.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-label={`Select ${m.team1.shortName} vs ${m.team2.shortName}`}
                      onClick={() => {
                        pauseAutoAdvance();
                        scrollToSlide(idx, 'smooth');
                      }}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === safeIndex
                          ? 'w-5 bg-slate-900 dark:bg-[#5BE800]'
                          : 'w-2 bg-slate-300 dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  aria-label="Next upcoming match"
                  onClick={() => {
                    pauseAutoAdvance();
                    scrollToSlide(safeIndex + 1, 'smooth');
                  }}
                  className="w-6 h-6 rounded-full bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-[#16a34a] cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center text-sm font-semibold text-slate-600 dark:text-slate-300">
            {pickLang(activeCode, {
              en: 'No upcoming matches in this format.',
              hi: 'इस फॉर्मेट में कोई आगामी मैच नहीं है।',
              bn: 'এই ফরম্যাটে কোনো আসন্ন ম্যাচ নেই।',
              ur: 'اس فارمیٹ میں کوئی آنے والا میچ نہیں ہے۔',
              ar: 'لا توجد مباريات قادمة في هذا التصنيف.'
            })}
          </div>
        )}

        {/* 3. FORMAT FILTER BAR */}
        <div className="flex items-center justify-between gap-1 bg-white dark:bg-[#131A26] rounded-xl border border-slate-200 dark:border-slate-800 p-1 shadow-xs">
          <button
            type="button"
            onClick={() => handleSelectFormat('All')}
            className={`px-2 py-1.5 rounded-lg text-[11px] font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
              selectedFormat === 'All'
                ? 'bg-slate-900 text-white dark:bg-[#5BE800] dark:text-black'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t(activeCode, 'all')}
          </button>
          {FORMAT_FILTERS.map((fmt) => {
            const isActive = selectedFormat === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => handleSelectFormat(fmt.id)}
                className={`flex-1 py-1.5 px-1.5 rounded-lg text-[11.5px] font-extrabold whitespace-nowrap text-center cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-[#5BE800] dark:text-black'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {fmt.label}
              </button>
            );
          })}
        </div>

        {/* 4. SPACIOUS MIDDLE AD SLOT */}
        {!isPremium ? (
          <section
            data-ad-unit={ADMOB_UNIT_IDS.IN_PAGE_BANNER}
            className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-3.5 flex flex-col justify-between gap-3 min-h-[168px]"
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

            <div className="flex-1 flex flex-col items-center justify-center text-center py-3">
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
        ) : (
          activeMatch && (
            <section className="bg-white dark:bg-[#131A26] rounded-2xl border border-emerald-200 dark:border-emerald-900/50 p-4 space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#16a34a] dark:text-[#5BE800]">
                {pickLang(activeCode, {
                  en: 'Match & Pitch Preview (PRO)',
                  hi: 'मैच और पिच प्रीव्यू (PRO)',
                  bn: 'ম্যাচ ও পিচ তথ্য (PRO)',
                  ur: 'میچ اور پچ کا جائزہ (PRO)',
                  ar: 'معاينة المباراة والملعب (PRO)'
                })}
              </div>
              <p className="text-[12.5px] font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeMatch.fantasy.pitchReport}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {activeMatch.toss} · {activeMatch.fantasy.weatherReport}
              </p>
            </section>
          )
        )}

        {/* 5. CENTERED BOXED "ASK AI" BUTTON */}
        <div className="flex justify-center pt-0.5">
          <button
            type="button"
            onClick={handleAskUpcomingAi}
            className="w-full sm:max-w-sm rounded-2xl bg-gradient-to-r from-[#0B111C] via-[#11241E] to-[#0B111C] text-white border-2 border-[#5BE800] shadow-[0_8px_20px_rgba(22,163,74,0.18)] px-4 py-3 flex items-center justify-between gap-3 cursor-pointer hover:brightness-110 transition-all"
          >
            <div className="flex items-center gap-2.5 min-w-0 text-left">
              <div className="w-9 h-9 rounded-xl bg-black/60 border border-[#5BE800]/60 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[#5BE800]" />
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-extrabold tracking-tight text-white">
                  {t(activeCode, 'askAiTitle')}
                </div>
                <p className="text-[11px] text-slate-300 truncate">
                  {pickLang(activeCode, {
                    en: 'Ask about timing, teams & pitch',
                    hi: 'समय, टीमों और पिच के बारे में सरल भाषा में पूछें',
                    bn: 'এই ম্যাচ নিয়ে সহজ বাংলায় জানুন',
                    ur: 'وقت، ٹیموں اور پچ کے بارے میں آسان زبان میں جانیں',
                    ar: 'اسأل عن التوقيت والفرق وحالة الملعب'
                  })}
                </p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#5BE800] text-black flex items-center justify-center shrink-0">
              <Mic className="w-4 h-4" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
