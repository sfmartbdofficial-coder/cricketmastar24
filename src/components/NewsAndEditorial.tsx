import React, { useState } from 'react';
import { Clock, User, Sparkles, Video, PlayCircle, PlusCircle, Trash2 } from 'lucide-react';
import { CricketNews } from '../types/cricket';
import { pickLang } from '../data/i18n';

interface NewsAndEditorialProps {
  lang: 'en' | 'bn';
  langCode?: string;
  newsList: CricketNews[];
  onAddNews: (item: Omit<CricketNews, 'id'>) => void;
  onDeleteNews: (id: string) => void;
  onSelectMatchFromNews?: (matchId: string) => void;
}

export const NewsAndEditorial: React.FC<NewsAndEditorialProps> = ({
  lang,
  langCode,
  newsList,
  onAddNews,
  onDeleteNews,
  onSelectMatchFromNews
}) => {
  const activeCode = langCode || lang;
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [showAdminForm, setShowAdminForm] = useState<boolean>(false);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState('Match Reaction');
  const [author, setAuthor] = useState('Admin Desk');

  const categories = ['ALL', 'Match Reaction', 'ICC Tournaments', 'Analysis & Quotes', 'Fantasy Master'];

  const filteredNews =
    selectedCategory === 'ALL'
      ? newsList
      : newsList.filter((n) => n.category === selectedCategory);

  const leadStory = filteredNews[0] || newsList[0];
  const sideStories = filteredNews.slice(1);

  const handleSubmitNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    onAddNews({
      title: title.trim(),
      summary: summary.trim(),
      category,
      author: author.trim() || 'Admin Desk',
      timeAgo: 'Just now',
      readTime: '2 min read',
      imageUrl: '/src/assets/images/cricket_match_action_1792264262714.jpg'
    });

    setTitle('');
    setSummary('');
    setShowAdminForm(false);
  };

  return (
    <div className="space-y-4">
      {/* Category Filter Chips + Admin Add News Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 py-1">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#009270] text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat === 'ALL'
                ? pickLang(activeCode, {
                    en: 'All Stories',
                    hi: 'सभी खबरें',
                    bn: 'সকল খবর',
                    ur: 'تمام خبریں',
                    ar: 'جميع الأخبار'
                  })
                : cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAdminForm((prev) => !prev)}
          className="px-3 py-1.5 rounded-full bg-[#0f0f0f] hover:bg-slate-800 text-[#ffcc00] text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>
            {pickLang(activeCode, {
              en: 'Admin: Add News',
              hi: 'एडमिन: नई खबर जोड़ें',
              bn: 'অ্যাডমিন: নতুন নিউজ যোগ করুন',
              ur: 'ایڈمن: نئی خبر شامل کریں',
              ar: 'إضافة خبر جديد'
            })}
          </span>
        </button>
      </div>

      {/* Admin Dynamic News Composer */}
      {showAdminForm && (
        <form
          onSubmit={handleSubmitNews}
          className="bg-white rounded-[12px] border border-[#009270] p-4 shadow-md space-y-3"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#009270]">
              {pickLang(activeCode, {
                en: 'Admin News Publisher',
                hi: 'एडमिन न्यूज़ पब्लिशर',
                bn: 'অ্যাডমিন নিউজ পাবলিশার',
                ur: 'ایڈمن نیوز پبلشر',
                ar: 'ناشر الأخبار'
              })}
            </h4>
            <button
              type="button"
              onClick={() => setShowAdminForm(false)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              {pickLang(activeCode, {
                en: 'Close',
                hi: 'बंद करें',
                bn: 'বন্ধ করুন',
                ur: 'بند کریں',
                ar: 'إغلاق'
              })}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder={pickLang(activeCode, {
                en: 'News headline...',
                hi: 'समाचार शीर्षक...',
                bn: 'সংবাদের শিরোনাম...',
                ur: 'خبر کی سرخی...',
                ar: 'عنوان الخبر...'
              })}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#009270]"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#009270]"
              >
                <option value="Match Reaction">Match Reaction</option>
                <option value="ICC Tournaments">ICC Tournaments</option>
                <option value="Analysis & Quotes">Analysis & Quotes</option>
                <option value="Fantasy Master">Fantasy Master</option>
              </select>
              <input
                type="text"
                placeholder="Author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#009270]"
              />
            </div>
          </div>

          <textarea
            required
            rows={2}
            placeholder={pickLang(activeCode, {
              en: 'Write full news summary...',
              hi: 'समाचार का पूरा विवरण लिखें...',
              bn: 'সংবাদের বিস্তারিত সারাংশ লিখুন...',
              ur: 'خبر کا مکمل خلاصہ لکھیں...',
              ar: 'اكتب ملخص الخبر...'
            })}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#009270]"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#009270] hover:bg-[#007a5e] text-white text-xs font-bold cursor-pointer"
            >
              {pickLang(activeCode, {
                en: 'Publish News',
                hi: 'समाचार प्रकाशित करें',
                bn: 'নিউজ প্রকাশ করুন',
                ur: 'خبر شائع کریں',
                ar: 'نشر الخبر'
              })}
            </button>
          </div>
        </form>
      )}

      {/* Editorial Grid: Lead Story + Side Stories */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Big Lead Story (7 cols on desktop) */}
        {leadStory && (
          <div className="lg:col-span-7 bg-white rounded-[12px] border border-[#e5e7eb] overflow-hidden shadow-xs group flex flex-col justify-between">
            <div>
              <div className="relative aspect-video overflow-hidden bg-slate-900">
                <img
                  src={leadStory.imageUrl}
                  alt={leadStory.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 bg-[#009270] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-sm">
                  {leadStory.category}
                </div>
              </div>

              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-2">
                  <span className="flex items-center gap-1 font-medium text-slate-700">
                    <User className="w-3.5 h-3.5" />
                    {leadStory.author}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {leadStory.timeAgo}
                  </span>
                  <span>·</span>
                  <span>{leadStory.readTime}</span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-[#0f0f0f] leading-snug group-hover:text-[#009270] transition-colors mb-2">
                  {leadStory.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  {leadStory.summary}
                </p>
              </div>
            </div>

            {leadStory.relatedMatch && onSelectMatchFromNews && (
              <div className="p-4 pt-0">
                <button
                  type="button"
                  onClick={() => onSelectMatchFromNews(leadStory.relatedMatch!)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#009270] hover:text-[#007056] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {pickLang(activeCode, {
                    en: 'Jump to Live Match Center →',
                    hi: 'लाइव मैच सेंटर देखें →',
                    bn: 'ম্যাচ লাইভ সেন্টারে যান →',
                    ur: 'لائیو میچ سینٹر دیکھیں →',
                    ar: 'انتقل إلى مركز المباراة →'
                  })}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Right: Secondary Stories Stack (5 cols on desktop) */}
        <div className="lg:col-span-5 space-y-3">
          {sideStories.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-[12px] border border-[#e5e7eb] p-3 hover:border-slate-300 shadow-xs transition-all flex gap-3 group"
            >
              <div className="w-24 sm:w-28 h-20 shrink-0 rounded overflow-hidden bg-slate-100 relative">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="flex-1 flex flex-col justify-between min-w-0">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#009270] truncate">
                      {item.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteNews(item.id)}
                      className="text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="Delete news item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h4 className="font-semibold text-xs text-[#0f0f0f] line-clamp-2 leading-snug group-hover:text-[#009270] transition-colors mt-0.5">
                    {item.title}
                  </h4>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-2">
                  <span>{item.author}</span>
                  <span>·</span>
                  <span>{item.timeAgo}</span>
                </div>
              </div>
            </div>
          ))}

          {/* Cricbuzz Video Highlights Box */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-3.5 rounded-[12px] border border-slate-700 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1 text-[#ffcc00]">
                <Video className="w-3.5 h-3.5" />
                {pickLang(activeCode, {
                  en: 'Cricket Master Specials',
                  hi: 'क्रिकेट मास्टर स्पेशल वीडियो',
                  bn: 'ক্রিকেট মাস্টার স্পেশাল ভিডিও',
                  ur: 'کرکٹ ماسٹر اسپیشل ویڈیوز',
                  ar: 'فيديوهات كريكيت ماستر الخاصة'
                })}
              </span>
              <span className="text-[10px] text-slate-400">HD Analysis</span>
            </div>
            <div className="flex items-center gap-2.5 p-2 bg-slate-800/80 rounded border border-slate-700 hover:bg-slate-800 transition-colors cursor-pointer">
              <PlayCircle className="w-7 h-7 text-[#ffcc00] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-slate-100 line-clamp-1">
                  Tactical Deconstruction: How Shakib navigated Siraj&apos;s reverse swing
                </p>
                <span className="text-[10px] text-slate-400">5:24 min · Post Match Wrap</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
