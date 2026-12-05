import { MATCHES_DATA } from '../data/mockCricketData';
import { CricketMatch } from '../types/cricket';

export interface CricApiCurrentMatchInning {
  r?: number;
  w?: number;
  o?: number | string;
  inning?: string;
}

export interface CricApiScoreItem {
  id: string;
  dateTimeGMT?: string;
  matchType?: string;
  status?: string;
  ms?: string;
  t1?: string;
  t2?: string;
  t1s?: string;
  t2s?: string;
  t1img?: string;
  t2img?: string;
  series?: string;
  name?: string;
  teams?: string[];
  teamInfo?: Array<{ name?: string; shortname?: string; img?: string }>;
  score?: CricApiCurrentMatchInning[];
  matchStarted?: boolean;
  matchEnded?: boolean;
  tossWinner?: string;
  tossChoice?: string;
  toss?: string;
}

const TEAM_SHORT_ALIASES: Record<string, string> = {
  india: 'IND',
  bangladesh: 'BAN',
  pakistan: 'PAK',
  australia: 'AUS',
  england: 'ENG',
  'south africa': 'SA',
  'new zealand': 'NZ',
  'sri lanka': 'SL',
  afghanistan: 'AFG',
  'west indies': 'WI',
  hyderabad: 'HYD',
  mumbai: 'MUM',
  'yas lions': 'YL',
  'royal desert champions': 'RDC',
  'arabian aces': 'ARA',
  'united tigers': 'UT',
  'emirates eagles': 'EE'
};

const TEAM_FLAGS: Record<string, string> = {
  IND: '🇮🇳',
  BAN: '🇧🇩',
  PAK: '🇵🇰',
  AUS: '🇦🇺',
  ENG: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  SA: '🇿🇦',
  NZ: '🇳🇿',
  SL: '🇱🇰',
  AFG: '🇦🇫',
  WI: '🏝️'
};

function extractShortName(teamName: string): string {
  const bracketMatch = teamName.match(/\[([A-Z0-9]+)\]/);
  if (bracketMatch) return bracketMatch[1];
  const cleaned = cleanTeamName(teamName).toLowerCase();
  if (TEAM_SHORT_ALIASES[cleaned]) return TEAM_SHORT_ALIASES[cleaned];
  if (/^[A-Z0-9]{2,4}$/.test(teamName.trim())) return teamName.trim();
  return teamName.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, '') || 'TM';
}

function cleanTeamName(teamName: string): string {
  return teamName.replace(/\s*\[[A-Z0-9]+\]\s*/g, '').trim();
}

function resolveTeamFlag(shortName: string, fallbackFlag = '🏏'): string {
  return TEAM_FLAGS[shortName.toUpperCase()] || fallbackFlag;
}

export interface ParsedScore {
  score: string;
  overs: string;
  runs: number | null;
  wickets: number | null;
}

/**
 * Parses API score strings such as:
 * - "245-9 (50.0)"
 * - "245/9 (50.0 ov)"
 * - "228-5 (44.4 Overs)"
 * - "245-9"
 * - "Yet to Bat"
 */
export function parseApiScoreString(
  rawValue?: string,
  fallbackScore = 'Yet to Bat',
  fallbackOvers = '0.0'
): ParsedScore {
  const raw = (rawValue || '').trim();
  if (!raw || /^yet to bat$/i.test(raw)) {
    return {
      score: fallbackScore,
      overs: fallbackOvers,
      runs: null,
      wickets: null
    };
  }

  // Extract score runs/wickets (supports "245-9", "245/9", or "245")
  const scoreMatch = raw.match(/(\d+)\s*[-/]\s*(\d+)/);
  // Extract overs inside parentheses or followed by ov/over/overs (e.g. "(50.0)", "(44.4 ov)")
  const oversMatch =
    raw.match(/\(\s*(\d+(?:\.\d+)?)\s*(?:ov|ovr|overs?)?\s*\)/i) ||
    raw.match(/(\d+\.\d+)\s*(?:ov|ovr|overs?)/i);

  let normalizedScore = fallbackScore;
  let runs: number | null = null;
  let wickets: number | null = null;

  if (scoreMatch) {
    runs = parseInt(scoreMatch[1], 10);
    wickets = parseInt(scoreMatch[2], 10);
    normalizedScore = `${runs}/${wickets}`;
  } else {
    const runsOnly = raw.match(/^(\d+)$/);
    if (runsOnly) {
      runs = parseInt(runsOnly[1], 10);
      wickets = 0;
      normalizedScore = `${runs}/0`;
    }
  }

  const overs = oversMatch ? oversMatch[1] : fallbackOvers;

  return {
    score: normalizedScore,
    overs,
    runs,
    wickets
  };
}

