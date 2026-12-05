export const RTL_LANG_CODES = new Set(['ar', 'ur', 'fa']);

export function isRtlLanguage(langCode: string): boolean {
  return RTL_LANG_CODES.has(langCode);
}

export type TranslationKey =
  | 'navHome'
  | 'navMatches'
  | 'navVideos'
  | 'navNews'
  | 'navMore'
  | 'premium'
  | 'pro'
  | 'watch'
  | 'heroHeadline'
  | 'buzz'
  | 'fantasyPredictions'
  | 'browseSeries'
  | 'browseTeams'
  | 'records'
  | 'featuredVideos'
  | 'allVideos'
  | 'topStories'
  | 'seeAll'
  | 'pointsTable'
  | 'schedule'
  | 'all'
  | 'live'
  | 'upcoming'
  | 'recent'
  | 'international'
  | 'league'
  | 'domestic'
  | 'matchCenter'
  | 'info'
  | 'scorecard'
  | 'squads'
  | 'overs'
  | 'highlights'
  | 'graphs'
  | 'polls'
  | 'seriesStats'
  | 'table'
  | 'more'
  | 'squadsTitle'
  | 'browseSeriesArchives'
  | 'browsePlayersProfiles'
  | 'recordsStatistics'
  | 'iccRankings'
  | 'fantasyMaster11'
  | 'goPremiumLine'
  | 'notificationSettings'
  | 'themeLabel'
  | 'darkMode'
  | 'lightMode'
  | 'audioMatchAlerts'
  | 'on'
  | 'muted'
  | 'switchLabel'
  | 'backToMoreMenu'
  | 'cricketSchedule'
  | 'plans'
  | 'logIn'
  | 'knowMore'
  | 'showLess'
  | 'subscribe'
  | 'activeCancel'
  | 'planTitle'
  | 'planBullet'
  | 'autoRenewNote'
  | 'termsOfService'
  | 'alreadySubscribed'
  | 'haveCoupon'
  | 'redeem'
  | 'removeAds'
  | 'searchPlaceholder'
  | 'autoDetectCountry'
  | 'liveShowsOriginals'
  | 'matchesTab'
  | 'statsTab'
  | 'newsTab'
  | 'moreTitle'
  | 'myAccount'
  | 'buzzShorts'
  | 'browseTeam'
  | 'browsePlayer'
  | 'archives'
  | 'auctionTracker'
  | 'iccRankingsMen'
  | 'iccRankingsWomen'
  | 'iccWtc'
  | 'photos'
  | 'quotes'
  | 'getSupport'
  | 'rateApp'
  | 'preferences'
  | 'aboutApp'
  | 'liveMatches'
  | 'finished'
  | 'trendingSeries'
  | 'quickCategories'
  | 'liveLine'
  | 'matchPolls'
  | 'whoWillWin'
  | 'votesLabel'
  | 'favLabel'
  | 'projectedScore'
  | 'audioLine'
  | 'playersMenu'
  | 'noMatchesFilter'
  | 'showAllMatches'
  | 'featuredTab'
  | 'popularShorts'
  | 'yetToBat'
  | 'overLabel'
  | 'matchesCountLabel'
  | 'advertisement'
  | 'searchShort'
  | 'navAi'
  | 'navFeed'
  | 'navProfile'
  | 'upcomingMatches'
  | 'recentResults'
  | 'aiSignals'
  | 'commentary'
  | 'poll'
  | 'next10OvRuns'
  | 'askAiTitle'
  | 'proRemoveAds'
  | 'last6Balls';

type TranslationDict = Record<TranslationKey, string>;

