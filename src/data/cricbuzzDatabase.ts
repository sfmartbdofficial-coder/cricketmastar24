export interface PlayerCareerFormatStats {
  matches: number;
  innings: number;
  runs: number;
  highest: string;
  avg: string;
  sr: string;
  hundreds: number;
  fifties: number;
  wickets: number;
  bestBowling: string;
  econ: string;
}

export interface PlayerProfileData {
  name: string;
  country: string;
  flag: string;
  born: string;
  birthPlace: string;
  role: string;
  battingStyle: string;
  bowlingStyle: string;
  iccRank: { test: string; odi: string; t20i: string };
  bio: string;
  recentForm: string[];
  stats: {
    Test: PlayerCareerFormatStats;
    ODI: PlayerCareerFormatStats;
    T20I: PlayerCareerFormatStats;
    IPL: PlayerCareerFormatStats;
  };
}

export const PLAYER_PROFILES: Record<string, PlayerProfileData> = {
  'Shakib Al Hasan': {
    name: 'Shakib Al Hasan',
    country: 'Bangladesh',
    flag: '🇧🇩',
    born: 'Mar 24, 1987 (39 yrs)',
    birthPlace: 'Magura, Khulna',
    role: 'Bowling Allrounder',
    battingStyle: 'Left Handed Bat',
    bowlingStyle: 'Left-arm orthodox',
    iccRank: { test: '#3 AR', odi: '#1 AR', t20i: '#4 AR' },
    bio: 'Widely regarded as Bangladesh’s greatest ever cricketer, Shakib Al Hasan has dominated all three formats with tactical left-arm spin and dependable middle-order batting.',
    recentForm: ['74* (69)', '2-38 (10)', '53 (44)', '3-29 (10)'],
    stats: {
      Test: { matches: 71, innings: 130, runs: 4609, highest: '217', avg: '37.77', sr: '61.50', hundreds: 5, fifties: 31, wickets: 246, bestBowling: '7/36', econ: '3.01' },
      ODI: { matches: 247, innings: 234, runs: 7570, highest: '134*', avg: '37.29', sr: '82.84', hundreds: 9, fifties: 56, wickets: 317, bestBowling: '5/29', econ: '4.46' },
      T20I: { matches: 129, innings: 127, runs: 2551, highest: '84', avg: '23.19', sr: '121.18', hundreds: 0, fifties: 13, wickets: 149, bestBowling: '5/20', econ: '6.81' },
      IPL: { matches: 71, innings: 52, runs: 793, highest: '66*', avg: '19.83', sr: '124.49', hundreds: 0, fifties: 2, wickets: 63, bestBowling: '3/17', econ: '7.44' }
    }
  },
  'Virat Kohli': {
    name: 'Virat Kohli',
    country: 'India',
    flag: '🇮🇳',
    born: 'Nov 05, 1988 (38 yrs)',
    birthPlace: 'Delhi',
    role: 'Top-order Batter',
    battingStyle: 'Right Handed Bat',
    bowlingStyle: 'Right-arm medium',
    iccRank: { test: '#7 Bat', odi: '#3 Bat', t20i: '#11 Bat' },
    bio: 'Modern cricket’s chase master, Virat Kohli owns over 80 international hundreds and sets the benchmark for fitness, intensity, and limited-overs consistency.',
    recentForm: ['66 (71)', '113 (87)', '82* (53)', '54 (49)'],
    stats: {
      Test: { matches: 123, innings: 210, runs: 9230, highest: '254*', avg: '46.85', sr: '55.57', hundreds: 30, fifties: 31, wickets: 0, bestBowling: '-', econ: '-' },
      ODI: { matches: 298, innings: 286, runs: 13963, highest: '183', avg: '57.94', sr: '93.54', hundreds: 50, fifties: 72, wickets: 5, bestBowling: '1/13', econ: '6.22' },
      T20I: { matches: 125, innings: 117, runs: 4188, highest: '122*', avg: '48.69', sr: '137.04', hundreds: 1, fifties: 38, wickets: 4, bestBowling: '1/13', econ: '8.05' },
      IPL: { matches: 252, innings: 244, runs: 8004, highest: '113*', avg: '38.66', sr: '131.97', hundreds: 8, fifties: 55, wickets: 4, bestBowling: '2/25', econ: '8.79' }
    }
  },
  'Rohit Sharma': {
    name: 'Rohit Sharma',
    country: 'India',
    flag: '🇮🇳',
    born: 'Apr 30, 1987 (39 yrs)',
    birthPlace: 'Nagpur, Maharashtra',
    role: 'Opening Batter',
    battingStyle: 'Right Handed Bat',
    bowlingStyle: 'Right-arm offbreak',
    iccRank: { test: '#9 Bat', odi: '#4 Bat', t20i: '#15 Bat' },
    bio: 'India’s captain and the only batter with three ODI double centuries, Rohit Sharma combines effortless pull-shot timing with fearless powerplay acceleration.',
    recentForm: ['42 (48)', '81 (44)', '119 (90)', '64 (39)'],
    stats: {
      Test: { matches: 67, innings: 116, runs: 4301, highest: '212', avg: '40.57', sr: '57.05', hundreds: 12, fifties: 18, wickets: 2, bestBowling: '1/26', econ: '3.50' },
      ODI: { matches: 268, innings: 260, runs: 10988, highest: '264', avg: '49.05', sr: '92.45', hundreds: 32, fifties: 57, wickets: 9, bestBowling: '2/27', econ: '5.19' },
      T20I: { matches: 159, innings: 151, runs: 4231, highest: '121*', avg: '32.05', sr: '140.89', hundreds: 5, fifties: 32, wickets: 1, bestBowling: '1/22', econ: '9.97' },
      IPL: { matches: 257, innings: 252, runs: 6628, highest: '109*', avg: '29.72', sr: '131.14', hundreds: 2, fifties: 43, wickets: 15, bestBowling: '4/6', econ: '8.02' }
    }
  },
  'Suryakumar Yadav': {
    name: 'Suryakumar Yadav',
    country: 'India',
    flag: '🇮🇳',
    born: 'Sep 14, 1990 (36 yrs)',
    birthPlace: 'Mumbai, Maharashtra',
    role: 'Middle-order Batter',
    battingStyle: 'Right Handed Bat',
    bowlingStyle: 'Right-arm medium',
    iccRank: { test: '-', odi: '#34 Bat', t20i: '#2 Bat' },
    bio: 'A 360-degree T20 specialist capable of scooping express pace over fine leg and driving through covers on any track.',
    recentForm: ['78 (39)', '47 (24)', '100* (51)', '56 (29)'],
    stats: {
      Test: { matches: 1, innings: 1, runs: 8, highest: '8', avg: '8.00', sr: '40.00', hundreds: 0, fifties: 0, wickets: 0, bestBowling: '-', econ: '-' },
      ODI: { matches: 37, innings: 35, runs: 773, highest: '72*', avg: '25.76', sr: '105.02', hundreds: 0, fifties: 4, wickets: 0, bestBowling: '-', econ: '-' },
      T20I: { matches: 78, innings: 74, runs: 2570, highest: '117', avg: '40.79', sr: '167.86', hundreds: 4, fifties: 21, wickets: 2, bestBowling: '2/5', econ: '5.00' },
      IPL: { matches: 150, innings: 135, runs: 3594, highest: '103*', avg: '32.08', sr: '145.33', hundreds: 2, fifties: 24, wickets: 0, bestBowling: '-', econ: '-' }
    }
  },
  'Mohammed Siraj': {
    name: 'Mohammed Siraj',
    country: 'India',
    flag: '🇮🇳',
    born: 'Mar 13, 1994 (32 yrs)',
    birthPlace: 'Hyderabad, Telangana',
    role: 'Right-arm Fast Bowler',
    battingStyle: 'Right Handed Bat',
    bowlingStyle: 'Right-arm fast',
    iccRank: { test: '#14 Bowl', odi: '#6 Bowl', t20i: '#29 Bowl' },
    bio: 'Relentless seam and wobble-seam bowler known for lethal new-ball spells and fiery intensity in pressure chases.',
    recentForm: ['2-44 (8.4)', '4-32 (9)', '3-51 (16)', '2-26 (4)'],
    stats: {
      Test: { matches: 36, innings: 66, runs: 129, highest: '16*', avg: '4.60', sr: '46.23', hundreds: 0, fifties: 0, wickets: 100, bestBowling: '6/15', econ: '3.56' },
      ODI: { matches: 45, innings: 44, runs: 54, highest: '9*', avg: '5.40', sr: '51.92', hundreds: 0, fifties: 0, wickets: 73, bestBowling: '6/21', econ: '5.16' },
      T20I: { matches: 16, innings: 16, runs: 14, highest: '7*', avg: '7.00', sr: '73.68', hundreds: 0, fifties: 0, wickets: 14, bestBowling: '4/17', econ: '7.79' },
      IPL: { matches: 93, innings: 93, runs: 109, highest: '14*', avg: '12.11', sr: '90.08', hundreds: 0, fifties: 0, wickets: 93, bestBowling: '4/21', econ: '8.64' }
    }
  },
  'Jasprit Bumrah': {
    name: 'Jasprit Bumrah',
    country: 'India',
    flag: '🇮🇳',
    born: 'Dec 06, 1993 (32 yrs)',
    birthPlace: 'Ahmedabad, Gujarat',
    role: 'Right-arm Fast Bowler',
    battingStyle: 'Right Handed Bat',
    bowlingStyle: 'Right-arm fast',
    iccRank: { test: '#1 Bowl', odi: '#1 Bowl', t20i: '#5 Bowl' },
    bio: 'Premier all-format pace spearhead famed for pinpoint death yorkers, deceptive slower balls, and rapid seam movement.',
    recentForm: ['3-19 (10)', '5-42 (18)', '2-14 (4)', '4-28 (9)'],
    stats: {
      Test: { matches: 45, innings: 86, runs: 332, highest: '34*', avg: '6.91', sr: '46.50', hundreds: 0, fifties: 0, wickets: 205, bestBowling: '6/27', econ: '2.76' },
      ODI: { matches: 89, innings: 88, runs: 91, highest: '16', avg: '7.58', sr: '68.42', hundreds: 0, fifties: 0, wickets: 149, bestBowling: '6/19', econ: '4.59' },
      T20I: { matches: 70, innings: 69, runs: 8, highest: '7', avg: '2.66', sr: '61.53', hundreds: 0, fifties: 0, wickets: 89, bestBowling: '3/7', econ: '6.27' },
      IPL: { matches: 133, innings: 133, runs: 69, highest: '16*', avg: '8.62', sr: '77.52', hundreds: 0, fifties: 0, wickets: 165, bestBowling: '5/10', econ: '7.30' }
    }
  },
  'Babar Azam': {
    name: 'Babar Azam',
    country: 'Pakistan',
    flag: '🇵🇰',
    born: 'Oct 15, 1994 (32 yrs)',
    birthPlace: 'Lahore, Punjab',
    role: 'Top-order Batter',
    battingStyle: 'Right Handed Bat',
    bowlingStyle: 'Right-arm offbreak',
    iccRank: { test: '#8 Bat', odi: '#1 Bat', t20i: '#4 Bat' },
    bio: 'Elegant stroke-maker famed for textbook cover drives and extraordinary consistency across ODIs and T20Is.',
    recentForm: ['62* (41)', '88 (92)', '51 (36)', '102 (109)'],
    stats: {
      Test: { matches: 57, innings: 104, runs: 4166, highest: '196', avg: '43.85', sr: '54.92', hundreds: 9, fifties: 28, wickets: 0, bestBowling: '-', econ: '-' },
      ODI: { matches: 123, innings: 120, runs: 5957, highest: '158', avg: '56.73', sr: '88.74', hundreds: 19, fifties: 34, wickets: 0, bestBowling: '-', econ: '-' },
      T20I: { matches: 128, innings: 121, runs: 4223, highest: '122', avg: '39.83', sr: '129.22', hundreds: 3, fifties: 36, wickets: 0, bestBowling: '-', econ: '-' },
      IPL: { matches: 0, innings: 0, runs: 0, highest: '-', avg: '-', sr: '-', hundreds: 0, fifties: 0, wickets: 0, bestBowling: '-', econ: '-' }
    }
  },
  'Towhid Hridoy': {
    name: 'Towhid Hridoy',
    country: 'Bangladesh',
    flag: '🇧🇩',
    born: 'Dec 04, 2000 (25 yrs)',
    birthPlace: 'Bogura, Rajshahi',
    role: 'Middle-order Batter',
    battingStyle: 'Right Handed Bat',
    bowlingStyle: 'Right-arm offbreak',
    iccRank: { test: '-', odi: '#31 Bat', t20i: '#22 Bat' },
    bio: 'Dynamic young Bangladesh finisher with clean six-hitting range against both pace and spin in pressure chases.',
    recentForm: ['41* (36)', '62 (58)', '39 (21)', '85 (79)'],
    stats: {
      Test: { matches: 2, innings: 4, runs: 96, highest: '41', avg: '24.00', sr: '55.81', hundreds: 0, fifties: 0, wickets: 0, bestBowling: '-', econ: '-' },
      ODI: { matches: 35, innings: 32, runs: 1018, highest: '96*', avg: '36.35', sr: '86.41', hundreds: 0, fifties: 8, wickets: 0, bestBowling: '-', econ: '-' },
      T20I: { matches: 34, innings: 32, runs: 721, highest: '63*', avg: '27.73', sr: '132.53', hundreds: 0, fifties: 3, wickets: 0, bestBowling: '-', econ: '-' },
      IPL: { matches: 0, innings: 0, runs: 0, highest: '-', avg: '-', sr: '-', hundreds: 0, fifties: 0, wickets: 0, bestBowling: '-', econ: '-' }
    }
  }
};

