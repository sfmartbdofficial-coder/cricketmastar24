import React, { useState, useEffect } from 'react';
import { ArrowLeft, Bell, Trophy, BarChart2, Users, Newspaper } from 'lucide-react';
import { CricketMatch, CricketNews } from '../types/cricket';
import { PointsTableTab } from './PointsTableTab';
import { t } from '../data/i18n';

export type SeriesTab = 'matches' | 'table' | 'stats' | 'squads' | 'news';

interface SeriesFixtureGroup {
  dateHeader: string;
  matches: Array<{
    id: string;
    matchIdToOpen: string;
    meta: string;
    team1Name: string;
    team1Flag: string;
    team1Score?: string;
    team2Name: string;
    team2Flag: string;
    team2Score?: string;
    statusText: string;
    statusType: 'live' | 'upcoming' | 'completed';
  }>;
}

interface SeriesCatalogData {
  name: string;
  groups: SeriesFixtureGroup[];
  stats: {
    mostRuns: Array<{ player: string; team: string; innings: number; runs: number; avg: string; sr: string }>;
    mostWickets: Array<{ player: string; team: string; innings: number; wickets: number; econ: string; best: string }>;
  };
  squads: Array<{
    teamName: string;
    flag: string;
    players: Array<{ name: string; role: string }>;
  }>;
}

