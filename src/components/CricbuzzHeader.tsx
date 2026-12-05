import React from 'react';
import { Mail, Search } from 'lucide-react';
import { UserProfile } from '../services/userProfile';
import { pickLang } from '../data/i18n';
import { PWAInstallButton } from './PWAInstallButton';

interface CricbuzzHeaderProps {
  currentTab?: string;
  onSelectTab: (tab: string) => void;
  lang?: 'en' | 'bn';
  selectedLanguageCode?: string;
  onSelectLanguage?: (code: string) => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  isPremium: boolean;
  onOpenPremiumModal: () => void;
  pushEnabled: boolean;
  onRequestPushPermission: () => void;
  onOpenSearch?: () => void;
  onResetAutoLanguage?: () => void;
  isAutoLanguage?: boolean;
  userProfile?: UserProfile | null;
  onOpenProfile?: () => void;
}

export const CricbuzzHeader: React.FC<CricbuzzHeaderProps> = ({
  onSelectTab,
  lang = 'en',
  selectedLanguageCode,
  isPremium,
  onOpenPremiumModal,
  pushEnabled,
  onRequestPushPermission,
  onOpenSearch
}) => {
  const activeCode = selectedLanguageCode || lang || 'en';

  return (
    <header
      style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 1000 }}
      className="select-none bg-black text-white border-b border-white/10"
    >
      <div className="h-[56px] w-full max-w-7xl mx-auto px-3 sm:px-6 flex items-center justify-between gap-2">
        {/* Left: Cricket Emblem Badge + Crisp Geometric "CM" Mark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          aria-label="cricketmaster24.com Home"
          className="flex items-center gap-1.5 cursor-pointer shrink-0 focus:outline-none min-h-[40px]"
        >
          {/* Custom Cricket Badge Icon (Left of CM) */}
          <svg
            viewBox="0 0 36 36"
            className="w-8 h-8 shrink-0"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cmHeaderBadgeBg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0D261C" />
                <stop offset="100%" stopColor="#05100C" />
              </linearGradient>
              <linearGradient id="cmHeaderLime" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6DFF0A" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>
            <rect
              x="1.5"
              y="1.5"
              width="33"
              height="33"
              rx="10"
              fill="url(#cmHeaderBadgeBg)"
              stroke="#5BE800"
              strokeOpacity="0.65"
              strokeWidth="1.5"
            />
            {/* Three Cricket Stumps & Bails */}
            <rect x="11.5" y="10" width="2" height="17" rx="1" fill="#FFFFFF" fillOpacity="0.92" />
            <rect x="16.5" y="9" width="2" height="18" rx="1" fill="#FFFFFF" fillOpacity="0.92" />
            <rect x="21.5" y="10" width="2" height="17" rx="1" fill="#FFFFFF" fillOpacity="0.92" />
            <rect x="11" y="8.2" width="5.5" height="1.5" rx="0.75" fill="#5BE800" />
            <rect x="18.5" y="8.2" width="5.5" height="1.5" rx="0.75" fill="#5BE800" />
            {/* Angled Lime-Green Cricket Bat */}
            <g transform="rotate(-32 18 19)">
              <rect x="16.4" y="5" width="2.2" height="7" rx="1" fill="#E2E8F0" />
              <rect x="14.7" y="11.5" width="5.6" height="15.5" rx="2" fill="url(#cmHeaderLime)" />
            </g>
            {/* Red Leather Cricket Ball with White Seam */}
            <circle cx="25.8" cy="23.5" r="5" fill="#EF4444" stroke="#081611" strokeWidth="1.2" />
            <path
              d="M22.8 21.5 Q25.8 23.5 28.6 25.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeDasharray="1.5 1.3"
            />
          </svg>

          <svg
            viewBox="0 0 54 28"
            className="w-11 h-6 shrink-0"
            aria-hidden="true"
          >
            {/* Lime-Green 'C' */}
            <path
              d="M15.5 5.5 C20.2 5.5 23.6 7.8 25 11.4 L20.4 13.1 C19.5 11.1 17.8 9.9 15.5 9.9 C12.1 9.9 9.9 12.4 9.9 16 C9.9 19.6 12.1 22.1 15.5 22.1 C17.9 22.1 19.6 20.9 20.5 18.8 L25.1 20.5 C23.6 24.1 20.2 26.5 15.5 26.5 C9.3 26.5 5 22.1 5 16 C5 9.9 9.3 5.5 15.5 5.5 Z"
              fill="#5BE800"
            />
            {/* Crisp White 'M' */}
            <path
              d="M27.5 26 L27.5 6 L33.2 6 L38.5 16.5 L43.8 6 L49.5 6 L49.5 26 L44.6 26 L44.6 14 L40.2 22.8 L36.8 22.8 L32.4 14 L32.4 26 Z"
              fill="#FFFFFF"
            />
          </svg>
        </button>

        {/* Right: Install App + Unlock Pro + Search & Mail Icons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <PWAInstallButton variant="header" langCode={activeCode} />
          <button
            type="button"
            onClick={onOpenPremiumModal}
            className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#5BE800] via-[#10b981] to-[#0284c7] text-white text-[11.5px] font-extrabold italic tracking-tight shadow-sm hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer min-h-[30px]"
          >
            {isPremium
              ? pickLang(activeCode, {
                  en: 'PRO Active',
                  hi: 'प्रो सक्रिय',
                  bn: 'প্রো চালু',
                  ur: 'پرو فعال',
                  ar: 'برو مفعل',
                  fa: 'پرو فعال'
                })
              : pickLang(activeCode, {
                  en: 'Unlock Pro',
                  hi: 'प्रो अनलॉक',
                  bn: 'প্রো আনলক',
                  ur: 'پرو ان لاک',
                  ar: 'فتح برو',
                  fa: 'باز کردن پرو'
                })}
          </button>

          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              title="Search Matches, Players & Teams"
              className="w-8 h-8 rounded-full text-white/90 hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Search Cricket Master"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
          )}

          <button
            type="button"
            onClick={onRequestPushPermission}
            title={pushEnabled ? 'Alerts enabled' : 'Live Match Notifications'}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              pushEnabled
                ? 'text-[#5BE800] bg-white/10'
                : 'text-white/90 hover:bg-white/10'
            }`}
            aria-label="Notifications"
          >
            <Mail className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>
    </header>
  );
};
