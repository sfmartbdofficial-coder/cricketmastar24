import React, { useMemo, useState } from 'react';
import { Zap } from 'lucide-react';
import { CricketMatch } from '../types/cricket';
import { TOURNAMENT_STANDINGS } from '../data/mockCricketData';

interface CricketGuruSeriesTabProps {
  matches: CricketMatch[];
  onOpenMatchDetails: (matchId: string) => void;
  onSelectPlayer: (name: string) => void;
  onActiveSeriesChange?: (shortLabel: string) => void;
}

type SeriesSubTab = 'overview' | 'fixtures' | 'squads' | 'stats';

const SERIES_POSTER_META: Record<
  string,
  { shortTabLabel: string; bannerTitle: string; dates: string; totalCount: number; image: string }
> = {
  'India tour of Bangladesh, 2026': {
    shortTabLabel: 'INDvsBAN',
    bannerTitle: 'INDIA vs BAN',
    dates: '15 Oct - 24 Oct',
    totalCount: 3,
    image: '/src/assets/images/cricket_match_action_1792264262714.jpg'
  },
  'The Ashes 2026-27': {
    shortTabLabel: 'ASHES26',
    bannerTitle: 'THE ASHES',
    dates: '21 Nov - 08 Jan',
    totalCount: 5,
    image: '/src/assets/images/cricket_championship_trophy_1792264263095.jpg'
  },
  'South Africa tour of Pakistan, 2026': {
    shortTabLabel: 'PAKvsSA',
    bannerTitle: 'PAK vs SA',
    dates: '10 Oct - 28 Oct',
    totalCount: 6,
    image: '/src/assets/images/cricket_captain_spotlight_1792264263316.jpg'
  },
  'Indian Premier League 2026': {
    shortTabLabel: 'IPL2026',
    bannerTitle: 'IPL 2026',
    dates: '22 Mar - 26 May',
    totalCount: 74,
    image: '/src/assets/images/cricket_championship_trophy_1792264263095.jpg'
  },
  'Syed Mushtaq Ali Trophy 2026': {
    shortTabLabel: 'SMAT2026',
    bannerTitle: 'SMAT T20',
    dates: '12 Oct - 05 Nov',
    totalCount: 38,
    image: '/src/assets/images/cricket_match_action_1792264262714.jpg'
  },
  'New Zealand tour of Sri Lanka, 2026': {
    shortTabLabel: 'SLvsNZ',
    bannerTitle: 'SL vs NZ',
    dates: '09 Nov - 19 Nov',
    totalCount: 5,
    image: '/src/assets/images/cricket_captain_spotlight_1792264263316.jpg'
  }
};

