import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, ExternalLink, Sparkles } from 'lucide-react';
import { ADMOB_UNIT_IDS } from '../services/adMobManager';

interface AppOpenAdOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onGoPremium?: () => void;
}

export const AppOpenAdOverlay: React.FC<AppOpenAdOverlayProps> = ({
  isOpen,
  onClose,
  onGoPremium
}) => {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (!isOpen) return;
    setCountdown(3);
    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="App Open Advertisement"
      className="fixed inset-0 z-[1400] bg-[#0b131e] text-white flex flex-col justify-between select-none"
    >
      {/* Top Brand Continuation Bar (AdMob App Open Spec) */}
      <div className="h-[60px] bg-[#009270] px-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#0f172a] text-[#ffcc00] font-black text-xs flex items-center justify-center border border-[#ffcc00]/40">
            CM
          </div>
          <div>
            <div className="text-sm font-bold leading-tight">Cricket Master</div>
            <div className="text-[10px] text-emerald-100">Continue to app</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-1.5 rounded-full bg-white text-[#0f0f0f] text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer hover:bg-slate-100"
        >
          <span>{countdown > 0 ? `Skip (${countdown}s)` : 'Continue to App'}</span>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center Ad Creative */}
      <div className="flex-1 flex items-center justify-center p-5" data-ad-unit={ADMOB_UNIT_IDS.APP_OPEN}>
        <div className="max-w-sm w-full bg-gradient-to-b from-[#162235] to-[#0f172a] border border-slate-700/80 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
          <div className="flex items-center justify-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#ffcc00] text-[#0f0f0f] text-[10px] font-extrabold uppercase">
              Ad • Sponsored
            </span>
          </div>

          <div className="w-16 h-16 rounded-2xl bg-[#009270]/20 border border-[#009270]/50 flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8 text-[#ffcc00]" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-lg font-extrabold text-white">
              Cricket Master Ultra-Fast Live
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Live cricket scores, HD ball-by-ball audio alerts, and full match coverage powered by partner sponsors.
            </p>
          </div>

          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-[#009270] hover:bg-[#007a5e] text-white text-sm font-bold cursor-pointer transition-colors"
            >
              Continue to Cricket Master
            </button>
            {onGoPremium && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoPremium();
                }}
                className="w-full py-2 text-[11px] font-semibold text-[#ffcc00] hover:underline cursor-pointer"
              >
                Remove all ads with Cricket Master Plus
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Policy Footer */}
      <div className="px-4 py-3 text-center text-[11px] text-slate-400 border-t border-slate-800/80 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#009270]" />
        <span>Frequency capped: Max 1 App Open Ad per 4 hours &amp; once per session</span>
      </div>
    </div>
  );
};

interface InterstitialAdOverlayProps {
  isOpen: boolean;
  placementType: 'over' | 'navigation';
  subtitle?: string;
  onClose: () => void;
  onGoPremium?: () => void;
}

