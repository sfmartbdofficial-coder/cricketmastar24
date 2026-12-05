import React, { useState } from 'react';
import {
  Gavel,
  Table2,
  Image as ImageIcon,
  Quote,
  MessageSquare,
  Star,
  Moon,
  Sun,
  Volume2,
  Bell,
  Globe,
  Trophy,
  Crown,
  CheckCircle2,
  X,
  ChevronRight,
  ShieldCheck,
  Send,
  Edit3,
  Check,
  BookOpen,
  Loader2,
  Clock,
  Mail,
  FileText,
  Shield,
  Copy
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { WORLD_LANGUAGES } from '../data/languages';
import { detectCountryPricing } from '../data/currency';
import { pickLang, t } from '../data/i18n';
import {
  formatCricketDiaryTitle,
  formatRemainingValidity,
  formatSubscriptionDate,
  getInitialLetter,
  PremiumSubscription,
  signInWithGoogleProfile,
  UserProfile
} from '../services/userProfile';

export const AuctionTrackerView: React.FC<{
  langCode: string;
  onSelectPlayer?: (name: string) => void;
}> = ({ onSelectPlayer }) => {
  const [league, setLeague] = useState<'IPL 2026' | 'BPL 2026'>('IPL 2026');

  const topBuys =
    league === 'IPL 2026'
      ? [
          { player: 'Rishabh Pant', team: 'LSG', role: 'WK-Batter', price: '₹27.00 Cr', badge: 'Record Buy' },
          { player: 'Shreyas Iyer', team: 'PBKS', role: 'Batter', price: '₹26.75 Cr', badge: 'Marquee' },
          { player: 'Venkatesh Iyer', team: 'KKR', role: 'All-Rounder', price: '₹23.75 Cr', badge: 'RTM' },
          { player: 'Arshdeep Singh', team: 'PBKS', role: 'Bowler', price: '₹18.00 Cr', badge: 'Marquee' },
          { player: 'Yuzvendra Chahal', team: 'PBKS', role: 'Bowler', price: '₹18.00 Cr', badge: 'Marquee' },
          { player: 'Jos Buttler', team: 'GT', role: 'WK-Batter', price: '₹15.75 Cr', badge: 'Overseas' }
        ]
      : [
          { player: 'Shakib Al Hasan', team: 'Dhaka Capitals', role: 'All-Rounder', price: '৳1.20 Cr', badge: 'Icon' },
          { player: 'Litton Das', team: 'Rangpur Riders', role: 'WK-Batter', price: '৳95 L', badge: 'Category A+' },
          { player: 'Taskin Ahmed', team: 'Durbar Rajshahi', role: 'Bowler', price: '৳90 L', badge: 'Category A+' },
          { player: 'Mustafizur Rahman', team: 'Chittagong Kings', role: 'Bowler', price: '৳85 L', badge: 'Category A' },
          { player: 'Shaheen Shah Afridi', team: 'Fortune Barishal', role: 'Bowler', price: '$140K', badge: 'Overseas' }
        ];

  const franchisePurses =
    league === 'IPL 2026'
      ? [
          { team: 'Royal Challengers Bengaluru', purse: '₹0.75 Cr', slots: '22/25', rtms: 0 },
          { team: 'Mumbai Indians', purse: '₹0.20 Cr', slots: '23/25', rtms: 0 },
          { team: 'Chennai Super Kings', purse: '₹0.05 Cr', slots: '25/25', rtms: 0 },
          { team: 'Sunrisers Hyderabad', purse: '₹0.20 Cr', slots: '20/25', rtms: 0 }
        ]
      : [
          { team: 'Fortune Barishal', purse: '৳45 L', slots: '18/20', rtms: 1 },
          { team: 'Rangpur Riders', purse: '৳62 L', slots: '17/20', rtms: 0 },
          { team: 'Comilla Victorians', purse: '৳38 L', slots: '19/20', rtms: 0 },
          { team: 'Sylhet Strikers', purse: '৳74 L', slots: '16/20', rtms: 1 }
        ];

  return (
    <div className="space-y-3">
      <div className="bg-white dark:bg-slate-900 rounded-[8px] border border-[#e2e5e2] dark:border-slate-700 p-1 flex gap-1">
        {(['IPL 2026', 'BPL 2026'] as const).map((tab) => (
          <button
            type="button"
            key={tab}
            onClick={() => setLeague(tab)}
            className={`flex-1 py-2 text-xs font-bold rounded transition-colors cursor-pointer ${
              league === tab ? 'bg-[#009270] text-white' : 'text-[#4b5563] dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[10px] border border-[#e2e5e2] dark:border-slate-700 overflow-hidden">
        <div className="px-4 py-3 bg-[#f7f9f8] dark:bg-slate-800 border-b border-[#ececec] dark:border-slate-700 flex items-center gap-2">
          <Gavel className="w-4 h-4 text-[#009270]" />
          <h3 className="text-sm font-bold text-[#0f0f0f] dark:text-white">{league} Top Sold Players</h3>
        </div>
        <div className="divide-y divide-[#ececec] dark:divide-slate-800">
          {topBuys.map((b) => (
            <button
              type="button"
              key={b.player}
              onClick={() => onSelectPlayer?.(b.player)}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#0066cc] dark:text-sky-400">{b.player}</span>
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-[#009270]">
                    {b.badge}
                  </span>
                </div>
                <div className="text-xs text-[#6b7280] dark:text-slate-400 mt-0.5">
                  {b.team} • {b.role}
                </div>
              </div>
              <div className="text-sm font-extrabold font-mono-nums text-[#0f0f0f] dark:text-white shrink-0">
                {b.price}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[10px] border border-[#e2e5e2] dark:border-slate-700 overflow-hidden">
        <div className="px-4 py-3 bg-[#f7f9f8] dark:bg-slate-800 border-b border-[#ececec] dark:border-slate-700">
          <h3 className="text-xs font-bold uppercase text-[#4b5563] dark:text-slate-300">
            Franchise Purse &amp; Squad Tracker
          </h3>
        </div>
        <div className="divide-y divide-[#ececec] dark:divide-slate-800 text-xs">
          {franchisePurses.map((f) => (
            <div key={f.team} className="px-4 py-2.5 flex items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-[#0f0f0f] dark:text-white">{f.team}</div>
                <div className="text-[11px] text-[#6b7280] dark:text-slate-400">Squad: {f.slots}</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-[#009270] font-mono-nums">{f.purse}</div>
                <div className="text-[10px] text-[#6b7280]">Remaining</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const WorldTestChampionshipView: React.FC<{ langCode: string }> = () => {
  const wtcTable = [
    { pos: 1, team: 'South Africa', flag: '🇿🇦', m: 12, w: 8, l: 3, d: 1, pts: 100, pct: '69.44%' },
    { pos: 2, team: 'Australia', flag: '🇦🇺', m: 18, w: 12, l: 4, d: 2, pts: 138, pct: '63.89%' },
    { pos: 3, team: 'India', flag: '🇮🇳', m: 19, w: 9, l: 8, d: 2, pts: 114, pct: '50.00%' },
    { pos: 4, team: 'New Zealand', flag: '🇳🇿', m: 14, w: 7, l: 7, d: 0, pts: 81, pct: '48.21%' },
    { pos: 5, team: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', m: 22, w: 11, l: 10, d: 1, pts: 114, pct: '43.18%' },
    { pos: 6, team: 'Sri Lanka', flag: '🇱🇰', m: 13, w: 5, l: 8, d: 0, pts: 60, pct: '38.46%' },
    { pos: 7, team: 'Bangladesh', flag: '🇧🇩', m: 12, w: 4, l: 8, d: 0, pts: 45, pct: '31.25%' },
    { pos: 8, team: 'West Indies', flag: '🌴', m: 13, w: 3, l: 8, d: 2, pts: 44, pct: '28.21%' },
    { pos: 9, team: 'Pakistan', flag: '🇵🇰', m: 14, w: 5, l: 9, d: 0, pts: 46, pct: '27.38%' }
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[10px] border border-[#e2e5e2] dark:border-slate-700 overflow-hidden shadow-xs">
      <div className="p-4 bg-[#009270] text-white flex items-center gap-2.5">
        <Table2 className="w-5 h-5 text-[#ffd700]" />
        <div>
          <h3 className="font-bold text-sm sm:text-base">ICC World Test Championship</h3>
          <p className="text-[11px] text-emerald-100">Official 2025-27 Standings • Top 2 qualify for Lord&apos;s Final</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#f4f5f6] dark:bg-slate-800 text-[#4b5563] dark:text-slate-300 font-bold border-b border-[#ececec] dark:border-slate-700">
            <tr>
              <th className="py-2.5 px-3">#</th>
              <th className="py-2.5 px-2">Team</th>
              <th className="py-2.5 px-2 text-center">M</th>
              <th className="py-2.5 px-2 text-center">W</th>
              <th className="py-2.5 px-2 text-center">L</th>
              <th className="py-2.5 px-2 text-center">D</th>
              <th className="py-2.5 px-2 text-center">Pts</th>
              <th className="py-2.5 px-3 text-right">PCT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ececec] dark:divide-slate-800 font-mono-nums">
            {wtcTable.map((row) => (
              <tr
                key={row.team}
                className={
                  row.pos <= 2
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }
              >
                <td className="py-3 px-3 font-bold text-[#0f0f0f] dark:text-white">{row.pos}</td>
                <td className="py-3 px-2 font-sans font-semibold text-[#0f0f0f] dark:text-white whitespace-nowrap">
                  <span className="mr-1.5">{row.flag}</span>
                  <span>{row.team}</span>
                  {row.pos <= 2 && (
                    <span className="ml-1.5 text-[10px] font-bold text-[#009270] bg-emerald-100 dark:bg-emerald-900/50 px-1 rounded">
                      Q
                    </span>
                  )}
                </td>
                <td className="py-3 px-2 text-center">{row.m}</td>
                <td className="py-3 px-2 text-center">{row.w}</td>
                <td className="py-3 px-2 text-center">{row.l}</td>
                <td className="py-3 px-2 text-center">{row.d}</td>
                <td className="py-3 px-2 text-center font-semibold">{row.pts}</td>
                <td className="py-3 px-3 text-right font-extrabold text-[#009270]">{row.pct}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const PhotosGalleryView: React.FC = () => {
  const [activePhoto, setActivePhoto] = useState<{ src: string; title: string; date: string } | null>(null);

  const galleries = [
    {
      id: 'p1',
      src: '/src/assets/images/cricket_captain_spotlight_1792264263316.jpg',
      title: 'Captaincy Press Conference Ahead of Mirpur ODI Decider',
      date: 'Nov 16, 2026 • 18 Photos'
    },
    {
      id: 'p2',
      src: '/src/assets/images/cricket_match_action_1792264262714.jpg',
      title: 'Ashes 2026: Day 3 Pace Assault & Dramatic Boundary Saves',
      date: 'Nov 15, 2026 • 24 Photos'
    },
    {
      id: 'p3',
      src: '/src/assets/images/cricket_championship_trophy_1792264263095.jpg',
      title: 'Champions Trophy & World Series Unveiling Ceremony',
      date: 'Nov 12, 2026 • 14 Photos'
    }
  ];

  return (
    <div className="space-y-3">
      {galleries.map((item) => (
        <div
          key={item.id}
          onClick={() => setActivePhoto(item)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setActivePhoto(item);
          }}
          className="bg-white dark:bg-slate-900 rounded-[10px] border border-[#e2e5e2] dark:border-slate-700 overflow-hidden cursor-pointer hover:border-[#009270] transition-colors"
        >
          <div className="relative h-48 w-full bg-slate-900">
            <img
              src={item.src}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-2.5 right-2.5 bg-black/75 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>View Gallery</span>
            </span>
          </div>
          <div className="p-3.5">
            <h4 className="text-sm font-bold text-[#0f0f0f] dark:text-white leading-snug">{item.title}</h4>
            <p className="text-[11px] text-[#6b7280] dark:text-slate-400 mt-1">{item.date}</p>
          </div>
        </div>
      ))}

      {activePhoto && (
        <div className="fixed inset-0 z-[1200] bg-black/90 flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setActivePhoto(null)}
            aria-label="Close photo"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-2xl w-full space-y-3">
            <img
              src={activePhoto.src}
              alt={activePhoto.title}
              className="w-full max-h-[70vh] object-contain rounded-lg"
            />
            <div className="text-white">
              <div className="text-sm font-bold">{activePhoto.title}</div>
              <div className="text-xs text-slate-300 mt-0.5">{activePhoto.date}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const QuotesView: React.FC = () => {
  const quotes = [
    {
      quote:
        "We always believed if we kept wickets in hand till the 40th over in Mirpur, we could take down any target under lights.",
      author: 'Litton Das',
      context: 'Post-match presentation • BAN vs IND 2nd ODI'
    },
    {
      quote:
        'Test cricket tests your patience before your skill. Holding one end with tight lines unlocked that late-session collapse.',
      author: 'Pat Cummins',
      context: 'Day 3 Press Conference • Ashes 2026'
    },
    {
      quote:
        'In Syed Mushtaq Ali Trophy knockouts, fearless powerplay batting sets the tone for the rest of the campaign.',
      author: 'Suryakumar Yadav',
      context: 'Pre-match huddle • HYD vs MUM'
    },
    {
      quote:
        'Playing fearless white-ball cricket comes from backing our young bowlers when the pressure peaks at the death.',
      author: 'Jasprit Bumrah',
      context: 'Training camp media interaction • Mumbai'
    }
  ];

  return (
    <div className="space-y-2.5">
      {quotes.map((q, idx) => (
        <div
          key={idx}
          className="bg-white dark:bg-slate-900 rounded-[10px] border border-[#e2e5e2] dark:border-slate-700 p-4 space-y-2"
        >
          <Quote className="w-5 h-5 text-[#009270]" />
          <p className="text-[14px] leading-relaxed text-[#1f2937] dark:text-slate-100 font-medium">
            &ldquo;{q.quote}&rdquo;
          </p>
          <div className="pt-1 border-t border-[#f1f1f1] dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="font-bold text-[#009270]">{q.author}</span>
            <span className="text-[#6b7280] dark:text-slate-400 text-[11px]">{q.context}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export const GetSupportView: React.FC<{ onSubmitted?: (msg: string) => void }> = ({ onSubmitted }) => {
  const [topic, setTopic] = useState('Live Score Delay');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSent(true);
    setMessage('');
    onSubmitted?.('Support request received! Our team will respond shortly.');
  };

  return (
    <div className="space-y-3">
      <div className="bg-white dark:bg-slate-900 rounded-[10px] border border-[#e2e5e2] dark:border-slate-700 p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-5 h-5 text-[#009270]" />
          <div>
            <h3 className="text-sm font-bold text-[#0f0f0f] dark:text-white">Cricket Master Help Center</h3>
            <p className="text-xs text-[#6b7280] dark:text-slate-400">
              Report live score issues, subscription help, or feature feedback
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="w-4 h-4 text-[#009270] shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Official Cricket Master Email
              </div>
              <a
                href="mailto:support@cricketmaster.app"
                className="text-xs font-extrabold text-[#009270] dark:text-[#5BE800] hover:underline break-all"
              >
                support@cricketmaster.app
              </a>
            </div>
          </div>
          <a
            href="mailto:support@cricketmaster.app?subject=Cricket%20Master%20Support"
            className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md bg-[#009270] text-white text-[11px] font-bold hover:bg-[#007a5e] shrink-0"
          >
            <Mail className="w-3 h-3" />
            <span>Email Support</span>
          </a>
        </div>

        {sent ? (
          <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#009270] shrink-0 mt-0.5" />
            <div className="text-xs text-[#0f0f0f] dark:text-slate-100">
              <div className="font-bold">Ticket Submitted</div>
              <p className="mt-0.5 text-[#4b5563] dark:text-slate-300">
                Thank you for reaching out! We have logged your message and will get back to you within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-2 font-bold text-[#009270] hover:underline cursor-pointer"
              >
                Send another message
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-[#374151] dark:text-slate-300 block mb-1">
                Topic
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-md border border-[#d1d5db] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0f0f0f] dark:text-white"
              >
                <option>Live Score Delay</option>
                <option>Subscription &amp; Plans</option>
                <option>Push Notification Alerts</option>
                <option>Language &amp; Translation</option>
                <option>General Feedback</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#374151] dark:text-slate-300 block mb-1">
                Describe your issue
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
                className="w-full px-3 py-2 text-xs rounded-md border border-[#d1d5db] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0f0f0f] dark:text-white focus:outline-none focus:border-[#009270]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-[#009270] hover:bg-[#007a5e] text-white text-xs font-bold rounded-md flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Support Request</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const RateAppView: React.FC<{ onRated?: (stars: number) => void }> = ({ onRated }) => {
  const [stars, setStars] = useState(5);
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[10px] border border-[#e2e5e2] dark:border-slate-700 p-6 text-center space-y-4">
      <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-[#009270] flex items-center justify-center mx-auto">
        <Star className="w-6 h-6 fill-[#009270]" />
      </div>
      <div>
        <h3 className="text-base font-bold text-[#0f0f0f] dark:text-white">Enjoying Cricket Master?</h3>
        <p className="text-xs text-[#6b7280] dark:text-slate-400 mt-1">
          Tap a star to rate your live score &amp; ball-by-ball commentary experience
        </p>
      </div>

      <div className="flex items-center justify-center gap-2">
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            type="button"
            key={num}
            onClick={() => {
              setStars(num);
              setSubmitted(false);
            }}
            className="p-1 cursor-pointer transition-transform hover:scale-110"
          >
            <Star
              className={`w-8 h-8 ${
                num <= stars ? 'text-[#f59e0b] fill-[#f59e0b]' : 'text-slate-300 dark:text-slate-600'
              }`}
            />
          </button>
        ))}
      </div>

      {submitted ? (
        <div className="text-xs font-bold text-[#009270] flex items-center justify-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          <span>Thanks for rating us {stars}/5 stars!</span>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            setSubmitted(true);
            onRated?.(stars);
          }}
          className="px-6 py-2.5 bg-[#009270] hover:bg-[#007a5e] text-white text-xs font-bold rounded-md cursor-pointer"
        >
          Submit {stars}-Star Rating
        </button>
      )}
    </div>
  );
};

export const PreferencesView: React.FC<{
  langCode: string;
  isAutoLanguage: boolean;
  onSelectLanguage: (code: string) => void;
  onResetAutoLanguage: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenNotifications: () => void;
  onOpenFantasy: () => void;
  onOpenPremium: () => void;
  isPremium: boolean;
}> = ({
  langCode,
  isAutoLanguage,
  onSelectLanguage,
  onResetAutoLanguage,
  isDarkMode,
  onToggleDarkMode,
  soundEnabled,
  onToggleSound,
  onOpenNotifications,
  onOpenFantasy,
  onOpenPremium,
  isPremium
}) => {
  const [showLangList, setShowLangList] = useState(false);
  const currentLang = WORLD_LANGUAGES.find((l) => l.code === langCode) || WORLD_LANGUAGES[0];

  return (
    <div className="space-y-3">
      <div className="bg-white dark:bg-slate-900 rounded-[10px] border border-[#e2e5e2] dark:border-slate-700 divide-y divide-[#ececec] dark:divide-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={onOpenNotifications}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-medium">
            <Bell className="w-5 h-5 text-[#5f6368] dark:text-slate-300" />
            <span>{t(langCode, 'notificationSettings')}</span>
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-medium">
            {isDarkMode ? (
              <Sun className="w-5 h-5 text-[#f59e0b]" />
            ) : (
              <Moon className="w-5 h-5 text-[#5f6368]" />
            )}
            <span>
              {t(langCode, 'themeLabel')} (
              {isDarkMode ? t(langCode, 'darkMode') : t(langCode, 'lightMode')})
            </span>
          </span>
          <span className="text-xs font-bold text-[#009270]">{t(langCode, 'switchLabel')}</span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-medium">
            <Volume2 className="w-5 h-5 text-[#5f6368] dark:text-slate-300" />
            <span>
              {t(langCode, 'audioMatchAlerts')} ({soundEnabled ? t(langCode, 'on') : t(langCode, 'muted')})
            </span>
          </span>
          <span className="text-xs font-bold text-[#009270]">{t(langCode, 'switchLabel')}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowLangList((prev) => !prev)}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-medium">
            <Globe className="w-5 h-5 text-[#5f6368] dark:text-slate-300" />
            <span>
              Language: {currentLang.flag} {currentLang.nativeName}
              {isAutoLanguage ? ' (Auto)' : ''}
            </span>
          </span>
          <span className="text-xs font-bold text-[#009270]">{t(langCode, 'switchLabel')}</span>
        </button>

        {showLangList && (
          <div className="p-3 bg-[#f7f9f8] dark:bg-slate-800/50 space-y-2">
            <button
              type="button"
              onClick={onResetAutoLanguage}
              className="w-full py-2 px-3 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-[#009270]/40 text-xs font-bold text-[#009270] flex items-center justify-between cursor-pointer"
            >
              <span>🌐 {t(langCode, 'autoDetectCountry')}</span>
              {isAutoLanguage && <span>Active ✓</span>}
            </button>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-60 overflow-y-auto pt-1">
              {WORLD_LANGUAGES.map((l) => (
                <button
                  type="button"
                  key={l.code}
                  onClick={() => {
                    onSelectLanguage(l.code);
                    setShowLangList(false);
                  }}
                  className={`px-2.5 py-2 rounded text-left text-xs border cursor-pointer transition-colors ${
                    langCode === l.code
                      ? 'bg-[#009270] text-white border-[#009270] font-bold'
                      : 'bg-white dark:bg-slate-900 text-[#1f2937] dark:text-slate-200 border-[#e2e5e2] dark:border-slate-700 hover:border-[#009270]'
                  }`}
                >
                  <div className="truncate">
                    {l.flag} {l.nativeName}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[10px] border border-[#e2e5e2] dark:border-slate-700 divide-y divide-[#ececec] dark:divide-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={onOpenFantasy}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-medium">
            <Trophy className="w-5 h-5 text-[#b48600]" />
            <span>{t(langCode, 'fantasyMaster11')}</span>
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenPremium}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-medium">
            <Crown className="w-5 h-5 text-[#eab308]" />
            <span>
              {isPremium
                ? 'Cricket Master Plus (Active)'
                : `Get Premium — ${detectCountryPricing().silver1Month}`}
            </span>
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </div>
  );
};

export const AboutAppView: React.FC<{
  langCode?: string;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
  onOpenSupport?: () => void;
}> = ({ langCode = 'en', onOpenPrivacy, onOpenTerms, onOpenSupport }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard?.writeText('support@cricketmaster.app');
    } catch {
      // ignore clipboard errors
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="space-y-3">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#e2e5e2] dark:border-slate-700 p-5 space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-[#ececec] dark:border-slate-800">
          <img
            src="/pwa-192x192.png"
            alt="Cricket Master"
            className="w-12 h-12 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div>
            <h3 className="text-base font-extrabold text-[#0f0f0f] dark:text-white">Cricket Master</h3>
            <p className="text-xs text-[#6b7280] dark:text-slate-400">
              Version 32.4 • International Live Cricket &amp; AI Sports Platform
            </p>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[#374151] dark:text-slate-300">
          {pickLang(langCode, {
            en: 'Cricket Master delivers ultra-fast ball-by-ball live scores, swipeable over-by-over histories, real-time voice alerts, full scorecards, ICC rankings, AI match insights, and cricket news across 30+ global languages.',
            bn: 'Cricket Master আন্তর্জাতিক ও ঘরোয়া ক্রিকেটের লাইভ স্কোর, বল-বাই-বল ওভার হিস্টরি, ভয়েস অ্যালার্ট, পূর্ণাঙ্গ স্কোরকার্ড, র‍্যাংকিং এবং AI ম্যাচ বিশ্লেষণ সরাসরি আপনার ভাষায় পৌঁছে দেয়।',
            hi: 'Cricket Master अंतरराष्ट्रीय व घरेलू क्रिकेट के लाइव स्कोर, ओवर-दर-ओवर इतिहास, वॉइस अलर्ट, पूरा स्कोरकार्ड और AI मैच विश्लेषण प्रदान करता है।'
          })}
        </p>

        <div className="rounded-xl bg-[#f7f9f8] dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Mail className="w-4 h-4 text-[#009270] shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  Developer &amp; Support Email
                </div>
                <a
                  href="mailto:support@cricketmaster.app"
                  className="text-xs font-extrabold text-[#009270] dark:text-[#5BE800] hover:underline break-all"
                >
                  support@cricketmaster.app
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
            >
              {copiedEmail ? <Check className="w-3 h-3 text-[#16a34a]" /> : <Copy className="w-3 h-3" />}
              <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Privacy &amp; Data Requests:{' '}
            <a href="mailto:privacy@cricketmaster.app" className="font-semibold text-[#009270] dark:text-[#5BE800] hover:underline">
              privacy@cricketmaster.app
            </a>
          </div>
        </div>

        <PWAInstallButton variant="card" langCode={langCode} />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          {onOpenPrivacy && (
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-[#009270] text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-[#009270]" />
              <span>Privacy Policy</span>
            </button>
          )}
          {onOpenTerms && (
            <button
              type="button"
              onClick={onOpenTerms}
              className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-[#009270] text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#009270]" />
              <span>Terms of Use</span>
            </button>
          )}
          {onOpenSupport && (
            <button
              type="button"
              onClick={onOpenSupport}
              className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-[#009270] text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#009270]" />
              <span>Contact Support</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicyView: React.FC<{ langCode?: string }> = ({ langCode = 'en' }) => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#e2e5e2] dark:border-slate-700 p-5 space-y-4 text-xs leading-relaxed text-[#374151] dark:text-slate-300">
    <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#ececec] dark:border-slate-800">
      <div className="flex items-center gap-2.5">
        <ShieldCheck className="w-6 h-6 text-[#009270] shrink-0" />
        <div>
          <h3 className="text-base font-extrabold text-[#0f0f0f] dark:text-white">
            {pickLang(langCode, {
              en: 'Privacy Policy — Cricket Master',
              bn: 'গোপনীয়তা নীতি (Privacy Policy) — Cricket Master',
              hi: 'गोपनीयता नीति — Cricket Master'
            })}
          </h3>
          <p className="text-[11px] text-[#6b7280] dark:text-slate-400">
            Effective Date: December 1, 2026 • Global &amp; Google Play Compliant
          </p>
        </div>
      </div>
    </div>

    <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 p-3 space-y-1">
      <div className="font-bold text-[#0f0f0f] dark:text-white">Developer &amp; Privacy Contact</div>
      <div>
        App Name: <strong>Cricket Master</strong> • Support:{' '}
        <a href="mailto:support@cricketmaster.app" className="font-bold text-[#009270] dark:text-[#5BE800] underline">
          support@cricketmaster.app
        </a>{' '}
        • Privacy:{' '}
        <a href="mailto:privacy@cricketmaster.app" className="font-bold text-[#009270] dark:text-[#5BE800] underline">
          privacy@cricketmaster.app
        </a>
      </div>
    </div>

    <section className="space-y-1.5">
      <h4 className="text-[13px] font-extrabold text-[#0f0f0f] dark:text-white">
        1. Information We Collect &amp; Process
      </h4>
      <ul className="list-disc list-inside space-y-1">
        <li>
          <strong>Profile &amp; Preferences:</strong> Display name, chosen language, theme (dark/light), sound settings, and notification preferences stored locally on your device and securely synced if you choose to sign in with Google.
        </li>
        <li>
          <strong>Advertising &amp; Analytics (AdMob):</strong> Free users see ads served via Google AdMob, which may use device advertising identifiers in accordance with Google Play policies and regional consent (GDPR/CCPA). Upgrading to PRO removes all advertisements.
        </li>
        <li>
          <strong>AI Match Insights &amp; Notifications:</strong> Cricket questions submitted to Ask AI are processed solely to generate live cricket analysis. Push notification tokens are used only for match alerts you opt into.
        </li>
      </ul>
    </section>

    <section className="space-y-1.5">
      <h4 className="text-[13px] font-extrabold text-[#0f0f0f] dark:text-white">
        2. Data Sharing &amp; Security
      </h4>
      <p>
        Cricket Master does <strong>not</strong> sell your personal data to third parties. All network traffic uses encrypted HTTPS/TLS connections, and user profile records are protected by strict access rules.
      </p>
    </section>

    <section className="space-y-1.5">
      <h4 className="text-[13px] font-extrabold text-[#0f0f0f] dark:text-white">
        3. Data Deletion &amp; User Rights (GDPR / CCPA / Play Store)
      </h4>
      <p>
        You may clear your local profile anytime or request permanent deletion of any synced account data by emailing{' '}
        <a href="mailto:privacy@cricketmaster.app" className="font-bold text-[#009270] dark:text-[#5BE800] underline">
          privacy@cricketmaster.app
        </a>
        . Requests are completed within 7 business days.
      </p>
    </section>

    <section className="space-y-1.5">
      <h4 className="text-[13px] font-extrabold text-[#0f0f0f] dark:text-white">
        4. Children&apos;s Privacy
      </h4>
      <p>
        Cricket Master is a general-audience sports information app intended for users aged 13 and above. We do not knowingly collect personal data from children under 13.
      </p>
    </section>
  </div>
);

export const TermsOfUseView: React.FC<{ langCode?: string }> = ({ langCode = 'en' }) => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#e2e5e2] dark:border-slate-700 p-5 space-y-4 text-xs leading-relaxed text-[#374151] dark:text-slate-300">
    <div className="flex items-center gap-2.5 pb-3 border-b border-[#ececec] dark:border-slate-800">
      <FileText className="w-6 h-6 text-[#009270] shrink-0" />
      <div>
        <h3 className="text-base font-extrabold text-[#0f0f0f] dark:text-white">
          {pickLang(langCode, {
            en: 'Terms of Use — Cricket Master',
            bn: 'ব্যবহারের শর্তাবলী (Terms of Use) — Cricket Master',
            hi: 'उपयोग की शर्तें — Cricket Master'
          })}
        </h3>
        <p className="text-[11px] text-[#6b7280] dark:text-slate-400">
          Effective Date: December 1, 2026 • Cricket Master International Terms
        </p>
      </div>
    </div>

    <section className="space-y-1.5">
      <h4 className="text-[13px] font-extrabold text-[#0f0f0f] dark:text-white">
        1. Sports Information &amp; No Gambling Disclaimer
      </h4>
      <p>
        Cricket Master provides live cricket scores, over-by-over ball histories, player statistics, fan polls, fantasy insights, and AI run projections strictly for <strong>informational and entertainment purposes</strong>. This app does <strong>not</strong> offer real-money gambling, cash wagering, or betting of any kind.
      </p>
    </section>

    <section className="space-y-1.5">
      <h4 className="text-[13px] font-extrabold text-[#0f0f0f] dark:text-white">
        2. PRO Membership &amp; Billing
      </h4>
      <p>
        Optional PRO plans (1, 3, 6, or 12 months) remove ads and unlock faster score refresh intervals. Plan validity is shown clearly inside your Profile, and billing/cancellations follow Google Play Store &amp; regional consumer terms. For billing assistance, contact{' '}
        <a href="mailto:support@cricketmaster.app" className="font-bold text-[#009270] dark:text-[#5BE800] underline">
          support@cricketmaster.app
        </a>
        .
      </p>
    </section>

    <section className="space-y-1.5">
      <h4 className="text-[13px] font-extrabold text-[#0f0f0f] dark:text-white">
        3. Intellectual Property &amp; Acceptable Use
      </h4>
      <p>
        All team names, league names, and trademarks belong to their respective owners and cricket boards. Users agree not to misuse APIs, scrape automated feeds, or redistribute proprietary AI analysis commercially.
      </p>
    </section>

    <section className="space-y-1.5">
      <h4 className="text-[13px] font-extrabold text-[#0f0f0f] dark:text-white">
        4. Official Contact
      </h4>
      <p>
        Questions regarding these terms may be sent anytime to{' '}
        <a href="mailto:support@cricketmaster.app" className="font-bold text-[#009270] dark:text-[#5BE800] underline">
          support@cricketmaster.app
        </a>
        .
      </p>
    </section>
  </div>
);

export const ProfileView: React.FC<{
  userProfile: UserProfile | null;
  isPremium?: boolean;
  premiumSubscription?: PremiumSubscription | null;
  langCode?: string;
  isAutoLanguage?: boolean;
  onSelectLanguage?: (code: string) => void;
  onResetAutoLanguage?: () => void;
  onUpdateName: (name: string) => void;
  onGoogleSynced: (profile: UserProfile) => void;
  onOpenPremium?: () => void;
}> = ({
  userProfile,
  isPremium = false,
  premiumSubscription = null,
  langCode = 'en',
  isAutoLanguage = true,
  onSelectLanguage,
  onResetAutoLanguage,
  onUpdateName,
  onGoogleSynced,
  onOpenPremium
}) => {
  const displayName = userProfile?.userName || 'Cricket Fan';
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(displayName);
  const [draftLang, setDraftLang] = useState(langCode);
  const [langSearch, setLangSearch] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  React.useEffect(() => {
    setDraftLang(langCode);
  }, [langCode]);

  React.useEffect(() => {
    if (!isPremium || !premiumSubscription) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, [isPremium, premiumSubscription]);

  const filteredLanguages = React.useMemo(() => {
    const q = langSearch.trim().toLowerCase();
    if (!q) return WORLD_LANGUAGES;
    return WORLD_LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [langSearch]);

  const activeLangObj = WORLD_LANGUAGES.find((l) => l.code === draftLang) || WORLD_LANGUAGES[0];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draftName.trim();
    if (!clean) {
      setErrorMsg('Please enter a valid name.');
      return;
    }
    onUpdateName(clean);
    setIsEditing(false);
    setErrorMsg(null);
  };

  const handleSaveLanguage = () => {
    if (onSelectLanguage && draftLang) {
      onSelectLanguage(draftLang);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2200);
    }
  };

  const handleGoogleConnect = async () => {
    setErrorMsg(null);
    setIsGoogleLoading(true);
    try {
      const updated = await signInWithGoogleProfile();
      onGoogleSynced(updated);
      setDraftName(updated.userName);
      setIsEditing(false);
    } catch {
      setErrorMsg('Unable to sign in with Google right now.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#eaecf0] dark:border-slate-800 p-5 space-y-4 shadow-xs">
        <div className="flex items-center gap-4">
          {userProfile?.photoURL ? (
            <img
              src={userProfile.photoURL}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border-2 border-[#009270] shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-[#009270] text-white text-xl font-extrabold flex items-center justify-center shrink-0">
              {getInitialLetter(displayName)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            {isEditing ? (
              <form onSubmit={handleSave} className="flex items-center gap-2">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  autoFocus
                  maxLength={40}
                  className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-[#d1d5db] dark:border-slate-600 bg-white dark:bg-slate-800 text-[14px] font-semibold text-[#111827] dark:text-white focus:outline-none focus:border-[#009270]"
                />
                <button
                  type="submit"
                  className="h-10 px-3.5 rounded-xl bg-[#009270] text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Check className="w-4 h-4" />
                  <span>Save</span>
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraftName(displayName);
                  setIsEditing(true);
                }}
                className="group text-left flex items-center gap-2 cursor-pointer"
              >
                <span className="text-[18px] font-bold text-[#111827] dark:text-white truncate">
                  {displayName}
                </span>
                <Edit3 className="w-4 h-4 text-[#6b7280] group-hover:text-[#009270] shrink-0" />
              </button>
            )}
            <p className="text-xs text-[#6b7280] dark:text-slate-400 mt-0.5">
              Tap name to edit
            </p>
          </div>
        </div>

        {errorMsg && <p className="text-xs text-[#EF4444] font-medium">{errorMsg}</p>}

        {/* Cricket Diary */}
        <div className="bg-[#F5F5F5] dark:bg-slate-800 rounded-xl px-4 py-3 flex items-center gap-3 border border-[#e5e7eb] dark:border-slate-700">
          <BookOpen className="w-5 h-5 text-[#009270] shrink-0" />
          <div>
            <div className="text-[13.5px] font-bold text-[#111827] dark:text-white">
              {formatCricketDiaryTitle(displayName, userProfile?.watchedMatches ?? 42)}
            </div>
            <div className="text-[11px] text-[#6b7280] dark:text-slate-400">
              AI greetings, alerts &amp; match diary personalized for you
            </div>
          </div>
        </div>

        {/* PRO Membership Validity & Buy Option */}
        {isPremium && premiumSubscription ? (
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-700/60 bg-gradient-to-br from-emerald-50 to-amber-50/40 dark:from-emerald-950/50 dark:to-amber-950/20 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Crown className="w-4 h-4 text-[#f59e0b] shrink-0" />
                <span className="text-[13px] font-extrabold text-[#111827] dark:text-white truncate">
                  {premiumSubscription.planName}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#009270] text-white text-[11px] font-bold shrink-0">
                <Clock className="w-3 h-3" />
                <span>{formatRemainingValidity(premiumSubscription.expiresAt, langCode, nowMs)}</span>
              </span>
            </div>

            <div className="text-[11.5px] text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                {pickLang(langCode, {
                  en: 'Purchased:',
                  hi: 'खरीदा गया:',
                  bn: 'কেনা হয়েছে:',
                  ur: 'خریداری:',
                  ar: 'تاريخ الشراء:'
                })}{' '}
                <strong className="text-slate-900 dark:text-white">
                  {formatSubscriptionDate(premiumSubscription.purchasedAt, langCode)}
                </strong>
              </span>
              <span>
                {pickLang(langCode, {
                  en: 'Expires:',
                  hi: 'समाप्ति:',
                  bn: 'মেয়াদ শেষ:',
                  ur: 'میعاد ختم:',
                  ar: 'ينتهي في:'
                })}{' '}
                <strong className="text-slate-900 dark:text-white">
                  {formatSubscriptionDate(premiumSubscription.expiresAt, langCode)}
                </strong>
              </span>
            </div>

            {onOpenPremium && (
              <button
                type="button"
                onClick={onOpenPremium}
                className="w-full py-2 rounded-lg bg-white dark:bg-slate-900 border border-[#009270]/40 text-[#009270] dark:text-[#5BE800] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-emerald-50 dark:hover:bg-slate-800"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>
                  {pickLang(langCode, {
                    en: 'Extend or Change PRO Plan',
                    hi: 'प्लान बढ़ाएँ या बदलें',
                    bn: 'মেয়াদ বাড়ান / অন্য প্যাকেজ কিনুন',
                    ur: 'پلان بڑھائیں یا تبدیل کریں',
                    ar: 'تمديد أو تغيير باقة PRO'
                  })}
                </span>
              </button>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-[#111827] dark:text-white">
                <Crown className="w-4 h-4 text-[#f59e0b] shrink-0" />
                <span>
                  {pickLang(langCode, {
                    en: 'Cricket Master PRO',
                    hi: 'क्रिकेट मास्टर PRO',
                    bn: 'প্রিমিয়াম মেম্বারশিপ (PRO)',
                    ur: 'کرکٹ ماسٹر PRO',
                    ar: 'عضوية PRO'
                  })}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                {pickLang(langCode, {
                  en: 'No active PRO plan • Watch ad-free',
                  hi: 'कोई PRO प्लान सक्रिय नहीं • बिना विज्ञापन देखें',
                  bn: 'এখনো প্রিমিয়াম নেওয়া নেই • অ্যাড-ফ্রি দেখতে কিনুন',
                  ur: 'کوئی PRO پلان فعال نہیں • بغیر اشتہار دیکھیں',
                  ar: 'لا توجد باقة مفعلة • اشترك لإزالة الإعلانات'
                })}
              </p>
            </div>
            {onOpenPremium && (
              <button
                type="button"
                onClick={onOpenPremium}
                className="px-3.5 py-2 rounded-lg bg-[#009270] hover:bg-[#007a5e] text-white text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {pickLang(langCode, {
                  en: 'Buy PRO',
                  hi: 'PRO खरीदें',
                  bn: 'প্রিমিয়াম কিনুন',
                  ur: 'PRO خریدیں',
                  ar: 'شراء PRO'
                })}
              </button>
            )}
          </div>
        )}

        {/* Global App Language Selector */}
        {onSelectLanguage && (
          <div className="rounded-xl border border-[#e5e7eb] dark:border-slate-700 p-3.5 space-y-2.5 bg-[#f8fafc] dark:bg-slate-800/50">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#009270]" />
                <span className="text-xs font-extrabold text-[#111827] dark:text-white">
                  App Language • {activeLangObj.flag} {activeLangObj.nativeName}
                </span>
              </div>
              {onResetAutoLanguage && (
                <button
                  type="button"
                  onClick={onResetAutoLanguage}
                  className={`px-2 py-1 rounded-md text-[10.5px] font-bold border cursor-pointer ${
                    isAutoLanguage
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-[#009270] text-[#009270]'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  🌐 Auto
                </button>
              )}
            </div>

            <input
              type="text"
              value={langSearch}
              onChange={(e) => setLangSearch(e.target.value)}
              placeholder="Search any country or language..."
              className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#009270]"
            />

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto">
              {filteredLanguages.map((l) => {
                const selected = draftLang === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setDraftLang(l.code)}
                    className={`px-2.5 py-2 rounded-lg text-left text-xs border cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#009270] text-white border-[#009270] font-bold'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#009270]'
                    }`}
                  >
                    <div className="truncate">
                      {l.flag} {l.nativeName}
                    </div>
                    <div className={`text-[9.5px] truncate ${selected ? 'text-emerald-100' : 'text-slate-400'}`}>
                      {l.name}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleSaveLanguage}
              className="w-full h-10 rounded-xl bg-[#009270] hover:bg-[#007a5e] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {savedNotice ? <CheckCircle2 className="w-4 h-4" /> : <Check className="w-4 h-4" />}
              <span>
                {savedNotice
                  ? `Saved (${activeLangObj.nativeName})`
                  : `Save Language (${activeLangObj.nativeName})`}
              </span>
            </button>
          </div>
        )}

        {userProfile?.authMethod !== 'google' && (
          <button
            type="button"
            onClick={handleGoogleConnect}
            disabled={isGoogleLoading}
            className="w-full py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#f9fafb] dark:hover:bg-slate-700 border border-[#d1d5db] dark:border-slate-600 text-[13px] font-semibold text-[#111827] dark:text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            {isGoogleLoading && <Loader2 className="w-4 h-4 animate-spin text-[#009270]" />}
            <span>{isGoogleLoading ? 'Connecting...' : 'Continue with Google'}</span>
          </button>
        )}
      </div>
    </div>
  );
};

