import React, { useMemo, useState } from 'react';
import { Zap } from 'lucide-react';
import { CricketMatch } from '../types/cricket';
import { pickLang, t } from '../data/i18n';

interface CricketGuruFixturesTabProps {
  matches: CricketMatch[];
  isPremium: boolean;
  langCode?: string;
  onOpenMatchDetails: (matchId: string) => void;
  onOpenPremium: () => void;
}

type FixtureViewTab = 'day' | 'series' | 'team';
type FormatFilter = 'All' | 'T20' | 'ODI' | 'Test' | 'Hundred';

const formatScoreClean = (score: string) => {
  if (!score || score === 'Yet to Bat') return '';
  return score.replace('/', '-');
};

export const CricketGuruFixturesTab: React.FC<CricketGuruFixturesTabProps> = ({
  matches,
  isPremium,
  langCode = 'en',
  onOpenMatchDetails,
  onOpenPremium
}) => {
  const [viewTab, setViewTab] = useState<FixtureViewTab>('day');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('All');
  const [selectedTeam, setSelectedTeam] = useState<string>('ALL');

  const allTeams = useMemo(() => {
    const map = new Map<string, { shortName: string; name: string; flag: string }>();
    matches.forEach((m) => {
      if (!map.has(m.team1.shortName)) map.set(m.team1.shortName, m.team1);
      if (!map.has(m.team2.shortName)) map.set(m.team2.shortName, m.team2);
    });
    return Array.from(map.values());
  }, [matches]);

  const filteredMatches = useMemo(() => {
    return matches.filter((m) => {
      if (formatFilter === 'T20' && m.format !== 'T20' && m.format !== 'T20I') return false;
      if (formatFilter === 'ODI' && m.format !== 'ODI') return false;
      if (formatFilter === 'Test' && m.format !== 'TEST') return false;
      if (
        formatFilter === 'Hundred' &&
        m.format !== 'HUNDRED' &&
        !m.series.toLowerCase().includes('hundred')
      ) {
        return false;
      }
      if (
        viewTab === 'team' &&
        selectedTeam !== 'ALL' &&
        m.team1.shortName !== selectedTeam &&
        m.team2.shortName !== selectedTeam
      ) {
        return false;
      }
      return true;
    });
  }, [matches, formatFilter, viewTab, selectedTeam]);

  const groupedSections = useMemo(() => {
    const groups = new Map<string, CricketMatch[]>();
    filteredMatches.forEach((m) => {
      const key =
        viewTab === 'series'
          ? m.series
          : viewTab === 'team'
            ? selectedTeam === 'ALL'
              ? m.matchInfo.date || m.startTime.split(',')[0]
              : `${selectedTeam} ${t(langCode, 'matchesCountLabel')}`
            : m.matchInfo.date || m.startTime.split(',')[0];
      const existing = groups.get(key) || [];
      existing.push(m);
      groups.set(key, existing);
    });
    return Array.from(groups.entries());
  }, [filteredMatches, viewTab, selectedTeam, langCode]);

  const renderMatchCard = (match: CricketMatch) => {
    const score1 = formatScoreClean(match.team1.score);
    const score2 = formatScoreClean(match.team2.score);
    const isLive = match.status === 'live';
    const isCompleted = match.status === 'completed';
    const isUpcoming = match.status === 'upcoming';

    return (
      <div
        key={match.id}
        onClick={() => onOpenMatchDetails(match.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenMatchDetails(match.id);
          }
        }}
        className="bg-white dark:bg-[#131A26] rounded-xl border border-[#eaecf0] dark:border-slate-800 shadow-[0_1px_4px_rgba(15,23,42,0.04)] hover:shadow-md transition-shadow px-3 pt-2.5 pb-2 cursor-pointer"
      >
        {/* Top Row: Series + Match & Time + Status Badge */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold text-[#111827] dark:text-white truncate">
              {match.series}
            </h3>
            <p className="text-[11px] text-[#4b5563] dark:text-slate-400 mt-0.5 truncate">
              {match.matchNum} - {match.matchInfo?.time || match.startTime}
            </p>
          </div>
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
              isCompleted
                ? 'bg-[#16a34a] text-white'
                : isLive
                  ? 'bg-[#dc2626] text-white'
                  : 'bg-[#f59e0b] text-white'
            }`}
          >
            {isCompleted ? t(langCode, 'finished') : isLive ? t(langCode, 'live') : t(langCode, 'upcoming')}
          </span>
        </div>

        {/* Center Teams & Scoreboard Row */}
        <div className="py-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {/* Team 1 */}
          <div className="flex flex-col items-start min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#f8fafc] dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[18px] shrink-0">
                {match.team1.flag}
              </div>
              {score1 ? (
                <div className="min-w-0">
                  <div className="font-mono-nums text-[13.5px] font-bold text-[#111827] dark:text-white leading-tight">
                    {score1}
                  </div>
                  <div className="font-mono-nums text-[10px] text-[#4b5563] dark:text-slate-400 whitespace-nowrap">
                    {match.team1.overs} {t(langCode, 'overLabel')}
                  </div>
                </div>
              ) : (
                <span className="text-[12.5px] font-semibold text-[#111827] dark:text-slate-200 truncate">
                  {match.team1.name}
                </span>
              )}
            </div>
            {score1 && (
              <span className="mt-1 pl-0.5 text-[11px] font-semibold text-[#111827] dark:text-slate-300">
                {match.team1.shortName}
              </span>
            )}
          </div>

          {/* Center Lightning Icon */}
          <div className="px-1 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-[#4b5563] dark:text-slate-400 fill-current" />
          </div>

          {/* Team 2 */}
          <div className="flex flex-col items-end min-w-0">
            <div className="flex items-center justify-end gap-2 min-w-0">
              {score2 ? (
                <div className="text-right min-w-0">
                  <div className="font-mono-nums text-[13.5px] font-bold text-[#111827] dark:text-white leading-tight">
                    {score2}
                  </div>
                  <div className="font-mono-nums text-[10px] text-[#4b5563] dark:text-slate-400 whitespace-nowrap">
                    {match.team2.overs} {t(langCode, 'overLabel')}
                  </div>
                </div>
              ) : (
                <span className="text-[12.5px] font-semibold text-[#111827] dark:text-slate-200 truncate">
                  {match.team2.name}
                </span>
              )}
              <div className="w-8 h-8 rounded-full bg-[#f8fafc] dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 flex items-center justify-center text-[18px] shrink-0">
                {match.team2.flag}
              </div>
            </div>
            {score2 && (
              <span className="mt-1 pr-0.5 text-[11px] font-semibold text-[#111827] dark:text-slate-300">
                {match.team2.shortName}
              </span>
            )}
          </div>
        </div>

        {/* Bottom Hairline + Result / Venue Footer */}
        <div className="border-t border-[#f1f3f5] dark:border-slate-800 pt-1.5 text-center">
          <p
            className={`text-[11.5px] font-medium truncate ${
              isUpcoming
                ? 'text-[#a16207] dark:text-amber-400'
                : 'text-[#b91c1c] dark:text-red-400'
            }`}
          >
            {isUpcoming
              ? `${pickLang(langCode, { en: 'Venue', hi: 'मैदान', bn: 'ভেন্যু', ur: 'مقام', ar: 'الملعب' })} - ${match.venue}`
              : match.statusText}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-full bg-[#f4f5f7] dark:bg-[#0B0F17] pb-6">
      {/* Top 3-Tab Underline Bar: Day wise | Series wise | Team wise */}
      <div className="sticky top-[56px] z-20 bg-[#f4f5f7]/95 dark:bg-[#0B0F17]/95 backdrop-blur-xs border-b border-[#e5e7eb] dark:border-slate-800 pt-2">
        <div className="max-w-4xl mx-auto grid grid-cols-3 text-center">
          {[
            {
              id: 'day',
              label: pickLang(langCode, {
                en: 'Day wise',
                hi: 'दिन के अनुसार',
                bn: 'দিন অনুযায়ী',
                ur: 'دن کے حساب سے',
                ar: 'حسب اليوم'
              })
            },
            {
              id: 'series',
              label: pickLang(langCode, {
                en: 'Series wise',
                hi: 'सीरीज़ के अनुसार',
                bn: 'সিরিজ অনুযায়ী',
                ur: 'سیریز کے حساب سے',
                ar: 'حسب البطولة'
              })
            },
            {
              id: 'team',
              label: pickLang(langCode, {
                en: 'Team wise',
                hi: 'टीम के अनुसार',
                bn: 'দল অনুযায়ী',
                ur: 'ٹیم کے حساب سے',
                ar: 'حسب الفريق'
              })
            }
          ].map((tab) => {
            const active = viewTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewTab(tab.id as FixtureViewTab)}
                className={`pb-2.5 text-[14.5px] transition-colors cursor-pointer relative ${
                  active
                    ? 'font-semibold text-[#111827] dark:text-white border-b-[2.5px] border-[#111827] dark:border-white -mb-[1px]'
                    : 'font-medium text-[#6b7280] dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-3.5 sm:px-6 pt-3 space-y-3.5">
        {/* Format Filter Chips: All | T20 | ODI | Test | Hundred */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {(['All', 'T20', 'ODI', 'Test', 'Hundred'] as FormatFilter[]).map((fmt) => {
            const active = formatFilter === fmt;
            return (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`min-h-[34px] px-4 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#1f2937] dark:bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-[#d1d5db] dark:border-slate-700 text-[#111827] dark:text-slate-200 hover:border-[#9ca3af]'
                }`}
              >
                {fmt === 'All' ? t(langCode, 'all') : fmt}
              </button>
            );
          })}
        </div>

        {/* Team Chips when Team wise selected */}
        {viewTab === 'team' && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedTeam('ALL')}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                selectedTeam === 'ALL'
                  ? 'bg-[#111827] text-white dark:bg-white dark:text-[#111827]'
                  : 'bg-white dark:bg-slate-900 border border-[#d1d5db] dark:border-slate-700 text-[#374151] dark:text-slate-300'
              }`}
            >
              {pickLang(langCode, {
                en: 'All Teams',
                hi: 'सभी टीमें',
                bn: 'সব দল',
                ur: 'تمام ٹیمیں',
                ar: 'كل الفرق'
              })}
            </button>
            {allTeams.map((tm) => (
              <button
                key={tm.shortName}
                type="button"
                onClick={() => setSelectedTeam(tm.shortName)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                  selectedTeam === tm.shortName
                    ? 'bg-[#111827] text-white dark:bg-white dark:text-[#111827]'
                    : 'bg-white dark:bg-slate-900 border border-[#d1d5db] dark:border-slate-700 text-[#374151] dark:text-slate-300'
                }`}
              >
                <span>{tm.flag}</span>
                <span>{tm.shortName}</span>
              </button>
            ))}
          </div>
        )}

        {/* Grouped Matches */}
        {groupedSections.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#eaecf0] dark:border-slate-800 p-8 text-center">
            <p className="text-sm font-medium text-[#4b5563] dark:text-slate-300">
              {t(langCode, 'noMatchesFilter')}
            </p>
            <button
              type="button"
              onClick={() => {
                setFormatFilter('All');
                setSelectedTeam('ALL');
              }}
              className="mt-3 px-4 py-2 rounded-lg bg-[#1f2937] text-white text-xs font-semibold cursor-pointer"
            >
              {t(langCode, 'showAllMatches')}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {groupedSections.map(([sectionTitle, sectionMatches], sIdx) => (
              <div key={sectionTitle} className="space-y-2.5">
                <h2 className="text-[14.5px] font-medium text-[#111827] dark:text-slate-200 px-0.5">
                  {sectionTitle}
                </h2>
                <div className="space-y-3">
                  {sectionMatches.map((m) => renderMatchCard(m))}
                </div>

                {/* Inline Native Ad Slot after first section (hidden on Premium) */}
                {sIdx === 0 && !isPremium && (
                  <button
                    type="button"
                    onClick={onOpenPremium}
                    className="w-full rounded-xl bg-white dark:bg-slate-900 border border-[#eaecf0] dark:border-slate-800 px-4 py-2.5 flex items-center justify-between gap-2 text-left shadow-2xs cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="bg-[#f59e0b] text-white text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0">
                        AD
                      </span>
                      <span className="text-xs font-medium text-[#374151] dark:text-slate-300 truncate">
                        {pickLang(langCode, {
                          en: 'Go Ad-Free with Cricket Master PRO',
                          hi: 'क्रिकेट मास्टर PRO के साथ विज्ञापन हटाएँ',
                          bn: 'ক্রিকেট মাস্টার PRO দিয়ে অ্যাড বন্ধ করুন',
                          ur: 'کرکٹ ماسٹر PRO کے ساتھ اشتہارات بند کریں',
                          ar: 'استمتع بدون إعلانات مع Cricket Master PRO'
                        })}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#0284c7] shrink-0">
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
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