const EN: TranslationDict = {
  navHome: 'Home',
  navMatches: 'Matches',
  navVideos: 'Videos',
  navNews: 'News',
  navMore: 'More',
  premium: 'Premium',
  pro: 'Pro',
  watch: 'Watch',
  heroHeadline: "Plenty of time for World Cup; can't compare Mirpur chase...",
  buzz: 'Buzz',
  fantasyPredictions: 'Fantasy Predictions',
  browseSeries: 'Browse Series',
  browseTeams: 'Browse Teams',
  records: 'Records',
  featuredVideos: 'FEATURED VIDEOS',
  allVideos: 'All Videos',
  topStories: 'TOP STORIES',
  seeAll: 'See All',
  pointsTable: 'POINTS TABLE',
  schedule: 'SCHEDULE',
  all: 'All',
  live: 'Live',
  upcoming: 'Upcoming',
  recent: 'Recent',
  international: 'International',
  league: 'League',
  domestic: 'Domestic',
  matchCenter: 'MATCH CENTER',
  info: 'INFO',
  scorecard: 'SCORECARD',
  squads: 'SQUADS',
  overs: 'OVERS',
  highlights: 'HIGHLIGHTS',
  graphs: 'Graphs',
  polls: 'Polls',
  seriesStats: 'Series Stats',
  table: 'Table',
  more: 'MORE',
  squadsTitle: 'Squads:',
  browseSeriesArchives: 'Browse Series & Archives',
  browsePlayersProfiles: 'Browse Players & Profiles',
  recordsStatistics: 'Records & Statistics',
  iccRankings: 'ICC Rankings',
  fantasyMaster11: 'Fantasy Master 11',
  goPremiumLine: 'Go Premium — Remove Ads ($1.99/mo)',
  notificationSettings: 'Notification Settings',
  themeLabel: 'Theme',
  darkMode: 'Dark Mode',
  lightMode: 'Light Mode',
  audioMatchAlerts: 'Audio Match Alerts',
  on: 'On',
  muted: 'Muted',
  switchLabel: 'Switch',
  backToMoreMenu: 'Back to More Menu',
  cricketSchedule: 'Cricket Schedule',
  plans: 'Plans',
  logIn: 'Log In',
  knowMore: 'Know More',
  showLess: 'Show Less',
  subscribe: 'Subscribe',
  activeCancel: 'Active • Cancel',
  planTitle: 'Cricket Master Plus Ads Free Plan',
  planBullet: 'Get Ad-Free experience on Cricket Master for a year! (Except Branded content & In-video ads)',
  autoRenewNote: 'This plan will auto-renew yearly at BDT 299',
  termsOfService: 'Terms of service:',
  alreadySubscribed: 'Already Subscribed?',
  haveCoupon: 'Have a coupon from our partners?',
  redeem: 'Redeem',
  removeAds: 'Remove Ads',
  searchPlaceholder: 'Search Matches, Players, Teams, Series, News...',
  autoDetectCountry: 'Auto (Country)',
  liveShowsOriginals: 'CRICKET MASTER SHOWS & ORIGINALS',
  matchesTab: 'MATCHES',
  statsTab: 'STATS',
  newsTab: 'NEWS',
  moreTitle: 'More',
  myAccount: 'My Account',
  buzzShorts: 'Buzz Shorts',
  browseTeam: 'Browse Team',
  browsePlayer: 'Browse Player',
  archives: 'Archives',
  auctionTracker: 'Auction Tracker',
  iccRankingsMen: 'ICC Rankings - Men',
  iccRankingsWomen: 'ICC Rankings - Women',
  iccWtc: 'ICC World Test Championship',
  photos: 'Photos',
  quotes: 'Quotes',
  getSupport: 'Get Support',
  rateApp: 'Rate the app',
  preferences: 'Preferences',
  aboutApp: 'About Cricket Master',
  liveMatches: 'Live Matches',
  finished: 'Finished',
  trendingSeries: 'Trending Series',
  quickCategories: 'Quick Categories',
  liveLine: 'Live Line',
  matchPolls: 'Match Polls',
  whoWillWin: 'Who will win today?',
  votesLabel: 'votes',
  favLabel: 'FAV',
  projectedScore: 'Proj',
  audioLine: 'Fast Audio Line',
  playersMenu: 'Players',
  noMatchesFilter: 'No matches found for this filter',
  showAllMatches: 'Show All Matches',
  featuredTab: 'Featured',
  popularShorts: 'Popular Shorts',
  yetToBat: 'Yet to bat',
  overLabel: 'Over',
  matchesCountLabel: 'Matches',
  advertisement: 'Advertisement',
  searchShort: 'Search',
  navAi: 'AI',
  navFeed: 'Feed',
  navProfile: 'Profile',
  upcomingMatches: 'Upcoming Matches',
  recentResults: 'Recent Results',
  aiSignals: 'AI Signals',
  commentary: 'Commentary',
  poll: 'Poll',
  next10OvRuns: 'Next 10 Ov Runs Prediction',
  askAiTitle: 'Ask Cricket AI',
  proRemoveAds: 'PRO · Remove Ads ৳199/mo',
  last6Balls: 'Last 6 Balls'
};

