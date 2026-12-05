import React, { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Coins,
  Compass,
  Droplets,
  Flame,
  MapPin,
  Radio,
  Shield,
  Sun,
  Table2,
  Target,
  Trophy,
  Umbrella,
  Users,
  Wind,
  Zap
} from 'lucide-react';
import { CricketMatch, TournamentStanding } from '../types/cricket';
import { TOURNAMENT_STANDINGS } from '../data/mockCricketData';
import { pickLang } from '../data/i18n';

interface MatchInfoTabProps {
  match: CricketMatch;
  allMatches?: CricketMatch[];
  lang?: 'en' | 'bn';
  langCode?: string;
  onOpenSeries?: (seriesName: string, tab?: 'matches' | 'table' | 'stats' | 'squads' | 'news') => void;
  onOpenSquads: () => void;
  onSelectMatch?: (matchId: string) => void;
  onSelectPlayer?: (playerName: string) => void;
}

interface VenueProfile {
  stadium: string;
  city: string;
  capacity: string;
  tempC: number;
  condition: string;
  rainPct: number;
  humidityPct: number;
  windKmh: number;
  avg1st: number;
  avg2nd: number;
  highest: number;
  lowest: number;
  highestChased: number;
  won1stPct: number;
  won1stCount: number;
  won2ndCount: number;
  paceWktPct: number;
  spinWktPct: number;
  straightBoundary: string;
  squareBoundary: string;
  soilTypeEn: string;
  soilTypeBn: string;
  soilTypeHi: string;
  soilTypeUr: string;
  soilTypeAr: string;
  dewFactorEn: string;
  dewFactorBn: string;
  dewFactorHi: string;
  dewFactorUr: string;
  dewFactorAr: string;
  tossAdviceEn: string;
  tossAdviceBn: string;
  tossAdviceHi: string;
  tossAdviceUr: string;
  tossAdviceAr: string;
  powerplayAvg: string;
  middleAvg: string;
  deathAvg: string;
}

interface RecentMatchRecord {
  id: string;
  opponent: string;
  opponentFlag: string;
  result: 'W' | 'L';
  teamScore: string;
  oppScore: string;
  marginEn: string;
  marginBn: string;
  marginHi: string;
  marginUr: string;
  marginAr: string;
  date: string;
  venue: string;
}

