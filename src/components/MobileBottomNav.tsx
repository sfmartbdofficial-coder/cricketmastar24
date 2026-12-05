import React from 'react';
import { Home, Trophy, Lightbulb, Newspaper, Settings } from 'lucide-react';
import { pickLang, t } from '../data/i18n';

interface MobileBottomNavProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  lang: 'en' | 'bn';
  langCode?: string;
  liveCount?: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  onSelectTab,
  lang,
  langCode,
  liveCount = 0
}) => {
  const activeCode = langCode || lang;

  const tabs = [
    {
      id: 'home',
      label: (t(activeCode, 'navHome') || 'HOME').toUpperCase(),
      icon: Home
    },
    {
      id: 'matches',
      label: (t(activeCode, 'navMatches') || 'MATCH').toUpperCase(),
      icon: Trophy,
      badge: liveCount > 0 ? liveCount : undefined
    },
    {
      id: 'ai',
      label: pickLang(activeCode, {
        en: 'AI EXPERT',
        hi: 'AI एक्सपर्ट',
        bn: 'AI এক্সপার্ট',
        ur: 'AI ایکسپرٹ',
        ar: 'خبير AI',
        fa: 'هوشمند AI'
      }),
      icon: Lightbulb
    },
    {
      id: 'feed',
      label: (t(activeCode, 'navFeed') || 'FEED').toUpperCase(),
      icon: Newspaper
    },
    {
      id: 'profile',
      label: (t(activeCode, 'navProfile') || 'PROFILE').toUpperCase(),
      icon: Settings
    }
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 h-[58px] z-[1000] bg-black text-white border-t border-white/10 select-none"
      aria-label="Primary Bottom Navigation"
    >
      <div className="max-w-7xl mx-auto h-full grid grid-cols-5 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            currentTab === tab.id ||
            (tab.id === 'home' && (currentTab === 'live' || currentTab === 'upcoming')) ||
            (tab.id === 'feed' && (currentTab === 'news' || currentTab === 'videos')) ||
            (tab.id === 'profile' && currentTab === 'more');

          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center h-full min-h-[44px] px-1 transition-colors focus:outline-none cursor-pointer ${
                isActive ? 'text-[#5BE800]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon className={`w-[20px] h-[20px] ${isActive ? 'stroke-[2.3]' : 'stroke-[1.7]'}`} />
                {tab.badge !== undefined && (
                  <span className="absolute -top-1 -right-2.5 px-1 min-w-[14px] h-[14px] rounded-full bg-[#ef4444] text-white text-[9px] font-bold flex items-center justify-center leading-none">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[9.5px] mt-1 tracking-wide truncate max-w-full ${
                  isActive ? 'font-extrabold text-[#5BE800]' : 'font-semibold text-slate-300'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
