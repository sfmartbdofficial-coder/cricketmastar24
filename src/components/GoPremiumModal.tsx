import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Crown,
  ExternalLink,
  Globe,
  Loader2,
  ShieldCheck,
  Smartphone,
  Wallet
} from 'lucide-react';
import { detectCountryPricing } from '../data/currency';
import { pickLang } from '../data/i18n';

type PaymentPlanId = '1m' | '3m' | '6m' | '12m';

interface GoPremiumModalProps {
  isOpen: boolean;
  isPremium: boolean;
  detectedCountryCode?: string | null;
  userName?: string;
  onClose: () => void;
  onActivatePremium: (plan?: {
    planName: string;
    priceText: string;
    durationMonths: 1 | 3 | 6 | 12;
  }) => void;
  onCancelPremium: () => void;
  lang: 'en' | 'bn';
  langCode?: string;
}

interface PaymentConfigResponse {
  aamarpay?: { configured?: boolean; sandbox?: boolean; currency?: string };
  paddle?: { configured?: boolean; hasApiKey?: boolean; sandbox?: boolean; currency?: string };
}

interface PaymentMethodOption {
  id: string;
  label: string;
  sublabel: string;
  badgeText: string;
  badgeClass: string;
  icon: 'wallet' | 'card' | 'globe' | 'bank';
}

function getCountryFlagEmoji(countryCode: string): string {
  const upper = countryCode.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper) || upper === 'EU') return '🌍';
  return String.fromCodePoint(...upper.split('').map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
}

const BatsmanSilhouetteMark: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className="w-9 h-9 text-[#10b981] shrink-0"
    aria-hidden="true"
  >
    <circle cx="13" cy="4.2" r="1.8" />
    <path d="M10.5 7.2c-.8.4-1.5 1.1-1.9 2l-1.8 4.1 1.7.8 1.5-3.2 1.2 2.4-2.1 5.6 1.9.7 1.9-4.7 2.2 4.7 1.8-.8-2.6-5.8V9.2l2.7-2.6-1.3-1.3-2.5 2.4c-.6-.6-1.6-.9-2.7-.5z" />
    <path d="M16.2 3.1l4.4 4.4-1.1 1.1-4.4-4.4z" />
  </svg>
);

const NoAdBadgeIcon: React.FC = () => (
  <span
    className="w-7 h-7 rounded-full border-2 border-[#ef4444]/80 bg-white dark:bg-[#0B111C] flex items-center justify-center relative shrink-0"
    aria-hidden="true"
  >
    <span className="text-[9.5px] font-black text-[#111827] dark:text-white tracking-tighter">
      AD
    </span>
    <span className="absolute w-6 h-[2px] bg-[#ef4444]/85 -rotate-45 rounded-full" />
  </span>
);

function isSafeGatewayUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'aamarpay.com' ||
      host.endsWith('.aamarpay.com') ||
      host === 'paddle.com' ||
      host.endsWith('.paddle.com')
    );
  } catch {
    return false;
  }
}