const SERIES_CATALOG: Record<string, SeriesCatalogData> = {
  'Bangladesh tour of South Africa, 2026': {
    name: 'Bangladesh tour of South Africa, 2026',
    groups: [
      {
        dateHeader: 'SUN, 15 NOV 2026 - THU, 19 NOV 2026',
        matches: [
          {
            id: 'ban-sa-1st-test',
            matchIdToOpen: 'ban-ind-2nd-odi-2026',
            meta: '1st Test • Johannesburg',
            team1Name: 'BAN',
            team1Flag: '🇧🇩',
            team1Score: '400',
            team2Name: 'RSA',
            team2Flag: '🇿🇦',
            team2Score: '287-4',
            statusText: 'Day 2: Stumps - South Africa trail by 113 runs',
            statusType: 'live'
          }
        ]
      },
      {
        dateHeader: 'MON, 23 NOV 2026 - FRI, 27 NOV 2026',
        matches: [
          {
            id: 'ban-sa-2nd-test',
            matchIdToOpen: 'aus-eng-4th-test-2026',
            meta: '2nd Test • Centurion',
            team1Name: 'South Africa',
            team1Flag: '🇿🇦',
            team2Name: 'Bangladesh',
            team2Flag: '🇧🇩',
            statusText: '2:00 PM',
            statusType: 'upcoming'
          }
        ]
      },
      {
        dateHeader: 'TUE, 01 DEC 2026',
        matches: [
          {
            id: 'ban-sa-1st-odi',
            matchIdToOpen: 'ban-ind-2nd-odi-2026',
            meta: '1st ODI • Paarl',
            team1Name: 'South Africa',
            team1Flag: '🇿🇦',
            team2Name: 'Bangladesh',
            team2Flag: '🇧🇩',
            statusText: '5:00 PM',
            statusType: 'upcoming'
          }
        ]
      }
    ],
    stats: {
      mostRuns: [
        { player: 'Shakib Al Hasan', team: 'BAN', innings: 2, runs: 138, avg: '69.00', sr: '71.50' },
        { player: 'Temba Bavuma', team: 'RSA', innings: 1, runs: 96, avg: '96.00', sr: '58.90' },
        { player: 'Towhid Hridoy', team: 'BAN', innings: 2, runs: 84, avg: '42.00', sr: '66.14' },
        { player: 'Aiden Markram', team: 'RSA', innings: 1, runs: 72, avg: '72.00', sr: '64.28' }
      ],
      mostWickets: [
        { player: 'Kagiso Rabada', team: 'RSA', innings: 1, wickets: 5, econ: '3.12', best: '5/78' },
        { player: 'Taskin Ahmed', team: 'BAN', innings: 1, wickets: 2, econ: '3.40', best: '2/51' },
        { player: 'Shakib Al Hasan', team: 'BAN', innings: 1, wickets: 2, econ: '2.95', best: '2/62' }
      ]
    },
    squads: [
      {
        teamName: 'Bangladesh Squad',
        flag: '🇧🇩',
        players: [
          { name: 'Najmul Hossain Shanto (c)', role: 'Batter' },
          { name: 'Shakib Al Hasan', role: 'Allrounder' },
          { name: 'Litton Das (w)', role: 'WK-Batter' },
          { name: 'Mushfiqur Rahim', role: 'Batter' },
          { name: 'Towhid Hridoy', role: 'Batter' },
          { name: 'Taskin Ahmed', role: 'Bowler' },
          { name: 'Mustafizur Rahman', role: 'Bowler' }
        ]
      },
      {
        teamName: 'South Africa Squad',
        flag: '🇿🇦',
        players: [
          { name: 'Temba Bavuma (c)', role: 'Batter' },
          { name: 'Aiden Markram', role: 'Batter' },
          { name: 'Quinton de Kock (w)', role: 'WK-Batter' },
          { name: 'Heinrich Klaasen', role: 'Batter' },
          { name: 'Kagiso Rabada', role: 'Bowler' }
        ]
      }
    ]
  },
  'India tour of Bangladesh, 2026': {
    name: 'India tour of Bangladesh, 2026',
    groups: [
      {
        dateHeader: 'WED, 14 OCT 2026',
        matches: [
          {
            id: 'ban-ind-1st-odi',
            matchIdToOpen: 'ban-ind-2nd-odi-2026',
            meta: '1st ODI • Mirpur, Dhaka',
            team1Name: 'BAN',
            team1Flag: '🇧🇩',
            team1Score: '234-8 (50.0)',
            team2Name: 'IND',
            team2Flag: '🇮🇳',
            team2Score: '238-4 (43.2)',
            statusText: 'India won by 6 wickets',
            statusType: 'completed'
          }
        ]
      },
      {
        dateHeader: 'SAT, 17 OCT 2026',
        matches: [
          {
            id: 'ban-ind-2nd-odi-2026',
            matchIdToOpen: 'ban-ind-2nd-odi-2026',
            meta: '2nd ODI • Sher-e-Bangla National Cricket Stadium, Dhaka',
            team1Name: 'IND',
            team1Flag: '🇮🇳',
            team1Score: '245-9 (50.0)',
            team2Name: 'BAN',
            team2Flag: '🇧🇩',
            team2Score: '228-5 (44.4)',
            statusText: 'Bangladesh need 18 runs in 32 balls',
            statusType: 'live'
          }
        ]
      },
      {
        dateHeader: 'TUE, 20 OCT 2026',
        matches: [
          {
            id: 'ban-ind-3rd-odi',
            matchIdToOpen: 'ban-ind-2nd-odi-2026',
            meta: '3rd ODI • Zahur Ahmed Chowdhury Stadium, Chattogram',
            team1Name: 'Bangladesh',
            team1Flag: '🇧🇩',
            team2Name: 'India',
            team2Flag: '🇮🇳',
            statusText: '2:00 PM',
            statusType: 'upcoming'
          }
        ]
      }
    ],
    stats: {
      mostRuns: [
        { player: 'Shakib Al Hasan', team: 'BAN', innings: 2, runs: 142, avg: '71.00', sr: '96.59' },
        { player: 'Virat Kohli', team: 'IND', innings: 2, runs: 128, avg: '64.00', sr: '91.42' },
        { player: 'Rohit Sharma', team: 'IND', innings: 2, runs: 96, avg: '48.00', sr: '104.34' },
        { player: 'Towhid Hridoy', team: 'BAN', innings: 2, runs: 89, avg: '89.00', sr: '109.87' }
      ],
      mostWickets: [
        { player: 'Mohammed Siraj', team: 'IND', innings: 2, wickets: 5, econ: '4.68', best: '3/38' },
        { player: 'Mustafizur Rahman', team: 'BAN', innings: 2, wickets: 4, econ: '4.45', best: '3/42' },
        { player: 'Kuldeep Yadav', team: 'IND', innings: 2, wickets: 4, econ: '4.52', best: '2/41' }
      ]
    },
    squads: [
      {
        teamName: 'India Squad',
        flag: '🇮🇳',
        players: [
          { name: 'Rohit Sharma (c)', role: 'Batter' },
          { name: 'Shubman Gill', role: 'Batter' },
          { name: 'Virat Kohli', role: 'Batter' },
          { name: 'KL Rahul (w)', role: 'WK-Batter' },
          { name: 'Hardik Pandya', role: 'Allrounder' },
          { name: 'Jasprit Bumrah', role: 'Bowler' },
          { name: 'Mohammed Siraj', role: 'Bowler' }
        ]
      },
      {
        teamName: 'Bangladesh Squad',
        flag: '🇧🇩',
        players: [
          { name: 'Najmul Hossain Shanto (c)', role: 'Batter' },
          { name: 'Shakib Al Hasan', role: 'Allrounder' },
          { name: 'Litton Das', role: 'Batter' },
          { name: 'Mushfiqur Rahim (w)', role: 'WK-Batter' },
          { name: 'Towhid Hridoy', role: 'Batter' },
          { name: 'Mustafizur Rahman', role: 'Bowler' }
        ]
      }
    ]
  }
};

