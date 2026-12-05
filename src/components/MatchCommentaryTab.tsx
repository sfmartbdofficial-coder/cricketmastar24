import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Zap } from 'lucide-react';
import { BallCommentary, CricketMatch } from '../types/cricket';

interface MatchCommentaryTabProps {
  match: CricketMatch;
  onSimulateBall?: (matchId: string) => void;
  onSelectPlayer?: (playerName: string) => void;
}

type EventFilter = 'all' | 'overs' | 'wickets' | 'boundaries' | 'milestones';

const ordinalOver = (num: number): string => {
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
  switch (num % 10) {
    case 1:
      return `${num}st`;
    case 2:
      return `${num}nd`;
    case 3:
      return `${num}rd`;
    default:
      return `${num}th`;
  }
};

const getDeterministicPlayerCareer = (name: string, kind: 'bat' | 'bowl') => {
  const seed = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  if (kind === 'bowl') {
    const matches = 8 + (seed % 48);
    const wickets = Math.max(4, Math.round(matches * 1.15));
    const econ = (5.4 + (seed % 46) * 0.1).toFixed(1);
    const avg = (18.2 + (seed % 140) * 0.1).toFixed(1);
    const bestW = 2 + (seed % 4);
    const bestR = 14 + (seed % 26);
    const styles = ['Right Arm Fast', 'Right Arm OffBreak', 'Left Arm Orthodox', 'Right Arm Medium'];
    return {
      matches,
      wickets,
      econ,
      avg,
      best: `${bestW}/${bestR}`,
      style: styles[seed % styles.length]
    };
  }
  const matches = 11 + (seed % 64);
  const runs = 130 + ((seed * 17) % 1450);
  const sr = (92 + (seed % 118) + (seed % 99) * 0.01).toFixed(2);
  const avg = (16.4 + (seed % 280) * 0.1).toFixed(2);
  const best = 29 + (seed % 88);
  const styles = ['Right Handed Bat', 'Left Handed Bat'];
  return {
    matches,
    runs,
    sr,
    avg,
    best,
    style: styles[seed % styles.length]
  };
};

const AvatarSilhouette: React.FC<{ name: string; badge?: string }> = ({ name, badge }) => {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="relative w-14 h-14 rounded-lg bg-gradient-to-b from-white/25 to-white/10 border border-white/20 flex flex-col items-center justify-center overflow-hidden shrink-0">
      <div className="w-6 h-6 rounded-full bg-white/85 text-[#1f2937] text-[11px] font-extrabold flex items-center justify-center shadow-2xs">
        {initials}
      </div>
      <div className="w-10 h-4 rounded-t-full bg-white/75 mt-1" />
      {badge && (
        <span className="absolute bottom-0 inset-x-0 bg-[#111827]/90 text-white text-[9px] font-black tracking-wider text-center py-0.5 uppercase">
          {badge}
        </span>
      )}
    </div>
  );
};