const BN: TranslationDict = {
  navHome: 'হোম',
  navMatches: 'ম্যাচ',
  navVideos: 'ভিডিও',
  navNews: 'সংবাদ',
  navMore: 'আরও',
  premium: 'প্রিমিয়াম',
  pro: 'প্রো',
  watch: 'দেখুন',
  heroHeadline: 'বিশ্বকাপের জন্য যথেষ্ট সময় আছে; ভারত-বাংলাদেশ ম্যাচ লাইভ দেখুন',
  buzz: 'বাজ',
  fantasyPredictions: 'ফ্যান্টাসি প্রেডিকশন',
  browseSeries: 'সিরিজ দেখুন',
  browseTeams: 'দলসমূহ',
  records: 'রেকর্ডস',
  featuredVideos: 'ফিচার্ড ভিডিও',
  allVideos: 'সব ভিডিও',
  topStories: 'শীর্ষ সংবাদ',
  seeAll: 'সব দেখুন',
  pointsTable: 'পয়েন্টস টেবিল',
  schedule: 'সময়সূচী',
  all: 'সব',
  live: 'লাইভ',
  upcoming: 'আসন্ন',
  recent: 'সাম্প্রতিক',
  international: 'আন্তর্জাতিক',
  league: 'লিগ',
  domestic: 'ঘরোয়া',
  matchCenter: 'ম্যাচ সেন্টার',
  info: 'তথ্য',
  scorecard: 'স্কোরকার্ড',
  squads: 'স্কোয়াড',
  overs: 'Over',
  highlights: 'হাইলাইটস',
  graphs: 'গ্রাফ',
  polls: 'পোল',
  seriesStats: 'সিরিজ স্ট্যাটস',
  table: 'টেবিল',
  more: 'আরও',
  squadsTitle: 'স্কোয়াডসমূহ:',
  browseSeriesArchives: 'সিরিজ ও আর্কাইভস',
  browsePlayersProfiles: 'খেলোয়াড় ও প্রোফাইল',
  recordsStatistics: 'রেকর্ড ও পরিসংখ্যান',
  iccRankings: 'আইসিসি র‍্যাঙ্কিং',
  fantasyMaster11: 'ফ্যান্টাসি মাস্টার ১১',
  goPremiumLine: 'প্রিমিয়াম নিন — বিজ্ঞাপন বন্ধ ($1.99/মাস)',
  notificationSettings: 'নোটিফিকেশন সেটিংস',
  themeLabel: 'থিম',
  darkMode: 'ডার্ক মোড',
  lightMode: 'লাইট মোড',
  audioMatchAlerts: 'অডিও ম্যাচ অ্যালার্ট',
  on: 'চালু',
  muted: 'মিউট',
  switchLabel: 'পরিবর্তন',
  backToMoreMenu: 'আরও মেনুতে ফিরুন',
  cricketSchedule: 'ক্রিকেট সূচি ও ফিক্সচার',
  plans: 'প্ল্যানসমূহ',
  logIn: 'লগ ইন',
  knowMore: 'বিস্তারিত',
  showLess: 'কম দেখুন',
  subscribe: 'সাবস্ক্রাইব',
  activeCancel: 'চালু • বাতিল',
  planTitle: 'ক্রিকেট মাস্টার প্লাস অ্যাডস ফ্রি প্ল্যান',
  planBullet: 'পুরো ১ বছরের জন্য ক্রিকেট মাস্টারে সম্পূর্ণ বিজ্ঞাপন-মুক্ত অভিজ্ঞতা পান!',
  autoRenewNote: 'এই প্ল্যানটি প্রতি বছর BDT 299-এ স্বয়ংক্রিয়ভাবে নবায়ন হবে',
  termsOfService: 'শর্তাবলী:',
  alreadySubscribed: 'আগে থেকেই সাবস্ক্রাইব করা?',
  haveCoupon: 'পার্টনার কুপন কোড আছে?',
  redeem: 'রিডিম',
  removeAds: 'অ্যাড বন্ধ',
  searchPlaceholder: 'ম্যাচ, খেলোয়াড়, দল, সিরিজ বা নিউজ খুঁজুন...',
  autoDetectCountry: 'অটো (দেশ অনুযায়ী)',
  liveShowsOriginals: 'ক্রিকেট মাস্টার শো ও অরিজিনালস',
  matchesTab: 'ম্যাচ',
  statsTab: 'পরিসংখ্যান',
  newsTab: 'সংবাদ',
  moreTitle: 'আরও',
  myAccount: 'আমার অ্যাকাউন্ট',
  buzzShorts: 'বাজ শর্টস',
  browseTeam: 'দল দেখুন',
  browsePlayer: 'খেলোয়াড় খুঁজুন',
  archives: 'আর্কাইভস',
  auctionTracker: 'অকশন ট্র্যাকার',
  iccRankingsMen: 'আইসিসি র‍্যাঙ্কিং - পুরুষ',
  iccRankingsWomen: 'আইসিসি র‍্যাঙ্কিং - নারী',
  iccWtc: 'আইসিসি বিশ্ব টেস্ট চ্যাম্পিয়নশিপ',
  photos: 'ছবি ও গ্যালারি',
  quotes: 'উক্তি ও মন্তব্য',
  getSupport: 'সাপোর্ট ও সহায়তা',
  rateApp: 'অ্যাপ রেটিং দিন',
  preferences: 'প্রেফারেন্স ও সেটিংস',
  aboutApp: 'ক্রিকেট মাস্টার সম্পর্কে',
  liveMatches: 'লাইভ ম্যাচসমূহ',
  finished: 'সমাপ্ত',
  trendingSeries: 'ট্রেন্ডিং সিরিজ',
  quickCategories: 'কুইক ক্যাটাগরি',
  liveLine: 'লাইভ লাইন',
  matchPolls: 'ম্যাচ পোল',
  whoWillWin: 'আজকের ম্যাচে কে জিতবে?',
  votesLabel: 'ভোট',
  favLabel: 'ফেভারিট',
  projectedScore: 'সম্ভাব্য',
  audioLine: 'ফাস্ট অডিও লাইন',
  playersMenu: 'খেলোয়াড়',
  noMatchesFilter: 'এই ক্যাটাগরিতে কোনো ম্যাচ পাওয়া যায়নি',
  showAllMatches: 'সব ম্যাচ দেখুন',
  featuredTab: 'ফিচার্ড',
  popularShorts: 'জনপ্রিয় শর্টস',
  yetToBat: 'ব্যাটিং বাকি',
  overLabel: 'Over',
  matchesCountLabel: 'ম্যাচ',
  advertisement: 'বিজ্ঞাপন',
  searchShort: 'খুঁজুন',
  navAi: 'AI',
  navFeed: 'ফিড',
  navProfile: 'প্রোফাইল',
  upcomingMatches: 'আসন্ন ম্যাচসমূহ',
  recentResults: 'সাম্প্রতিক ফলাফল',
  aiSignals: 'AI সিগন্যাল',
  commentary: 'ধারাভাষ্য',
  poll: 'পোল',
  next10OvRuns: 'পরবর্তী ১০ ওভার রান পূর্বাভাস',
  askAiTitle: 'ক্রিকেট AI কে জিজ্ঞাসা করুন',
  proRemoveAds: 'PRO · বিজ্ঞাপন মুক্ত ৳১৯৯/মাস',
  last6Balls: 'শেষ ৬ বল'
};

