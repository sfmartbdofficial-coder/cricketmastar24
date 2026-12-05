import React, { useState } from 'react';
import { ArrowLeft, Bell, ChevronRight } from 'lucide-react';
import { SeriesTab } from './SeriesDetailView';
import { t } from '../data/i18n';

interface ScheduleViewProps {
  lang: 'en' | 'bn';
  langCode?: string;
  onSelectMatch: (matchId: string) => void;
  onBack?: () => void;
  onOpenSeries?: (seriesName: string, tab?: SeriesTab) => void;
  onRequestPush?: () => void;
}

interface ScheduleFixtureRow {
  id: string;
  matchIdToOpen: string;
  series: string;
  meta: string;
  team1Name: string;
  team1Flag: string;
  team1Score?: string;
  team2Name: string;
  team2Flag: string;
  team2Score?: string;
  statusText: string;
  statusType: 'live' | 'upcoming' | 'completed';
  format: 'ODI' | 'T20' | 'TEST';
}

interface ScheduleDateGroup {
  dateHeader: string;
  fixtures: ScheduleFixtureRow[];
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  lang,
  langCode,
  onSelectMatch,
  onBack,
  onOpenSeries,
  onRequestPush
}) => {
  const activeCode = langCode || lang;
  const [filterFormat, setFilterFormat] = useState<'ALL' | 'T20' | 'ODI' | 'TEST'>('ALL');

  const dateGroups: ScheduleDateGroup[] = [
    {
      dateHeader: 'SAT, 17 OCT 2026',
      fixtures: [
        {
          id: 'ban-ind-2nd-odi-2026',
          matchIdToOpen: 'ban-ind-2nd-odi-2026',
          series: 'India tour of Bangladesh, 2026',
          meta: '2nd ODI • Sher-e-Bangla National Cricket Stadium, Dhaka',
          team1Name: 'IND',
          team1Flag: '🇮🇳',
          team1Score: '245-9 (50.0)',
          team2Name: 'BAN',
          team2Flag: '🇧🇩',
          team2Score: '228-5 (44.4)',
          statusText: 'Bangladesh need 18 runs in 32 balls',
          statusType: 'live',
          format: 'ODI'
        },
        {
          id: 'pak-sa-3rd-t20-2026',
          matchIdToOpen: 'pak-sa-3rd-t20-2026',
          series: 'South Africa tour of Pakistan, 2026',
          meta: '3rd T20I • Gaddafi Stadium, Lahore',
          team1Name: 'SA',
          team1Flag: '🇿🇦',
          team1Score: '188-5 (20.0)',
          team2Name: 'PAK',
          team2Flag: '🇵🇰',
          team2Score: '142-3 (14.4)',
          statusText: 'Pakistan need 47 runs in 32 balls',
          statusType: 'live',
          format: 'T20'
        },
        {
          id: 'csk-mi-ipl-match-1',
          matchIdToOpen: 'csk-mi-ipl-match-1',
          series: 'Indian Premier League 2026',
          meta: 'Match 1 • Wankhede Stadium, Mumbai',
          team1Name: 'Chennai Super Kings',
          team1Flag: '💛',
          team2Name: 'Mumbai Indians',
          team2Flag: '💙',
          statusText: '7:30 PM',
          statusType: 'upcoming',
          format: 'T20'
        }
      ]
    },
    {
      dateHeader: 'TUE, 20 OCT 2026',
      fixtures: [
        {
          id: 'ban-ind-3rd-odi-2026',
          matchIdToOpen: 'ban-ind-2nd-odi-2026',
          series: 'India tour of Bangladesh, 2026',
          meta: '3rd ODI • Zahur Ahmed Chowdhury Stadium, Chattogram',
          team1Name: 'Bangladesh',
          team1Flag: '🇧🇩',
          team2Name: 'India',
          team2Flag: '🇮🇳',
          statusText: '2:00 PM',
          statusType: 'upcoming',
          format: 'ODI'
        }
      ]
    },
    {
      dateHeader: 'SUN, 15 NOV 2026 - THU, 19 NOV 2026',
      fixtures: [
        {
          id: 'ban-sa-1st-test-2026',
          matchIdToOpen: 'aus-eng-4th-test-2026',
          series: 'Bangladesh tour of South Africa, 2026',
          meta: '1st Test • Johannesburg',
          team1Name: 'BAN',
          team1Flag: '🇧🇩',
          team1Score: '400',
          team2Name: 'RSA',
          team2Flag: '🇿🇦',
          team2Score: '287-4',
          statusText: 'Day 2: Stumps - South Africa trail by 113 runs',
          statusType: 'live',
          format: 'TEST'
        }
      ]
    },
    {
      dateHeader: 'MON, 23 NOV 2026 - FRI, 27 NOV 2026',
      fixtures: [
        {
          id: 'ban-sa-2nd-test-2026',
          matchIdToOpen: 'hyd-mum-smat-2026',
          series: 'Bangladesh tour of South Africa, 2026',
          meta: '2nd Test • Centurion',
          team1Name: 'South Africa',
          team1Flag: '🇿🇦',
          team2Name: 'Bangladesh',
          team2Flag: '🇧🇩',
          statusText: '2:00 PM',
          statusType: 'upcoming',
          format: 'TEST'
        }
      ]
    }
  ];

  const visibleGroups = dateGroups
    .map((group) => ({
      ...group,
      fixtures:
        filterFormat === 'ALL'
          ? group.fixtures
          : group.fixtures.filter((f) => f.format === filterFormat)
    }))
    .filter((group) => group.fixtures.length > 0);

  const tabs: Array<'ALL' | 'T20' | 'ODI' | 'TEST'> = ['ALL', 'T20', 'ODI', 'TEST'];

  return (
    <div className="bg-[#f4f5f4] dark:bg-[#121417] min-h-screen -mx-3 sm:-mx-6 -mt-1 pb-10">
      {/* FIXED CRICBUZZ GREEN SCHEDULE HEADER + FORMAT TABS */}
      <div
        style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 1005 }}
        className="bg-[#009270] text-white select-none shadow-xs"
      >
        <div className="h-[56px] max-w-7xl mx-auto px-3 sm:px-6 flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-1.5 -ml-1.5 rounded-full hover:bg-black/15 transition-colors cursor-pointer shrink-0"
              aria-label="Back"
            >
              <ArrowLeft className="w-6 h-6 text-white" />
            </button>
          )}
          <h1 className="text-[18px] font-bold tracking-tight truncate">
            {t(activeCode, 'cricketSchedule')}
          </h1>
        </div>

        <div className="h-[44px] max-w-7xl mx-auto flex items-center overflow-x-auto no-scrollbar border-t border-white/10">
          {tabs.map((fmt) => {
            const isActive = filterFormat === fmt;
            return (
              <button
                type="button"
                key={fmt}
                onClick={() => setFilterFormat(fmt)}
                className={`px-5 h-full text-[13px] tracking-wide uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-[3px] ${
                  isActive
                    ? 'text-white font-bold border-white'
                    : 'text-[#b0d8c9] hover:text-white font-semibold border-transparent'
                }`}
              >
                {fmt}
              </button>
            );
          })}
        </div>
      </div>

      {/* SCHEDULE LIST (Exact Cricbuzz Grey Date Strip + White Match Rows) */}
      <div className="pt-[46px] max-w-7xl mx-auto">
        {visibleGroups.map((group) => (
          <div key={group.dateHeader}>
            <div className="bg-[#e6e8ea] dark:bg-slate-800 px-4 py-2 text-[12px] font-bold uppercase tracking-wide text-[#1f2937] dark:text-slate-200 border-y border-[#dcdfe2] dark:border-slate-700">
              {group.dateHeader}
            </div>

            <div className="divide-y divide-[#eceeed] dark:divide-slate-800">
              {group.fixtures.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectMatch(item.matchIdToOpen)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') onSelectMatch(item.matchIdToOpen);
                  }}
                  className="bg-white dark:bg-slate-900 px-4 py-3.5 hover:bg-slate-50/90 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                >
                  {/* Series link + venue + bell */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="min-w-0 flex items-center gap-1.5 text-[12px] text-[#6b7280] dark:text-slate-400">
                      <span className="truncate">{item.meta}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onRequestPush) onRequestPush();
                      }}
                      className="text-[#9ca3af] hover:text-[#009270] p-1 -mr-1 cursor-pointer shrink-0"
                      aria-label="Enable match alert"
                    >
                      <Bell className="w-[18px] h-[18px]" />
                    </button>
                  </div>

                  {/* Teams & Scores */}
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-[minmax(130px,190px)_1fr] items-center gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-[20px] leading-none shrink-0">{item.team1Flag}</span>
                        <span className="text-[15px] font-medium text-[#4b5563] dark:text-slate-300 truncate">
                          {item.team1Name}
                        </span>
                      </div>
                      {item.team1Score && (
                        <span className="font-mono-nums text-[15px] font-semibold text-[#374151] dark:text-slate-200">
                          {item.team1Score}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-[minmax(130px,190px)_1fr] items-center gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-[20px] leading-none shrink-0">{item.team2Flag}</span>
                        <span className="text-[15px] font-bold text-[#0f0f0f] dark:text-white truncate">
                          {item.team2Name}
                        </span>
                      </div>
                      {item.team2Score && (
                        <span className="font-mono-nums text-[15px] font-bold text-[#0f0f0f] dark:text-white">
                          {item.team2Score}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bottom Status + Direct Series Page Link */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <p
                      className={`text-[13px] truncate ${
                        item.statusType === 'live'
                          ? 'text-[#b3261e]'
                          : item.statusType === 'completed'
                            ? 'text-[#1d4ed8]'
                            : 'text-[#c67c1a]'
                      }`}
                    >
                      {item.statusText}
                    </p>

                    {onOpenSeries && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenSeries(item.series, 'matches');
                        }}
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#009270] hover:underline shrink-0 cursor-pointer"
                      >
                        <span className="truncate max-w-[140px] sm:max-w-none">{item.series}</span>
                        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
