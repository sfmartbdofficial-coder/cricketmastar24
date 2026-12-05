import React, { useState } from 'react';
import { Search, ChevronRight, Trophy, Award, Bell, Shield, ArrowLeft } from 'lucide-react';
import {
  BROWSE_TEAMS_DATA,
  SERIES_AND_ARCHIVES,
  CRICKET_RECORDS,
  PLAYER_PROFILES,
  TeamDirectoryItem
} from '../data/cricbuzzDatabase';
import {
  CRICKET_ALERT_EVENTS,
  FCM_CRICKET_TOPIC,
  SmartAlertPrefs,
  SmartAlertType,
  triggerSmartVoiceAlert
} from '../services/smartVoiceNotification';
import { emitCricketNotificationToServer } from '../services/firebasePush';

export const BrowseTeamsView: React.FC<{ onSelectPlayer: (name: string) => void }> = ({
  onSelectPlayer
}) => {
  const [category, setCategory] = useState<'International' | 'League'>('International');
  const [selectedTeam, setSelectedTeam] = useState<TeamDirectoryItem | null>(null);

  const filtered = BROWSE_TEAMS_DATA.filter((t) => t.category === category);

  if (selectedTeam) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setSelectedTeam(null)}
          className="text-xs font-bold text-[#009270] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Teams</span>
        </button>

        <div className="bg-white rounded-[10px] border border-[#e2e5e2] p-4">
          <div className="flex items-center gap-3 pb-3 border-b border-[#ececec]">
            <span className="text-4xl">{selectedTeam.flag}</span>
            <div>
              <h3 className="text-lg font-bold text-[#0f0f0f]">{selectedTeam.name}</h3>
              <p className="text-xs text-[#6b7280]">
                Captain: {selectedTeam.captain} · Coach: {selectedTeam.coach}
              </p>
            </div>
          </div>

          {selectedTeam.category === 'International' && (
            <div className="grid grid-cols-3 gap-2 py-3 border-b border-[#ececec] text-center">
              <div>
                <div className="text-[11px] text-[#6b7280]">Test Rank</div>
                <div className="text-sm font-bold text-[#009270]">#{selectedTeam.rankings.test}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#6b7280]">ODI Rank</div>
                <div className="text-sm font-bold text-[#009270]">#{selectedTeam.rankings.odi}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#6b7280]">T20I Rank</div>
                <div className="text-sm font-bold text-[#009270]">#{selectedTeam.rankings.t20i}</div>
              </div>
            </div>
          )}

          <div className="py-3 border-b border-[#ececec]">
            <h4 className="text-xs font-bold uppercase text-[#4b5563] mb-2">Recent Form &amp; Results</h4>
            <ul className="space-y-1.5 text-xs text-[#1f2937]">
              {selectedTeam.recentResults.map((r, i) => (
                <li key={i}>• {r}</li>
              ))}
            </ul>
          </div>

          <div className="pt-3">
            <h4 className="text-xs font-bold uppercase text-[#4b5563] mb-2">
              Key Squad Players (Tap for Stats)
            </h4>
            <div className="divide-y divide-[#f1f1f1]">
              {selectedTeam.keyPlayers.map((player) => (
                <button
                  type="button"
                  key={player}
                  onClick={() => onSelectPlayer(player)}
                  className="w-full py-2.5 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
                >
                  <span className="text-[13px] font-medium text-[#0066cc]">{player}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-[8px] border border-[#e2e5e2] p-1 flex gap-1">
        {(['International', 'League'] as const).map((cat) => (
          <button
            type="button"
            key={cat}
            onClick={() => setCategory(cat)}
            className={`flex-1 py-2 text-xs font-bold rounded transition-colors cursor-pointer ${
              category === cat ? 'bg-[#009270] text-white' : 'text-[#4b5563] hover:bg-slate-50'
            }`}
          >
            {cat} Teams
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[10px] border border-[#e2e5e2] divide-y divide-[#ececec]">
        {filtered.map((team) => (
          <button
            type="button"
            key={team.id}
            onClick={() => setSelectedTeam(team)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex items-center gap-3 text-left">
              <span className="text-2xl">{team.flag}</span>
              <div>
                <div className="text-sm font-semibold text-[#0f0f0f]">{team.name}</div>
                <div className="text-[11px] text-[#6b7280]">{team.captain}</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        ))}
      </div>
    </div>
  );
};

export const BrowseSeriesArchivesView: React.FC<{
  onSelectSeries?: (seriesName: string) => void;
  initialFilter?: 'Ongoing' | 'Upcoming' | 'Archive';
}> = ({ onSelectSeries, initialFilter = 'Ongoing' }) => {
  const [filter, setFilter] = useState<'Ongoing' | 'Upcoming' | 'Archive'>(initialFilter);

  React.useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const items = SERIES_AND_ARCHIVES.filter((s) => s.status === filter);

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-[8px] border border-[#e2e5e2] p-1 flex gap-1">
        {(['Ongoing', 'Upcoming', 'Archive'] as const).map((tab) => (
          <button
            type="button"
            key={tab}
            onClick={() => setFilter(tab)}
            className={`flex-1 py-2 text-xs font-bold rounded transition-colors cursor-pointer ${
              filter === tab ? 'bg-[#009270] text-white' : 'text-[#4b5563] hover:bg-slate-50'
            }`}
          >
            {tab === 'Archive' ? 'Series Archives' : tab}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {items.map((series) => (
          <button
            type="button"
            key={series.id}
            onClick={() => onSelectSeries?.(series.name)}
            className="w-full text-left bg-white rounded-[10px] border border-[#e2e5e2] hover:border-[#009270] p-3.5 space-y-1.5 transition-colors cursor-pointer block"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-[#0f0f0f]">{series.name}</h4>
              <span className="text-[11px] font-semibold text-[#009270] shrink-0">
                {series.format}
              </span>
            </div>
            <p className="text-xs font-medium text-[#b3261e]">{series.winnerOrStatus}</p>
            {series.playerOfSeries && (
              <p className="text-xs text-[#374151]">
                <strong>Player of Series:</strong> {series.playerOfSeries}
              </p>
            )}
            <div className="pt-1.5 border-t border-[#f1f1f1] text-[11px] text-[#6b7280] flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <span>Top Runs: {series.topScorer}</span>
                <span>Top Wickets: {series.topBowler}</span>
              </div>
              <span className="text-[#009270] font-bold">MATCHES · TABLE · STATS →</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export const BrowsePlayersView: React.FC<{ onSelectPlayer: (name: string) => void }> = ({
  onSelectPlayer
}) => {
  const [query, setQuery] = useState('');
  const allPlayers = Object.values(PLAYER_PROFILES).filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.country.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-[8px] border border-[#e2e5e2] px-3 py-2 flex items-center gap-2">
        <Search className="w-4 h-4 text-[#6b7280]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search player profile (e.g. Shakib, Kohli, Bumrah)..."
          className="w-full text-xs text-[#0f0f0f] focus:outline-none bg-transparent"
        />
      </div>

      <div className="bg-white rounded-[10px] border border-[#e2e5e2] divide-y divide-[#ececec]">
        {allPlayers.map((p) => (
          <button
            type="button"
            key={p.name}
            onClick={() => onSelectPlayer(p.name)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
          >
            <div className="text-left">
              <div className="text-sm font-semibold text-[#0066cc]">{p.name}</div>
              <div className="text-[11px] text-[#6b7280]">
                {p.flag} {p.country} · {p.role}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        ))}
        {allPlayers.length === 0 && query.trim() && (
          <button
            type="button"
            onClick={() => onSelectPlayer(query.trim())}
            className="w-full px-4 py-4 text-center text-xs font-bold text-[#009270] hover:bg-slate-50 cursor-pointer"
          >
            Open Player Profile for &ldquo;{query.trim()}&rdquo; →
          </button>
        )}
      </div>
    </div>
  );
};

export const RecordsStatsView: React.FC<{ onSelectPlayer: (name: string) => void }> = ({
  onSelectPlayer
}) => {
  const [cat, setCat] = useState<'Batting' | 'Bowling' | 'Team' | 'Partnerships'>('Batting');
  const rows = CRICKET_RECORDS[cat];

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-[8px] border border-[#e2e5e2] p-1 flex gap-1 overflow-x-auto no-scrollbar">
        {(['Batting', 'Bowling', 'Team', 'Partnerships'] as const).map((tab) => (
          <button
            type="button"
            key={tab}
            onClick={() => setCat(tab)}
            className={`flex-1 min-w-[76px] py-2 px-2 text-xs font-bold rounded transition-colors cursor-pointer whitespace-nowrap ${
              cat === tab ? 'bg-[#009270] text-white' : 'text-[#4b5563] hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[10px] border border-[#e2e5e2] divide-y divide-[#ececec]">
        {rows.map((rec) => (
          <div key={rec.title} className="p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] uppercase font-semibold text-[#6b7280] flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#009270]" />
                <span>{rec.title}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (cat === 'Batting' || cat === 'Bowling') onSelectPlayer(rec.holder);
                }}
                className={`text-sm font-bold text-left mt-0.5 ${
                  cat === 'Batting' || cat === 'Bowling'
                    ? 'text-[#0066cc] hover:underline cursor-pointer'
                    : 'text-[#0f0f0f]'
                }`}
              >
                {rec.holder} ({rec.country})
              </button>
              <div className="text-[11px] text-[#6b7280] mt-0.5">{rec.detail}</div>
            </div>
            <div className="text-lg font-extrabold text-[#009270] font-mono-nums shrink-0">
              {rec.stat}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export interface NotificationPrefs {
  matchStart: boolean;
  wickets: boolean;
  milestones: boolean;
  breakingNews: boolean;
}

export const NotificationSettingsView: React.FC<{
  prefs?: NotificationPrefs;
  onTogglePref?: (key: keyof NotificationPrefs) => void;
  smartPrefs: SmartAlertPrefs;
  onToggleSmartPref: (key: keyof SmartAlertPrefs) => void;
  onSetAllSmartPrefs?: (enabled: boolean) => void;
  pushEnabled: boolean;
  onRequestPush: () => void;
  userName?: string | null;
  onToast?: (msg: string) => void;
}> = ({
  smartPrefs,
  onToggleSmartPref,
  onSetAllSmartPrefs,
  pushEnabled,
  onRequestPush,
  userName,
  onToast
}) => {
  const enabledCount = CRICKET_ALERT_EVENTS.filter((ev) => smartPrefs[ev.prefKey]).length;

  const handleTestSingleEvent = async (type: SmartAlertType) => {
    const meta = CRICKET_ALERT_EVENTS.find((e) => e.id === type);
    const eventId = `settings-test:${type}:${Date.now()}`;
    await emitCricketNotificationToServer({
      eventId,
      type,
      matchId: 'bpl-khulna-dhaka-2026',
      matchLabel: 'Khulna vs Dhaka',
      detailText: meta?.sampleDetailBn
    });
    await triggerSmartVoiceAlert(type, {
      userName,
      langCode: 'bn',
      prefs: smartPrefs,
      matchId: 'bpl-khulna-dhaka-2026',
      matchLabel: 'Khulna vs Dhaka',
      detailText: meta?.sampleDetailBn,
      eventId,
      ignoreEventToggle: true,
      onToast
    });
  };

  return (
    <div className="space-y-3">
      {/* Topic & Push Activation Status Card */}
      <div className="bg-white dark:bg-[#131A26] rounded-xl border border-[#e2e5e2] dark:border-slate-800 p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Bell className="w-5 h-5 text-[#009270] dark:text-[#5BE800] shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#0f0f0f] dark:text-white truncate">
              FCM পুশ নোটিফিকেশন ({FCM_CRICKET_TOPIC})
            </div>
            <div className="text-xs text-[#6b7280] dark:text-slate-400">
              {pushEnabled
                ? `সক্রিয় ✓ (${enabledCount}/১৪টি নোটিফিকেশন চালু আছে)`
                : 'অ্যাপ বন্ধ ও স্ক্রিন লক থাকলেও পুশ পেতে চালু করুন'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onRequestPush}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
            pushEnabled
              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-[#009270] dark:text-[#5BE800]'
              : 'bg-[#009270] text-white'
          }`}
        >
          {pushEnabled ? 'চালু আছে ✓' : 'চালু করুন'}
        </button>
      </div>

      {/* Master Voice + All On/Off Controls */}
      <div className="bg-white dark:bg-[#131A26] rounded-xl border border-[#e2e5e2] dark:border-slate-800 p-3 flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => onToggleSmartPref('voiceEnabled')}
          className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
        >
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-black ${
              smartPrefs.voiceEnabled
                ? 'bg-[#009270] text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            {smartPrefs.voiceEnabled ? 'চালু' : 'বন্ধ'}
          </span>
          <span>বাংলা ভয়েস অ্যালার্ট (Voice)</span>
        </button>

        {onSetAllSmartPrefs && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSetAllSmartPrefs(true)}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-[#009270] dark:text-[#5BE800] text-xs font-bold cursor-pointer"
            >
              সব চালু
            </button>
            <button
              type="button"
              onClick={() => onSetAllSmartPrefs(false)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold cursor-pointer"
            >
              সব বন্ধ
            </button>
          </div>
        )}
      </div>

      {/* All 14 Individual Bangla Notification Toggles */}
      <div className="bg-white dark:bg-[#131A26] rounded-xl border border-[#e2e5e2] dark:border-slate-800 divide-y divide-[#ececec] dark:divide-slate-800">
        {CRICKET_ALERT_EVENTS.map((ev) => {
          const isOn = smartPrefs[ev.prefKey];
          return (
            <div
              key={ev.id}
              className="px-3.5 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="text-base shrink-0 mt-0.5">{ev.emoji}</span>
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-[#0f0f0f] dark:text-white">
                    {ev.orderBn}. {ev.labelBn}
                  </div>
                  <div className="text-[11px] text-[#6b7280] dark:text-slate-400">
                    {ev.descBn}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleTestSingleEvent(ev.id)}
                  className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[10.5px] font-bold text-slate-600 dark:text-slate-300 hover:border-[#009270] cursor-pointer"
                >
                  টেস্ট
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isOn}
                  onClick={() => onToggleSmartPref(ev.prefKey)}
                  className={`w-12 h-6.5 rounded-lg p-0.5 transition-colors cursor-pointer flex items-center ${
                    isOn
                      ? 'bg-[#009270] justify-end'
                      : 'bg-slate-300 dark:bg-slate-700 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-md bg-white shadow-xs flex items-center justify-center text-[9px] font-black text-slate-800">
                    {isOn ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Offline Queue & Deduplication Info */}
      <div className="bg-white dark:bg-[#131A26] rounded-xl border border-[#e2e5e2] dark:border-slate-800 p-3.5 flex items-start gap-2.5 text-xs text-[#4b5563] dark:text-slate-300">
        <Shield className="w-4 h-4 text-[#009270] shrink-0 mt-0.5" />
        <span>
          নেট বন্ধ থাকলে নোটিফিকেশন সার্ভারে জমা থাকবে এবং নেট অন হওয়ার সাথে সাথেই চলে আসবে। একই নোটিফিকেশন কখনোই ২ বার যাবে না, আর ক্লিক করলে সরাসরি ওই ম্যাচের লাইভ পেজে নিয়ে যাবে।
        </span>
      </div>
    </div>
  );
};