const HI: TranslationDict = {
  navHome: 'होम',
  navMatches: 'मैच',
  navVideos: 'वीडियो',
  navNews: 'समाचार',
  navMore: 'अधिक',
  premium: 'प्रीमियम',
  pro: 'प्रो',
  watch: 'देखें',
  heroHeadline: 'विश्व कप के लिए भरपूर समय है; भारत-बांग्लादेश लाइव मैच देखें',
  buzz: 'बज़',
  fantasyPredictions: 'फैंटेसी प्रेडिक्शन',
  browseSeries: 'सीरीज़ देखें',
  browseTeams: 'टीमें',
  records: 'रिकॉर्ड्स',
  featuredVideos: 'विशेष वीडियो',
  allVideos: 'सभी वीडियो',
  topStories: 'प्रमुख खबरें',
  seeAll: 'सभी देखें',
  pointsTable: 'पॉइंट्स टेबल',
  schedule: 'शेड्यूल',
  all: 'सभी',
  live: 'लाइव',
  upcoming: 'आगामी',
  recent: 'हाल के',
  international: 'अंतर्राष्ट्रीय',
  league: 'लीग',
  domestic: 'घरेलू',
  matchCenter: 'मैच सेंटर',
  info: 'जानकारी',
  scorecard: 'स्कोरकार्ड',
  squads: 'स्क्वाड',
  overs: 'ओवर',
  highlights: 'हाइलाइट्स',
  graphs: 'ग्राफ',
  polls: 'पोल',
  seriesStats: 'सीरीज़ आँकड़े',
  table: 'तालिका',
  more: 'अधिक',
  squadsTitle: 'टीम स्क्वाड:',
  browseSeriesArchives: 'सीरीज़ और आर्काइव',
  browsePlayersProfiles: 'खिलाड़ी और प्रोफ़ाइल',
  recordsStatistics: 'रिकॉर्ड और आँकड़े',
  iccRankings: 'ICC रैंकिंग',
  fantasyMaster11: 'फैंटेसी मास्टर 11',
  goPremiumLine: 'प्रीमियम लें — विज्ञापन हटाएँ ($1.99/माह)',
  notificationSettings: 'नोटिफिकेशन सेटिंग्स',
  themeLabel: 'थीम',
  darkMode: 'डार्क मोड',
  lightMode: 'लाइट मोड',
  audioMatchAlerts: 'ऑडियो मैच अलर्ट',
  on: 'चालू',
  muted: 'म्यूट',
  switchLabel: 'बदलें',
  backToMoreMenu: 'मेनू पर वापस जाएँ',
  cricketSchedule: 'क्रिकेट शेड्यूल',
  plans: 'प्लान्स',
  logIn: 'लॉग इन',
  knowMore: 'अधिक जानें',
  showLess: 'कम देखें',
  subscribe: 'सब्सक्राइब करें',
  activeCancel: 'सक्रिय • रद्द करें',
  planTitle: 'क्रिकेट मास्टर प्लस विज्ञापन-मुक्त प्लान',
  planBullet: 'पूरे 1 साल के लिए क्रिकेट मास्टर पर विज्ञापन-मुक्त अनुभव पाएँ!',
  autoRenewNote: 'यह प्लान प्रति वर्ष BDT 299 पर स्वतः नवीनीकृत होगा',
  termsOfService: 'सेवा की शर्तें:',
  alreadySubscribed: 'पहले से सब्सक्राइब किया है?',
  haveCoupon: 'पार्टनर कूपन कोड है?',
  redeem: 'रिडीम करें',
  removeAds: 'विज्ञापन हटाएँ',
  searchPlaceholder: 'मैच, खिलाड़ी, टीम, सीरीज़ या समाचार खोजें...',
  autoDetectCountry: 'ऑटो (देश के अनुसार)',
  liveShowsOriginals: 'क्रिकेट मास्टर शो और ओरिजिनल',
  matchesTab: 'मैच',
  statsTab: 'आँकड़े',
  newsTab: 'समाचार',
  moreTitle: 'अधिक',
  myAccount: 'मेरा अकाउंट',
  buzzShorts: 'बज़ शॉर्ट्स',
  browseTeam: 'टीमें देखें',
  browsePlayer: 'खिलाड़ी खोजें',
  archives: 'आर्काइव',
  auctionTracker: 'ऑक्शन ट्रैकर',
  iccRankingsMen: 'ICC रैंकिंग - पुरुष',
  iccRankingsWomen: 'ICC रैंकिंग - महिला',
  iccWtc: 'ICC वर्ल्ड टेस्ट चैंपियनशिप',
  photos: 'फ़ोटो गैलरी',
  quotes: 'कथन व कोट्स',
  getSupport: 'सपोर्ट प्राप्त करें',
  rateApp: 'ऐप को रेट करें',
  preferences: 'प्रेफ़रेंस व सेटिंग्स',
  aboutApp: 'क्रिकेट मास्टर के बारे में',
  liveMatches: 'लाइव मैच',
  finished: 'समाप्त',
  trendingSeries: 'ट्रेंडिंग सीरीज़',
  quickCategories: 'क्विक कैटेगरी',
  liveLine: 'लाइव लाइन',
  matchPolls: 'मैच पोल',
  whoWillWin: 'आज का मैच कौन जीतेगा?',
  votesLabel: 'वोट',
  favLabel: 'फेवरेट',
  projectedScore: 'अनुमानित',
  audioLine: 'फास्ट ऑडियो लाइन',
  playersMenu: 'खिलाड़ी',
  noMatchesFilter: 'इस फ़िल्टर में कोई मैच नहीं मिला',
  showAllMatches: 'सभी मैच देखें',
  featuredTab: 'फ़ीचर्ड',
  popularShorts: 'लोकप्रिय शॉर्ट्स',
  yetToBat: 'बल्लेबाज़ी बाकी',
  overLabel: 'ओवर',
  matchesCountLabel: 'मैच',
  advertisement: 'विज्ञापन',
  searchShort: 'खोजें',
  navAi: 'AI',
  navFeed: 'फ़ीड',
  navProfile: 'प्रोफ़ाइल',
  upcomingMatches: 'आगामी मैच',
  recentResults: 'हाल के परिणाम',
  aiSignals: 'AI सिग्नल',
  commentary: 'कमेंट्री',
  poll: 'पोल',
  next10OvRuns: 'अगले 10 ओवर रन अनुमान',
  askAiTitle: 'क्रिकेट AI से पूछें',
  proRemoveAds: 'PRO · विज्ञापन हटाएँ ৳199/माह',
  last6Balls: 'पिछली 6 गेंदें'
};

