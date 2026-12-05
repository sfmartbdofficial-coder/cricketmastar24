import React, { useRef, useState } from 'react';
import { BarChart2, ChevronRight } from 'lucide-react';
import { CricketMatch } from '../types/cricket';
import { t } from '../data/i18n';

interface MatchesCarouselProps {
  matches: CricketMatch[];
  selectedMatchId: string;
  onOpenMatchDetails: (matchId: string) => void;
  onOpenSchedule?: (seriesName?: string) => void;
  onOpenPointsTable?: (seriesName?: string) => void;
  onToggleMatchBell?: () => void;
  onResetFilter?: () => void;
  isLoading?: boolean;
  lang: 'en' | 'bn';
  langCode?: string;
}

const formatScoreClean = (score: string) => {
  if (!score || score === 'Yet to Bat') return '';
  return score.replace('/', '-');
};

export const MatchesCarousel: React.FC<MatchesCarouselProps> = ({
  matches,
  onOpenMatchDetails,
  onOpenPointsTable,
  onResetFilter,
  isLoading = false,
  lang,
  langCode
}) => {
  const activeCode = langCode || lang;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(0);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const cardWidth = el.clientWidth ? Math.min(360, el.clientWidth * 0.92) : 330;
    const index = Math.round(el.scrollLeft / cardWidth);
    setActiveDot(Math.min(Math.max(0, matches.length - 1), Math.max(0, index)));
  };

  if (isLoading) {
    return (
      <section className="py-2">
        <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="min-w-[92%] sm:min-w-[360px] bg-white dark:bg-slate-900 rounded-2xl border border-[#eaecf0] dark:border-slate-800 p-4 animate-pulse shrink-0"
            >
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-56 mb-1.5" />
              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-28 mb-5" />
              <div className="flex justify-between items-center mb-5">
                <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded w-28" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-12" />
                <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded w-28" />
              </div>
              <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded w-full" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (matches.length === 0) {
    return (
      <section className="py-2">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#eaecf0] dark:border-slate-800 p-6 text-center">
          <p className="text-sm font-medium text-[#4b5563] dark:text-slate-300">
            {t(activeCode, 'noMatchesFilter')}
          </p>
          {onResetFilter && (
            <button
              type="button"
              onClick={onResetFilter}
              className="mt-3 px-4 py-2 rounded-lg bg-[#1e1b4b] text-white text-xs font-semibold cursor-pointer"
            >
              {t(activeCode, 'showAllMatches')}
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="pt-1 pb-0 mt-1 relative z-[1] pointer-events-auto">
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory"
      >
        {matches.map((match) => {
          const score1 = formatScoreClean(match.team1.score);
          const score2 = formatScoreClean(match.team2.score);
          const isLive = match.status === 'live';
          const isUpcoming = match.status === 'upcoming';
          const isCompleted = match.status === 'completed';
          const team2IsBatting = isLive && Boolean(score2);
          const team1IsBatting = isLive && !score2;
          const last5Balls = match.recentBalls.slice(-5);
          const shortPlayer = (full: string) => {
            const parts = full.trim().split(' ');
            return parts.length > 1 ? parts[parts.length - 1] : full;
          };

          return (
            <div
              key={match.id}
              role="button"
              tabIndex={0}
              onClick={() => onOpenMatchDetails(match.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenMatchDetails(match.id);
                }
              }}
              style={{ cursor: 'pointer', position: 'relative', zIndex: 1, pointerEvents: 'auto' }}
              className="match-card min-w-[92%] sm:min-w-[345px] sm:max-w-[370px] w-full shrink-0 snap-start bg-white dark:bg-slate-900 rounded-xl border border-[#eaecf0] dark:border-slate-800 shadow-[0_1px_6px_rgba(15,23,42,0.04)] hover:shadow-[0_3px_12px_rgba(15,23,42,0.08)] transition-shadow p-3 flex flex-col justify-between leading-tight"
            >
              {/* Title + Chevron + Date/Time */}
              <div className="leading-tight">
                <div className="flex items-center justify-between gap-1.5">
                  <h3 className="text-[13px] font-semibold text-[#111827] dark:text-white truncate leading-tight">
                    {match.series}, {match.matchNum}
                  </h3>
                  <ChevronRight className="w-3.5 h-3.5 text-[#111827] dark:text-slate-300 shrink-0" />
                </div>
                <p className="text-[10.5px] text-[#6b7280] dark:text-slate-400 truncate leading-tight mt-0.5">
                  {match.startTime}
                </p>
              </div>

              {/* Center 3-Column Teams & Scoreboard */}
              <div className="py-1 grid grid-cols-[1fr_auto_1fr] items-center gap-1">
                {/* Team 1 (Left) */}
                <div className="flex flex-col items-start min-w-0 leading-tight">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[#f8fafc] dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[17px] shrink-0">
                      {match.team1.flag}
                    </div>
                    <div className="min-w-0 leading-tight">
                      {score1 ? (
                        <>
                          <div className="font-mono-nums text-[15px] font-bold text-[#111827] dark:text-white leading-tight">
                            {score1}
                          </div>
                          <div className="font-mono-nums text-[10.5px] text-[#4b5563] dark:text-slate-400 whitespace-nowrap leading-tight">
                            {match.team1.overs} {t(activeCode, 'overLabel')}
                          </div>
                        </>
                      ) : (
                        <span className="text-[11.5px] font-medium text-[#4b5563] dark:text-slate-300 leading-tight">
                          {t(activeCode, 'yetToBat')}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-[#111827] dark:text-slate-200 pl-0.5 leading-tight">
                    <span>{match.team1.shortName}</span>
                    {team1IsBatting && <span aria-hidden="true">🏏</span>}
                  </div>
                </div>

                {/* Center Live / Status */}
                <div className="px-1 flex items-center justify-center">
                  {isLive ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#d93829] whitespace-nowrap leading-tight">
                      <span className="w-2 h-2 rounded-full bg-[#e11d48]/25 flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#d93829] animate-live-badge" />
                      </span>
                      <span>Live</span>
                    </span>
                  ) : isUpcoming ? (
                    <span className="text-[11px] font-semibold text-[#d97706] whitespace-nowrap leading-tight">
                      {t(activeCode, 'upcoming')}
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#059669] whitespace-nowrap leading-tight">
                      {t(activeCode, 'finished')}
                    </span>
                  )}
                </div>

                {/* Team 2 (Right) */}
                <div className="flex flex-col items-end min-w-0 leading-tight">
                  <div className="flex items-center justify-end gap-2 min-w-0">
                    <div className="text-right min-w-0 leading-tight">
                      {score2 ? (
                        <>
                          <div className="font-mono-nums text-[15px] font-bold text-[#111827] dark:text-white leading-tight">
                            {score2}
                          </div>
                          <div className="font-mono-nums text-[10.5px] text-[#4b5563] dark:text-slate-400 whitespace-nowrap leading-tight">
                            {match.team2.overs} {t(activeCode, 'overLabel')}
                          </div>
                        </>
                      ) : (
                        <span className="text-[11.5px] font-medium text-[#374151] dark:text-slate-300 whitespace-nowrap leading-tight">
                          {t(activeCode, 'yetToBat')}
                        </span>
                      )}
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#f8fafc] dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[17px] shrink-0">
                      {match.team2.flag}
                    </div>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-[#111827] dark:text-slate-200 pr-0.5 leading-tight">
                    {team2IsBatting && <span aria-hidden="true">🏏</span>}
                    <span>{match.team2.shortName}</span>
                  </div>
                </div>
              </div>

              {/* LIVE INSIGHTS STRIP (RR/Req RR, Last 5 Balls, Batters, Win % Bar) */}
              {isLive && (
                <div className="border-t border-[#f1f3f5] dark:border-slate-800 pt-1 pb-1 space-y-1 text-[10.5px] leading-tight">
                  {/* RR + Req RR & Last 5 Balls */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-mono-nums text-[#374151] dark:text-slate-300 font-medium truncate">
                      <span>RR: {match.crr}</span>
                      {match.rrr && <span className="ml-2">Req RR: {match.rrr}</span>}
                    </div>
                    {last5Balls.length > 0 && (
                      <div className="flex items-center gap-1 shrink-0">
                        {last5Balls.map((b, bIdx) => {
                          const dotCls =
                            b.type === 'wicket' || b.run === 'W'
                              ? 'bg-[#dc2626] text-white'
                              : b.type === 'six' || b.run === '6'
                                ? 'bg-[#7c3aed] text-white'
                                : b.type === 'four' || b.run === '4'
                                  ? 'bg-[#2563eb] text-white'
                                  : b.run !== '0'
                                    ? 'bg-[#16a34a] text-white'
                                    : 'bg-[#e5e7eb] dark:bg-slate-700 text-[#111827] dark:text-white';
                          return (
                            <span
                              key={`b5-${match.id}-${bIdx}`}
                              className={`w-4 h-4 rounded-full inline-flex items-center justify-center text-[8.5px] font-bold font-mono-nums ${dotCls}`}
                            >
                              {b.run}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Active Batters Line */}
                  {match.activeBatsmen.length > 0 && (
                    <div className="text-[#4b5563] dark:text-slate-300 truncate font-medium">
                      {match.activeBatsmen
                        .slice(0, 2)
                        .map(
                          (bat) =>
                            `${shortPlayer(bat.name)} ${bat.runs}${bat.isStriker ? '*' : ''}(${bat.balls})`
                        )
                        .join(' • ')}
                    </div>
                  )}

                  {/* Win Probability Thin Bar */}
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between text-[9.5px] font-bold font-mono-nums">
                      <span className="text-[#009270]">
                        {match.team1.shortName} {match.winProbability.team1}%
                      </span>
                      <span className="text-[#dc2626]">
                        {match.team2.shortName} {match.winProbability.team2}%
                      </span>
                    </div>
                    <div className="w-full h-1 rounded-full bg-[#fee2e2] dark:bg-rose-950/60 overflow-hidden flex">
                      <div
                        className="h-full bg-[#009270]"
                        style={{ width: `${match.winProbability.team1}%` }}
                      />
                      <div
                        className="h-full bg-[#dc2626]"
                        style={{ width: `${match.winProbability.team2}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Hairline + Status Text & Chart Shortcut */}
              <div className="border-t border-[#f1f3f5] dark:border-slate-800 pt-1.5 flex items-center justify-between gap-1.5">
                <p
                  className={`text-[11px] font-medium truncate flex items-center gap-1 leading-tight ${
                    isCompleted
                      ? 'text-[#059669] dark:text-emerald-400'
                      : 'text-[#a16207] dark:text-amber-400'
                  }`}
                >
                  <span className="truncate">{match.statusText}</span>
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#dc2626] to-[#991b1b] border border-white/60 shrink-0"
                    aria-hidden="true"
                  />
                </p>

                {onOpenPointsTable && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenPointsTable(match.series);
                    }}
                    aria-label={t(activeCode, 'pointsTable')}
                    className="w-7 h-6 rounded border border-[#d1d5db] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center text-[#111827] dark:text-slate-200 shrink-0 cursor-pointer"
                  >
                    <BarChart2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Pills */}
      {matches.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-1.5 mb-2">
          {matches.map((m, idx) => (
            <span
              key={m.id}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeDot
                  ? 'w-4 bg-[#1e1b4b] dark:bg-emerald-400'
                  : 'w-2 bg-[#cbd5e1] dark:bg-slate-700'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
};