function oversToBalls(oversStr: string): number {
  const [ovPart, ballPart] = (oversStr || '0.0').split('.');
  const ov = parseInt(ovPart, 10) || 0;
  const balls = parseInt(ballPart, 10) || 0;
  return ov * 6 + Math.min(5, Math.max(0, balls));
}

function maxOversForFormat(format: CricketMatch['format']): number {
  if (format === 'ODI') return 50;
  if (format === 'TEST') return 90;
  return 20;
}

function teamMatches(
  team: { name: string; shortName: string },
  apiName: string,
  apiShort: string
): boolean {
  const tName = team.name.toLowerCase();
  const tShort = team.shortName.toLowerCase();
  const aName = apiName.toLowerCase();
  const aShort = apiShort.toLowerCase();
  return (
    tShort === aShort ||
    tName === aName ||
    tName.includes(aName) ||
    aName.includes(tName)
  );
}

function computeLiveRates(
  existing: CricketMatch,
  team1Parsed: ParsedScore,
  team2Parsed: ParsedScore,
  statusText: string,
  format: CricketMatch['format']
) {
  const team2HasStarted =
    team2Parsed.score !== 'Yet to Bat' &&
    (team2Parsed.runs !== null || oversToBalls(team2Parsed.overs) > 0);

  const activeParsed = team2HasStarted ? team2Parsed : team1Parsed;
  const activeBalls = oversToBalls(activeParsed.overs);
  const crr =
    activeParsed.runs !== null && activeBalls > 0
      ? (activeParsed.runs / (activeBalls / 6)).toFixed(2)
      : existing.crr;

  let target = existing.target;
  let rrr = existing.rrr;

  if (team2HasStarted && team1Parsed.runs !== null) {
    target = team1Parsed.runs + 1;
    if (team2Parsed.runs !== null) {
      const runsNeeded = Math.max(0, target - team2Parsed.runs);
      const maxBalls = maxOversForFormat(format) * 6;
      const ballsRem = Math.max(0, maxBalls - oversToBalls(team2Parsed.overs));
      rrr = ballsRem > 0 ? (runsNeeded / (ballsRem / 6)).toFixed(2) : '0.00';
    }
  } else {
    // Also parse "Need 18 runs in 32 balls" directly from status text if present
    const needMatch = statusText.match(/need\s+(\d+)\s+runs?\s+in\s+(\d+)\s+balls?/i);
    if (needMatch) {
      const needRuns = parseInt(needMatch[1], 10);
      const remBalls = parseInt(needMatch[2], 10);
      if (team2Parsed.runs !== null) {
        target = team2Parsed.runs + needRuns;
      }
      if (remBalls > 0) {
        rrr = (needRuns / (remBalls / 6)).toFixed(2);
      }
    }
  }

  return { crr, rrr, target };
}