export const CricketGuruSeriesTab: React.FC<CricketGuruSeriesTabProps> = ({
  matches,
  onOpenMatchDetails,
  onSelectPlayer,
  onActiveSeriesChange
}) => {
  const seriesList = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        shortTabLabel: string;
        bannerTitle: string;
        dates: string;
        totalCount: number;
        image: string;
        flags: [string, string];
      }
    >();
    matches.forEach((m) => {
      if (!map.has(m.series)) {
        const meta = SERIES_POSTER_META[m.series];
        map.set(m.series, {
          name: m.series,
          shortTabLabel: meta?.shortTabLabel || `${m.team1.shortName}vs${m.team2.shortName}`,
          bannerTitle: meta?.bannerTitle || `${m.team1.shortName} vs ${m.team2.shortName}`,
          dates: meta?.dates || m.startTime.split(',')[0],
          totalCount: meta?.totalCount || 3,
          image: meta?.image || '/src/assets/images/cricket_championship_trophy_1792264263095.jpg',
          flags: [m.team1.flag, m.team2.flag]
        });
      }
    });
    return Array.from(map.values());
  }, [matches]);

  const [selectedSeriesName, setSelectedSeriesName] = useState<string>(
    () => seriesList[0]?.name || 'India tour of Bangladesh, 2026'
  );
  const [subTab, setSubTab] = useState<SeriesSubTab>('overview');

  const activeSeries =
    seriesList.find((s) => s.name === selectedSeriesName) || seriesList[0];

  const seriesMatches = useMemo(
    () => matches.filter((m) => m.series === activeSeries?.name),
    [matches, activeSeries?.name]
  );

  const primaryMatch = seriesMatches[0] || matches[0];

  const handleSelectSeries = (name: string, shortLabel: string) => {
    setSelectedSeriesName(name);
    onActiveSeriesChange?.(shortLabel);
  };

  return (
    <div className="min-h-full bg-[#f4f5f7] dark:bg-[#121417] pb-6">
      <div className="max-w-4xl mx-auto pt-3">
        {/* 1. HORIZONTAL SERIES SQUARE POSTER CARDS */}
        <div className="px-3.5 sm:px-6 flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
          {seriesList.map((ser) => {
            const isSelected = ser.name === activeSeries?.name;
            return (
              <button
                key={ser.name}
                type="button"
                onClick={() => handleSelectSeries(ser.name, ser.shortTabLabel)}
                className={`w-[112px] h-[112px] shrink-0 rounded-2xl overflow-hidden relative bg-slate-900 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[2.5px] border-[#111827] dark:border-white shadow-md scale-[1.01]'
                    : 'border border-[#e5e7eb] dark:border-slate-700 opacity-85 hover:opacity-100'
                }`}
              >
                <img
                  src={ser.image}
                  alt={ser.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20 p-2 flex flex-col justify-between text-center">
                  <span className="text-[10px] font-bold text-white/90 text-right">2026</span>
                  <div>
                    <div className="text-[13px] font-black text-white tracking-tight leading-tight">
                      {ser.bannerTitle}
                    </div>
                    <div className="text-sm mt-0.5 leading-none">
                      {ser.flags[0]} {ser.flags[1]}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 2. CENTERED SERIES TITLE & DATE META */}
        {activeSeries && (
          <div className="text-center px-4 pt-2 pb-3">
            <h1 className="text-[17px] font-bold text-[#111827] dark:text-white">
              {activeSeries.name}
            </h1>
            <p className="text-[12.5px] text-[#4b5563] dark:text-slate-400 mt-0.5 font-mono-nums">
              {activeSeries.dates} (Total Matches- {activeSeries.totalCount})
            </p>
          </div>
        )}

        {/* 3. UNDERLINE SUB-TABS: Overview | Fixtures | Team Squads | Stats */}
        <div className="border-b border-[#e5e7eb] dark:border-slate-800 px-2">
          <div className="flex items-center justify-between sm:justify-center sm:gap-10 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'fixtures', label: 'Fixtures' },
              { id: 'squads', label: 'Team Squads' },
              { id: 'stats', label: 'Stats' }
            ].map((tab) => {
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubTab(tab.id as SeriesSubTab)}
                  className={`pb-2.5 px-2.5 text-[14px] whitespace-nowrap shrink-0 cursor-pointer transition-colors relative ${
                    active
                      ? 'font-semibold text-[#111827] dark:text-white border-b-[2.5px] border-[#111827] dark:border-white -mb-[1px]'
                      : 'font-medium text-[#6b7280] dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. TAB CONTENT */}
        <div className="px-3.5 sm:px-6 pt-4 space-y-3">
          {(subTab === 'overview' || subTab === 'fixtures') && (
            <>
              <h2 className="text-[16px] font-bold text-[#111827] dark:text-white">
                {subTab === 'overview' ? 'Featured Matches' : 'All Series Fixtures'}
              </h2>
              <div className="space-y-3">
                {seriesMatches.map((match) => {
                  const isLive = match.status === 'live';
                  const isCompleted = match.status === 'completed';
                  return (
                    <div
                      key={match.id}
                      onClick={() => onOpenMatchDetails(match.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenMatchDetails(match.id);
                        }
                      }}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-[#eaecf0] dark:border-slate-800 shadow-[0_1px_5px_rgba(15,23,42,0.04)] px-4 pt-3.5 pb-3 cursor-pointer hover:shadow-md transition-shadow"
                    >
                      {/* Date + Match Num + Badge */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[14px] font-semibold text-[#111827] dark:text-white truncate">
                            {match.matchInfo?.date || match.startTime.split(',')[0]}
                          </div>
                          <div className="text-[12px] text-[#4b5563] dark:text-slate-400 mt-0.5">
                            {match.matchNum} - {match.matchInfo?.time || match.startTime}
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${
                            isCompleted
                              ? 'bg-[#16a34a] text-white'
                              : isLive
                                ? 'bg-[#dc2626] text-white'
                                : 'bg-[#f59e0b] text-white'
                          }`}
                        >
                          {isCompleted ? 'Finished' : isLive ? 'Live' : 'Upcoming'}
                        </span>
                      </div>

                      {/* Teams Center Row */}
                      <div className="py-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-[#f8fafc] dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[22px] shrink-0">
                            {match.team1.flag}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-semibold text-[#111827] dark:text-white truncate">
                              {match.team1.name}
                            </div>
                            {match.team1.score && match.team1.score !== 'Yet to Bat' && (
                              <div className="text-[11.5px] font-mono-nums text-[#4b5563] dark:text-slate-400">
                                {match.team1.score.replace('/', '-')} ({match.team1.overs})
                              </div>
                            )}
                          </div>
                        </div>

                        <Zap className="w-4 h-4 text-[#4b5563] dark:text-slate-400 fill-current shrink-0" />

                        <div className="flex items-center justify-end gap-2.5 min-w-0">
                          <div className="text-right min-w-0">
                            <div className="text-[13.5px] font-semibold text-[#111827] dark:text-white truncate">
                              {match.team2.name}
                            </div>
                            {match.team2.score && match.team2.score !== 'Yet to Bat' && (
                              <div className="text-[11.5px] font-mono-nums text-[#4b5563] dark:text-slate-400">
                                {match.team2.score.replace('/', '-')} ({match.team2.overs})
                              </div>
                            )}
                          </div>
                          <div className="w-10 h-10 rounded-full bg-[#f8fafc] dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[22px] shrink-0">
                            {match.team2.flag}
                          </div>
                        </div>
                      </div>

                      {/* Venue / Result Line */}
                      <div className="border-t border-[#f1f3f5] dark:border-slate-800 pt-2.5 text-center">
                        <p
                          className={`text-[12.5px] font-medium truncate ${
                            isCompleted
                              ? 'text-[#059669] dark:text-emerald-400'
                              : isLive
                                ? 'text-[#b91c1c] dark:text-red-400'
                                : 'text-[#a16207] dark:text-amber-400'
                          }`}
                        >
                          {isCompleted || isLive ? match.statusText : `Venue - ${match.venue}`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {subTab === 'squads' && primaryMatch && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {[
                {
                  team: primaryMatch.team1,
                  players: primaryMatch.playingXI.team1
                },
                {
                  team: primaryMatch.team2,
                  players: primaryMatch.playingXI.team2
                }
              ].map((grp) => (
                <div
                  key={grp.team.shortName}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-[#eaecf0] dark:border-slate-800 overflow-hidden"
                >
                  <div className="px-4 py-3 bg-[#f8fafc] dark:bg-slate-800/60 border-b border-[#eaecf0] dark:border-slate-800 flex items-center gap-2 font-bold text-sm text-[#111827] dark:text-white">
                    <span className="text-lg">{grp.team.flag}</span>
                    <span>{grp.team.name} Squad</span>
                  </div>
                  <div className="divide-y divide-[#f1f3f5] dark:divide-slate-800">
                    {grp.players.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => onSelectPlayer(p.name)}
                        className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-[#f9fafb] dark:hover:bg-slate-800/60 cursor-pointer"
                      >
                        <span className="text-xs font-semibold text-[#111827] dark:text-slate-100">
                          {p.name}
                          {p.isCaptain ? ' (C)' : ''}
                          {p.isKeeper ? ' (WK)' : ''}
                        </span>
                        <span className="text-[11px] text-[#6b7280] dark:text-slate-400">
                          {p.role}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {subTab === 'stats' && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#eaecf0] dark:border-slate-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-[#eaecf0] dark:border-slate-800 text-sm font-bold text-[#111827] dark:text-white">
                Points &amp; Standings
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#f8fafc] dark:bg-slate-800/70 text-[#6b7280] dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5 text-left">Team</th>
                      <th className="px-3 py-2.5 text-center">P</th>
                      <th className="px-3 py-2.5 text-center">W</th>
                      <th className="px-3 py-2.5 text-center">L</th>
                      <th className="px-3 py-2.5 text-center">Pts</th>
                      <th className="px-4 py-2.5 text-right">NRR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f3f5] dark:divide-slate-800 font-mono-nums">
                    {TOURNAMENT_STANDINGS.slice(0, 6).map((row) => (
                      <tr key={row.pos}>
                        <td className="px-4 py-2.5 font-sans font-semibold text-[#111827] dark:text-slate-100 whitespace-nowrap">
                          {row.flag} {row.team}
                        </td>
                        <td className="px-3 py-2.5 text-center">{row.played}</td>
                        <td className="px-3 py-2.5 text-center text-[#059669] font-semibold">
                          {row.won}
                        </td>
                        <td className="px-3 py-2.5 text-center text-[#dc2626]">{row.lost}</td>
                        <td className="px-3 py-2.5 text-center font-bold">{row.pts}</td>
                        <td className="px-4 py-2.5 text-right">{row.nrr}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