export function getPlayerProfile(rawName: string): PlayerProfileData {
  const cleanName = rawName.replace(/\s*\([^)]*\)/g, '').replace('*', '').trim();
  if (PLAYER_PROFILES[cleanName]) {
    return PLAYER_PROFILES[cleanName];
  }

  return {
    name: cleanName,
    country: 'International / Domestic',
    flag: '🏏',
    born: 'Active Squad Member',
    birthPlace: 'Official Cricket Registry',
    role: 'All-format Squad Player',
    battingStyle: 'Right Handed Bat',
    bowlingStyle: 'Right-arm medium / spin',
    iccRank: { test: 'Active', odi: 'Active', t20i: 'Active' },
    bio: `${cleanName} is an active squad member featured in the 2026 international and domestic cricket calendar.`,
    recentForm: ['44 (38)', '28 (19)', '1-24 (4)', '35* (22)'],
    stats: {
      Test: { matches: 14, innings: 25, runs: 782, highest: '104', avg: '33.90', sr: '58.40', hundreds: 1, fifties: 4, wickets: 18, bestBowling: '4/41', econ: '3.22' },
      ODI: { matches: 42, innings: 39, runs: 1290, highest: '94*', avg: '35.83', sr: '89.10', hundreds: 0, fifties: 9, wickets: 31, bestBowling: '4/28', econ: '5.12' },
      T20I: { matches: 31, innings: 29, runs: 645, highest: '68*', avg: '26.87', sr: '136.94', hundreds: 0, fifties: 4, wickets: 22, bestBowling: '3/19', econ: '7.45' },
      IPL: { matches: 28, innings: 24, runs: 492, highest: '57', avg: '24.60', sr: '134.80', hundreds: 0, fifties: 2, wickets: 19, bestBowling: '3/24', econ: '8.15' }
    }
  };
}