interface SeriesDetailViewProps {
  seriesName: string;
  initialTab?: SeriesTab;
  allMatches: CricketMatch[];
  newsList: CricketNews[];
  lang: 'en' | 'bn';
  langCode?: string;
  onBack: () => void;
  onSelectMatch: (matchId: string) => void;
  onSelectPlayer: (playerName: string) => void;
  onRequestPush?: () => void;
  onTabChange?: (tab: SeriesTab) => void;
  onNavigateWithAd?: (label: string, action: () => void) => void;
}

export const SeriesDetailView: React.FC<SeriesDetailViewProps> = ({
  seriesName,
  initialTab = 'matches',
  allMatches,
  newsList,
  lang,
  langCode,
  onBack,
  onSelectMatch,
  onSelectPlayer,
  onRequestPush,
  onTabChange,
  onNavigateWithAd
}) => {
  const activeCode = langCode || lang;
  const [activeTab, setActiveTab] = useState<SeriesTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, seriesName]);

  useEffect(() => {
    onTabChange?.(activeTab);
  }, [activeTab, onTabChange]);

  // Match custom series catalog or dynamically synthesize from allMatches
  const matchedCatalogKey = Object.keys(SERIES_CATALOG).find(
    (k) =>
      k.toLowerCase() === seriesName.toLowerCase() ||
      seriesName.toLowerCase().includes('south africa') && k.includes('South Africa') ||
      seriesName.toLowerCase().includes('bangladesh') && k.includes('India tour')
  );

  const dynamicMatches = allMatches.filter(
    (m) => m.series.toLowerCase().includes(seriesName.toLowerCase().split(',')[0])
  );

  const catalog: SeriesCatalogData = matchedCatalogKey
    ? SERIES_CATALOG[matchedCatalogKey]
    : {
        name: seriesName,
        groups: [
          {
            dateHeader: 'OCT - NOV 2026 SCHEDULE',
            matches: (dynamicMatches.length > 0 ? dynamicMatches : allMatches.slice(0, 3)).map((m) => ({
              id: m.id,
              matchIdToOpen: m.id,
              meta: `${m.matchNum} • ${m.venue.split(',')[0]}`,
              team1Name: m.team1.score !== 'Yet to Bat' ? m.team1.shortName : m.team1.name,
              team1Flag: m.team1.flag,
              team1Score: m.team1.score !== 'Yet to Bat' ? m.team1.score.replace('/', '-') : undefined,
              team2Name: m.team2.score !== 'Yet to Bat' ? m.team2.shortName : m.team2.name,
              team2Flag: m.team2.flag,
              team2Score: m.team2.score !== 'Yet to Bat' ? m.team2.score.replace('/', '-') : undefined,
              statusText: m.status === 'upcoming' ? m.startTime : m.statusText,
              statusType: m.status
            }))
          }
        ],
        stats: SERIES_CATALOG['India tour of Bangladesh, 2026'].stats,
        squads: SERIES_CATALOG['India tour of Bangladesh, 2026'].squads
      };

  const tabs: Array<{ id: SeriesTab; label: string }> = [
    { id: 'matches', label: t(activeCode, 'matchesTab') },
    { id: 'table', label: t(activeCode, 'table') },
    { id: 'stats', label: t(activeCode, 'statsTab') },
    { id: 'squads', label: t(activeCode, 'squads') },
    { id: 'news', label: t(activeCode, 'newsTab') }
  ];

  return (
    <div className="bg-[#f4f5f4] dark:bg-[#121417] min-h-screen -mx-3 sm:-mx-6 -mt-1 pb-10">
      {/* FIXED CRICBUZZ GREEN SERIES HEADER + TABS (Exact match to Cricbuzz Screenshot) */}
      <div
        style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 1005 }}
        className="bg-[#009270] text-white select-none shadow-xs"
      >
        <div className="h-[56px] max-w-7xl mx-auto px-3 sm:px-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-black/15 transition-colors cursor-pointer shrink-0"
            aria-label="Back"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <h1 className="text-[18px] font-bold tracking-tight truncate">
            {catalog.name}
          </h1>
        </div>

        <div className="h-[44px] max-w-7xl mx-auto flex items-center overflow-x-auto no-scrollbar border-t border-white/10">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => {
                  if (tab.id === activeTab) return;
                  const switchTab = () => setActiveTab(tab.id);
                  if (onNavigateWithAd) {
                    onNavigateWithAd(`${catalog.name} • ${tab.label}`, switchTab);
                  } else {
                    switchTab();
                  }
                }}
                className={`px-4 h-full text-[13px] tracking-wide uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-[3px] ${
                  isActive
                    ? 'text-white font-bold border-white'
                    : 'text-[#b0d8c9] hover:text-white font-semibold border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* CONTENT AREA (Offset below fixed 100px header) */}
      <div className="pt-[46px] max-w-7xl mx-auto">
        {/* 1. MATCHES TAB (Exact Cricbuzz Grey Date Strip + White Match Rows) */}
        {activeTab === 'matches' && (
          <div>
            {catalog.groups.map((group) => (
              <div key={group.dateHeader}>
                <div className="bg-[#e6e8ea] dark:bg-slate-800 px-4 py-2 text-[12px] font-bold uppercase tracking-wide text-[#1f2937] dark:text-slate-200 border-y border-[#dcdfe2] dark:border-slate-700">
                  {group.dateHeader}
                </div>

                <div className="divide-y divide-[#eceeed] dark:divide-slate-800">
                  {group.matches.map((item) => (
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
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="text-[12.5px] text-[#6b7280] dark:text-slate-400 truncate">
                          {item.meta}
                        </span>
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

                      <div className="space-y-2.5">
                        <div className="grid grid-cols-[minmax(130px,180px)_1fr] items-center gap-3">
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

                        <div className="grid grid-cols-[minmax(130px,180px)_1fr] items-center gap-3">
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

                      <p
                        className={`mt-3 text-[13px] ${
                          item.statusType === 'live'
                            ? 'text-[#b3261e]'
                            : item.statusType === 'completed'
                              ? 'text-[#1d4ed8]'
                              : 'text-[#c67c1a]'
                        }`}
                      >
                        {item.statusText}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 2. TABLE TAB */}
        {activeTab === 'table' && (
          <div className="p-3 sm:p-4">
            <PointsTableTab lang={lang} />
          </div>
        )}

        {/* 3. STATS TAB */}
        {activeTab === 'stats' && (
          <div className="p-3 sm:p-4 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-[8px] border border-[#e2e5e2] dark:border-slate-700 overflow-hidden">
              <div className="bg-[#eceeed] dark:bg-slate-800 px-4 py-2.5 flex items-center gap-2 text-xs font-bold uppercase text-[#1f2937] dark:text-slate-200">
                <Trophy className="w-4 h-4 text-[#009270]" />
                <span>Most Runs in Series</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-[#eceeed] dark:border-slate-700 text-[#6b7280]">
                    <tr>
                      <th className="px-4 py-2 font-medium">Batter</th>
                      <th className="px-2 py-2 text-right font-medium">Inn</th>
                      <th className="px-2 py-2 text-right font-bold">Runs</th>
                      <th className="px-2 py-2 text-right font-medium">Avg</th>
                      <th className="px-4 py-2 text-right font-medium">SR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f1f1] dark:divide-slate-800">
                    {catalog.stats.mostRuns.map((row) => (
                      <tr key={row.player} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="px-4 py-2.5">
                          <button
                            type="button"
                            onClick={() => onSelectPlayer(row.player)}
                            className="font-semibold text-[#0066cc] hover:underline cursor-pointer text-left"
                          >
                            {row.player}
                          </button>
                          <span className="text-[10px] text-[#6b7280] ml-1.5">({row.team})</span>
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums">{row.innings}</td>
                        <td className="px-2 py-2.5 text-right font-bold tabular-nums">{row.runs}</td>
                        <td className="px-2 py-2.5 text-right tabular-nums">{row.avg}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{row.sr}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-[8px] border border-[#e2e5e2] dark:border-slate-700 overflow-hidden">
              <div className="bg-[#eceeed] dark:bg-slate-800 px-4 py-2.5 flex items-center gap-2 text-xs font-bold uppercase text-[#1f2937] dark:text-slate-200">
                <BarChart2 className="w-4 h-4 text-[#009270]" />
                <span>Most Wickets in Series</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-[#eceeed] dark:border-slate-700 text-[#6b7280]">
                    <tr>
                      <th className="px-4 py-2 font-medium">Bowler</th>
                      <th className="px-2 py-2 text-right font-medium">Inn</th>
                      <th className="px-2 py-2 text-right font-bold">Wkts</th>
                      <th className="px-2 py-2 text-right font-medium">Econ</th>
                      <th className="px-4 py-2 text-right font-medium">Best</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f1f1] dark:divide-slate-800">
                    {catalog.stats.mostWickets.map((row) => (
                      <tr key={row.player} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="px-4 py-2.5">
                          <button
                            type="button"
                            onClick={() => onSelectPlayer(row.player)}
                            className="font-semibold text-[#0066cc] hover:underline cursor-pointer text-left"
                          >
                            {row.player}
                          </button>
                          <span className="text-[10px] text-[#6b7280] ml-1.5">({row.team})</span>
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums">{row.innings}</td>
                        <td className="px-2 py-2.5 text-right font-bold tabular-nums">{row.wickets}</td>
                        <td className="px-2 py-2.5 text-right tabular-nums">{row.econ}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{row.best}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. SQUADS TAB */}
        {activeTab === 'squads' && (
          <div className="p-3 sm:p-4 space-y-4">
            {catalog.squads.map((sq) => (
              <div
                key={sq.teamName}
                className="bg-white dark:bg-slate-900 rounded-[8px] border border-[#e2e5e2] dark:border-slate-700 overflow-hidden"
              >
                <div className="bg-[#eceeed] dark:bg-slate-800 px-4 py-2.5 flex items-center gap-2 text-xs font-bold uppercase text-[#1f2937] dark:text-slate-200">
                  <Users className="w-4 h-4 text-[#009270]" />
                  <span>
                    {sq.flag} {sq.teamName}
                  </span>
                </div>
                <div className="divide-y divide-[#f1f1f1] dark:divide-slate-800">
                  {sq.players.map((p) => (
                    <button
                      type="button"
                      key={p.name}
                      onClick={() => onSelectPlayer(p.name)}
                      className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/60 text-left cursor-pointer"
                    >
                      <span className="text-[13px] font-medium text-[#0066cc]">{p.name}</span>
                      <span className="text-[11px] text-[#6b7280]">{p.role}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 5. NEWS TAB */}
        {activeTab === 'news' && (
          <div className="p-3 sm:p-4 space-y-2.5">
            {newsList.map((n) => (
              <div
                key={n.id}
                className="bg-white dark:bg-slate-900 rounded-[8px] border border-[#e2e5e2] dark:border-slate-700 p-3 flex gap-3"
              >
                <img
                  src={n.imageUrl}
                  alt={n.title}
                  referrerPolicy="no-referrer"
                  className="w-24 h-20 object-cover rounded shrink-0 bg-slate-100"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold uppercase text-[#009270] flex items-center gap-1">
                    <Newspaper className="w-3 h-3" />
                    {n.category}
                  </span>
                  <h4 className="text-xs font-bold text-[#0f0f0f] dark:text-slate-100 mt-0.5 line-clamp-2">
                    {n.title}
                  </h4>
                  <span className="text-[11px] text-[#6b7280] block mt-1">{n.timeAgo}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