const AR: TranslationDict = {
  navHome: 'الرئيسية',
  navMatches: 'المباريات',
  navVideos: 'فيديو',
  navNews: 'الأخبار',
  navMore: 'المزيد',
  premium: 'بريميوم',
  pro: 'برو',
  watch: 'شاهد',
  heroHeadline: 'لدينا متسع من الوقت لكأس العالم؛ شاهد المباراة مباشرة الآن',
  buzz: 'أبرز اللقطات',
  fantasyPredictions: 'توقعات الفانتازي',
  browseSeries: 'تصفح البطولات',
  browseTeams: 'الفرق',
  records: 'الأرقام القياسية',
  featuredVideos: 'فيديوهات مميزة',
  allVideos: 'كل الفيديوهات',
  topStories: 'أهم الأخبار',
  seeAll: 'عرض الكل',
  pointsTable: 'جدول النقاط',
  schedule: 'الجدول',
  all: 'الكل',
  live: 'مباشر',
  upcoming: 'القادمة',
  recent: 'الأخيرة',
  international: 'دولي',
  league: 'دوري',
  domestic: 'محلي',
  matchCenter: 'مركز المباراة',
  info: 'معلومات',
  scorecard: 'بطاقة النتائج',
  squads: 'التشكيلات',
  overs: 'الأوفرات',
  highlights: 'ملخص',
  graphs: 'رسوم بيانية',
  polls: 'استطلاع',
  seriesStats: 'إحصائيات السلسلة',
  table: 'الجدول',
  more: 'المزيد',
  squadsTitle: 'التشكيلات:',
  browseSeriesArchives: 'السلاسل والأرشيف',
  browsePlayersProfiles: 'اللاعبون والملفات',
  recordsStatistics: 'الأرقام والإحصائيات',
  iccRankings: 'تصنيف ICC',
  fantasyMaster11: 'فانتازي ماستر 11',
  goPremiumLine: 'النسخة الاحترافية — بدون إعلانات ($1.99/شهر)',
  notificationSettings: 'إعدادات الإشعارات',
  themeLabel: 'المظهر',
  darkMode: 'الوضع الداكن',
  lightMode: 'الوضع الفاتح',
  audioMatchAlerts: 'تنبيهات الصوت المباشرة',
  on: 'مفعل',
  muted: 'مكتوم',
  switchLabel: 'تبديل',
  backToMoreMenu: 'العودة إلى القائمة',
  cricketSchedule: 'جدول مباريات الكريكيت',
  plans: 'الخطط',
  logIn: 'تسجيل الدخول',
  knowMore: 'اعرف المزيد',
  showLess: 'عرض أقل',
  subscribe: 'اشترك الآن',
  activeCancel: 'مفعل • إلغاء',
  planTitle: 'خطة كريكيت ماستر بلس بدون إعلانات',
  planBullet: 'استمتع بتجربة خالية من الإعلانات على كريكيت ماستر لمدة عام كامل!',
  autoRenewNote: 'سيتم تجديد هذه الخطة تلقائياً سنوياً مقابل BDT 299',
  termsOfService: 'شروط الخدمة:',
  alreadySubscribed: 'مشترك بالفعل؟',
  haveCoupon: 'هل لديك رمز قسيمة؟',
  redeem: 'استرداد',
  removeAds: 'إزالة الإعلانات',
  searchPlaceholder: 'ابحث عن المباريات، اللاعبين، الفرق أو الأخبار...',
  autoDetectCountry: 'تلقائي (حسب الدولة)',
  liveShowsOriginals: 'برامج كريكيت ماستر الحصرية',
  matchesTab: 'المباريات',
  statsTab: 'الإحصائيات',
  newsTab: 'الأخبار',
  moreTitle: 'المزيد',
  myAccount: 'حسابي',
  buzzShorts: 'مقاطع قصيرة',
  browseTeam: 'تصفح الفرق',
  browsePlayer: 'تصفح اللاعبين',
  archives: 'الأرشيف',
  auctionTracker: 'متابع المزاد',
  iccRankingsMen: 'تصنيف ICC - رجال',
  iccRankingsWomen: 'تصنيف ICC - سيدات',
  iccWtc: 'بطولة العالم للتست ICC',
  photos: 'الصور',
  quotes: 'اقتباسات',
  getSupport: 'الحصول على الدعم',
  rateApp: 'قيّم التطبيق',
  preferences: 'التفضيلات',
  aboutApp: 'حول كريكيت ماستر',
  liveMatches: 'مباريات مباشرة',
  finished: 'منتهية',
  trendingSeries: 'سلاسل رائجة',
  quickCategories: 'الأقسام السريعة',
  liveLine: 'البث المباشر السريع',
  matchPolls: 'استطلاع المباراة',
  whoWillWin: 'من سيفوز اليوم؟',
  votesLabel: 'صوت',
  favLabel: 'المرجح',
  projectedScore: 'المتوقع',
  audioLine: 'تعليق صوتي سريع',
  playersMenu: 'اللاعبون',
  noMatchesFilter: 'لا توجد مباريات في هذا التصنيف',
  showAllMatches: 'عرض كل المباريات',
  featuredTab: 'المميزة',
  popularShorts: 'مقاطع قصيرة رائجة',
  yetToBat: 'لم يبدأ الضرب',
  overLabel: 'أوفر',
  matchesCountLabel: 'مباريات',
  advertisement: 'إعلان',
  searchShort: 'بحث',
  navAi: 'ذكاء',
  navFeed: 'الأخبار',
  navProfile: 'حسابي',
  upcomingMatches: 'المباريات القادمة',
  recentResults: 'النتائج الأخيرة',
  aiSignals: 'إشارات AI',
  commentary: 'التعليق',
  poll: 'استطلاع',
  next10OvRuns: 'توقع أشواط الـ 10 أوفرات القادمة',
  askAiTitle: 'اسأل ذكاء الكريكيت',
  proRemoveAds: 'PRO · إزالة الإعلانات ৳199/شهر',
  last6Balls: 'آخر 6 كرات'
};