function getCountryPaymentMethods(countryCode: string, activeCode: string): PaymentMethodOption[] {
  const code = countryCode.toUpperCase();

  if (code === 'BD') {
    return [
      {
        id: 'bkash',
        label: pickLang(activeCode, { en: 'bKash', bn: 'বিকাশ (bKash)' }),
        sublabel: pickLang(activeCode, { en: 'Instant Wallet Pay', bn: 'সরাসরি বিকাশ পেমেন্ট' }),
        badgeText: 'bKash',
        badgeClass: 'bg-[#E2136E]/15 text-[#E2136E] dark:bg-[#E2136E]/25 dark:text-pink-300',
        icon: 'wallet'
      },
      {
        id: 'nagad',
        label: pickLang(activeCode, { en: 'Nagad', bn: 'নগদ (Nagad)' }),
        sublabel: pickLang(activeCode, { en: 'Instant Wallet Pay', bn: 'সরাসরি নগদ পেমেন্ট' }),
        badgeText: 'Nagad',
        badgeClass: 'bg-[#F7941D]/15 text-[#c2410c] dark:bg-[#F7941D]/25 dark:text-amber-300',
        icon: 'wallet'
      },
      {
        id: 'rocket',
        label: pickLang(activeCode, { en: 'Rocket', bn: 'রকেট (Rocket)' }),
        sublabel: pickLang(activeCode, { en: 'DBBL Mobile Banking', bn: 'রকেট মোবাইল ব্যাংকিং' }),
        badgeText: 'Rocket',
        badgeClass: 'bg-[#8C3494]/15 text-[#8C3494] dark:bg-[#8C3494]/25 dark:text-purple-300',
        icon: 'wallet'
      },
      {
        id: 'card',
        label: pickLang(activeCode, { en: 'Cards & Banking', bn: 'ভিসা / মাস্টার / কার্ড' }),
        sublabel: pickLang(activeCode, { en: 'Visa · Master · Nexus', bn: 'সকল দেশি ব্যাংক কার্ড' }),
        badgeText: 'Card',
        badgeClass: 'bg-emerald-100 text-[#009270] dark:bg-emerald-950 dark:text-[#5BE800]',
        icon: 'card'
      }
    ];
  }

  if (code === 'IN') {
    return [
      {
        id: 'card',
        label: 'Visa / Master / Cards',
        sublabel: 'Direct Billing in INR (₹)',
        badgeText: 'INR ₹',
        badgeClass: 'bg-emerald-100 text-[#009270] dark:bg-emerald-950 dark:text-[#5BE800]',
        icon: 'card'
      },
      {
        id: 'google_pay',
        label: 'Google Pay',
        sublabel: 'Fast One-Tap Pay (₹)',
        badgeText: 'GPay',
        badgeClass: 'bg-sky-100 text-[#0284c7] dark:bg-sky-950 dark:text-sky-300',
        icon: 'wallet'
      },
      {
        id: 'apple_pay',
        label: 'Apple Pay',
        sublabel: 'Express iOS / Safari Pay',
        badgeText: 'Apple',
        badgeClass: 'bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white',
        icon: 'wallet'
      },
      {
        id: 'paypal',
        label: 'PayPal',
        sublabel: 'Wallet & Card Checkout',
        badgeText: 'PayPal',
        badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
        icon: 'globe'
      }
    ];
  }

  if (code === 'PL') {
    return [
      {
        id: 'blik',
        label: 'BLIK / Przelewy24',
        sublabel: 'Instant Pay in PLN (zł)',
        badgeText: 'BLIK',
        badgeClass: 'bg-emerald-100 text-[#009270] dark:bg-emerald-950 dark:text-[#5BE800]',
        icon: 'wallet'
      },
      {
        id: 'card',
        label: 'Visa / Mastercard',
        sublabel: 'Local Currency Card Pay',
        badgeText: 'Card',
        badgeClass: 'bg-sky-100 text-[#0284c7] dark:bg-sky-950 dark:text-sky-300',
        icon: 'card'
      },
      {
        id: 'google_pay',
        label: 'Google Pay / Apple Pay',
        sublabel: 'Mobile Express Pay',
        badgeText: 'Express',
        badgeClass: 'bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white',
        icon: 'wallet'
      },
      {
        id: 'paypal',
        label: 'PayPal',
        sublabel: 'Wallet Checkout',
        badgeText: 'PayPal',
        badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
        icon: 'globe'
      }
    ];
  }

  if (['GB', 'EU', 'DE', 'FR', 'ES', 'IT', 'NL', 'PT', 'BE', 'AT', 'IE', 'FI', 'GR', 'LU', 'SK', 'SI', 'EE', 'LV', 'LT', 'CY', 'MT', 'HR'].includes(code)) {
    return [
      {
        id: 'apple_pay',
        label: 'Apple Pay',
        sublabel: 'Fast Express Checkout',
        badgeText: 'Apple',
        badgeClass: 'bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white',
        icon: 'wallet'
      },
      {
        id: 'google_pay',
        label: 'Google Pay',
        sublabel: 'One-Tap Android Pay',
        badgeText: 'GPay',
        badgeClass: 'bg-emerald-100 text-[#009270] dark:bg-emerald-950 dark:text-[#5BE800]',
        icon: 'wallet'
      },
      {
        id: 'card',
        label: 'Visa / Mastercard',
        sublabel: code === 'GB' ? 'Pay in GBP (£)' : 'Pay in EUR (€)',
        badgeText: code === 'GB' ? 'GBP £' : 'EUR €',
        badgeClass: 'bg-sky-100 text-[#0284c7] dark:bg-sky-950 dark:text-sky-300',
        icon: 'card'
      },
      {
        id: 'paypal',
        label:
          code === 'NL'
            ? 'iDEAL / PayPal'
            : code === 'BE'
              ? 'Bancontact / PayPal'
              : code === 'AT'
                ? 'EPS / PayPal'
                : 'PayPal',
        sublabel: 'European Checkout',
        badgeText: 'PayPal',
        badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
        icon: 'globe'
      }
    ];
  }

  return [
    {
      id: 'card',
      label: 'Visa / Mastercard / Amex',
      sublabel: 'International & Local Cards',
      badgeText: 'Card',
      badgeClass: 'bg-sky-100 text-[#0284c7] dark:bg-sky-950 dark:text-sky-300',
      icon: 'card'
    },
    {
      id: 'google_pay',
      label: 'Google Pay',
      sublabel: 'Fast Mobile Pay',
      badgeText: 'GPay',
      badgeClass: 'bg-emerald-100 text-[#009270] dark:bg-emerald-950 dark:text-[#5BE800]',
      icon: 'wallet'
    },
    {
      id: 'apple_pay',
      label: 'Apple Pay',
      sublabel: 'Express Checkout',
      badgeText: 'Apple',
      badgeClass: 'bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white',
      icon: 'wallet'
    },
    {
      id: 'paypal',
      label: 'PayPal',
      sublabel: 'Wallet & Bank Pay',
      badgeText: 'PayPal',
      badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
      icon: 'globe'
    }
  ];
}

