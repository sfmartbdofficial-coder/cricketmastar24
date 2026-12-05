import React, { useState } from 'react';
import { ArrowLeft, Award, User } from 'lucide-react';
import { getPlayerProfile } from '../data/cricbuzzDatabase';

interface PlayerProfileModalProps {
  playerName: string | null;
  onClose: () => void;
}

export const PlayerProfileModal: React.FC<PlayerProfileModalProps> = ({ playerName, onClose }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'batting' | 'bowling'>('info');

  if (!playerName) return null;

  const profile = getPlayerProfile(playerName);
  const formats: Array<'Test' | 'ODI' | 'T20I' | 'IPL'> = ['Test', 'ODI', 'T20I', 'IPL'];

  return (
    <div className="fixed inset-0 z-[1300] bg-[#e3e6e3] overflow-y-auto flex flex-col">
      {/* Cricbuzz Green Player Header */}
      <div className="sticky top-0 z-10 bg-[#009270] text-white shadow-sm">
        <div className="h-[56px] max-w-4xl mx-auto px-3 sm:px-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-black/15 cursor-pointer"
            aria-label="Close player profile"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold truncate">{profile.name}</h2>
            <p className="text-[11px] text-emerald-100 truncate">
              {profile.flag} {profile.country} · {profile.role}
            </p>
          </div>
        </div>

        {/* Profile Sub-Tabs */}
        <div className="h-[42px] max-w-4xl mx-auto flex border-t border-white/15">
          {[
            { id: 'info', label: 'INFO' },
            { id: 'batting', label: 'BATTING' },
            { id: 'bowling', label: 'BOWLING' }
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex-1 text-xs font-bold uppercase tracking-wide border-b-[3px] transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'text-white border-white'
                  : 'text-[#b0d8c9] border-transparent hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="max-w-4xl w-full mx-auto p-3 sm:p-5 space-y-3 pb-10">
        {/* Hero Card */}
        <div className="bg-white rounded-[10px] border border-[#e2e5e2] p-4 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-[#009270]/30 flex items-center justify-center shrink-0">
            <User className="w-8 h-8 text-[#009270]" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-[#0f0f0f]">{profile.name}</h3>
            <p className="text-xs text-[#6b7280] mt-0.5">
              {profile.flag} {profile.country}
            </p>
            <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-[#374151]">
              <span>Test: <strong>{profile.iccRank.test}</strong></span>
              <span>·</span>
              <span>ODI: <strong>{profile.iccRank.odi}</strong></span>
              <span>·</span>
              <span>T20I: <strong>{profile.iccRank.t20i}</strong></span>
            </div>
          </div>
        </div>

        {activeTab === 'info' && (
          <>
            {/* Personal Information */}
            <div className="bg-white rounded-[10px] border border-[#e2e5e2] overflow-hidden">
              <div className="bg-[#f4f5f4] px-4 py-2 text-xs font-bold uppercase text-[#4b5563]">
                Personal Information
              </div>
              <div className="divide-y divide-[#ececec] text-[13px]">
                {[
                  { label: 'Born', value: profile.born },
                  { label: 'Birth Place', value: profile.birthPlace },
                  { label: 'Role', value: profile.role },
                  { label: 'Batting Style', value: profile.battingStyle },
                  { label: 'Bowling Style', value: profile.bowlingStyle }
                ].map((row) => (
                  <div key={row.label} className="px-4 py-2.5 grid grid-cols-3 gap-2">
                    <span className="text-[#6b7280]">{row.label}</span>
                    <span className="col-span-2 font-medium text-[#0f0f0f]">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Form */}
            <div className="bg-white rounded-[10px] border border-[#e2e5e2] p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#4b5563] mb-2.5">
                <Award className="w-4 h-4 text-[#009270]" />
                <span>Recent Form</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.recentForm.map((entry, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded bg-[#f4f5f4] border border-[#e2e5e2] text-xs font-bold text-[#0f0f0f] font-mono-nums"
                  >
                    {entry}
                  </span>
                ))}
              </div>
            </div>

            {/* Career Bio */}
            <div className="bg-white rounded-[10px] border border-[#e2e5e2] p-4">
              <h4 className="text-xs font-bold uppercase text-[#4b5563] mb-2">Profile</h4>
              <p className="text-[13.5px] leading-relaxed text-[#1f2937]">{profile.bio}</p>
            </div>
          </>
        )}

        {activeTab === 'batting' && (
          <div className="bg-white rounded-[10px] border border-[#e2e5e2] overflow-hidden">
            <div className="bg-[#f4f5f4] px-4 py-2.5 text-xs font-bold uppercase text-[#4b5563]">
              Batting Career Summary
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right font-mono-nums">
                <thead className="bg-[#f9fafb] text-[#6b7280] border-b border-[#ececec]">
                  <tr>
                    <th className="py-2.5 px-3 text-left font-sans">Format</th>
                    <th className="py-2.5 px-2">Mat</th>
                    <th className="py-2.5 px-2">Inn</th>
                    <th className="py-2.5 px-2">Runs</th>
                    <th className="py-2.5 px-2">HS</th>
                    <th className="py-2.5 px-2">Avg</th>
                    <th className="py-2.5 px-2">SR</th>
                    <th className="py-2.5 px-2">100</th>
                    <th className="py-2.5 px-3">50</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f1f1]">
                  {formats.map((fmt) => {
                    const row = profile.stats[fmt];
                    return (
                      <tr key={fmt}>
                        <td className="py-2.5 px-3 text-left font-sans font-bold text-[#009270]">{fmt}</td>
                        <td className="py-2.5 px-2">{row.matches}</td>
                        <td className="py-2.5 px-2">{row.innings}</td>
                        <td className="py-2.5 px-2 font-bold text-[#0f0f0f]">{row.runs}</td>
                        <td className="py-2.5 px-2">{row.highest}</td>
                        <td className="py-2.5 px-2">{row.avg}</td>
                        <td className="py-2.5 px-2">{row.sr}</td>
                        <td className="py-2.5 px-2">{row.hundreds}</td>
                        <td className="py-2.5 px-3">{row.fifties}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'bowling' && (
          <div className="bg-white rounded-[10px] border border-[#e2e5e2] overflow-hidden">
            <div className="bg-[#f4f5f4] px-4 py-2.5 text-xs font-bold uppercase text-[#4b5563]">
              Bowling Career Summary
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right font-mono-nums">
                <thead className="bg-[#f9fafb] text-[#6b7280] border-b border-[#ececec]">
                  <tr>
                    <th className="py-2.5 px-3 text-left font-sans">Format</th>
                    <th className="py-2.5 px-2">Mat</th>
                    <th className="py-2.5 px-2">Wkts</th>
                    <th className="py-2.5 px-2">Best</th>
                    <th className="py-2.5 px-3">Econ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f1f1]">
                  {formats.map((fmt) => {
                    const row = profile.stats[fmt];
                    return (
                      <tr key={fmt}>
                        <td className="py-2.5 px-3 text-left font-sans font-bold text-[#009270]">{fmt}</td>
                        <td className="py-2.5 px-2">{row.matches}</td>
                        <td className="py-2.5 px-2 font-bold text-[#0f0f0f]">{row.wickets}</td>
                        <td className="py-2.5 px-2">{row.bestBowling}</td>
                        <td className="py-2.5 px-3">{row.econ}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
