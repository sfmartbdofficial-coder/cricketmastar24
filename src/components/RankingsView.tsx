import React, { useState, useEffect } from 'react';
import { ArrowUp, ArrowDown, Minus, Trophy, Award } from 'lucide-react';
import { ICC_RANKINGS } from '../data/mockCricketData';

interface RankingEntry {
  rank: number;
  name: string;
  team?: string;
  rating: number;
  trend: 'up' | 'down' | 'same';
}

const ICC_WOMEN_RANKINGS: {
  teams: { test: RankingEntry[]; odi: RankingEntry[]; t20i: RankingEntry[] };
  batters: RankingEntry[];
  bowlers: RankingEntry[];
  allRounders: RankingEntry[];
} = {
  teams: {
    odi: [
      { rank: 1, name: 'Australia Women', rating: 162, trend: 'same' },
      { rank: 2, name: 'England Women', rating: 129, trend: 'same' },
      { rank: 3, name: 'India Women', rating: 123, trend: 'up' },
      { rank: 4, name: 'South Africa Women', rating: 112, trend: 'same' },
      { rank: 5, name: 'New Zealand Women', rating: 99, trend: 'down' },
      { rank: 6, name: 'Sri Lanka Women', rating: 88, trend: 'up' },
      { rank: 7, name: 'Bangladesh Women', rating: 81, trend: 'up' },
      { rank: 8, name: 'West Indies Women', rating: 77, trend: 'down' }
    ],
    t20i: [
      { rank: 1, name: 'Australia Women', rating: 298, trend: 'same' },
      { rank: 2, name: 'England Women', rating: 281, trend: 'same' },
      { rank: 3, name: 'India Women', rating: 274, trend: 'up' },
      { rank: 4, name: 'New Zealand Women', rating: 263, trend: 'up' },
      { rank: 5, name: 'South Africa Women', rating: 251, trend: 'down' },
      { rank: 6, name: 'West Indies Women', rating: 244, trend: 'same' },
      { rank: 7, name: 'Sri Lanka Women', rating: 232, trend: 'same' },
      { rank: 8, name: 'Bangladesh Women', rating: 215, trend: 'up' }
    ],
    test: [
      { rank: 1, name: 'Australia Women', rating: 138, trend: 'same' },
      { rank: 2, name: 'India Women', rating: 126, trend: 'up' },
      { rank: 3, name: 'England Women', rating: 119, trend: 'down' },
      { rank: 4, name: 'South Africa Women', rating: 102, trend: 'same' }
    ]
  },
  batters: [
    { rank: 1, name: 'Laura Wolvaardt', team: 'SA', rating: 773, trend: 'same' },
    { rank: 2, name: 'Smriti Mandhana', team: 'IND', rating: 758, trend: 'up' },
    { rank: 3, name: 'Nat Sciver-Brunt', team: 'ENG', rating: 742, trend: 'same' },
    { rank: 4, name: 'Beth Mooney', team: 'AUS', rating: 731, trend: 'down' },
    { rank: 5, name: 'Harmanpreet Kaur', team: 'IND', rating: 716, trend: 'up' },
    { rank: 6, name: 'Chamari Athapaththu', team: 'SL', rating: 705, trend: 'same' },
    { rank: 7, name: 'Nigar Sultana Joty', team: 'BAN', rating: 648, trend: 'up' }
  ],
  bowlers: [
    { rank: 1, name: 'Sophie Ecclestone', team: 'ENG', rating: 778, trend: 'same' },
    { rank: 2, name: 'Ashleigh Gardner', team: 'AUS', rating: 734, trend: 'up' },
    { rank: 3, name: 'Megan Schutt', team: 'AUS', rating: 712, trend: 'same' },
    { rank: 4, name: 'Deepti Sharma', team: 'IND', rating: 695, trend: 'up' },
    { rank: 5, name: 'Nahida Akter', team: 'BAN', rating: 678, trend: 'up' },
    { rank: 6, name: 'Marizanne Kapp', team: 'SA', rating: 669, trend: 'down' }
  ],
  allRounders: [
    { rank: 1, name: 'Marizanne Kapp', team: 'SA', rating: 444, trend: 'same' },
    { rank: 2, name: 'Ashleigh Gardner', team: 'AUS', rating: 429, trend: 'up' },
    { rank: 3, name: 'Nat Sciver-Brunt', team: 'ENG', rating: 416, trend: 'same' },
    { rank: 4, name: 'Deepti Sharma', team: 'IND', rating: 398, trend: 'up' },
    { rank: 5, name: 'Hayley Matthews', team: 'WI', rating: 382, trend: 'down' }
  ]
};

interface RankingsViewProps {
  lang: 'en' | 'bn';
  initialGender?: 'men' | 'women';
}

