import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Search, X, ChevronRight, User, Trophy, Newspaper, Shield } from 'lucide-react';
import { CricketMatch, CricketNews } from '../types/cricket';
import { PLAYER_PROFILES, BROWSE_TEAMS_DATA, SERIES_AND_ARCHIVES } from '../data/cricbuzzDatabase';
import { t } from '../data/i18n';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  matches: CricketMatch[];
  newsList: CricketNews[];
  onSelectMatch: (matchId: string) => void;
  onSelectPlayer: (playerName: string) => void;
  onOpenTeams: () => void;
  onOpenSeries: () => void;
  onOpenNews: () => void;
  langCode?: string;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  matches,
  newsList,
  onSelectMatch,
  onSelectPlayer,
  onOpenTeams,
  onOpenSeries,
  onOpenNews,
  langCode = 'en'
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const matchedMatches = q
    ? matches.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.series.toLowerCase().includes(q) ||
          m.team1.name.toLowerCase().includes(q) ||
          m.team2.name.toLowerCase().includes(q) ||
          m.team1.shortName.toLowerCase().includes(q) ||
          m.team2.shortName.toLowerCase().includes(q)
      )
    : matches.slice(0, 3);

  const matchedPlayers = q
    ? Object.values(PLAYER_PROFILES).filter(
        (p) => p.name.toLowerCase().includes(q) || p.country.toLowerCase().includes(q)
      )
    : Object.values(PLAYER_PROFILES).slice(0, 4);

  const matchedTeams = q
    ? BROWSE_TEAMS_DATA.filter(
        (t) => t.name.toLowerCase().includes(q) || t.shortName.toLowerCase().includes(q)
      )
    : [];

  const matchedSeries = q
    ? SERIES_AND_ARCHIVES.filter((s) => s.name.toLowerCase().includes(q))
    : [];

  const matchedNews = q
    ? newsList.filter(
        (n) => n.title.toLowerCase().includes(q) || n.category.toLowerCase().includes(q)
      )
    : [];

  return (
    <div className="fixed inset-0 z-[1250] bg-[#e3e6e3] dark:bg-[#121417] flex flex-col">
      {/* Green Search Top Bar */}
      <div className="bg-[#009270] h-[56px] px-3 flex items-center gap-2 text-white shadow-sm shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-black/15 cursor-pointer"
          aria-label="Close search"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex-1 bg-white/15 rounded-lg px-3 py-1.5 flex items-center gap-2">
          <Search className="w-4 h-4 text-emerald-100 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(langCode, 'searchPlaceholder')}
            className="w-full bg-transparent text-sm text-white placeholder-emerald-100/80 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-emerald-100 hover:text-white cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Results Body */}
      <div className="flex-1 overflow-y-auto max-w-4xl w-full mx-auto p-3 sm:p-5 space-y-4">
        {/* Players */}
        {matchedPlayers.length > 0 && (
          <div className="bg-white rounded-[10px] border border-[#e2e5e2] overflow-hidden">
            <div className="bg-[#f4f5f4] px-4 py-2 text-[11px] font-bold uppercase text-[#4b5563]">
              {q ? 'Players' : 'Popular Players'}
            </div>
            <div className="divide-y divide-[#f1f1f1]">
              {matchedPlayers.map((p) => (
                <button
                  type="button"
                  key={p.name}
                  onClick={() => {
                    onClose();
                    onSelectPlayer(p.name);
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3">
                    <User className="w-4 h-4 text-[#009270]" />
                    <div>
                      <div className="text-sm font-semibold text-[#0066cc]">{p.name}</div>
                      <div className="text-[11px] text-[#6b7280]">
                        {p.flag} {p.country} · {p.role}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Matches */}
        {matchedMatches.length > 0 && (
          <div className="bg-white rounded-[10px] border border-[#e2e5e2] overflow-hidden">
            <div className="bg-[#f4f5f4] px-4 py-2 text-[11px] font-bold uppercase text-[#4b5563]">
              {q ? 'Matches' : 'Featured Matches'}
            </div>
            <div className="divide-y divide-[#f1f1f1]">
              {matchedMatches.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => {
                    onClose();
                    onSelectMatch(m.id);
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Trophy className="w-4 h-4 text-[#009270] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0f0f0f] truncate">{m.title}</div>
                      <div className="text-[11px] text-[#6b7280] truncate">{m.statusText}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Teams */}
        {matchedTeams.length > 0 && (
          <div className="bg-white rounded-[10px] border border-[#e2e5e2] overflow-hidden">
            <div className="bg-[#f4f5f4] px-4 py-2 text-[11px] font-bold uppercase text-[#4b5563]">
              Teams
            </div>
            <div className="divide-y divide-[#f1f1f1]">
              {matchedTeams.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => {
                    onClose();
                    onOpenTeams();
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3">
                    <Shield className="w-4 h-4 text-[#009270]" />
                    <span className="text-sm font-semibold text-[#0f0f0f]">
                      {t.flag} {t.name}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Series */}
        {matchedSeries.length > 0 && (
          <div className="bg-white rounded-[10px] border border-[#e2e5e2] overflow-hidden">
            <div className="bg-[#f4f5f4] px-4 py-2 text-[11px] font-bold uppercase text-[#4b5563]">
              Series &amp; Archives
            </div>
            <div className="divide-y divide-[#f1f1f1]">
              {matchedSeries.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => {
                    onClose();
                    onOpenSeries();
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 cursor-pointer text-left"
                >
                  <div className="text-sm font-semibold text-[#0f0f0f]">{s.name}</div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* News */}
        {matchedNews.length > 0 && (
          <div className="bg-white rounded-[10px] border border-[#e2e5e2] overflow-hidden">
            <div className="bg-[#f4f5f4] px-4 py-2 text-[11px] font-bold uppercase text-[#4b5563]">
              News &amp; Editorials
            </div>
            <div className="divide-y divide-[#f1f1f1]">
              {matchedNews.map((n) => (
                <button
                  type="button"
                  key={n.id}
                  onClick={() => {
                    onClose();
                    onOpenNews();
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Newspaper className="w-4 h-4 text-[#009270] shrink-0" />
                    <span className="text-xs font-semibold text-[#0f0f0f] truncate">{n.title}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