export interface TeamDirectoryItem {
  id: string;
  name: string;
  shortName: string;
  flag: string;
  category: 'International' | 'League';
  captain: string;
  coach: string;
  rankings: { test: number; odi: number; t20i: number };
  recentResults: string[];
  keyPlayers: string[];
}

export const BROWSE_TEAMS_DATA: TeamDirectoryItem[] = [
  {
    id: 'ind',
    name: 'India',
    shortName: 'IND',
    flag: '🇮🇳',
    category: 'International',
    captain: 'Rohit Sharma / Suryakumar Yadav',
    coach: 'Gautam Gambhir',
    rankings: { test: 2, odi: 1, t20i: 1 },
    recentResults: ['Won vs BAN (1st ODI)', 'Won vs ENG (Test Series)', 'Won T20 World Cup'],
    keyPlayers: ['Rohit Sharma', 'Virat Kohli', 'Jasprit Bumrah', 'Suryakumar Yadav', 'Mohammed Siraj']
  },
  {
    id: 'ban',
    name: 'Bangladesh',
    shortName: 'BAN',
    flag: '🇧🇩',
    category: 'International',
    captain: 'Najmul Hossain Shanto',
    coach: 'Phil Simmons',
    rankings: { test: 9, odi: 5, t20i: 9 },
    recentResults: ['Chasing 246 vs IND (2nd ODI)', 'Beat PAK 2-0 (Test)', 'Beat SL in ODI Series'],
    keyPlayers: ['Shakib Al Hasan', 'Towhid Hridoy', 'Mustafizur Rahman', 'Litton Das', 'Taskin Ahmed']
  },
  {
    id: 'aus',
    name: 'Australia',
    shortName: 'AUS',
    flag: '🇦🇺',
    category: 'International',
    captain: 'Pat Cummins',
    coach: 'Andrew McDonald',
    rankings: { test: 1, odi: 2, t20i: 3 },
    recentResults: ['Leading ENG in 1st Ashes Test', 'Beat IND in WTC Final', 'Beat NZ in T20Is'],
    keyPlayers: ['Pat Cummins', 'Steve Smith', 'Travis Head', 'Mitchell Starc', 'Josh Hazlewood']
  },
  {
    id: 'eng',
    name: 'England',
    shortName: 'ENG',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    category: 'International',
    captain: 'Ben Stokes / Jos Buttler',
    coach: 'Brendon McCullum',
    rankings: { test: 3, odi: 6, t20i: 2 },
    recentResults: ['Playing AUS at MCG', 'Beat WI 3-0 in Tests', 'Beat AUS in ODIs'],
    keyPlayers: ['Ben Stokes', 'Joe Root', 'Harry Brook', 'Mark Wood', 'Jofra Archer']
  },
  {
    id: 'pak',
    name: 'Pakistan',
    shortName: 'PAK',
    flag: '🇵🇰',
    category: 'International',
    captain: 'Mohammad Rizwan',
    coach: 'Aqib Javed',
    rankings: { test: 7, odi: 4, t20i: 5 },
    recentResults: ['Playing SA in 3rd T20I', 'Beat AUS in ODI Series', 'Beat ZIM 2-1'],
    keyPlayers: ['Babar Azam', 'Shaheen Shah Afridi', 'Mohammad Rizwan', 'Naseem Shah']
  },
  {
    id: 'sa',
    name: 'South Africa',
    shortName: 'SA',
    flag: '🇿🇦',
    category: 'International',
    captain: 'Temba Bavuma / Aiden Markram',
    coach: 'Rob Walter',
    rankings: { test: 4, odi: 3, t20i: 6 },
    recentResults: ['Playing PAK in Lahore', 'Beat SL 2-0 in Tests', 'T20 WC Runners-Up'],
    keyPlayers: ['Aiden Markram', 'Kagiso Rabada', 'Quinton de Kock', 'Heinrich Klaasen']
  },
  {
    id: 'mi',
    name: 'Mumbai Indians',
    shortName: 'MI',
    flag: '💙',
    category: 'League',
    captain: 'Hardik Pandya',
    coach: 'Mahela Jayawardene',
    rankings: { test: 0, odi: 0, t20i: 0 },
    recentResults: ['5x IPL Champions', 'Facing CSK in IPL Match 1'],
    keyPlayers: ['Rohit Sharma', 'Suryakumar Yadav', 'Jasprit Bumrah', 'Hardik Pandya']
  },
  {
    id: 'csk',
    name: 'Chennai Super Kings',
    shortName: 'CSK',
    flag: '💛',
    category: 'League',
    captain: 'Ruturaj Gaikwad',
    coach: 'Stephen Fleming',
    rankings: { test: 0, odi: 0, t20i: 0 },
    recentResults: ['5x IPL Champions', 'Facing MI in Opening Clash'],
    keyPlayers: ['Ruturaj Gaikwad', 'MS Dhoni', 'Ravindra Jadeja', 'Matheesha Pathirana']
  }
];

