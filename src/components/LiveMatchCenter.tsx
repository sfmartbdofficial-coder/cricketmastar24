import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Bell,
  MoreVertical,
  Volume2,
  VolumeX,
  TrendingUp,
  Table2,
  Tv,
  ChevronRight,
  Zap,
  Share2,
  Crown,
  Sparkles,
  BarChart2,
  Mic,
  User
} from 'lucide-react';
import { CricketMatch } from '../types/cricket';
import { ScorecardTab } from './ScorecardTab';
import { FantasyMasterTab } from './FantasyMasterTab';
import { PointsTableTab } from './PointsTableTab';
import { LiveBroadcastPlayer } from './LiveBroadcastPlayer';
import { MatchGraphsView } from './MatchGraphsView';
import { MatchInfoTab } from './MatchInfoTab';
import { MatchCommentaryTab } from './MatchCommentaryTab';
import { pickLang, t } from '../data/i18n';
import { getBcp47ForLangCode } from '../data/languages';
import { cricketAudio } from '../utils/audio';
import { ADMOB_UNIT_IDS } from '../services/adMobManager';
import { formatUserGreetingName, UserProfile } from '../services/userProfile';
import { formatTossLabel } from '../utils/tossFormat';

interface LiveMatchCenterProps {
  match: CricketMatch;
  lang: 'en' | 'bn';
  langCode?: string;
  isPremium?: boolean;
  onSimulateBall: (matchId: string) => void;
  isAutoSimulating: boolean;
  onToggleAutoSimulation: () => void;
  onResetSimulation?: (matchId: string) => void;
  onBackToMatches: () => void;
  onOpenSchedule?: () => void;
  onOpenSeries?: (seriesName: string, tab?: 'matches' | 'table' | 'stats' | 'squads' | 'news') => void;
  onRequestPushPermission?: () => void;
  onOpenPremiumModal?: () => void;
  onSelectPlayer?: (playerName: string) => void;
  onActiveTabChange?: (tab: string) => void;
  onNavigateWithAd?: (label: string, action: () => void) => void;
  requestedSubTab?: {
    tab: 'broadcast' | 'commentary' | 'scorecard' | 'fantasy' | 'live' | 'signals' | 'poll';
    ts: number;
  } | null;
  allMatches?: CricketMatch[];
  onSelectMatch?: (matchId: string) => void;
  onOpenAskAi?: (promptText?: string) => void;
  userProfile?: UserProfile | null;
  onOpenProfile?: () => void;
}

type DetailTab =
  | 'info'
  | 'signals'
  | 'live'
  | 'scorecard'
  | 'commentary'
  | 'poll'
  | 'squads'
  | 'graphs'
  | 'broadcast'
  | 'fantasy'
  | 'points';

const formatScoreDash = (score: string) => {
  if (!score || score === 'Yet to Bat') return score;
  return score.replace('/', '-');
};

function buildPlainLanguageSummary(match: CricketMatch, activeCode: string): string {
  const fav =
    match.winProbability.team1 >= match.winProbability.team2
      ? { team: match.team1.shortName, pct: match.winProbability.team1 }
      : { team: match.team2.shortName, pct: match.winProbability.team2 };

  if (match.status === 'upcoming') {
    return pickLang(activeCode, {
      en: `Simple summary: Match starts at ${match.startTime}. Both teams are ready.`,
      hi: `आसान भाषा में: मैच ${match.startTime} बजे शुरू होगा। दोनों टीमें तैयार हैं।`,
      bn: `সহজ কথায়: খেলা শুরু হবে ${match.startTime}। দুই দলই প্রস্তুতি নিচ্ছে।`,
      ur: `آسان الفاظ میں: میچ ${match.startTime} پر شروع ہوگا۔ دونوں ٹیمیں تیار ہیں۔`,
      ar: `ببساطة: تبدأ المباراة في ${match.startTime}. كلا الفريقين مستعد.`
    });
  }

  if (match.status === 'completed') {
    return pickLang(activeCode, {
      en: `Simple summary: Match finished — ${match.statusText}`,
      hi: `आसान भाषा में: मैच समाप्त — ${match.statusText}`,
      bn: `সহজ কথায়: খেলা শেষ হয়েছে — ${match.statusText}`,
      ur: `آسان الفاظ میں: میچ ختم ہوا — ${match.statusText}`,
      ar: `ببساطة: انتهت المباراة — ${match.statusText}`
    });
  }

  if (match.format === 'TEST') {
    return pickLang(activeCode, {
      en: `Simple summary: ${match.team1.shortName} holds a strong lead. ${fav.team} ahead (${fav.pct}%).`,
      hi: `आसान भाषा में: ${match.team1.shortName} मजबूत बढ़त में है। ${fav.team} आगे (${fav.pct}%)।`,
      bn: `সহজ কথায়: ${match.team1.shortName} বড় লিডে এগিয়ে আছে। জেতার পথে ${fav.team} (${fav.pct}%)।`,
      ur: `آسان الفاظ میں: ${match.team1.shortName} مضبوط برتری میں ہے۔ ${fav.team} آگے (${fav.pct}%)۔`,
      ar: `ببساطة: ${match.team1.shortName} يتقدم بفارق قوي. ${fav.team} في المقدمة (${fav.pct}%).`
    });
  }

  if (match.target && match.team2.score !== 'Yet to Bat') {
    const currentRuns = parseInt(match.team2.score.split('/')[0] || '0', 10) || 0;
    const needed = Math.max(0, match.target - currentRuns);
    const wkts = match.team2.wickets ?? 0;
    const wicketsLeft = Math.max(0, 10 - wkts);
    return pickLang(activeCode, {
      en: `Simple summary: ${match.team2.shortName} needs ${needed} more runs (${wicketsLeft} wkts left) • ${fav.team} (${fav.pct}%)`,
      hi: `आसान भाषा में: ${match.team2.shortName} को जीत के लिए ${needed} रन चाहिए (${wicketsLeft} विकेट शेष) • ${fav.team} (${fav.pct}%)`,
      bn: `সহজ কথায়: ${match.team2.shortName}-এর জিততে দরকার ${needed} রান (হাতে ${wicketsLeft} উইকেট) • এগিয়ে ${fav.team} (${fav.pct}%)`,
      ur: `آسان الفاظ میں: ${match.team2.shortName} کو جیت کے لیے ${needed} رنز درکار (${wicketsLeft} وکٹیں باقی) • ${fav.team} (${fav.pct}%)`,
      ar: `ببساطة: يحتاج ${match.team2.shortName} إلى ${needed} نقطة (${wicketsLeft} ويكيت متبقية) • ${fav.team} (${fav.pct}%)`
    });
  }

  return pickLang(activeCode, {
    en: `Simple summary: ${match.statusText} • ${fav.team} leads (${fav.pct}%)`,
    hi: `आसान भाषा में: ${match.statusText} • ${fav.team} आगे (${fav.pct}%)`,
    bn: `সহজ কথায়: ${match.statusText} • এখন এগিয়ে ${fav.team} (${fav.pct}%)`,
    ur: `آسان الفاظ میں: ${match.statusText} • ${fav.team} آگے (${fav.pct}%)`,
    ar: `ببساطة: ${match.statusText} • ${fav.team} يتقدم (${fav.pct}%)`
  });
}