const UR: TranslationDict = {
  navHome: 'ہوم',
  navMatches: 'میچز',
  navVideos: 'ویڈیوز',
  navNews: 'خبریں',
  navMore: 'مزید',
  premium: 'پریمیم',
  pro: 'پرو',
  watch: 'دیکھیں',
  heroHeadline: 'ورلڈ کپ کے لیے کافی وقت ہے؛ لائیو میچ اور تبصرہ دیکھیں',
  buzz: 'بز',
  fantasyPredictions: 'فینٹسی پیشگوئیاں',
  browseSeries: 'سیریز دیکھیں',
  browseTeams: 'ٹیمیں',
  records: 'ریکارڈز',
  featuredVideos: 'نمایاں ویڈیوز',
  allVideos: 'تمام ویڈیوز',
  topStories: 'اہم خبریں',
  seeAll: 'سب دیکھیں',
  pointsTable: 'پوائنٹس ٹیبل',
  schedule: 'شیڈول',
  all: 'سب',
  live: 'لائیو',
  upcoming: 'آنے والے',
  recent: 'حالیہ',
  international: 'انٹرنیشنل',
  league: 'لیگ',
  domestic: 'ڈومیسٹک',
  matchCenter: 'میچ سینٹر',
  info: 'معلومات',
  scorecard: 'اسکور کارڈ',
  squads: 'اسکواڈز',
  overs: 'اوورز',
  highlights: 'ہائی لائٹس',
  graphs: 'گراف',
  polls: 'پول',
  seriesStats: 'سیریز اعدادوشمار',
  table: 'ٹیبل',
  more: 'مزید',
  squadsTitle: 'اسکواڈز:',
  browseSeriesArchives: 'سیریز اور آرکائیوز',
  browsePlayersProfiles: 'کھلاڑی اور پروفائلز',
  recordsStatistics: 'ریکارڈز اور اعدادوشمار',
  iccRankings: 'ICC رینکنگ',
  fantasyMaster11: 'فینٹسی ماسٹر 11',
  goPremiumLine: 'پریمیم حاصل کریں — اشتہارات بند ($1.99/ماہ)',
  notificationSettings: 'نوٹیفکیشن سیٹنگز',
  themeLabel: 'تھیم',
  darkMode: 'ڈارک موڈ',
  lightMode: 'لائٹ موڈ',
  audioMatchAlerts: 'آڈیو میچ الرٹس',
  on: 'آن',
  muted: 'میوٹ',
  switchLabel: 'تبدیل کریں',
  backToMoreMenu: 'مینیو پر واپس جائیں',
  cricketSchedule: 'کرکٹ شیڈول',
  plans: 'پلانز',
  logIn: 'لاگ ان',
  knowMore: 'مزید جانیں',
  showLess: 'کم دیکھیں',
  subscribe: 'سبسکرائب کریں',
  activeCancel: 'فعال • منسوخ',
  planTitle: 'کرکٹ ماسٹر پلس اشتہارات سے پاک پلان',
  planBullet: 'ایک پورے سال کے لیے کرکٹ ماسٹر پر اشتہارات کے بغیر تجربہ حاصل کریں!',
  autoRenewNote: 'یہ پلان سالانہ BDT 299 میں خود بخود تجدید ہوگا',
  termsOfService: 'سروس کی شرائط:',
  alreadySubscribed: 'پہلے سے سبسکرائب کیا ہوا ہے؟',
  haveCoupon: 'پارٹنر کوپن کوڈ ہے؟',
  redeem: 'ریڈیم کریں',
  removeAds: 'اشتہار ہٹائیں',
  searchPlaceholder: 'میچز، کھلاڑی، ٹیمیں یا خبریں تلاش کریں...',
  autoDetectCountry: 'آٹو (ملک کے مطابق)',
  liveShowsOriginals: 'کرکٹ ماسٹر شوز اور اوریجنلز',
  matchesTab: 'میچز',
  statsTab: 'اعدادوشمار',
  newsTab: 'خبریں',
  moreTitle: 'مزید',
  myAccount: 'میرا اکاؤنٹ',
  buzzShorts: 'بز شارٹس',
  browseTeam: 'ٹیمیں دیکھیں',
  browsePlayer: 'کھلاڑی دیکھیں',
  archives: 'آرکائیوز',
  auctionTracker: 'آکشن ٹریکر',
  iccRankingsMen: 'ICC رینکنگ - مرد',
  iccRankingsWomen: 'ICC رینکنگ - خواتین',
  iccWtc: 'ICC ورلڈ ٹیسٹ چیمپئن شپ',
  photos: 'تصاویر',
  quotes: 'اقوال و بیانات',
  getSupport: 'مدد حاصل کریں',
  rateApp: 'ایپ کو ریٹ کریں',
  preferences: 'ترجیحات',
  aboutApp: 'کرکٹ ماسٹر کے بارے میں',
  liveMatches: 'لائیو میچز',
  finished: 'مکمل',
  trendingSeries: 'ٹرینڈنگ سیریز',
  quickCategories: 'کوئیک کیٹیگریز',
  liveLine: 'لائیو لائن',
  matchPolls: 'میچ پول',
  whoWillWin: 'آج کا میچ کون جیتے گا؟',
  votesLabel: 'ووٹ',
  favLabel: 'فیورٹ',
  projectedScore: 'متوقع',
  audioLine: 'فاسٹ آڈیو لائن',
  playersMenu: 'کھلاڑی',
  noMatchesFilter: 'اس فلٹر میں کوئی میچ نہیں ملا',
  showAllMatches: 'تمام میچز دیکھیں',
  featuredTab: 'نمایاں',
  popularShorts: 'مقبول شارٹس',
  yetToBat: 'بیٹنگ باقی',
  overLabel: 'اوور',
  matchesCountLabel: 'میچز',
  advertisement: 'اشتہار',
  searchShort: 'تلاش',
  navAi: 'AI',
  navFeed: 'فیڈ',
  navProfile: 'پروفائل',
  upcomingMatches: 'آنے والے میچز',
  recentResults: 'حالیہ نتائج',
  aiSignals: 'AI سگنلز',
  commentary: 'کمنٹری',
  poll: 'پول',
  next10OvRuns: 'اگلے 10 اوورز کے رنز کی پیشگوئی',
  askAiTitle: 'کرکٹ AI سے پوچھیں',
  proRemoveAds: 'PRO · اشتہارات ہٹائیں ৳199/ماہ',
  last6Balls: 'آخری 6 گیندیں'
};