const OPPONENT_POOL: Array<{
  name: string;
  flag: string;
  type: 'bpl' | 'intl' | 'franchise';
}> = [
  { name: 'Rangpur', flag: '🐎', type: 'bpl' },
  { name: 'Comilla', flag: '👑', type: 'bpl' },
  { name: 'Sylhet', flag: '⚡', type: 'bpl' },
  { name: 'Chattogram', flag: '🌊', type: 'bpl' },
  { name: 'Barishal', flag: '⛵', type: 'bpl' },
  { name: 'Rajshahi', flag: '🦁', type: 'bpl' },
  { name: 'Khulna', flag: '🐯', type: 'bpl' },
  { name: 'Dhaka', flag: '🏏', type: 'bpl' },
  { name: 'India', flag: '🇮🇳', type: 'intl' },
  { name: 'Australia', flag: '🇦🇺', type: 'intl' },
  { name: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', type: 'intl' },
  { name: 'Pakistan', flag: '🇵🇰', type: 'intl' },
  { name: 'South Africa', flag: '🇿🇦', type: 'intl' },
  { name: 'New Zealand', flag: '🇳🇿', type: 'intl' },
  { name: 'Sri Lanka', flag: '🇱🇰', type: 'intl' },
  { name: 'Bangladesh', flag: '🇧🇩', type: 'intl' },
  { name: 'Mumbai Indians', flag: '💙', type: 'franchise' },
  { name: 'Chennai Super Kings', flag: '💛', type: 'franchise' },
  { name: 'RCB', flag: '🔴', type: 'franchise' },
  { name: 'KKR', flag: '💜', type: 'franchise' },
  { name: 'Rajasthan Royals', flag: '🩷', type: 'franchise' },
  { name: 'Sunrisers', flag: '🧡', type: 'franchise' }
];

const getVenueProfile = (
  venue: string,
  format: CricketMatch['format'],
  bestSuitedFor: CricketMatch['fantasy']['bestSuitedFor']
): VenueProfile => {
  const parts = venue.split(',').map((s) => s.trim());
  const stadium = parts[0] || venue;
  const city = parts[parts.length - 1] || parts[1] || 'International Ground';

  const vLow = venue.toLowerCase();
  const capacity = vLow.includes('melbourne')
    ? '100,024'
    : vLow.includes('mirpur') || vLow.includes('dhaka')
      ? '25,416'
      : vLow.includes('lahore') || vLow.includes('gaddafi')
        ? '27,000'
        : vLow.includes('ahmedabad')
          ? '132,000'
          : vLow.includes('dubai') || vLow.includes('abu dhabi')
            ? '20,000'
            : '34,500';

  const paceWktPct =
    bestSuitedFor === 'Pace Bowlers'
      ? 72
      : bestSuitedFor === 'Spinners'
        ? 38
        : bestSuitedFor === 'Batting Paradise'
          ? 60
          : 52;
  const spinWktPct = 100 - paceWktPct;

  const isMirpur = vLow.includes('mirpur') || vLow.includes('sher-e-bangla');
  const straightBoundary = isMirpur ? '72m' : vLow.includes('wankhede') ? '68m' : '76m';
  const squareBoundary = isMirpur ? '64m – 67m' : vLow.includes('wankhede') ? '62m – 65m' : '66m – 71m';

  if (format === 'TEST') {
    return {
      stadium,
      city,
      capacity,
      tempC: 23,
      condition: 'Partly Cloudy',
      rainPct: 4,
      humidityPct: 54,
      windKmh: 18,
      avg1st: 368,
      avg2nd: 324,
      highest: 574,
      lowest: 109,
      highestChased: 391,
      won1stPct: 48,
      won1stCount: 31,
      won2ndCount: 34,
      paceWktPct,
      spinWktPct,
      straightBoundary,
      squareBoundary,
      soilTypeEn: 'Firm clay turf with early seam movement & Day 4–5 turn',
      soilTypeBn: 'শক্ত উইকেট — প্রথম ২ দিন পেসাররা ও ৪র্থ-৫ম দিনে স্পিনাররা সাহায্য পান',
      soilTypeHi: 'सख़्त मिट्टी की पिच — शुरुआती 2 दिन तेज़ गेंदबाज़ और चौथे-पांचवें दिन स्पिनर मददगार',
      soilTypeUr: 'سخت پچ — ابتدائی 2 دن تیز گیند باز اور آخری دنوں میں اسپنرز کو مدد ملتی ہے',
      soilTypeAr: 'أرضية صلبة تدعم السرعة في البداية والدوران في الأيام الأخيرة',
      dewFactorEn: 'Minimal (Day Test match)',
      dewFactorBn: 'নেই (দিনের খেলা)',
      dewFactorHi: 'न के बराबर (दिन का टेस्ट मैच)',
      dewFactorUr: 'نہ ہونے کے برابر (دن کا ٹیسٹ میچ)',
      dewFactorAr: 'محدود جداً (مباراة نهارية)',
      tossAdviceEn: 'Bat First on a fresh Day 1 surface',
      tossAdviceBn: 'টস জিতে আগে ব্যাট করা সবচেয়ে সুবিধাজনক',
      tossAdviceHi: 'ताज़ा पिच पर टॉस जीतकर पहले बल्लेबाज़ी करना बेहतर है',
      tossAdviceUr: 'ٹاس جیت کر پہلے بیٹنگ کرنا سب سے بہتر ہے',
      tossAdviceAr: 'الضرب أولاً هو الأفضل في اليوم الأول',
      powerplayAvg: '98/2 (Session 1)',
      middleAvg: '112/3 (Session 2)',
      deathAvg: '104/3 (Session 3)'
    };
  }
  if (format === 'ODI') {
    return {
      stadium,
      city,
      capacity,
      tempC: 29,
      condition: 'Sunny',
      rainPct: 2,
      humidityPct: 62,
      windKmh: 12,
      avg1st: 256,
      avg2nd: 231,
      highest: 370,
      lowest: 118,
      highestChased: 328,
      won1stPct: 46,
      won1stCount: 54,
      won2ndCount: 63,
      paceWktPct,
      spinWktPct,
      straightBoundary,
      squareBoundary,
      soilTypeEn: 'Black-soil surface; good bounce early, slower grip in middle overs',
      soilTypeBn: 'কালো মাটির পিচ — শুরুতে ব্যাট ভালো আসে, মাঝের ওভারে স্পিনাররা ঘোরান',
      soilTypeHi: 'काली मिट्टी की पिच — शुरुआत में अच्छा उछाल, बीच के ओवरों में स्पिन मददगार',
      soilTypeUr: 'کالی مٹی کی پچ — شروع میں اچھا باؤنس اور درمیانی اوورز میں اسپن مددگار',
      soilTypeAr: 'تربة سوداء تمنح ارتداداً جيداً في البداية وتدعم الدوران في الوسط',
      dewFactorEn: 'Moderate evening dew after 7:30 PM',
      dewFactorBn: 'সন্ধ্যায় হালকা শিশির পড়তে পারে, ২য় ইনিংসে বল ধরা কঠিন হয়',
      dewFactorHi: 'शाम 7:30 के बाद हल्की ओस, दूसरी पारी में लक्ष्य का पीछा आसान',
      dewFactorUr: 'شام کو ہلکی شبنم متوقع ہے، ہدف کا تعاقب آسان ہوگا',
      dewFactorAr: 'ندى مسائي معتدل بعد الساعة 7:30 مساءً',
      tossAdviceEn: 'Bowl First under lights to use evening dew',
      tossAdviceBn: 'টস জিতে আগে বোলিং (ফিল্ডিং) নিলে পরে রান তাড়া সহজ হয়',
      tossAdviceHi: 'दूधिया रोशनी में टॉस जीतकर पहले गेंदबाज़ी करना फ़ायदेमंद है',
      tossAdviceUr: 'ٹاس جیت کر پہلے بولنگ لینا فائدہ مند رہے گا',
      tossAdviceAr: 'يفضل اختيار البولينج أولاً للاستفادة من الندى',
      powerplayAvg: '54/1 (1–10 Ov)',
      middleAvg: '148/3 (11–40 Ov)',
      deathAvg: '78/3 (41–50 Ov)'
    };
  }
  if (format === 'T10') {
    return {
      stadium,
      city,
      capacity,
      tempC: 26,
      condition: 'Clear Night',
      rainPct: 0,
      humidityPct: 44,
      windKmh: 11,
      avg1st: 118,
      avg2nd: 112,
      highest: 158,
      lowest: 69,
      highestChased: 142,
      won1stPct: 41,
      won1stCount: 18,
      won2ndCount: 26,
      paceWktPct: 64,
      spinWktPct: 36,
      straightBoundary: '66m',
      squareBoundary: '60m – 63m',
      soilTypeEn: 'Flat batting deck with quick outfield for non-stop hitting',
      soilTypeBn: 'ব্যাটিং বান্ধব দ্রুতগতির পিচ — প্রতি ওভারে প্রচুর চার-ছয় হয়',
      soilTypeHi: 'बल्लेबाज़ी के लिए बेहतरीन सपाट पिच — तेज़ आउटफ़ील्ड में बड़े शॉट आसान',
      soilTypeUr: 'بیٹنگ کے لیے شاندار فلیٹ پچ — تیز آؤٹ فیلڈ پر چوکے چھکے آسان',
      soilTypeAr: 'ملعب مسطح ممتاز للضرب السريع',
      dewFactorEn: 'Light night dew expected',
      dewFactorBn: 'রাতে হালকা শিশির পড়ে, চেজ করা কিছুটা সহজ',
      dewFactorHi: 'रात में हल्की ओस, लक्ष्य का पीछा करना कुछ आसान',
      dewFactorUr: 'رات کو ہلکی شبنم، ہدف کا تعاقب قدرے آسان',
      dewFactorAr: 'ندى ليلي خفيف متوقع',
      tossAdviceEn: 'Chase First (Bowl First)',
      tossAdviceBn: 'টস জিতে আগে ফিল্ডিং নিয়ে পরে তাড়া করা ভালো',
      tossAdviceHi: 'टॉस जीतकर पहले गेंदबाज़ी चुनें',
      tossAdviceUr: 'ٹاس جیت کر پہلے فیلڈنگ کریں',
      tossAdviceAr: 'اختر البولينج أولاً',
      powerplayAvg: '38/1 (1–3 Ov)',
      middleAvg: '44/2 (4–7 Ov)',
      deathAvg: '36/2 (8–10 Ov)'
    };
  }
  return {
    stadium,
    city,
    capacity,
    tempC: 26,
    condition: 'Clear Sky',
    rainPct: 2,
    humidityPct: 58,
    windKmh: 13,
    avg1st: isMirpur ? 162 : 176,
    avg2nd: isMirpur ? 151 : 164,
    highest: isMirpur ? 211 : 236,
    lowest: isMirpur ? 78 : 92,
    highestChased: isMirpur ? 196 : 214,
    won1stPct: 43,
    won1stCount: 41,
    won2ndCount: 54,
    paceWktPct,
    spinWktPct,
    straightBoundary,
    squareBoundary,
    soilTypeEn: isMirpur
      ? 'Balanced Mirpur clay pitch; spinners grip in middle overs, true bounce under lights'
      : 'Good batting track with true bounce; cutters & variations work in death overs',
    soilTypeBn: isMirpur
      ? 'মিরপুরের ঐতিহ্যবাহী পিচ — শুরুতে পেস, মাঝের ওভারে স্পিনাররা বড় ভূমিকা রাখেন'
      : 'ব্যাট ও বলের ভারসাম্যপূর্ণ পিচ — রাতে লাইটের নিচে শট খেলা সহজ হয়',
    soilTypeHi: isMirpur
      ? 'संतुलित मीरपुर पिच — शुरुआत में तेज़ गेंदबाज़ और बीच में स्पिनर असरदार'
      : 'अच्छे उछाल वाली बल्लेबाज़ी पिच — डेथ ओवरों में कटर और धीमी गेंदें कारगर',
    soilTypeUr: isMirpur
      ? 'متوازن میرپور پچ — شروع میں پیس اور درمیانی اوورز میں اسپنرز مؤثر'
      : 'بہترین باؤنس والی متوازن پچ — آخری اوورز میں کٹرز کارگر ثابت ہوتے ہیں',
    soilTypeAr: 'ملعب متوازن يعطي أفضلية للدوران في الأوفرات الوسطى والضرب تحت الأضواء',
    dewFactorEn: 'Noticeable evening dew in 2nd innings',
    dewFactorBn: 'রাতে ২য় ইনিংসে শিশির পড়ে, তাই বোলারদের গ্রিপ করতে কিছুটা কষ্ট হয়',
    dewFactorHi: 'दूसरी पारी में शाम को ओस पड़ेगी, जिससे स्पिनरों को ग्रिप में दिक्कत हो सकती है',
    dewFactorUr: 'دوسری اننگز میں شبنم پڑنے سے بولرز کو گیند پکڑنے میں مشکل ہو سکتی ہے',
    dewFactorAr: 'ندى واضح في الشوط الثاني تحت الأضواء',
    tossAdviceEn: 'Bowl First (57% win rate chasing under lights)',
    tossAdviceBn: 'টস জিতে আগে বোলিং (ফিল্ডিং) নিলে জেতার সুযোগ বেশি (৫৭%)',
    tossAdviceHi: 'टॉस जीतकर पहले गेंदबाज़ी चुनें (लक्ष्य का पीछा करने वाली टीम 57% जीतती है)',
    tossAdviceUr: 'ٹاس جیت کر پہلے بولنگ کریں (بعد میں بیٹنگ کرنے والی ٹیم 57% میچ جیتتی ہے)',
    tossAdviceAr: 'اختر البولينج أولاً (نسبة الفوز للمطاردة 57%)',
    powerplayAvg: '48/1 (1–6 Ov)',
    middleAvg: '69/2 (7–15 Ov)',
    deathAvg: '51/3 (16–20 Ov)'
  };
};

function buildLast10Matches(
  teamName: string,
  teamShort: string,
  otherTeamName: string,
  otherTeamFlag: string,
  series: string,
  format: CricketMatch['format']
): RecentMatchRecord[] {
  const sLow = series.toLowerCase();
  const isBpl =
    sLow.includes('bpl') ||
    ['dhaka', 'khulna', 'sylhet', 'rangpur', 'comilla'].includes(teamShort.toLowerCase());
  const isFranchise =
    sLow.includes('ipl') || sLow.includes('t10') || sLow.includes('hundred') || sLow.includes('mushtaq');

  const poolType = isBpl ? 'bpl' : isFranchise ? 'franchise' : 'intl';
  const candidates = OPPONENT_POOL.filter(
    (o) =>
      o.type === poolType &&
      o.name.toLowerCase() !== teamName.toLowerCase() &&
      o.name.toLowerCase() !== teamShort.toLowerCase()
  );
  const fallbackPool = OPPONENT_POOL.filter(
    (o) =>
      o.name.toLowerCase() !== teamName.toLowerCase() &&
      o.name.toLowerCase() !== teamShort.toLowerCase()
  );
  const pool = candidates.length >= 4 ? candidates : fallbackPool;

  const seed = teamShort.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const dateLabels = [
    '26 Nov',
    '22 Nov',
    '18 Nov',
    '14 Nov',
    '10 Nov',
    '06 Nov',
    '02 Nov',
    '28 Oct',
    '23 Oct',
    '19 Oct'
  ];
  const venues = ['Mirpur', 'Chattogram', 'Sylhet', 'Lahore', 'Dubai', 'Mumbai', 'Colombo', 'Adelaide'];

  return Array.from({ length: 10 }, (_, idx) => {
    const opp =
      idx === 2 || idx === 7
        ? { name: otherTeamName, flag: otherTeamFlag }
        : pool[(seed + idx * 3) % pool.length];

    const isWin = (seed + idx * 5) % 10 < 6;
    const baseRuns =
      format === 'TEST' ? 310 : format === 'ODI' ? 255 : format === 'T10' ? 112 : 162;
    const winDelta = 8 + ((seed + idx * 7) % 24);
    const tRuns = baseRuns + ((seed + idx * 11) % 28);
    const oRuns = isWin ? tRuns - winDelta : tRuns + winDelta;
    const tWkts = 4 + ((idx + seed) % 5);
    const oWkts = isWin ? 7 + (idx % 3) : 3 + (idx % 4);

    const byWickets = idx % 2 === 1;
    const marginVal = byWickets ? 3 + ((idx + seed) % 5) : Math.abs(tRuns - oRuns);

    return {
      id: `${teamShort}-last10-${idx}`,
      opponent: opp.name,
      opponentFlag: opp.flag,
      result: isWin ? 'W' : 'L',
      teamScore: `${tRuns}/${tWkts}`,
      oppScore: `${oRuns}/${oWkts}`,
      marginEn: isWin
        ? byWickets
          ? `Won by ${marginVal} wkts`
          : `Won by ${marginVal} runs`
        : byWickets
          ? `Lost by ${marginVal} wkts`
          : `Lost by ${marginVal} runs`,
      marginBn: isWin
        ? byWickets
          ? `${marginVal} উইকেটে জয়`
          : `${marginVal} রানে জয়`
        : byWickets
          ? `${marginVal} উইকেটে হার`
          : `${marginVal} রানে হার`,
      marginHi: isWin
        ? byWickets
          ? `${marginVal} विकेट से जीत`
          : `${marginVal} रन से जीत`
        : byWickets
          ? `${marginVal} विकेट से हार`
          : `${marginVal} रन से हार`,
      marginUr: isWin
        ? byWickets
          ? `${marginVal} وکٹوں سے جیت`
          : `${marginVal} رنز سے جیت`
        : byWickets
          ? `${marginVal} وکٹوں سے شکست`
          : `${marginVal} رنز سے شکست`,
      marginAr: isWin
        ? `فوز بفارق ${marginVal}`
        : `خسارة بفارق ${marginVal}`,
      date: dateLabels[idx],
      venue: venues[(seed + idx) % venues.length]
    };
  });
}

function buildDirectH2HList(match: CricketMatch) {
  const seed = (match.team1.shortName.charCodeAt(0) + match.team2.shortName.charCodeAt(0)) % 5;
  const dates = ['12 Nov 2026', '28 Oct 2026', '15 Feb 2026', '29 Jan 2026', '11 Jan 2025'];
  const baseRuns = match.format === 'TEST' ? 320 : match.format === 'ODI' ? 262 : 166;
  return dates.map((d, i) => {
    const t1Won = (seed + i) % 2 === 0;
    const s1 = baseRuns + ((i * 9 + seed * 3) % 26);
    const s2 = t1Won ? s1 - (8 + i * 3) : s1 + (7 + i * 2);
    const winner = t1Won ? match.team1 : match.team2;
    const margin = Math.abs(s1 - s2);
    return {
      id: `h2h-${i}`,
      date: d,
      venue: i % 2 === 0 ? match.venue.split(',')[0] : 'Neutral Ground',
      t1Score: `${s1}/${4 + (i % 4)}`,
      t2Score: `${s2}/${5 + (i % 4)}`,
      winnerName: winner.shortName,
      winnerFlag: winner.flag,
      marginEn: `${winner.shortName} won by ${margin} runs`,
      marginBn: `${winner.shortName} জিতেছে ${margin} রানে`,
      marginHi: `${winner.shortName} ${margin} रन से जीता`,
      marginUr: `${winner.shortName} نے ${margin} رنز سے جیتا`,
      marginAr: `فاز ${winner.shortName} بفارق ${margin} جرية`
    };
  });
}

const DonutRing: React.FC<{ pct: number; color: string }> = ({ pct, color }) => {
  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct / 100);
  return (
    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 54 54">
        <circle
          cx="27"
          cy="27"
          r={radius}
          fill="none"
          stroke={color}
          strokeOpacity="0.2"
          strokeWidth="6"
        />
        <circle
          cx="27"
          cy="27"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <span className="absolute text-[11.5px] font-bold font-mono-nums text-[#111827] dark:text-white">
        {pct}%
      </span>
    </div>
  );
};

