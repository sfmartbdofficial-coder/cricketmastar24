import React, { useEffect, useState } from 'react';
import { pickLang } from '../data/i18n';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC<{ langCode?: string }> = ({ langCode = 'en' }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 left-3 right-3 sm:right-auto sm:max-w-sm z-[1150] flex items-center gap-2.5 rounded-2xl bg-[#0B111C]/95 border border-[#5BE800]/45 px-3.5 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md">
      {/* Inline SVG Logo guaranteed visible offline */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 54 28"
        className="w-8 h-4 shrink-0"
        aria-label="cricketmaster24.com logo"
      >
        <path
          d="M15.5 5.5 C20.2 5.5 23.6 7.8 25 11.4 L20.4 13.1 C19.5 11.1 17.8 9.9 15.5 9.9 C12.1 9.9 9.9 12.4 9.9 16 C9.9 19.6 12.1 22.1 15.5 22.1 C17.9 22.1 19.6 20.9 20.5 18.8 L25.1 20.5 C23.6 24.1 20.2 26.5 15.5 26.5 C9.3 26.5 5 22.1 5 16 C5 9.9 9.3 5.5 15.5 5.5 Z"
          fill="#5BE800"
        />
        <path
          d="M27.5 26 L27.5 6 L33.2 6 L38.5 16.5 L43.8 6 L49.5 6 L49.5 26 L44.6 26 L44.6 14 L40.2 22.8 L36.8 22.8 L32.4 14 L32.4 26 Z"
          fill="#FFFFFF"
        />
      </svg>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-black tracking-tight text-white flex items-center gap-1.5">
          <span>
            cricketmaster<span className="text-[#5BE800]">24.com</span>
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
        </div>
        <div className="text-[10.5px] font-medium text-amber-300 truncate">
          {pickLang(langCode, {
            en: 'Offline Mode — Cached app & logo active',
            hi: 'ऑफ़लाइन मोड — कैश ऐप और लोगो सक्रिय',
            bn: 'অফলাইন মোড — সংরক্ষিত ডেটা ও লোগো চালু',
            ur: 'آف لائن موڈ — محفوظ ڈیٹا فعال ہے',
            ar: 'وضع عدم الاتصال — البيانات المخزنة نشطة'
          })}
        </div>
      </div>
    </div>
  );
};