function computeWinProbability(
  existing: CricketMatch,
  team1Parsed: ParsedScore,
  team2Parsed: ParsedScore,
  crr: string,
  rrr: string | undefined,
  target: number | undefined,
  format: CricketMatch['format'],
  explicitWinProb?: { team1?: number; team2?: number }
): { team1: number; team2: number } {
  if (
    explicitWinProb &&
    typeof explicitWinProb.team1 === 'number' &&
    typeof explicitWinProb.team2 === 'number'
  ) {
    const t1 = Math.max(1, Math.min(99, Math.round(explicitWinProb.team1)));
    return { team1: t1, team2: 100 - t1 };
  }

  const team2Batting =
    team2Parsed.score !== 'Yet to Bat' &&
    (team2Parsed.runs !== null || oversToBalls(team2Parsed.overs) > 0);

  if (!team2Batting || !target || team2Parsed.runs === null) {
    return existing.winProbability;
  }

  const runsNeeded = Math.max(0, target - team2Parsed.runs);
  if (runsNeeded === 0) return { team1: 1, team2: 99 };

  const wicketsLost = team2Parsed.wickets ?? 0;
  if (wicketsLost >= 10) return { team1: 99, team2: 1 };

  const maxBalls = maxOversForFormat(format) * 6;
  const ballsRem = Math.max(1, maxBalls - oversToBalls(team2Parsed.overs));
  const reqRate = parseFloat(rrr || '') || runsNeeded / (ballsRem / 6);
  const curRate = parseFloat(crr) || 6.0;
  const wicketsInHand = 10 - wicketsLost;

  // Favor chasing side cleanly as required rate drops below current rate & wickets remain
  const rateAdvantage = (curRate - reqRate) * 9;
  const wicketBonus = (wicketsInHand - 5) * 4;
  const rawTeam2Prob = Math.round(52 + rateAdvantage + wicketBonus);
  const team2Prob = Math.max(4, Math.min(96, rawTeam2Prob));
  return { team1: 100 - team2Prob, team2: team2Prob };
}

function normalizeAnyLivePayloadToItems(payload: unknown): CricApiScoreItem[] {
  if (!payload || typeof payload !== 'object') return [];
  const p = payload as Record<string, unknown>;

  // 1. Standard CricAPI { status: "success", data: [...] }
  if (p.status === 'success' && Array.isArray(p.data) && p.data.length > 0) {
    return p.data as CricApiScoreItem[];
  }

  // 2. EntitySports { status: "ok", response: { items: [...] } }
  const resp = p.response as Record<string, unknown> | undefined;
  if (resp && Array.isArray(resp.items) && resp.items.length > 0) {
    return (resp.items as Array<Record<string, unknown>>).map((it, idx) => {
      const teama = (it.teama as Record<string, unknown>) || {};
      const teamb = (it.teamb as Record<string, unknown>) || {};
      const comp = (it.competition as Record<string, unknown>) || {};
      const statusNum = Number(it.status);
      const ms = statusNum === 3 ? 'live' : statusNum === 2 ? 'result' : 'fixture';
      const t1Score = teama.scores_full || teama.scores || '';
      const t2Score = teamb.scores_full || teamb.scores || '';
      const tossObj = it.toss as Record<string, unknown> | undefined;
      const esTossText =
        typeof tossObj?.text === 'string' && tossObj.text.trim()
          ? tossObj.text.trim()
          : tossObj?.winner
            ? `${String(tossObj.winner)} won the toss and elected to ${String(tossObj.decision || 'bat')}`
            : undefined;
      return {
        id: String(it.match_id || `entity-${idx}`),
        ms,
        matchType: String(it.format_str || 'T20I'),
        status: String(it.status_note || it.result || ''),
        t1: `${teama.name || 'Team A'} [${teama.short_name || 'TMA'}]`,
        t2: `${teamb.name || 'Team B'} [${teamb.short_name || 'TMB'}]`,
        t1s: String(t1Score || ''),
        t2s: String(t2Score || ''),
        series: String(comp.title || it.title || 'International Cricket'),
        dateTimeGMT: typeof it.date_start === 'string' ? it.date_start : undefined,
        toss: esTossText
      };
    });
  }

  return [];
}