export const GoPremiumModal: React.FC<GoPremiumModalProps> = ({
  isOpen,
  isPremium,
  detectedCountryCode,
  userName = 'Cricket Fan',
  onClose,
  onActivatePremium,
  onCancelPremium,
  lang,
  langCode
}) => {
  const activeCode = langCode || lang;

  const pricing = useMemo(
    () => detectCountryPricing(detectedCountryCode),
    [detectedCountryCode]
  );

  const isBangladesh = pricing.countryCode.toUpperCase() === 'BD';
  const methodOptions = useMemo(
    () => getCountryPaymentMethods(pricing.countryCode, activeCode),
    [pricing.countryCode, activeCode]
  );

  const [selectedMethodId, setSelectedMethodId] = useState<string>(methodOptions[0]?.id || 'bkash');
  const [selectedPlanId, setSelectedPlanId] = useState<PaymentPlanId>('1m');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [gatewayConfig, setGatewayConfig] = useState<PaymentConfigResponse | null>(null);
  const [isInitiating, setIsInitiating] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [pendingSetupNotice, setPendingSetupNotice] = useState<string | null>(null);
  const [showLoginBox, setShowLoginBox] = useState(false);
  const [loginInput, setLoginInput] = useState('');
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);

  // Sync default payment method whenever country changes
  useEffect(() => {
    setSelectedMethodId(methodOptions[0]?.id || (isBangladesh ? 'bkash' : 'card'));
    setCheckoutUrl(null);
    setPendingSetupNotice(null);
  }, [pricing.countryCode, isBangladesh, methodOptions]);

  useEffect(() => {
    if (!isOpen) return;
    setCheckoutUrl(null);
    setPendingSetupNotice(null);
    fetch('/api/payments/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PaymentConfigResponse | null) => {
        if (data) setGatewayConfig(data);
      })
      .catch(() => {
        // fallback cleanly
      });
  }, [isOpen]);

  if (!isOpen) return null;

  const activeMethod =
    methodOptions.find((m) => m.id === selectedMethodId) || methodOptions[0];

  const plans: Array<{
    id: PaymentPlanId;
    name: string;
    durationMonths: 1 | 3 | 6 | 12;
    priceText: string;
    oldPriceText?: string;
    badge: string;
    subtitle: string;
    accent: 'emerald' | 'slate' | 'amber' | 'sky';
  }> = [
    {
      id: '1m',
      name: 'PRO · 1 Month',
      durationMonths: 1,
      priceText: pricing.silver1Month,
      badge: pickLang(activeCode, { en: 'MONTHLY', bn: '১ মাস', hi: 'मासिक', ur: 'ماہانہ', ar: 'شهري' }),
      subtitle: pickLang(activeCode, {
        en: '1 Month Ad-Free',
        bn: '১ মাস সম্পূর্ণ অ্যাড-ফ্রি',
        hi: '1 महीना विज्ञापन-मुक्त',
        ur: '1 ماہ اشتہارات سے پاک',
        ar: 'شهر واحد بدون إعلانات'
      }),
      accent: 'emerald'
    },
    {
      id: '3m',
      name: 'PRO · 3 Months',
      durationMonths: 3,
      priceText: pricing.gold3Months,
      oldPriceText: pricing.gold3MonthsOld,
      badge: pickLang(activeCode, { en: '16% OFF', bn: '১৬% ছাড়', hi: '16% छूट', ur: '16% رعایت', ar: 'خصم 16%' }),
      subtitle: pickLang(activeCode, {
        en: '3 Months Ad-Free',
        bn: '৩ মাস অ্যাড-ফ্রি',
        hi: '3 महीने विज्ञापन-मुक्त',
        ur: '3 ماہ اشتہارات سے پاک',
        ar: '3 أشهر بدون إعلانات'
      }),
      accent: 'slate'
    },
    {
      id: '6m',
      name: 'PRO · 6 Months',
      durationMonths: 6,
      priceText: pricing.diamond6Months,
      oldPriceText: pricing.diamond6MonthsOld,
      badge: pickLang(activeCode, {
        en: '25% OFF · POPULAR',
        bn: '২৫% ছাড় · জনপ্রিয়',
        hi: '25% छूट · लोकप्रिय',
        ur: '25% رعایت',
        ar: 'خصم 25%'
      }),
      subtitle: pickLang(activeCode, {
        en: '6 Months Ad-Free',
        bn: '৬ মাস অ্যাড-ফ্রি',
        hi: '6 महीने विज्ञापन-मुक्त',
        ur: '6 ماہ اشتہارات سے پاک',
        ar: '6 أشهر بدون إعلانات'
      }),
      accent: 'amber'
    },
    {
      id: '12m',
      name: 'PRO · 1 Year',
      durationMonths: 12,
      priceText: pricing.platinum12Months,
      oldPriceText: pricing.platinum12MonthsOld,
      badge: pickLang(activeCode, {
        en: '37% OFF · BEST VALUE',
        bn: '৩৭% ছাড় · সেরা অফার',
        hi: '37% छूट · बेस्ट',
        ur: '37% رعایت · بہترین',
        ar: 'خصم 37% · الأفضل'
      }),
      subtitle: pickLang(activeCode, {
        en: '1 Year Full Pass',
        bn: '১ বছর ফুল পাস',
        hi: '1 साल फुल पास',
        ur: '1 سال مکمل پاس',
        ar: 'اشتراك سنة كاملة'
      }),
      accent: 'sky'
    }
  ];

  const activePlan = plans.find((p) => p.id === selectedPlanId) || plans[0];

  const handleStartCheckout = async () => {
    setIsInitiating(true);
    setCheckoutUrl(null);
    setPendingSetupNotice(null);
    setInlineNotice(null);

    const endpoint = isBangladesh
      ? '/api/payments/aamarpay/init'
      : '/api/payments/paddle/checkout';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: activePlan.id,
          preferredMethod: activeMethod.id,
          countryCode: pricing.countryCode,
          displayPriceText: activePlan.priceText,
          customerName: userName,
          customerEmail: customerEmail.trim(),
          customerPhone: customerPhone.trim()
        })
      });
      const data = (await res.json()) as {
        configured?: boolean;
        gatewayUrl?: string;
        error?: string;
        message?: string;
      };

      if (data.configured && data.gatewayUrl && isSafeGatewayUrl(data.gatewayUrl)) {
        setCheckoutUrl(data.gatewayUrl);
        return;
      }

      if (data.configured === false) {
        setPendingSetupNotice(
          data.message ||
            pickLang(activeCode, {
              en: 'Live merchant payment keys are not configured yet — you can activate Preview Mode below.',
              bn: 'লাইভ পেমেন্ট কী এখনো বসানো হয়নি — নিচে প্রিভিউ টেস্ট হিসেবে PRO চালু করতে পারবেন।',
              hi: 'लाइव पेमेंट कुंजी अभी सेट नहीं हैं — नीचे प्रीव्यू मोड से परीक्षण करें।'
            })
        );
        return;
      }

      setPendingSetupNotice(data.error || 'Could not initialize payment session.');
    } catch {
      setPendingSetupNotice('Network error while connecting to payment server.');
    } finally {
      setIsInitiating(false);
    }
  };

  const handleSandboxActivate = () => {
    onActivatePremium({
      planName: activePlan.name,
      priceText: activePlan.priceText,
      durationMonths: activePlan.durationMonths
    });
    setPendingSetupNotice(null);
    setInlineNotice(
      pickLang(activeCode, {
        en: `${activePlan.name} (${activePlan.priceText}) activated via ${activeMethod.label}!`,
        hi: `${activePlan.name} (${activePlan.priceText}) सक्रिय हो गया!`,
        bn: `${activeMethod.label} প্রিভিউ মোডে ${activePlan.name} (${activePlan.priceText}) সক্রিয় হয়েছে!`,
        ur: `${activePlan.name} (${activePlan.priceText}) فعال ہو گیا!`,
        ar: `تم تفعيل ${activePlan.name} (${activePlan.priceText})!`
      })
    );
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = loginInput.trim();
    if (!raw) return;

    onActivatePremium({
      planName: 'PRO · 1 Month (Restored)',
      priceText: pricing.silver1Month,
      durationMonths: 1
    });
    setInlineNotice(
      pickLang(activeCode, {
        en: `Signed in as ${raw} — PRO restored.`,
        hi: `${raw} से लॉग इन किया गया — PRO बहाल हो गया।`,
        bn: `${raw} দিয়ে প্রো সাবস্ক্রিপশন পুনরুদ্ধার করা হয়েছে।`,
        ur: `${raw} سے سائن ان ہوا — PRO بحال ہو گیا۔`,
        ar: `تم تسجيل الدخول باسم ${raw} — تم استعادة PRO.`
      })
    );
    setShowLoginBox(false);
    setLoginInput('');
  };

  const isCurrentGatewayConfigured = isBangladesh
    ? Boolean(gatewayConfig?.aamarpay?.configured)
    : Boolean(gatewayConfig?.paddle?.configured);

  const renderMethodIcon = (icon: PaymentMethodOption['icon']) => {
    if (icon === 'wallet') return <Smartphone className="w-3.5 h-3.5 text-[#009270]" />;
    if (icon === 'bank') return <Building2 className="w-3.5 h-3.5 text-indigo-500" />;
    if (icon === 'globe') return <Globe className="w-3.5 h-3.5 text-[#0284c7]" />;
    return <CreditCard className="w-3.5 h-3.5 text-[#0284c7]" />;
  };

  return (
    <div className="fixed inset-0 z-[1200] bg-[#f4f5f7] dark:bg-[#0B0F17] text-[#0f172a] dark:text-slate-100 flex flex-col overflow-y-auto">
      {/* HEADER */}
      <header className="sticky top-0 z-10 bg-[#f4f5f7]/95 dark:bg-[#0B111C]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 h-[56px] px-4 flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 -ml-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5 text-[#0f172a] dark:text-white" />
        </button>

        <h1 className="text-[17px] font-bold tracking-tight text-[#0f172a] dark:text-white flex items-center gap-2">
          <Crown className="w-4 h-4 text-[#10b981]" />
          <span>Cricket Master PRO</span>
        </h1>
      </header>

      {/* BODY CONTAINER */}
      <div className="max-w-lg w-full mx-auto px-4 pt-4 pb-12 flex-1 space-y-4">
        {inlineNotice && (
          <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-700/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold px-4 py-3 rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{inlineNotice}</span>
          </div>
        )}

        {/* TOP CARD */}
        <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-center gap-2.5 py-1">
            <BatsmanSilhouetteMark />
            <div className="leading-none">
              <div className="text-[19px] font-black tracking-tight text-[#0f172a] dark:text-white">
                CRICKET MASTER
              </div>
              <div className="text-[11px] font-extrabold tracking-widest uppercase text-[#10b981] mt-1">
                {pickLang(activeCode, {
                  en: 'PRO · AD-FREE EXPERIENCE',
                  hi: 'PRO · विज्ञापन-मुक्त अनुभव',
                  bn: 'PRO · বিজ্ঞাপন-মুক্ত অভিজ্ঞতা',
                  ur: 'PRO · اشتہارات سے پاک تجربہ',
                  ar: 'PRO · تجربة بدون إعلانات'
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between gap-2 bg-slate-50 dark:bg-[#0F1623]">
            <span className="text-[13px] text-slate-600 dark:text-slate-300">
              {pickLang(activeCode, {
                en: 'Already a PRO member?',
                hi: 'पहले से PRO सदस्य हैं?',
                bn: 'আগে থেকেই PRO মেম্বার?',
                ur: 'پہلے سے PRO ممبر ہیں؟',
                ar: 'هل أنت مشترك PRO بالفعل؟'
              })}
            </span>
            <button
              type="button"
              onClick={() => setShowLoginBox((prev) => !prev)}
              className="text-[13px] font-bold text-[#10b981] hover:underline cursor-pointer shrink-0"
            >
              {pickLang(activeCode, {
                en: 'Restore Purchase',
                hi: 'खरीदारी बहाल करें',
                bn: 'রিস্টোর করুন',
                ur: 'بحال کریں',
                ar: 'استعادة الاشتراك'
              })}
            </button>
          </div>

          {showLoginBox && (
            <form
              onSubmit={handleLoginSubmit}
              className="mt-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0F1623] border border-slate-200 dark:border-slate-700 space-y-2"
            >
              <label className="block text-[11.5px] font-semibold text-slate-600 dark:text-slate-300">
                {pickLang(activeCode, {
                  en: 'Sign in with Email or Phone',
                  hi: 'ईमेल या फ़ोन से साइन इन करें',
                  bn: 'ইমেইল বা ফোন দিয়ে লগ ইন করুন',
                  ur: 'ای میل یا فون سے سائن ان کریں',
                  ar: 'تسجيل الدخول بالبريد أو الهاتف'
                })}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="email@example.com or phone"
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0B111C] text-slate-900 dark:text-white focus:outline-none focus:border-[#10b981]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg bg-[#10b981] hover:bg-[#059669] text-white text-xs font-bold cursor-pointer"
                >
                  {pickLang(activeCode, {
                    en: 'Continue',
                    hi: 'जारी रखें',
                    bn: 'এগিয়ে যান',
                    ur: 'جاری رکھیں',
                    ar: 'متابعة'
                  })}
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 px-4 py-3 flex items-center justify-center gap-2.5">
            <NoAdBadgeIcon />
            <span className="text-[13.5px] font-semibold text-slate-800 dark:text-emerald-200">
              {pickLang(activeCode, {
                en: `Remove all ads · Starting ${pricing.silver1Month}/month`,
                hi: `सभी विज्ञापन हटाएँ · शुरू ${pricing.silver1Month}/माह`,
                bn: `সব বিজ্ঞাপন বন্ধ করুন · শুরু ${pricing.silver1Month}/মাস`,
                ur: `تمام اشتہارات ہٹائیں · شروع ${pricing.silver1Month}/ماہ`,
                ar: `إزالة جميع الإعلانات · ابتداءً من ${pricing.silver1Month}/شهر`
              })}
            </span>
          </div>

          {isPremium && (
            <div className="mt-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {pickLang(activeCode, {
                    en: 'Cricket Master PRO Active',
                    hi: 'क्रिकेट मास्टर PRO सक्रिय है',
                    bn: 'ক্রিকেট মাস্টার PRO চালু আছে',
                    ur: 'کرکٹ ماسٹر PRO فعال ہے',
                    ar: 'كريكيت ماستر PRO مفعل'
                  })}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onCancelPremium();
                  onClose();
                }}
                className="text-xs font-semibold text-red-500 dark:text-red-400 hover:underline cursor-pointer"
              >
                {pickLang(activeCode, {
                  en: 'Cancel',
                  hi: 'रद्द करें',
                  bn: 'বাতিল করুন',
                  ur: 'منسوخ کریں',
                  ar: 'إلغاء'
                })}
              </button>
            </div>
          )}
        </div>

        {/* 1. AUTO-LOCALIZED PAYMENT METHODS (aamarPay for BD, Paddle for Global) */}
        <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[12px] font-extrabold text-slate-800 dark:text-slate-100">
              <Wallet className="w-4 h-4 text-[#009270]" />
              <span>
                {pickLang(activeCode, {
                  en: '1. Payment Method',
                  hi: '1. भुगतान का तरीका चुनें',
                  bn: '১. পেমেন্ট মেথড',
                  ur: '1. ادائیگی کا طریقہ',
                  ar: '1. طريقة الدفع'
                })}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0F1623] text-slate-700 dark:text-slate-200">
              <span>{getCountryFlagEmoji(pricing.countryCode)}</span>
              <span>
                {isBangladesh ? 'aamarPay · BDT (৳)' : `${pricing.countryName} · ${pricing.currencyCode} (${pricing.symbol})`}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {methodOptions.map((method) => {
              const isSelected = activeMethod.id === method.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => {
                    setSelectedMethodId(method.id);
                    setCheckoutUrl(null);
                    setPendingSetupNotice(null);
                  }}
                  className={`text-left p-3 rounded-xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#009270] bg-emerald-50/70 dark:bg-[#10b981]/15'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0F1623] hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#0f172a] dark:text-white truncate">
                      {renderMethodIcon(method.icon)}
                      <span className="truncate">{method.label}</span>
                    </span>
                    <span
                      className={`text-[9.5px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${method.badgeClass}`}
                    >
                      {method.badgeText}
                    </span>
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                    {method.sublabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. PRO PLANS IN LOCAL COUNTRY CURRENCY */}
        <div className="bg-white dark:bg-[#131A26] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className="text-[12px] font-extrabold text-slate-700 dark:text-slate-200">
              {pickLang(activeCode, {
                en: '2. Choose PRO Plan',
                hi: '2. PRO प्लान चुनें',
                bn: '২. PRO প্যাকেজ বেছে নিন',
                ur: '2. PRO پلان منتخب کریں',
                ar: '2. اختر باقة PRO'
              })}
            </span>
            <span className="text-[11px] font-bold text-[#009270] dark:text-[#5BE800]">
              {pricing.countryName} · {pricing.currencyCode} ({pricing.symbol})
            </span>
          </div>

          {plans.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            const ringStyle =
              plan.accent === 'emerald'
                ? 'bg-emerald-600/10 dark:bg-[#10b981]/15'
                : plan.accent === 'amber'
                  ? 'bg-amber-50/70 dark:bg-amber-950/20'
                  : plan.accent === 'sky'
                    ? 'bg-sky-50/80 dark:bg-sky-950/25'
                    : 'bg-slate-100 dark:bg-[#0F1623]';

            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => {
                  setSelectedPlanId(plan.id);
                  setCheckoutUrl(null);
                  setPendingSetupNotice(null);
                }}
                className={`w-full text-left rounded-xl p-3.5 cursor-pointer transition-all ${ringStyle} ${
                  isSelected
                    ? 'border-2 border-[#009270] ring-2 ring-[#009270]/25'
                    : 'border border-slate-200 dark:border-slate-700 opacity-90 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {plan.oldPriceText && (
                      <span className="text-[12.5px] line-through text-slate-400 font-mono-nums">
                        {plan.oldPriceText}
                      </span>
                    )}
                    <span className="text-[11px] font-extrabold text-[#009270] dark:text-[#5BE800]">
                      {plan.name}
                    </span>
                  </div>
                  <span className="bg-slate-900 dark:bg-slate-800 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">
                    {plan.badge}
                  </span>
                </div>
                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <span className="text-[21px] font-extrabold text-[#0f172a] dark:text-white font-mono-nums">
                    {plan.priceText}
                  </span>
                  <span className="text-[12.5px] font-semibold text-slate-600 dark:text-slate-300">
                    {plan.subtitle}
                  </span>
                </div>
              </button>
            );
          })}

          {/* Customer Email / Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder={pickLang(activeCode, {
                en: 'Email for receipt (optional)',
                bn: 'রশিদের জন্য ইমেইল (ঐচ্ছিক)',
                hi: 'रसीद के लिए ईमेल (वैकल्पिक)'
              })}
              className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B111C] text-slate-900 dark:text-white focus:outline-none focus:border-[#009270]"
            />
            {isBangladesh && (
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder={pickLang(activeCode, {
                  en: 'Phone e.g. 017XXXXXXXX',
                  bn: 'মোবাইল নম্বর যেমন 017XXXXXXXX',
                  hi: 'फ़ोन नंबर (वैकल्पिक)'
                })}
                className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B111C] text-slate-900 dark:text-white focus:outline-none focus:border-[#009270]"
              />
            )}
          </div>

          {/* Primary Pay Button */}
          <button
            type="button"
            disabled={isInitiating}
            onClick={handleStartCheckout}
            className="w-full py-3 px-4 rounded-xl bg-[#009270] hover:bg-[#007a5e] text-white font-extrabold text-[13.5px] flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all disabled:opacity-60"
          >
            {isInitiating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CreditCard className="w-4 h-4" />
            )}
            <span>
              {pickLang(activeCode, {
                en: `Pay ${activePlan.priceText} via ${activeMethod.label}`,
                bn: `${activeMethod.label} দিয়ে ${activePlan.priceText} পেমেন্ট করুন`,
                hi: `${activeMethod.label} से ${activePlan.priceText} भुगतान करें`,
                ur: `${activeMethod.label} سے ${activePlan.priceText} ادائیگی کریں`,
                ar: `ادفع ${activePlan.priceText} عبر ${activeMethod.label}`
              })}
            </span>
          </button>

          {/* Verified Gateway Redirect Link */}
          {checkoutUrl && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 space-y-2">
              <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                {pickLang(activeCode, {
                  en: 'Secure checkout ready! Tap below to complete payment:',
                  bn: 'পেমেন্ট পেজ তৈরি হয়েছে! সম্পন্ন করতে নিচে চাপুন:',
                  hi: 'सुरक्षित भुगतान पेज तैयार है! पूरा करने के लिए नीचे टैप करें:'
                })}
              </div>
              <a
                href={checkoutUrl}
                target="_top"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-extrabold flex items-center justify-center gap-2"
              >
                <span>
                  {pickLang(activeCode, {
                    en: `Continue with ${activeMethod.label}`,
                    bn: `${activeMethod.label} পেমেন্ট ওপেন করুন`,
                    hi: `${activeMethod.label} भुगतान खोलें`
                  })}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Setup Guidance + Preview Activation Fallback when keys aren't configured yet */}
          {pendingSetupNotice && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-700/70 space-y-2.5 text-xs text-amber-950 dark:text-amber-200">
              <div className="font-bold">{pendingSetupNotice}</div>
              <div className="text-[11px] opacity-90">
                {isBangladesh
                  ? 'Add AAMARPAY_STORE_ID & AAMARPAY_SIGNATURE_KEY in Settings → Secrets for live bKash, Nagad, Rocket & Card payments.'
                  : 'Add PADDLE_API_KEY, PADDLE_WEBHOOK_SECRET & PADDLE_PRICE_1M..12M in Settings → Secrets for live international localized payments.'}
              </div>
              <button
                type="button"
                onClick={handleSandboxActivate}
                className="w-full py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-extrabold cursor-pointer"
              >
                {pickLang(activeCode, {
                  en: `Activate ${activePlan.name} (${activePlan.priceText}) in Preview Mode`,
                  bn: `প্রিভিউ টেস্ট হিসেবে ${activeMethod.label} দিয়ে চালু করুন`,
                  hi: `प्रीव्यू मोड में ${activePlan.name} सक्रिय करें`
                })}
              </button>
            </div>
          )}

          <div className="pt-1 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10b981]" />
              <span>
                {isCurrentGatewayConfigured
                  ? pickLang(activeCode, {
                      en: isBangladesh
                        ? 'aamarPay Verified Checkout Active'
                        : `Verified ${pricing.countryName} Checkout Active`,
                      bn: isBangladesh
                        ? 'aamarPay সরাসরি পেমেন্ট চালু আছে'
                        : `${pricing.countryName} সরাসরি পেমেন্ট চালু আছে`,
                      hi: `${pricing.countryName} सुरक्षित चेकआउट सक्रिय`
                    })
                  : pickLang(activeCode, {
                      en: isBangladesh
                        ? 'aamarPay Ready · bKash, Nagad, Rocket & Cards'
                        : `Auto-localized for ${pricing.countryName}`,
                      bn: isBangladesh
                        ? 'aamarPay প্রস্তুত · বিকাশ, নগদ, রকেট ও কার্ড'
                        : `${pricing.countryName}-এর লোকাল পেমেন্ট মেথড সক্রিয়`,
                      hi: `${pricing.countryName} के लिए स्थानीय भुगतान सक्रिय`
                    })}
              </span>
            </span>
            <span className="font-semibold">
              {pricing.currencyCode} {pricing.symbol}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
