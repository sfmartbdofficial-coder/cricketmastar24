import React, { useState } from 'react';
import { ArrowLeft, Tv, TrendingUp } from 'lucide-react';
import { CricketMatch } from '../types/cricket';

interface MatchGraphsViewProps {
  match: CricketMatch;
  onBack: () => void;
  onOpenLiveStream: () => void;
}

export const MatchGraphsView: React.FC<MatchGraphsViewProps> = ({
  match,
  onBack,
  onOpenLiveStream
}) => {
  const [graphType, setGraphType] = useState<'worm' | 'manhattan' | 'wagon'>('worm');

  // Sample realistic over progression based on match state
  const team1Overs = [4, 11, 18, 25, 31, 39, 44, 52, 60, 67, 74, 83, 91, 99, 108, 116, 124, 133, 141, 150, 160, 169, 179, 188, 198, 207, 217, 226, 236, 245];
  const team2Overs = [6, 13, 21, 28, 36, 44, 50, 58, 66, 75, 84, 92, 100, 110, 119, 128, 136, 145, 154, 163, 172, 181, 191, 201, 210, 219, 228];

  const manhattanData = [
    { over: 36, runs: 6, wkt: false },
    { over: 37, runs: 9, wkt: false },
    { over: 38, runs: 4, wkt: true },
    { over: 39, runs: 11, wkt: false },
    { over: 40, runs: 7, wkt: false },
    { over: 41, runs: 5, wkt: true },
    { over: 42, runs: 13, wkt: false },
    { over: 43, runs: 8, wkt: false },
    { over: 44, runs: 14, wkt: false }
  ];

  const wagonZones = [
    { zone: 'Third Man', pct: 12, runs: 28, angle: -40 },
    { zone: 'Point / Cover', pct: 24, runs: 55, angle: 15 },
    { zone: 'Long Off', pct: 16, runs: 36, angle: 65 },
    { zone: 'Long On', pct: 18, runs: 41, angle: 115 },
    { zone: 'Mid Wicket', pct: 21, runs: 48, angle: 165 },
    { zone: 'Fine Leg', pct: 9, runs: 20, angle: 215 }
  ];

  const maxRuns = 260;

  return (
    <div className="p-3 sm:p-4 bg-[#e3e6e3] space-y-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-bold text-[#009270] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Live</span>
        </button>

        <button
          type="button"
          onClick={onOpenLiveStream}
          className="px-3 py-1.5 rounded bg-[#d32f2f] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Tv className="w-3.5 h-3.5" />
          <span>Live Video &amp; 3D Pitch</span>
        </button>
      </div>

      {/* Graph Type Selector */}
      <div className="bg-white rounded-[8px] border border-[#e2e5e2] p-1 flex gap-1">
        {[
          { id: 'worm', label: 'Worm Graph' },
          { id: 'manhattan', label: 'Manhattan' },
          { id: 'wagon', label: 'Wagon Wheel' }
        ].map((g) => (
          <button
            type="button"
            key={g.id}
            onClick={() => setGraphType(g.id as typeof graphType)}
            className={`flex-1 py-2 text-xs font-bold rounded transition-colors cursor-pointer ${
              graphType === g.id ? 'bg-[#009270] text-white' : 'text-[#4b5563] hover:bg-slate-50'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Worm Graph */}
      {graphType === 'worm' && (
        <div className="bg-white rounded-[10px] border border-[#e2e5e2] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0f0f0f] flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#009270]" />
              <span>Cumulative Score Comparison (Worm)</span>
            </h3>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="text-[#1d4ed8]">━ {match.team1.shortName}</span>
              <span className="text-[#009270]">━ {match.team2.shortName}</span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox="0 0 360 180" className="w-full h-48 bg-[#f9fafb] rounded border border-[#ececec]">
              {[0, 65, 130, 195, 260].map((val) => {
                const y = 160 - (val / maxRuns) * 140;
                return (
                  <g key={val}>
                    <line x1="28" y1={y} x2="345" y2={y} stroke="#e5e7eb" strokeWidth="1" />
                    <text x="4" y={y + 3} fontSize="9" fill="#6b7280">
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Team 1 line */}
              <polyline
                fill="none"
                stroke="#1d4ed8"
                strokeWidth="2.5"
                points={team1Overs
                  .map((r, i) => `${30 + (i / (team1Overs.length - 1)) * 310},${160 - (r / maxRuns) * 140}`)
                  .join(' ')}
              />

              {/* Team 2 line */}
              <polyline
                fill="none"
                stroke="#009270"
                strokeWidth="2.8"
                points={team2Overs
                  .map((r, i) => `${30 + (i / (team1Overs.length - 1)) * 310},${160 - (r / maxRuns) * 140}`)
                  .join(' ')}
              />
            </svg>
          </div>
        </div>
      )}

      {/* Manhattan Graph */}
      {graphType === 'manhattan' && (
        <div className="bg-white rounded-[10px] border border-[#e2e5e2] p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#0f0f0f]">Manhattan — Runs Per Over (Last 9 Overs)</h3>
          <div className="h-48 flex items-end justify-between gap-2 pt-4 px-2 border-b border-l border-[#e5e7eb] bg-[#f9fafb] rounded">
            {manhattanData.map((d) => (
              <div key={d.over} className="flex-1 flex flex-col items-center gap-1">
                {d.wkt && (
                  <span className="w-4 h-4 rounded-full bg-[#d32f2f] text-white text-[9px] font-bold flex items-center justify-center">
                    W
                  </span>
                )}
                <span className="text-[10px] font-bold text-[#0f0f0f] font-mono-nums">{d.runs}</span>
                <div
                  style={{ height: `${Math.max(12, d.runs * 8)}px` }}
                  className="w-full max-w-[26px] bg-[#009270] rounded-t"
                />
                <span className="text-[10px] text-[#6b7280] font-mono-nums pb-1">{d.over}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 360 Wagon Wheel */}
      {graphType === 'wagon' && (
        <div className="bg-white rounded-[10px] border border-[#e2e5e2] p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#0f0f0f]">360° Wagon Wheel Scoring Zones</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="flex justify-center">
              <svg viewBox="0 0 200 200" className="w-48 h-48">
                <circle cx="100" cy="100" r="90" fill="#15803d" stroke="#ffffff" strokeWidth="2" />
                <circle cx="100" cy="100" r="45" fill="none" stroke="#ffffff" strokeWidth="1" strokeDasharray="4 3" />
                <rect x="94" y="82" width="12" height="36" fill="#d6b384" rx="2" />
                {wagonZones.map((z) => {
                  const rad = (z.angle * Math.PI) / 180;
                  const len = 35 + z.pct * 2.1;
                  const x2 = 100 + Math.cos(rad) * len;
                  const y2 = 100 + Math.sin(rad) * len;
                  return (
                    <line
                      key={z.zone}
                      x1="100"
                      y1="100"
                      x2={x2}
                      y2={y2}
                      stroke="#ffcc00"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>
            </div>
            <div className="space-y-2 text-xs">
              {wagonZones.map((z) => (
                <div key={z.zone} className="flex items-center justify-between border-b border-[#f1f1f1] pb-1.5">
                  <span className="font-medium text-[#0f0f0f]">{z.zone}</span>
                  <span className="font-mono-nums font-bold text-[#009270]">
                    {z.runs} runs ({z.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
