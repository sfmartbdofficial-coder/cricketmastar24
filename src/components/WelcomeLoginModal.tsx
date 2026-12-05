import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  saveUserProfile,
  signInWithGoogleProfile,
  UserProfile
} from '../services/userProfile';
import { pickLang } from '../data/i18n';

interface WelcomeLoginModalProps {
  langCode?: string;
  onComplete: (profile: UserProfile) => void;
}

const CricketBallWatermark: React.FC = () => (
  <svg
    viewBox="0 0 240 240"
    className="w-[320px] h-[320px] sm:w-[380px] sm:h-[380px] text-[#009270] opacity-[0.06] pointer-events-none select-none"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="120" cy="120" r="102" stroke="currentColor" strokeWidth="8" />
    <path
      d="M66 38C105 84 105 156 66 202"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
      strokeDasharray="10 10"
    />
    <path
      d="M174 38C135 84 135 156 174 202"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
      strokeDasharray="10 10"
    />
    <path
      d="M52 46C91 90 91 150 52 194"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="7 9"
    />
    <path
      d="M188 46C149 90 149 150 188 194"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="7 9"
    />
  </svg>
);

const GoogleLogoIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const WelcomeLoginModal: React.FC<WelcomeLoginModalProps> = ({
  langCode = 'en',
  onComplete
}) => {
  const [nameInput, setNameInput] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setErrorMsg(
        pickLang(langCode, {
          en: 'Please enter your name or tap Skip for now.',
          hi: 'कृपया अपना नाम लिखें या अभी छोड़ें पर टैप करें।',
          bn: 'অনুগ্রহ করে আপনার নাম লিখুন অথবা এখনই বাদ দিন।',
          ur: 'براہ کرم اپنا نام لکھیں یا ابھی چھوڑیں پر ٹیپ کریں۔',
          ar: 'يرجى إدخال اسمك أو الضغط على تخطي الآن.',
          fa: 'لطفاً نام خود را وارد کنید یا رد کردن را بزنید.'
        })
      );
      return;
    }
    const profile = saveUserProfile({
      userName: trimmed,
      authMethod: 'name'
    });
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // ignore
      }
    }
    onComplete(profile);
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setIsGoogleLoading(true);
    try {
      const profile = await signInWithGoogleProfile();
      onComplete(profile);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (/popup-closed-by-user|cancelled/i.test(msg)) {
        setErrorMsg(
          pickLang(langCode, {
            en: 'Google sign-in was cancelled. You can try again or enter your name above.',
            hi: 'Google साइन-इन रद्द कर दिया गया। आप फिर कोशिश कर सकते हैं या ऊपर अपना नाम लिख सकते हैं।',
            bn: 'Google সাইন-ইন বাতিল হয়েছে। আবার চেষ্টা করুন অথবা উপরে আপনার নাম লিখুন।',
            ur: 'Google سائن ان منسوخ کر دیا گیا۔ آپ دوبارہ کوشش کر سکتے ہیں یا اوپر اپنا نام لکھیں۔',
            ar: 'تم إلغاء تسجيل الدخول عبر Google. يمكنك المحاولة مجدداً أو كتابة اسمك أعلاه.'
          })
        );
      } else {
        setErrorMsg(
          pickLang(langCode, {
            en: 'Unable to sign in with Google right now. Please enter your name above or skip.',
            hi: 'अभी Google से साइन-इन नहीं हो पा रहा है। कृपया ऊपर नाम लिखें या स्किप करें।',
            bn: 'এখনই Google দিয়ে সাইন-ইন করা যাচ্ছে না। উপরে আপনার নাম লিখুন বা স্কিপ করুন।',
            ur: 'ابھی Google سے سائن ان نہیں ہو پا رہا۔ براہ کرم اوپر نام لکھیں یا اسکیپ کریں۔',
            ar: 'تعذر تسجيل الدخول عبر Google حالياً. يرجى إدخال اسمك أعلاه أو التخطي.'
          })
        );
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSkip = () => {
    const profile = saveUserProfile({
      userName: 'Cricket Fan',
      authMethod: 'skip'
    });
    onComplete(profile);
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-white dark:bg-[#121417] flex flex-col items-center justify-center px-6 py-8 overflow-y-auto">
      {/* Subtle Cricket Ball Watermark */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <CricketBallWatermark />
      </div>

      {/* Top Right Skip Button */}
      <button
        type="button"
        onClick={handleSkip}
        disabled={isGoogleLoading}
        className="fixed top-4 right-4 z-10 px-3 py-1.5 rounded-lg text-[12.5px] font-semibold text-[#6b7280] dark:text-slate-400 hover:text-[#111827] dark:hover:text-white transition-colors cursor-pointer"
      >
        {pickLang(langCode, {
          en: 'Skip for now',
          hi: 'अभी छोड़ें',
          bn: 'এখন স্কিপ করুন',
          ur: 'ابھی چھوڑیں',
          ar: 'تخطي الآن',
          fa: 'رد کردن'
        })}
      </button>

      {/* Main Centered Onboarding Card */}
      <div className="relative z-10 w-full max-w-sm space-y-5 text-center">
        <div className="space-y-2">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#009270] text-[#ffcc00] font-black text-lg flex items-center justify-center shadow-sm border-2 border-[#ffcc00]">
            CM
          </div>
          <h1 className="text-[22px] font-extrabold text-[#111827] dark:text-white tracking-tight">
            {pickLang(langCode, {
              en: 'Welcome to Cricket Master 🏏',
              hi: 'क्रिकेट मास्टर में आपका स्वागत है 🏏',
              bn: 'ক্রিকেট মাস্টারে স্বাগতম 🏏',
              ur: 'کرکٹ ماسٹر میں خوش آمدید 🏏',
              ar: 'مرحباً بك في كريكيت ماستر 🏏',
              fa: 'به کریکت مستر خوش آمدید 🏏'
            })}
          </h1>
          <p className="text-[14px] text-[#4b5563] dark:text-slate-300 font-medium leading-snug">
            {pickLang(langCode, {
              en: 'What is your name? Voice alerts will call you by name',
              hi: 'आपका नाम क्या है? स्मार्ट वॉइस अलर्ट आपको नाम से बुलाएगा',
              bn: 'আপনার নাম কি? ভয়েস অ্যালার্ট আপনাকে নাম ধরে ডাকবে',
              ur: 'آپ کا نام کیا ہے؟ وائس الرٹ آپ کو نام سے پکارے گا',
              ar: 'ما اسمك؟ ستناديك التنبيهات الصوتية باسمك',
              fa: 'نام شما چیست؟ هشدارهای صوتی شما را با نام صدا می‌زنند'
            })}
          </p>
        </div>

        <form onSubmit={handleNameSubmit} className="space-y-3 text-left">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            autoFocus
            maxLength={40}
            placeholder={pickLang(langCode, {
              en: 'Enter Your Name (e.g. Aziz)...',
              hi: 'अपना नाम लिखें (जैसे: अज़ीज़ / Aziz)...',
              bn: 'আপনার নাম লিখুন (যেমন: আজিজ / Aziz)...',
              ur: 'اپنا نام لکھیں (مثلاً عزیز / Aziz)...',
              ar: 'أدخل اسمك (مثل عزيز / Aziz)...',
              fa: 'نام خود را وارد کنید (مثلاً Aziz)...'
            })}
            aria-label="Enter Your Name"
            className="w-full h-12 px-4 rounded-xl bg-white dark:bg-slate-900 border border-[#d1d5db] dark:border-slate-700 text-[15px] text-[#111827] dark:text-white placeholder:text-[#9ca3af] focus:outline-none focus:border-[#009270] focus:ring-2 focus:ring-[#009270]/15 shadow-2xs"
          />

          {errorMsg && (
            <p className="text-[12px] text-[#EF4444] font-medium px-1">{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={isGoogleLoading}
            className="w-full h-12 rounded-xl bg-[#009270] hover:bg-[#007a5e] disabled:opacity-60 text-white text-[15px] font-bold shadow-xs transition-colors cursor-pointer"
          >
            {pickLang(langCode, {
              en: 'Start',
              hi: 'शुरू करें',
              bn: 'শুরু করুন',
              ur: 'شروع کریں',
              ar: 'ابدأ الآن',
              fa: 'شروع'
            })}
          </button>
        </form>

        {/* Small Divider "Or" */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-[#e5e7eb] dark:bg-slate-800" />
          <span className="text-[12px] font-medium text-[#6b7280] dark:text-slate-400">
            {pickLang(langCode, {
              en: 'Or',
              hi: 'या',
              bn: 'অথবা',
              ur: 'یا',
              ar: 'أو',
              fa: 'یا'
            })}
          </span>
          <div className="flex-1 h-px bg-[#e5e7eb] dark:bg-slate-800" />
        </div>

        {/* Continue with Google Button */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isGoogleLoading}
          className="w-full h-12 rounded-xl bg-white dark:bg-slate-900 hover:bg-[#f9fafb] dark:hover:bg-slate-800 border border-[#d1d5db] dark:border-slate-700 text-[#111827] dark:text-white text-[14.5px] font-semibold flex items-center justify-center gap-2.5 shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
        >
          {isGoogleLoading ? (
            <Loader2 className="w-5 h-5 animate-spin text-[#009270]" />
          ) : (
            <GoogleLogoIcon />
          )}
          <span>
            {isGoogleLoading
              ? pickLang(langCode, {
                  en: 'Signing in...',
                  hi: 'साइन इन हो रहा है...',
                  bn: 'সাইন ইন হচ্ছে...',
                  ur: 'سائن ان ہو رہا ہے...',
                  ar: 'جارٍ تسجيل الدخول...'
                })
              : pickLang(langCode, {
                  en: 'Continue with Google',
                  hi: 'Google से जारी रखें',
                  bn: 'Google দিয়ে চালিয়ে যান',
                  ur: 'Google کے ساتھ جاری رکھیں',
                  ar: 'المتابعة باستخدام Google',
                  fa: 'ادامه با Google'
                })}
          </span>
        </button>
      </div>
    </div>
  );
};