const FA: TranslationDict = {
  navHome: 'خانه',
  navMatches: 'مسابقات',
  navVideos: 'ویدیوها',
  navNews: 'اخبار',
  navMore: 'بیشتر',
  premium: 'ویژه',
  pro: 'پرو',
  watch: 'تماشا',
  heroHeadline: 'زمان کافی برای جام جهانی وجود دارد؛ مسابقه زنده را تماشا کنید',
  buzz: 'باز',
  fantasyPredictions: 'پیش‌بینی فانتزی',
  browseSeries: 'سری مسابقات',
  browseTeams: 'تیم‌ها',
  records: 'رکوردها',
  featuredVideos: 'ویدیوهای برگزیده',
  allVideos: 'همه ویدیوها',
  topStories: 'خبرهای برتر',
  seeAll: 'مشاهده همه',
  pointsTable: 'جدول امتیازات',
  schedule: 'برنامه بازی‌ها',
  all: 'همه',
  live: 'زنده',
  upcoming: 'پیش‌رو',
  recent: 'اخیر',
  international: 'بین‌المللی',
  league: 'لیگ',
  domestic: 'داخلی',
  matchCenter: 'مرکز مسابقه',
  info: 'اطلاعات',
  scorecard: 'کارت امتیاز',
  squads: 'ترکیب تیم‌ها',
  overs: 'اورها',
  highlights: 'خلاصه بازی',
  graphs: 'نمودارها',
  polls: 'نظرسنجی',
  seriesStats: 'آمار سری',
  table: 'جدول',
  more: 'بیشتر',
  squadsTitle: 'ترکیب بازیکنان:',
  browseSeriesArchives: 'سری‌ها و آرشیو',
  browsePlayersProfiles: 'بازیکنان و پروفایل‌ها',
  recordsStatistics: 'رکوردها و آمار',
  iccRankings: 'رده‌بندی ICC',
  fantasyMaster11: 'فانتزی مستر ۱۱',
  goPremiumLine: 'نسخه ویژه — بدون تبلیغات ($1.99/ماه)',
  notificationSettings: 'تنظیمات اعلان‌ها',
  themeLabel: 'پوسته',
  darkMode: 'حالت تیره',
  lightMode: 'حالت روشن',
  audioMatchAlerts: 'هشدارهای صوتی بازی',
  on: 'روشن',
  muted: 'بی‌صدا',
  switchLabel: 'تغییر',
  backToMoreMenu: 'بازگشت به منو',
  cricketSchedule: 'برنامه مسابقات کریکت',
  plans: 'طرح‌ها',
  logIn: 'ورود',
  knowMore: 'اطلاعات بیشتر',
  showLess: 'کمتر',
  subscribe: 'اشتراک',
  activeCancel: 'فعال • لغو',
  planTitle: 'طرح بدون تبلیغات کریکت مستر پلاس',
  planBullet: 'تجربه‌ای کاملاً بدون تبلیغات در کریکت مستر برای یک سال کامل داشته باشید!',
  autoRenewNote: 'این طرح هر سال با مبلغ BDT 299 تمدید خودکار می‌شود',
  termsOfService: 'شرایط استفاده:',
  alreadySubscribed: 'قبلاً مشترک شده‌اید؟',
  haveCoupon: 'کد تخفیف دارید؟',
  redeem: 'اعمال کد',
  removeAds: 'حذف تبلیغ',
  searchPlaceholder: 'جستجوی مسابقه، بازیکن، تیم یا خبر...',
  autoDetectCountry: 'خودکار (بر اساس کشور)',
  liveShowsOriginals: 'برنامه‌های اختصاصی کریکت مستر',
  matchesTab: 'مسابقات',
  statsTab: 'آمار',
  newsTab: 'اخبار',
  moreTitle: 'بیشتر',
  myAccount: 'حساب کاربری من',
  buzzShorts: 'ویدیوهای کوتاه',
  browseTeam: 'مرور تیم‌ها',
  browsePlayer: 'مرور بازیکنان',
  archives: 'آرشیو',
  auctionTracker: 'پیگیری حراج',
  iccRankingsMen: 'رده‌بندی ICC - مردان',
  iccRankingsWomen: 'رده‌بندی ICC - زنان',
  iccWtc: 'قهرمانی تست جهان ICC',
  photos: 'تصاویر',
  quotes: 'نقل‌قول‌ها',
  getSupport: 'پشتیبانی',
  rateApp: 'امتیاز به برنامه',
  preferences: 'تنظیمات',
  aboutApp: 'درباره کریکت مستر',
  liveMatches: 'مسابقات زنده',
  finished: 'پایان یافته',
  trendingSeries: 'سری‌های داغ',
  quickCategories: 'دسته‌بندی سریع',
  liveLine: 'خط زنده',
  matchPolls: 'نظرسنجی بازی',
  whoWillWin: 'امروز چه تیمی برنده می‌شود؟',
  votesLabel: 'رای',
  favLabel: 'شانس بیشتر',
  projectedScore: 'پیش‌بینی',
  audioLine: 'خط صوتی سریع',
  playersMenu: 'بازیکنان',
  noMatchesFilter: 'مسابقه‌ای در این دسته یافت نشد',
  showAllMatches: 'نمایش همه مسابقات',
  featuredTab: 'برگزیده',
  popularShorts: 'ویدیوهای کوتاه محبوب',
  yetToBat: 'نوبت توپ‌زنی',
  overLabel: 'اور',
  matchesCountLabel: 'مسابقه',
  advertisement: 'تبلیغات',
  searchShort: 'جستجو',
  navAi: 'هوش مصنوعی',
  navFeed: 'فید',
  navProfile: 'پروفایل',
  upcomingMatches: 'مسابقات پیش‌رو',
  recentResults: 'نتایج اخیر',
  aiSignals: 'سیگنال AI',
  commentary: 'گزارش',
  poll: 'نظرسنجی',
  next10OvRuns: 'پیش‌بینی امتیاز ۱۰ اور بعدی',
  askAiTitle: 'پرسش از هوش مصنوعی کریکت',
  proRemoveAds: 'PRO · حذف تبلیغ ৳199/ماه',
  last6Balls: '۶ توپ اخیر'
};