export const MatchCommentaryTab: React.FC<MatchCommentaryTabProps> = ({
  match,
  onSimulateBall,
  onSelectPlayer
}) => {
  const [filter, setFilter] = useState<EventFilter>('all');
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 260);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isBattingTeam2 =
    Boolean(match.team2.score) &&
    match.team2.score !== 'Yet to Bat' &&
    match.team2.overs !== '0.0';
  const leftTeam = isBattingTeam2 ? match.team2 : match.team1;
  const rightTeam = isBattingTeam2 ? match.team1 : match.team2;

  const formatShort = (s: string) => (s && s !== 'Yet to Bat' ? s.replace('/', '-') : '—');

  // Filter commentary balls
  const filteredCommentary = useMemo(() => {
    return match.commentary.filter((c) => {
      if (filter === 'wickets') return c.tag === 'WICKET';
      if (filter === 'boundaries') return c.tag === 'FOUR' || c.tag === 'SIX';
      return true;
    });
  }, [match.commentary, filter]);

  // Group into overs for End-of-Over summary cards
  const overGroups = useMemo(() => {
    const map = new Map<string, BallCommentary[]>();
    filteredCommentary.forEach((c) => {
      const ovKey = c.over.split('.')[0] || '0';
      const arr = map.get(ovKey) || [];
      arr.push(c);
      map.set(ovKey, arr);
    });
    return Array.from(map.entries());
  }, [filteredCommentary]);

  // Lookup batting dismissal info from scorecard if available
  const findDismissalStats = (playerName: string) => {
    const allBatters = [
      ...match.scorecard.team1Innings.batting,
      ...(match.scorecard.team2Innings?.batting || []),
      ...match.activeBatsmen
    ];
    return allBatters.find((b) => b.name.toLowerCase() === playerName.toLowerCase());
  };

  const leadBowler = match.activeBowlers[0];
  const bowlerCareer = getDeterministicPlayerCareer(leadBowler?.name || 'Bowler', 'bowl');

  const strikerBatter =
    match.activeBatsmen.find((b) => b.isStriker) || match.activeBatsmen[0];
  const nonStrikerBatter =
    match.activeBatsmen.find((b) => !b.isStriker) || match.activeBatsmen[1];

  const filterLabels: Array<{ id: EventFilter; label: string }> = [
    { id: 'all', label: 'Match Events' },
    { id: 'overs', label: 'Overs Summary' },
    { id: 'wickets', label: 'Wickets Only' },
    { id: 'boundaries', label: 'Boundaries (4s / 6s)' },
    { id: 'milestones', label: 'Milestones & Squads' }
  ];

  const currentFilterLabel =
    filterLabels.find((f) => f.id === filter)?.label || 'Match Events';

  const getBallBadge = (comm: BallCommentary) => {
    if (comm.tag === 'WICKET') {
      return {
        label: 'W',
        cls: 'bg-[#d9534f] text-white'
      };
    }
    if (comm.tag === 'SIX') {
      return {
        label: '6',
        cls: 'bg-[#7c3aed] text-white'
      };
    }
    if (comm.tag === 'FOUR') {
      return {
        label: '4',
        cls: 'bg-[#2563eb] text-white'
      };
    }
    if (comm.tag === 'WIDE') {
      return {
        label: 'wd',
        cls: 'bg-white dark:bg-slate-800 border border-[#9ca3af] text-[#111827] dark:text-white'
      };
    }
    if (comm.tag === 'NO_BALL') {
      return {
        label: 'N',
        cls: 'bg-white dark:bg-slate-800 border border-[#9ca3af] text-[#111827] dark:text-white'
      };
    }
    if (comm.runs > 0) {
      return {
        label: String(comm.runs),
        cls: 'bg-[#16a34a] text-white'
      };
    }
    return {
      label: '0',
      cls: 'bg-[#e5e7eb] dark:bg-slate-700 text-[#111827] dark:text-white'
    };
  };

  const getOutcomePhrase = (comm: BallCommentary) => {
    if (comm.tag === 'WICKET') return 'Wicket!';
    if (comm.tag === 'SIX') return 'Six.';
    if (comm.tag === 'FOUR') return 'Four.';
    if (comm.tag === 'WIDE') return 'Wide Ball. One Run.';
    if (comm.tag === 'NO_BALL') return 'No Ball. One Run.';
    if (comm.runs === 0) return 'No Run.';
    if (comm.runs === 1) return 'One Run.';
    if (comm.runs === 2) return 'Two Runs.';
    if (comm.runs === 3) return 'Three Runs.';
    return `${comm.runs} Runs.`;
  };

  const [baseRunsStr, baseWktStr] = (leftTeam.score || '0/0').split('/');
  const runningRunsTotal = parseInt(baseRunsStr, 10) || 0;
  const runningWktsTotal = parseInt(baseWktStr, 10) || 0;

  return (
    <div className="pt-1 pb-8 space-y-3 text-[#111827] dark:text-slate-100">
      {/* 1. COMPACT TOP MATCH SCORE STRIP */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#eaecf0] dark:border-slate-800 px-3.5 py-2.5 shadow-2xs">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {/* Left Team */}
          <div>
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#f8fafc] dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[17px] shrink-0">
                {leftTeam.flag}
              </span>
              <div className="font-mono-nums leading-tight">
                <span className="text-[14.5px] font-bold">{formatShort(leftTeam.score)}</span>{' '}
                {leftTeam.overs && leftTeam.overs !== '0.0' && (
                  <span className="text-[12px] text-[#4b5563] dark:text-slate-400">
                    ({leftTeam.overs})
                  </span>
                )}
              </div>
            </div>
            <div className="text-[11.5px] font-semibold text-[#111827] dark:text-slate-300 mt-1 pl-1">
              {leftTeam.shortName}
            </div>
          </div>

          <Zap className="w-3.5 h-3.5 text-[#9ca3af] fill-[#9ca3af] shrink-0" />

          {/* Right Team */}
          <div className="text-right">
            <div className="flex items-center justify-end gap-2">
              <div className="font-mono-nums leading-tight">
                <span className="text-[14.5px] font-bold">{formatShort(rightTeam.score)}</span>{' '}
                {rightTeam.overs && rightTeam.overs !== '0.0' && (
                  <span className="text-[12px] text-[#4b5563] dark:text-slate-400">
                    ({rightTeam.overs})
                  </span>
                )}
              </div>
              <span className="w-8 h-8 rounded-full bg-[#f8fafc] dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[17px] shrink-0">
                {rightTeam.flag}
              </span>
            </div>
            <div className="text-[11.5px] font-semibold text-[#111827] dark:text-slate-300 mt-1 pr-1">
              {rightTeam.shortName}
            </div>
          </div>
        </div>
      </div>

      {/* 2. MATCH EVENTS FILTER BAR + SIMULATE BALL CTA */}
      <div className="relative flex items-center gap-3 px-0.5">
        <button
          type="button"
          onClick={() => setFilterOpen((p) => !p)}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#831843] dark:text-pink-400 shrink-0 cursor-pointer"
        >
          <span>{currentFilterLabel}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${filterOpen ? 'rotate-180' : ''}`}
          />
        </button>

        <span className="flex-1 h-px bg-[#e5e7eb] dark:bg-slate-800" />

        {match.status === 'live' && onSimulateBall && (
          <button
            type="button"
            onClick={() => onSimulateBall(match.id)}
            className="px-2.5 py-1 rounded-md bg-[#111827] dark:bg-emerald-600 text-white text-[11px] font-semibold shrink-0 cursor-pointer"
          >
            +Ball
          </button>
        )}

        {filterOpen && (
          <div className="absolute left-0 top-7 w-52 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-[#e5e7eb] dark:border-slate-700 py-1 z-30">
            {filterLabels.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => {
                  setFilter(item.id);
                  setFilterOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-left text-xs font-semibold cursor-pointer ${
                  filter === item.id
                    ? 'bg-[#fdf2f8] dark:bg-pink-950/30 text-[#831843] dark:text-pink-300'
                    : 'text-[#374151] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. CHRONOLOGICAL COMMENTARY STREAM */}
      {filter !== 'milestones' && (
        <div className="space-y-3">
          {overGroups.map(([overKey, balls], groupIdx) => {
            const ovNum = parseInt(overKey, 10) || 0;
            const displayOv = ovNum + 1;
            const overRunsSum = balls.reduce((sum, b) => sum + b.runs, 0);
            const ballTokens = balls
              .slice()
              .reverse()
              .map((b) =>
                b.tag === 'WICKET'
                  ? 'WK'
                  : b.tag === 'WIDE'
                    ? 'WD'
                    : b.tag === 'NO_BALL'
                      ? 'NB'
                      : String(b.runs)
              )
              .join(' ');
            const approxScoreAtEnd = Math.max(
              0,
              runningRunsTotal - groupIdx * Math.max(6, overRunsSum)
            );
            const approxWktsAtEnd = Math.max(0, runningWktsTotal - (groupIdx > 0 ? 1 : 0));

            return (
              <React.Fragment key={`ov-grp-${overKey}`}>
                {/* Individual Ball Rows + Wicket OUT & New Batter Spotlight Cards */}
                {filter !== 'overs' && (
                  <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#eaecf0] dark:border-slate-800 divide-y divide-[#f1f3f5] dark:divide-slate-800 overflow-hidden shadow-2xs">
                    {balls.map((comm) => {
                      const badge = getBallBadge(comm);
                      const isWicket = comm.tag === 'WICKET';
                      const batInfo = isWicket ? findDismissalStats(comm.batsman) : undefined;
                      const outRuns = batInfo?.runs ?? 24;
                      const outBalls = batInfo?.balls ?? 18;
                      const out4s = batInfo?.fours ?? 2;
                      const out6s = batInfo?.sixes ?? 1;
                      const outSR =
                        batInfo?.strikeRate?.toFixed(1) ??
                        ((outRuns / Math.max(1, outBalls)) * 100).toFixed(1);
                      const incomingName = strikerBatter?.name || 'Next Batter';
                      const incomingCareer = getDeterministicPlayerCareer(incomingName, 'bat');

                      return (
                        <div key={comm.id} className="p-3 space-y-2.5">
                          {/* New Batter Purple Card + Red OUT Dismissal Card on Wicket */}
                          {isWicket && (
                            <div className="space-y-2">
                              <div className="rounded-xl bg-gradient-to-r from-[#2e1065] via-[#3b1764] to-[#581c87] text-white p-3 shadow-sm">
                                <div className="flex items-center justify-between text-[11px] font-medium text-white/85 pb-2 border-b border-white/15">
                                  <span>🏏 New batter on crease</span>
                                  <span className="font-mono-nums font-semibold">
                                    Best {incomingCareer.best}
                                  </span>
                                </div>
                                <div className="pt-2.5 flex items-center gap-3">
                                  <AvatarSilhouette name={incomingName} />
                                  <div className="min-w-0 flex-1">
                                    <button
                                      type="button"
                                      onClick={() => onSelectPlayer?.(incomingName)}
                                      className="text-[13.5px] font-bold hover:underline truncate block cursor-pointer"
                                    >
                                      {incomingName}
                                    </button>
                                    <div className="text-[11px] text-white/75 truncate">
                                      {incomingCareer.style}
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-center shrink-0">
                                    <div>
                                      <div className="text-[12.5px] font-bold font-mono-nums leading-none">
                                        {incomingCareer.matches}
                                      </div>
                                      <div className="text-[9.5px] text-white/70 mt-0.5">
                                        Matches
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-[12.5px] font-bold font-mono-nums leading-none">
                                        {incomingCareer.runs}
                                      </div>
                                      <div className="text-[9.5px] text-white/70 mt-0.5">
                                        Runs
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-[12.5px] font-bold font-mono-nums leading-none">
                                        {incomingCareer.sr}
                                      </div>
                                      <div className="text-[9.5px] text-white/70 mt-0.5">
                                        Strike Rate
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-[12.5px] font-bold font-mono-nums leading-none">
                                        {incomingCareer.avg}
                                      </div>
                                      <div className="text-[9.5px] text-white/70 mt-0.5">Avg</div>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="rounded-xl bg-gradient-to-r from-[#991b1b] via-[#b91c1c] to-[#dc2626] text-white p-2.5 flex items-center justify-between gap-2.5 shadow-sm">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <AvatarSilhouette name={comm.batsman} badge="OUT" />
                                  <div className="min-w-0">
                                    <div className="text-[13px] font-bold truncate">
                                      <button
                                        type="button"
                                        onClick={() => onSelectPlayer?.(comm.batsman)}
                                        className="hover:underline cursor-pointer"
                                      >
                                        {comm.batsman}
                                      </button>{' '}
                                      <span className="text-[#fde047] font-mono-nums">
                                        {outRuns} ({outBalls})
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-white/85 truncate mt-0.5">
                                      {batInfo?.outDesc || `b ${comm.bowler}`}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 shrink-0 text-center pr-1">
                                  <div>
                                    <div className="text-[9.5px] text-white/80">4s/6s</div>
                                    <div className="text-[12.5px] font-bold font-mono-nums">
                                      {out4s}/{out6s}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-[9.5px] text-white/80">SR</div>
                                    <div className="text-[12.5px] font-bold font-mono-nums">
                                      {outSR}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Ball Commentary Line */}
                          <div className="flex items-start gap-3">
                            <div className="w-8 shrink-0 flex flex-col items-center gap-1 pt-0.5">
                              <span className="text-[12.5px] font-semibold font-mono-nums text-[#111827] dark:text-white">
                                {comm.over}
                              </span>
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold font-mono-nums ${badge.cls}`}
                              >
                                {badge.label}
                              </span>
                            </div>

                            <div className="flex-1 text-[13.5px] leading-[20px] text-[#374151] dark:text-slate-300">
                              <span className="text-[#111827] dark:text-white">
                                {comm.bowler} to {comm.batsman}:{' '}
                              </span>
                              <span className="font-bold text-[#111827] dark:text-white">
                                {getOutcomePhrase(comm)}
                              </span>{' '}
                              <span className="text-[#4b5563] dark:text-slate-400">
                                {comm.text}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* End of Over Summary Card */}
                {filter !== 'wickets' && filter !== 'boundaries' && (
                  <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#eaecf0] dark:border-slate-800 p-3 space-y-2.5 shadow-2xs">
                    <div className="text-[12.5px] leading-snug">
                      <span className="font-bold text-[#111827] dark:text-white">
                        End of {ordinalOver(displayOv)} over:{' '}
                      </span>
                      <span className="font-mono-nums text-[#374151] dark:text-slate-300 tracking-wide">
                        {ballTokens} ({overRunsSum} RUNS)
                      </span>
                    </div>

                    <div className="grid grid-cols-[96px_1fr] gap-3 items-stretch pt-1 border-t border-[#f1f3f5] dark:border-slate-800">
                      <div className="rounded-xl bg-[#eff6ff] dark:bg-slate-800 flex flex-col items-center justify-center py-3 px-2 text-center">
                        <span className="text-[20px] font-extrabold font-mono-nums text-[#111827] dark:text-white leading-none">
                          {approxScoreAtEnd}-{approxWktsAtEnd}
                        </span>
                        <span className="text-[11.5px] font-bold text-[#374151] dark:text-slate-300 mt-1.5">
                          {leftTeam.shortName}
                        </span>
                      </div>

                      <div className="flex flex-col justify-center space-y-1.5 text-[12.5px]">
                        {strikerBatter && (
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectPlayer?.(strikerBatter.name)}
                              className="font-medium truncate hover:underline cursor-pointer"
                            >
                              {strikerBatter.name}
                            </button>
                            <span className="font-mono-nums font-semibold shrink-0">
                              {strikerBatter.runs} ({strikerBatter.balls})
                            </span>
                          </div>
                        )}
                        {nonStrikerBatter && (
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectPlayer?.(nonStrikerBatter.name)}
                              className="font-medium truncate hover:underline cursor-pointer"
                            >
                              {nonStrikerBatter.name}
                            </button>
                            <span className="font-mono-nums font-semibold shrink-0">
                              {nonStrikerBatter.runs} ({nonStrikerBatter.balls})
                            </span>
                          </div>
                        )}
                        {leadBowler && (
                          <div className="flex items-center justify-between gap-2 text-[#4b5563] dark:text-slate-400">
                            <button
                              type="button"
                              onClick={() => onSelectPlayer?.(leadBowler.name)}
                              className="truncate hover:underline cursor-pointer"
                            >
                              {leadBowler.name}
                            </button>
                            <span className="font-mono-nums shrink-0">
                              {leadBowler.overs}-{leadBowler.maidens}-{leadBowler.runs}-
                              {leadBowler.wickets}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* 4. BOWLING CAREER SPOTLIGHT CARD */}
      {leadBowler && (filter === 'all' || filter === 'milestones') && (
        <div className="rounded-xl bg-gradient-to-r from-[#2e1065] via-[#3b1764] to-[#581c87] text-white p-3 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-medium text-white/85 pb-2 border-b border-white/15">
            <span>⚾ Bowling - {match.format} Career</span>
            <span className="font-mono-nums font-semibold">Best {bowlerCareer.best}</span>
          </div>
          <div className="pt-2.5 flex items-center gap-3">
            <AvatarSilhouette name={leadBowler.name} />
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => onSelectPlayer?.(leadBowler.name)}
                className="text-[13.5px] font-bold hover:underline truncate block cursor-pointer"
              >
                {leadBowler.name}
              </button>
              <div className="text-[11px] text-white/75 truncate">{bowlerCareer.style}</div>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-center shrink-0">
              <div>
                <div className="text-[12.5px] font-bold font-mono-nums leading-none">
                  {bowlerCareer.matches}
                </div>
                <div className="text-[9.5px] text-white/70 mt-0.5">Matches</div>
              </div>
              <div>
                <div className="text-[12.5px] font-bold font-mono-nums leading-none">
                  {bowlerCareer.wickets}
                </div>
                <div className="text-[9.5px] text-white/70 mt-0.5">Wk</div>
              </div>
              <div>
                <div className="text-[12.5px] font-bold font-mono-nums leading-none">
                  {bowlerCareer.econ}
                </div>
                <div className="text-[9.5px] text-white/70 mt-0.5">Econ</div>
              </div>
              <div>
                <div className="text-[12.5px] font-bold font-mono-nums leading-none">
                  {bowlerCareer.avg}
                </div>
                <div className="text-[9.5px] text-white/70 mt-0.5">Avg</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. INNINGS BREAK & TOSS CARDS */}
      {(filter === 'all' || filter === 'milestones') && (
        <>
          {isBattingTeam2 && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#eaecf0] dark:border-slate-800 px-4 py-3 text-[13.5px] font-bold text-[#111827] dark:text-white shadow-2xs">
              Innings Break!!!
            </div>
          )}

          {match.toss && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#eaecf0] dark:border-slate-800 px-4 py-3 text-[13px] font-semibold text-[#111827] dark:text-white shadow-2xs">
              {match.toss}
            </div>
          )}

          {/* 6. BOTTOM SQUADS CARD */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#eaecf0] dark:border-slate-800 p-4 space-y-3 shadow-2xs">
            <h3 className="text-[14.5px] font-bold text-[#111827] dark:text-white">Squads:</h3>
            {[
              { team: match.team1, xi: match.playingXI.team1 },
              { team: match.team2, xi: match.playingXI.team2 }
            ].map(({ team, xi }) => (
              <p
                key={team.shortName}
                className="text-[13px] leading-relaxed text-[#374151] dark:text-slate-300"
              >
                <span className="font-bold text-[#111827] dark:text-white">
                  {team.name} Squad:{' '}
                </span>
                {xi.map((p, idx) => (
                  <React.Fragment key={p.name}>
                    <button
                      type="button"
                      onClick={() => onSelectPlayer?.(p.name)}
                      className="hover:underline text-left cursor-pointer"
                    >
                      {p.name}
                      {p.isKeeper ? '(w)' : ''}
                      {p.isCaptain ? '(c)' : ''}
                    </button>
                    {idx < xi.length - 1 ? ', ' : ''}
                  </React.Fragment>
                ))}
              </p>
            ))}
          </div>
        </>
      )}

      {/* 7. FLOATING SCROLL-TO-TOP BUTTON */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="fixed bottom-[122px] right-4 z-[900] w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 shadow-lg flex items-center justify-center text-[#111827] dark:text-white hover:bg-slate-50 cursor-pointer"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};