export function mapCricApiPayloadToMatches(
  payload: { status?: string; data?: CricApiScoreItem[]; response?: unknown } | null | undefined,
  currentMatches: CricketMatch[]
): { matches: CricketMatch[]; source: 'api' | 'fallback' } {
  const normalizedItems = normalizeAnyLivePayloadToItems(payload);
  if (normalizedItems.length === 0) {
    return {
      matches: currentMatches.length > 0 ? currentMatches : MATCHES_DATA,
      source: 'fallback'
    };
  }

  const apiItems: CricApiScoreItem[] = normalizedItems.slice(0, 10);
  const baseTemplate = MATCHES_DATA[0];

  const mappedApiMatches: CricketMatch[] = apiItems.map((item, idx) => {
    const fallbackT1 = item.teams?.[0] || 'Team A';
    const fallbackT2 = item.teams?.[1] || 'Team B';
    const t1Name = cleanTeamName(item.t1 || fallbackT1);
    const t2Name = cleanTeamName(item.t2 || fallbackT2);
    const t1Short =
      item.teamInfo?.[0]?.shortname || extractShortName(item.t1 || t1Name);
    const t2Short =
      item.teamInfo?.[1]?.shortname || extractShortName(item.t2 || t2Name);

    const findInningScore = (teamName: string, shortCode: string, defaultIdx: number) => {
      if (!Array.isArray(item.score) || item.score.length === 0) return undefined;
      const matched =
        item.score.find((inn) => {
          const label = (inn.inning || '').toLowerCase();
          return (
            label.includes(teamName.toLowerCase()) ||
            label.includes(shortCode.toLowerCase())
          );
        }) || item.score[defaultIdx];
      if (!matched || matched.r === undefined) return undefined;
      const wkt = matched.w ?? 0;
      const ov = matched.o !== undefined ? ` (${matched.o})` : '';
      return `${matched.r}/${wkt}${ov}`;
    };

    const resolvedT1Score = item.t1s || findInningScore(t1Name, t1Short, 0);
    const resolvedT2Score = item.t2s || findInningScore(t2Name, t2Short, 1);

    const isLive =
      item.ms === 'live' ||
      (item.matchStarted === true && item.matchEnded === false);
    const isUpcoming =
      item.ms === 'fixture' || item.matchStarted === false;
    const apiStatus: CricketMatch['status'] = isLive
      ? 'live'
      : isUpcoming
        ? 'upcoming'
        : item.ms === 'result' || item.matchEnded === true
          ? 'completed'
          : 'live';

    const existingMatch = currentMatches.find(
      (m) =>
        m.id === item.id ||
        (teamMatches(m.team1, t1Name, t1Short) && teamMatches(m.team2, t2Name, t2Short)) ||
        (teamMatches(m.team1, t2Name, t2Short) && teamMatches(m.team2, t1Name, t1Short))
    );

    if (existingMatch) {
      const isSwapped =
        teamMatches(existingMatch.team1, t2Name, t2Short) &&
        teamMatches(existingMatch.team2, t1Name, t1Short);

      const rawTeam1Score = isSwapped ? resolvedT2Score : resolvedT1Score;
      const rawTeam2Score = isSwapped ? resolvedT1Score : resolvedT2Score;

      const parsed1 = parseApiScoreString(
        rawTeam1Score,
        existingMatch.team1.score,
        existingMatch.team1.overs
      );
      const parsed2 = parseApiScoreString(
        rawTeam2Score,
        existingMatch.team2.score,
        existingMatch.team2.overs
      );

      const nextStatusText = item.status?.trim() || existingMatch.statusText;
      const { crr, rrr, target } = computeLiveRates(
        existingMatch,
        parsed1,
        parsed2,
        nextStatusText,
        existingMatch.format
      );
      const winProbability = computeWinProbability(
        existingMatch,
        parsed1,
        parsed2,
        crr,
        rrr,
        target,
        existingMatch.format
      );

      const statusSuggestsToss =
        item.status && /won\s+the\s+toss|opt(?:ed)?\s+to|elected\s+to/i.test(item.status)
          ? item.status.trim()
          : '';
      const resolvedExistingToss =
        item.toss?.trim() ||
        (item.tossWinner
          ? `${item.tossWinner} won the toss and opted to ${item.tossChoice || 'bat'}`
          : '') ||
        statusSuggestsToss ||
        existingMatch.toss;

      return {
        ...existingMatch,
        status: (item.ms || item.matchStarted !== undefined) ? apiStatus : existingMatch.status,
        statusText: nextStatusText,
        toss: resolvedExistingToss,
        statusColor:
          apiStatus === 'completed'
            ? 'text-[#059669]'
            : apiStatus === 'live'
              ? 'text-[#d32f2f]'
              : 'text-[#009270]',
        crr,
        rrr,
        target,
        winProbability,
        team1: {
          ...existingMatch.team1,
          score: parsed1.score,
          overs: parsed1.overs,
          wickets: parsed1.wickets ?? existingMatch.team1.wickets
        },
        team2: {
          ...existingMatch.team2,
          score: parsed2.score,
          overs: parsed2.overs,
          wickets: parsed2.wickets ?? existingMatch.team2.wickets
        }
      };
    }

    const rawFmt = (item.matchType || 'T20I').toUpperCase();
    const format: CricketMatch['format'] =
      rawFmt === 'ODI' || rawFmt === 'TEST' || rawFmt === 'T20' || rawFmt === 'T20I'
        ? rawFmt
        : 'T20I';

    const parsed1 = parseApiScoreString(resolvedT1Score, 'Yet to Bat', '0.0');
    const parsed2 = parseApiScoreString(resolvedT2Score, 'Yet to Bat', '0.0');
    const nextStatusText = item.status?.trim() || (isLive ? 'Match in progress' : 'Scheduled');
    const statusSuggestsToss =
      item.status && /won\s+the\s+toss|opt(?:ed)?\s+to|elected\s+to/i.test(item.status)
        ? item.status.trim()
        : '';
    const resolvedNewToss =
      item.toss?.trim() ||
      (item.tossWinner
        ? `${item.tossWinner} won the toss and opted to ${item.tossChoice || 'bat'}`
        : '') ||
      statusSuggestsToss ||
      (isUpcoming ? 'Toss scheduled shortly' : baseTemplate.toss);
    const { crr, rrr, target } = computeLiveRates(
      baseTemplate,
      parsed1,
      parsed2,
      nextStatusText,
      format
    );
    const winProbability = computeWinProbability(
      baseTemplate,
      parsed1,
      parsed2,
      crr,
      rrr,
      target,
      format
    );

    return {
      ...baseTemplate,
      id: item.id || `cricapi-${idx}`,
      title: `${t1Name} vs ${t2Name}`,
      series: item.series || 'International Cricket',
      format,
      status: apiStatus,
      matchNum: (item.matchType || 'MATCH').toUpperCase(),
      venue: item.series || 'International Stadium',
      startTime: item.dateTimeGMT
        ? new Date(item.dateTimeGMT).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : 'Live',
      statusText: nextStatusText,
      toss: resolvedNewToss,
      statusColor: isLive ? 'text-[#dc2626]' : 'text-[#009270]',
      crr,
      rrr,
      target,
      winProbability,
      team1: {
        name: t1Name,
        shortName: t1Short,
        flag: resolveTeamFlag(t1Short),
        score: parsed1.score,
        overs: parsed1.overs,
        wickets: parsed1.wickets ?? undefined
      },
      team2: {
        name: t2Name,
        shortName: t2Short,
        flag: resolveTeamFlag(t2Short),
        score: parsed2.score,
        overs: parsed2.overs,
        wickets: parsed2.wickets ?? undefined
      }
    };
  });

  const combinedMatches = [
    ...mappedApiMatches,
    ...MATCHES_DATA.filter((mock) => !mappedApiMatches.some((apiM) => apiM.id === mock.id)).slice(0, 3)
  ];

  return {
    matches: combinedMatches,
    source: 'api'
  };
}