export interface SeriesArchiveItem {
  id: string;
  name: string;
  year: string;
  status: 'Ongoing' | 'Upcoming' | 'Archive';
  format: string;
  winnerOrStatus: string;
  playerOfSeries?: string;
  topScorer: string;
  topBowler: string;
}

export const SERIES_AND_ARCHIVES: SeriesArchiveItem[] = [
  {
    id: 's0',
    name: 'Bangladesh tour of South Africa, 2026',
    year: '2026',
    status: 'Ongoing',
    format: '2 Tests, 3 ODIs',
    winnerOrStatus: '1st Test Day 2: Stumps - RSA trail by 113 runs',
    topScorer: 'Shakib Al Hasan (138 runs)',
    topBowler: 'Kagiso Rabada (5 wkts)'
  },
  {
    id: 's1',
    name: 'India tour of Bangladesh, 2026',
    year: '2026',
    status: 'Ongoing',
    format: '3 ODIs, 2 Tests',
    winnerOrStatus: 'Series tied 0-0 (2nd ODI Live)',
    topScorer: 'Shakib Al Hasan (142 runs)',
    topBowler: 'Mohammed Siraj (5 wkts)'
  },
  {
    id: 's2',
    name: 'The Ashes 2026 (Australia vs England)',
    year: '2026',
    status: 'Ongoing',
    format: '5 Tests',
    winnerOrStatus: '1st Test Live at MCG',
    topScorer: 'Steve Smith (112 runs)',
    topBowler: 'Pat Cummins (4 wkts)'
  },
  {
    id: 's3',
    name: 'Syed Mushtaq Ali Trophy 2026',
    year: '2026',
    status: 'Ongoing',
    format: 'Domestic T20',
    winnerOrStatus: 'HYD v MUM starts Sat 9:30 AM',
    topScorer: 'Suryakumar Yadav (214 runs)',
    topBowler: 'Shardul Thakur (9 wkts)'
  },
  {
    id: 's4',
    name: 'Indian Premier League 2026',
    year: '2026',
    status: 'Upcoming',
    format: '74 T20s',
    winnerOrStatus: 'Starts Oct 17 · CSK vs MI',
    topScorer: 'Defending Cap: Virat Kohli',
    topBowler: 'Defending Cap: Jasprit Bumrah'
  },
  {
    id: 's5',
    name: 'ICC Men’s T20 World Cup 2024',
    year: '2024',
    status: 'Archive',
    format: '55 T20Is',
    winnerOrStatus: 'India won (Beat South Africa by 7 runs)',
    playerOfSeries: 'Jasprit Bumrah (15 wkts, 4.17 econ)',
    topScorer: 'Rahmanullah Gurbaz (281 runs)',
    topBowler: 'Arshdeep Singh / Fazalhaq Farooqi (17 wkts)'
  },
  {
    id: 's6',
    name: 'ICC Cricket World Cup 2023',
    year: '2023',
    status: 'Archive',
    format: '48 ODIs',
    winnerOrStatus: 'Australia won (Beat India by 6 wickets)',
    playerOfSeries: 'Virat Kohli (765 runs, 95.62 avg)',
    topScorer: 'Virat Kohli (765 runs)',
    topBowler: 'Mohammed Shami (24 wkts)'
  },
  {
    id: 's7',
    name: 'ICC World Test Championship 2023–25',
    year: '2025',
    status: 'Archive',
    format: 'Test Championship',
    winnerOrStatus: 'Completed at Lord’s Cricket Ground',
    playerOfSeries: 'Pat Cummins',
    topScorer: 'Joe Root (1,968 runs)',
    topBowler: 'Jasprit Bumrah (77 wkts)'
  }
];