export const RankingsView: React.FC<RankingsViewProps> = ({ lang, initialGender = 'men' }) => {
  const [gender, setGender] = useState<'men' | 'women'>(initialGender);
  const [activeCategory, setActiveCategory] = useState<'teams' | 'batters' | 'bowlers' | 'allRounders'>('teams');
  const [teamFormat, setTeamFormat] = useState<'test' | 'odi' | 't20i'>('odi');

  useEffect(() => {
    setGender(initialGender);
  }, [initialGender]);

  const dataset = gender === 'men' ? ICC_RANKINGS : ICC_WOMEN_RANKINGS;
  const rows: RankingEntry[] =
    activeCategory === 'teams' ? dataset.teams[teamFormat] : dataset[activeCategory];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xs">
      {/* Header Banner */}
      <div className="p-4 bg-[#009270] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Trophy className="w-5 h-5 text-[#ffd700]" />
          <div>
            <h3 className="font-bold text-sm sm:text-base">
              {gender === 'men'
                ? lang === 'bn'
                  ? 'আইসিসি আন্তর্জাতিক পুরুষ ক্রিকেট র‍্যাংকিং'
                  : "ICC Men's Official Cricket Rankings"
                : lang === 'bn'
                  ? 'আইসিসি আন্তর্জাতিক নারী ক্রিকেট র‍্যাংকিং'
                  : "ICC Women's Official Cricket Rankings"}
            </h3>
            <p className="text-[11px] text-emerald-100">
              {lang === 'bn'
                ? 'টেস্ট, ওয়ানডে ও টি-টোয়েন্টি টিম ও প্লেয়ার র‍্যাংকিং'
                : 'Updated weekly following official ICC fixtures'}
            </p>
          </div>
        </div>

        {/* Men / Women Quick Switcher */}
        <div className="flex bg-black/20 rounded-md p-0.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setGender('men')}
            className={`px-3 py-1 rounded transition-colors cursor-pointer ${
              gender === 'men' ? 'bg-white text-[#009270]' : 'text-white/90 hover:text-white'
            }`}
          >
            {lang === 'bn' ? 'পুরুষ' : 'Men'}
          </button>
          <button
            type="button"
            onClick={() => setGender('women')}
            className={`px-3 py-1 rounded transition-colors cursor-pointer ${
              gender === 'women' ? 'bg-white text-[#009270]' : 'text-white/90 hover:text-white'
            }`}
          >
            {lang === 'bn' ? 'নারী' : 'Women'}
          </button>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 gap-1 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveCategory('teams')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeCategory === 'teams'
              ? 'bg-[#009270] text-white shadow-xs'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 border border-slate-200 dark:border-slate-700'
          }`}
        >
          {lang === 'bn' ? 'দলীয় র‍্যাংকিং' : 'Team Rankings'}
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory('batters')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeCategory === 'batters'
              ? 'bg-[#009270] text-white shadow-xs'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 border border-slate-200 dark:border-slate-700'
          }`}
        >
          {lang === 'bn' ? 'শীর্ষ ব্যাটার' : 'Top Batters'}
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory('bowlers')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeCategory === 'bowlers'
              ? 'bg-[#009270] text-white shadow-xs'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 border border-slate-200 dark:border-slate-700'
          }`}
        >
          {lang === 'bn' ? 'শীর্ষ বোলার' : 'Top Bowlers'}
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory('allRounders')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeCategory === 'allRounders'
              ? 'bg-[#009270] text-white shadow-xs'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 border border-slate-200 dark:border-slate-700'
          }`}
        >
          {lang === 'bn' ? 'অলরাউন্ডার' : 'All-Rounders'}
        </button>
      </div>

      {/* Team Format Switcher (If Teams selected) */}
      {activeCategory === 'teams' && (
        <div className="flex items-center gap-2 p-3 bg-slate-100/60 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 mr-1">
            {lang === 'bn' ? 'ফরম্যাট:' : 'Format:'}
          </span>
          {(['odi', 'test', 't20i'] as const).map((fmt) => (
            <button
              type="button"
              key={fmt}
              onClick={() => setTeamFormat(fmt)}
              className={`px-3 py-1 text-xs font-bold uppercase rounded transition-colors cursor-pointer ${
                teamFormat === fmt
                  ? 'bg-slate-900 text-white dark:bg-[#009270] shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 border border-slate-300 dark:border-slate-700'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
      )}

      {/* Rankings Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="py-2.5 px-4 w-16">{lang === 'bn' ? 'র‍্যাংক' : 'Rank'}</th>
              <th className="py-2.5 px-3">
                {activeCategory === 'teams'
                  ? lang === 'bn'
                    ? 'দল'
                    : 'Team'
                  : lang === 'bn'
                    ? 'খেলোয়াড়'
                    : 'Player'}
              </th>
              {activeCategory !== 'teams' && (
                <th className="py-2.5 px-3">{lang === 'bn' ? 'জাতীয় দল' : 'Country'}</th>
              )}
              <th className="py-2.5 px-4 text-right">{lang === 'bn' ? 'রেটিং পয়েন্ট' : 'Rating'}</th>
              <th className="py-2.5 px-4 text-center w-20">{lang === 'bn' ? 'ট্রেন্ড' : 'Trend'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono-nums">
            {rows.map((item) => (
              <tr key={`${gender}-${activeCategory}-${item.rank}-${item.name}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">
                  <div className="flex items-center gap-1.5">
                    {item.rank === 1 && <Award className="w-4 h-4 text-amber-500 shrink-0" />}
                    <span>{item.rank}</span>
                  </div>
                </td>
                <td className="py-3 px-3 font-semibold text-slate-900 dark:text-slate-100 font-sans text-sm">
                  {item.name}
                </td>
                {activeCategory !== 'teams' && (
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-sans font-medium">
                    {item.team}
                  </td>
                )}
                <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-slate-100 text-sm">
                  {item.rating}
                </td>
                <td className="py-3 px-4 text-center">
                  {item.trend === 'up' && (
                    <span className="inline-flex items-center text-emerald-600 font-bold">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </span>
                  )}
                  {item.trend === 'down' && (
                    <span className="inline-flex items-center text-red-500 font-bold">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </span>
                  )}
                  {item.trend === 'same' && (
                    <span className="inline-flex items-center text-slate-400">
                      <Minus className="w-3.5 h-3.5" />
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