function getSeriesPointsTable(match: CricketMatch): TournamentStanding[] {
  const sLow = match.series.toLowerCase();
  if (sLow.includes('bpl')) {
    return [
      { pos: 1, team: 'Rangpur', shortName: 'Rangpur', flag: '🐎', played: 8, won: 6, lost: 2, tied: 0, nr: 0, pts: 12, nrr: '+0.842', form: ['W', 'W', 'L', 'W', 'W'] },
      { pos: 2, team: 'Dhaka', shortName: 'Dhaka', flag: '🏏', played: 8, won: 5, lost: 3, tied: 0, nr: 0, pts: 10, nrr: '+0.415', form: ['W', 'L', 'W', 'W', 'W'] },
      { pos: 3, team: 'Khulna', shortName: 'Khulna', flag: '🐯', played: 8, won: 5, lost: 3, tied: 0, nr: 0, pts: 10, nrr: '+0.289', form: ['W', 'W', 'L', 'W', 'L'] },
      { pos: 4, team: 'Barishal', shortName: 'Barishal', flag: '⛵', played: 8, won: 4, lost: 4, tied: 0, nr: 0, pts: 8, nrr: '+0.112', form: ['L', 'W', 'W', 'L', 'W'] },
      { pos: 5, team: 'Comilla', shortName: 'Comilla', flag: '👑', played: 8, won: 4, lost: 4, tied: 0, nr: 0, pts: 8, nrr: '-0.095', form: ['W', 'L', 'L', 'W', 'L'] },
      { pos: 6, team: 'Sylhet', shortName: 'Sylhet', flag: '⚡', played: 8, won: 2, lost: 6, tied: 0, nr: 0, pts: 4, nrr: '-0.540', form: ['L', 'L', 'W', 'L', 'L'] },
      { pos: 7, team: 'Chattogram', shortName: 'Chattogram', flag: '🌊', played: 8, won: 2, lost: 6, tied: 0, nr: 0, pts: 4, nrr: '-0.910', form: ['L', 'W', 'L', 'L', 'L'] }
    ];
  }
  if (sLow.includes('ipl') || sLow.includes('indian premier league')) {
    return [
      { pos: 1, team: 'Mumbai Indians', shortName: 'MI', flag: '💙', played: 6, won: 5, lost: 1, tied: 0, nr: 0, pts: 10, nrr: '+0.945', form: ['W', 'W', 'W', 'L', 'W'] },
      { pos: 2, team: 'Chennai Super Kings', shortName: 'CSK', flag: '💛', played: 6, won: 4, lost: 2, tied: 0, nr: 0, pts: 8, nrr: '+0.520', form: ['W', 'L', 'W', 'W', 'W'] },
      { pos: 3, team: 'Kolkata Knight Riders', shortName: 'KKR', flag: '💜', played: 6, won: 4, lost: 2, tied: 0, nr: 0, pts: 8, nrr: '+0.410', form: ['L', 'W', 'W', 'W', 'L'] },
      { pos: 4, team: 'Royal Challengers', shortName: 'RCB', flag: '🔴', played: 6, won: 3, lost: 3, tied: 0, nr: 0, pts: 6, nrr: '+0.120', form: ['W', 'L', 'W', 'L', 'W'] },
      { pos: 5, team: 'Rajasthan Royals', shortName: 'RR', flag: '🩷', played: 6, won: 2, lost: 4, tied: 0, nr: 0, pts: 4, nrr: '-0.310', form: ['L', 'W', 'L', 'L', 'W'] },
      { pos: 6, team: 'Sunrisers Hyderabad', shortName: 'SRH', flag: '🧡', played: 6, won: 1, lost: 5, tied: 0, nr: 0, pts: 2, nrr: '-0.780', form: ['L', 'L', 'W', 'L', 'L'] }
    ];
  }
  return TOURNAMENT_STANDINGS;
}