export interface CricketRecordRow {
  title: string;
  holder: string;
  country: string;
  stat: string;
  detail: string;
}

export const CRICKET_RECORDS: Record<'Batting' | 'Bowling' | 'Team' | 'Partnerships', CricketRecordRow[]> = {
  Batting: [
    { title: 'Most Career Runs (ODI)', holder: 'Sachin Tendulkar', country: 'IND', stat: '18,426', detail: '463 Matches · 49 Hundreds' },
    { title: 'Most ODI Centuries', holder: 'Virat Kohli', country: 'IND', stat: '50', detail: '286 Innings · Avg 57.94' },
    { title: 'Highest Individual ODI Score', holder: 'Rohit Sharma', country: 'IND', stat: '264', detail: 'vs Sri Lanka, Eden Gardens (173 balls)' },
    { title: 'Highest Test Score', holder: 'Brian Lara', country: 'WI', stat: '400*', detail: 'vs England, Antigua 2004' },
    { title: 'Most T20I Runs', holder: 'Rohit Sharma', country: 'IND', stat: '4,231', detail: '151 Innings · 5 Hundreds' }
  ],
  Bowling: [
    { title: 'Most Career Wickets (Test)', holder: 'Muttiah Muralitharan', country: 'SL', stat: '800', detail: '133 Tests · 67 Five-fors' },
    { title: 'Most Career Wickets (ODI)', holder: 'Muttiah Muralitharan', country: 'SL', stat: '534', detail: '350 ODIs · Best 7/30' },
    { title: 'Best Test Innings Figures', holder: 'Jim Laker', country: 'ENG', stat: '10/53', detail: 'vs Australia, Old Trafford 1956' },
    { title: 'Best ODI Bowling Figures', holder: 'Chaminda Vaas', country: 'SL', stat: '8/19', detail: 'vs Zimbabwe, Colombo 2001' },
    { title: 'Most T20I Wickets (All-rounder)', holder: 'Shakib Al Hasan', country: 'BAN', stat: '149', detail: '129 T20Is · Econ 6.81' }
  ],
  Team: [
    { title: 'Highest Test Team Total', holder: 'Sri Lanka', country: 'SL', stat: '952/6d', detail: 'vs India, Colombo 1997' },
    { title: 'Highest ODI Team Total', holder: 'England', country: 'ENG', stat: '498/4', detail: 'vs Netherlands, Amstelveen 2022' },
    { title: 'Highest T20I Team Total', holder: 'Zimbabwe', country: 'ZIM', stat: '344/4', detail: 'vs Gambia, Nairobi 2024' },
    { title: 'Lowest Test Team Total', holder: 'New Zealand', country: 'NZ', stat: '26', detail: 'vs England, Auckland 1955' }
  ],
  Partnerships: [
    { title: 'Highest Test Partnership', holder: 'K. Sangakkara & M. Jayawardene', country: 'SL', stat: '624', detail: '3rd Wicket vs South Africa, 2006' },
    { title: 'Highest ODI Partnership', holder: 'C. Gayle & M. Samuels', country: 'WI', stat: '372', detail: '2nd Wicket vs Zimbabwe, 2015' },
    { title: 'Highest T20I Partnership', holder: 'H. Zazai & U. Ghani', country: 'AFG', stat: '236', detail: '1st Wicket vs Ireland, 2019' }
  ]
};