export const LiveMatchCenter: React.FC<LiveMatchCenterProps> = ({
  match,
  lang,
  langCode,
  isPremium = false,
  onSimulateBall,
  isAutoSimulating,
  onToggleAutoSimulation,
  onBackToMatches,
  onOpenSeries,
  onRequestPushPermission,
  onOpenPremiumModal,
  onSelectPlayer,
  onActiveTabChange,
  onNavigateWithAd,
  requestedSubTab,
  allMatches = [],
  onSelectMatch,
  onOpenAskAi,
  userProfile,
  onOpenProfile
}) => {
  const activeCode = langCode || lang || 'en';
  const greetingName = formatUserGreetingName(userProfile?.userName);

  const [activeTab, setActiveTab] = useState<DetailTab>('live');
  const [isVoiceSpeaking, setIsVoiceSpeaking] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [isMatchSwitcherOpen, setIsMatchSwitcherOpen] = useState<boolean>(false);
  const [pollChoice, setPollChoice] = useState<'team1' | 'draw' | 'team2' | null>(null);
  const [pollStats, setPollStats] = useState<{
    team1Pct: number;
    drawPct: number;
    team2Pct: number;
    totalVotes: number;
  }>({
    team1Pct: match.winProbability.team1,
    drawPct:
      match.format === 'TEST'
        ? Math.max(0, 100 - match.winProbability.team1 - match.winProbability.team2)
        : 0,
    team2Pct: match.winProbability.team2,
    totalVotes: 1428
  });
  const [shareCopied, setShareCopied] = useState<boolean>(false);
  const [ballFlash, setBallFlash] = useState<{ run: string; type: string } | null>(null);
  const ballTimerRef = useRef<number | null>(null);
  const overStripRef = useRef<HTMLDivElement | null>(null);
  const lastScoreSignatureRef = useRef<string>(
    `${match.id}:${match.team1.score}:${match.team1.overs}:${match.team2.score}:${match.team2.overs}`
  );

  const triggerBallFlash = (run: string, type: string) => {
    setBallFlash({ run, type });
    if (ballTimerRef.current) {
      window.clearTimeout(ballTimerRef.current);
    }
    ballTimerRef.current = window.setTimeout(() => {
      setBallFlash(null);
    }, 3500);
  };

  useEffect(() => {
    const nextSig = `${match.id}:${match.team1.score}:${match.team1.overs}:${match.team2.score}:${match.team2.overs}`;
    if (nextSig !== lastScoreSignatureRef.current) {
      const sameMatch = lastScoreSignatureRef.current.startsWith(`${match.id}:`);
      lastScoreSignatureRef.current = nextSig;
      if (sameMatch && match.recentBalls.length > 0) {
        const latest = match.recentBalls[match.recentBalls.length - 1];
        if (latest) triggerBallFlash(latest.run, latest.type);
      }
    }
  }, [match.id, match.team1.score, match.team1.overs, match.team2.score, match.team2.overs, match.recentBalls]);

  useEffect(() => {
    return () => {
      if (ballTimerRef.current) window.clearTimeout(ballTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (requestedSubTab) {
      if (requestedSubTab.tab === 'broadcast') setActiveTab('broadcast');
      else if (requestedSubTab.tab === 'fantasy') setActiveTab('fantasy');
      else if (requestedSubTab.tab === 'scorecard') setActiveTab('scorecard');
      else if (requestedSubTab.tab === 'commentary') setActiveTab('commentary');
      else if (requestedSubTab.tab === 'signals') setActiveTab('signals');
      else if (requestedSubTab.tab === 'poll') setActiveTab('poll');
      else setActiveTab('live');
    }
  }, [requestedSubTab]);

  useEffect(() => {
    onActiveTabChange?.(activeTab);
  }, [activeTab, onActiveTabChange]);

  useEffect(() => {
    const drawBase =
      match.format === 'TEST'
        ? Math.max(0, 100 - match.winProbability.team1 - match.winProbability.team2)
        : 0;
    setPollChoice(null);
    setPollStats({
      team1Pct: match.winProbability.team1,
      drawPct: drawBase,
      team2Pct: match.winProbability.team2,
      totalVotes: 1428
    });

    fetch(`/api/polls/${encodeURIComponent(match.id)}`)
      .then((r) => r.json())
      .then((data) => {
        if (typeof data?.team1Pct === 'number' && match.format !== 'TEST') {
          setPollStats({
            team1Pct: data.team1Pct,
            drawPct: 0,
            team2Pct: data.team2Pct,
            totalVotes: (data.team1Votes || 0) + (data.team2Votes || 0)
          });
        }
      })
      .catch(() => {
        // fallback to match probability seed
      });
  }, [match.id, match.format, match.winProbability.team1, match.winProbability.team2]);

  const handleVotePoll = async (choice: 'team1' | 'draw' | 'team2') => {
    setPollChoice(choice);
    setPollStats((prev) => {
      const nextVotes = prev.totalVotes + 1;
      if (match.format === 'TEST') {
        if (choice === 'team1') {
          const t1 = Math.min(92, prev.team1Pct + 1);
          const d = Math.max(2, prev.drawPct - (t1 > prev.team1Pct ? 1 : 0));
          return {
            team1Pct: t1,
            drawPct: d,
            team2Pct: Math.max(1, 100 - t1 - d),
            totalVotes: nextVotes
          };
        }
        if (choice === 'draw') {
          const d = Math.min(40, prev.drawPct + 2);
          const t1 = Math.max(10, prev.team1Pct - 1);
          return {
            team1Pct: t1,
            drawPct: d,
            team2Pct: Math.max(1, 100 - t1 - d),
            totalVotes: nextVotes
          };
        }
        const t2 = Math.min(80, prev.team2Pct + 2);
        const t1 = Math.max(10, prev.team1Pct - 1);
        return {
          team1Pct: t1,
          drawPct: Math.max(1, 100 - t1 - t2),
          team2Pct: t2,
          totalVotes: nextVotes
        };
      }

      if (choice === 'team1') {
        const next1 = Math.min(95, prev.team1Pct + 2);
        return { team1Pct: next1, drawPct: 0, team2Pct: 100 - next1, totalVotes: nextVotes };
      }
      const next2 = Math.min(95, prev.team2Pct + 2);
      return { team1Pct: 100 - next2, drawPct: 0, team2Pct: next2, totalVotes: nextVotes };
    });

    if (choice !== 'draw') {
      try {
        await fetch(`/api/polls/${encodeURIComponent(match.id)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ choice })
        });
      } catch {
        // optimistic update preserved
      }
    }
  };

  // Secondary views are accessible via INF., LIVE, and the More menu so the Live screen sits right under the top bar

  const isBattingTeam2 =
    Boolean(match.team2.score) &&
    match.team2.score !== 'Yet to Bat' &&
    match.team2.overs !== '0.0' &&
    match.format !== 'TEST';
  const activeBattingTeam =
    match.format === 'TEST'
      ? match.team1
      : isBattingTeam2
        ? match.team2
        : match.team1;
  const otherTeam = activeBattingTeam === match.team1 ? match.team2 : match.team1;

  // Compute remaining batters ("Baki Batmen") from active batting team's Playing XI
  const remainingBatters = useMemo(() => {
    const isTeam2 = activeBattingTeam === match.team2;
    const xi = isTeam2 ? match.playingXI.team2 : match.playingXI.team1;
    const inningsBatting =
      (isTeam2
        ? match.scorecard?.team2Innings?.batting
        : match.scorecard?.team1Innings?.batting) || [];

    const alreadyBattedNames = new Set<string>([
      ...match.activeBatsmen.map((b) => b.name.replace(/\s*\([^)]*\)/g, '').toLowerCase()),
      ...inningsBatting.map((b) => b.name.replace(/\s*\([^)]*\)/g, '').toLowerCase())
    ]);

    const notYetBatted = xi.filter(
      (p) => !alreadyBattedNames.has(p.name.replace(/\s*\([^)]*\)/g, '').toLowerCase())
    );

    if (notYetBatted.length > 0) {
      return notYetBatted.slice(0, 6);
    }
    return xi.slice(Math.max(0, xi.length - 6)).slice(0, 6);
  }, [activeBattingTeam, match]);

  const ballsToRender =
    match.status !== 'upcoming' && match.recentBalls.length > 0
      ? match.recentBalls.slice(0, 6)
      : [];

  const overHistory = useMemo(() => {
    if (match.status === 'upcoming') {
      return [];
    }

    type BallItem = { run: string; type: 'normal' | 'four' | 'six' | 'wicket' | 'extra' };

    const [oStr, bStr] = (activeBattingTeam.overs || '0.0').split('.');
    const wholeOvers = Math.max(0, parseInt(oStr || '0', 10) || 0);
    const remBalls = Math.min(6, Math.max(0, parseInt(bStr || '0', 10) || 0));

    if (wholeOvers === 0 && remBalls === 0) {
      return [];
    }

    const totalOvers = remBalls > 0 ? wholeOvers + 1 : wholeOvers;
    const wicketCount = Math.max(0, activeBattingTeam.wickets ?? 0);
    const crrNum = parseFloat(match.crr) || 7.2;

    const toBallItem = (token: string): BallItem => {
      if (token === 'W') return { run: 'W', type: 'wicket' };
      if (token === '4') return { run: '4', type: 'four' };
      if (token === '6') return { run: '6', type: 'six' };
      return { run: token, type: 'normal' };
    };

    const ballRunsVal = (b: BallItem): number => {
      if (b.run === 'W') return 0;
      const n = parseInt(b.run, 10);
      return Number.isNaN(n) ? 1 : n;
    };

    const lowPools = [
      ['0', '1', '0', '2', '0', '1'],
      ['1', '0', '0', '2', '1', '0'],
      ['0', '0', '4', '0', '1', '0'],
      ['1', '2', '0', '1', '0', '2']
    ];
    const midPools = [
      ['1', '4', '0', '1', '2', '0'],
      ['4', '2', '3', '0', '1', '0'],
      ['1', '1', '4', '0', '2', '1'],
      ['2', '0', '6', '0', '1', '1'],
      ['0', '1', '2', '4', '0', '1']
    ];
    const highPools = [
      ['0', '1', '2', '4', '0', '6'],
      ['4', '1', '6', '0', '1', '2'],
      ['6', '0', '4', '1', '1', '4'],
      ['2', '4', '1', '6', '0', '1']
    ];

    let seed = 0;
    for (let i = 0; i < match.id.length; i++) {
      seed = (seed * 31 + match.id.charCodeAt(i)) % 997;
    }

    // Spread wickets deterministically across earlier overs
    const wicketOvers = new Set<number>();
    const earlierMax = Math.max(1, wholeOvers - 1);
    for (let w = 0; w < Math.min(wicketCount, earlierMax); w++) {
      const candidate = ((seed + w * 5 + 2) % earlierMax) + 1;
      wicketOvers.add(candidate);
    }

    const overMap = new Map<number, BallItem[]>();

    for (let ov = 1; ov <= wholeOvers; ov++) {
      const pickSeed = seed + ov * 13;
      const useHigh = crrNum >= 8.2 && pickSeed % 3 === 0;
      const useLow = crrNum < 6.5 || pickSeed % 4 === 1;
      const pool = useHigh ? highPools : useLow ? lowPools : midPools;
      const tokens = [...pool[pickSeed % pool.length]];
      if (wicketOvers.has(ov)) {
        const wIdx = (seed + ov) % 6;
        tokens[wIdx] = 'W';
      }
      overMap.set(ov, tokens.map(toBallItem));
    }

    // Latest completed over uses match.recentBalls when no partial balls exist yet
    if (remBalls === 0 && wholeOvers >= 1 && match.recentBalls.length > 0) {
      overMap.set(wholeOvers, match.recentBalls.slice(0, 6));
    } else if (remBalls > 0) {
      overMap.set(totalOvers, ballsToRender.slice(-remBalls));
    }

    // Overlay any simulated or explicit ball-by-ball commentary entries chronologically
    const simItems = [...match.commentary]
      .filter((c) => c.id.startsWith('c-sim-'))
      .reverse();

    if (simItems.length > 0) {
      const simMap = new Map<number, BallItem[]>();
      for (const c of simItems) {
        const [coStr, cbStr] = (c.over || '').split('.');
        const co = parseInt(coStr || '0', 10);
        const cb = parseInt(cbStr || '0', 10);
        if (Number.isNaN(co) || Number.isNaN(cb)) continue;
        const targetOver = cb === 0 && co > 0 ? co : co + 1;
        const list = simMap.get(targetOver) || [];
        const bItem: BallItem = {
          run: c.tag === 'WICKET' ? 'W' : String(c.runs),
          type:
            c.tag === 'WICKET'
              ? 'wicket'
              : c.tag === 'SIX'
                ? 'six'
                : c.tag === 'FOUR'
                  ? 'four'
                  : 'normal'
        };
        if (list.length < 6) {
          list.push(bItem);
          simMap.set(targetOver, list);
        }
      }
      simMap.forEach((balls, ovNum) => {
        if (ovNum <= totalOvers) {
          overMap.set(ovNum, balls);
        }
      });
    }

    const result: Array<{
      overNumber: number;
      label: string;
      balls: BallItem[];
      totalRuns: number;
      isCurrent: boolean;
    }> = [];

    for (let ov = 1; ov <= totalOvers; ov++) {
      const balls = overMap.get(ov) || [];
      const totalRuns = balls.reduce((acc, b) => acc + ballRunsVal(b), 0);
      result.push({
        overNumber: ov,
        label: String(ov).padStart(2, '0'),
        balls,
        totalRuns,
        isCurrent: ov === totalOvers
      });
    }

    return result;
  }, [activeBattingTeam.overs, activeBattingTeam.wickets, ballsToRender, match.commentary, match.crr, match.id, match.recentBalls, match.status]);

  useEffect(() => {
    if (activeTab === 'live' && overStripRef.current) {
      overStripRef.current.scrollLeft = overStripRef.current.scrollWidth;
    }
  }, [activeTab, match.id, activeBattingTeam.overs, match.recentBalls, overHistory.length]);

  const drawPct =
    match.format === 'TEST'
      ? Math.max(0, 100 - match.winProbability.team1 - match.winProbability.team2)
      : 0;

  const crrNumeric = parseFloat(match.crr) || 4.56;
  const next6MinRuns = Math.max(18, Math.round(crrNumeric * 5.4));
  const next6MaxRuns = next6MinRuns + 1;
  const next10MinRuns = Math.max(30, Math.round(crrNumeric * 10.7));
  const next10MaxRuns = next10MinRuns + 1;

  const headerTitle =
    match.id === 'bpl-khulna-dhaka-2026'
      ? 'Khulna vs Dhaka'
      : `${match.team1.shortName} vs ${match.team2.shortName}`;

  const handleVoiceToggle = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isVoiceSpeaking) {
      window.speechSynthesis.cancel();
      setIsVoiceSpeaking(false);
      cricketAudio.setSoundEnabled(false);
      return;
    }

    cricketAudio.setSoundEnabled(true);
    const b1 = match.activeBatsmen[0];
    const b2 = match.activeBatsmen[1];
    const bw = match.activeBowlers[0];
    const summaryLine = buildPlainLanguageSummary(match, activeCode);
    const script = `${headerTitle}. ${activeBattingTeam.shortName} ${formatScoreDash(activeBattingTeam.score)}, ${activeBattingTeam.overs}. ${b1 ? `${b1.name} ${b1.runs}` : ''} ${b2 ? `${b2.name} ${b2.runs}.` : ''} ${bw ? `${bw.name}.` : ''} ${summaryLine}`;

    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(script);
    u.lang = getBcp47ForLangCode(activeCode);
    u.rate = 0.92;
    u.onend = () => setIsVoiceSpeaking(false);
    u.onerror = () => setIsVoiceSpeaking(false);
    setIsVoiceSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const handleTabSwitch = (tab: DetailTab, label: string) => {
    if (tab === activeTab) return;
    const execute = () => setActiveTab(tab);
    if (onNavigateWithAd) {
      onNavigateWithAd(`${headerTitle} • ${label}`, execute);
    } else {
      execute();
    }
  };

  const handleShareScore = async () => {
    const shareText = `${match.team1.shortName} ${formatScoreDash(match.team1.score)} (${match.team1.overs} Ov) vs ${match.team2.shortName} ${formatScoreDash(match.team2.score)} — ${match.statusText} | Cricket Master`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${headerTitle} Live Score`, text: shareText });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    } catch {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    }
  };

  return (
    <div className="bg-[#F5F6F8] dark:bg-[#0B0F17] -mx-3 sm:-mx-6 pb-2 text-slate-900 dark:text-slate-100">
      {/* TOP BAR MATCHING SKETCH: [Back + INF.] --- [Dhaka vs Sylhet] --- [Live + Menu] */}
      <header
        style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 1005 }}
        className="bg-black text-white border-b border-white/10 select-none"
      >
        <div className="max-w-7xl mx-auto h-[50px] px-2.5 sm:px-6 flex items-center justify-between gap-2">
          {/* Left: Back + INF. Box */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (activeTab !== 'live') {
                  setActiveTab('live');
                } else {
                  onBackToMatches();
                }
              }}
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
              aria-label={activeTab !== 'live' ? 'Back to live match' : 'Back to home'}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch(activeTab === 'info' ? 'live' : 'info', 'Info')}
              className={`px-2.5 py-1 rounded-lg border text-[11.5px] font-black tracking-wide cursor-pointer transition-colors ${
                activeTab === 'info'
                  ? 'bg-[#5BE800] text-black border-[#5BE800]'
                  : 'bg-white/10 text-white border-white/25 hover:border-[#5BE800]'
              }`}
            >
              {pickLang(activeCode, {
                en: 'INF.',
                hi: 'जानकारी',
                bn: 'তথ্য',
                ur: 'معلومات',
                ar: 'معلومات',
                fa: 'اطلاعات'
              })}
            </button>
          </div>

          {/* Center: Team vs Team Switcher */}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setIsMatchSwitcherOpen((prev) => !prev);
            }}
            className="min-w-0 flex items-center justify-center gap-1 cursor-pointer px-2 py-1 rounded-lg hover:bg-white/10"
          >
            <span className="text-[14px] sm:text-[15px] font-extrabold text-white truncate">
              {headerTitle}
            </span>
            <span className="text-[#5BE800] text-[10px] shrink-0">▼</span>
          </button>

          {/* Right: User Name Pill on INF tab, or LIVE Pill + More Menu */}
          <div className="relative flex items-center gap-1 shrink-0">
            {activeTab === 'info' && onOpenProfile ? (
              <button
                type="button"
                onClick={onOpenProfile}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/20 hover:border-[#5BE800] text-[11px] font-bold text-white cursor-pointer max-w-[105px]"
              >
                <User className="w-3 h-3 text-[#5BE800] shrink-0" />
                <span className="truncate">{greetingName}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleTabSwitch('live', 'Live')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-wide cursor-pointer ${
                  match.status === 'live'
                    ? 'bg-[#ef4444] text-white'
                    : 'bg-white/15 text-slate-200'
                }`}
              >
                {match.status === 'live' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-live-badge" />
                )}
                <span>{match.status === 'live' ? t(activeCode, 'live') : match.status}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-white/90 cursor-pointer"
              aria-label="More match options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-10 w-52 bg-white dark:bg-[#131A26] text-slate-900 dark:text-white rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 py-1 z-[1020]">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('scorecard');
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <Table2 className="w-4 h-4 text-[#16a34a]" />
                  <span>{t(activeCode, 'scorecard')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('commentary');
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-sky-500" />
                  <span>{t(activeCode, 'commentary') || 'Commentary'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('signals');
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span>{t(activeCode, 'aiSignals') || 'AI Signals'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('poll');
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <BarChart2 className="w-4 h-4 text-amber-500" />
                  <span>{t(activeCode, 'poll') || 'Poll'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('squads');
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <Table2 className="w-4 h-4 text-sky-500" />
                  <span>
                    {pickLang(activeCode, {
                      en: 'Playing XI & Squads',
                      hi: 'प्लेइंग XI और स्क्वाड',
                      bn: 'প্লেয়িং XI ও স্কোয়াড',
                      ur: 'پلیئنگ XI اور اسکواڈز',
                      ar: 'التشكيلة الأساسية'
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('graphs');
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <TrendingUp className="w-4 h-4 text-amber-500" />
                  <span>
                    {pickLang(activeCode, {
                      en: 'Run Rate Graphs',
                      hi: 'रन रेट ग्राफ',
                      bn: 'রান রেট গ্রাফ',
                      ur: 'رن ریٹ گراف',
                      ar: 'رسوم معدل الجري'
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('broadcast');
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <Tv className="w-4 h-4 text-red-500" />
                  <span>
                    {pickLang(activeCode, {
                      en: '3D Pitch & Highlights',
                      hi: '3D पिच और हाइलाइट्स',
                      bn: '৩ডি পিচ ও হাইলাইটস',
                      ur: '3D پچ اور ہائی لائٹس',
                      ar: 'الملعب ثلاثي الأبعاد والملخص'
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleShareScore();
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-[#16a34a]" />
                  <span>
                    {shareCopied
                      ? pickLang(activeCode, {
                          en: 'Score Copied!',
                          hi: 'स्कोर कॉपी हो गया!',
                          bn: 'স্কোর কপি হয়েছে!',
                          ur: 'اسکور کاپی ہو گیا!',
                          ar: 'تم نسخ النتيجة!'
                        })
                      : pickLang(activeCode, {
                          en: 'Share Score',
                          hi: 'स्कोर शेयर करें',
                          bn: 'স্কোর শেয়ার করুন',
                          ur: 'اسکور شیئر کریں',
                          ar: 'مشاركة النتيجة'
                        })}
                  </span>
                </button>
                {onRequestPushPermission && (
                  <button
                    type="button"
                    onClick={() => {
                      onRequestPushPermission();
                      setMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                  >
                    <Bell className="w-4 h-4 text-emerald-500" />
                    <span>
                      {pickLang(activeCode, {
                        en: 'Match Alerts',
                        hi: 'मैच अलर्ट',
                        bn: 'ম্যাচ অ্যালার্ট',
                        ur: 'میچ الرٹس',
                        ar: 'تنبيهات المباراة'
                      })}
                    </span>
                  </button>
                )}
                {onOpenPremiumModal && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenPremiumModal();
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs font-bold text-[#16a34a] hover:bg-emerald-50 dark:hover:bg-emerald-950/30 border-t border-slate-200 dark:border-slate-800 cursor-pointer flex items-center gap-2"
                  >
                    <Crown className="w-4 h-4" />
                    <span>{t(activeCode, 'proRemoveAds')}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

      </header>

      {/* MATCH SWITCHER MODAL */}
      {isMatchSwitcherOpen && (
        <div
          className="fixed inset-0 z-[1015] bg-black/60 backdrop-blur-xs flex items-start justify-center pt-[54px] px-3"
          onClick={() => setIsMatchSwitcherOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#131A26] rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 max-h-[72vh] overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800"
          >
            {(allMatches.length > 0 ? allMatches : [match]).map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => {
                  setIsMatchSwitcherOpen(false);
                  if (m.id !== match.id) onSelectMatch?.(m.id);
                }}
                className={`w-full px-4 py-3 text-left transition-colors cursor-pointer ${
                  m.id === match.id
                    ? 'bg-emerald-50 dark:bg-[#10b981]/15'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400 truncate">{m.series}</span>
                  {m.status === 'live' ? (
                    <span className="inline-flex items-center gap-1 font-bold text-red-500 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-live-badge" />
                      LIVE
                    </span>
                  ) : (
                    <span className="text-slate-400 uppercase font-semibold shrink-0">{m.status}</span>
                  )}
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[13.5px] font-bold text-slate-900 dark:text-white">
                  <span>
                    {m.team1.flag} {m.team1.shortName} ({formatScoreDash(m.team1.score)})
                  </span>
                  <Zap className="w-3.5 h-3.5 text-[#16a34a]" />
                  <span>
                    {m.team2.shortName} ({formatScoreDash(m.team2.score)}) {m.team2.flag}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MAIN BODY */}
      <div className="pt-[58px] max-w-4xl mx-auto px-3 sm:px-6 space-y-2">
        {/* ======================== TAB: LIVE (MATCHING HAND-DRAWN SKETCH) ======================== */}
        {activeTab === 'live' && (
          <div className="space-y-2.5">
            {/* 1. LARGER LIVE SCORE + BALL START + VOICE + LAST 6 BALLS + WIN PROBABILITY CARD */}
            <section className="rounded-2xl shadow-[0_6px_20px_rgba(2,132,199,0.08)] overflow-hidden">
              <div className="relative bg-white dark:bg-[#131A26] rounded-t-2xl border-2 border-[#0284c7] dark:border-sky-500 overflow-hidden">
              {/* Top-right corner pinned Voice button */}
              <button
                type="button"
                onClick={handleVoiceToggle}
                className={`absolute top-2 right-2 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10.5px] font-extrabold cursor-pointer transition-all ${
                  isVoiceSpeaking
                    ? 'bg-[#5BE800] text-black border-[#5BE800]'
                    : 'bg-slate-900 dark:bg-black text-white border-slate-700 hover:border-[#5BE800]'
                }`}
              >
                {isVoiceSpeaking ? (
                  <VolumeX className="w-3 h-3" />
                ) : (
                  <Volume2 className="w-3 h-3 text-[#5BE800]" />
                )}
                <span>
                  {pickLang(activeCode, {
                    en: 'Voice',
                    hi: 'आवाज़',
                    bn: 'ভয়েস',
                    ur: 'آواز',
                    ar: 'صوت'
                  })}
                </span>
              </button>

              {match.status === 'upcoming' ? (
                <div className="px-4 pt-3.5 pb-4 space-y-2.5">
                  <div className="pr-20 flex items-center gap-2 text-[11.5px] font-bold text-slate-500 dark:text-slate-400">
                    <span className="truncate">{match.series}</span>
                    <span className="shrink-0">•</span>
                    <span className="shrink-0 uppercase">{match.format}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-2xl shrink-0">{match.team1.flag}</span>
                      <div className="min-w-0">
                        <div className="text-[16px] sm:text-[18px] font-black text-slate-900 dark:text-white leading-tight truncate">
                          {match.team1.shortName}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {t(activeCode, 'yetToBat')}
                        </div>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-[10.5px] font-extrabold text-amber-700 dark:text-amber-300 uppercase shrink-0">
                      VS
                    </span>

                    <div className="flex items-center gap-2 min-w-0 justify-end text-right">
                      <div className="min-w-0">
                        <div className="text-[16px] sm:text-[18px] font-black text-slate-900 dark:text-white leading-tight truncate">
                          {match.team2.shortName}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {t(activeCode, 'yetToBat')}
                        </div>
                      </div>
                      <span className="text-2xl shrink-0">{match.team2.flag}</span>
                    </div>
                  </div>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 text-[11.5px]">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-200">
                      {match.statusText}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                      {match.venue}
                    </span>
                  </div>

                  {(() => {
                    const tossInfo = formatTossLabel(match.toss, activeCode);
                    return (
                      <div
                        className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-[11.5px] font-bold ${
                          tossInfo.isCompleted
                            ? 'bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200'
                            : 'bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <span aria-hidden="true">🪙</span>
                        <span className="truncate">{tossInfo.label}</span>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <>
                  {/* Top Score Row: Left Score | Center Larger Ball Start Circle | Right CRR */}
                  <div className="px-4 pt-4 pb-4 flex items-center justify-between gap-2.5">
                    {/* Left: Team Short + Score */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg">{activeBattingTeam.flag}</span>
                        <span className="text-[12.5px] font-extrabold text-slate-700 dark:text-slate-300 uppercase">
                          {activeBattingTeam.shortName}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-baseline gap-1.5 font-mono-nums leading-none flex-wrap">
                        <span className="text-[24px] sm:text-[32px] font-black text-slate-900 dark:text-white tracking-tight whitespace-nowrap">
                          {formatScoreDash(activeBattingTeam.score)}
                        </span>
                        <span className="text-[12.5px] sm:text-[13.5px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          ({activeBattingTeam.overs})
                        </span>
                      </div>
                      {otherTeam.score !== 'Yet to Bat' && (
                        <div className="mt-1.5 text-[11.5px] font-mono-nums font-semibold text-slate-500 dark:text-slate-400">
                          {otherTeam.shortName} {formatScoreDash(otherTeam.score)} ({otherTeam.overs})
                        </div>
                      )}
                    </div>

                    {/* Center: Larger Circular Ball Start / Live Ball Result Badge */}
                    <div className="shrink-0 flex items-center justify-center">
                      {match.status === 'live' ? (
                        <button
                          type="button"
                          onClick={() => onSimulateBall(match.id)}
                          aria-label={pickLang(activeCode, {
                            en: 'Ball Start',
                            hi: 'बॉल स्टार्ट',
                            bn: 'বল স্টার্ট করুন',
                            ur: 'بال اسٹارٹ',
                            ar: 'ابدأ الكرة'
                          })}
                          className={`w-[92px] h-[92px] sm:w-[100px] sm:h-[100px] rounded-full border-[2.5px] flex flex-col items-center justify-center text-center cursor-pointer transition-all shadow-md ${
                            ballFlash
                              ? ballFlash.type === 'six' || ballFlash.run === '6'
                                ? 'bg-[#7c3aed] text-white border-[#c4b5fd] scale-105 shadow-lg'
                                : ballFlash.type === 'four' || ballFlash.run === '4'
                                  ? 'bg-[#0284c7] text-white border-[#7dd3fc] scale-105 shadow-lg'
                                  : ballFlash.type === 'wicket' || ballFlash.run === 'W'
                                    ? 'bg-[#ef4444] text-white border-[#fca5a5] scale-105 shadow-lg'
                                    : ballFlash.run !== '0'
                                      ? 'bg-[#16a34a] text-white border-[#86efac] scale-105 shadow-lg'
                                      : 'bg-slate-800 text-white border-slate-500'
                              : 'bg-emerald-50 dark:bg-emerald-950/60 border-[#16a34a] text-[#15803d] dark:text-[#5BE800] hover:scale-105'
                          }`}
                        >
                          {ballFlash ? (
                            <>
                              <span className="text-[28px] font-black font-mono-nums leading-none">
                                {ballFlash.run}
                              </span>
                              <span className="text-[10.5px] font-extrabold mt-1 leading-none">
                                {ballFlash.type === 'six' || ballFlash.run === '6'
                                  ? pickLang(activeCode, {
                                      en: 'SIX!',
                                      hi: 'छक्का!',
                                      bn: 'ছয়!',
                                      ur: 'چھکا!',
                                      ar: 'ستة!'
                                    })
                                  : ballFlash.type === 'four' || ballFlash.run === '4'
                                    ? pickLang(activeCode, {
                                        en: 'FOUR!',
                                        hi: 'चौका!',
                                        bn: 'চার!',
                                        ur: 'چوکا!',
                                        ar: 'أربعة!'
                                      })
                                    : ballFlash.type === 'wicket' || ballFlash.run === 'W'
                                      ? pickLang(activeCode, {
                                          en: 'OUT!',
                                          hi: 'आउट!',
                                          bn: 'আউট!',
                                          ur: 'آؤٹ!',
                                          ar: 'خروج!'
                                        })
                                      : ballFlash.run === '0'
                                        ? pickLang(activeCode, {
                                            en: 'DOT',
                                            hi: 'डॉट',
                                            bn: 'ডট বল',
                                            ur: 'ڈاٹ بال',
                                            ar: 'صفر'
                                          })
                                        : pickLang(activeCode, {
                                            en: `${ballFlash.run} Run`,
                                            hi: `${ballFlash.run} रन`,
                                            bn: `${ballFlash.run} রান`,
                                            ur: `${ballFlash.run} رن`,
                                            ar: `${ballFlash.run} جرية`
                                          })}
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a] animate-live-badge mb-1.5" />
                              <span className="text-[12px] font-black leading-tight px-1.5">
                                {pickLang(activeCode, {
                                  en: 'Ball Start',
                                  hi: 'बॉल स्टार्ट',
                                  bn: 'বল স্টার্ট',
                                  ur: 'بال اسٹارٹ',
                                  ar: 'ابدأ الكرة'
                                })}
                              </span>
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 text-center">
                          {match.statusText}
                        </span>
                      )}
                    </div>

                    {/* Right: CRR (Voice button pinned at top-right corner above) */}
                    <div className="flex-1 flex flex-col items-end justify-center pt-5 shrink-0">
                      <span className="text-[11.5px] font-mono-nums font-bold text-slate-500 dark:text-slate-400">
                        CRR: {match.crr}
                      </span>
                    </div>
                  </div>

                  {/* Horizontally Swipeable Over-by-Over History Strip (01 | balls = total | 02 | ...) */}
                  {(overHistory.length > 0 || ballsToRender.length > 0) && (
                    <div className="border-t border-slate-100 dark:border-slate-800 bg-[#fafbfc] dark:bg-[#0F1623]">
                      {overHistory.length > 0 ? (
                        <div
                          ref={overStripRef}
                          className="px-2.5 py-2 flex items-center overflow-x-auto no-scrollbar scroll-smooth"
                        >
                          <div className="flex items-center divide-x divide-slate-200 dark:divide-slate-700/80 min-w-max">
                            {overHistory.map((ov) => (
                              <div
                                key={ov.overNumber}
                                className="flex items-center gap-1 px-2.5 first:pl-1 last:pr-1"
                              >
                                <span
                                  className={`text-[10.5px] font-black font-mono-nums px-1.5 py-0.5 rounded shrink-0 ${
                                    ov.isCurrent
                                      ? 'bg-[#0284c7] text-white'
                                      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {ov.label}
                                </span>
                                <div className="flex items-center gap-1">
                                  {ov.balls.map((b, idx) => {
                                    const cls =
                                      b.type === 'wicket'
                                        ? 'bg-[#ef4444] text-white border-[#ef4444]'
                                        : b.type === 'six'
                                          ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                                          : b.type === 'four'
                                            ? 'bg-[#0284c7] text-white border-[#0284c7]'
                                            : b.run !== '0'
                                              ? 'bg-[#46D300] text-white border-[#46D300]'
                                              : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700';
                                    return (
                                      <span
                                        key={`${ov.overNumber}-${idx}-${b.run}`}
                                        className={`w-6 h-6 rounded-full border inline-flex items-center justify-center text-[10.5px] font-extrabold font-mono-nums shrink-0 ${cls}`}
                                      >
                                        {b.run}
                                      </span>
                                    );
                                  })}
                                </div>
                                <span className="ml-0.5 text-[11px] font-black font-mono-nums text-slate-700 dark:text-slate-200 shrink-0">
                                  ={ov.totalRuns}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="px-3.5 py-2 flex items-center justify-center gap-1.5 flex-wrap">
                          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">
                            {t(activeCode, 'last6Balls')}:
                          </span>
                          {ballsToRender.map((b, idx) => {
                            const cls =
                              b.type === 'wicket'
                                ? 'bg-[#ef4444] text-white border-[#ef4444]'
                                : b.type === 'six'
                                  ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                                  : b.type === 'four'
                                    ? 'bg-[#0284c7] text-white border-[#0284c7]'
                                    : b.run !== '0'
                                      ? 'bg-[#46D300] text-white border-[#46D300]'
                                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700';
                            return (
                              <span
                                key={`${b.run}-${idx}`}
                                className={`w-6 h-6 rounded-full border inline-flex items-center justify-center text-[10.5px] font-extrabold font-mono-nums shrink-0 ${cls}`}
                              >
                                {b.run}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
              </div>

              {/* WIN Probability Row */}
              <div className="bg-white dark:bg-[#131A26] px-4 py-2.5 border-x border-b border-slate-200 dark:border-slate-800 rounded-b-2xl flex items-center justify-between gap-2 text-[11.5px]">
                <span className="font-extrabold text-slate-800 dark:text-slate-200 truncate">
                  {pickLang(activeCode, {
                    en: 'WIN Probability',
                    hi: 'जीत की संभावना',
                    bn: 'জয়ের সম্ভাবনা',
                    ur: 'جیتنے کا امکان',
                    ar: 'نسبة الفوز'
                  })}
                </span>
                <div className="flex items-center gap-1 font-mono-nums font-black shrink-0">
                  <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-[#15803d] dark:text-[#5BE800]">
                    {match.team1.shortName} {match.winProbability.team1}%
                  </span>
                  <span className="text-slate-400">|</span>
                  <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-[#0369A1] dark:text-sky-300">
                    {match.team2.shortName} {match.winProbability.team2}%
                  </span>
                </div>
              </div>
            </section>

            {/* 2. FULL-WIDTH LONG BAR: 6 OVERS & 10 OVERS PROJECTED RUNS ("৬ ওভারে কত হবে / ১০ ওভারে কত হবে") */}
            <section className="w-full bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-[0_4px_16px_rgba(15,23,42,0.05)] p-3 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-[#f8fafc] dark:bg-[#0F1623] border border-slate-200/80 dark:border-slate-800 px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-bold text-slate-600 dark:text-slate-300">
                    {pickLang(activeCode, {
                      en: '6 Overs',
                      hi: '6 ओवर',
                      bn: '৬ ওভার',
                      ur: '6 اوور',
                      ar: '6 أوفر'
                    })}
                  </span>
                  <span className="text-[13px] font-black font-mono-nums text-[#15803d] dark:text-[#5BE800]">
                    {next6MinRuns}-{next6MaxRuns}
                  </span>
                </div>

                <div className="rounded-xl bg-[#f8fafc] dark:bg-[#0F1623] border border-slate-200/80 dark:border-slate-800 px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-bold text-slate-600 dark:text-slate-300">
                    {pickLang(activeCode, {
                      en: '10 Overs',
                      hi: '10 ओवर',
                      bn: '১০ ওভার',
                      ur: '10 اوور',
                      ar: '10 أوفر'
                    })}
                  </span>
                  <span className="text-[13px] font-black font-mono-nums text-sky-600 dark:text-sky-400">
                    {next10MinRuns}-{next10MaxRuns}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenAskAi?.(
                    pickLang(activeCode, {
                      en: `How many runs can be scored in 6 overs and 10 overs in ${headerTitle}? Explain simply`,
                      hi: `${headerTitle} में 6 ओवर और 10 ओवर में कितने रन बन सकते हैं? सरल हिंदी में बताएं`,
                      bn: `${headerTitle} ম্যাচে ৬ ওভারে ও ১০ ওভারে কত রান হতে পারে? সহজ বাংলায় বলো`,
                      ur: `${headerTitle} میچ میں 6 اور 10 اوورز میں کتنے رنز بن سکتے ہیں؟ آسان اردو میں بتائیں`,
                      ar: `كم عدد الأشواط المتوقعة في 6 و10 أوفرات لمباراة ${headerTitle}؟`
                    })
                  )
                }
                className="w-full rounded-xl bg-gradient-to-r from-[#0B111C] via-[#10261F] to-[#0B111C] text-white border border-[#5BE800]/70 px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:brightness-110 transition-all"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="w-3.5 h-3.5 text-[#5BE800] shrink-0" />
                  <span className="text-[12px] font-extrabold truncate">
                    {pickLang(activeCode, {
                      en: 'Ask AI: 6 & 10 Over Score Prediction',
                      hi: 'AI से पूछें: 6 और 10 ओवर स्कोर अनुमान',
                      bn: 'AI-কে জিজ্ঞেস করুন: ৬ ও ১০ ওভারে কত হবে?',
                      ur: 'AI سے پوچھیں: 6 اور 10 اوور اسکور',
                      ar: 'اسأل الذكاء الاصطناعي عن توقع 6 و10 أوفر'
                    })}
                  </span>
                </div>
                <Mic className="w-3.5 h-3.5 text-[#5BE800] shrink-0" />
              </button>
            </section>

            {/* 3. LARGE FULL-WIDTH AD BANNER (Matching wide "Ad" box in sketch) */}
            {!isPremium ? (
              <section
                data-ad-unit={ADMOB_UNIT_IDS.IN_PAGE_BANNER}
                onClick={onOpenPremiumModal}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onOpenPremiumModal?.();
                }}
                className={`w-full bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 flex flex-col justify-between gap-2 cursor-pointer ${
                  match.status === 'upcoming'
                    ? 'min-h-[250px] sm:min-h-[280px]'
                    : 'min-h-[140px] sm:min-h-[155px]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {pickLang(activeCode, {
                      en: 'Ad · Sponsor Display',
                      hi: 'विज्ञापन · स्पॉन्सर',
                      bn: 'বিজ্ঞাপন · স্পনসর',
                      ur: 'اشتہار · اسپانسر',
                      ar: 'إعلان · راعي'
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[10.5px] font-extrabold text-[#16a34a] dark:text-[#5BE800]">
                    <Crown className="w-3 h-3" />
                    <span>{t(activeCode, 'removeAds')} · ৳199</span>
                  </span>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center text-center py-2">
                  <p className="text-[14px] font-extrabold text-slate-800 dark:text-slate-100">
                    {pickLang(activeCode, {
                      en: 'AdMob Large Banner Area',
                      hi: 'AdMob बड़ा बैनर क्षेत्र',
                      bn: 'AdMob বড় ডিসপ্লে ব্যানার',
                      ur: 'AdMob بڑا بینر ایریا',
                      ar: 'مساحة إعلان AdMob الكبيرة'
                    })}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {pickLang(activeCode, {
                      en: 'Tap to upgrade PRO & remove all ads',
                      hi: 'सभी विज्ञापन हटाने के लिए PRO लें',
                      bn: 'বিজ্ঞাপন ছাড়াই লাইভ দেখতে PRO নিন',
                      ur: 'تمام اشتہارات ہٹانے کے لیے PRO لیں',
                      ar: 'اشترك في PRO لإزالة الإعلانات'
                    })}
                  </p>
                </div>
              </section>
            ) : (
              <div className="w-full bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 flex items-center justify-center gap-2">
                <Crown className="w-4 h-4 text-[#16a34a]" />
                <span className="text-[12px] font-extrabold text-[#15803d] dark:text-[#5BE800]">
                  {pickLang(activeCode, {
                    en: 'PRO Ad-Free Live Mode Active',
                    hi: 'PRO विज्ञापन-मुक्त लाइव मोड सक्रिय',
                    bn: 'PRO অ্যাড-ফ্রি লাইভ মোড চালু আছে',
                    ur: 'PRO بغیر اشتہار لائیو موڈ فعال',
                    ar: 'وضع PRO بدون إعلانات مفعل'
                  })}
                </span>
              </div>
            )}

            {/* 4. FULL-WIDTH LIVE BATTERS & BOWLER TABLE (Hidden on upcoming matches) */}
            {match.status !== 'upcoming' && (
              <section className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-[0_4px_16px_rgba(15,23,42,0.05)] overflow-hidden">
              {/* Batters Header */}
              <div className="px-4 py-2.5 bg-[#fafbfc] dark:bg-[#0F1623] border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[12px] font-extrabold text-slate-700 dark:text-slate-300">
                  {pickLang(activeCode, {
                    en: 'Batter',
                    hi: 'बल्लेबाज़',
                    bn: 'ব্যাটার',
                    ur: 'بلے باز',
                    ar: 'الضارب'
                  })}
                </span>
                <div className="grid grid-cols-5 gap-1.5 w-[158px] sm:w-[195px] text-right font-mono-nums text-[11px] font-extrabold text-slate-500 dark:text-slate-400 shrink-0">
                  <span>{pickLang(activeCode, { en: 'R', hi: 'रन', bn: 'রান', ur: 'رنز', ar: 'ر' })}</span>
                  <span>{pickLang(activeCode, { en: 'B', hi: 'गेंद', bn: 'বল', ur: 'گیند', ar: 'ك' })}</span>
                  <span>4s</span>
                  <span>6s</span>
                  <span>SR</span>
                </div>
              </div>

              {/* Active Batters Rows */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {match.activeBatsmen.slice(0, 2).map((b) => (
                  <button
                    key={b.name}
                    type="button"
                    onClick={() => onSelectPlayer?.(b.name)}
                    className="w-full px-4 py-3 text-left flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span className="text-[13.5px] font-extrabold text-slate-900 dark:text-white truncate">
                        {b.name}
                      </span>
                      {b.isStriker && (
                        <span className="shrink-0 text-[13px] leading-none" title="On strike">
                          🏏
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 w-[158px] sm:w-[195px] text-right font-mono-nums text-[12.5px] font-bold text-slate-600 dark:text-slate-300 shrink-0 items-center">
                      <span className="text-[#15803d] dark:text-[#5BE800] font-black text-[13.5px]">
                        {b.runs}
                      </span>
                      <span>{b.balls}</span>
                      <span className="text-slate-500 dark:text-slate-400">{b.fours}</span>
                      <span className="text-slate-500 dark:text-slate-400">{b.sixes}</span>
                      <span className="text-slate-500 dark:text-slate-400 text-[11.5px]">
                        {b.strikeRate.toFixed(1)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Active Bowler Sub-Header & Row (Distinct Dark Non-White Surface) */}
              {match.activeBowlers.length > 0 && (
                <div className="border-t border-slate-200 dark:border-slate-700">
                  <div className="px-4 py-2 bg-[#162033] dark:bg-[#090D14] flex items-center justify-between gap-2 border-b border-slate-700/60">
                    <span className="text-[11.5px] font-extrabold text-[#5BE800]">
                      {pickLang(activeCode, {
                        en: 'Bowler',
                        hi: 'गेंदबाज़',
                        bn: 'বোলার',
                        ur: 'بولر',
                        ar: 'الرامي'
                      })}
                    </span>
                    <div className="grid grid-cols-5 gap-1.5 w-[158px] sm:w-[195px] text-right font-mono-nums text-[11px] font-bold text-slate-400 shrink-0">
                      <span>OV</span>
                      <span>M</span>
                      <span>R</span>
                      <span>W</span>
                      <span>ER</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPlayer?.(match.activeBowlers[0].name)}
                    className="w-full px-4 py-3 bg-[#0F172A] dark:bg-black text-white hover:bg-[#1E293B] text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span className="min-w-0 flex-1 text-[13.5px] font-extrabold text-white truncate">
                      <span className="text-[#5BE800] mr-1.5">
                        {pickLang(activeCode, {
                          en: 'Bowler:',
                          hi: 'गेंदबाज़:',
                          bn: 'বোলার:',
                          ur: 'بولر:',
                          ar: 'الرامي:'
                        })}
                      </span>
                      {match.activeBowlers[0].name}
                    </span>

                    <div className="grid grid-cols-5 gap-1.5 w-[158px] sm:w-[195px] text-right font-mono-nums text-[12.5px] font-bold text-slate-200 shrink-0 items-center">
                      <span>{match.activeBowlers[0].overs}</span>
                      <span className="text-slate-400">{match.activeBowlers[0].maidens}</span>
                      <span className="text-[#5BE800] font-black">{match.activeBowlers[0].runs}</span>
                      <span className="flex justify-end">
                        <span className="px-1.5 py-0.5 rounded bg-[#ef4444] text-white text-[11px] leading-none font-black">
                          {match.activeBowlers[0].wickets}
                        </span>
                      </span>
                      <span className="text-slate-300 text-[11.5px]">
                        {match.activeBowlers[0].economy.toFixed(1)}
                      </span>
                    </div>
                  </button>
                </div>
              )}
              </section>
            )}

            {/* 5. FULL-WIDTH REMAINING BATTERS CARD (Hidden on upcoming matches) */}
            {match.status !== 'upcoming' && remainingBatters.length > 0 && (
              <section className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-[0_4px_16px_rgba(15,23,42,0.05)] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-[#fafbfc] dark:bg-[#0F1623] flex items-center justify-between gap-2">
                  <span className="text-[13px] font-extrabold text-slate-900 dark:text-white">
                    {pickLang(activeCode, {
                      en: 'Next Batters',
                      hi: 'बाक़ी बल्लेबाज़',
                      bn: 'বাকি ব্যাটার',
                      ur: 'باقی بلے باز',
                      ar: 'الضاربون المتبقون'
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleTabSwitch('scorecard', 'Scorecard')}
                    className="text-[11.5px] font-bold text-[#16a34a] inline-flex items-center gap-0.5 cursor-pointer shrink-0"
                  >
                    <span>{t(activeCode, 'all')}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {remainingBatters.slice(0, 6).map((p, idx) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => onSelectPlayer?.(p.name)}
                      className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-extrabold text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-[13px] font-bold text-slate-800 dark:text-slate-200 truncate">
                          {p.name}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ======================== TAB: SCORECARD ======================== */}
        {activeTab === 'scorecard' && (
          <ScorecardTab match={match} lang={lang} langCode={activeCode} onSelectPlayer={onSelectPlayer} />
        )}

        {/* ======================== TAB: COMMENTARY ======================== */}
        {activeTab === 'commentary' && (
          <MatchCommentaryTab
            match={match}
            onSimulateBall={onSimulateBall}
            onSelectPlayer={onSelectPlayer}
          />
        )}

        {/* ======================== TAB: AI SIGNALS ======================== */}
        {activeTab === 'signals' && (
          <div className="space-y-3">
            <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#16a34a]" />
                  <h3 className="text-[14.5px] font-extrabold text-slate-900 dark:text-white">
                    {pickLang(activeCode, {
                      en: 'AI Prediction',
                      hi: 'AI जीत अनुमान',
                      bn: 'AI জয়ের সম্ভাবনা',
                      ur: 'AI جیت کی پیشگوئی',
                      ar: 'توقعات الذكاء الاصطناعي'
                    })}
                  </h3>
                </div>
                <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#16a34a]/15 text-[#16a34a]">
                  Live Model
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center font-mono-nums">
                <div className="rounded-xl bg-slate-50 dark:bg-[#0B111C] border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[11px] font-sans font-bold text-slate-500 dark:text-slate-400">
                    {match.team1.shortName} Win
                  </div>
                  <div className="text-[20px] font-extrabold text-[#16a34a] mt-0.5">
                    {match.winProbability.team1}%
                  </div>
                </div>

                {drawPct > 0 ? (
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0B111C] border border-slate-200 dark:border-slate-800 p-3">
                    <div className="text-[11px] font-sans font-bold text-slate-500 dark:text-slate-400">
                      DRAW
                    </div>
                    <div className="text-[20px] font-extrabold text-slate-700 dark:text-slate-300 mt-0.5">
                      {drawPct}%
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0B111C] border border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-center">
                    <div className="text-[11px] font-sans font-bold text-slate-500 dark:text-slate-400">
                      Edge
                    </div>
                    <div className="text-[13px] font-sans font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {match.winProbability.team1 >= match.winProbability.team2
                        ? match.team1.shortName
                        : match.team2.shortName}
                    </div>
                  </div>
                )}

                <div className="rounded-xl bg-slate-50 dark:bg-[#0B111C] border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[11px] font-sans font-bold text-slate-500 dark:text-slate-400">
                    {match.team2.shortName} Win
                  </div>
                  <div className="text-[20px] font-extrabold text-amber-500 mt-0.5">
                    {match.winProbability.team2}%
                  </div>
                </div>
              </div>

              <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
                <div
                  className="bg-[#46D300] transition-all duration-300"
                  style={{ width: `${match.winProbability.team1}%` }}
                />
                {drawPct > 0 && (
                  <div
                    className="bg-slate-400 transition-all duration-300"
                    style={{ width: `${drawPct}%` }}
                  />
                )}
                <div
                  className="bg-amber-500 transition-all duration-300"
                  style={{ width: `${match.winProbability.team2}%` }}
                />
              </div>

              <div className="rounded-xl bg-[#F0FDF4] dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 px-3 py-2 text-[12px] font-semibold text-emerald-900 dark:text-emerald-200">
                {buildPlainLanguageSummary(match, activeCode)}
              </div>
            </div>

            <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14.5px] font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#16a34a]" />
                  <span>{t(activeCode, 'next10OvRuns') || 'Next 10 Ov Runs Prediction'}</span>
                </h3>
                <span className="font-mono-nums text-[14px] font-extrabold text-[#16a34a]">
                  {next10MinRuns}–{next10MaxRuns} Runs
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-slate-50 dark:bg-[#0B111C] border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-slate-500 dark:text-slate-400">
                    {pickLang(activeCode, {
                      en: 'Expected Scoring Rate',
                      hi: 'अपेक्षित रन रेट',
                      bn: 'গড় রান রেট',
                      ur: 'متوقع رن ریٹ',
                      ar: 'معدل الجري المتوقع'
                    })}
                  </div>
                  <div className="font-mono-nums text-[15px] font-bold text-slate-900 dark:text-white mt-0.5">
                    {((next10MinRuns + next10MaxRuns) / 20).toFixed(2)} RPO
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-[#0B111C] border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-slate-500 dark:text-slate-400">
                    {pickLang(activeCode, {
                      en: 'Pitch & Attack Fit',
                      hi: 'पिच की स्थिति',
                      bn: 'পিচ অবস্থা',
                      ur: 'پچ کی صورتحال',
                      ar: 'حالة الملعب'
                    })}
                  </div>
                  <div className="text-[14px] font-bold text-[#16a34a] mt-0.5">
                    {match.fantasy.bestSuitedFor}
                  </div>
                </div>
              </div>

              <p className="text-[12px] leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0B111C] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                {match.fantasy.pitchReport}
              </p>
            </div>
          </div>
        )}

        {/* ======================== TAB: FAN POLL ======================== */}
        {activeTab === 'poll' && (
          <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-[#16a34a]" />
                <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-white">
                  {t(activeCode, 'whoWillWin')}
                </h3>
              </div>
              <span className="text-[11px] font-mono-nums text-slate-500 dark:text-slate-400">
                {pollStats.totalVotes.toLocaleString()} {t(activeCode, 'votesLabel')}
              </span>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => handleVotePoll('team1')}
                className={`w-full text-left rounded-xl border p-3 transition-all cursor-pointer ${
                  pollChoice === 'team1'
                    ? 'border-[#16a34a] bg-[#16a34a]/10'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B111C] hover:border-[#16a34a]/50'
                }`}
              >
                <div className="flex items-center justify-between text-[13px] font-bold mb-1.5">
                  <span>
                    {match.team1.flag} {match.team1.name}
                  </span>
                  <span className="font-mono-nums text-[#16a34a]">{pollStats.team1Pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-[#46D300] transition-all duration-300"
                    style={{ width: `${pollStats.team1Pct}%` }}
                  />
                </div>
              </button>

              {match.format === 'TEST' && (
                <button
                  type="button"
                  onClick={() => handleVotePoll('draw')}
                  className={`w-full text-left rounded-xl border p-3 transition-all cursor-pointer ${
                    pollChoice === 'draw'
                      ? 'border-slate-400 bg-slate-500/15'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B111C] hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between text-[13px] font-bold mb-1.5">
                    <span>
                      🤝{' '}
                      {pickLang(activeCode, {
                        en: 'Match Drawn',
                        hi: 'मैच ड्रॉ होगा',
                        bn: 'ম্যাচ ড্র হবে',
                        ur: 'میچ ڈرا ہوگا',
                        ar: 'تعادل في المباراة'
                      })}
                    </span>
                    <span className="font-mono-nums text-slate-600 dark:text-slate-300">
                      {pollStats.drawPct}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-slate-400 transition-all duration-300"
                      style={{ width: `${pollStats.drawPct}%` }}
                    />
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleVotePoll('team2')}
                className={`w-full text-left rounded-xl border p-3 transition-all cursor-pointer ${
                  pollChoice === 'team2'
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B111C] hover:border-amber-500/50'
                }`}
              >
                <div className="flex items-center justify-between text-[13px] font-bold mb-1.5">
                  <span>
                    {match.team2.flag} {match.team2.name}
                  </span>
                  <span className="font-mono-nums text-amber-500">{pollStats.team2Pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-500 transition-all duration-300"
                    style={{ width: `${pollStats.team2Pct}%` }}
                  />
                </div>
              </button>
            </div>
          </div>
        )}

        {/* ======================== SECONDARY TABS ======================== */}
        {activeTab === 'info' && (
          <MatchInfoTab
            match={match}
            allMatches={allMatches}
            lang={lang}
            langCode={activeCode}
            onOpenSeries={onOpenSeries}
            onOpenSquads={() => setActiveTab('squads')}
            onSelectMatch={onSelectMatch}
            onSelectPlayer={onSelectPlayer}
          />
        )}

        {activeTab === 'squads' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {[
              { name: match.team1.name, flag: match.team1.flag, list: match.playingXI.team1 },
              { name: match.team2.name, flag: match.team2.flag, list: match.playingXI.team2 }
            ].map((team) => (
              <div
                key={team.name}
                className="bg-white dark:bg-[#131A26] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                <div className="bg-slate-50 dark:bg-[#0F1623] px-3.5 py-2.5 font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{team.flag}</span>
                  <span>{team.name} Playing XI</span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {team.list.map((p) => (
                    <div key={p.name} className="px-3.5 py-2 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => onSelectPlayer?.(p.name)}
                        className="font-semibold text-slate-900 dark:text-slate-100 hover:underline text-left cursor-pointer"
                      >
                        {p.name}
                        {p.isCaptain ? ' (c)' : ''}
                        {p.isKeeper ? ' (wk)' : ''}
                      </button>
                      <span className="text-slate-500 dark:text-slate-400">{p.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'graphs' && (
          <MatchGraphsView
            match={match}
            onBack={() => setActiveTab('live')}
            onOpenLiveStream={() => setActiveTab('broadcast')}
          />
        )}

        {activeTab === 'broadcast' && (
          <LiveBroadcastPlayer
            match={match}
            lang={lang}
            onSimulateBall={onSimulateBall}
            isAutoSimulating={isAutoSimulating}
            onToggleAutoSimulation={onToggleAutoSimulation}
          />
        )}

        {activeTab === 'fantasy' && <FantasyMasterTab match={match} lang={lang} />}

        {activeTab === 'points' && <PointsTableTab lang={lang} />}
      </div>
    </div>
  );
};