export async function fetchMatchDetailsFromApi(
  matchId: string,
  existingMatch: CricketMatch
): Promise<CricketMatch | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(`/api/cricket/match/${encodeURIComponent(matchId)}`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!response.ok) return null;

    const bundle = await response.json();

    // Handle EntitySports /matches/:id/live
    if (bundle?.provider === 'entitysports' && bundle?.entityLive?.response) {
      const live = bundle.entityLive.response;
      const batsmen = Array.isArray(live.batsmen)
        ? live.batsmen.map((b: Record<string, unknown>, i: number) => ({
            name: String(b.name || 'Batter'),
            runs: Number(b.runs || 0),
            balls: Number(b.balls_faced || 0),
            fours: Number(b.fours || 0),
            sixes: Number(b.sixes || 0),
            strikeRate: Number(b.strike_rate || 0),
            isStriker: i === 0
          }))
        : existingMatch.activeBatsmen;

      const bowlers = Array.isArray(live.bowlers)
        ? live.bowlers.map((bw: Record<string, unknown>, i: number) => ({
            name: String(bw.name || 'Bowler'),
            overs: String(bw.overs || '0.0'),
            maidens: Number(bw.maidens || 0),
            runs: Number(bw.runs_conceded || 0),
            wickets: Number(bw.wickets || 0),
            economy: Number(bw.econ || 0),
            isBowlingNow: i === 0
          }))
        : existingMatch.activeBowlers;

      const commentaries = Array.isArray(live.commentaries)
        ? live.commentaries.slice(0, 20).map((c: Record<string, unknown>, idx: number) => {
            const runs = Number(c.run || 0);
            const isWkt = Boolean(c.wicket_batsman_id);
            const tag = isWkt
              ? 'WICKET'
              : runs === 6
                ? 'SIX'
                : runs === 4
                  ? 'FOUR'
                  : runs === 0
                    ? 'DOT'
                    : 'SINGLE';
            return {
              id: `es-${c.event_id || idx}`,
              over: `${c.over ?? 0}.${c.ball ?? 0}`,
              ballNumber: Number(c.ball || 0),
              runs,
              bowler: String(c.bowler_name || bowlers[0]?.name || 'Bowler'),
              batsman: String(c.batsman_name || batsmen[0]?.name || 'Batter'),
              text: String(c.commentary || ''),
              tag: tag as CricketMatch['commentary'][number]['tag'],
              timestamp: 'Live'
            };
          })
        : existingMatch.commentary;

      const recentBalls = commentaries
        .slice(0, 6)
        .reverse()
        .map((c: CricketMatch['commentary'][number]) => ({
        run: c.tag === 'WICKET' ? 'W' : String(c.runs),
        type: (c.tag === 'WICKET'
          ? 'wicket'
          : c.tag === 'SIX'
            ? 'six'
            : c.tag === 'FOUR'
              ? 'four'
              : 'normal') as CricketMatch['recentBalls'][number]['type']
      }));

      const t1Prob = Number(live.win_probability?.teama);
      const winProbability =
        Number.isFinite(t1Prob) && t1Prob > 0
          ? { team1: Math.round(t1Prob), team2: 100 - Math.round(t1Prob) }
          : existingMatch.winProbability;

      const esTossObj = live.toss as Record<string, unknown> | undefined;
      const esTossText =
        typeof esTossObj?.text === 'string' && esTossObj.text.trim()
          ? esTossObj.text.trim()
          : esTossObj?.winner
            ? `${String(esTossObj.winner)} won the toss and elected to ${String(esTossObj.decision || 'bat')}`
            : existingMatch.toss;

      return {
        ...existingMatch,
        toss: esTossText,
        statusText: String(live.status_note || existingMatch.statusText),
        activeBatsmen: batsmen.length > 0 ? batsmen : existingMatch.activeBatsmen,
        activeBowlers: bowlers.length > 0 ? bowlers : existingMatch.activeBowlers,
        commentary: commentaries.length > 0 ? commentaries : existingMatch.commentary,
        recentBalls: recentBalls.length > 0 ? recentBalls : existingMatch.recentBalls,
        winProbability
      };
    }

    // Handle CricAPI match_info + match_bbb + match_scorecard
    const bbbData = bundle?.bbb?.status === 'success' ? bundle.bbb.data : null;
    const scorecardData = bundle?.scorecard?.status === 'success' ? bundle.scorecard.data : null;
    const infoData = bundle?.info?.status === 'success' ? bundle.info.data : null;

    if (!bbbData && !scorecardData && !infoData) return null;

    let nextCommentary = existingMatch.commentary;
    let nextRecentBalls = existingMatch.recentBalls;

    if (Array.isArray(bbbData?.bbb) && bbbData.bbb.length > 0) {
      const mappedBbb = bbbData.bbb
        .slice(-20)
        .reverse()
        .map((b: Record<string, unknown>, idx: number) => {
          const runs = Number(b.runs || 0);
          const isWkt = Boolean(b.wicket || /out|wicket/i.test(String(b.penalty || '')));
          const tag = isWkt
            ? 'WICKET'
            : runs === 6
              ? 'SIX'
              : runs === 4
                ? 'FOUR'
                : runs === 0
                  ? 'DOT'
                  : 'SINGLE';
          return {
            id: `bbb-${b.over}-${b.ball}-${idx}`,
            over: `${b.over ?? 0}.${b.ball ?? 0}`,
            ballNumber: Number(b.ball || 0),
            runs,
            bowler: String((b.bowler as Record<string, unknown>)?.name || 'Bowler'),
            batsman: String((b.batsman as Record<string, unknown>)?.name || 'Batter'),
            text: String(b.commentary || `${runs} run(s)`),
            tag: tag as CricketMatch['commentary'][number]['tag'],
            timestamp: 'Live'
          };
        });
      nextCommentary = mappedBbb;
      nextRecentBalls = mappedBbb
        .slice(0, 6)
        .reverse()
        .map((c: CricketMatch['commentary'][number]) => ({
        run: c.tag === 'WICKET' ? 'W' : String(c.runs),
        type: (c.tag === 'WICKET'
          ? 'wicket'
          : c.tag === 'SIX'
            ? 'six'
            : c.tag === 'FOUR'
              ? 'four'
              : 'normal') as CricketMatch['recentBalls'][number]['type']
      }));
    }

    let nextBatsmen = existingMatch.activeBatsmen;
    let nextBowlers = existingMatch.activeBowlers;
    if (Array.isArray(scorecardData?.scorecard) && scorecardData.scorecard.length > 0) {
      const latestInn = scorecardData.scorecard[scorecardData.scorecard.length - 1];
      if (Array.isArray(latestInn?.batting)) {
        const notOutBatters = latestInn.batting
          .filter((bat: Record<string, unknown>) => !bat['dismissal-text'] || /not out/i.test(String(bat['dismissal-text'])))
          .slice(0, 2)
          .map((bat: Record<string, unknown>, i: number) => ({
            name: String((bat.batsman as Record<string, unknown>)?.name || 'Batter'),
            runs: Number(bat.r || 0),
            balls: Number(bat.b || 0),
            fours: Number(bat['4s'] || 0),
            sixes: Number(bat['6s'] || 0),
            strikeRate: Number(bat.sr || 0),
            isStriker: i === 0
          }));
        if (notOutBatters.length > 0) nextBatsmen = notOutBatters;
      }
      if (Array.isArray(latestInn?.bowling)) {
        const currentBowlers = latestInn.bowling
          .slice(-2)
          .reverse()
          .map((bw: Record<string, unknown>, i: number) => ({
            name: String((bw.bowler as Record<string, unknown>)?.name || 'Bowler'),
            overs: String(bw.o || '0.0'),
            maidens: Number(bw.m || 0),
            runs: Number(bw.r || 0),
            wickets: Number(bw.w || 0),
            economy: Number(bw.eco || 0),
            isBowlingNow: i === 0
          }));
        if (currentBowlers.length > 0) nextBowlers = currentBowlers;
      }
    }

    return {
      ...existingMatch,
      toss: infoData?.tossWinner
        ? `${infoData.tossWinner} opt to ${infoData.tossChoice || 'bat'}`
        : existingMatch.toss,
      statusText: infoData?.status || existingMatch.statusText,
      activeBatsmen: nextBatsmen,
      activeBowlers: nextBowlers,
      commentary: nextCommentary,
      recentBalls: nextRecentBalls
    };
  } catch {
    return null;
  }
}

export async function fetchLiveScoreFromCricApi(currentMatches: CricketMatch[]): Promise<{
  matches: CricketMatch[];
  source: 'api' | 'fallback';
  lastUpdated: string;
}> {
  const nowLabel = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    // Always call server-side proxy so API key stays private on server.ts
    const response = await fetch('/api/cricket/live', { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();
    const mapped = mapCricApiPayloadToMatches(payload, currentMatches);

    return {
      matches: mapped.matches,
      source: mapped.source,
      lastUpdated: nowLabel
    };
  } catch {
    return {
      matches: currentMatches.length > 0 ? currentMatches : MATCHES_DATA,
      source: 'fallback',
      lastUpdated: nowLabel
    };
  }
}
