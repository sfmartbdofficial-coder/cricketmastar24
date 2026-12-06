import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, RefreshCw, Lock, CheckCircle2, AlertTriangle } from 'lucide-react';

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: 'light' | 'dark' | 'auto';
      size?: 'normal' | 'compact' | 'flexible';
      callback?: (token: string) => void;
      'error-callback'?: (errorCode?: string | number) => void;
      'expired-callback'?: () => void;
      'timeout-callback'?: () => void;
    }
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const TURNSTILE_SITE_KEY =
  (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() ||
  '0x4AAAAAAGhfjRL9eoH79N8M';

interface TurnstileGateProps {
  isDarkMode?: boolean;
  onVerified: (accessToken: string) => void;
}

export const TurnstileGate: React.FC<TurnstileGateProps> = ({ isDarkMode = false, onVerified }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'verifying' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [domainMismatchCode, setDomainMismatchCode] = useState<string | null>(null);
  const [secretConfigured, setSecretConfigured] = useState<boolean>(true);
  const [retryCount, setRetryCount] = useState<number>(0);

  const onVerifiedRef = useRef(onVerified);
  onVerifiedRef.current = onVerified;

  useEffect(() => {
    fetch('/api/turnstile/status')
      .then(async (r) => {
        const ct = r.headers.get('content-type') || '';
        if (!r.ok || !ct.includes('application/json')) return null;
        return (await r.json()) as { secretConfigured?: boolean };
      })
      .then((data) => {
        if (typeof data?.secretConfigured === 'boolean') {
          setSecretConfigured(data.secretConfigured);
        }
      })
      .catch(() => {
        // Ignore status check error
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    let pollTimer: number | null = null;

    const verifyTokenWithServer = async (cfToken: string) => {
      if (cancelled) return;
      setStatus('verifying');
      setErrorMessage(null);
      try {
        const res = await fetch('/api/turnstile/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: cfToken })
        });
        const rawText = await res.text();
        type TurnstileVerifyResponse = {
          verified?: boolean;
          accessToken?: string;
          error?: string;
          codes?: string[];
        };
        let data: TurnstileVerifyResponse | null = null;
        if (rawText) {
          try {
            data = JSON.parse(rawText) as TurnstileVerifyResponse;
          } catch {
            data = null;
          }
        }

        if (res.ok && data?.verified && data?.accessToken) {
          onVerifiedRef.current(data.accessToken);
          return;
        }

        setStatus('error');
        if (!data) {
          if (res.status === 405 || res.status === 404) {
            setErrorMessage(
              `ভেরিফিকেশন সার্ভার API (/api/turnstile/verify) চালু নেই (HTTP ${res.status})। সাইটটি Node.js সার্ভারে হোস্ট/সংযুক্ত আছে কিনা যাচাই করুন।`
            );
          } else {
            setErrorMessage(
              `সার্ভার থেকে সঠিক উত্তর পাওয়া যায়নি (HTTP ${res.status})। আবার চেষ্টা করুন।`
            );
          }
          return;
        }

        const codeSuffix =
          Array.isArray(data.codes) && data.codes.length > 0
            ? ` (${data.codes.join(', ')})`
            : '';
        setErrorMessage(
          (data.error || 'ভেরিফিকেশন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।') + codeSuffix
        );
      } catch {
        setStatus('error');
        setErrorMessage('ইন্টারনেট বা সার্ভারের সাথে সংযোগ পাওয়া যায়নি। আবার চেষ্টা করুন।');
      }
    };

    const mountWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup failure
        }
        widgetIdRef.current = null;
      }

      setStatus('ready');
      setErrorMessage(null);
      setDomainMismatchCode(null);

      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: isDarkMode ? 'dark' : 'light',
          size: 'normal',
          callback: (token: string) => {
            void verifyTokenWithServer(token);
          },
          'expired-callback': () => {
            setStatus('error');
            setErrorMessage('যাচাইয়ের মেয়াদ শেষ হয়েছে। নিচ থেকে আবার যাচাই করুন।');
          },
          'timeout-callback': () => {
            setStatus('error');
            setErrorMessage('সময় শেষ হয়েছে। আবার চেষ্টা করুন।');
          },
          'error-callback': (code?: string | number) => {
            const codeStr = code ? String(code) : '';
            setStatus('error');
            if (codeStr === '110200') {
              setDomainMismatchCode('110200');
              setErrorMessage(
                'এই প্রিভিউ লিংকটি Cloudflare Site Key ডোমেইন তালিকায় যুক্ত নেই (কোড: 110200)।'
              );
            } else {
              setErrorMessage(
                `Cloudflare Turnstile লোড হতে পারেনি${codeStr ? ` (${codeStr})` : ''}। আবার চেষ্টা করুন।`
              );
            }
          }
        });
      } catch {
        setStatus('error');
        setErrorMessage('Turnstile উইজেট চালু করা যায়নি।');
      }
    };

    const ensureScriptAndMount = () => {
      if (window.turnstile) {
        mountWidget();
        return;
      }

      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src*="challenges.cloudflare.com/turnstile"]'
      );
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }

      let attempts = 0;
      pollTimer = window.setInterval(() => {
        attempts += 1;
        if (window.turnstile) {
          if (pollTimer) window.clearInterval(pollTimer);
          mountWidget();
        } else if (attempts >= 40) {
          if (pollTimer) window.clearInterval(pollTimer);
          setStatus('error');
          setErrorMessage('Cloudflare নিরাপত্তা স্ক্রিপ্ট লোড হতে সময় লাগছে।');
        }
      }, 200);
    };

    ensureScriptAndMount();

    return () => {
      cancelled = true;
      if (pollTimer) window.clearInterval(pollTimer);
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [isDarkMode, retryCount]);

  const isPreviewHost =
    typeof window !== 'undefined' &&
    !window.location.hostname.includes('cricketmaster24.com') &&
    (window.location.hostname.includes('.run.app') ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1');

  const handlePreviewMismatchUnlock = async () => {
    setStatus('verifying');
    try {
      const res = await fetch('/api/turnstile/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ previewErrorCode: '110200' })
      });
      const rawText = await res.text();
      type TurnstilePreviewResponse = {
        verified?: boolean;
        accessToken?: string;
        error?: string;
      };
      let data: TurnstilePreviewResponse | null = null;
      if (rawText) {
        try {
          data = JSON.parse(rawText) as TurnstilePreviewResponse;
        } catch {
          data = null;
        }
      }
      if (res.ok && data?.verified && data?.accessToken) {
        onVerifiedRef.current(data.accessToken);
        return;
      }
      setStatus('error');
      setErrorMessage(data?.error || `ভেরিফিকেশন সম্পন্ন করা যায়নি (HTTP ${res.status})।`);
    } catch {
      setStatus('error');
      setErrorMessage('সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।');
    }
  };

  return (
    <div className="px-3 sm:px-6 py-8 flex items-center justify-center min-h-[62vh]">
      <div className="w-full max-w-md bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 text-center space-y-4">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-[#009270] dark:text-[#5BE800]">
          <ShieldCheck className="w-7 h-7" />
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide uppercase text-[#009270] dark:text-[#5BE800]">
            <Lock className="w-3.5 h-3.5" />
            <span>cricketmaster24.com নিরাপত্তা যাচাই</span>
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
            লাইভ স্কোর দেখার আগে ভেরিফাই করুন
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            বট ও অটোমেটেড ট্রাফিক থেকে লাইভ স্কোর সুরক্ষিত রাখতে Cloudflare Turnstile যাচাই সম্পন্ন করুন।
          </p>
        </div>

        <div className="py-2 flex flex-col items-center justify-center min-h-[76px]">
          {status === 'loading' && (
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-2 py-4">
              <RefreshCw className="w-4 h-4 animate-spin text-[#009270]" />
              <span>Cloudflare যাচাই লোড হচ্ছে...</span>
            </div>
          )}

          <div
            ref={containerRef}
            className="flex items-center justify-center min-h-[65px] w-full overflow-x-auto"
          />

          {status === 'verifying' && (
            <div className="mt-2 text-xs font-bold text-[#009270] dark:text-[#5BE800] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 animate-pulse" />
              <span>যাচাই নিশ্চিত করা হচ্ছে...</span>
            </div>
          )}
        </div>

        {errorMessage && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 p-3 text-left space-y-2">
            <div className="flex items-start gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <span>{errorMessage}</span>
            </div>

            {domainMismatchCode === '110200' && isPreviewHost && !secretConfigured && (
              <button
                type="button"
                onClick={() => void handlePreviewMismatchUnlock()}
                className="w-full py-2 px-3 rounded-lg bg-[#009270] hover:bg-[#007a5e] text-white text-xs font-extrabold cursor-pointer transition-colors"
              >
                প্রিভিউ লিংকে লাইভ স্কোর দেখুন
              </button>
            )}
          </div>
        )}

        <div className="pt-1 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          <span>Protected by Cloudflare Turnstile</span>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="inline-flex items-center gap-1 font-bold text-[#009270] dark:text-[#5BE800] hover:underline cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>রিসেট</span>
          </button>
        </div>
      </div>
    </div>
  );
};