export const InterstitialAdOverlay: React.FC<InterstitialAdOverlayProps> = ({
  isOpen,
  placementType,
  subtitle,
  onClose,
  onGoPremium
}) => {
  const [secondsLeft, setSecondsLeft] = useState(5);

  useEffect(() => {
    if (!isOpen) return;
    setSecondsLeft(5);
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isOpen, placementType, subtitle]);

  if (!isOpen) return null;

  const adUnitId =
    placementType === 'over'
      ? ADMOB_UNIT_IDS.OVER_INTERSTITIAL
      : ADMOB_UNIT_IDS.NAV_INTERSTITIAL;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interstitial Advertisement"
      data-ad-unit={adUnitId}
      className="fixed inset-0 z-[1400] bg-black/95 text-white flex flex-col justify-between select-none"
    >
      {/* Top Ad Header with 5s Forced Countdown Close */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded bg-[#ffcc00] text-[#0f0f0f] text-[10px] font-extrabold uppercase shrink-0">
            Ad • Sponsored
          </span>
        </div>

        <button
          type="button"
          disabled={secondsLeft > 0}
          onClick={onClose}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
            secondsLeft > 0
              ? 'bg-white/15 text-slate-300 cursor-not-allowed'
              : 'bg-white text-[#0f0f0f] hover:bg-slate-200 cursor-pointer shadow'
          }`}
        >
          {secondsLeft > 0 ? (
            <span>Close in {secondsLeft}s</span>
          ) : (
            <>
              <span>Close Ad</span>
              <X className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {/* Main Ad Card */}
      <div className="flex-1 flex items-center justify-center p-5">
        <div className="max-w-sm w-full bg-gradient-to-br from-[#1b1035] via-[#111827] to-[#0b231d] border border-white/15 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
          <div className="text-[11px] uppercase tracking-wider font-bold text-[#4ade80]">
            {placementType === 'over' ? 'Over Break Interstitial' : 'Navigation Interstitial'}
          </div>
          {subtitle && (
            <div className="text-xs text-slate-300 bg-white/5 px-3 py-1 rounded-full inline-block">
              {subtitle}
            </div>
          )}

          <div className="py-4 px-3 rounded-xl bg-black/35 border border-white/10 space-y-2">
            <div className="text-lg font-extrabold text-[#ffcc00]">
              Featured Cricket Partner
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Experience ultra-fast cricket coverage, live scorecards, and instant match schedules from our featured partners.
            </p>
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={secondsLeft === 0 ? onClose : undefined}
              disabled={secondsLeft > 0}
              className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                secondsLeft > 0
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  : 'bg-[#009270] hover:bg-[#007a5e] text-white cursor-pointer'
              }`}
            >
              <span>{secondsLeft > 0 ? `Please wait ${secondsLeft}s...` : 'Continue'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            {onGoPremium && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoPremium();
                }}
                className="text-[11px] font-semibold text-[#ffcc00] hover:underline cursor-pointer py-1"
              >
                Go Ad-Free with Cricket Master Plus
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 py-2.5 text-center text-[10px] text-slate-400 border-t border-white/10">
        AdMob Policy Active • Max 2 interstitials per 3 minutes •{' '}
        {placementType === 'over' ? '120s over-gap cooldown' : '90s navigation cooldown'}
      </div>
    </div>
  );
};

interface OverGapNativeBannerProps {
  onOpenPremium?: () => void;
  variant?: 'compact' | 'standard';
}

/**
 * Placement 4: Over Gap Native Banner (Inline inside Over strip during over breaks)
 */
export const OverGapNativeBanner: React.FC<OverGapNativeBannerProps> = ({
  onOpenPremium,
  variant = 'standard'
}) => {
  if (variant === 'compact') {
    return (
      <div
        id="admob-over-gap-native"
        data-ad-unit={ADMOB_UNIT_IDS.OVER_GAP_NATIVE}
        style={{ height: '34px', minHeight: '34px', maxHeight: '34px' }}
        className="w-full min-w-0 rounded-lg bg-[#1a0b2e] border border-purple-700/70 px-2 flex items-center justify-between gap-2 overflow-hidden select-none"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="px-1.5 py-0.5 rounded bg-[#ffcc00] text-[#0f0f0f] text-[8.5px] font-black uppercase tracking-wide shrink-0 leading-none">
            Ad
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-white truncate leading-tight">
              Ultra-Fast Live Break Sponsor
            </div>
          </div>
        </div>

        {onOpenPremium ? (
          <button
            type="button"
            onClick={onOpenPremium}
            className="px-2 py-0.5 rounded bg-[#009270] hover:bg-[#007a5e] text-white text-[9.5px] font-bold shrink-0 cursor-pointer leading-tight"
          >
            Ad-Free
          </button>
        ) : (
          <span className="px-2 py-0.5 rounded bg-white/15 text-[#ffcc00] text-[9.5px] font-bold shrink-0 leading-tight">
            Open
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      id="admob-over-gap-native"
      data-ad-unit={ADMOB_UNIT_IDS.OVER_GAP_NATIVE}
      style={{ height: '60px', minHeight: '60px', maxHeight: '60px' }}
      className="w-full rounded-[6px] bg-[#1a0b2e] border border-purple-800/70 px-3 flex items-center justify-between gap-2.5 overflow-hidden select-none"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="px-1.5 py-0.5 rounded bg-[#ffcc00] text-[#0f0f0f] text-[9px] font-extrabold uppercase tracking-wide shrink-0">
          Sponsored
        </span>
        <div className="min-w-0">
          <div className="text-[12px] font-bold text-white truncate">
            Over Break Partner • Live Alerts
          </div>
        </div>
      </div>

      {onOpenPremium ? (
        <button
          type="button"
          onClick={onOpenPremium}
          className="px-2.5 py-1 rounded bg-[#009270] hover:bg-[#007a5e] text-white text-[10px] font-bold shrink-0 cursor-pointer"
        >
          Ad-Free
        </button>
      ) : (
        <span className="px-2.5 py-1 rounded bg-white/15 text-[#ffcc00] text-[10px] font-bold shrink-0">
          Visit
        </span>
      )}
    </div>
  );
};
