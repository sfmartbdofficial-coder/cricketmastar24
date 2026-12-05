import React, { useState } from 'react';
import {
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Radio
} from 'lucide-react';
import {
  buildSmartAlertMessage,
  CRICKET_ALERT_EVENTS,
  FCM_CRICKET_TOPIC,
  scheduleBackgroundPushDemo,
  SmartAlertPrefs,
  SmartAlertType,
  triggerSmartVoiceAlert
} from '../services/smartVoiceNotification';
import { emitCricketNotificationToServer } from '../services/firebasePush';

interface SmartVoiceAlertPanelProps {
  langCode: string;
  userName?: string | null;
  prefs: SmartAlertPrefs;
  onTogglePref: (key: keyof SmartAlertPrefs) => void;
  onSetAllPrefs?: (enabled: boolean) => void;
  pushEnabled: boolean;
  onRequestPush: () => Promise<void> | void;
  matchId?: string;
  matchLabel?: string;
  onToast?: (msg: string) => void;
  compact?: boolean;
}

export const SmartVoiceAlertPanel: React.FC<SmartVoiceAlertPanelProps> = ({
  langCode,
  userName,
  prefs,
  onTogglePref,
  onSetAllPrefs,
  pushEnabled,
  onRequestPush,
  matchId,
  matchLabel,
  onToast,
  compact = false
}) => {
  const [testingType, setTestingType] = useState<SmartAlertType | null>(null);
  const [bgScheduled, setBgScheduled] = useState<boolean>(false);
  const [showAll14, setShowAll14] = useState<boolean>(!compact);

  const enabledCount = CRICKET_ALERT_EVENTS.filter((ev) => prefs[ev.prefKey]).length;
  const activeEventsToDisplay = showAll14
    ? CRICKET_ALERT_EVENTS
    : CRICKET_ALERT_EVENTS.filter((ev) =>
        ['toss', 'wicket', 'four', 'match_start'].includes(ev.id)
      );

  const samplePreview = buildSmartAlertMessage('wicket', {
    userName,
    langCode: langCode || 'bn'
  });

  const handleTestAlert = async (type: SmartAlertType) => {
    setTestingType(type);
    const meta = CRICKET_ALERT_EVENTS.find((e) => e.id === type);
    const targetMatchId = matchId || 'bpl-khulna-dhaka-2026';
    const eventId = `test:${targetMatchId}:${type}:${Date.now()}`;

    await emitCricketNotificationToServer({
      eventId,
      type,
      matchId: targetMatchId,
      matchLabel: matchLabel || 'Khulna vs Dhaka',
      detailText: meta?.sampleDetailBn
    });

    await triggerSmartVoiceAlert(type, {
      userName,
      langCode: 'bn',
      prefs: { ...prefs, voiceEnabled: prefs.voiceEnabled },
      matchId: targetMatchId,
      matchLabel: matchLabel || 'Khulna vs Dhaka',
      detailText: meta?.sampleDetailBn,
      eventId,
      ignoreEventToggle: true,
      onToast
    });
    window.setTimeout(() => setTestingType(null), 1100);
  };

  const handleScheduleBackgroundPush = async () => {
    if (!pushEnabled) {
      await onRequestPush();
    }
    const ok = await scheduleBackgroundPushDemo('wicket', {
      userName,
      langCode: 'bn',
      matchId: matchId || 'bpl-khulna-dhaka-2026',
      matchLabel: matchLabel || 'Khulna vs Dhaka',
      detailText: 'মেহেদী হাসান মিরাজ আউট! দারুণ ডেলিভারি',
      delayMs: 4000
    });
    if (ok) {
      setBgScheduled(true);
      onToast?.('৪ সেকেন্ড পর ব্যাকগ্রাউন্ড পুশ আসবে — অ্যাপ বন্ধ বা লক করে পরীক্ষা করুন!');
      window.setTimeout(() => setBgScheduled(false), 4500);
    }
  };

  return (
    <section
      className={`bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs ${
        compact ? 'p-3 space-y-2.5' : 'p-3.5 space-y-3'
      }`}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-[#009270] dark:text-[#5BE800] shrink-0">
            <BellRing className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-extrabold text-slate-900 dark:text-white truncate flex items-center gap-1.5">
              <span>ক্রিকেট লাইভ পুশ (১৪টি ইভেন্ট)</span>
              <span className="text-[10px] font-bold text-[#009270] dark:text-[#5BE800] inline-flex items-center gap-0.5">
                <Radio className="w-3 h-3" />
                {FCM_CRICKET_TOPIC}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {enabledCount}/১৪টি চালু • &ldquo;{samplePreview.body}&rdquo;
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void onRequestPush()}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold shrink-0 cursor-pointer transition-colors flex items-center gap-1 ${
            pushEnabled
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-[#009270] dark:text-[#5BE800] border border-emerald-200 dark:border-emerald-800'
              : 'bg-[#009270] hover:bg-[#007a5e] text-white'
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          <span>{pushEnabled ? 'পুশ সক্রিয় ✓' : 'পুশ চালু করুন'}</span>
        </button>
      </div>

      {/* Voice Master Toggle + Expand All 14 */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => onTogglePref('voiceEnabled')}
          aria-pressed={prefs.voiceEnabled}
          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
            prefs.voiceEnabled
              ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-[#009270] text-slate-900 dark:text-white'
              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
          }`}
        >
          {prefs.voiceEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-[#009270] dark:text-[#5BE800]" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span>ভয়েস অ্যালার্ট: {prefs.voiceEnabled ? 'চালু' : 'বন্ধ'}</span>
        </button>

        <div className="flex items-center gap-1.5">
          {showAll14 && onSetAllPrefs && (
            <button
              type="button"
              onClick={() => onSetAllPrefs(enabledCount < CRICKET_ALERT_EVENTS.length)}
              className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[10.5px] font-bold text-slate-700 dark:text-slate-200 hover:border-[#009270] cursor-pointer"
            >
              {enabledCount < CRICKET_ALERT_EVENTS.length ? 'সব চালু করুন' : 'সব বন্ধ করুন'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAll14((prev) => !prev)}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
          >
            <span>{showAll14 ? 'সংক্ষিপ্ত করুন' : `সব ১৪টি সেটিংস (${enabledCount}/১৪)`}</span>
            {showAll14 ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 14 Dedicated Bangla ON/OFF Notification Buttons */}
      <div className="grid grid-cols-2 gap-1.5">
        {activeEventsToDisplay.map((ev) => {
          const active = prefs[ev.prefKey];
          return (
            <button
              key={ev.id}
              type="button"
              onClick={() => onTogglePref(ev.prefKey)}
              aria-pressed={active}
              className={`px-2.5 py-2 rounded-xl border text-left flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-[#009270] dark:border-[#5BE800]/70 text-slate-900 dark:text-white'
                  : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[13px] shrink-0">{ev.emoji}</span>
                <span className="text-[11px] font-bold leading-tight truncate">
                  {ev.orderBn}. {ev.labelBn}
                </span>
              </div>
              <span
                className={`px-1.5 py-0.5 rounded text-[9.5px] font-black shrink-0 ${
                  active
                    ? 'bg-[#009270] text-white dark:bg-[#5BE800] dark:text-black'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {active ? 'চালু' : 'বন্ধ'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Quick Test Triggers */}
      <div className="pt-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1.5 flex-wrap">
        <span className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-[#009270] dark:text-[#5BE800]" />
          <span>তাৎক্ষণিক পুশ টেস্ট:</span>
        </span>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'toss', label: '🪙 টস' },
              { id: 'wicket', label: '🔥 উইকেট' },
              { id: 'four', label: '4️⃣ চার' },
              { id: 'fifty', label: '⭐ ৫০' },
              { id: 'hundred', label: '💯 ১০০' },
              { id: 'hat_trick', label: '🎯 হ্যাটট্রিক' },
              { id: 'super_over', label: '⚡ সুপার ওভার' }
            ] as Array<{ id: SmartAlertType; label: string }>
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => void handleTestAlert(btn.id)}
              className={`px-2 py-1 rounded-lg text-[10.5px] font-bold border cursor-pointer transition-colors ${
                testingType === btn.id
                  ? 'bg-[#009270] text-white border-[#009270]'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#009270]'
              }`}
            >
              {btn.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => void handleScheduleBackgroundPush()}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border cursor-pointer transition-colors ${
              bgScheduled
                ? 'bg-amber-500 text-black border-amber-500'
                : 'bg-slate-900 dark:bg-black text-[#5BE800] border-slate-800 hover:border-[#5BE800]'
            }`}
          >
            {bgScheduled ? '৪সেঃ আসছে...' : '৪সেঃ ব্যাকগ্রাউন্ড পুশ'}
          </button>
        </div>
      </div>
    </section>
  );
};
