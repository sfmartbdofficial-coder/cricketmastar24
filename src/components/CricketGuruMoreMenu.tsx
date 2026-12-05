import React from 'react';
import {
  PieChart,
  Trophy,
  RotateCcw,
  Users,
  User,
  Award,
  BarChartHorizontal,
  Newspaper,
  Medal,
  Star,
  MessageSquare,
  Share2,
  Contrast,
  Languages,
  Bell,
  FileText,
  Shield,
  ChevronRight,
  Info
} from 'lucide-react';
import { WORLD_LANGUAGES } from '../data/languages';
import { pickLang } from '../data/i18n';
import {
  formatCricketDiaryTitle,
  getInitialLetter,
  UserProfile
} from '../services/userProfile';
import { PWAInstallButton } from './PWAInstallButton';

export type MoreMenuSubTarget =
  | 'profile'
  | 'series'
  | 'archives'
  | 'teams'
  | 'players'
  | 'rankingsMen'
  | 'rankingsWomen'
  | 'rate'
  | 'support'
  | 'preferences'
  | 'notifications'
  | 'about'
  | 'privacy'
  | 'terms';

interface CricketGuruMoreMenuProps {
  langCode: string;
  isDarkMode: boolean;
  isPremium: boolean;
  userProfile?: UserProfile | null;
  onNavigateMore: (sub: MoreMenuSubTarget, withInterstitial?: boolean) => void;
  onOpenIplArchive: () => void;
  onOpenPremium: () => void;
  onOpenPolls: () => void;
  onOpenNews: () => void;
  onShareApp: () => void;
  onToggleDarkMode: () => void;
}

interface MenuRowItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  rightHint?: string;
  onClick: () => void;
}

const SectionCard: React.FC<{
  title?: string;
  items: MenuRowItem[];
}> = ({ title, items }) => (
  <section>
    {title && (
      <h2 className="text-[15px] font-semibold text-[#111827] dark:text-slate-100 mb-2 px-0.5">
        {title}
      </h2>
    )}
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#eaecf0] dark:border-slate-800 shadow-[0_1px_4px_rgba(15,23,42,0.03)] divide-y divide-[#f1f3f5] dark:divide-slate-800 overflow-hidden">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className="w-full px-4 py-3.5 min-h-[52px] flex items-center justify-between gap-3 text-left hover:bg-[#f9fafb] dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3.5 min-w-0">
              <Icon className="w-[20px] h-[20px] text-[#374151] dark:text-slate-300 shrink-0" />
              <span className="text-[14.5px] font-normal text-[#111827] dark:text-slate-100 truncate">
                {item.label}
              </span>
            </span>
            <span className="flex items-center gap-2 shrink-0">
              {item.rightHint && (
                <span className="text-xs text-[#6b7280] dark:text-slate-400">
                  {item.rightHint}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-[#4b5563] dark:text-slate-400" />
            </span>
          </button>
        );
      })}
    </div>
  </section>
);

