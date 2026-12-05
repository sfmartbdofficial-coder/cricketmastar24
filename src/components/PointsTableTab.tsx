import React from 'react';
import { TOURNAMENT_STANDINGS } from '../data/mockCricketData';
import { pickLang } from '../data/i18n';

interface PointsTableTabProps {
  lang: 'en' | 'bn';
  langCode?: string;
}

export const PointsTableTab: React.FC<PointsTableTabProps> = ({ lang, langCode }) => {
  const activeCode = langCode || lang;

  return (
    <div className="bg-white dark:bg-[#131A26] rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
      <div className="p-3 bg-slate-50 dark:bg-[#0B111C] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-100">
            {pickLang(activeCode, {
              en: 'ICC Cricket Super League 2026 Standings',
              hi: 'ICC क्रिकेट सुपर लीग 2026 पॉइंट्स टेबल',
              bn: 'আইসিসি ক্রিকেট সুপার লিগ ২০২৬ পয়েন্ট টেবিল',
              ur: 'ICC کرکٹ سپر لیگ 2026 پوائنٹس ٹیبل',
              ar: 'جدول نقاط الدوري الممتاز للكريكيت 2026'
            })}
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {pickLang(activeCode, {
              en: 'Top 4 teams qualify for the semi-finals',
              hi: 'शीर्ष 4 टीमें सेमीफाइनल के लिए क्वालीफाई करेंगी',
              bn: 'শীর্ষ ৪ দল সেমিফাইনালের জন্য যোগ্যতা অর্জন করবে',
              ur: 'ٹاپ 4 ٹیمیں سیمی فائنل کے لیے کوالیفائی کریں گی',
              ar: 'تتأهل أفضل 4 فرق إلى نصف النهائي'
            })}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-100 dark:bg-[#0F1623] text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-2.5 px-3">
                {pickLang(activeCode, { en: 'Pos & Team', hi: 'स्थान व टीम', bn: 'স্থান ও দল', ur: 'ٹیم', ar: 'الفريق' })}
              </th>
              <th className="py-2.5 px-2 text-center">
                {pickLang(activeCode, { en: 'P', hi: 'मैच', bn: 'ম্যাচ', ur: 'میچ', ar: 'ل' })}
              </th>
              <th className="py-2.5 px-2 text-center">
                {pickLang(activeCode, { en: 'W', hi: 'जीत', bn: 'জয়', ur: 'جیت', ar: 'ف' })}
              </th>
              <th className="py-2.5 px-2 text-center">
                {pickLang(activeCode, { en: 'L', hi: 'हार', bn: 'হার', ur: 'ہار', ar: 'خ' })}
              </th>
              <th className="py-2.5 px-2 text-center">
                {pickLang(activeCode, { en: 'PTS', hi: 'अंक', bn: 'পয়েন্ট', ur: 'پوائنٹس', ar: 'نقاط' })}
              </th>
              <th className="py-2.5 px-3 text-right">
                {pickLang(activeCode, { en: 'NRR', hi: 'ने.र.रे', bn: 'নেট রান রেট', ur: 'NRR', ar: 'NRR' })}
              </th>
              <th className="py-2.5 px-3 text-center hidden md:table-cell">
                {pickLang(activeCode, { en: 'Recent Form', hi: 'हालिया फॉर्म', bn: 'সাম্প্রতিক ফর্ম', ur: 'حالیہ فارم', ar: 'الأداء الأخير' })}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono-nums">
            {TOURNAMENT_STANDINGS.map((row) => (
              <tr
                key={row.pos}
                className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                  row.pos <= 4 ? 'bg-emerald-50/20 dark:bg-emerald-950/20' : ''
                }`}
              >
                <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white font-sans">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-mono text-[11px] w-4">{row.pos}</span>
                    <span className="text-lg">{row.flag}</span>
                    <span className="font-bold text-xs">{row.team}</span>
                  </div>
                </td>
                <td className="py-2.5 px-2 text-center text-slate-700 dark:text-slate-300">{row.played}</td>
                <td className="py-2.5 px-2 text-center text-slate-700 dark:text-slate-100 font-bold">{row.won}</td>
                <td className="py-2.5 px-2 text-center text-slate-600 dark:text-slate-400">{row.lost}</td>
                <td className="py-2.5 px-2 text-center font-bold text-[#009270] text-sm">
                  {row.pts}
                </td>
                <td className="py-2.5 px-3 text-right text-slate-700 dark:text-slate-300 font-medium">
                  {row.nrr}
                </td>
                <td className="py-2.5 px-3 text-center hidden md:table-cell">
                  <div className="flex items-center justify-center gap-1">
                    {row.form.map((res, i) => (
                      <span
                        key={i}
                        className={`w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center text-white ${
                          res === 'W' ? 'bg-[#009270]' : 'bg-red-500'
                        }`}
                      >
                        {res}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