export const MatchInfoTab: React.FC<MatchInfoTabProps> = ({
  match,
  allMatches = [],
  lang = 'en',
  langCode = 'en',
  onOpenSquads,
  onSelectMatch,
  onSelectPlayer
}) => {
  const activeCode = langCode || lang || 'en';
  const [selectedRecordTeam, setSelectedRecordTeam] = useState<'team1' | 'team2'>('team1');
  const [showAll10, setShowAll10] = useState<boolean>(true);
  const [squadTeamView, setSquadTeamView] = useState<'team1' | 'team2'>('team1');

  const venueProfile = useMemo(
    () => getVenueProfile(match.venue, match.format, match.fantasy.bestSuitedFor),
    [match.venue, match.format, match.fantasy.bestSuitedFor]
  );

  const team1Last10 = useMemo(
    () =>
      buildLast10Matches(
        match.team1.name,
        match.team1.shortName,
        match.team2.name,
        match.team2.flag,
        match.series,
        match.format
      ),
    [
      match.team1.name,
      match.team1.shortName,
      match.team2.name,
      match.team2.flag,
      match.series,
      match.format
    ]
  );

  const team2Last10 = useMemo(
    () =>
      buildLast10Matches(
        match.team2.name,
        match.team2.shortName,
        match.team1.name,
        match.team1.flag,
        match.series,
        match.format
      ),
    [
      match.team2.name,
      match.team2.shortName,
      match.team1.name,
      match.team1.flag,
      match.series,
      match.format
    ]
  );

  const activeRecords = selectedRecordTeam === 'team1' ? team1Last10 : team2Last10;
  const activeRecordTeam = selectedRecordTeam === 'team1' ? match.team1 : match.team2;
  const team1Wins = team1Last10.filter((r) => r.result === 'W').length;
  const team2Wins = team2Last10.filter((r) => r.result === 'W').length;

  const h2h = useMemo(() => {
    const seed =
      (match.team1.shortName.charCodeAt(0) + match.team2.shortName.charCodeAt(0)) % 7;
    const t1Wins = 5 + (seed % 3);
    const t2Wins = 5 - (seed % 3);
    return { t1Wins, t2Wins, total: t1Wins + t2Wins };
  }, [match.team1.shortName, match.team2.shortName]);

  const directH2HList = useMemo(() => buildDirectH2HList(match), [match]);

  const recentVenueMatches = useMemo(() => {
    const completed = allMatches.filter((m) => m.id !== match.id && m.status === 'completed');
    if (completed.length >= 2) {
      return completed.slice(0, 3);
    }
    return [
      {
        id: 'venue-hist-1',
        series: match.series,
        dateLine: '16 Nov 2026 • Previous Match',
        t1Short: match.team1.shortName,
        t1Flag: match.team1.flag,
        t1Score: match.format === 'TEST' ? '342-9' : match.format === 'ODI' ? '268-6' : '178-4',
        t1Overs: match.format === 'TEST' ? '90.0 Ov' : match.format === 'ODI' ? '50.0 Ov' : '20.0 Ov',
        t2Short: match.team2.shortName,
        t2Flag: match.team2.flag,
        t2Score: match.format === 'TEST' ? '318-10' : match.format === 'ODI' ? '271-5' : '179-3',
        t2Overs: match.format === 'TEST' ? '86.4 Ov' : match.format === 'ODI' ? '48.2 Ov' : '18.5 Ov',
        result: `${match.team2.name} won by 5 wickets`
      },
      {
        id: 'venue-hist-2',
        series: match.series,
        dateLine: '13 Nov 2026 • Earlier Match',
        t1Short: match.team2.shortName,
        t1Flag: match.team2.flag,
        t1Score: match.format === 'TEST' ? '294-10' : match.format === 'ODI' ? '244-8' : '164-7',
        t1Overs: match.format === 'TEST' ? '79.3 Ov' : match.format === 'ODI' ? '50.0 Ov' : '20.0 Ov',
        t2Short: match.team1.shortName,
        t2Flag: match.team1.flag,
        t2Score: match.format === 'TEST' ? '298-4' : match.format === 'ODI' ? '245-3' : '168-4',
        t2Overs: match.format === 'TEST' ? '72.1 Ov' : match.format === 'ODI' ? '46.1 Ov' : '18.2 Ov',
        result: `${match.team1.name} won by 6 wickets`
      }
    ];
  }, [allMatches, match]);

  const formatRulesSummary = useMemo(() => {
    if (match.format === 'TEST') {
      return pickLang(activeCode, {
        en: '5-day Test match • 90 overs per day • Unlimited overs per bowler • 3 DRS reviews per innings',
        hi: '5 दिवसीय टेस्ट मैच • प्रतिदिन 90 ओवर • गेंदबाज़ पर ओवर की सीमा नहीं • प्रति पारी 3 DRS रिव्यू',
        bn: '৫ দিনের টেস্ট ম্যাচ • প্রতিদিন ৯০ ওভার খেলা • কোনো ওভার বা বোলার সীমা নেই • প্রতিটি ইনিংসে ৩টি DRS রিভিউ',
        ur: '5 روزہ ٹیسٹ میچ • روزانہ 90 اوورز • بولر پر اوورز کی کوئی حد نہیں • فی اننگز 3 DRS ریویوز',
        ar: 'مباراة تيست لمدة 5 أيام • 90 أوفر يومياً • 3 مراجعات DRS لكل شوط'
      });
    }
    if (match.format === 'ODI') {
      return pickLang(activeCode, {
        en: '50 overs per side • Powerplay 1 (Overs 1–10) • Max 10 overs per bowler • 2 DRS reviews per innings',
        hi: 'प्रति टीम 50 ओवर • पावरप्ले 1 (ओवर 1–10) • एक गेंदबाज़ अधिकतम 10 ओवर • प्रति पारी 2 DRS',
        bn: 'প্রতি দল ৫০ ওভার (৩০০ বল) • পাওয়ারপ্লে ১ (১-১০ ওভার, ২ ফিল্ডার বাইরে) • একজন বোলার সর্বোচ্চ ১০ ওভার • ২টি DRS রিভিউ',
        ur: 'فی ٹیم 50 اوورز • پاور پلے 1 (اوور 1–10) • فی بولر زیادہ سے زیادہ 10 اوورز • فی اننگز 2 DRS',
        ar: '50 أوفر لكل فريق • بحد أقصى 10 أوفرات لكل رامي • مراجعتا DRS'
      });
    }
    if (match.format === 'T10') {
      return pickLang(activeCode, {
        en: '10 overs per side • 3-over Powerplay • Max 2 overs per bowler',
        hi: 'प्रति टीम 10 ओवर • 3 ओवर का पावरप्ले • एक गेंदबाज़ अधिकतम 2 ओवर',
        bn: 'প্রতি দল ১০ ওভার (৬০ বল) • প্রথম ৩ ওভার পাওয়ারপ্লে • একজন বোলার সর্বোচ্চ ২ ওভার',
        ur: 'فی ٹیم 10 اوورز • 3 اوورز کا پاور پلے • فی بولر زیادہ سے زیادہ 2 اوورز',
        ar: '10 أوفرات لكل فريق • 3 أوفرات باور بلاي • بحد أقصى أوفران لكل رامي'
      });
    }
    if (match.format === 'HUNDRED') {
      return pickLang(activeCode, {
        en: '100 balls per side • 25-ball Powerplay • Max 20 balls per bowler',
        hi: 'प्रति टीम 100 गेंदें • 25 गेंदों का पावरप्ले • एक गेंदबाज़ अधिकतम 20 गेंदें',
        bn: 'প্রতি দল ১০০ বল • প্রথম ২৫ বল পাওয়ারপ্লে • একজন বোলার সর্বোচ্চ ২০ বল করতে পারবেন',
        ur: 'فی ٹیم 100 گیندیں • 25 گیندوں کا پاور پلے • فی بولر زیادہ سے زیادہ 20 گیندیں',
        ar: '100 كرة لكل فريق • 25 كرة باور بلاي • 20 كرة كحد أقصى لكل رامي'
      });
    }
    return pickLang(activeCode, {
      en: '20 overs per side • 6-over Powerplay • Max 4 overs per bowler • 2 DRS reviews per innings',
      hi: 'प्रति टीम 20 ओवर • 6 ओवर का पावरप्ले • एक गेंदबाज़ अधिकतम 4 ओवर • प्रति पारी 2 DRS',
      bn: 'প্রতি দল ২০ ওভার (১২০ বল) • প্রথম ৬ ওভার পাওয়ারপ্লে (৩০ গজের বাইরে ২ ফিল্ডার) • একজন বোলার সর্বোচ্চ ৪ ওভার • ২টি DRS',
      ur: 'فی ٹیم 20 اوورز • 6 اوورز کا پاور پلے • فی بولر زیادہ سے زیادہ 4 اوورز • فی اننگز 2 DRS',
      ar: '20 أوفر لكل فريق • 6 أوفرات باور بلاي • بحد أقصى 4 أوفرات لكل رامي'
    });
  }, [match.format, activeCode]);

  const keyPlayers = useMemo(() => {
    const names = Array.from(
      new Set([
        ...match.fantasy.captainChoices,
        ...match.fantasy.viceCaptainChoices,
        ...match.activeBatsmen.map((b) => b.name),
        ...match.activeBowlers.map((b) => b.name)
      ])
    ).slice(0, 6);
    return names;
  }, [match]);

  const activeSquadList =
    squadTeamView === 'team1' ? match.playingXI.team1 : match.playingXI.team2;

  return (
    <div className="pt-1 pb-4 space-y-3.5 text-[#111827] dark:text-slate-100">
      {/* 1. MATCH OVERVIEW BANNER (Matches Sketch: "4th T20 Match" / Full Match Header) */}
      <section className="bg-white dark:bg-[#131A26] rounded-2xl border border-[#eaecf0] dark:border-slate-800 p-3.5 shadow-2xs space-y-2.5">
        <div className="min-w-0">
          <h2 className="text-[17px] font-black tracking-tight text-slate-900 dark:text-white leading-snug truncate">
            {match.matchNum || `${match.format} Match`}
          </h2>
          <p className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 truncate">
            {match.series} · {match.format} · {match.statusText}
          </p>
        </div>

        <div className="bg-[#f8fafc] dark:bg-[#0B111C] rounded-xl border border-slate-100 dark:border-slate-800 px-3.5 py-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[17px] shrink-0">
              {match.team1.flag}
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold truncate">{match.team1.shortName}</div>
              {match.team1.score !== 'Yet to Bat' && (
                <div className="text-[11px] font-mono-nums text-slate-500 dark:text-slate-400">
                  {match.team1.score} ({match.team1.overs})
                </div>
              )}
            </div>
          </div>
          <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-black text-slate-700 dark:text-slate-200">
            VS
          </span>
          <div className="flex items-center justify-end gap-2 min-w-0 text-right">
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold truncate">{match.team2.shortName}</div>
              {match.team2.score !== 'Yet to Bat' && (
                <div className="text-[11px] font-mono-nums text-slate-500 dark:text-slate-400">
                  {match.team2.score} ({match.team2.overs})
                </div>
              )}
            </div>
            <span className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[17px] shrink-0">
              {match.team2.flag}
            </span>
          </div>
        </div>
      </section>

      {/* 2. DETAILED PITCH REPORT & GROUND STRATEGY */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-[14.5px] font-extrabold flex items-center gap-1.5">
            <Target className="w-4 h-4 text-[#16a34a]" />
            <span>
              {pickLang(activeCode, {
                en: 'Detailed Pitch Report',
                hi: 'विस्तृत पिच रिपोर्ट और मैदान की स्थिति',
                bn: 'বিস্তারিত পিচ রিপোর্ট ও মাঠের অবস্থা',
                ur: 'تفصیلی پچ رپورٹ اور گراؤنڈ کی صورتحال',
                ar: 'تقرير الملعب التفصيلي'
              })}
            </span>
          </h3>
          <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-[#16a34a] dark:text-[#5BE800] text-[10.5px] font-extrabold">
            {match.fantasy.bestSuitedFor}
          </span>
        </div>

        <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-[#eaecf0] dark:border-slate-800 p-3.5 space-y-3 shadow-2xs">
          {/* Plain-language pitch summary */}
          <div className="rounded-xl bg-[#F0FDF4] dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/50 p-3 space-y-1">
            <div className="text-[11.5px] font-extrabold text-[#15803d] dark:text-[#5BE800]">
              {pickLang(activeCode, {
                en: 'Pitch Behavior:',
                hi: 'पिच का मिज़ाज:',
                bn: 'পিচের মূল কথা:',
                ur: 'پچ کا مزاج:',
                ar: 'سلوك الملعب:'
              })}
            </div>
            <p className="text-[12.5px] font-semibold text-emerald-950 dark:text-emerald-100 leading-snug">
              {pickLang(activeCode, {
                en: venueProfile.soilTypeEn,
                bn: venueProfile.soilTypeBn,
                hi: venueProfile.soilTypeHi,
                ur: venueProfile.soilTypeUr,
                ar: venueProfile.soilTypeAr
              })}
            </p>
            <p className="text-[11.5px] text-emerald-900/80 dark:text-emerald-200/80">
              {match.fantasy.pitchReport}
            </p>
          </div>

          {/* Pace vs Spin Visual Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11.5px] font-bold">
              <span className="text-sky-600 dark:text-sky-400">
                ⚡{' '}
                {pickLang(activeCode, {
                  en: `Pace ${venueProfile.paceWktPct}%`,
                  hi: `तेज़ गेंदबाज़ ${venueProfile.paceWktPct}%`,
                  bn: `পেসারদের সুবিধা ${venueProfile.paceWktPct}%`,
                  ur: `تیز بولرز ${venueProfile.paceWktPct}%`,
                  ar: `سرعة ${venueProfile.paceWktPct}%`
                })}
              </span>
              <span className="text-[10.5px] text-slate-400">
                {pickLang(activeCode, {
                  en: 'Bowling Aid',
                  hi: 'गेंदबाज़ों को मदद',
                  bn: 'উইকেট ও বোলার সুবিধা',
                  ur: 'بولرز کو مدد',
                  ar: 'دعم البولينج'
                })}
              </span>
              <span className="text-[#16a34a] dark:text-[#5BE800]">
                🌀{' '}
                {pickLang(activeCode, {
                  en: `Spin ${venueProfile.spinWktPct}%`,
                  hi: `स्पिन ${venueProfile.spinWktPct}%`,
                  bn: `স্পিনারদের সুবিধা ${venueProfile.spinWktPct}%`,
                  ur: `اسپن ${venueProfile.spinWktPct}%`,
                  ar: `دوران ${venueProfile.spinWktPct}%`
                })}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              <div
                className="bg-sky-500 transition-all duration-300"
                style={{ width: `${venueProfile.paceWktPct}%` }}
              />
              <div
                className="bg-[#16a34a] transition-all duration-300"
                style={{ width: `${venueProfile.spinWktPct}%` }}
              />
            </div>
          </div>

          {/* 4-cell Ground Strategy Grid */}
          <div className="grid grid-cols-2 gap-2 text-[11.5px]">
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B111C] border border-slate-100 dark:border-slate-800 p-2.5">
              <div className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
                {pickLang(activeCode, {
                  en: 'Dew Factor',
                  hi: 'ओस (Dew Factor)',
                  bn: 'শিশির (Dew Factor)',
                  ur: 'شبنم (Dew Factor)',
                  ar: 'عامل الندى'
                })}
              </div>
              <div className="font-semibold text-slate-900 dark:text-white mt-0.5 leading-snug">
                {pickLang(activeCode, {
                  en: venueProfile.dewFactorEn,
                  bn: venueProfile.dewFactorBn,
                  hi: venueProfile.dewFactorHi,
                  ur: venueProfile.dewFactorUr,
                  ar: venueProfile.dewFactorAr
                })}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#0B111C] border border-slate-100 dark:border-slate-800 p-2.5">
              <div className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
                {pickLang(activeCode, {
                  en: 'Toss Strategy',
                  hi: 'टॉस रणनीति',
                  bn: 'টস পরামর্শ (Toss Plan)',
                  ur: 'ٹاس کی حکمت عملی',
                  ar: 'استراتيجية القرعة'
                })}
              </div>
              <div className="font-semibold text-slate-900 dark:text-white mt-0.5 leading-snug">
                {pickLang(activeCode, {
                  en: venueProfile.tossAdviceEn,
                  bn: venueProfile.tossAdviceBn,
                  hi: venueProfile.tossAdviceHi,
                  ur: venueProfile.tossAdviceUr,
                  ar: venueProfile.tossAdviceAr
                })}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#0B111C] border border-slate-100 dark:border-slate-800 p-2.5 flex items-center justify-between">
              <div>
                <div className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
                  {pickLang(activeCode, {
                    en: 'Boundary Size',
                    hi: 'बाउंड्री की दूरी',
                    bn: 'বাউন্ডারি মাপ',
                    ur: 'باؤنڈری کا سائز',
                    ar: 'حجم الحدود'
                  })}
                </div>
                <div className="font-bold font-mono-nums text-slate-900 dark:text-white mt-0.5">
                  {venueProfile.straightBoundary} / {venueProfile.squareBoundary}
                </div>
              </div>
              <Compass className="w-4 h-4 text-[#16a34a] shrink-0" />
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#0B111C] border border-slate-100 dark:border-slate-800 p-2.5 flex items-center justify-between">
              <div>
                <div className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
                  {pickLang(activeCode, {
                    en: 'Par Score',
                    hi: 'सुरक्षित स्कोर (Par)',
                    bn: 'নিরাপদ স্কোর (Par)',
                    ur: 'متوقع اچھا اسکور',
                    ar: 'النتيجة المتوقعة'
                  })}
                </div>
                <div className="font-bold font-mono-nums text-slate-900 dark:text-white mt-0.5">
                  {match.fantasy.averageScore}+{' '}
                  {pickLang(activeCode, {
                    en: 'Runs',
                    hi: 'रन',
                    bn: 'রান',
                    ur: 'رنز',
                    ar: 'جرية'
                  })}
                </div>
              </div>
              <Activity className="w-4 h-4 text-[#f59e0b] shrink-0" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. LAST 10 MATCHES RECORD */}
      <section className="bg-white dark:bg-[#131A26] rounded-2xl border border-[#eaecf0] dark:border-slate-800 shadow-2xs overflow-hidden">
        <div className="px-3.5 pt-3.5 pb-2.5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-[#16a34a] shrink-0" />
              <h3 className="text-[14.5px] font-extrabold text-slate-900 dark:text-white">
                {pickLang(activeCode, {
                  en: 'Last 10 Matches Record',
                  hi: 'पिछले 10 मैचों का पूरा रिकॉर्ड',
                  bn: 'গত ১০ ম্যাচের সম্পূর্ণ রেকর্ড',
                  ur: 'آخری 10 میچوں کا مکمل ریکارڈ',
                  ar: 'سجل آخر 10 مباريات'
                })}
              </h3>
            </div>
            <span className="text-[11px] font-bold text-[#16a34a] dark:text-[#5BE800]">
              {activeRecordTeam.shortName}:{' '}
              {pickLang(activeCode, {
                en: `${selectedRecordTeam === 'team1' ? team1Wins : team2Wins}W · ${10 - (selectedRecordTeam === 'team1' ? team1Wins : team2Wins)}L`,
                hi: `${selectedRecordTeam === 'team1' ? team1Wins : team2Wins} जीत · ${10 - (selectedRecordTeam === 'team1' ? team1Wins : team2Wins)} हार`,
                bn: `${selectedRecordTeam === 'team1' ? team1Wins : team2Wins} জয় · ${10 - (selectedRecordTeam === 'team1' ? team1Wins : team2Wins)} হার`,
                ur: `${selectedRecordTeam === 'team1' ? team1Wins : team2Wins} جیت · ${10 - (selectedRecordTeam === 'team1' ? team1Wins : team2Wins)} ہار`,
                ar: `${selectedRecordTeam === 'team1' ? team1Wins : team2Wins} فوز · ${10 - (selectedRecordTeam === 'team1' ? team1Wins : team2Wins)} خسارة`
              })}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {pickLang(activeCode, {
              en: 'Match-by-match wins & losses against recent opponents',
              hi: 'किस टीम से जीते और किससे हारे — पूरा विवरण एक नज़र में',
              bn: 'কার সাথে জিতেছে ও কার সাথে হেরেছে — সব এক নজরে',
              ur: 'کس ٹیم کے خلاف جیتے اور کس سے ہارے — مکمل ریکارڈ',
              ar: 'سجل الفوز والخسارة أمام المنافسين مؤخراً'
            })}
          </p>

          <div className="grid grid-cols-2 gap-1.5 mt-2.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0B111C]">
            {[
              { key: 'team1' as const, team: match.team1, wins: team1Wins },
              { key: 'team2' as const, team: match.team2, wins: team2Wins }
            ].map((item) => {
              const active = selectedRecordTeam === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedRecordTeam(item.key)}
                  className={`py-1.5 px-2.5 rounded-lg text-[12px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-[#5BE800] dark:text-black shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <span>{item.team.flag}</span>
                  <span className="truncate">{item.team.shortName}</span>
                  <span className="text-[10.5px] opacity-80 font-mono-nums">
                    ({item.wins}W-{10 - item.wins}L)
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual 10-badge Form Strip */}
        <div className="px-3.5 py-2 bg-[#f8fafc] dark:bg-[#0F1623] border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
          {activeRecords.map((rec, i) => (
            <div key={`strip-${rec.id}`} className="flex flex-col items-center shrink-0">
              <span
                className={`w-6 h-6 rounded-md text-[10.5px] font-black flex items-center justify-center border ${
                  rec.result === 'W'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-[#16a34a] text-[#16a34a]'
                    : 'bg-rose-50 dark:bg-rose-950/50 border-[#ef4444] text-[#ef4444]'
                }`}
              >
                {rec.result === 'W'
                  ? pickLang(activeCode, { en: 'W', hi: 'जी', bn: 'জ', ur: 'ج', ar: 'ف' })
                  : pickLang(activeCode, { en: 'L', hi: 'हा', bn: 'হা', ur: 'ہ', ar: 'خ' })}
              </span>
              <span className="text-[9px] text-slate-400 mt-0.5 font-mono-nums">{i + 1}</span>
            </div>
          ))}
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {(showAll10 ? activeRecords : activeRecords.slice(0, 5)).map((rec, idx) => (
            <div
              key={rec.id}
              className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12px]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-5 text-[11px] font-bold font-mono-nums text-slate-400 shrink-0">
                  {idx + 1}.
                </span>
                <span
                  className={`w-7 h-7 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 ${
                    rec.result === 'W'
                      ? 'bg-emerald-100 dark:bg-emerald-950/70 text-[#15803d] dark:text-[#5BE800]'
                      : 'bg-rose-100 dark:bg-rose-950/70 text-[#dc2626] dark:text-rose-400'
                  }`}
                >
                  {rec.result === 'W'
                    ? pickLang(activeCode, { en: 'W', hi: 'जीत', bn: 'জয়', ur: 'جیت', ar: 'ف' })
                    : pickLang(activeCode, { en: 'L', hi: 'हार', bn: 'হার', ur: 'ہار', ar: 'خ' })}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white truncate">
                    vs {rec.opponentFlag} {rec.opponent}
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate font-mono-nums">
                    {activeRecordTeam.shortName} {rec.teamScore} · {rec.opponent} {rec.oppScore}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div
                  className={`text-[11px] font-extrabold ${
                    rec.result === 'W'
                      ? 'text-[#16a34a] dark:text-[#5BE800]'
                      : 'text-[#dc2626] dark:text-rose-400'
                  }`}
                >
                  {pickLang(activeCode, {
                    en: rec.marginEn,
                    bn: rec.marginBn,
                    hi: rec.marginHi,
                    ur: rec.marginUr,
                    ar: rec.marginAr
                  })}
                </div>
                <div className="text-[10px] text-slate-400">
                  {rec.date} · {rec.venue}
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAll10((p) => !p)}
          className="w-full py-2 text-center text-[11.5px] font-bold text-[#16a34a] dark:text-[#5BE800] bg-slate-50 dark:bg-[#0F1623] border-t border-slate-100 dark:border-slate-800 cursor-pointer flex items-center justify-center gap-1"
        >
          <span>
            {showAll10
              ? pickLang(activeCode, {
                  en: 'Show Less (5)',
                  hi: 'कम देखें (5)',
                  bn: 'সংক্ষেপে দেখুন (৫টি)',
                  ur: 'کم دیکھیں (5)',
                  ar: 'عرض أقل (5)'
                })
              : pickLang(activeCode, {
                  en: 'View All 10 Matches',
                  hi: 'सभी 10 मैच देखें',
                  bn: 'পুরো ১০ ম্যাচ দেখুন',
                  ur: 'تمام 10 میچ دیکھیں',
                  ar: 'عرض كل الـ 10 مباريات'
                })}
          </span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAll10 ? 'rotate-180' : ''}`} />
        </button>
      </section>

      {/* 4. HEAD TO HEAD (Total Wins + Last 5 Direct Clashes) */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between px-0.5">
          <h3 className="text-[14.5px] font-extrabold">
            {pickLang(activeCode, {
              en: 'Head to Head',
              hi: 'आमने-सामने (Head to Head)',
              bn: 'মুখোমুখি লড়াই (Head to Head)',
              ur: 'آمنے سامنے (Head to Head)',
              ar: 'المواجهات المباشرة'
            })}
          </h3>
          <span className="text-[11.5px] text-[#4b5563] dark:text-slate-400">
            {pickLang(activeCode, {
              en: `Last ${h2h.total} Matches`,
              hi: `पिछले ${h2h.total} मैच`,
              bn: `শেষ ${h2h.total} ম্যাচ`,
              ur: `آخری ${h2h.total} میچز`,
              ar: `آخر ${h2h.total} مباريات`
            })}
          </span>
        </div>
        <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-[#eaecf0] dark:border-slate-800 overflow-hidden shadow-2xs">
          <div className="px-6 py-3.5 flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-col items-center gap-1 min-w-[60px]">
              <span className="w-10 h-10 rounded-full bg-[#f8fafc] dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[22px]">
                {match.team1.flag}
              </span>
              <span className="text-[12.5px] font-bold">{match.team1.shortName}</span>
            </div>

            <div className="flex items-center gap-4 font-mono-nums">
              <span className="text-[28px] font-black text-[#16a34a] dark:text-[#5BE800] leading-none">
                {h2h.t1Wins}
              </span>
              <span className="w-px h-7 bg-[#e5e7eb] dark:bg-slate-700" />
              <span className="text-[28px] font-black text-sky-600 dark:text-sky-400 leading-none">
                {h2h.t2Wins}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1 min-w-[60px]">
              <span className="w-10 h-10 rounded-full bg-[#f8fafc] dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[22px]">
                {match.team2.flag}
              </span>
              <span className="text-[12.5px] font-bold">{match.team2.shortName}</span>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {directH2HList.map((item) => (
              <div
                key={item.id}
                className="px-3.5 py-2 flex items-center justify-between gap-2 text-[11.5px]"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 dark:text-slate-100">
                    {item.winnerFlag}{' '}
                    {pickLang(activeCode, {
                      en: item.marginEn,
                      bn: item.marginBn,
                      hi: item.marginHi,
                      ur: item.marginUr,
                      ar: item.marginAr
                    })}
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 font-mono-nums">
                    {match.team1.shortName} {item.t1Score} vs {match.team2.shortName} {item.t2Score}
                  </div>
                </div>
                <div className="text-right text-[10px] text-slate-400 shrink-0">
                  <div>{item.date}</div>
                  <div>{item.venue}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. KEY PLAYERS TO WATCH & FULL PLAYING XI */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-[14.5px] font-extrabold flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-[#f59e0b]" />
            <span>
              {pickLang(activeCode, {
                en: 'Key Players & Playing XI',
                hi: 'प्रमुख खिलाड़ी और प्लेइंग XI',
                bn: 'নজর রাখার মতো তারকা খেলোয়াড় ও একাদশ',
                ur: 'اہم کھلاڑی اور پلیئنگ XI',
                ar: 'أبرز اللاعبين والتشكيلة'
              })}
            </span>
          </h3>
          <button
            type="button"
            onClick={onOpenSquads}
            className="text-[11px] font-bold text-[#16a34a] dark:text-[#5BE800] cursor-pointer flex items-center gap-0.5"
          >
            <span>
              {pickLang(activeCode, {
                en: 'Full Squads',
                hi: 'पूरा स्क्वाड',
                bn: 'সব স্কোয়াড',
                ur: 'مکمل اسکواڈ',
                ar: 'كل التشكيلة'
              })}
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-[#eaecf0] dark:border-slate-800 p-3.5 space-y-3 shadow-2xs">
          {keyPlayers.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                {pickLang(activeCode, {
                  en: 'Players in Focus (tap for stats):',
                  hi: 'स्टार खिलाड़ी (आँकड़े देखने के लिए टैप करें):',
                  bn: 'সেরা পারফরমার (ট্যাপ করলে প্রোফাইল দেখবেন):',
                  ur: 'اہم کھلاڑی (ریکارڈ کے لیے ٹیپ کریں):',
                  ar: 'لاعبون تحت الأضواء (اضغط للإحصائيات):'
                })}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {keyPlayers.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => onSelectPlayer?.(name)}
                    className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[11.5px] font-bold text-[#15803d] dark:text-[#5BE800] cursor-pointer hover:brightness-95"
                  >
                    ⭐ {name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Playing XI Switcher right inside INF */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5">
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0B111C] mb-2">
              {[
                { key: 'team1' as const, team: match.team1 },
                { key: 'team2' as const, team: match.team2 }
              ].map((tItem) => (
                <button
                  key={tItem.key}
                  type="button"
                  onClick={() => setSquadTeamView(tItem.key)}
                  className={`py-1.5 px-2 rounded-lg text-[11.5px] font-extrabold cursor-pointer transition-colors ${
                    squadTeamView === tItem.key
                      ? 'bg-slate-900 text-white dark:bg-[#5BE800] dark:text-black'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tItem.team.flag} {tItem.team.shortName} XI
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {activeSquadList.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => onSelectPlayer?.(p.name)}
                  className="text-left px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B111C] border border-slate-100 dark:border-slate-800 hover:border-[#16a34a] cursor-pointer"
                >
                  <div className="text-[11.5px] font-bold text-slate-900 dark:text-white truncate">
                    {p.name}
                    {p.isCaptain ? ' (C)' : ''}
                    {p.isKeeper ? ' (WK)' : ''}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {p.role}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. MATCH DETAILS, OFFICIALS, BROADCAST & SIMPLE RULES */}
      <section className="space-y-2">
        <h3 className="text-[14.5px] font-extrabold px-0.5">
          {pickLang(activeCode, {
            en: 'Date, Officials, TV & Match Rules',
            hi: 'तारीख, अंपायर, टीवी और मैच के नियम',
            bn: 'তারিখ, টস, আম্পায়ার ও খেলার নিয়ম',
            ur: 'تاریخ، امپائرز، ٹی وی اور میچ کے اصول',
            ar: 'التاريخ والحكام والبث وقواعد المباراة'
          })}
        </h3>
        <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-[#eaecf0] dark:border-slate-800 divide-y divide-[#f1f3f5] dark:divide-slate-800 text-[12.5px] shadow-2xs">
          <div className="px-3.5 py-2.5 flex items-center gap-3">
            <Calendar className="w-4 h-4 text-[#ef4444] shrink-0" />
            <span className="font-medium text-[#1f2937] dark:text-slate-200">
              {match.matchInfo.date}, {match.matchInfo.time}
            </span>
          </div>
          <div className="px-3.5 py-2.5 flex items-center gap-3">
            <Coins className="w-4 h-4 text-[#f59e0b] shrink-0" />
            <span className="font-medium text-[#1f2937] dark:text-slate-200">
              {match.toss || 'Toss scheduled shortly'}
            </span>
          </div>
          <div className="px-3.5 py-2.5 flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#dc2626] shrink-0 mt-0.5" />
            <div className="leading-snug">
              <div className="font-medium text-[#1f2937] dark:text-slate-200">{match.venue}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {pickLang(activeCode, {
                  en: `Capacity: ${venueProfile.capacity}`,
                  hi: `दर्शक क्षमता: ${venueProfile.capacity}`,
                  bn: `দর্শক ধারণক্ষমতা: ${venueProfile.capacity}`,
                  ur: `گنجائش: ${venueProfile.capacity}`,
                  ar: `السعة: ${venueProfile.capacity}`
                })}
              </div>
            </div>
          </div>
          <div className="px-3.5 py-2.5 flex items-start gap-3">
            <Shield className="w-4 h-4 text-[#16a34a] shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-[12px]">
              <div>
                <span className="text-slate-500 dark:text-slate-400">
                  {pickLang(activeCode, {
                    en: 'On-field Umpires: ',
                    hi: 'मैदानी अंपायर: ',
                    bn: 'মাঠের আম্পায়ার: ',
                    ur: 'آن فیلڈ امپائرز: ',
                    ar: 'حكام الملعب: '
                  })}
                </span>
                <span className="font-semibold">{match.matchInfo.umpires}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">
                  {pickLang(activeCode, {
                    en: 'TV Umpire / Referee: ',
                    hi: 'टीवी अंपायर / रेफरी: ',
                    bn: 'টিভি আম্পায়ার / রেফারি: ',
                    ur: 'ٹی وی امپائر / ریفری: ',
                    ar: 'حكم التلفاز / المراقب: '
                  })}
                </span>
                <span className="font-semibold">
                  {match.matchInfo.thirdUmpire} · {match.matchInfo.referee}
                </span>
              </div>
            </div>
          </div>
          <div className="px-3.5 py-2.5 flex items-start gap-3">
            <BookOpen className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            <div className="text-[11.5px] leading-snug">
              <span className="font-bold text-slate-800 dark:text-slate-100">
                {pickLang(activeCode, {
                  en: 'Match Rules: ',
                  hi: 'मैच के नियम: ',
                  bn: 'সহজ নিয়ম: ',
                  ur: 'میچ کے اصول: ',
                  ar: 'قواعد المباراة: '
                })}
              </span>
              <span className="text-slate-600 dark:text-slate-300">{formatRulesSummary}</span>
            </div>
          </div>
          <div className="px-3.5 py-2.5 flex items-center gap-3">
            <Radio className="w-4 h-4 text-purple-500 shrink-0" />
            <div className="text-[11.5px]">
              <span className="font-bold text-slate-800 dark:text-slate-100">
                {pickLang(activeCode, {
                  en: 'Broadcast: ',
                  hi: 'लाइव प्रसारण: ',
                  bn: 'লাইভ সম্প্রচার: ',
                  ur: 'براہ راست نشریات: ',
                  ar: 'البث المباشر: '
                })}
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                {pickLang(activeCode, {
                  en: 'T Sports, Star Sports, Willow TV & Cricket Master Live',
                  hi: 'स्टार स्पोर्ट्स, जियो सिनेमा, टी स्पोर्ट्स और क्रिकेट मास्टर लाइव',
                  bn: 'টি স্পোর্টস, গাজী টিভি, র‍্যাবিটহোল ও ক্রিকেট মাস্টার লাইভ',
                  ur: 'پی ٹی وی اسپورٹس، ٹین اسپورٹس، تماشا اور کرکٹ ماسٹر لائیو',
                  ar: 'ستار سبورتس، ويلو تي في وكريكيت ماستر مباشر'
                })}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. VENUE WEATHER FORECAST */}
      <section className="space-y-2">
        <h3 className="text-[14.5px] font-extrabold px-0.5">
          {pickLang(activeCode, {
            en: 'Venue Weather',
            hi: 'स्टेडियम का मौसम रिपोर्ट',
            bn: 'স্টেডিয়ামের আবহাওয়া রিপোর্ট',
            ur: 'اسٹیڈیم کا موسم',
            ar: 'طقس الملعب'
          })}
        </h3>
        <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-[#eaecf0] dark:border-slate-800 p-3.5 space-y-2.5 shadow-2xs">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#fefce8] dark:bg-amber-950/30 border border-[#fde68a] dark:border-amber-800/50 p-3.5 flex flex-col items-center justify-center text-center gap-1.5 min-h-[124px]">
              <div className="w-10 h-10 rounded-full bg-[#fef08a] dark:bg-amber-900/60 flex items-center justify-center text-[#b45309] dark:text-amber-300">
                <Sun className="w-5 h-5" />
              </div>
              <div className="text-[22px] font-bold font-mono-nums text-[#78350f] dark:text-amber-200 leading-none">
                {venueProfile.tempC}°C
              </div>
              <div className="text-[12px] font-medium text-[#92400e] dark:text-amber-300">
                {venueProfile.condition}
              </div>
            </div>

            <div className="rounded-xl bg-[#eef2ff] dark:bg-indigo-950/30 p-2 flex flex-col justify-between gap-2 min-h-[124px]">
              <div className="grid grid-cols-2 gap-2 flex-1">
                <div className="bg-white dark:bg-slate-900 rounded-lg p-2 flex flex-col items-center justify-center text-center">
                  <Umbrella className="w-4 h-4 text-[#4f46e5] mb-1" />
                  <span className="text-[12px] font-bold font-mono-nums">
                    {venueProfile.rainPct}%
                  </span>
                  <span className="text-[9px] font-semibold text-[#6366f1] uppercase">
                    {pickLang(activeCode, { en: 'RAIN', hi: 'बारिश', bn: 'বৃষ্টি', ur: 'بارش', ar: 'مطر' })}
                  </span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-lg p-2 flex flex-col items-center justify-center text-center">
                  <Droplets className="w-4 h-4 text-[#0d9488] mb-1" />
                  <span className="text-[12px] font-bold font-mono-nums">
                    {venueProfile.humidityPct}%
                  </span>
                  <span className="text-[9px] font-semibold text-[#14b8a6] uppercase">
                    {pickLang(activeCode, { en: 'HUMIDITY', hi: 'नमी', bn: 'আর্দ্রতা', ur: 'نمی', ar: 'رطوبة' })}
                  </span>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg py-1.5 px-3 flex items-center justify-center gap-2 text-center">
                <Wind className="w-4 h-4 text-[#7c3aed]" />
                <span className="text-[12px] font-bold font-mono-nums">
                  {venueProfile.windKmh} Km/h
                </span>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
            {match.fantasy.weatherReport}
          </p>
        </div>
      </section>

      {/* 8. VENUE SCORING PATTERN & PHASE AVERAGES */}
      <section className="space-y-2">
        <h3 className="text-[14.5px] font-extrabold px-0.5">
          {pickLang(activeCode, {
            en: 'Venue Scoring & Win Pattern',
            hi: 'मैदान के रन आँकड़े और जीत रिकॉर्ड',
            bn: 'মাঠের রানের ধরন ও জেতার রেকর্ড',
            ur: 'گراؤنڈ کے اسکورنگ اور جیت کے اعدادوشمار',
            ar: 'إحصائيات التهديف والفوز في الملعب'
          })}
        </h3>
        <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-[#eaecf0] dark:border-slate-800 p-4 space-y-3.5 shadow-2xs">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-[16px] font-bold font-mono-nums">{venueProfile.avg1st}</div>
              <div className="text-[10.5px] text-[#4b5563] dark:text-slate-400">
                {pickLang(activeCode, {
                  en: '1st Bat Avg',
                  hi: 'पहली पारी औसत',
                  bn: '১ম ইনিংস গড়',
                  ur: 'پہلی اننگز اوسط',
                  ar: 'متوسط الشوط 1'
                })}
              </div>
            </div>
            <div>
              <div className="text-[16px] font-bold font-mono-nums">{venueProfile.avg2nd}</div>
              <div className="text-[10.5px] text-[#4b5563] dark:text-slate-400">
                {pickLang(activeCode, {
                  en: '2nd Bat Avg',
                  hi: 'दूसरी पारी औसत',
                  bn: '২য় ইনিংস গড়',
                  ur: 'دوسری اننگز اوسط',
                  ar: 'متوسط الشوط 2'
                })}
              </div>
            </div>
            <div>
              <div className="text-[16px] font-bold font-mono-nums">{venueProfile.highest}</div>
              <div className="text-[10.5px] text-[#4b5563] dark:text-slate-400">
                {pickLang(activeCode, {
                  en: 'Highest Total',
                  hi: 'सर्वोच्च स्कोर',
                  bn: 'সর্বোচ্চ দলীয়',
                  ur: 'سب سے بڑا اسکور',
                  ar: 'أعلى مجموع'
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center bg-slate-50 dark:bg-[#0B111C] rounded-xl p-2.5 text-[11.5px]">
            <div>
              <div className="font-bold font-mono-nums text-[#16a34a] dark:text-[#5BE800]">
                {venueProfile.highestChased}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {pickLang(activeCode, {
                  en: 'Highest Chased',
                  hi: 'सबसे बड़ा सफल लक्ष्य',
                  bn: 'সর্বোচ্চ রান তাড়া করে জয়',
                  ur: 'سب سے بڑا کامیاب تعاقب',
                  ar: 'أعلى مطاردة ناجحة'
                })}
              </div>
            </div>
            <div>
              <div className="font-bold font-mono-nums text-rose-500">{venueProfile.lowest}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {pickLang(activeCode, {
                  en: 'Lowest Total',
                  hi: 'न्यूनतम स्कोर',
                  bn: 'সর্বনিম্ন দলীয় স্কোর',
                  ur: 'سب سے کم اسکور',
                  ar: 'أقل مجموع'
                })}
              </div>
            </div>
          </div>

          {/* Phase Scoring Breakdown */}
          <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
            <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 p-2">
              <div className="font-bold text-slate-900 dark:text-white font-mono-nums">
                {venueProfile.powerplayAvg}
              </div>
              <div className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                {pickLang(activeCode, {
                  en: 'Powerplay',
                  hi: 'पावरप्ले औसत',
                  bn: 'পাওয়ারপ্লে গড়',
                  ur: 'پاور پلے',
                  ar: 'باور بلاي'
                })}
              </div>
            </div>
            <div className="rounded-lg bg-sky-50/70 dark:bg-sky-950/30 p-2">
              <div className="font-bold text-slate-900 dark:text-white font-mono-nums">
                {venueProfile.middleAvg}
              </div>
              <div className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                {pickLang(activeCode, {
                  en: 'Middle Ov',
                  hi: 'बीच के ओवर',
                  bn: 'মাঝের ওভার',
                  ur: 'درمیانی اوورز',
                  ar: 'الأوفرات الوسطى'
                })}
              </div>
            </div>
            <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/30 p-2">
              <div className="font-bold text-slate-900 dark:text-white font-mono-nums">
                {venueProfile.deathAvg}
              </div>
              <div className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                {pickLang(activeCode, {
                  en: 'Death Ov',
                  hi: 'डेथ ओवर औसत',
                  bn: 'শেষ ওভার গড়',
                  ur: 'آخری اوورز',
                  ar: 'أوفرات النهاية'
                })}
              </div>
            </div>
          </div>

          <div className="border-t border-[#f1f3f5] dark:border-slate-800 pt-3">
            <div className="text-center text-[12px] font-semibold text-[#111827] dark:text-slate-200 mb-2.5">
              {pickLang(activeCode, {
                en: 'Matches Won (Bat 1st vs Bat 2nd)',
                hi: 'पहले बल्लेबाज़ी बनाम बाद में बल्लेबाज़ी से जीत',
                bn: 'আগে ব্যাট করে বনাম পরে ব্যাট করে জয়',
                ur: 'پہلے بیٹنگ بمقابلہ بعد میں بیٹنگ سے جیت',
                ar: 'المباريات الفائزة (الضرب أولاً مقابل ثانياً)'
              })}
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <div className="flex items-center justify-center gap-2.5">
                <DonutRing pct={venueProfile.won1stPct} color="#16a34a" />
                <div className="text-center">
                  <div className="text-[15px] font-bold font-mono-nums">
                    {venueProfile.won1stCount}
                  </div>
                  <div className="text-[10.5px] text-[#4b5563] dark:text-slate-400">
                    {pickLang(activeCode, {
                      en: '1st Bat',
                      hi: 'पहले बैटिंग',
                      bn: 'আগে ব্যাট',
                      ur: 'پہلے بیٹنگ',
                      ar: 'ضرب أول'
                    })}
                  </div>
                </div>
              </div>

              <span className="w-px h-10 bg-[#e5e7eb] dark:bg-slate-700" />

              <div className="flex items-center justify-center gap-2.5">
                <div className="text-center">
                  <div className="text-[15px] font-bold font-mono-nums">
                    {venueProfile.won2ndCount}
                  </div>
                  <div className="text-[10.5px] text-[#4b5563] dark:text-slate-400">
                    {pickLang(activeCode, {
                      en: '2nd Bat',
                      hi: 'बाद में बैटिंग',
                      bn: 'পরে ব্যাট',
                      ur: 'بعد میں بیٹنگ',
                      ar: 'ضرب ثانٍ'
                    })}
                  </div>
                </div>
                <DonutRing pct={100 - venueProfile.won1stPct} color="#dc2626" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. VENUE RECENT MATCHES */}
      <section className="space-y-2">
        <h3 className="text-[14.5px] font-extrabold px-0.5">
          {pickLang(activeCode, {
            en: 'Venue Recent Matches',
            hi: 'इस मैदान के हालिया मैच',
            bn: 'এই মাঠের সাম্প্রতিক ম্যাচগুলো',
            ur: 'اس گراؤنڈ کے حالیہ میچز',
            ar: 'المباريات الأخيرة في هذا الملعب'
          })}
        </h3>
        <div className="space-y-2.5">
          {recentVenueMatches.map((item) => {
            if ('team1' in item) {
              const s1 = item.team1.score.replace('/', '-');
              const s2 = item.team2.score.replace('/', '-');
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => onSelectMatch?.(item.id)}
                  className="w-full text-left bg-white dark:bg-[#131A26] rounded-xl border border-[#eaecf0] dark:border-slate-800 overflow-hidden shadow-2xs hover:border-[#16a34a]/50 transition-colors cursor-pointer"
                >
                  <div className="px-3.5 pt-2.5 pb-2 border-b border-[#f1f3f5] dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-bold truncate">{item.series}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                      {item.matchInfo.date}
                    </span>
                  </div>
                  <div className="px-4 py-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{item.team1.flag}</span>
                      <div>
                        <div className="text-[13px] font-bold font-mono-nums">{s1}</div>
                        <div className="text-[11px] text-slate-500">{item.team1.shortName}</div>
                      </div>
                    </div>
                    <Zap className="w-3.5 h-3.5 text-[#9ca3af]" />
                    <div className="flex items-center justify-end gap-2 text-right">
                      <div>
                        <div className="text-[13px] font-bold font-mono-nums">{s2}</div>
                        <div className="text-[11px] text-slate-500">{item.team2.shortName}</div>
                      </div>
                      <span className="text-lg">{item.team2.flag}</span>
                    </div>
                  </div>
                  <div className="bg-[#f9fafb] dark:bg-slate-800/70 px-3 py-1.5 text-center text-[11.5px] font-semibold text-[#16a34a] dark:text-[#5BE800]">
                    {item.statusText}
                  </div>
                </button>
              );
            }

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-[#131A26] rounded-xl border border-[#eaecf0] dark:border-slate-800 overflow-hidden shadow-2xs"
              >
                <div className="px-3.5 pt-2.5 pb-2 border-b border-[#f1f3f5] dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-bold truncate">{item.series}</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    {item.dateLine}
                  </span>
                </div>
                <div className="px-4 py-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{item.t1Flag}</span>
                    <div>
                      <div className="text-[13px] font-bold font-mono-nums">{item.t1Score}</div>
                      <div className="text-[11px] text-slate-500">{item.t1Short}</div>
                    </div>
                  </div>
                  <Zap className="w-3.5 h-3.5 text-[#9ca3af]" />
                  <div className="flex items-center justify-end gap-2 text-right">
                    <div>
                      <div className="text-[13px] font-bold font-mono-nums">{item.t2Score}</div>
                      <div className="text-[11px] text-slate-500">{item.t2Short}</div>
                    </div>
                    <span className="text-lg">{item.t2Flag}</span>
                  </div>
                </div>
                <div className="bg-[#f9fafb] dark:bg-slate-800/70 px-3 py-1.5 text-center text-[11.5px] font-semibold text-[#16a34a] dark:text-[#5BE800]">
                  {item.result}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. INLINE POINTS TABLE */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-[14.5px] font-extrabold flex items-center gap-1.5">
            <Table2 className="w-4 h-4 text-[#16a34a]" />
            <span>
              {match.series}{' '}
              {pickLang(activeCode, {
                en: 'Points Table',
                hi: 'पॉइंट्स टेबल',
                bn: 'পয়েন্ট টেবিল',
                ur: 'پوائنٹس ٹیبل',
                ar: 'جدول النقاط'
              })}
            </span>
          </h3>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {pickLang(activeCode, {
              en: 'Top 4 qualify',
              hi: 'शीर्ष 4 टीमें प्लेऑफ़ में',
              bn: 'শীর্ষ ৪ দল প্লে-অফে',
              ur: 'ٹاپ 4 ٹیمیں پلے آف میں',
              ar: 'تتأهل أفضل 4 فرق'
            })}
          </span>
        </div>

        <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-[#eaecf0] dark:border-slate-800 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-[11.5px] text-left">
              <thead className="bg-slate-50 dark:bg-[#0F1623] text-slate-500 dark:text-slate-400 font-bold border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="py-2 px-3">
                    {pickLang(activeCode, { en: 'Team', hi: 'टीम', bn: 'দল', ur: 'ٹیم', ar: 'الفريق' })}
                  </th>
                  <th className="py-2 px-1.5 text-center">
                    {pickLang(activeCode, { en: 'M', hi: 'मैच', bn: 'ম্যাচ', ur: 'میچ', ar: 'ل' })}
                  </th>
                  <th className="py-2 px-1.5 text-center">
                    {pickLang(activeCode, { en: 'W', hi: 'जीत', bn: 'জয়', ur: 'جیت', ar: 'ف' })}
                  </th>
                  <th className="py-2 px-1.5 text-center">
                    {pickLang(activeCode, { en: 'L', hi: 'हार', bn: 'হার', ur: 'ہار', ar: 'خ' })}
                  </th>
                  <th className="py-2 px-1.5 text-center">
                    {pickLang(activeCode, { en: 'PTS', hi: 'अंक', bn: 'পয়েন্ট', ur: 'پوائنٹس', ar: 'نقاط' })}
                  </th>
                  <th className="py-2 px-3 text-right">NRR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono-nums">
                {getSeriesPointsTable(match).map((row) => {
                  const isPlayingTeam =
                    row.shortName.toLowerCase() === match.team1.shortName.toLowerCase() ||
                    row.shortName.toLowerCase() === match.team2.shortName.toLowerCase() ||
                    row.team.toLowerCase() === match.team1.name.toLowerCase() ||
                    row.team.toLowerCase() === match.team2.name.toLowerCase();

                  return (
                    <tr
                      key={row.pos}
                      className={
                        isPlayingTeam
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/35'
                          : row.pos <= 4
                            ? 'bg-slate-50/40 dark:bg-slate-900/20'
                            : ''
                      }
                    >
                      <td className="py-2 px-3 font-sans">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-4 text-[10.5px] font-mono-nums font-bold text-slate-400 shrink-0">
                            {row.pos}
                          </span>
                          <span className="text-sm shrink-0">{row.flag}</span>
                          <span
                            className={`truncate ${
                              isPlayingTeam
                                ? 'font-black text-[#15803d] dark:text-[#5BE800]'
                                : 'font-semibold text-slate-800 dark:text-slate-100'
                            }`}
                          >
                            {row.shortName}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 px-1.5 text-center text-slate-600 dark:text-slate-300">
                        {row.played}
                      </td>
                      <td className="py-2 px-1.5 text-center font-bold text-slate-900 dark:text-white">
                        {row.won}
                      </td>
                      <td className="py-2 px-1.5 text-center text-slate-600 dark:text-slate-300">
                        {row.lost}
                      </td>
                      <td className="py-2 px-1.5 text-center font-black text-[#16a34a] dark:text-[#5BE800]">
                        {row.pts}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-600 dark:text-slate-300">
                        {row.nrr}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
