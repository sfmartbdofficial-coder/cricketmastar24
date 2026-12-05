export type MatchStatus = 'live' | 'upcoming' | 'completed';
export type MatchFormat = 'T20I' | 'ODI' | 'TEST' | 'T20' | 'T10' | 'HUNDRED';

export interface BatsmanStats {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  isStriker?: boolean;
  outDesc?: string;
}

export interface BowlerStats {
  name: string;
  overs: string;
  maidens: number;
  runs: number;
  wickets: number;
  economy: number;
  isBowlingNow?: boolean;
}

export interface BallCommentary {
  id: string;
  over: string;
  ballNumber: number;
  runs: number;
  bowler: string;
  batsman: string;
  text: string;
  tag?: 'FOUR' | 'SIX' | 'WICKET' | 'DOT' | 'SINGLE' | 'WIDE' | 'NO_BALL' | 'MILESTONE';
  timestamp: string;
}

export interface FantasyPlayer {
  id: string;
  name: string;
  team: string;
  role: 'WK' | 'BAT' | 'AR' | 'BOWL';
  credits: number;
  selPct: number;
  recentPoints: number;
  isCaptainPick?: boolean;
  isViceCaptainPick?: boolean;
  analysis: string;
}

export interface TeamScore {
  name: string;
  shortName: string;
  flag: string;
  score: string;
  overs: string;
  wickets?: number;
  leadOrTrail?: string;
}

export interface CricketMatch {
  id: string;
  title: string;
  series: string;
  format: MatchFormat;
  status: MatchStatus;
  matchNum: string;
  venue: string;
  startTime: string;
  statusText: string;
  statusColor?: string;
  team1: TeamScore;
  team2: TeamScore;
  toss: string;
  battingFirst: string;
  target?: number;
  crr: string;
  rrr?: string;
  currentPartnership: {
    runs: number;
    balls: number;
  };
  lastWicket: string;
  recentBalls: Array<{
    run: string;
    type: 'normal' | 'four' | 'six' | 'wicket' | 'extra';
  }>;
  activeBatsmen: BatsmanStats[];
  activeBowlers: BowlerStats[];
  commentary: BallCommentary[];
  winProbability: {
    team1: number;
    team2: number;
  };
  scorecard: {
    team1Innings: {
      teamName: string;
      total: string;
      overs: string;
      batting: BatsmanStats[];
      bowling: BowlerStats[];
      extras: string;
    };
    team2Innings?: {
      teamName: string;
      total: string;
      overs: string;
      batting: BatsmanStats[];
      bowling: BowlerStats[];
      extras: string;
    };
  };
  fantasy: {
    pitchReport: string;
    weatherReport: string;
    averageScore: number;
    bestSuitedFor: 'Pace Bowlers' | 'Spinners' | 'Batting Paradise' | 'Balanced';
    captainChoices: string[];
    viceCaptainChoices: string[];
    expertTeam: FantasyPlayer[];
  };
  playingXI: {
    team1: Array<{ name: string; role: string; isCaptain?: boolean; isKeeper?: boolean }>;
    team2: Array<{ name: string; role: string; isCaptain?: boolean; isKeeper?: boolean }>;
  };
  matchInfo: {
    date: string;
    time: string;
    umpires: string;
    thirdUmpire: string;
    referee: string;
    venueCapacity: string;
  };
}

export interface CricketNews {
  id: string;
  title: string;
  summary: string;
  timeAgo: string;
  category: string;
  imageUrl: string;
  readTime: string;
  author: string;
  relatedMatch?: string;
}

export interface TournamentStanding {
  pos: number;
  team: string;
  shortName: string;
  flag: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  nr: number;
  pts: number;
  nrr: string;
  form: Array<'W' | 'L' | 'D' | 'NR'>;
}

export interface PlayerRanking {
  rank: number;
  name: string;
  team: string;
  rating: number;
  trend: 'up' | 'down' | 'same';
}