export const CricketGuruMoreMenu: React.FC<CricketGuruMoreMenuProps> = ({
  langCode,
  isDarkMode,
  isPremium,
  userProfile,
  onNavigateMore,
  onOpenIplArchive,
  onOpenPremium,
  onOpenPolls,
  onOpenNews,
  onShareApp,
  onToggleDarkMode
}) => {
  const currentLang = WORLD_LANGUAGES.find((l) => l.code === langCode) || WORLD_LANGUAGES[0];
  const displayName = userProfile?.userName || 'Cricket Fan';
  const diaryLabel = formatCricketDiaryTitle(displayName, userProfile?.watchedMatches ?? 42);

  return (
    <div className="px-4 pt-2 pb-6 space-y-5 max-w-2xl mx-auto">
      {/* 0. Profile & Cricket Diary */}
      <section>
        <h2 className="text-[15px] font-semibold text-[#111827] dark:text-slate-100 mb-2 px-0.5">
          {pickLang(langCode, {
            en: 'Profile',
            hi: 'प्रोफ़ाइल',
            bn: 'প্রোফাইল',
            ur: 'پروفائل',
            ar: 'الملف الشخصي',
            fa: 'پروفایل'
          })}
        </h2>
        <button
          type="button"
          onClick={() => onNavigateMore('profile', false)}
          className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-[#eaecf0] dark:border-slate-800 shadow-[0_1px_4px_rgba(15,23,42,0.03)] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#f9fafb] dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-3.5 min-w-0">
            {userProfile?.photoURL ? (
              <img
                src={userProfile.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-[#009270] shrink-0"
              />
            ) : (
              <span className="w-10 h-10 rounded-full bg-[#009270] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                {getInitialLetter(displayName)}
              </span>
            )}
            <span className="min-w-0">
              <span className="block text-[15px] font-bold text-[#111827] dark:text-white truncate">
                {displayName}
              </span>
              <span className="block text-[12px] text-[#6b7280] dark:text-slate-400 truncate">
                {diaryLabel}
              </span>
            </span>
          </span>
          <span className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs font-medium text-[#009270]">
              {pickLang(langCode, {
                en: 'Edit',
                hi: 'बदलें',
                bn: 'এডিট',
                ur: 'ترمیم',
                ar: 'تعديل'
              })}
            </span>
            <ChevronRight className="w-4 h-4 text-[#4b5563] dark:text-slate-400" />
          </span>
        </button>
      </section>

      {/* Install Cricket Master App (PWA 1-tap install) */}
      <PWAInstallButton variant="card" langCode={langCode} />

      {/* 1. Browse Cricket */}
      <SectionCard
        title={pickLang(langCode, {
          en: 'Browse Cricket',
          hi: 'क्रिकेट ब्राउज़ करें',
          bn: 'ক্রিকেট ব্রাউজ করুন',
          ur: 'کرکٹ براؤز کریں',
          ar: 'تصفح الكريكيت'
        })}
        items={[
          {
            id: 'ipl-archive',
            label: pickLang(langCode, {
              en: 'IPL Season Archive',
              hi: 'IPL सीज़न आर्काइव',
              bn: 'আইপিএল সিজন আর্কাইভ',
              ur: 'IPL سیزن آرکائیو',
              ar: 'أرشيف موسم IPL'
            }),
            icon: PieChart,
            onClick: onOpenIplArchive
          },
          {
            id: 'browse-series',
            label: pickLang(langCode, {
              en: 'Browse Series',
              hi: 'सीरीज़ देखें',
              bn: 'সিরিজ দেখুন',
              ur: 'سیریز دیکھیں',
              ar: 'تصفح البطولات'
            }),
            icon: Trophy,
            onClick: () => onNavigateMore('series', true)
          },
          {
            id: 'series-archive',
            label: pickLang(langCode, {
              en: 'Series Archive',
              hi: 'सीरीज़ आर्काइव',
              bn: 'সিরিজ আর্কাইভ',
              ur: 'سیریز آرکائیو',
              ar: 'أرشيف السلاسل'
            }),
            icon: RotateCcw,
            onClick: () => onNavigateMore('archives', true)
          },
          {
            id: 'browse-team',
            label: pickLang(langCode, {
              en: 'Browse Team',
              hi: 'टीमें देखें',
              bn: 'দল দেখুন',
              ur: 'ٹیمیں دیکھیں',
              ar: 'تصفح الفرق'
            }),
            icon: Users,
            onClick: () => onNavigateMore('teams', true)
          },
          {
            id: 'browse-player',
            label: pickLang(langCode, {
              en: 'Browse Player',
              hi: 'खिलाड़ी खोजें',
              bn: 'খেলোয়াড় খুঁজুন',
              ur: 'کھلاڑی دیکھیں',
              ar: 'تصفح اللاعبين'
            }),
            icon: User,
            onClick: () => onNavigateMore('players', true)
          }
        ]}
      />

      {/* 2. Premium */}
      <SectionCard
        title={pickLang(langCode, {
          en: 'Premium',
          hi: 'प्रीमियम',
          bn: 'প্রিমিয়াম',
          ur: 'پریمیم',
          ar: 'بريميوم'
        })}
        items={[
          {
            id: 'get-premium',
            label: isPremium
              ? pickLang(langCode, {
                  en: 'Cricket Master Premium (Active)',
                  hi: 'क्रिकेट मास्टर प्रीमियम (सक्रिय)',
                  bn: 'ক্রিকেট মাস্টার প্রিমিয়াম (চালু)',
                  ur: 'کرکٹ ماسٹر پریمیم (فعال)',
                  ar: 'كريكيت ماستر بريميوم (مفعل)'
                })
              : pickLang(langCode, {
                  en: 'Get Premium',
                  hi: 'प्रीमियम लें',
                  bn: 'প্রিমিয়াম নিন',
                  ur: 'پریمیم حاصل کریں',
                  ar: 'احصل على بريميوم'
                }),
            icon: Award,
            onClick: onOpenPremium
          }
        ]}
      />

      {/* Inline Ad Slot (Hidden if user activated Premium) */}
      {!isPremium && (
        <button
          type="button"
          onClick={onOpenPremium}
          className="w-full rounded-xl bg-gradient-to-r from-[#064e3b] via-[#065f46] to-[#047857] text-white px-4 py-3 flex items-center justify-between gap-3 shadow-xs cursor-pointer text-left"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="bg-[#facc15] text-[#0f172a] text-[9.5px] font-extrabold px-1.5 py-0.5 rounded uppercase">
                AD
              </span>
              <span className="text-xs font-bold truncate">
                {pickLang(langCode, {
                  en: 'Ad-Free Cricket Master Experience',
                  hi: 'बिना विज्ञापन क्रिकेट मास्टर अनुभव',
                  bn: 'বিজ্ঞাপন-মুক্ত ক্রিকেট মাস্টার অভিজ্ঞতা',
                  ur: 'اشتہارات سے پاک کرکٹ ماسٹر تجربہ',
                  ar: 'تجربة كريكيت ماستر بدون إعلانات'
                })}
              </span>
            </div>
            <p className="text-[11px] text-emerald-100/90 mt-0.5 truncate">
              {pickLang(langCode, {
                en: 'Upgrade to PRO for zero ads',
                hi: 'विज्ञापन हटाने के लिए PRO अपग्रेड करें',
                bn: 'সব অ্যাড বন্ধ করতে PRO আপগ্রেড করুন',
                ur: 'اشتہارات بند کرنے کے لیے PRO لیں',
                ar: 'قم بالترقية إلى PRO لإزالة الإعلانات'
              })}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-white text-[#065f46] text-[11px] font-bold shrink-0">
            {pickLang(langCode, {
              en: 'Upgrade',
              hi: 'अपग्रेड',
              bn: 'আপগ্রেড',
              ur: 'اپ گریڈ',
              ar: 'ترقية'
            })}
          </span>
        </button>
      )}

      {/* 3. CM Polls */}
      <SectionCard
        title={pickLang(langCode, {
          en: 'CM Polls',
          hi: 'मैच पोल',
          bn: 'ম্যাচ পোল',
          ur: 'میچ پول',
          ar: 'استطلاعات'
        })}
        items={[
          {
            id: 'polls',
            label: pickLang(langCode, {
              en: 'Polls',
              hi: 'पोल व वोटिंग',
              bn: 'পোল',
              ur: 'پولز',
              ar: 'الاستطلاعات'
            }),
            icon: BarChartHorizontal,
            onClick: onOpenPolls
          }
        ]}
      />

      {/* 4. News */}
      <SectionCard
        title={pickLang(langCode, {
          en: 'News',
          hi: 'समाचार',
          bn: 'সংবাদ',
          ur: 'خبریں',
          ar: 'الأخبار'
        })}
        items={[
          {
            id: 'news',
            label: pickLang(langCode, {
              en: 'News',
              hi: 'क्रिकेट समाचार',
              bn: 'সংবাদ',
              ur: 'خبریں',
              ar: 'الأخبار'
            }),
            icon: Newspaper,
            onClick: onOpenNews
          }
        ]}
      />

      {/* 5. Men's & Women's Rankings */}
      <SectionCard
        items={[
          {
            id: 'mens-rankings',
            label: pickLang(langCode, {
              en: "Men's Rankings",
              hi: 'पुरुष रैंकिंग',
              bn: 'পুরুষ র‍্যাঙ্কিং',
              ur: 'مینز رینکنگ',
              ar: 'تصنيف الرجال'
            }),
            icon: Medal,
            onClick: () => onNavigateMore('rankingsMen', true)
          },
          {
            id: 'womens-rankings',
            label: pickLang(langCode, {
              en: "Women's Rankings",
              hi: 'महिला रैंकिंग',
              bn: 'নারী র‍্যাঙ্কিং',
              ur: 'ویمنز رینکنگ',
              ar: 'تصنيف السيدات'
            }),
            icon: Medal,
            onClick: () => onNavigateMore('rankingsWomen', true)
          }
        ]}
      />

      {/* 6. Rate Us */}
      <SectionCard
        title={pickLang(langCode, {
          en: 'Rate Us',
          hi: 'रेटिंग व शेयर',
          bn: 'রেটিং ও শেয়ার',
          ur: 'ریٹنگ اور شیئر',
          ar: 'تقييم ومشاركة'
        })}
        items={[
          {
            id: 'rate-us',
            label: pickLang(langCode, {
              en: 'Rate Us',
              hi: 'ऐप को रेट करें',
              bn: 'রেট করুন',
              ur: 'ایپ کو ریٹ کریں',
              ar: 'قيّم التطبيق'
            }),
            icon: Star,
            onClick: () => onNavigateMore('rate', true)
          },
          {
            id: 'feedback',
            label: pickLang(langCode, {
              en: 'Feedback',
              hi: 'सुझाव व सपोर्ट',
              bn: 'মতামত ও সাপোর্ট',
              ur: 'فیڈبیک',
              ar: 'ملاحظات ودعم'
            }),
            icon: MessageSquare,
            onClick: () => onNavigateMore('support', true)
          },
          {
            id: 'share-app',
            label: pickLang(langCode, {
              en: 'Share App',
              hi: 'ऐप शेयर करें',
              bn: 'অ্যাপ শেয়ার করুন',
              ur: 'ایپ شیئر کریں',
              ar: 'مشاركة التطبيق'
            }),
            icon: Share2,
            onClick: onShareApp
          }
        ]}
      />

      {/* 7. Settings & Appearance */}
      <SectionCard
        title={pickLang(langCode, {
          en: 'Settings & Appearance',
          hi: 'सेटिंग्स और भाषा',
          bn: 'সেটিংস ও ভাষা',
          ur: 'سیٹنگز اور زبان',
          ar: 'الإعدادات واللغة'
        })}
        items={[
          {
            id: 'change-theme',
            label: pickLang(langCode, {
              en: 'Change Theme',
              hi: 'थीम बदलें',
              bn: 'থিম পরিবর্তন',
              ur: 'تھیم تبدیل کریں',
              ar: 'تغيير المظهر'
            }),
            icon: Contrast,
            rightHint: isDarkMode
              ? pickLang(langCode, { en: 'Dark', hi: 'डार्क', bn: 'ডার্ক', ur: 'ڈارک', ar: 'داكن' })
              : pickLang(langCode, { en: 'Light', hi: 'लाइट', bn: 'লাইট', ur: 'لائٹ', ar: 'فاتح' }),
            onClick: onToggleDarkMode
          },
          {
            id: 'app-language',
            label: pickLang(langCode, {
              en: 'App Language',
              hi: 'ऐप की भाषा',
              bn: 'অ্যাপের ভাষা',
              ur: 'ایپ کی زبان',
              ar: 'لغة التطبيق'
            }),
            icon: Languages,
            rightHint: `${currentLang.flag} ${currentLang.nativeName}`,
            onClick: () => onNavigateMore('preferences', true)
          },
          {
            id: 'notifications',
            label: pickLang(langCode, {
              en: 'Notifications',
              hi: 'नोटिफिकेशन',
              bn: 'নোটিফিকেশন',
              ur: 'نوٹیفکیشن',
              ar: 'الإشعارات'
            }),
            icon: Bell,
            onClick: () => onNavigateMore('notifications', true)
          }
        ]}
      />

      {/* 8. Terms & Privacy */}
      <SectionCard
        title={pickLang(langCode, {
          en: 'Terms & Privacy',
          hi: 'नियम और गोपनीयता',
          bn: 'শর্তাবলী ও গোপনীয়তা',
          ur: 'شرائط اور رازداری',
          ar: 'الشروط والخصوصية'
        })}
        items={[
          {
            id: 'terms-of-use',
            label: pickLang(langCode, {
              en: 'Terms Of Use',
              hi: 'उपयोग की शर्तें',
              bn: 'ব্যবহারের শর্তাবলী',
              ur: 'استعمال کی شرائط',
              ar: 'شروط الاستخدام'
            }),
            icon: FileText,
            onClick: () => onNavigateMore('terms', true)
          },
          {
            id: 'privacy-policy',
            label: pickLang(langCode, {
              en: 'Privacy Policy',
              hi: 'गोपनीयता नीति',
              bn: 'গোপনীয়তা নীতি',
              ur: 'پرائیویسی پالیسی',
              ar: 'سياسة الخصوصية'
            }),
            icon: Shield,
            onClick: () => onNavigateMore('privacy', true)
          },
          {
            id: 'about-cricket-master',
            label: pickLang(langCode, {
              en: 'About Cricket Master',
              hi: 'क्रिकेट मास्टर के बारे में',
              bn: 'ক্রিকেট মাস্টার সম্পর্কে',
              ur: 'کرکٹ ماسٹر کے بارے میں',
              ar: 'حول كريكيت ماستر'
            }),
            icon: Info,
            rightHint: 'support@cricketmaster.app',
            onClick: () => onNavigateMore('about', true)
          }
        ]}
      />

      {/* App Version & Official Support Footer */}
      <div className="text-center pt-1 pb-3 space-y-0.5">
        <div className="text-[14px] font-semibold text-[#111827] dark:text-slate-200">
          {pickLang(langCode, {
            en: 'Cricket Master • Version 32.4',
            hi: 'Cricket Master • संस्करण 32.4',
            bn: 'Cricket Master • ভার্সন ৩২.৪',
            ur: 'Cricket Master • ورژن 32.4',
            ar: 'Cricket Master • الإصدار 32.4'
          })}
        </div>
        <a
          href="mailto:support@cricketmaster.app"
          className="text-xs font-semibold text-[#009270] dark:text-[#5BE800] hover:underline"
        >
          support@cricketmaster.app
        </a>
      </div>
    </div>
  );
};
