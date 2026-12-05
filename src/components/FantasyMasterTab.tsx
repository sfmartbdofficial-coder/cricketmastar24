import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, ShieldCheck, Flame, CheckCircle, Plus, Trash2, Award } from 'lucide-react';
import { CricketMatch, FantasyPlayer } from '../types/cricket';

interface FantasyMasterTabProps {
  match: CricketMatch;
  lang: 'en' | 'bn';
}

export const FantasyMasterTab: React.FC<FantasyMasterTabProps> = ({ match, lang }) => {
  const fantasy = match.fantasy;
  const expertPlayers = fantasy.expertTeam;

  // State for interactive user-created fantasy team
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>(
    expertPlayers.slice(0, 8).map((p) => p.id)
  );
  const [captainId, setCaptainId] = useState<string>(
    expertPlayers.find((p) => p.isCaptainPick)?.id || (expertPlayers[0]?.id || '')
  );
  const [viceCaptainId, setViceCaptainId] = useState<string>(
    expertPlayers.find((p) => p.isViceCaptainPick)?.id || (expertPlayers[1]?.id || '')
  );
  const [teamSaved, setTeamSaved] = useState(false);
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'WK' | 'BAT' | 'AR' | 'BOWL'>('ALL');

  const selectedPlayers = expertPlayers.filter((p) => selectedPlayerIds.includes(p.id));
  const totalCreditsUsed = selectedPlayers.reduce((sum, p) => sum + p.credits, 0);
  const creditsRemaining = Math.max(0, 100 - totalCreditsUsed);

  const togglePlayerSelection = (playerId: string) => {
    if (selectedPlayerIds.includes(playerId)) {
      setSelectedPlayerIds(selectedPlayerIds.filter((id) => id !== playerId));
      if (captainId === playerId) setCaptainId('');
      if (viceCaptainId === playerId) setViceCaptainId('');
      setTeamSaved(false);
    } else {
      if (selectedPlayerIds.length >= 11) {
        return;
      }
      setSelectedPlayerIds([...selectedPlayerIds, playerId]);
      setTeamSaved(false);
    }
  };

  const handleSaveFantasyTeam = () => {
    if (selectedPlayerIds.length !== 11) {
      return;
    }
    if (!captainId || !viceCaptainId) {
      return;
    }
    setTeamSaved(true);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const filteredPlayers = roleFilter === 'ALL'
    ? expertPlayers
    : expertPlayers.filter((p) => p.role === roleFilter);

  return (
    <div className="space-y-4">
      {/* Fantasy Master Luxury Banner */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#091528] via-[#0e213d] to-[#091528] border border-[#d4af37]/40 p-4 sm:p-5 text-white shadow-md">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#996515] via-[#ffd700] to-[#ffe58f] p-0.5 shadow-md flex items-center justify-center shrink-0">
              <div className="w-full h-full rounded-full bg-[#091528] flex items-center justify-center">
                <Trophy className="w-6 h-6 text-[#ffd700]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-white tracking-wide">
                  {lang === 'bn' ? 'ফ্যান্টাসি মাস্টার প্রো' : 'Fantasy Master Pro'}
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-[#d4af37] text-slate-950">
                  {lang === 'bn' ? 'এক্সপার্ট ১১' : 'EXPERT 11'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {lang === 'bn'
                  ? 'উইনিং ফ্যান্টাসি দল, পিচ রিপোর্ট ও অধিনায়ক বাছাই'
                  : 'Winning Fantasy combinations, ground pitch conditions & differential picks'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            <div className="text-right">
              <span className="text-[11px] text-slate-400 block">{lang === 'bn' ? 'গড় স্কোর' : 'Avg Par Score'}</span>
              <span className="font-score text-xl font-bold text-[#ffd700] font-mono-nums">
                {fantasy.averageScore}
              </span>
            </div>
            <div className="h-8 w-px bg-slate-700"></div>
            <div className="text-right">
              <span className="text-[11px] text-slate-400 block">{lang === 'bn' ? 'অনুকূল' : 'Pitch Favors'}</span>
              <span className="text-xs font-bold text-emerald-400">
                {fantasy.bestSuitedFor}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Pitch & Ground Conditions Card */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
        <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#009270]" />
          {lang === 'bn' ? 'পিচ ও ম্যাচ কন্ডিশন অ্যানালাইসিস' : 'Pitch & Ground Condition Analysis'}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded border border-slate-200">
            <span className="font-semibold text-slate-900 block mb-1">
              {lang === 'bn' ? 'পিচ রিপোর্ট:' : 'Pitch Report:'}
            </span>
            <p className="text-slate-600 leading-relaxed">{fantasy.pitchReport}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded border border-slate-200">
            <span className="font-semibold text-slate-900 block mb-1">
              {lang === 'bn' ? 'আবহাওয়া ও শিশির:' : 'Weather & Dew Factor:'}
            </span>
            <p className="text-slate-600 leading-relaxed">{fantasy.weatherReport}</p>
          </div>
        </div>

        {/* Top Captain & Vice Captain Recommendations */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-500" />
            <span className="font-bold text-slate-700">{lang === 'bn' ? 'সেরা অধিনায়ক বাছাই:' : 'Best Captain Picks:'}</span>
            <span className="font-medium text-slate-900">{fantasy.captainChoices.join(' • ')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Award className="w-4 h-4 text-purple-600" />
            <span className="font-bold text-slate-700">{lang === 'bn' ? 'সহ-অধিনায়ক বাছাই:' : 'Vice-Captain:'}</span>
            <span className="font-medium text-slate-900">{fantasy.viceCaptainChoices.join(' • ')}</span>
          </div>
        </div>
      </div>

      {/* Interactive Fantasy 11 Team Builder */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
        {/* Builder Header Bar */}
        <div className="p-4 bg-[#009270] text-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-bold text-sm flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-[#ffd700]" />
              {lang === 'bn' ? 'আপনার ফ্যান্টাসি ১১ ড্রিম টিম তৈরি করুন' : 'Build Your Fantasy Master 11'}
            </h4>
            <p className="text-[11px] text-emerald-100">
              {lang === 'bn'
                ? '১১ জন খেলোয়াড় নির্বাচন করুন • ১০০ ক্রেডিটের মধ্যে'
                : 'Select 11 players within 100 Credits & assign Captain (2x) / VC (1.5x)'}
            </p>
          </div>

          {/* Credits & Squad Count */}
          <div className="flex items-center gap-3 bg-[#007056] px-3 py-1.5 rounded-lg border border-emerald-400/30 text-xs font-mono-nums">
            <div>
              <span className="text-[10px] text-emerald-200 block">{lang === 'bn' ? 'খেলোয়াড়' : 'Players'}</span>
              <span className="font-bold text-white text-sm">
                {selectedPlayerIds.length}/11
              </span>
            </div>
            <div className="h-6 w-px bg-emerald-600"></div>
            <div>
              <span className="text-[10px] text-emerald-200 block">{lang === 'bn' ? 'ক্রেডিট বাকি' : 'Credits Left'}</span>
              <span className={`font-bold text-sm ${creditsRemaining < 0 ? 'text-red-300' : 'text-[#ffd700]'}`}>
                {creditsRemaining.toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        {/* Role Filter Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-3 py-2 gap-1 overflow-x-auto no-scrollbar">
          {(['ALL', 'WK', 'BAT', 'AR', 'BOWL'] as const).map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                roleFilter === role
                  ? 'bg-[#009270] text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {role === 'ALL' ? (lang === 'bn' ? 'সকল' : 'ALL') : role}
            </button>
          ))}
        </div>

        {/* Player Roster Grid */}
        <div className="p-3 divide-y divide-slate-100 max-h-[420px] overflow-y-auto thin-scrollbar">
          {filteredPlayers.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              {lang === 'bn' ? 'এই ক্যাটাগরিতে কোনো খেলোয়াড় নেই।' : 'No players available in this category.'}
            </div>
          ) : (
            filteredPlayers.map((player) => {
              const isSelected = selectedPlayerIds.includes(player.id);
              const isCap = captainId === player.id;
              const isVC = viceCaptainId === player.id;

              return (
                <div
                  key={player.id}
                  className={`py-2.5 px-3 flex items-center justify-between gap-2 rounded transition-colors ${
                    isSelected ? 'bg-emerald-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => togglePlayerSelection(player.id)}
                      className={`w-6 h-6 rounded flex items-center justify-center border transition-all ${
                        isSelected
                          ? 'bg-[#009270] border-[#009270] text-white'
                          : 'border-slate-300 hover:border-slate-400 bg-white'
                      }`}
                      title={isSelected ? 'Remove from team' : 'Add to team'}
                    >
                      {isSelected ? <CheckCircle className="w-4 h-4" /> : <Plus className="w-3.5 h-3.5 text-slate-500" />}
                    </button>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-slate-900">{player.name}</span>
                        <span className="text-[10px] font-semibold px-1 py-0.2 bg-slate-200 text-slate-700 rounded">
                          {player.team} • {player.role}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{player.analysis}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                    {/* Credits */}
                    <div className="text-right">
                      <span className="text-[11px] font-bold text-slate-800 font-mono-nums">
                        {player.credits} Cr
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        {player.selPct}% {lang === 'bn' ? 'বাছাই' : 'sel'}
                      </span>
                    </div>

                    {/* Captain & VC Assignment Buttons (Enabled if player is selected) */}
                    {isSelected && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            if (viceCaptainId === player.id) setViceCaptainId('');
                            setCaptainId(isCap ? '' : player.id);
                          }}
                          className={`w-6 h-6 rounded text-[10px] font-extrabold flex items-center justify-center border transition-colors ${
                            isCap
                              ? 'bg-amber-500 border-amber-600 text-slate-950 font-black shadow-xs'
                              : 'bg-white border-slate-300 text-slate-600 hover:border-amber-400'
                          }`}
                          title="Make Captain (2x points)"
                        >
                          C
                        </button>
                        <button
                          onClick={() => {
                            if (captainId === player.id) setCaptainId('');
                            setViceCaptainId(isVC ? '' : player.id);
                          }}
                          className={`w-6 h-6 rounded text-[10px] font-extrabold flex items-center justify-center border transition-colors ${
                            isVC
                              ? 'bg-purple-600 border-purple-700 text-white font-black shadow-xs'
                              : 'bg-white border-slate-300 text-slate-600 hover:border-purple-400'
                          }`}
                          title="Make Vice-Captain (1.5x points)"
                        >
                          VC
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Builder Footer / Action Bar */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            {captainId && (
              <span className="flex items-center gap-1 bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-semibold">
                👑 C: {expertPlayers.find((p) => p.id === captainId)?.name}
              </span>
            )}
            {viceCaptainId && (
              <span className="flex items-center gap-1 bg-purple-100 text-purple-900 px-2 py-0.5 rounded font-semibold">
                ⭐ VC: {expertPlayers.find((p) => p.id === viceCaptainId)?.name}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSelectedPlayerIds([]);
                setCaptainId('');
                setViceCaptainId('');
                setTeamSaved(false);
              }}
              className="px-3 py-1.5 text-xs text-slate-600 hover:text-red-600 font-semibold flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'মুছে ফেলুন' : 'Reset'}
            </button>

            <button
              onClick={handleSaveFantasyTeam}
              disabled={selectedPlayerIds.length !== 11 || !captainId || !viceCaptainId}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                selectedPlayerIds.length === 11 && captainId && viceCaptainId
                  ? 'bg-[#009270] hover:bg-[#007c5e] text-white shadow-sm'
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              {teamSaved
                ? (lang === 'bn' ? 'ফ্যান্টাসি টিম সংরক্ষিত!' : 'Team Locked & Saved!')
                : (lang === 'bn' ? 'ফ্যান্টাসি ১১ সেভ করুন' : 'Lock Fantasy 11')}
            </button>
          </div>
        </div>

        {/* Status notification */}
        {selectedPlayerIds.length !== 11 && (
          <div className="p-2 bg-amber-50 text-amber-800 text-[11px] text-center border-t border-amber-200">
            {lang === 'bn'
              ? `দলে আরও ${11 - selectedPlayerIds.length} জন খেলোয়াড় যোগ করতে হবে`
              : `Pick ${11 - selectedPlayerIds.length} more players to complete your 11`}
          </div>
        )}
      </div>
    </div>
  );
};
