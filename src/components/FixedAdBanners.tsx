import React from 'react';
import { Crown } from 'lucide-react';
import { pickLang, t } from '../data/i18n';
import { ADMOB_UNIT_IDS } from '../services/adMobManager';

interface FixedAdBannersProps {
  isPremium?: boolean;
  onOpenPremiumModal?: () => void;
  langCode?: string;
  pageKey?: string;
}

export const FixedAdBanners: React.FC<FixedAdBannersProps> = ({
  isPremium = false,
  onOpenPremiumModal,
  langCode = 'en',
  pageKey = 'home'
}) => {
  if (isPremium) {
    return null;
  }

  return (
    <div className="fixed bottom-[58px] left-0 right-0 z-[990] bg-[#f4f5f7]/95 dark:bg-[#0B0F17]/95 backdrop-blur-sm border-t border-slate-200/80 dark:border-slate-800 px-2.5 sm:px-6 py-1.5">
      <div className="max-w-7xl w-full mx-auto">
        <div
          data-ad-unit={ADMOB_UNIT_IDS.IN_PAGE_BANNER}
          data-page-key={pageKey}
          onClick={onOpenPremiumModal}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && onOpenPremiumModal) {
              onOpenPremiumModal();
            }
          }}
          className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between gap-2 cursor-pointer select-none"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 shrink-0">
              {pickLang(langCode, {
                en: 'AdMob',
                hi: 'विज्ञापन',
                bn: 'বিজ্ঞাপন',
                ur: 'اشتہار',
                ar: 'إعلان',
                fa: 'تبلیغ'
              })}
            </span>
            <div
              id="admob-bottom"
              className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate leading-tight"
            >
              {pickLang(langCode, {
                en: 'AdMob Banner • 320×50 Live Cricket Sponsor Slot',
                hi: 'AdMob बैनर • 320×50 लाइव क्रिकेट स्पॉन्सर स्लॉट',
                bn: 'AdMob ব্যানার • ৩২০×৫০ লাইভ ক্রিকেট স্পনসর স্লট',
                ur: 'AdMob بینر • 320×50 لائیو کرکٹ اسپانسر سلاٹ',
                ar: 'إعلان AdMob • 320×50 مساحة رعاية الكريكيت المباشرة',
                fa: 'بنر AdMob • جایگاه اسپانسر کریکت زنده'
              })}
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#16a34a] text-white text-[10px] font-extrabold shrink-0">
            <Crown className="w-3 h-3" />
            <span>
              {t(langCode, 'removeAds')} · ৳199/
              {pickLang(langCode, {
                en: 'mo',
                hi: 'माह',
                bn: 'মাস',
                ur: 'ماہ',
                ar: 'شهر',
                fa: 'ماه'
              })}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};
