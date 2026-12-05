import React, { useState } from 'react';
import { CricketMatch } from '../types/cricket';
import { pickLang } from '../data/i18n';

interface ScorecardTabProps {
  match: CricketMatch;
  lang: 'en' | 'bn';
  langCode?: string;
  onSelectPlayer?: (playerName: string) => void;
}

export const ScorecardTab: React.FC<ScorecardTabProps> = ({
  match,
  lang,
  langCode,
  onSelectPlayer
}) => {
  const [activeInning, setActiveInning] = useState<1 | 2>(1);
  const activeCode = langCode || lang;

  const t1 = match.scorecard.team1Innings;
  const t2 = match.scorecard.team2Innings;

  const currentInningData = activeInning === 1 ? t1 : t2 || t1;
  const inningsWord = pickLang(activeCode, {
    en: 'Innings',
    hi: 'पारी',
    bn: 'ইনিংস',
    ur: 'اننگز',
    ar: 'الجولة'
  });

  return (
    <div className="bg-white dark:bg-[#131A26] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
      {/* Inning Selector Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B111C]">
        <button
          type="button"
          onClick={() => setActiveInning(1)}
          className={`flex-1 py-3 px-4 text-xs font-bold text-center border-b-2 transition-all cursor-pointer ${
            activeInning === 1
              ? 'border-[#10b981] text-[#10b981] bg-white dark:bg-[#131A26]'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {match.team1.shortName} {inningsWord} ({match.team1.score})
        </button>

        {t2 && (
          <button
            type="button"
            onClick={() => setActiveInning(2)}
            className={`flex-1 py-3 px-4 text-xs font-bold text-center border-b-2 transition-all cursor-pointer ${
              activeInning === 2
                ? 'border-[#10b981] text-[#10b981] bg-white dark:bg-[#131A26]'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {match.team2.shortName} {inningsWord} ({match.team2.score})
          </button>
        )}
      </div>

      {/* Innings Banner */}
      <div className="p-3 bg-emerald-50 dark:bg-[#10b981]/12 border-b border-emerald-100 dark:border-[#10b981]/25 flex items-center justify-between text-xs font-bold text-emerald-900 dark:text-[#34d399]">
        <span>{currentInningData.teamName}</span>
        <span className="font-score text-sm font-extrabold font-mono-nums">
          {currentInningData.total}
        </span>
      </div>

      {/* Batting Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-100 dark:bg-[#0F1623] text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-2.5 px-3">
                {pickLang(activeCode, { en: 'Batter', hi: 'बल्लेबाज़', bn: 'ব্যাটার', ur: 'بیٹر', ar: 'الضارب' })}
              </th>
              <th className="py-2.5 px-3 hidden sm:table-cell">
                {pickLang(activeCode, { en: 'Dismissal', hi: 'आउट', bn: 'আউট', ur: 'آؤٹ', ar: 'الخروج' })}
              </th>
              <th className="py-2.5 px-2 text-right">
                {pickLang(activeCode, { en: 'R', hi: 'रन', bn: 'রান', ur: 'رنز', ar: 'ر' })}
              </th>
              <th className="py-2.5 px-2 text-right">
                {pickLang(activeCode, { en: 'B', hi: 'गेंद', bn: 'বল', ur: 'گیند', ar: 'ك' })}
              </th>
              <th className="py-2.5 px-2 text-right">
                {pickLang(activeCode, { en: '4s', hi: '4', bn: '৪', ur: '4', ar: '4' })}
              </th>
              <th className="py-2.5 px-2 text-right">
                {pickLang(activeCode, { en: '6s', hi: '6', bn: '৬', ur: '6', ar: '6' })}
              </th>
              <th className="py-2.5 px-3 text-right">
                {pickLang(activeCode, { en: 'SR', hi: 'स्ट्राइक रेट', bn: 'স্ট্রাইক রেট', ur: 'اسٹرائیک ریٹ', ar: 'SR' })}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {currentInningData.batting.map((batter, idx) => (
              <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSelectPlayer?.(batter.name)}
                      className={`text-left hover:underline cursor-pointer ${
                        batter.isStriker ? 'text-[#10b981] font-bold' : 'text-sky-600 dark:text-sky-400'
                      }`}
                    >
                      {batter.name} {batter.isStriker ? '*' : ''}
                    </button>
                  </div>
                  <span className="block sm:hidden text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                    {batter.outDesc ||
                      (batter.isStriker
                        ? pickLang(activeCode, {
                            en: 'batting',
                            hi: 'नाबाद (क्रीज़ पर)',
                            bn: 'অপরাজিত',
                            ur: 'ناٹ آؤٹ',
                            ar: 'يلعب الآن'
                          })
                        : pickLang(activeCode, {
                            en: 'not out',
                            hi: 'नाबाद',
                            bn: 'অপরাজিত',
                            ur: 'ناٹ آؤٹ',
                            ar: 'لم يخرج'
                          }))}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 hidden sm:table-cell">
                  {batter.outDesc ||
                    (batter.isStriker
                      ? pickLang(activeCode, {
                          en: 'batting',
                          hi: 'क्रीज़ पर',
                          bn: 'ক্রিজে আছেন',
                          ur: 'کریز پر',
                          ar: 'في الملعب'
                        })
                      : pickLang(activeCode, {
                          en: 'not out',
                          hi: 'नाबाद',
                          bn: 'অপরাজিত',
                          ur: 'ناٹ آؤٹ',
                          ar: 'لم يخرج'
                        }))}
                </td>
                <td className="py-2.5 px-2 text-right font-bold text-slate-900 dark:text-white font-mono-nums">
                  {batter.runs}
                </td>
                <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-300 font-mono-nums">
                  {batter.balls}
                </td>
                <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-300 font-mono-nums">
                  {batter.fours}
                </td>
                <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-300 font-mono-nums">
                  {batter.sixes}
                </td>
                <td className="py-2.5 px-3 text-right font-medium text-slate-700 dark:text-slate-200 font-mono-nums">
                  {batter.strikeRate.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Extras & Total Summary */}
      <div className="p-3 bg-slate-50 dark:bg-[#0F1623] border-t border-b border-slate-200 dark:border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2">
        <div className="text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {pickLang(activeCode, {
              en: 'Extras:',
              hi: 'अतिरिक्त:',
              bn: 'অতিরিক্ত:',
              ur: 'ایکسٹراز:',
              ar: 'الإضافات:'
            })}
          </span>{' '}
          <span className="font-mono-nums">{currentInningData.extras}</span>
        </div>
        <div className="text-slate-800 dark:text-white font-bold">
          <span>
            {pickLang(activeCode, {
              en: 'Total:',
              hi: 'कुल:',
              bn: 'মোট:',
              ur: 'کل:',
              ar: 'المجموع:'
            })}
          </span>{' '}
          <span className="font-score text-sm text-[#10b981] font-mono-nums ml-1">
            {currentInningData.total}
          </span>
        </div>
      </div>

      {/* Bowling Section */}
      <div className="p-3 bg-slate-100 dark:bg-[#0B111C] border-b border-slate-200 dark:border-slate-800 font-bold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
        {pickLang(activeCode, {
          en: 'Bowling',
          hi: 'गेंदबाज़ी प्रदर्शन',
          bn: 'বোলিং পারফরম্যান্স',
          ur: 'باؤلنگ کارکردگی',
          ar: 'الرمي'
        })}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 dark:bg-[#0F1623] text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-2 px-3">
                {pickLang(activeCode, { en: 'Bowler', hi: 'गेंदबाज़', bn: 'বোলার', ur: 'باؤلر', ar: 'الرامي' })}
              </th>
              <th className="py-2 px-2 text-right">
                {pickLang(activeCode, { en: 'O', hi: 'ओवर', bn: 'ওভার', ur: 'اوور', ar: 'أو' })}
              </th>
              <th className="py-2 px-2 text-right">
                {pickLang(activeCode, { en: 'M', hi: 'मेडन', bn: 'মেইডেন', ur: 'میڈن', ar: 'م' })}
              </th>
              <th className="py-2 px-2 text-right">
                {pickLang(activeCode, { en: 'R', hi: 'रन', bn: 'রান', ur: 'رنز', ar: 'ر' })}
              </th>
              <th className="py-2 px-2 text-right">
                {pickLang(activeCode, { en: 'W', hi: 'विकेट', bn: 'উইকেট', ur: 'وکٹ', ar: 'و' })}
              </th>
              <th className="py-2 px-3 text-right">
                {pickLang(activeCode, { en: 'ECON', hi: 'इकॉनमी', bn: 'ইকোনমি', ur: 'اکانومی', ar: 'ECON' })}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {currentInningData.bowling.map((bowler, idx) => (
              <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                  <button
                    type="button"
                    onClick={() => onSelectPlayer?.(bowler.name)}
                    className={`text-left hover:underline cursor-pointer ${
                      bowler.isBowlingNow ? 'text-[#10b981] font-bold flex items-center gap-1' : 'text-sky-600 dark:text-sky-400'
                    }`}
                  >
                    {bowler.name} {bowler.isBowlingNow ? '*' : ''}
                  </button>
                </td>
                <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300 font-mono-nums">
                  {bowler.overs}
                </td>
                <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300 font-mono-nums">
                  {bowler.maidens}
                </td>
                <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300 font-mono-nums">
                  {bowler.runs}
                </td>
                <td className="py-2.5 px-2 text-right font-bold text-[#10b981] font-mono-nums">
                  {bowler.wickets}
                </td>
                <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300 font-mono-nums">
                  {bowler.economy.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
