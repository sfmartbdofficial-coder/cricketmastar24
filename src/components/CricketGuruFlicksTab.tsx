import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { FeaturedVideoItem } from './CricketGuruHome';
import { CricketMatch, CricketNews } from '../types/cricket';

interface CricketGuruFlicksTabProps {
  featuredVideos: FeaturedVideoItem[];
  newsList: CricketNews[];
  matches: CricketMatch[];
  onOpenMatchVideo: (matchId: string) => void;
}

const CricketStumpsEmptyGraphic: React.FC = () => (
  <svg
    viewBox="0 0 120 120"
    className="w-24 h-24 mx-auto text-[#4b5563] dark:text-slate-500"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="60" cy="60" r="46" className="fill-[#eceef2] dark:fill-slate-800/70" />
    <path d="M45 34L42 88" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M60 32V88" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M75 34L78 88" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M40 24L54 27" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M66 27L80 24" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="60" cy="80" r="8" fill="#b91c1c" />
    <path d="M55 75L65 85" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const CricketGuruFlicksTab: React.FC<CricketGuruFlicksTabProps> = ({
  featuredVideos,
  newsList,
  matches,
  onOpenMatchVideo
}) => {
  const [subTab, setSubTab] = useState<'videos' | 'shorts'>('videos');

  const shortsItems = [
    ...featuredVideos.map((v) => ({
      id: `short-${v.id}`,
      matchId: v.matchId,
      title: v.title,
      tag: v.show,
      duration: v.duration,
      image: v.image
    })),
    ...newsList.slice(0, 3).map((n, idx) => ({
      id: `short-news-${n.id}`,
      matchId: n.relatedMatch || matches[idx]?.id || matches[0]?.id || 'ban-ind-2nd-odi-2026',
      title: n.title,
      tag: n.category,
      duration: '00:58',
      image: n.imageUrl
    }))
  ];

  return (
    <div className="min-h-full bg-[#f4f5f7] dark:bg-[#121417] pb-6">
      {/* Top Centered Underline Tabs: Videos | Shorts */}
      <div className="sticky top-0 z-20 bg-[#f4f5f7]/95 dark:bg-[#121417]/95 backdrop-blur-xs border-b border-[#e5e7eb] dark:border-slate-800 pt-2">
        <div className="max-w-md mx-auto flex items-center justify-center gap-10">
          <button
            type="button"
            onClick={() => setSubTab('videos')}
            className={`pb-2.5 px-3 text-[15px] font-semibold transition-colors cursor-pointer relative ${
              subTab === 'videos'
                ? 'text-[#111827] dark:text-white border-b-[2.5px] border-[#111827] dark:border-white -mb-[1px]'
                : 'text-[#6b7280] dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            Videos
          </button>

          <button
            type="button"
            onClick={() => setSubTab('shorts')}
            className={`pb-2.5 px-3 text-[15px] font-semibold transition-colors cursor-pointer relative ${
              subTab === 'shorts'
                ? 'text-[#111827] dark:text-white border-b-[2.5px] border-[#111827] dark:border-white -mb-[1px]'
                : 'text-[#6b7280] dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            Shorts
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="px-3.5 sm:px-6 pt-4 max-w-5xl mx-auto">
        {subTab === 'videos' ? (
          featuredVideos.length === 0 ? (
            <div className="py-24 text-center">
              <CricketStumpsEmptyGraphic />
              <p className="mt-4 text-[16px] font-medium text-[#111827] dark:text-slate-200">
                No Videos Found
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {featuredVideos.map((vid) => (
                <div
                  key={vid.id}
                  onClick={() => onOpenMatchVideo(vid.matchId)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenMatchVideo(vid.matchId);
                    }
                  }}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-[#eaecf0] dark:border-slate-800 overflow-hidden shadow-[0_1px_6px_rgba(15,23,42,0.04)] cursor-pointer group"
                >
                  <div className="relative h-44 bg-slate-900 overflow-hidden">
                    <img
                      src={vid.image}
                      alt={vid.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full bg-black/65 text-white flex items-center justify-center shadow-md">
                        <Play className="w-5 h-5 fill-white ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute top-2.5 left-2.5 bg-[#111827]/80 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                      {vid.show}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 bg-black/75 text-white text-[11px] font-mono-nums px-2 py-0.5 rounded">
                      {vid.duration}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <h3 className="text-[13.5px] font-bold text-[#111827] dark:text-white line-clamp-2 leading-snug">
                      {vid.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {shortsItems.map((item) => (
              <div
                key={item.id}
                onClick={() => onOpenMatchVideo(item.matchId)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenMatchVideo(item.matchId);
                  }
                }}
                className="aspect-[3/4] rounded-2xl overflow-hidden bg-slate-900 relative shadow-sm cursor-pointer group"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-between p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-white bg-black/50 px-1.5 py-0.5 rounded truncate max-w-[90px]">
                      {item.tag}
                    </span>
                    <span className="w-7 h-7 rounded-full bg-black/55 text-white flex items-center justify-center">
                      <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                    </span>
                  </div>
                  <p className="text-xs font-bold text-white line-clamp-2 leading-snug">
                    {item.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
