import React, { useState } from 'react';
import { Download, Check, Copy, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { pickLang } from '../data/i18n';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
  langCode?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  langCode = 'en'
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const isInIframe =
    typeof window !== 'undefined' && (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();

  const handleAction = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowGuideModal(true);
      }
      return;
    }
    setShowGuideModal(true);
  };

  const handleCopyUrl = async () => {
    try {
      const targetUrl = window.location.origin;
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(targetUrl);
      }
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={handleAction}
          title={pickLang(langCode, {
            en: 'Install cricketmaster24.com App',
            hi: 'cricketmaster24.com ऐप इंस्टॉल करें',
            bn: 'cricketmaster24.com অ্যাপ ইনস্টল করুন',
            ur: 'cricketmaster24.com ایپ انسٹال کریں',
            ar: 'تثبيت تطبيق cricketmaster24.com'
          })}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[11px] font-bold transition-colors cursor-pointer shrink-0 min-h-[30px]"
        >
          <Download className="w-3.5 h-3.5 text-[#5BE800]" />
          <span className="hidden xs:inline sm:inline">
            {pickLang(langCode, {
              en: 'Install',
              hi: 'इंस्टॉल',
              bn: 'ইনস্টল',
              ur: 'انسٹال',
              ar: 'تثبيت'
            })}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleAction}
          className="w-full rounded-2xl bg-gradient-to-r from-[#0B111C] via-[#0F241D] to-[#0B111C] text-white border border-[#5BE800]/50 px-4 py-3.5 flex items-center justify-between gap-3 shadow-sm hover:brightness-110 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0 text-left">
            <div className="w-10 h-10 rounded-xl bg-[#5BE800]/15 border border-[#5BE800]/40 flex items-center justify-center shrink-0 overflow-hidden">
              <img src="/pwa-192x192.png" alt="cricketmaster24.com" className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-extrabold text-white truncate">
                {pickLang(langCode, {
                  en: 'Install cricketmaster24.com',
                  hi: 'cricketmaster24.com ऐप इंस्टॉल करें',
                  bn: 'cricketmaster24.com অ্যাপ ইনস্টল করুন',
                  ur: 'cricketmaster24.com ایپ انسٹال کریں',
                  ar: 'تثبيت تطبيق cricketmaster24.com'
                })}
              </div>
              <div className="text-[11.5px] text-slate-300 truncate">
                {isInstallable
                  ? pickLang(langCode, {
                      en: 'Tap for 1-click install on your phone',
                      hi: 'फ़ोन पर 1-क्लिक में इंस्टॉल करें',
                      bn: 'ফোনের হোম স্ক্রিনে সরাসরি ১ ক্লিকে ইনস্টল করুন',
                      ur: 'فون پر 1 کلک میں انسٹال کریں',
                      ar: 'اضغط للتثبيت الفوري على هاتفك'
                    })
                  : pickLang(langCode, {
                      en: 'Add to Home Screen • Works offline like a native app',
                      hi: 'होम स्क्रीन पर जोड़ें • ऐप की तरह इस्तेमाल करें',
                      bn: 'সরাসরি ফোনে ইনস্টল করে আসল অ্যাপের মতো চালান',
                      ur: 'ہوم اسکرین پر شامل کریں',
                      ar: 'أضف للشاشة الرئيسية'
                    })}
              </div>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-[#5BE800] text-black text-[11.5px] font-black shrink-0 inline-flex items-center gap-1">
            <Download className="w-3.5 h-3.5" />
            <span>
              {pickLang(langCode, {
                en: 'Install',
                hi: 'इंस्टॉल',
                bn: 'ইনস্টল',
                ur: 'انسٹال',
                ar: 'تثبيت'
              })}
            </span>
          </span>
        </button>
      )}

      {showGuideModal && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-700 p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="cricketmaster24.com"
                  className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700"
                />
                <div>
                  <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-white">
                    {isIOS
                      ? pickLang(langCode, {
                          en: 'Install cricketmaster24.com on iOS',
                          hi: 'iPhone / iPad पर इंस्टॉल करें',
                          bn: 'iPhone / iPad-এ cricketmaster24.com ইনস্টল করুন',
                          ur: 'iPhone / iPad پر انسٹال کریں',
                          ar: 'التثبيت على iPhone / iPad'
                        })
                      : pickLang(langCode, {
                          en: 'Install cricketmaster24.com',
                          hi: 'cricketmaster24.com ऐप इंस्टॉल करें',
                          bn: 'cricketmaster24.com অ্যাপ ইনস্টল করুন',
                          ur: 'cricketmaster24.com ایپ انسٹال کریں',
                          ar: 'تثبيت تطبيق cricketmaster24.com'
                        })}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    cricketmaster24.com · Offline-Ready PWA
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-[12.5px] text-slate-700 dark:text-slate-300 space-y-2 list-decimal list-inside">
                <li>
                  {pickLang(langCode, {
                    en: 'Tap the Share button at the bottom of Safari.',
                    hi: 'Safari में नीचे Share बटन दबाएँ।',
                    bn: 'Safari ব্রাউজারের নিচে Share বাটনে ট্যাপ করুন।',
                    ur: 'Safari میں Share بٹن پر ٹیپ کریں۔',
                    ar: 'اضغط على زر المشاركة في Safari.'
                  })}
                </li>
                <li>
                  {pickLang(langCode, {
                    en: 'Scroll down and tap "Add to Home Screen".',
                    hi: 'नीचे स्क्रॉल करके "Add to Home Screen" चुनें।',
                    bn: 'নিচে স্ক্রল করে "Add to Home Screen" চাপুন।',
                    ur: '"Add to Home Screen" منتخب کریں۔',
                    ar: 'اختر "إضافة إلى الشاشة الرئيسية".'
                  })}
                </li>
              </ol>
            ) : (
              <div className="space-y-2.5 text-[12.5px] text-slate-700 dark:text-slate-300">
                {isInIframe && (
                  <p className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11.5px] text-amber-800 dark:text-amber-300">
                    {pickLang(langCode, {
                      en: 'You are viewing inside a preview frame. Open this app URL directly in Chrome to install it on your phone with 1 tap.',
                      hi: 'आप प्रीव्यू फ़्रेम में हैं। 1-टैप इंस्टॉल के लिए ऐप लिंक को सीधे Chrome में खोलें।',
                      bn: 'আপনি এখন প্রিভিউ পেজের ভেতরে আছেন। ১ ক্লিকে ফোনে ইনস্টল করতে নিচের লিংক কপি করে সরাসরি Chrome-এ খুলুন।',
                      ur: 'آپ پریویو فریم میں ہیں۔ 1 کلک انسٹال کے لیے Chrome میں کھولیں۔',
                      ar: 'افتح الرابط مباشرة في Chrome للتثبيت بنقرة واحدة.'
                    })}
                  </p>
                )}
                <ol className="space-y-1.5 list-decimal list-inside">
                  <li>
                    {pickLang(langCode, {
                      en: 'Open the browser menu (⋮) in Google Chrome.',
                      hi: 'Google Chrome का (⋮) मेनू खोलें।',
                      bn: 'Google Chrome-এর উপরে ডানদিকে (⋮) মেনুতে ট্যাপ করুন।',
                      ur: 'Google Chrome مینو (⋮) کھولیں۔',
                      ar: 'افتح قائمة (⋮) في Chrome.'
                    })}
                  </li>
                  <li>
                    {pickLang(langCode, {
                      en: 'Tap "Install app" or "Add to Home screen".',
                      hi: '"Install app" या "Add to Home screen" चुनें।',
                      bn: '"Install app" অথবা "Add to Home screen" চাপলেই অ্যাপ ইনস্টল হয়ে যাবে।',
                      ur: '"Install app" پر ٹیپ کریں۔',
                      ar: 'اضغط على "تثبيت التطبيق".'
                    })}
                  </li>
                </ol>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              {!isIOS && (
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#009270] hover:bg-[#007a5e] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedUrl
                      ? pickLang(langCode, { en: 'Link Copied', bn: 'লিংক কপি হয়েছে', hi: 'कॉपी हुआ' })
                      : pickLang(langCode, { en: 'Copy App Link', bn: 'অ্যাপ লিংক কপি করুন', hi: 'लिंक कॉपी करें' })}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                {pickLang(langCode, { en: 'Close', bn: 'বন্ধ করুন', hi: 'बंद करें', ur: 'بند کریں', ar: 'إغلاق' })}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