// Lightweight native dictionaries for additional global languages (fallback to English for untranslated keys)
const PARTIAL_TRANSLATIONS: Record<string, Partial<TranslationDict>> = {
  ta: {
    navHome: 'முகப்பு',
    navMatches: 'போட்டிகள்',
    navVideos: 'வீடியோ',
    navNews: 'செய்திகள்',
    navMore: 'மேலும்',
    watch: 'பார்க்கவும்',
    pointsTable: 'புள்ளி பட்டியல்',
    schedule: 'அட்டவணை',
    featuredVideos: 'சிறப்பு வீடியோக்கள்',
    topStories: 'முக்கிய செய்திகள்'
  },
  ne: {
    navHome: 'गृह',
    navMatches: 'खेलहरू',
    navVideos: 'भिडियो',
    navNews: 'समाचार',
    navMore: 'थप',
    watch: 'हेर्नुहोस्',
    pointsTable: 'अंक तालिका',
    schedule: 'तालिका'
  },
  tr: {
    navHome: 'Ana Sayfa',
    navMatches: 'Maçlar',
    navVideos: 'Videolar',
    navNews: 'Haberler',
    navMore: 'Daha Fazla',
    watch: 'İzle',
    schedule: 'Takvim',
    pointsTable: 'Puan Durumu'
  },
  es: {
    navHome: 'Inicio',
    navMatches: 'Partidos',
    navVideos: 'Videos',
    navNews: 'Noticias',
    navMore: 'Más',
    watch: 'Ver',
    schedule: 'Calendario',
    pointsTable: 'Tabla'
  },
  fr: {
    navHome: 'Accueil',
    navMatches: 'Matchs',
    navVideos: 'Vidéos',
    navNews: 'Actualités',
    navMore: 'Plus',
    watch: 'Regarder',
    schedule: 'Calendrier',
    pointsTable: 'Classement'
  },
  de: {
    navHome: 'Startseite',
    navMatches: 'Spiele',
    navVideos: 'Videos',
    navNews: 'Nachrichten',
    navMore: 'Mehr',
    watch: 'Ansehen',
    schedule: 'Spielplan',
    pointsTable: 'Tabelle'
  },
  id: {
    navHome: 'Beranda',
    navMatches: 'Pertandingan',
    navVideos: 'Video',
    navNews: 'Berita',
    navMore: 'Lainnya',
    watch: 'Tonton',
    schedule: 'Jadwal',
    pointsTable: 'Klasemen'
  }
};

const FULL_DICTS: Record<string, TranslationDict> = {
  en: EN,
  bn: BN,
  hi: HI,
  ar: AR,
  ur: UR,
  fa: FA
};

export function t(langCode: string, key: TranslationKey): string {
  const base = (langCode || 'en').toLowerCase().split('-')[0];
  const full = FULL_DICTS[langCode] || FULL_DICTS[base];
  if (full && full[key]) return full[key];

  const partial = PARTIAL_TRANSLATIONS[langCode] || PARTIAL_TRANSLATIONS[base];
  if (partial && partial[key]) return partial[key] as string;

  return EN[key];
}

export type LocalizedCopyMap = {
  en: string;
  bn?: string;
  hi?: string;
  ur?: string;
  ar?: string;
  fa?: string;
  ta?: string;
  te?: string;
  mr?: string;
  gu?: string;
  kn?: string;
  ml?: string;
  pa?: string;
  ne?: string;
  si?: string;
  es?: string;
  fr?: string;
  de?: string;
  pt?: string;
  it?: string;
  nl?: string;
  ru?: string;
  ja?: string;
  ko?: string;
  zh?: string;
  id?: string;
  ms?: string;
  th?: string;
  vi?: string;
  tr?: string;
  sw?: string;
  af?: string;
};

export function pickLang(langCode: string, copy: LocalizedCopyMap): string {
  const base = (langCode || 'en').toLowerCase().split('-')[0] as keyof LocalizedCopyMap;
  return copy[base] || copy.en;
}
