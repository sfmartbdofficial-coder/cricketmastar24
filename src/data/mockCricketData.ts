import { CricketMatch, CricketNews, TournamentStanding, PlayerRanking } from '../types/cricket';

export const MATCHES_DATA: CricketMatch[] = [
  {
    id: 'bpl-khulna-dhaka-2026',
    title: 'Khulna vs Dhaka',
    series: 'BPL League',
    format: 'T20',
    status: 'live',
    matchNum: 'BPL League • 12th Match',
    venue: 'Sher-e-Bangla National Cricket Stadium, Dhaka',
    startTime: 'Live Now • 7:00 PM',
    statusText: 'Khulna need 26 runs in 18 balls',
    statusColor: 'text-[#16a34a]',
    team1: {
      name: 'Dhaka',
      shortName: 'Dhaka',
      flag: '🏏',
      score: '168/6',
      overs: '20.0',
      wickets: 6
    },
    team2: {
      name: 'Khulna',
      shortName: 'Khulna',
      flag: '🐯',
      score: '143/4',
      overs: '17.0',
      wickets: 4
    },
    toss: 'Dhaka won the toss and elected to bat',
    battingFirst: 'Dhaka',
    target: 169,
    crr: '8.41',
    rrr: '8.67',
    currentPartnership: {
      runs: 52,
      balls: 29
    },
    lastWicket: 'Afif Hossain c Tanzid b Mustafizur 31 (19b 3x4 1x6)',
    recentBalls: [
      { run: '1', type: 'normal' },
      { run: '4', type: 'four' },
      { run: '0', type: 'normal' },
      { run: '6', type: 'six' },
      { run: '1', type: 'normal' },
      { run: '2', type: 'normal' }
    ],
    activeBatsmen: [
      {
        name: 'Mehidy Hasan Miraz',
        runs: 54,
        balls: 33,
        fours: 6,
        sixes: 2,
        strikeRate: 163.64,
        isStriker: true
      },
      {
        name: 'Mahidul Islam Ankon',
        runs: 24,
        balls: 15,
        fours: 2,
        sixes: 1,
        strikeRate: 160.0,
        isStriker: false
      }
    ],
    activeBowlers: [
      {
        name: 'Mustafizur Rahman',
        overs: '3.0',
        maidens: 0,
        runs: 22,
        wickets: 2,
        economy: 7.33,
        isBowlingNow: true
      },
      {
        name: 'Taskin Ahmed',
        overs: '3.0',
        maidens: 0,
        runs: 27,
        wickets: 1,
        economy: 9.0,
        isBowlingNow: false
      }
    ],
    commentary: [
      {
        id: 'c-bpl-17.0',
        over: '17.0',
        ballNumber: 6,
        runs: 2,
        bowler: 'Mustafizur Rahman',
        batsman: 'Mehidy Hasan Miraz',
        text: '17.0 - 2 runs, smartly tucked into deep mid-wicket gap! Khulna stay right in control.',
        tag: 'SINGLE',
        timestamp: 'Just now'
      },
      {
        id: 'c-bpl-16.5',
        over: '16.5',
        ballNumber: 5,
        runs: 1,
        bowler: 'Mustafizur Rahman',
        batsman: 'Mahidul Islam Ankon',
        text: 'Guided down to third man for a comfortable single.',
        tag: 'SINGLE',
        timestamp: '1 min ago'
      },
      {
        id: 'c-bpl-16.4',
        over: '16.4',
        ballNumber: 4,
        runs: 6,
        bowler: 'Mustafizur Rahman',
        batsman: 'Mehidy Hasan Miraz',
        text: 'SIX! Clean hit straight down the ground! Big momentum swing for Khulna.',
        tag: 'SIX',
        timestamp: '2 mins ago'
      },
      {
        id: 'c-bpl-16.2',
        over: '16.2',
        ballNumber: 2,
        runs: 4,
        bowler: 'Mustafizur Rahman',
        batsman: 'Mehidy Hasan Miraz',
        text: 'FOUR! Crisp drive through extra cover for four runs!',
        tag: 'FOUR',
        timestamp: '3 mins ago'
      }
    ],
    winProbability: {
      team1: 32,
      team2: 68
    },
    scorecard: {
      team1Innings: {
        teamName: 'Dhaka 1st Innings',
        total: '168/6 (20.0 Overs)',
        overs: '20.0',
        extras: '8 (w 6, lb 2)',
        batting: [
          { name: 'Litton Das (c)', runs: 48, balls: 32, fours: 6, sixes: 1, strikeRate: 150.0, outDesc: 'c Ankon b Nasum' },
          { name: 'Tanzid Hasan', runs: 36, balls: 24, fours: 4, sixes: 2, strikeRate: 150.0, outDesc: 'b Hasan Mahmud' },
          { name: 'Sabbir Rahman', runs: 29, balls: 22, fours: 3, sixes: 1, strikeRate: 131.82, outDesc: 'c Miraz b Abu Hider' },
          { name: 'Thisara Perera', runs: 31, balls: 18, fours: 2, sixes: 3, strikeRate: 172.22, outDesc: 'not out' }
        ],
        bowling: [
          { name: 'Hasan Mahmud', overs: '4.0', maidens: 0, runs: 31, wickets: 2, economy: 7.75 },
          { name: 'Nasum Ahmed', overs: '4.0', maidens: 0, runs: 29, wickets: 2, economy: 7.25 },
          { name: 'Abu Hider', overs: '4.0', maidens: 0, runs: 36, wickets: 1, economy: 9.0 }
        ]
      },
      team2Innings: {
        teamName: 'Khulna 1st Innings',
        total: '143/4 (17.0 Overs)',
        overs: '17.0',
        extras: '7 (w 5, lb 2)',
        batting: [
          { name: 'Naim Sheikh', runs: 28, balls: 19, fours: 4, sixes: 1, strikeRate: 147.37, outDesc: 'b Taskin' },
          { name: 'Afif Hossain', runs: 31, balls: 19, fours: 3, sixes: 1, strikeRate: 163.16, outDesc: 'c Tanzid b Mustafizur' },
          { name: 'Mehidy Hasan Miraz (c)', runs: 54, balls: 33, fours: 6, sixes: 2, strikeRate: 163.64, isStriker: true },
          { name: 'Mahidul Islam Ankon (wk)', runs: 24, balls: 15, fours: 2, sixes: 1, strikeRate: 160.0, isStriker: false }
        ],
        bowling: [
          { name: 'Taskin Ahmed', overs: '3.0', maidens: 0, runs: 27, wickets: 1, economy: 9.0 },
          { name: 'Mustafizur Rahman', overs: '3.0', maidens: 0, runs: 22, wickets: 2, economy: 7.33, isBowlingNow: true },
          { name: 'Mosaddek Hossain', overs: '4.0', maidens: 0, runs: 33, wickets: 1, economy: 8.25 }
        ]
      }
    },
    fantasy: {
      pitchReport: 'Mirpur evening track offers crisp bounce for batters and helpful slower balls at the death.',
      weatherReport: '24°C, Clear night sky with mild dew.',
      averageScore: 162,
      bestSuitedFor: 'Balanced',
      captainChoices: ['Mehidy Hasan Miraz', 'Litton Das', 'Mustafizur Rahman'],
      viceCaptainChoices: ['Afif Hossain', 'Tanzid Hasan'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Litton Das', role: 'Wicketkeeper Batter', isCaptain: true, isKeeper: true },
        { name: 'Tanzid Hasan', role: 'Opening Batter' },
        { name: 'Sabbir Rahman', role: 'Middle-order Batter' },
        { name: 'Mosaddek Hossain', role: 'All-rounder' },
        { name: 'Thisara Perera', role: 'All-rounder' },
        { name: 'Riyad Hossain', role: 'All-rounder' },
        { name: 'Taskin Ahmed', role: 'Fast Bowler' },
        { name: 'Mustafizur Rahman', role: 'Fast Bowler' },
        { name: 'Mukidul Islam', role: 'Fast Bowler' },
        { name: 'Nazmul Apu', role: 'Spin Bowler' },
        { name: 'Aliss Al Islam', role: 'Spin Bowler' }
      ],
      team2: [
        { name: 'Naim Sheikh', role: 'Opening Batter' },
        { name: 'Mehidy Hasan Miraz', role: 'All-rounder', isCaptain: true },
        { name: 'Afif Hossain', role: 'Middle-order Batter' },
        { name: 'Mahidul Islam Ankon', role: 'Wicketkeeper Batter', isKeeper: true },
        { name: 'Mohammad Nawaz', role: 'All-rounder' },
        { name: 'Ziaur Rahman', role: 'All-rounder' },
        { name: 'Imrul Kayes', role: 'Batter' },
        { name: 'Shamim Hossain', role: 'All-rounder' },
        { name: 'Hasan Mahmud', role: 'Fast Bowler' },
        { name: 'Nasum Ahmed', role: 'Spin Bowler' },
        { name: 'Abu Hider', role: 'Fast Bowler' }
      ]
    },
    matchInfo: {
      date: 'Live BPL Match',
      time: '7:00 PM Local',
      umpires: 'Sharfuddoula, Gazi Sohel',
      thirdUmpire: 'Tanvir Ahmed',
      referee: 'Neeyamur Rashid',
      venueCapacity: '26,000'
    }
  },
  {
    id: 'bpl-dhaka-sylhet-2026',
    title: 'Dhaka vs Sylhet',
    series: 'BPL League',
    format: 'T20',
    status: 'live',
    matchNum: 'BPL League • Live',
    venue: 'Sylhet International Cricket Stadium, Sylhet',
    startTime: 'Live Now • 2:30 PM',
    statusText: 'Dhaka batting strongly — 133-3 (13.5 Overs)',
    statusColor: 'text-[#16a34a]',
    team1: {
      name: 'Dhaka',
      shortName: 'Dhaka',
      flag: '🏏',
      score: '133/3',
      overs: '13.5',
      wickets: 3
    },
    team2: {
      name: 'Sylhet',
      shortName: 'Sylhet',
      flag: '⚡',
      score: 'Yet to Bat',
      overs: '0.0',
      wickets: 0
    },
    toss: 'Dhaka won the toss and elected to bat',
    battingFirst: 'Dhaka',
    crr: '9.61',
    currentPartnership: {
      runs: 64,
      balls: 37
    },
    lastWicket: 'Tanzid Hasan c Zakir b Abbas 28 (17b 4x4 1x6)',
    recentBalls: [
      { run: '1', type: 'normal' },
      { run: '0', type: 'normal' },
      { run: '4', type: 'four' },
      { run: '2', type: 'normal' },
      { run: '6', type: 'six' },
      { run: '0', type: 'normal' }
    ],
    activeBatsmen: [
      {
        name: 'Najmul Hossain Shanto',
        runs: 30,
        balls: 13,
        fours: 3,
        sixes: 2,
        strikeRate: 230.77,
        isStriker: true
      },
      {
        name: 'Shakib Al Hasan',
        runs: 26,
        balls: 16,
        fours: 3,
        sixes: 1,
        strikeRate: 162.5,
        isStriker: false
      }
    ],
    activeBowlers: [
      {
        name: 'Abbas Afridi',
        overs: '3.4',
        maidens: 0,
        runs: 7,
        wickets: 1,
        economy: 1.91,
        isBowlingNow: true
      },
      {
        name: 'Tanzim Hasan Sakib',
        overs: '3.0',
        maidens: 0,
        runs: 29,
        wickets: 1,
        economy: 9.67,
        isBowlingNow: false
      }
    ],
    commentary: [
      {
        id: 'c-ds-13.5',
        over: '13.5',
        ballNumber: 5,
        runs: 0,
        bowler: 'Abbas Afridi',
        batsman: 'Najmul Hossain Shanto',
        text: '13.5 - Good length slower cutter outside off, Shanto defends watchfully.',
        tag: 'DOT',
        timestamp: 'Just now'
      },
      {
        id: 'c-ds-13.4',
        over: '13.4',
        ballNumber: 4,
        runs: 6,
        bowler: 'Abbas Afridi',
        batsman: 'Najmul Hossain Shanto',
        text: 'SIX! Huge hit over deep mid-wicket! Shanto timing it cleanly.',
        tag: 'SIX',
        timestamp: '1 min ago'
      }
    ],
    winProbability: {
      team1: 92,
      team2: 8
    },
    scorecard: {
      team1Innings: {
        teamName: 'Dhaka 1st Innings',
        total: '133/3 (13.5 Overs)',
        overs: '13.5',
        extras: '6 (w 4, lb 2)',
        batting: [
          { name: 'Litton Das', runs: 38, balls: 24, fours: 5, sixes: 1, strikeRate: 158.33, outDesc: 'b Tanzim' },
          { name: 'Tanzid Hasan', runs: 28, balls: 17, fours: 4, sixes: 1, strikeRate: 164.71, outDesc: 'c Zakir b Abbas' },
          { name: 'Sabbir Rahman', runs: 5, balls: 7, fours: 0, sixes: 0, strikeRate: 71.43, outDesc: 'lbw b Tipu' },
          { name: 'Najmul Hossain Shanto', runs: 30, balls: 13, fours: 3, sixes: 2, strikeRate: 230.77, isStriker: true },
          { name: 'Shakib Al Hasan', runs: 26, balls: 16, fours: 3, sixes: 1, strikeRate: 162.5, isStriker: false }
        ],
        bowling: [
          { name: 'Abbas Afridi', overs: '3.4', maidens: 0, runs: 7, wickets: 1, economy: 1.91, isBowlingNow: true },
          { name: 'Tanzim Hasan Sakib', overs: '3.0', maidens: 0, runs: 29, wickets: 1, economy: 9.67 }
        ]
      },
      team2Innings: {
        teamName: 'Sylhet 1st Innings',
        total: 'Yet to Bat',
        overs: '0.0',
        extras: '0',
        batting: [],
        bowling: []
      }
    },
    fantasy: {
      pitchReport: 'Sylhet offers pace and bounce for batters with brisk outfield.',
      weatherReport: '26°C, Pleasant afternoon.',
      averageScore: 172,
      bestSuitedFor: 'Batting Paradise',
      captainChoices: ['Najmul Hossain Shanto', 'Shakib Al Hasan', 'Abbas Afridi'],
      viceCaptainChoices: ['Litton Das', 'Zakir Hasan'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Litton Das', role: 'Wicketkeeper Batter', isKeeper: true },
        { name: 'Tanzid Hasan', role: 'Opening Batter' },
        { name: 'Sabbir Rahman', role: 'Top-order Batter' },
        { name: 'Najmul Hossain Shanto', role: 'Batter', isCaptain: true },
        { name: 'Shakib Al Hasan', role: 'All-rounder' },
        { name: 'Towhid Hridoy', role: 'Middle-order Batter' },
        { name: 'Mahmudullah Riyad', role: 'All-rounder' },
        { name: 'Jaker Ali Anik', role: 'Wicketkeeper Batter' },
        { name: 'Mosaddek Hossain', role: 'All-rounder' },
        { name: 'Taskin Ahmed', role: 'Fast Bowler' },
        { name: 'Mustafizur Rahman', role: 'Fast Bowler' }
      ],
      team2: [
        { name: 'Zakir Hasan', role: 'Wicketkeeper Batter', isKeeper: true },
        { name: 'Rony Talukdar', role: 'Opening Batter' },
        { name: 'Ariful Haque', role: 'All-rounder', isCaptain: true },
        { name: 'Yasir Ali', role: 'Middle-order Batter' },
        { name: 'Abbas Afridi', role: 'Fast Bowler' },
        { name: 'Tanzim Hasan Sakib', role: 'Fast Bowler' },
        { name: 'Tipu Sultan', role: 'Spin Bowler' }
      ]
    },
    matchInfo: {
      date: 'Live BPL Match',
      time: '2:30 PM Local',
      umpires: 'Masudur Rahman, Tanvir Ahmed',
      thirdUmpire: 'Sharfuddoula',
      referee: 'Roquibul Hasan',
      venueCapacity: '18,500'
    }
  },
  {
    id: 'sa-ban-test-2026',
    title: 'Match 2, Bangladesh tour of South Africa',
    series: 'South Africa tour of Bangladesh, 2026',
    format: 'TEST',
    status: 'live',
    matchNum: 'Match 2, Bangladesh tour of South Africa',
    venue: 'Zahur Ahmed Chowdhury Stadium, Chattogram',
    startTime: '24th Nov, 02:00 pm',
    statusText: 'Tea Break : Day 2 - SA lead by 265 runs.',
    statusColor: 'text-[#16a34a]',
    team1: {
      name: 'South Africa',
      shortName: 'SA',
      flag: '🇿🇦',
      score: '356/5',
      overs: '78',
      wickets: 5,
      leadOrTrail: 'Lead by 265'
    },
    team2: {
      name: 'Bangladesh',
      shortName: 'BAN',
      flag: '🇧🇩',
      score: '91/10',
      overs: '33.3',
      wickets: 10
    },
    toss: 'South Africa won the toss and elected to bat',
    battingFirst: 'Bangladesh',
    crr: '4.56',
    currentPartnership: {
      runs: 88,
      balls: 112
    },
    lastWicket: 'David Bedingham c Litton b Taijul 58 (74b 7x4 1x6)',
    recentBalls: [
      { run: '0', type: 'normal' },
      { run: '4', type: 'four' },
      { run: '0', type: 'normal' },
      { run: '0', type: 'normal' },
      { run: '0', type: 'normal' },
      { run: '0', type: 'normal' }
    ],
    activeBatsmen: [
      {
        name: 'Aiden Markram',
        runs: 112,
        balls: 146,
        fours: 14,
        sixes: 2,
        strikeRate: 76.71,
        isStriker: true
      },
      {
        name: 'Wiaan Mulder',
        runs: 38,
        balls: 54,
        fours: 5,
        sixes: 0,
        strikeRate: 70.37,
        isStriker: false
      }
    ],
    activeBowlers: [
      {
        name: 'Taijul Islam',
        overs: '21.0',
        maidens: 3,
        runs: 88,
        wickets: 3,
        economy: 4.19,
        isBowlingNow: true
      },
      {
        name: 'Mehidy Hasan Miraz',
        overs: '16.0',
        maidens: 1,
        runs: 74,
        wickets: 1,
        economy: 4.63,
        isBowlingNow: false
      }
    ],
    commentary: [
      {
        id: 'c-sa-66.1',
        over: '66.1',
        ballNumber: 1,
        runs: 4,
        bowler: 'Taijul Islam',
        batsman: 'Aiden Markram',
        text: '66.1 - 4 runs, beautiful cover drive! Flighted outside off, Markram leans into it smoothly and threads the gap between cover and extra cover.',
        tag: 'FOUR',
        timestamp: 'Just now'
      },
      {
        id: 'c-sa-66.0',
        over: '66.0',
        ballNumber: 6,
        runs: 0,
        bowler: 'Mehidy Hasan Miraz',
        batsman: 'Wiaan Mulder',
        text: 'Defended solidly off the front foot. Clean end to the 66th over.',
        tag: 'DOT',
        timestamp: '1 min ago'
      },
      {
        id: 'c-sa-65.5',
        over: '65.5',
        ballNumber: 5,
        runs: 0,
        bowler: 'Mehidy Hasan Miraz',
        batsman: 'Wiaan Mulder',
        text: 'Turns sharply back in from off stump, Mulder watches closely and blocks into the leg side.',
        tag: 'DOT',
        timestamp: '2 mins ago'
      },
      {
        id: 'c-sa-65.4',
        over: '65.4',
        ballNumber: 4,
        runs: 0,
        bowler: 'Mehidy Hasan Miraz',
        batsman: 'Wiaan Mulder',
        text: 'Tossed up gently on middle, pushed back to the bowler.',
        tag: 'DOT',
        timestamp: '3 mins ago'
      },
      {
        id: 'c-sa-65.3',
        over: '65.3',
        ballNumber: 3,
        runs: 0,
        bowler: 'Mehidy Hasan Miraz',
        batsman: 'Wiaan Mulder',
        text: 'Good length on off stump, solid forward defense.',
        tag: 'DOT',
        timestamp: '4 mins ago'
      },
      {
        id: 'c-sa-65.2',
        over: '65.2',
        ballNumber: 2,
        runs: 4,
        bowler: 'Mehidy Hasan Miraz',
        batsman: 'Aiden Markram',
        text: 'FOUR! Crisp cut behind square! Slightly short outside off and Markram dispatches it in style.',
        tag: 'FOUR',
        timestamp: '5 mins ago'
      },
      {
        id: 'c-sa-65.1',
        over: '65.1',
        ballNumber: 1,
        runs: 0,
        bowler: 'Mehidy Hasan Miraz',
        batsman: 'Aiden Markram',
        text: 'Flatter delivery outside off, left alone watchfully.',
        tag: 'DOT',
        timestamp: '6 mins ago'
      }
    ],
    winProbability: {
      team1: 85,
      team2: 5
    },
    scorecard: {
      team1Innings: {
        teamName: 'South Africa 1st Innings',
        total: '309/5 (66.0 Overs)',
        overs: '66.0',
        extras: '12 (b 3, lb 5, w 2, nb 2)',
        batting: [
          { name: 'Aiden Markram (c)', runs: 112, balls: 146, fours: 14, sixes: 2, strikeRate: 76.71, isStriker: true },
          { name: 'Tony de Zorzi', runs: 44, balls: 68, fours: 6, sixes: 0, strikeRate: 64.71, outDesc: 'lbw b Taijul' },
          { name: 'Tristan Stubbs', runs: 29, balls: 42, fours: 4, sixes: 0, strikeRate: 69.05, outDesc: 'c Mushfiqur b Taskin' },
          { name: 'David Bedingham', runs: 58, balls: 74, fours: 7, sixes: 1, strikeRate: 78.38, outDesc: 'c Litton b Taijul' },
          { name: 'Ryan Rickelton', runs: 12, balls: 21, fours: 2, sixes: 0, strikeRate: 57.14, outDesc: 'b Mehidy' },
          { name: 'Kyle Verreynne (wk)', runs: 4, balls: 9, fours: 0, sixes: 0, strikeRate: 44.44, outDesc: 'c Shanto b Taijul' },
          { name: 'Wiaan Mulder', runs: 38, balls: 54, fours: 5, sixes: 0, strikeRate: 70.37, isStriker: false }
        ],
        bowling: [
          { name: 'Taskin Ahmed', overs: '14.0', maidens: 2, runs: 64, wickets: 1, economy: 4.57 },
          { name: 'Hasan Mahmud', overs: '15.0', maidens: 2, runs: 71, wickets: 0, economy: 4.73 },
          { name: 'Taijul Islam', overs: '21.0', maidens: 3, runs: 88, wickets: 3, economy: 4.19, isBowlingNow: true },
          { name: 'Mehidy Hasan Miraz', overs: '16.0', maidens: 1, runs: 74, wickets: 1, economy: 4.63 }
        ]
      },
      team2Innings: {
        teamName: 'Bangladesh 1st Innings',
        total: '91 all out (34.2 Overs)',
        overs: '34.2',
        extras: '7 (b 2, lb 3, w 1, nb 1)',
        batting: [
          { name: 'Shadman Islam', runs: 12, balls: 24, fours: 2, sixes: 0, strikeRate: 50.00, outDesc: 'c Verreynne b Rabada' },
          { name: 'Mahmudul Hasan Joy', runs: 18, balls: 39, fours: 3, sixes: 0, strikeRate: 46.15, outDesc: 'b Mulder' },
          { name: 'Najmul Hossain Shanto (c)', runs: 9, balls: 17, fours: 1, sixes: 0, strikeRate: 52.94, outDesc: 'lbw b Rabada' },
          { name: 'Mominul Haque', runs: 22, balls: 45, fours: 3, sixes: 0, strikeRate: 48.89, outDesc: 'c Markram b Maharaj' },
          { name: 'Mushfiqur Rahim', runs: 14, balls: 31, fours: 2, sixes: 0, strikeRate: 45.16, outDesc: 'c Stubbs b Rabada' },
          { name: 'Litton Das (wk)', runs: 5, balls: 14, fours: 1, sixes: 0, strikeRate: 35.71, outDesc: 'b Maharaj' },
          { name: 'Mehidy Hasan Miraz', runs: 4, balls: 19, fours: 0, sixes: 0, strikeRate: 21.05, outDesc: 'not out' }
        ],
        bowling: [
          { name: 'Kagiso Rabada', overs: '12.2', maidens: 4, runs: 31, wickets: 5, economy: 2.51 },
          { name: 'Wiaan Mulder', overs: '9.0', maidens: 2, runs: 24, wickets: 2, economy: 2.67 },
          { name: 'Keshav Maharaj', overs: '13.0', maidens: 3, runs: 31, wickets: 3, economy: 2.38 }
        ]
      }
    },
    fantasy: {
      pitchReport: 'Chattogram offers true bounce early before Day 3 spin bites sharply. Pace with seam movement troubled batters in Session 1.',
      weatherReport: '30°C, Sunny afternoon with light sea breeze across Chattogram.',
      averageScore: 315,
      bestSuitedFor: 'Balanced',
      captainChoices: ['Aiden Markram', 'Kagiso Rabada', 'Taijul Islam'],
      viceCaptainChoices: ['Wiaan Mulder', 'Keshav Maharaj'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Aiden Markram', role: 'Opening Batter', isCaptain: true },
        { name: 'Tony de Zorzi', role: 'Opening Batter' },
        { name: 'Tristan Stubbs', role: 'Top-order Batter' },
        { name: 'David Bedingham', role: 'Middle-order Batter' },
        { name: 'Ryan Rickelton', role: 'Middle-order Batter' },
        { name: 'Kyle Verreynne', role: 'Wicketkeeper Batter', isKeeper: true },
        { name: 'Wiaan Mulder', role: 'All-rounder' },
        { name: 'Keshav Maharaj', role: 'Spin Bowler' },
        { name: 'Kagiso Rabada', role: 'Fast Bowler' },
        { name: 'Dane Paterson', role: 'Fast Bowler' },
        { name: 'Senuran Muthusamy', role: 'Spin All-rounder' }
      ],
      team2: [
        { name: 'Shadman Islam', role: 'Opening Batter' },
        { name: 'Mahmudul Hasan Joy', role: 'Opening Batter' },
        { name: 'Najmul Hossain Shanto', role: 'Top-order Batter', isCaptain: true },
        { name: 'Mominul Haque', role: 'Middle-order Batter' },
        { name: 'Mushfiqur Rahim', role: 'Middle-order Batter' },
        { name: 'Litton Das', role: 'Wicketkeeper Batter', isKeeper: true },
        { name: 'Mehidy Hasan Miraz', role: 'All-rounder' },
        { name: 'Taijul Islam', role: 'Spin Bowler' },
        { name: 'Taskin Ahmed', role: 'Fast Bowler' },
        { name: 'Hasan Mahmud', role: 'Fast Bowler' },
        { name: 'Nahid Rana', role: 'Fast Bowler' }
      ]
    },
    matchInfo: {
      date: 'Day 2 • Live Test Match',
      time: '9:30 AM Local • Session 2',
      umpires: 'Kumar Dharmasena, Joel Wilson',
      thirdUmpire: 'Chris Gaffaney',
      referee: 'Jeff Crowe',
      venueCapacity: '22,000'
    }
  },
  {
    id: 'ban-ind-2nd-odi-2026',
    title: 'Bangladesh vs India, 2nd ODI',
    series: 'India tour of Bangladesh, 2026',
    format: 'ODI',
    status: 'live',
    matchNum: '2nd ODI',
    venue: 'Sher-e-Bangla National Cricket Stadium, Mirpur, Dhaka',
    startTime: 'Today, 2:00 PM IST',
    statusText: 'Bangladesh need 18 runs in 32 balls',
    statusColor: 'text-[#d32f2f]',
    team1: {
      name: 'India',
      shortName: 'IND',
      flag: '🇮🇳',
      score: '245/9',
      overs: '50.0',
      wickets: 9
    },
    team2: {
      name: 'Bangladesh',
      shortName: 'BAN',
      flag: '🇧🇩',
      score: '228/5',
      overs: '44.4',
      wickets: 5
    },
    toss: 'India won the toss and elected to bat',
    battingFirst: 'India',
    target: 246,
    crr: '5.10',
    rrr: '3.38',
    currentPartnership: {
      runs: 48,
      balls: 41
    },
    lastWicket: 'Mushfiqur Rahim c Rahul b Kuldeep 34 (42b 3x4 0x6)',
    recentBalls: [
      { run: '4', type: 'four' },
      { run: '0', type: 'normal' },
      { run: '2', type: 'normal' },
      { run: '6', type: 'six' },
      { run: '1', type: 'normal' }
    ],
    activeBatsmen: [
      {
        name: 'Shakib Al Hasan',
        runs: 74,
        balls: 69,
        fours: 7,
        sixes: 2,
        strikeRate: 107.25,
        isStriker: true
      },
      {
        name: 'Towhid Hridoy',
        runs: 41,
        balls: 36,
        fours: 4,
        sixes: 1,
        strikeRate: 113.89,
        isStriker: false
      }
    ],
    activeBowlers: [
      {
        name: 'Mohammed Siraj',
        overs: '8.4',
        maidens: 1,
        runs: 44,
        wickets: 2,
        economy: 5.08,
        isBowlingNow: true
      },
      {
        name: 'Kuldeep Yadav',
        overs: '9.0',
        maidens: 0,
        runs: 41,
        wickets: 2,
        economy: 4.56,
        isBowlingNow: false
      }
    ],
    commentary: [
      {
        id: 'c-44.4',
        over: '44.4',
        ballNumber: 4,
        runs: 1,
        bowler: 'Mohammed Siraj',
        batsman: 'Towhid Hridoy',
        text: 'Siraj bowls a hard length outside off, guided down gently towards third man for an easy single. Strike rotates back to Shakib.',
        tag: 'SINGLE',
        timestamp: '1 min ago'
      },
      {
        id: 'c-44.3',
        over: '44.3',
        ballNumber: 3,
        runs: 6,
        bowler: 'Mohammed Siraj',
        batsman: 'Towhid Hridoy',
        text: 'SIX! BANG! What a shot under pressure! Short pitched delivery, Hridoy rocks back in a flash and pulls it with ferocious power over deep mid-wicket into the ecstatic Mirpur crowd!',
        tag: 'SIX',
        timestamp: '2 mins ago'
      },
      {
        id: 'c-44.2',
        over: '44.2',
        ballNumber: 2,
        runs: 2,
        bowler: 'Mohammed Siraj',
        batsman: 'Towhid Hridoy',
        text: 'Good length on off stump, tapped softly between extra cover and mid-off. Rapid running between the wickets pushes the fielder and they scamper back for two!',
        tag: 'SINGLE',
        timestamp: '3 mins ago'
      },
      {
        id: 'c-44.1',
        over: '44.1',
        ballNumber: 1,
        runs: 0,
        bowler: 'Mohammed Siraj',
        batsman: 'Towhid Hridoy',
        text: 'Speared in full on middle, pushed firmly back to the bowler. Siraj glares at the batter.',
        tag: 'DOT',
        timestamp: '4 mins ago'
      },
      {
        id: 'c-43.6',
        over: '43.6',
        ballNumber: 6,
        runs: 4,
        bowler: 'Kuldeep Yadav',
        batsman: 'Shakib Al Hasan',
        text: 'FOUR! Class from Shakib! Tossed up on off, he gets down on one knee and executes an exquisite sweep behind square leg. The boundary rider had no chance!',
        tag: 'FOUR',
        timestamp: '6 mins ago'
      },
      {
        id: 'c-43.5',
        over: '43.5',
        ballNumber: 5,
        runs: 1,
        bowler: 'Kuldeep Yadav',
        batsman: 'Towhid Hridoy',
        text: 'Flatter delivery on leg stump, worked off the pads towards deep backward square leg for one.',
        tag: 'SINGLE',
        timestamp: '7 mins ago'
      },
      {
        id: 'c-41.2',
        over: '41.2',
        ballNumber: 2,
        runs: 0,
        bowler: 'Kuldeep Yadav',
        batsman: 'Mushfiqur Rahim',
        text: 'OUT! CAUGHT BEHIND! Kuldeep strikes! The googly does the trick, draws Mushfiqur forward into an expansive defensive prod, grabs a faint edge and KL Rahul pouches it safely! Crucial breakthrough for India!',
        tag: 'WICKET',
        timestamp: '16 mins ago'
      }
    ],
    winProbability: {
      team1: 28, // India
      team2: 72  // Bangladesh
    },
    scorecard: {
      team1Innings: {
        teamName: 'India',
        total: '245/9 (50.0 Overs)',
        overs: '50.0',
        extras: '14 (b 2, lb 4, w 7, nb 1)',
        batting: [
          { name: 'Rohit Sharma (c)', runs: 42, balls: 48, fours: 5, sixes: 1, strikeRate: 87.50, outDesc: 'c Litton b Taskin' },
          { name: 'Shubman Gill', runs: 28, balls: 35, fours: 3, sixes: 0, strikeRate: 80.00, outDesc: 'b Mustafizur' },
          { name: 'Virat Kohli', runs: 56, balls: 64, fours: 4, sixes: 1, strikeRate: 87.50, outDesc: 'c & b Shakib' },
          { name: 'Shreyas Iyer', runs: 24, balls: 31, fours: 2, sixes: 0, strikeRate: 77.42, outDesc: 'lbw b Mehidy' },
          { name: 'KL Rahul (wk)', runs: 39, balls: 46, fours: 3, sixes: 1, strikeRate: 84.78, outDesc: 'c Shanto b Mustafizur' },
          { name: 'Hardik Pandya', runs: 18, balls: 22, fours: 1, sixes: 1, strikeRate: 81.82, outDesc: 'c Afif b Taskin' },
          { name: 'Axar Patel', runs: 14, balls: 16, fours: 1, sixes: 0, strikeRate: 87.50, outDesc: 'run out (Shanto)' },
          { name: 'Kuldeep Yadav', runs: 8, balls: 14, fours: 0, sixes: 0, strikeRate: 57.14, outDesc: 'not out' },
          { name: 'Jasprit Bumrah', runs: 2, balls: 6, fours: 0, sixes: 0, strikeRate: 33.33, outDesc: 'b Mustafizur' },
          { name: 'Mohammed Siraj', runs: 0, balls: 2, fours: 0, sixes: 0, strikeRate: 0.00, outDesc: 'run out (Mushfiqur)' }
        ],
        bowling: [
          { name: 'Taskin Ahmed', overs: '10.0', maidens: 1, runs: 48, wickets: 2, economy: 4.80 },
          { name: 'Mustafizur Rahman', overs: '10.0', maidens: 2, runs: 42, wickets: 3, economy: 4.20 },
          { name: 'Shakib Al Hasan', overs: '10.0', maidens: 0, runs: 39, wickets: 1, economy: 3.90 },
          { name: 'Mehidy Hasan Miraz', overs: '10.0', maidens: 0, runs: 54, wickets: 1, economy: 5.40 },
          { name: 'Shoriful Islam', overs: '10.0', maidens: 0, runs: 56, wickets: 0, economy: 5.60 }
        ]
      },
      team2Innings: {
        teamName: 'Bangladesh',
        total: '228/5 (44.4 Overs)',
        overs: '44.4',
        extras: '11 (b 1, lb 3, w 6, nb 1)',
        batting: [
          { name: 'Litton Das', runs: 22, balls: 26, fours: 3, sixes: 0, strikeRate: 84.62, outDesc: 'c Rahul b Siraj' },
          { name: 'Najmul Hossain Shanto (c)', runs: 31, balls: 44, fours: 3, sixes: 0, strikeRate: 70.45, outDesc: 'b Bumrah' },
          { name: 'Anamul Haque', runs: 12, balls: 18, fours: 1, sixes: 0, strikeRate: 66.67, outDesc: 'lbw b Siraj' },
          { name: 'Shakib Al Hasan', runs: 74, balls: 69, fours: 7, sixes: 2, strikeRate: 107.25, isStriker: true },
          { name: 'Mushfiqur Rahim (wk)', runs: 34, balls: 42, fours: 3, sixes: 0, strikeRate: 80.95, outDesc: 'c Rahul b Kuldeep' },
          { name: 'Towhid Hridoy', runs: 41, balls: 36, fours: 4, sixes: 1, strikeRate: 113.89, isStriker: false }
        ],
        bowling: [
          { name: 'Jasprit Bumrah', overs: '9.0', maidens: 1, runs: 36, wickets: 1, economy: 4.00 },
          { name: 'Mohammed Siraj', overs: '8.4', maidens: 1, runs: 44, wickets: 2, economy: 5.08, isBowlingNow: true },
          { name: 'Hardik Pandya', overs: '7.0', maidens: 0, runs: 45, wickets: 0, economy: 6.43 },
          { name: 'Axar Patel', overs: '10.0', maidens: 0, runs: 49, wickets: 0, economy: 4.90 },
          { name: 'Kuldeep Yadav', overs: '9.0', maidens: 0, runs: 41, wickets: 2, economy: 4.56 }
        ]
      }
    },
    fantasy: {
      pitchReport: 'Mirpur pitch offers slow turn with steady grip for finger spinners and cutters under lights. Batting first par score was 240-250.',
      weatherReport: '28°C, Clear evening with 52% humidity. Dew factor starting in the 40th over.',
      averageScore: 244,
      bestSuitedFor: 'Spinners',
      captainChoices: ['Shakib Al Hasan', 'Virat Kohli', 'Mustafizur Rahman'],
      viceCaptainChoices: ['Kuldeep Yadav', 'Towhid Hridoy', 'KL Rahul'],
      expertTeam: [
        { id: 'p1', name: 'KL Rahul', team: 'IND', role: 'WK', credits: 9.0, selPct: 84, recentPoints: 68, analysis: 'Solid behind the wickets + middle-order anchor' },
        { id: 'p2', name: 'Virat Kohli', team: 'IND', role: 'BAT', credits: 9.5, selPct: 91, recentPoints: 85, isViceCaptainPick: true, analysis: 'Top run scorer on tricky subcontinental surfaces' },
        { id: 'p3', name: 'Rohit Sharma', team: 'IND', role: 'BAT', credits: 9.0, selPct: 76, recentPoints: 62, analysis: 'Aggressive powerplay hitter' },
        { id: 'p4', name: 'Towhid Hridoy', team: 'BAN', role: 'BAT', credits: 8.5, selPct: 62, recentPoints: 74, analysis: 'Clutch death-overs finisher in fine touch' },
        { id: 'p5', name: 'Najmul Shanto', team: 'BAN', role: 'BAT', credits: 8.5, selPct: 58, recentPoints: 48, analysis: 'Top-order stability against new ball' },
        { id: 'p6', name: 'Shakib Al Hasan', team: 'BAN', role: 'AR', credits: 9.5, selPct: 94, recentPoints: 122, isCaptainPick: true, analysis: 'Premier captain choice: 10 overs + top-order batting' },
        { id: 'p7', name: 'Mehidy Hasan Miraz', team: 'BAN', role: 'AR', credits: 8.5, selPct: 72, recentPoints: 56, analysis: 'Deadly in Mirpur conditions with both bat and ball' },
        { id: 'p8', name: 'Hardik Pandya', team: 'IND', role: 'AR', credits: 9.0, selPct: 79, recentPoints: 52, analysis: 'Power hitter and handy 6-7 overs seamer' },
        { id: 'p9', name: 'Mustafizur Rahman', team: 'BAN', role: 'BOWL', credits: 8.5, selPct: 81, recentPoints: 92, analysis: 'Master of off-cutters on Mirpur track; took 3 key wickets' },
        { id: 'p10', name: 'Kuldeep Yadav', team: 'IND', role: 'BOWL', credits: 9.0, selPct: 83, recentPoints: 78, analysis: 'Chinaman threat with deceptive flight and googly' },
        { id: 'p11', name: 'Jasprit Bumrah', team: 'IND', role: 'BOWL', credits: 9.0, selPct: 88, recentPoints: 64, analysis: 'Economical strike bowler capable of reversing ball' }
      ]
    },
    playingXI: {
      team1: [
        { name: 'Rohit Sharma', role: 'Opening Batter', isCaptain: true },
        { name: 'Shubman Gill', role: 'Opening Batter' },
        { name: 'Virat Kohli', role: 'Top-order Batter' },
        { name: 'Shreyas Iyer', role: 'Middle-order Batter' },
        { name: 'KL Rahul', role: 'Wicketkeeper Batter', isKeeper: true },
        { name: 'Hardik Pandya', role: 'All-rounder' },
        { name: 'Axar Patel', role: 'All-rounder' },
        { name: 'Kuldeep Yadav', role: 'Bowler' },
        { name: 'Jasprit Bumrah', role: 'Fast Bowler' },
        { name: 'Mohammed Siraj', role: 'Fast Bowler' },
        { name: 'Arshdeep Singh', role: 'Fast Bowler' }
      ],
      team2: [
        { name: 'Litton Das', role: 'Opening Batter' },
        { name: 'Najmul Hossain Shanto', role: 'Top-order Batter', isCaptain: true },
        { name: 'Anamul Haque', role: 'Top-order Batter' },
        { name: 'Shakib Al Hasan', role: 'All-rounder' },
        { name: 'Mushfiqur Rahim', role: 'Wicketkeeper Batter', isKeeper: true },
        { name: 'Towhid Hridoy', role: 'Middle-order Batter' },
        { name: 'Mehidy Hasan Miraz', role: 'All-rounder' },
        { name: 'Taskin Ahmed', role: 'Fast Bowler' },
        { name: 'Mustafizur Rahman', role: 'Left-arm Fast' },
        { name: 'Shoriful Islam', role: 'Left-arm Fast' },
        { name: 'Nasum Ahmed', role: 'Spin Bowler' }
      ]
    },
    matchInfo: {
      date: 'Saturday, October 17, 2026',
      time: '2:00 PM Local / 1:30 PM IST',
      umpires: 'Richard Illingworth, Masudur Rahman',
      thirdUmpire: 'Nitin Menon',
      referee: 'Ranjan Madugalle',
      venueCapacity: '26,000'
    }
  },
  {
    id: 'aus-eng-4th-test-2026',
    title: 'Australia vs England, 4th Test - Day 3',
    series: 'The Ashes 2026-27',
    format: 'TEST',
    status: 'live',
    matchNum: '4th Test',
    venue: 'Melbourne Cricket Ground, Melbourne',
    startTime: 'Live Now - Day 3',
    statusText: 'Australia lead by 264 runs',
    statusColor: 'text-[#009270]',
    team1: {
      name: 'Australia',
      shortName: 'AUS',
      flag: '🇦🇺',
      score: '384 & 178/4',
      overs: '52.0',
      wickets: 4,
      leadOrTrail: 'Lead by 264'
    },
    team2: {
      name: 'England',
      shortName: 'ENG',
      flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
      score: '298',
      overs: '84.2',
      wickets: 10
    },
    toss: 'Australia won the toss and elected to bat',
    battingFirst: 'Australia',
    crr: '3.42',
    currentPartnership: {
      runs: 54,
      balls: 72
    },
    lastWicket: 'Steve Smith c Brook b Wood 48 (92b)',
    recentBalls: [
      { run: '0', type: 'normal' },
      { run: '1', type: 'normal' },
      { run: '4', type: 'four' },
      { run: '0', type: 'normal' },
      { run: '0', type: 'normal' },
      { run: '1', type: 'normal' }
    ],
    activeBatsmen: [
      {
        name: 'Travis Head',
        runs: 64,
        balls: 78,
        fours: 8,
        sixes: 1,
        strikeRate: 82.05,
        isStriker: true
      },
      {
        name: 'Mitchell Marsh',
        runs: 28,
        balls: 45,
        fours: 3,
        sixes: 0,
        strikeRate: 62.22,
        isStriker: false
      }
    ],
    activeBowlers: [
      {
        name: 'Mark Wood',
        overs: '12.0',
        maidens: 2,
        runs: 46,
        wickets: 2,
        economy: 3.83,
        isBowlingNow: true
      },
      {
        name: 'Shoaib Bashir',
        overs: '14.0',
        maidens: 1,
        runs: 52,
        wickets: 1,
        economy: 3.71,
        isBowlingNow: false
      }
    ],
    commentary: [
      {
        id: 'c-aus-52.0',
        over: '52.0',
        ballNumber: 6,
        runs: 1,
        bowler: 'Mark Wood',
        batsman: 'Travis Head',
        text: 'Short and fiery at 148 kph! Head gets on top of the bounce and drops his wrists softly behind point for a single to keep the strike.',
        tag: 'SINGLE',
        timestamp: '2 mins ago'
      },
      {
        id: 'c-aus-51.5',
        over: '51.5',
        ballNumber: 5,
        runs: 4,
        bowler: 'Mark Wood',
        batsman: 'Travis Head',
        text: 'FOUR! Smashed away! Overpitched outside off, Head unleashes a fierce square cut past backward point. Renders the boundary patrol helpless!',
        tag: 'FOUR',
        timestamp: '3 mins ago'
      }
    ],
    winProbability: {
      team1: 76,
      team2: 12
    },
    scorecard: {
      team1Innings: {
        teamName: 'Australia 1st Innings',
        total: '384 all out (112.4 Ov)',
        overs: '112.4',
        extras: '18',
        batting: [
          { name: 'Usman Khawaja', runs: 82, balls: 184, fours: 9, sixes: 0, strikeRate: 44.57, outDesc: 'c Pope b Woakes' },
          { name: 'Marnus Labuschagne', runs: 65, balls: 142, fours: 7, sixes: 0, strikeRate: 45.77, outDesc: 'c Root b Bashir' },
          { name: 'Steve Smith', runs: 112, balls: 210, fours: 12, sixes: 1, strikeRate: 53.33, outDesc: 'b Wood' }
        ],
        bowling: [
          { name: 'Chris Woakes', overs: '24.0', maidens: 5, runs: 72, wickets: 3, economy: 3.00 },
          { name: 'Mark Wood', overs: '22.4', maidens: 3, runs: 84, wickets: 4, economy: 3.70 }
        ]
      }
    },
    fantasy: {
      pitchReport: 'MCG pitch has good carry for quicks with uneven bounce developing on Day 3.',
      weatherReport: '21°C, Partly cloudy with fresh southern breeze.',
      averageScore: 360,
      bestSuitedFor: 'Pace Bowlers',
      captainChoices: ['Steve Smith', 'Travis Head', 'Mark Wood'],
      viceCaptainChoices: ['Joe Root', 'Pat Cummins', 'Harry Brook'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Pat Cummins', role: 'Captain & Bowler', isCaptain: true },
        { name: 'Travis Head', role: 'Batter' },
        { name: 'Steve Smith', role: 'Batter' }
      ],
      team2: [
        { name: 'Ben Stokes', role: 'Captain & All-rounder', isCaptain: true },
        { name: 'Joe Root', role: 'Batter' },
        { name: 'Harry Brook', role: 'Batter' }
      ]
    },
    matchInfo: {
      date: 'October 15-19, 2026',
      time: '10:30 AM Local / 5:00 AM IST',
      umpires: 'Joel Wilson, Kumar Dharmasena',
      thirdUmpire: 'Chris Gaffaney',
      referee: 'Andy Pycroft',
      venueCapacity: '100,000'
    }
  },
  {
    id: 'pak-sa-3rd-t20-2026',
    title: 'Pakistan vs South Africa, 3rd T20I',
    series: 'South Africa tour of Pakistan, 2026',
    format: 'T20I',
    status: 'live',
    matchNum: '3rd T20I',
    venue: 'Gaddafi Stadium, Lahore',
    startTime: 'Today, 8:00 PM PKT',
    statusText: 'Pakistan need 36 runs in 22 balls',
    statusColor: 'text-[#d32f2f]',
    team1: {
      name: 'South Africa',
      shortName: 'SA',
      flag: '🇿🇦',
      score: '185/6',
      overs: '20.0',
      wickets: 6
    },
    team2: {
      name: 'Pakistan',
      shortName: 'PAK',
      flag: '🇵🇰',
      score: '150/4',
      overs: '16.2',
      wickets: 4
    },
    toss: 'Pakistan won the toss and elected to field',
    battingFirst: 'South Africa',
    target: 186,
    crr: '9.18',
    rrr: '9.82',
    currentPartnership: {
      runs: 38,
      balls: 24
    },
    lastWicket: 'Mohammad Rizwan c Klaasen b Rabada 44 (32b)',
    recentBalls: [
      { run: '4', type: 'four' },
      { run: '1', type: 'normal' },
      { run: '2', type: 'normal' },
      { run: '0', type: 'normal' },
      { run: '1', type: 'normal' },
      { run: '6', type: 'six' }
    ],
    activeBatsmen: [
      {
        name: 'Babar Azam',
        runs: 62,
        balls: 41,
        fours: 6,
        sixes: 2,
        strikeRate: 151.22,
        isStriker: true
      },
      {
        name: 'Iftikhar Ahmed',
        runs: 22,
        balls: 13,
        fours: 1,
        sixes: 2,
        strikeRate: 169.23,
        isStriker: false
      }
    ],
    activeBowlers: [
      {
        name: 'Kagiso Rabada',
        overs: '3.2',
        maidens: 0,
        runs: 31,
        wickets: 2,
        economy: 9.30,
        isBowlingNow: true
      },
      {
        name: 'Anrich Nortje',
        overs: '3.0',
        maidens: 0,
        runs: 28,
        wickets: 1,
        economy: 9.33,
        isBowlingNow: false
      }
    ],
    commentary: [
      {
        id: 'c-pak-16.2',
        over: '16.2',
        ballNumber: 2,
        runs: 4,
        bowler: 'Kagiso Rabada',
        batsman: 'Babar Azam',
        text: 'FOUR! Majestic Babar! Slower delivery outside off, Babar waits patiently and carves it with sublime timing through extra cover!',
        tag: 'FOUR',
        timestamp: 'Just now'
      }
    ],
    winProbability: {
      team1: 45,
      team2: 55
    },
    scorecard: {
      team1Innings: {
        teamName: 'South Africa',
        total: '185/6 (20.0 Overs)',
        overs: '20.0',
        extras: '8',
        batting: [
          { name: 'Quinton de Kock (wk)', runs: 58, balls: 34, fours: 6, sixes: 3, strikeRate: 170.59, outDesc: 'c Shaheen b Rauf' },
          { name: 'Aiden Markram (c)', runs: 44, balls: 29, fours: 4, sixes: 2, strikeRate: 151.72, outDesc: 'c Babar b Shadab' }
        ],
        bowling: [
          { name: 'Shaheen Afridi', overs: '4.0', maidens: 0, runs: 34, wickets: 2, economy: 8.50 },
          { name: 'Haris Rauf', overs: '4.0', maidens: 0, runs: 39, wickets: 2, economy: 9.75 }
        ]
      }
    },
    fantasy: {
      pitchReport: 'Belter of a batting surface in Lahore with short square boundaries.',
      weatherReport: '24°C, Clear night sky.',
      averageScore: 188,
      bestSuitedFor: 'Batting Paradise',
      captainChoices: ['Babar Azam', 'Quinton de Kock'],
      viceCaptainChoices: ['Shaheen Afridi', 'Heinrich Klaasen'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Aiden Markram', role: 'Captain', isCaptain: true },
        { name: 'Quinton de Kock', role: 'Wicketkeeper', isKeeper: true }
      ],
      team2: [
        { name: 'Babar Azam', role: 'Batter' },
        { name: 'Shaheen Afridi', role: 'Captain', isCaptain: true }
      ]
    },
    matchInfo: {
      date: 'Today',
      time: '8:00 PM PKT',
      umpires: 'Aleem Dar, Ahsan Raza',
      thirdUmpire: 'Asif Yaqoob',
      referee: 'Roshan Mahanama',
      venueCapacity: '27,000'
    }
  },
  {
    id: 'bpl-dhaka-sylhet-upcoming-15',
    title: 'Dhaka vs Sylhet, 15th Match',
    series: 'BPL League',
    format: 'T20',
    status: 'upcoming',
    matchNum: 'BPL League • 15th Match',
    venue: 'Sher-e-Bangla National Cricket Stadium, Dhaka',
    startTime: 'Tomorrow • 7:00 PM',
    statusText: 'Match starts tomorrow at 7:00 PM BST',
    statusColor: 'text-[#16a34a]',
    team1: {
      name: 'Dhaka',
      shortName: 'Dhaka',
      flag: '🏏',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    team2: {
      name: 'Sylhet',
      shortName: 'Sylhet',
      flag: '⚡',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    toss: 'Toss at 6:30 PM',
    battingFirst: 'TBD',
    crr: '0.00',
    currentPartnership: { runs: 0, balls: 0 },
    lastWicket: 'None',
    recentBalls: [],
    activeBatsmen: [],
    activeBowlers: [],
    commentary: [
      {
        id: 'c-bpl15-pre',
        over: 'Pre-Match',
        ballNumber: 0,
        runs: 0,
        bowler: 'Match Desk',
        batsman: 'Preview',
        text: 'BPL League 15th Match: Dhaka face Sylhet under lights at Mirpur. Spinners get grip in the middle overs while batters enjoy chasing under evening dew.',
        timestamp: '10 mins ago'
      }
    ],
    winProbability: { team1: 54, team2: 46 },
    scorecard: {
      team1Innings: {
        teamName: 'Dhaka',
        total: 'Yet to Bat',
        overs: '0.0',
        extras: '0',
        batting: [],
        bowling: []
      }
    },
    fantasy: {
      pitchReport: 'Balanced Mirpur wicket with grip for spinners and true bounce under lights.',
      weatherReport: '24°C, Clear evening sky.',
      averageScore: 164,
      bestSuitedFor: 'Balanced',
      captainChoices: ['Litton Das', 'Tanzid Hasan', 'Zakir Hasan'],
      viceCaptainChoices: ['Mustafizur Rahman', 'Tanzim Hasan Sakib'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Litton Das', role: 'Captain & Wicketkeeper', isCaptain: true, isKeeper: true },
        { name: 'Tanzid Hasan', role: 'Batter' },
        { name: 'Towhid Hridoy', role: 'Batter' },
        { name: 'Mustafizur Rahman', role: 'Bowler' }
      ],
      team2: [
        { name: 'Zakir Hasan', role: 'Wicketkeeper', isKeeper: true },
        { name: 'Najmul Hossain Shanto', role: 'Captain & Batter', isCaptain: true },
        { name: 'Rony Talukdar', role: 'Batter' },
        { name: 'Tanzim Hasan Sakib', role: 'Bowler' }
      ]
    },
    matchInfo: {
      date: 'Tomorrow',
      time: '7:00 PM BST',
      umpires: 'Sharfuddoula, Gazi Sohel',
      thirdUmpire: 'Masudur Rahman',
      referee: 'Neeyamur Rashid',
      venueCapacity: '25,416'
    }
  },
  {
    id: 'abu-dhabi-t10-match-4',
    title: 'Bangla Tigers vs Delhi Bulls, 4th Match',
    series: 'Abu Dhabi T10 League',
    format: 'T10',
    status: 'upcoming',
    matchNum: 'Abu Dhabi T10 • 4th Match',
    venue: 'Sheikh Zayed Stadium, Abu Dhabi',
    startTime: 'Starts in 10 mins',
    statusText: 'Starts in 10 mins • Toss completed',
    statusColor: 'text-[#c67c1a]',
    team1: {
      name: 'Bangla Tigers',
      shortName: 'Bangla Tigers',
      flag: '🐯',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    team2: {
      name: 'Delhi Bulls',
      shortName: 'Delhi Bulls',
      flag: '🐂',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    toss: 'Bangla Tigers won the toss and elected to bat',
    battingFirst: 'TBD',
    crr: '0.00',
    currentPartnership: { runs: 0, balls: 0 },
    lastWicket: 'None',
    recentBalls: [],
    activeBatsmen: [],
    activeBowlers: [],
    commentary: [
      {
        id: 'c-t10-pre',
        over: 'Pre-Match',
        ballNumber: 0,
        runs: 0,
        bowler: 'Match Desk',
        batsman: 'Preview',
        text: 'Fast-paced 10-over shootout! Big hitters from ball one expected at Sheikh Zayed Stadium.',
        timestamp: '25 mins ago'
      }
    ],
    winProbability: { team1: 52, team2: 48 },
    scorecard: {
      team1Innings: {
        teamName: 'Bangla Tigers',
        total: 'Yet to Bat',
        overs: '0.0',
        extras: '0',
        batting: [],
        bowling: []
      }
    },
    fantasy: {
      pitchReport: 'Flat batting paradise built for 125+ totals in 10 overs.',
      weatherReport: '27°C, Mild desert breeze.',
      averageScore: 122,
      bestSuitedFor: 'Batting Paradise',
      captainChoices: ['Shakib Al Hasan', 'Liam Livingstone', 'Iftikhar Ahmed'],
      viceCaptainChoices: ['Rashid Khan', 'Rovman Powell'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Shakib Al Hasan', role: 'Captain & All-rounder', isCaptain: true },
        { name: 'Hazratullah Zazai', role: 'Batter' },
        { name: 'Rashid Khan', role: 'Bowler' }
      ],
      team2: [
        { name: 'Rovman Powell', role: 'Captain & Batter', isCaptain: true },
        { name: 'Tim David', role: 'Batter' },
        { name: 'Naveen-ul-Haq', role: 'Bowler' }
      ]
    },
    matchInfo: {
      date: 'Today',
      time: '9:45 PM BST',
      umpires: 'Richard Illingworth, Alex Wharf',
      thirdUmpire: 'Paul Reiffel',
      referee: 'Chris Broad',
      venueCapacity: '20,000'
    }
  },
  {
    id: 'ban-sl-1st-odi-upcoming',
    title: 'Bangladesh vs Sri Lanka, 1st ODI',
    series: 'Sri Lanka tour of Bangladesh',
    format: 'ODI',
    status: 'upcoming',
    matchNum: 'BAN vs SL • 1st ODI',
    venue: 'Zahur Ahmed Chowdhury Stadium, Chattogram',
    startTime: 'Mon • 2:30 PM',
    statusText: '50-over ODI • Monday 2:30 PM BST',
    statusColor: 'text-[#16a34a]',
    team1: {
      name: 'Bangladesh',
      shortName: 'Bangladesh',
      flag: '🇧🇩',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    team2: {
      name: 'Sri Lanka',
      shortName: 'Sri Lanka',
      flag: '🇱🇰',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    toss: 'Toss at 2:00 PM',
    battingFirst: 'TBD',
    crr: '0.00',
    currentPartnership: { runs: 0, balls: 0 },
    lastWicket: 'None',
    recentBalls: [],
    activeBatsmen: [],
    activeBowlers: [],
    commentary: [
      {
        id: 'c-odi-pre',
        over: 'Pre-Match',
        ballNumber: 0,
        runs: 0,
        bowler: 'Match Desk',
        batsman: 'Preview',
        text: 'Bangladesh host Sri Lanka in a 3-match ODI series opener in Chattogram.',
        timestamp: '30 mins ago'
      }
    ],
    winProbability: { team1: 55, team2: 45 },
    scorecard: {
      team1Innings: {
        teamName: 'Bangladesh',
        total: 'Yet to Bat',
        overs: '0.0',
        extras: '0',
        batting: [],
        bowling: []
      }
    },
    fantasy: {
      pitchReport: 'Good batting surface in Chattogram with turn for spinners later.',
      weatherReport: '28°C, Partly cloudy.',
      averageScore: 282,
      bestSuitedFor: 'Balanced',
      captainChoices: ['Najmul Hossain Shanto', 'Charith Asalanka', 'Mehidy Hasan Miraz'],
      viceCaptainChoices: ['Pathum Nissanka', 'Taskin Ahmed'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Najmul Hossain Shanto', role: 'Captain & Batter', isCaptain: true },
        { name: 'Mehidy Hasan Miraz', role: 'All-rounder' },
        { name: 'Taskin Ahmed', role: 'Bowler' }
      ],
      team2: [
        { name: 'Charith Asalanka', role: 'Captain & Batter', isCaptain: true },
        { name: 'Pathum Nissanka', role: 'Batter' },
        { name: 'Wanindu Hasaranga', role: 'All-rounder' }
      ]
    },
    matchInfo: {
      date: 'Monday',
      time: '2:30 PM BST',
      umpires: 'Sharfuddoula, Kumar Dharmasena',
      thirdUmpire: 'Nitin Menon',
      referee: 'Ranjan Madugalle',
      venueCapacity: '22,000'
    }
  },
  {
    id: 'ind-aus-1st-test-upcoming',
    title: 'India vs Australia, 1st Test',
    series: 'Border-Gavaskar Trophy',
    format: 'TEST',
    status: 'upcoming',
    matchNum: 'Test Series • 1st Test',
    venue: 'Optus Stadium, Perth',
    startTime: 'Fri • 8:20 AM',
    statusText: '5-day Test Match • Starts Friday 8:20 AM',
    statusColor: 'text-[#1976d2]',
    team1: {
      name: 'Australia',
      shortName: 'Australia',
      flag: '🇦🇺',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    team2: {
      name: 'India',
      shortName: 'India',
      flag: '🇮🇳',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    toss: 'Toss at 7:50 AM',
    battingFirst: 'TBD',
    crr: '0.00',
    currentPartnership: { runs: 0, balls: 0 },
    lastWicket: 'None',
    recentBalls: [],
    activeBatsmen: [],
    activeBowlers: [],
    commentary: [
      {
        id: 'c-test-pre',
        over: 'Pre-Match',
        ballNumber: 0,
        runs: 0,
        bowler: 'Match Desk',
        batsman: 'Preview',
        text: 'Pace and bounce await in Perth as Australia host India in the Border-Gavaskar opener.',
        timestamp: '1 hour ago'
      }
    ],
    winProbability: { team1: 51, team2: 49 },
    scorecard: {
      team1Innings: {
        teamName: 'Australia',
        total: 'Yet to Bat',
        overs: '0.0',
        extras: '0',
        batting: [],
        bowling: []
      }
    },
    fantasy: {
      pitchReport: 'Fast, bouncy track favoring seamers early on Day 1.',
      weatherReport: '23°C, Sunny with fresh breeze.',
      averageScore: 340,
      bestSuitedFor: 'Pace Bowlers',
      captainChoices: ['Jasprit Bumrah', 'Pat Cummins', 'Yashasvi Jaiswal'],
      viceCaptainChoices: ['Steve Smith', 'Rishabh Pant'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Pat Cummins', role: 'Captain & Bowler', isCaptain: true },
        { name: 'Steve Smith', role: 'Batter' },
        { name: 'Travis Head', role: 'Batter' }
      ],
      team2: [
        { name: 'Jasprit Bumrah', role: 'Captain & Bowler', isCaptain: true },
        { name: 'Yashasvi Jaiswal', role: 'Batter' },
        { name: 'Rishabh Pant', role: 'Wicketkeeper', isKeeper: true }
      ]
    },
    matchInfo: {
      date: 'Friday',
      time: '8:20 AM BST',
      umpires: 'Richard Kettleborough, Chris Gaffaney',
      thirdUmpire: 'Joel Wilson',
      referee: 'Ranjan Madugalle',
      venueCapacity: '61,266'
    }
  },
  {
    id: 'hundred-oval-trent-upcoming',
    title: 'Oval Invincibles vs Trent Rockets, Match 7',
    series: 'The Hundred 2026',
    format: 'HUNDRED',
    status: 'upcoming',
    matchNum: 'The Hundred • 7th Match',
    venue: 'Kennington Oval, London',
    startTime: 'Thu • 11:30 PM',
    statusText: '100-ball match • Thursday 11:30 PM',
    statusColor: 'text-[#7c3aed]',
    team1: {
      name: 'Oval Invincibles',
      shortName: 'Oval',
      flag: '🟢',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    team2: {
      name: 'Trent Rockets',
      shortName: 'Trent',
      flag: '🟡',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    toss: 'Toss at 11:00 PM',
    battingFirst: 'TBD',
    crr: '0.00',
    currentPartnership: { runs: 0, balls: 0 },
    lastWicket: 'None',
    recentBalls: [],
    activeBatsmen: [],
    activeBowlers: [],
    commentary: [
      {
        id: 'c-hundred-pre',
        over: 'Pre-Match',
        ballNumber: 0,
        runs: 0,
        bowler: 'Match Desk',
        batsman: 'Preview',
        text: '100 balls per innings! Oval Invincibles face Trent Rockets under lights in London.',
        timestamp: '45 mins ago'
      }
    ],
    winProbability: { team1: 53, team2: 47 },
    scorecard: {
      team1Innings: {
        teamName: 'Oval Invincibles',
        total: 'Yet to Bat',
        overs: '0.0',
        extras: '0',
        batting: [],
        bowling: []
      }
    },
    fantasy: {
      pitchReport: 'True Oval surface ideal for aggressive strokeplay across 100 balls.',
      weatherReport: '20°C, Mild London evening.',
      averageScore: 154,
      bestSuitedFor: 'Batting Paradise',
      captainChoices: ['Will Jacks', 'Sam Curran', 'Alex Hales'],
      viceCaptainChoices: ['Rashid Khan', 'Joe Root'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Sam Billings', role: 'Captain & Wicketkeeper', isCaptain: true, isKeeper: true },
        { name: 'Will Jacks', role: 'Batter' },
        { name: 'Sam Curran', role: 'All-rounder' }
      ],
      team2: [
        { name: 'Lewis Gregory', role: 'Captain & All-rounder', isCaptain: true },
        { name: 'Joe Root', role: 'Batter' },
        { name: 'Alex Hales', role: 'Batter' }
      ]
    },
    matchInfo: {
      date: 'Thursday',
      time: '11:30 PM BST',
      umpires: 'Michael Gough, Martin Saggers',
      thirdUmpire: 'David Millns',
      referee: 'Phil Whitticase',
      venueCapacity: '27,500'
    }
  },
  {
    id: 't10-deccan-samp-upcoming',
    title: 'Deccan Gladiators vs Morrisville Samp, 8th Match',
    series: 'Abu Dhabi T10 League',
    format: 'T10',
    status: 'upcoming',
    matchNum: 'Abu Dhabi T10 • 8th Match',
    venue: 'Sheikh Zayed Stadium, Abu Dhabi',
    startTime: 'Sat • 8:00 PM',
    statusText: '10-over fast format • Saturday 8:00 PM',
    statusColor: 'text-[#c67c1a]',
    team1: {
      name: 'Deccan Gladiators',
      shortName: 'Deccan',
      flag: '⚔️',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    team2: {
      name: 'Morrisville Samp',
      shortName: 'Samp Army',
      flag: '🛡️',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    toss: 'Toss at 7:30 PM',
    battingFirst: 'TBD',
    crr: '0.00',
    currentPartnership: { runs: 0, balls: 0 },
    lastWicket: 'None',
    recentBalls: [],
    activeBatsmen: [],
    activeBowlers: [],
    commentary: [
      {
        id: 'c-t10-2-pre',
        over: 'Pre-Match',
        ballNumber: 0,
        runs: 0,
        bowler: 'Match Desk',
        batsman: 'Preview',
        text: 'Defending T10 giants Deccan Gladiators clash with Morrisville Samp Army.',
        timestamp: '50 mins ago'
      }
    ],
    winProbability: { team1: 56, team2: 44 },
    scorecard: {
      team1Innings: {
        teamName: 'Deccan Gladiators',
        total: 'Yet to Bat',
        overs: '0.0',
        extras: '0',
        batting: [],
        bowling: []
      }
    },
    fantasy: {
      pitchReport: 'High-scoring deck, boundary-heavy powerplay.',
      weatherReport: '26°C, Clear night.',
      averageScore: 126,
      bestSuitedFor: 'Batting Paradise',
      captainChoices: ['Nicholas Pooran', 'Andre Russell'],
      viceCaptainChoices: ['Jos Buttler', 'Faf du Plessis'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Nicholas Pooran', role: 'Captain & Wicketkeeper', isCaptain: true, isKeeper: true },
        { name: 'Jos Buttler', role: 'Batter' }
      ],
      team2: [
        { name: 'Rohan Mustafa', role: 'Captain & All-rounder', isCaptain: true },
        { name: 'Faf du Plessis', role: 'Batter' }
      ]
    },
    matchInfo: {
      date: 'Saturday',
      time: '8:00 PM BST',
      umpires: 'Alex Wharf, Paul Reiffel',
      thirdUmpire: 'Richard Illingworth',
      referee: 'Chris Broad',
      venueCapacity: '20,000'
    }
  },
  {
    id: 'hyd-mum-smat-2026',
    title: 'Hyderabad vs Mumbai, Elite Group A',
    series: 'Syed Mushtaq Ali Trophy 2026',
    format: 'T20',
    status: 'upcoming',
    matchNum: 'Elite Group A',
    venue: 'Rajiv Gandhi International Stadium, Hyderabad',
    startTime: 'Starts on Sat • 9:30 AM',
    statusText: 'Match starts in 2h 15m • 03:30 GMT',
    statusColor: 'text-[#c67c1a]',
    team1: {
      name: 'Hyderabad',
      shortName: 'HYD',
      flag: '🏏',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    team2: {
      name: 'Mumbai',
      shortName: 'MUM',
      flag: '🦁',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    toss: 'Toss at 9:00 AM Local',
    battingFirst: 'TBD',
    crr: '0.00',
    currentPartnership: { runs: 0, balls: 0 },
    lastWicket: 'None',
    recentBalls: [],
    activeBatsmen: [],
    activeBowlers: [],
    commentary: [
      {
        id: 'c-hyd-mum-pre',
        over: 'Pre-Match',
        ballNumber: 0,
        runs: 0,
        bowler: 'Match Desk',
        batsman: 'Preview',
        text: 'Mumbai led by Suryakumar Yadav will take on Chama V Milind’s Hyderabad side. Good batting deck expected in Hyderabad with early seam movement.',
        timestamp: '20 mins ago'
      }
    ],
    winProbability: { team1: 42, team2: 58 },
    scorecard: {
      team1Innings: {
        teamName: 'Hyderabad',
        total: 'Yet to Bat',
        overs: '0.0',
        extras: '0',
        batting: [],
        bowling: []
      }
    },
    fantasy: {
      pitchReport: 'Batting-friendly track in Hyderabad with true bounce.',
      weatherReport: '26°C, Clear morning sky.',
      averageScore: 178,
      bestSuitedFor: 'Batting Paradise',
      captainChoices: ['Suryakumar Yadav', 'Shivam Dube', 'Tanmay Agarwal'],
      viceCaptainChoices: ['Shardul Thakur', 'Sarfaraz Khan'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Tanmay Agarwal', role: 'Batter' },
        { name: 'Aman Rao Perala', role: 'Batter' },
        { name: 'Kodimela Himateja', role: 'Batter' },
        { name: 'Abhirath Reddy', role: 'Batter' },
        { name: 'Rahul Radesh', role: 'Wicketkeeper', isKeeper: true },
        { name: 'Chama V Milind', role: 'Captain & Bowler', isCaptain: true },
        { name: 'Tanay Thyagarajan', role: 'All-rounder' },
        { name: 'Ajay Dev Goud', role: 'All-rounder' },
        { name: 'Rahul Buddhi', role: 'Batter' },
        { name: 'Pragnay Reddy', role: 'Wicketkeeper' },
        { name: 'Chinntla Rakshan Readdi', role: 'Bowler' },
        { name: 'Bhavesh Seth', role: 'Batter' },
        { name: 'Saranu Nishanth', role: 'Bowler' },
        { name: 'Pranav Varma', role: 'All-rounder' },
        { name: 'Ved Reddy', role: 'Batter' },
        { name: 'Gadugu Ganesh', role: 'Bowler' },
        { name: 'Harshith Sai Y', role: 'Bowler' }
      ],
      team2: [
        { name: 'Sarfaraz Khan', role: 'Batter' },
        { name: 'Angkrish Raghuvanshi', role: 'Batter' },
        { name: 'Suryakumar Yadav', role: 'Captain & Batter', isCaptain: true },
        { name: 'Hardik Tamore', role: 'Wicketkeeper', isKeeper: true },
        { name: 'Shivam Dube', role: 'All-rounder' },
        { name: 'Musheer Khan', role: 'All-rounder' },
        { name: 'Shardul Thakur', role: 'All-rounder' },
        { name: 'Sairaj Patil', role: 'All-rounder' },
        { name: 'Shams Mulani', role: 'All-rounder' },
        { name: 'Divyaansh Saxena', role: 'Batter' },
        { name: 'Atharva Ankolekar', role: 'All-rounder' },
        { name: 'Mohit Avasthi', role: 'Bowler' },
        { name: 'Suved Parkar', role: 'Batter' },
        { name: 'Maxwell Swaminathan', role: 'Bowler' },
        { name: 'Sylvester DSouza', role: 'Bowler' }
      ]
    },
    matchInfo: {
      date: 'Sat, Nov 14',
      time: '9:30 AM Local / 03:30 GMT',
      umpires: 'Virender Sharma, Rohan Pandit',
      thirdUmpire: 'Nikhil Patwardhan',
      referee: 'Manu Nayyar',
      venueCapacity: '55,000'
    }
  },
  {
    id: 'csk-mi-ipl-match-1',
    title: 'Chennai Super Kings vs Mumbai Indians, Match 1',
    series: 'Indian Premier League 2026',
    format: 'T20',
    status: 'upcoming',
    matchNum: 'Match 1',
    venue: 'Wankhede Stadium, Mumbai',
    startTime: 'Today, 7:30 PM IST',
    statusText: 'Match starts at 7:30 PM IST • Toss at 7:00 PM',
    statusColor: 'text-[#1976d2]',
    team1: {
      name: 'Mumbai Indians',
      shortName: 'MI',
      flag: '💙',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    team2: {
      name: 'Chennai Super Kings',
      shortName: 'CSK',
      flag: '💛',
      score: 'Yet to Bat',
      overs: '0.0'
    },
    toss: 'Toss scheduled at 7:00 PM IST',
    battingFirst: 'TBD',
    crr: '0.00',
    currentPartnership: { runs: 0, balls: 0 },
    lastWicket: 'None',
    recentBalls: [],
    activeBatsmen: [],
    activeBowlers: [],
    commentary: [
      {
        id: 'c-pre-1',
        over: 'Pre-Match',
        ballNumber: 0,
        runs: 0,
        bowler: 'Cricbuzz Studio',
        batsman: 'Pre-Match Show',
        text: 'Welcome to the opening clash of the IPL 2026 season! The eternal rivalry returns as five-time champions CSK face five-time champions MI at the iconic Wankhede Stadium. Pitch looks rock hard with good grass covering.',
        timestamp: '15 mins ago'
      }
    ],
    winProbability: {
      team1: 52,
      team2: 48
    },
    scorecard: {
      team1Innings: {
        teamName: 'Mumbai Indians',
        total: 'Yet to Bat',
        overs: '0.0',
        extras: '0',
        batting: [],
        bowling: []
      }
    },
    fantasy: {
      pitchReport: 'True bounce, fast outfield, evening dew makes chasing very favorable. Expect scores around 200+.',
      weatherReport: '30°C, High humidity in Mumbai coastal air.',
      averageScore: 198,
      bestSuitedFor: 'Batting Paradise',
      captainChoices: ['Suryakumar Yadav', 'Ruturaj Gaikwad', 'Jasprit Bumrah'],
      viceCaptainChoices: ['Hardik Pandya', 'Shivam Dube', 'Rohit Sharma'],
      expertTeam: []
    },
    playingXI: {
      team1: [
        { name: 'Hardik Pandya', role: 'Captain & All-rounder', isCaptain: true },
        { name: 'Rohit Sharma', role: 'Batter' },
        { name: 'Suryakumar Yadav', role: 'Batter' }
      ],
      team2: [
        { name: 'Ruturaj Gaikwad', role: 'Captain & Batter', isCaptain: true },
        { name: 'MS Dhoni', role: 'Wicketkeeper', isKeeper: true },
        { name: 'Ravindra Jadeja', role: 'All-rounder' }
      ]
    },
    matchInfo: {
      date: 'Today, Oct 17, 2026',
      time: '7:30 PM IST',
      umpires: 'Nitin Menon, KKN Ananthapadmanabhan',
      thirdUmpire: 'Jayaraman Madanagopal',
      referee: 'Javagal Srinath',
      venueCapacity: '33,000'
    }
  },
  {
    id: 'sl-nz-1st-odi-2026',
    title: 'Sri Lanka vs New Zealand, 1st ODI',
    series: 'New Zealand tour of Sri Lanka, 2026',
    format: 'ODI',
    status: 'completed',
    matchNum: '1st ODI',
    venue: 'R. Premadasa Stadium, Colombo',
    startTime: 'Completed',
    statusText: 'Sri Lanka won by 4 wickets (with 11 balls remaining)',
    statusColor: 'text-[#009270]',
    team1: {
      name: 'New Zealand',
      shortName: 'NZ',
      flag: '🇳🇿',
      score: '268/7',
      overs: '50.0',
      wickets: 7
    },
    team2: {
      name: 'Sri Lanka',
      shortName: 'SL',
      flag: '🇱🇰',
      score: '272/6',
      overs: '48.1',
      wickets: 6
    },
    toss: 'New Zealand won the toss and elected to bat',
    battingFirst: 'New Zealand',
    target: 269,
    crr: '5.64',
    currentPartnership: { runs: 42, balls: 31 },
    lastWicket: 'Charith Asalanka c Phillips b Santner 46 (48b)',
    recentBalls: [
      { run: '1', type: 'normal' },
      { run: '4', type: 'four' },
      { run: '1', type: 'normal' },
      { run: '4', type: 'four' }
    ],
    activeBatsmen: [
      {
        name: 'Pathum Nissanka',
        runs: 104,
        balls: 108,
        fours: 11,
        sixes: 2,
        strikeRate: 96.29
      }
    ],
    activeBowlers: [],
    commentary: [
      {
        id: 'c-sl-48.1',
        over: '48.1',
        ballNumber: 1,
        runs: 4,
        bowler: 'Trent Boult',
        batsman: 'Janith Liyanage',
        text: 'FOUR! AND THAT IS THE WIN! Liyanage drives through extra cover and seals a famous 4-wicket victory for Sri Lanka! The crowd in Colombo erupts into celebration!',
        tag: 'FOUR',
        timestamp: 'Match finished'
      }
    ],
    winProbability: { team1: 0, team2: 100 },
    scorecard: {
      team1Innings: {
        teamName: 'New Zealand',
        total: '268/7 (50.0 Overs)',
        overs: '50.0',
        extras: '12',
        batting: [
          { name: 'Devon Conway', runs: 78, balls: 92, fours: 7, sixes: 1, strikeRate: 84.78, outDesc: 'b Theekshana' },
          { name: 'Kane Williamson (c)', runs: 64, balls: 76, fours: 5, sixes: 0, strikeRate: 84.21, outDesc: 'c Mendis b Hasaranga' }
        ],
        bowling: [
          { name: 'Wanindu Hasaranga', overs: '10.0', maidens: 1, runs: 44, wickets: 3, economy: 4.40 }
        ]
      }
    },
    fantasy: {
      pitchReport: 'Colombo wicket offered turn and good bounce.',
      weatherReport: 'Warm and humid.',
      averageScore: 260,
      bestSuitedFor: 'Spinners',
      captainChoices: ['Pathum Nissanka'],
      viceCaptainChoices: ['Wanindu Hasaranga'],
      expertTeam: []
    },
    playingXI: { team1: [], team2: [] },
    matchInfo: {
      date: 'Yesterday',
      time: '2:30 PM Local',
      umpires: 'Ruchira Palliyaguruge, Paul Reiffel',
      thirdUmpire: 'Alex Wharf',
      referee: 'David Boon',
      venueCapacity: '35,000'
    }
  }
];

export const CRICKET_NEWS: CricketNews[] = [
  {
    id: 'news-1',
    title: 'High-Stakes Mirpur Chase: Shakib and Hridoy steady Bangladesh after middle-order wobble',
    summary: 'With 18 needed from 32 balls, Shakib Al Hasan masterclass and Towhid Hridoy firepower push Bangladesh to the brink of a historic bilateral series win against Rohit-led India.',
    timeAgo: '14 mins ago',
    category: 'Match Reaction',
    imageUrl: '/src/assets/images/cricket_match_action_1792264262714.jpg',
    readTime: '4 min read',
    author: 'Mohammad Isam',
    relatedMatch: 'ban-ind-2nd-odi-2026'
  },
  {
    id: 'news-2',
    title: 'ICC confirms marquee venues and hybrid format schedule for upcoming Champions Trophy',
    summary: 'The International Cricket Council has finalized fixtures for the premiere 8-team showdown, featuring a blockbuster India vs Pakistan Sunday clash in front of 80,000 spectators.',
    timeAgo: '1 hour ago',
    category: 'ICC Tournaments',
    imageUrl: '/src/assets/images/cricket_championship_trophy_1792264263095.jpg',
    readTime: '3 min read',
    author: 'Firdose Moonda'
  },
  {
    id: 'news-3',
    title: 'Captaincy under pressure: Rohit Sharma breaks down bowling choices in thrilling death overs',
    summary: 'Speaking ahead of the post-match conference, the skipper noted that defending 245 was always going to require wickets in clusters rather than containment in Mirpur dew.',
    timeAgo: '2 hours ago',
    category: 'Analysis & Quotes',
    imageUrl: '/src/assets/images/cricket_captain_spotlight_1792264263316.jpg',
    readTime: '5 min read',
    author: 'Dinesh Karthik'
  },
  {
    id: 'news-4',
    title: 'Fantasy Master Insight: Why dual all-rounders are deciding top ranks on subcontinental tracks',
    summary: 'Detailed statistical breakdown of points distribution shows players who bowl at least 8 overs and bat in top 6 produce 2.8x higher win equity in mega leagues.',
    timeAgo: '3 hours ago',
    category: 'Fantasy Master',
    imageUrl: '/src/assets/images/cricket_match_action_1792264262714.jpg',
    readTime: '3 min read',
    author: 'Stats Master Lab'
  }
];

export const TOURNAMENT_STANDINGS: TournamentStanding[] = [
  { pos: 1, team: 'India', shortName: 'IND', flag: '🇮🇳', played: 9, won: 8, lost: 1, tied: 0, nr: 0, pts: 16, nrr: '+1.758', form: ['W', 'W', 'W', 'W', 'L'] },
  { pos: 2, team: 'Australia', shortName: 'AUS', flag: '🇦🇺', played: 9, won: 7, lost: 2, tied: 0, nr: 0, pts: 14, nrr: '+1.241', form: ['W', 'W', 'L', 'W', 'W'] },
  { pos: 3, team: 'South Africa', shortName: 'SA', flag: '🇿🇦', played: 9, won: 6, lost: 3, tied: 0, nr: 0, pts: 12, nrr: '+0.884', form: ['L', 'W', 'W', 'W', 'L'] },
  { pos: 4, team: 'Bangladesh', shortName: 'BAN', flag: '🇧🇩', played: 9, won: 5, lost: 4, tied: 0, nr: 0, pts: 10, nrr: '+0.125', form: ['W', 'W', 'W', 'L', 'W'] },
  { pos: 5, team: 'New Zealand', shortName: 'NZ', flag: '🇳🇿', played: 9, won: 5, lost: 4, tied: 0, nr: 0, pts: 10, nrr: '+0.092', form: ['L', 'W', 'L', 'W', 'L'] },
  { pos: 6, team: 'Pakistan', shortName: 'PAK', flag: '🇵🇰', played: 9, won: 4, lost: 5, tied: 0, nr: 0, pts: 8, nrr: '-0.198', form: ['W', 'L', 'W', 'L', 'L'] },
  { pos: 7, team: 'England', shortName: 'ENG', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', played: 9, won: 3, lost: 6, tied: 0, nr: 0, pts: 6, nrr: '-0.572', form: ['L', 'L', 'W', 'L', 'W'] },
  { pos: 8, team: 'Sri Lanka', shortName: 'SL', flag: '🇱🇰', played: 9, won: 3, lost: 6, tied: 0, nr: 0, pts: 6, nrr: '-0.812', form: ['W', 'L', 'L', 'W', 'L'] }
];

export const ICC_RANKINGS = {
  teams: {
    test: [
      { rank: 1, name: 'Australia', team: 'AUS', rating: 124, trend: 'same' as const },
      { rank: 2, name: 'India', team: 'IND', rating: 120, trend: 'same' as const },
      { rank: 3, name: 'England', team: 'ENG', rating: 108, trend: 'up' as const },
      { rank: 4, name: 'South Africa', team: 'SA', rating: 104, trend: 'down' as const },
      { rank: 5, name: 'New Zealand', team: 'NZ', rating: 96, trend: 'same' as const }
    ],
    odi: [
      { rank: 1, name: 'India', team: 'IND', rating: 121, trend: 'same' as const },
      { rank: 2, name: 'Australia', team: 'AUS', rating: 118, trend: 'same' as const },
      { rank: 3, name: 'South Africa', team: 'SA', rating: 112, trend: 'up' as const },
      { rank: 4, name: 'Pakistan', team: 'PAK', rating: 106, trend: 'down' as const },
      { rank: 5, name: 'Bangladesh', team: 'BAN', rating: 98, trend: 'up' as const }
    ],
    t20i: [
      { rank: 1, name: 'India', team: 'IND', rating: 268, trend: 'same' as const },
      { rank: 2, name: 'England', team: 'ENG', rating: 256, trend: 'same' as const },
      { rank: 3, name: 'Australia', team: 'AUS', rating: 250, trend: 'up' as const },
      { rank: 4, name: 'West Indies', team: 'WI', rating: 242, trend: 'up' as const },
      { rank: 5, name: 'Pakistan', team: 'PAK', rating: 238, trend: 'down' as const }
    ]
  },
  batters: [
    { rank: 1, name: 'Babar Azam', team: 'PAK', rating: 882, trend: 'same' as const },
    { rank: 2, name: 'Shubman Gill', team: 'IND', rating: 835, trend: 'up' as const },
    { rank: 3, name: 'Virat Kohli', team: 'IND', rating: 812, trend: 'up' as const },
    { rank: 4, name: 'Rohit Sharma', team: 'IND', rating: 798, trend: 'same' as const },
    { rank: 5, name: 'Travis Head', team: 'AUS', rating: 778, trend: 'up' as const }
  ],
  bowlers: [
    { rank: 1, name: 'Jasprit Bumrah', team: 'IND', rating: 794, trend: 'same' as const },
    { rank: 2, name: 'Josh Hazlewood', team: 'AUS', rating: 732, trend: 'same' as const },
    { rank: 3, name: 'Kuldeep Yadav', team: 'IND', rating: 708, trend: 'up' as const },
    { rank: 4, name: 'Shaheen Shah Afridi', team: 'PAK', rating: 694, trend: 'down' as const },
    { rank: 5, name: 'Mustafizur Rahman', team: 'BAN', rating: 672, trend: 'up' as const }
  ],
  allRounders: [
    { rank: 1, name: 'Shakib Al Hasan', team: 'BAN', rating: 388, trend: 'same' as const },
    { rank: 2, name: 'Mohammad Nabi', team: 'AFG', rating: 310, trend: 'same' as const },
    { rank: 3, name: 'Ravindra Jadeja', team: 'IND', rating: 295, trend: 'same' as const },
    { rank: 4, name: 'Hardik Pandya', team: 'IND', rating: 284, trend: 'up' as const },
    { rank: 5, name: 'Mehidy Hasan Miraz', team: 'BAN', rating: 268, trend: 'up' as const }
  ]
};

// Bengali translations for bilingual Cricbuzz experience
export const I18N = {
  en: {
    liveScores: 'Live Scores',
    schedule: 'Schedule',
    news: 'News',
    series: 'Series',
    teams: 'Teams',
    rankings: 'Rankings',
    fantasyMaster: 'Fantasy Master',
    pointsTable: 'Points Table',
    allMatches: 'All Matches',
    live: 'LIVE',
    upcoming: 'UPCOMING',
    recent: 'RECENT',
    commentary: 'Commentary',
    scorecard: 'Scorecard',
    squads: 'Squads & XI',
    highlights: 'Highlights',
    fantasyTips: 'Fantasy Master',
    matchInfo: 'Match Info',
    winProb: 'Win Predictor',
    batting: 'Batting',
    bowling: 'Bowling',
    overs: 'Overs',
    runs: 'Runs',
    fours: '4s',
    sixes: '6s',
    strikeRate: 'SR',
    economy: 'Econ',
    partnership: 'Current Partnership',
    lastWicket: 'Last Wicket',
    autoSimulation: 'Auto Live Stream',
    nextBall: 'Next Ball',
    pitchAnalysis: 'Pitch & Ground Analysis',
    dream11Team: 'Master Dream XI',
    captainPicks: 'Top Captain & VC Picks',
    buildFantasyTeam: 'Create Your Fantasy 11',
    creditsLeft: 'Credits Left',
    selectedPlayers: 'Selected Players',
    sound: 'Audio Alert'
  },
  bn: {
    liveScores: 'লাইভ স্কোর',
    schedule: 'সময়সূচী',
    news: 'সংবাদ',
    series: 'সিরিজ',
    teams: 'দলসমূহ',
    rankings: 'র‍্যাংকিং',
    fantasyMaster: 'ফ্যান্টাসি মাস্টার',
    pointsTable: 'পয়েন্ট টেবিল',
    allMatches: 'সব ম্যাচ',
    live: 'লাইভ',
    upcoming: 'আসন্ন',
    recent: 'সমাপ্ত',
    commentary: 'ধারাভাষ্য',
    scorecard: 'স্কোরকার্ড',
    squads: 'একাদশ ও স্কোয়াড',
    highlights: 'হাইলাইটস',
    fantasyTips: 'ফ্যান্টাসি মাস্টার',
    matchInfo: 'ম্যাচ তথ্য',
    winProb: 'জয়ের সম্ভাবনা',
    batting: 'ব্যাটিং',
    bowling: 'বোলিং',
    overs: 'ওভার',
    runs: 'রান',
    fours: 'চার',
    sixes: 'ছক্কা',
    strikeRate: 'স্ট্রাইক রেট',
    economy: 'ইকোনমি',
    partnership: 'চলতি পার্টনারশিপ',
    lastWicket: 'শেষ উইকেট',
    autoSimulation: 'অটো লাইভ স্ট্রিম',
    nextBall: 'পরের বল',
    pitchAnalysis: 'পিচ ও মাঠ বিশ্লেষণ',
    dream11Team: 'মাস্টার ড্রিম ১১',
    captainPicks: 'অধিনায়ক ও সহ-অধিনায়ক বাছাই',
    buildFantasyTeam: 'আপনার ফ্যান্টাসি ১১ তৈরি করুন',
    creditsLeft: 'অবশিষ্ট ক্রেডিট',
    selectedPlayers: 'বাছাইকৃত খেলোয়াড়',
    sound: 'অডিও সাউন্ড'
  }
};
