import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Clock, Crown, Edit3, Globe, Loader2, Search, Sparkles, X } from 'lucide-react';
import {
  formatCricketDiaryTitle,
  formatRemainingValidity,
  formatSubscriptionDate,
  getInitialLetter,
  PremiumSubscription,
  signInWithGoogleProfile,
  UserProfile
} from '../services/userProfile';
import { WORLD_LANGUAGES } from '../data/languages';
import { pickLang } from '../data/i18n';

interface ProfileEditModalProps {
  isOpen: boolean;
  userProfile: UserProfile | null;
  isPremium?: boolean;
  premiumSubscription?: PremiumSubscription | null;
  langCode?: string;
  isAutoLanguage?: boolean;
  onClose: () => void;
  onSaveName: (newName: string) => void;
  onGoogleSynced: (profile: UserProfile) => void;
  onSelectLanguage?: (code: string) => void;
  onResetAutoLanguage?: () => void;
  onOpenPremium?: () => void;
}

export const ProfileEditModal: React.FC<ProfileEditModalProps> = ({
  isOpen,
  userProfile,
  isPremium = false,
  premiumSubscription = null,
  langCode = 'en',
  isAutoLanguage = true,
  onClose,
  onSaveName,
  onGoogleSynced,
  onSelectLanguage,
  onResetAutoLanguage,
  onOpenPremium
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(userProfile?.userName || 'Cricket Fan');
  const [draftLangCode, setDraftLangCode] = useState(langCode);
  const [langSearch, setLangSearch] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (isOpen) {
      setDraftName(userProfile?.userName || 'Cricket Fan');
      setDraftLangCode(langCode);
      setLangSearch('');
      setIsEditing(false);
      setErrorMsg(null);
      setNowMs(Date.now());
    }
  }, [isOpen, userProfile, langCode]);

  useEffect(() => {
    if (!isOpen || !isPremium || !premiumSubscription) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, [isOpen, isPremium, premiumSubscription]);

  const filteredLanguages = useMemo(() => {
    const q = langSearch.trim().toLowerCase();
    if (!q) return WORLD_LANGUAGES;
    return WORLD_LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [langSearch]);

  if (!isOpen) return null;

  const displayName = userProfile?.userName || 'Cricket Fan';
  const initial = getInitialLetter(displayName);
  const diaryText = formatCricketDiaryTitle(displayName, userProfile?.watchedMatches ?? 42);
  const selectedLangMeta =
    WORLD_LANGUAGES.find((l) => l.code === draftLangCode) ||
    WORLD_LANGUAGES.find((l) => l.code === 'en')!;

  const handleSaveNameOnly = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draftName.trim();
    if (!clean) {
      setErrorMsg(
        pickLang(langCode, {
          en: 'Name cannot be empty.',
          hi: 'नाम खाली नहीं हो सकता।',
          bn: 'নাম খালি রাখা যাবে না।',
          ur: 'نام خالی نہیں ہو سکتا۔',
          ar: 'لا يمكن أن يكون الاسم فارغاً.',
          fa: 'نام نمی‌تواند خالی باشد.'
        })
      );
      return;
    }
    onSaveName(clean);
    setIsEditing(false);
  };

  const handleSaveAll = () => {
    const clean = draftName.trim();
    if (isEditing) {
      if (!clean) {
        setErrorMsg(
          pickLang(langCode, {
            en: 'Name cannot be empty.',
            hi: 'नाम खाली नहीं हो सकता।',
            bn: 'নাম খালি রাখা যাবে না।',
            ur: 'نام خالی نہیں ہو سکتا۔',
            ar: 'لا يمكن أن يكون الاسم فارغاً.',
            fa: 'نام نمی‌تواند خالی باشد.'
          })
        );
        return;
      }
      if (clean !== displayName) {
        onSaveName(clean);
      }
      setIsEditing(false);
    }

    if (onSelectLanguage) {
      onSelectLanguage(draftLangCode);
    }
    onClose();
  };

  const handleGoogleSync = async () => {
    setErrorMsg(null);
    setIsGoogleLoading(true);
    try {
      const updated = await signInWithGoogleProfile();
      onGoogleSynced(updated);
      setIsEditing(false);
    } catch {
      setErrorMsg(
        pickLang(langCode, {
          en: 'Unable to connect Google right now.',
          hi: 'अभी Google से कनेक्ट नहीं हो पा रहा है।',
          bn: 'এই মুহূর্তে Google সংযুক্ত করা যাচ্ছে না।',
          ur: 'ابھی Google سے کنیکٹ نہیں ہو پا رہا ہے۔',
          ar: 'تعذر الاتصال بحساب Google حالياً.',
          fa: 'اتصال به Google در حال حاضر امکان‌پذیر نیست.'
        })
      );
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1400] bg-black/55 backdrop-blur-xs flex items-center justify-center px-3.5 py-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl border border-[#e5e7eb] dark:border-slate-700 shadow-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[15.5px] font-extrabold text-[#111827] dark:text-white">
            {pickLang(langCode, {
              en: 'Your Profile & Language',
              hi: 'आपकी प्रोफ़ाइल और भाषा',
              bn: 'আপনার প্রোফাইল ও ভাষা',
              ur: 'آپ کی پروفائل اور زبان',
              ar: 'ملفك الشخصي واللغة',
              fa: 'پروفایل و زبان شما',
              es: 'Tu perfil e idioma',
              fr: 'Votre profil et langue',
              de: 'Profil & Sprache',
              pt: 'Seu perfil e idioma',
              id: 'Profil & Bahasa Anda',
              tr: 'Profiliniz ve Diliniz'
            })}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="w-8 h-8 rounded-full bg-[#f3f4f6] dark:bg-slate-800 text-[#111827] dark:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Name & Avatar */}
        <div className="flex items-center gap-3.5">
          {userProfile?.photoURL ? (
            <img
              src={userProfile.photoURL}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border-2 border-[#009270] shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-[#009270] text-white text-lg font-extrabold flex items-center justify-center shrink-0">
              {initial}
            </div>
          )}

          <div className="min-w-0 flex-1">
            {isEditing ? (
              <form onSubmit={handleSaveNameOnly} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  autoFocus
                  maxLength={40}
                  className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border border-[#d1d5db] dark:border-slate-600 bg-white dark:bg-slate-800 text-[13.5px] font-semibold text-[#111827] dark:text-white focus:outline-none focus:border-[#009270]"
                />
                <button
                  type="submit"
                  aria-label="Save name"
                  className="w-9 h-9 rounded-lg bg-[#009270] text-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="group text-left flex items-center gap-1.5 cursor-pointer"
              >
                <span className="text-[16px] font-bold text-[#111827] dark:text-white truncate">
                  {displayName}
                </span>
                <Edit3 className="w-3.5 h-3.5 text-[#6b7280] group-hover:text-[#009270] shrink-0" />
              </button>
            )}
            <p className="text-[11.5px] text-[#6b7280] dark:text-slate-400 mt-0.5">
              {pickLang(langCode, {
                en: 'Tap name to edit anytime',
                hi: 'नाम बदलने के लिए कभी भी टैप करें',
                bn: 'যেকোনো সময় নাম বদলাতে ট্যাপ করুন',
                ur: 'نام بدلنے کے لیے کسی بھی وقت ٹیپ کریں',
                ar: 'اضغط على الاسم لتعديله في أي وقت',
                fa: 'برای تغییر نام در هر زمان ضربه بزنید'
              })}
            </p>
          </div>
        </div>

        {errorMsg && <p className="text-[12px] text-[#EF4444] font-medium">{errorMsg}</p>}

        {/* Cricket Diary Card */}
        <div className="bg-[#F5F5F5] dark:bg-slate-800 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 border border-[#e5e7eb] dark:border-slate-700">
          <BookOpen className="w-4 h-4 text-[#009270] shrink-0" />
          <span className="text-[12.5px] font-semibold text-[#111827] dark:text-slate-100">
            {diaryText}
          </span>
        </div>

        {/* PRO Membership Validity & Purchase Card */}
        {isPremium && premiumSubscription ? (
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-700/60 bg-gradient-to-br from-emerald-50 to-amber-50/40 dark:from-emerald-950/50 dark:to-amber-950/20 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Crown className="w-4 h-4 text-[#f59e0b] shrink-0" />
                <span className="text-[12.5px] font-extrabold text-[#111827] dark:text-white truncate">
                  {premiumSubscription.planName}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#009270] text-white text-[10.5px] font-bold shrink-0">
                <Clock className="w-3 h-3" />
                <span>{formatRemainingValidity(premiumSubscription.expiresAt, langCode, nowMs)}</span>
              </span>
            </div>

            <div className="text-[11px] text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>
                {pickLang(langCode, {
                  en: 'Purchased:',
                  hi: 'खरीदा गया:',
                  bn: 'কেনা হয়েছে:',
                  ur: 'خریداری:',
                  ar: 'تاريخ الشراء:'
                })}{' '}
                <strong className="text-slate-800 dark:text-slate-100">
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
                <strong className="text-slate-800 dark:text-slate-100">
                  {formatSubscriptionDate(premiumSubscription.expiresAt, langCode)}
                </strong>
              </span>
            </div>

            {onOpenPremium && (
              <button
                type="button"
                onClick={onOpenPremium}
                className="w-full py-2 rounded-lg bg-white dark:bg-slate-900 border border-[#009270]/40 text-[#009270] dark:text-[#5BE800] text-[12px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors"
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
          <div className="rounded-xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/20 p-3 flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#111827] dark:text-white">
                <Crown className="w-4 h-4 text-[#f59e0b] shrink-0" />
                <span className="truncate">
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
                className="px-3 py-2 rounded-lg bg-[#009270] hover:bg-[#007a5e] text-white text-[11.5px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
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

        {/* GLOBAL LANGUAGE PICKER & SAVE SECTION */}
        <div className="rounded-xl border border-[#e5e7eb] dark:border-slate-700 bg-[#f9fafb] dark:bg-slate-800/60 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Globe className="w-4 h-4 text-[#009270] shrink-0" />
              <span className="text-[13px] font-extrabold text-[#111827] dark:text-white truncate">
                {pickLang(langCode, {
                  en: 'App Language (All Countries)',
                  hi: 'ऐप की भाषा (सभी देश)',
                  bn: 'অ্যাপের ভাষা (সকল দেশ)',
                  ur: 'ایپ کی زبان (تمام ممالک)',
                  ar: 'لغة التطبيق (جميع الدول)',
                  fa: 'زبان برنامه (همه کشورها)'
                })}
              </span>
            </div>

            {onResetAutoLanguage && (
              <button
                type="button"
                onClick={() => {
                  onResetAutoLanguage();
                  onClose();
                }}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10.5px] font-bold border cursor-pointer shrink-0 transition-colors ${
                  isAutoLanguage
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-[#009270] dark:text-[#5BE800] border-[#009270]/40'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>
                  {pickLang(langCode, {
                    en: 'Auto by Country',
                    hi: 'देश के अनुसार ऑटो',
                    bn: 'দেশ অনুযায়ী অটো',
                    ur: 'ملک کے مطابق آٹو',
                    ar: 'تلقائي حسب الدولة',
                    fa: 'خودکار بر اساس کشور'
                  })}
                </span>
              </button>
            )}
          </div>

          {/* Currently Selected Language Preview */}
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-[#009270]/30 text-[12px]">
            <span className="font-bold text-[#111827] dark:text-white">
              {selectedLangMeta.flag} {selectedLangMeta.nativeName} ({selectedLangMeta.name})
            </span>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-[#009270] dark:text-[#5BE800]">
              {draftLangCode !== langCode
                ? pickLang(langCode, {
                    en: 'Pending Save',
                    hi: 'सेव बाकी',
                    bn: 'সেভ করুন',
                    ur: 'محفوظ کریں',
                    ar: 'بانتظار الحفظ'
                  })
                : isAutoLanguage
                  ? pickLang(langCode, {
                      en: 'Auto',
                      hi: 'ऑटो',
                      bn: 'অটো',
                      ur: 'آٹو',
                      ar: 'تلقائي'
                    })
                  : pickLang(langCode, {
                      en: 'Saved',
                      hi: 'सेव है',
                      bn: 'সেভ করা',
                      ur: 'محفوظ',
                      ar: 'محفوظ'
                    })}
            </span>
          </div>

          {/* Search input for 32 world languages */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={langSearch}
              onChange={(e) => setLangSearch(e.target.value)}
              placeholder={pickLang(langCode, {
                en: 'Search any language or country...',
                hi: 'कोई भी भाषा या देश खोजें...',
                bn: 'যেকোনো ভাষা বা দেশ খুঁজুন...',
                ur: 'کوئی بھی زبان یا ملک تلاش کریں...',
                ar: 'ابحث عن أي لغة أو دولة...',
                fa: 'جستجوی هر زبان یا کشور...'
              })}
              className="w-full h-9 pl-8 pr-3 rounded-lg bg-white dark:bg-slate-900 border border-[#d1d5db] dark:border-slate-700 text-[12px] text-[#111827] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#009270]"
            />
          </div>

          {/* Scrollable 2-Column Language List */}
          <div className="max-h-44 overflow-y-auto grid grid-cols-2 gap-1.5 pr-0.5">
            {filteredLanguages.map((item) => {
              const isSelected = draftLangCode === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setDraftLangCode(item.code)}
                  className={`px-2.5 py-2 rounded-lg border text-left flex items-center justify-between gap-1.5 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#009270] text-white border-[#009270]'
                      : 'bg-white dark:bg-slate-900 text-[#111827] dark:text-slate-100 border-[#e5e7eb] dark:border-slate-700 hover:border-[#009270]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold truncate">
                      {item.flag} {item.nativeName}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        isSelected ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.name}
                    </div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Primary Save Language Button */}
          <button
            type="button"
            onClick={handleSaveAll}
            className="w-full py-2.5 rounded-xl bg-[#009270] hover:bg-[#007a5e] text-white text-[13px] font-extrabold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>
              {pickLang(langCode, {
                en: `Save Language (${selectedLangMeta.nativeName})`,
                hi: `भाषा सेव करें (${selectedLangMeta.nativeName})`,
                bn: `ভাষা সেভ করুন (${selectedLangMeta.nativeName})`,
                ur: `زبان محفوظ کریں (${selectedLangMeta.nativeName})`,
                ar: `حفظ اللغة (${selectedLangMeta.nativeName})`,
                fa: `ذخیره زبان (${selectedLangMeta.nativeName})`
              })}
            </span>
          </button>
        </div>

        {userProfile?.authMethod !== 'google' && (
          <button
            type="button"
            onClick={handleGoogleSync}
            disabled={isGoogleLoading}
            className="w-full py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#f9fafb] dark:hover:bg-slate-700 border border-[#d1d5db] dark:border-slate-600 text-[12.5px] font-semibold text-[#111827] dark:text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            {isGoogleLoading && <Loader2 className="w-4 h-4 animate-spin text-[#009270]" />}
            <span>
              {isGoogleLoading
                ? pickLang(langCode, {
                    en: 'Connecting...',
                    hi: 'कनेक्ट हो रहा है...',
                    bn: 'সংযুক্ত হচ্ছে...',
                    ur: 'کنیکٹ ہو رہا ہے...',
                    ar: 'جارٍ الاتصال...'
                  })
                : pickLang(langCode, {
                    en: 'Link Google Profile',
                    hi: 'Google प्रोफ़ाइल लिंक करें',
                    bn: 'Google প্রোফাইল লিংক করুন',
                    ur: 'Google پروفائل لنک کریں',
                    ar: 'ربط حساب Google'
                  })}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
