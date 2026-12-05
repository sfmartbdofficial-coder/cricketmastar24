import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2, 
  Tv, 
  Radio, 
  MessageSquare, 
  Send, 
  Flame, 
  ThumbsUp, 
  Compass, 
  Eye, 
  Sparkles, 
  CheckCircle2, 
  Layers,
  ChevronDown
} from 'lucide-react';
import { CricketMatch } from '../types/cricket';
import { cricketAudio } from '../utils/audio';

interface LiveBroadcastPlayerProps {
  match: CricketMatch;
  lang: 'en' | 'bn';
  onSimulateBall: (matchId: string) => void;
  isAutoSimulating: boolean;
  onToggleAutoSimulation: () => void;
  onClose?: () => void;
}

interface ChatMessage {
  id: string;
  user: string;
  text: string;
  team: string;
  time: string;
  isUser?: boolean;
}

export const LiveBroadcastPlayer: React.FC<LiveBroadcastPlayerProps> = ({
  match,
  lang,
  onSimulateBall,
  isAutoSimulating,
  onToggleAutoSimulation,
  onClose
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [broadcastMode, setBroadcastMode] = useState<'video' | 'pitch' | 'wagon'>('video');
  const [serverChannel, setServerChannel] = useState<'t-sports' | 'star-sports' | 'cricbuzz-tv'>('t-sports');
  const [audioStream, setAudioStream] = useState<'bn' | 'en'>('bn');
  const [streamQuality, setStreamQuality] = useState<'1080p' | '720p' | 'Auto'>('1080p');
  const [viewerCount, setViewerCount] = useState<number>(248190);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: '1', user: 'Tanvir Ahmed', text: 'সাকিব ভাই আজকে ম্যাচ জিতিয়ে ফিরবে ইনশাআল্লাহ! 🔥', team: 'BAN', time: '12:04' },
    { id: '2', user: 'Rahul Sharma', text: 'Siraj needs to bowl outside off stump with reverse swing', team: 'IND', time: '12:05' },
    { id: '3', user: 'Mehedi Hasan', text: 'তৌহিদ হৃদয়ের সেই ছক্কাটা অবিশ্বাস্য ছিল! 😍🇧🇩', team: 'BAN', time: '12:05' },
    { id: '4', user: 'Aakash Chopra', text: 'Mirpur dew is kicking in, ball is sliding nicely on the bat', team: 'IND', time: '12:06' },
    { id: '5', user: 'CricketFan99', text: 'Who is taking the final over? Bumrah or Siraj?', team: 'IND', time: '12:06' }
  ]);
  const [userComment, setUserComment] = useState<string>('');
  const [reactions, setReactions] = useState<{ id: string; emoji: string; x: number }[]>([]);
  const [pollVoted, setPollVoted] = useState<string | null>(null);
  const [pollVotes, setPollVotes] = useState({ team1: 28, team2: 72 });
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Live viewers fluctuation
  useEffect(() => {
    const timer = setInterval(() => {
      setViewerCount((prev) => prev + Math.floor(Math.random() * 21) - 10);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSendComment = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userComment.trim()) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      user: lang === 'bn' ? 'আপনি (ইউজার)' : 'You',
      text: userComment,
      team: match.team2.shortName,
      time: 'Just now',
      isUser: true
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setUserComment('');
    triggerReaction('🏏');
  };

  const triggerReaction = (emoji: string) => {
    const newReaction = {
      id: Date.now().toString() + Math.random(),
      emoji,
      x: 60 + Math.random() * 30
    };
    setReactions((prev) => [...prev.slice(-8), newReaction]);
    setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== newReaction.id));
    }, 2000);
  };

  const toggleFullscreen = () => {
    if (!videoContainerRef.current) return;
    if (!document.fullscreenElement) {
      videoContainerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleVote = (team: 'team1' | 'team2') => {
    if (pollVoted) return;
    setPollVoted(team);
    setPollVotes((prev) => ({
      ...prev,
      [team]: prev[team] + 1
    }));
  };

  return (
    <div 
      ref={videoContainerRef}
      className="bg-[#0b1320] text-white rounded-xl border border-slate-700 overflow-hidden shadow-2xl relative mb-6"
    >
      {/* 1. Broadcast Top Bar */}
      <div className="bg-[#060c17] px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {/* Channel Logo / Server selector */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-600/90 text-white font-black text-xs rounded tracking-wider shadow-sm">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
            <span>
              {serverChannel === 't-sports' && 'T SPORTS HD'}
              {serverChannel === 'star-sports' && 'STAR SPORTS 1 HD'}
              {serverChannel === 'cricbuzz-tv' && 'CRICBUZZ LIVE'}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-300">
            <span className="font-semibold text-slate-100">{match.title}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-400">{match.venue.split(',')[0]}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Live Viewers count */}
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono-nums">
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-bold">{viewerCount.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 hidden sm:inline">
              {lang === 'bn' ? 'সরাসরি দেখছেন' : 'watching'}
            </span>
          </div>

          {/* Broadcast Server Selector */}
          <div className="relative">
            <select
              value={serverChannel}
              onChange={(e) => setServerChannel(e.target.value as any)}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-[#009270]"
            >
              <option value="t-sports">📺 Server 1 (T Sports)</option>
              <option value="star-sports">📺 Server 2 (Star Sports)</option>
              <option value="cricbuzz-tv">📺 Server 3 (Cricbuzz Stream)</option>
            </select>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded"
              title="Close Player"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* 2. Main Player & Fan Interaction Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        
        {/* Left 8/9 Columns: Video Feed & 3D Pitch View */}
        <div className="lg:col-span-8 xl:col-span-8 relative bg-black flex flex-col justify-between overflow-hidden min-h-[360px] sm:min-h-[440px]">
          
          {/* Main Visualizer Area */}
          <div className="relative w-full h-full flex-1 overflow-hidden flex items-center justify-center">
            
            {/* Mode A: TV Video Broadcast Feed */}
            {broadcastMode === 'video' && (
              <div className="relative w-full h-full min-h-[320px] sm:min-h-[400px]">
                {/* Background Match Image with High-Production Broadcast feel */}
                <img
                  src="/src/assets/images/cricket_match_action_1792264262714.jpg"
                  alt="Live cricket match"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover select-none"
                />

                {/* Broadcast Dark Gradient Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/60 pointer-events-none"></div>

                {/* Top Corner Watermark & Speed Radar */}
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <div className="bg-black/70 backdrop-blur-md px-2.5 py-1 rounded border border-white/10 flex items-center gap-2 text-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span className="font-mono font-bold text-amber-400">144.8 KPH</span>
                    <span className="text-[10px] text-slate-300">Fast Inswinger</span>
                  </div>
                </div>

                <div className="absolute top-4 right-4 flex items-center gap-2">
                  <div className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded border border-white/10 text-xs font-bold text-slate-200">
                    {audioStream === 'bn' ? '🎙️ বাংলা ধারাভাষ্য' : '🎙️ English Commentary'}
                  </div>
                </div>

                {/* Floating Flying Emoji Reactions */}
                <div className="absolute bottom-20 right-6 pointer-events-none flex flex-col items-end space-y-2 z-20">
                  {reactions.map((r) => (
                    <div
                      key={r.id}
                      className="text-2xl animate-bounce transition-all duration-1000 opacity-90"
                    >
                      {r.emoji}
                    </div>
                  ))}
                </div>

                {/* Center Replay / Play Indicator */}
                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                    <button
                      onClick={() => setIsPlaying(true)}
                      className="w-16 h-16 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md flex items-center justify-center border border-white/40 text-white transition-transform hover:scale-110"
                    >
                      <Play className="w-8 h-8 fill-white ml-1" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mode B: 3D Hawk-Eye Pitch Map Visualizer */}
            {broadcastMode === 'pitch' && (
              <div className="w-full h-full min-h-[380px] p-6 bg-gradient-to-b from-[#0a231b] to-[#040e0b] flex flex-col items-center justify-center relative">
                <div className="text-center mb-4">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#009270] text-white uppercase tracking-wider">
                    {lang === 'bn' ? '৩ডি হক-আই পিচ ম্যাপ' : 'Hawk-Eye 3D Pitch Tracker'}
                  </span>
                  <p className="text-xs text-slate-300 mt-1">
                    {match.activeBowlers[0]?.name || 'Bowler'} • {lang === 'bn' ? 'চলতি ওভারের লেন্থ বিশ্লেষণ' : 'Length analysis this over'}
                  </p>
                </div>

                {/* Pitch Graphic Representation */}
                <div className="relative w-72 sm:w-80 h-72 rounded-lg bg-[#b08d57] border-4 border-amber-900/60 shadow-inner flex flex-col justify-between p-3 overflow-hidden">
                  {/* Crease lines */}
                  <div className="w-full h-1 bg-white/90 shadow-sm"></div>
                  
                  {/* Length zones */}
                  <div className="absolute top-8 left-0 right-0 h-14 bg-red-600/20 border-b border-dashed border-red-400 flex items-center justify-center text-[10px] font-bold text-red-200">
                    YORKER ZONE
                  </div>
                  <div className="absolute top-22 left-0 right-0 h-18 bg-emerald-600/20 border-b border-dashed border-emerald-400 flex items-center justify-center text-[10px] font-bold text-emerald-200">
                    FULL & GOOD LENGTH
                  </div>
                  <div className="absolute top-40 left-0 right-0 h-20 bg-amber-600/20 border-b border-dashed border-amber-400 flex items-center justify-center text-[10px] font-bold text-amber-200">
                    SHORT PITCH
                  </div>

                  {/* Ball impact markers */}
                  <div className="absolute top-12 left-32 w-5 h-5 rounded-full bg-red-500 border-2 border-white shadow-lg flex items-center justify-center text-[9px] font-black animate-pulse">
                    W
                  </div>
                  <div className="absolute top-26 left-24 w-5 h-5 rounded-full bg-[#009270] border-2 border-white shadow-lg flex items-center justify-center text-[9px] font-black">
                    4
                  </div>
                  <div className="absolute top-48 left-40 w-5 h-5 rounded-full bg-purple-600 border-2 border-white shadow-lg flex items-center justify-center text-[9px] font-black">
                    6
                  </div>
                  <div className="absolute top-28 left-44 w-4 h-4 rounded-full bg-slate-100 text-slate-900 border border-slate-700 flex items-center justify-center text-[9px] font-bold">
                    1
                  </div>
                  <div className="absolute top-30 left-20 w-4 h-4 rounded-full bg-slate-100 text-slate-900 border border-slate-700 flex items-center justify-center text-[9px] font-bold">
                    2
                  </div>

                  {/* Stumps at batting end */}
                  <div className="w-full flex justify-center gap-1.5 pb-1">
                    <div className="w-1.5 h-6 bg-amber-100 rounded-t"></div>
                    <div className="w-1.5 h-6 bg-amber-100 rounded-t"></div>
                    <div className="w-1.5 h-6 bg-amber-100 rounded-t"></div>
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-3 text-xs text-slate-300">
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-500"></span> Yorker</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#009270]"></span> Good Length</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-amber-500"></span> Short</span>
                </div>
              </div>
            )}

            {/* Mode C: Wagon Wheel 360 Ground View */}
            {broadcastMode === 'wagon' && (
              <div className="w-full h-full min-h-[380px] p-6 bg-gradient-to-b from-[#081e28] to-[#030d12] flex flex-col items-center justify-center relative">
                <div className="text-center mb-3">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#ffd700] text-slate-950 uppercase tracking-wider">
                    {lang === 'bn' ? 'ওয়াগন হুইল ৩৬০° শট ম্যাপ' : 'Wagon Wheel 360° Shot Map'}
                  </span>
                  <p className="text-xs text-slate-300 mt-1">
                    {match.activeBatsmen[0]?.name || 'Batsman'} ({match.activeBatsmen[0]?.runs} runs)
                  </p>
                </div>

                {/* 360 Oval Ground */}
                <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full border-2 border-emerald-500/50 bg-[#0d3322] flex items-center justify-center shadow-2xl">
                  {/* Pitch in center */}
                  <div className="w-6 h-16 bg-[#b08d57] rounded-sm border border-amber-900/60 z-10"></div>
                  
                  {/* 30 yard circle */}
                  <div className="absolute w-36 h-36 rounded-full border border-dashed border-emerald-400/40"></div>

                  {/* SVG Shot Lines from pitch */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    {/* Six over long-on */}
                    <line x1="50%" y1="50%" x2="78%" y2="12%" stroke="#a855f7" strokeWidth="3" strokeDasharray="4" />
                    {/* Four through cover */}
                    <line x1="50%" y1="50%" x2="15%" y2="35%" stroke="#009270" strokeWidth="2.5" />
                    {/* Four square leg */}
                    <line x1="50%" y1="50%" x2="88%" y2="65%" stroke="#009270" strokeWidth="2.5" />
                    {/* Singles */}
                    <line x1="50%" y1="50%" x2="35%" y2="80%" stroke="#94a3b8" strokeWidth="1.5" />
                    <line x1="50%" y1="50%" x2="65%" y2="85%" stroke="#94a3b8" strokeWidth="1.5" />
                  </svg>

                  {/* Field Positions */}
                  <span className="absolute top-2 text-[10px] text-emerald-300 font-bold">Long-Off</span>
                  <span className="absolute bottom-2 text-[10px] text-emerald-300 font-bold">Third Man</span>
                  <span className="absolute left-2 text-[10px] text-emerald-300 font-bold">Extra Cover</span>
                  <span className="absolute right-2 text-[10px] text-emerald-300 font-bold">Square Leg</span>
                </div>

                <div className="flex items-center gap-4 mt-3 text-xs text-slate-300">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> 6s (ছক্কা)</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#009270]"></span> 4s (চার)</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> 1s/2s (রান)</span>
                </div>
              </div>
            )}

            {/* TV Broadcast Score Lower-Third Banner (Permanent & Authentic) */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent p-3 pt-6 z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/20 pt-2">
                
                {/* Team & Score */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 bg-red-600 text-white px-2 py-0.5 rounded font-black text-xs">
                    <span>LIVE</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{match.team2.flag}</span>
                      <span className="font-extrabold text-base sm:text-lg text-white font-mono-nums tracking-tight">
                        {match.team2.shortName} {match.team2.score}
                      </span>
                      <span className="text-xs text-slate-300 font-mono-nums">
                        ({match.team2.overs} ov)
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-300 font-semibold line-clamp-1">
                      {match.statusText}
                    </p>
                  </div>
                </div>

                {/* Active Striker & Bowler on TV bar */}
                <div className="flex items-center gap-4 text-xs font-mono-nums">
                  {match.activeBatsmen[0] && (
                    <div className="bg-white/10 px-2.5 py-1 rounded border border-white/10">
                      <span className="text-[#ffd700] font-bold">
                        {match.activeBatsmen[0].name}*
                      </span>{' '}
                      <span className="text-white font-bold">
                        {match.activeBatsmen[0].runs}
                      </span>
                      <span className="text-slate-400 text-[10px]">
                        ({match.activeBatsmen[0].balls})
                      </span>
                    </div>
                  )}

                  {match.activeBowlers[0] && (
                    <div className="hidden sm:block bg-white/10 px-2.5 py-1 rounded border border-white/10">
                      <span className="text-slate-200">
                        {match.activeBowlers[0].name}
                      </span>{' '}
                      <span className="text-[#00e676] font-bold">
                        {match.activeBowlers[0].wickets}/{match.activeBowlers[0].runs}
                      </span>
                    </div>
                  )}
                </div>

              </div>
            </div>

          </div>

          {/* Broadcast Bottom Control Bar */}
          <div className="bg-[#07111e] px-4 py-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            
            {/* Play/Pause & Live Delivery Simulator trigger */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-1.5 rounded hover:bg-slate-800 text-slate-200"
                title={isPlaying ? 'Pause broadcast' : 'Play broadcast'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-1.5 rounded hover:bg-slate-800 text-slate-200"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-slate-200" />}
              </button>

              <button
                onClick={onToggleAutoSimulation}
                className={`px-2.5 py-1 rounded text-xs font-bold transition-colors ${
                  isAutoSimulating
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-[#009270] hover:bg-[#007a5d] text-white'
                }`}
                title="Live ball simulation"
              >
                {isAutoSimulating
                  ? (lang === 'bn' ? '⏸ লাইভ স্ট্রিম চলছে' : '⏸ Stream Running')
                  : (lang === 'bn' ? '▶ লাইভ স্ট্রিম অন' : '▶ Start Live')}
              </button>

              <button
                onClick={() => onSimulateBall(match.id)}
                className="px-2.5 py-1 rounded text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
              >
                {lang === 'bn' ? 'পরের বল ডেলিভারি' : 'Next Ball'}
              </button>
            </div>

            {/* Visualizer Mode Switchers (TV, 3D Hawk-Eye, Wagon Wheel) */}
            <div className="flex items-center gap-1 bg-slate-800/90 p-1 rounded-lg border border-slate-700">
              <button
                onClick={() => setBroadcastMode('video')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors flex items-center gap-1 ${
                  broadcastMode === 'video' ? 'bg-[#009270] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Tv className="w-3 h-3" />
                {lang === 'bn' ? 'টিভি স্ট্রিম' : 'TV Feed'}
              </button>

              <button
                onClick={() => setBroadcastMode('pitch')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors flex items-center gap-1 ${
                  broadcastMode === 'pitch' ? 'bg-[#009270] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Compass className="w-3 h-3" />
                {lang === 'bn' ? '৩ডি পিচ' : '3D Pitch'}
              </button>

              <button
                onClick={() => setBroadcastMode('wagon')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors flex items-center gap-1 ${
                  broadcastMode === 'wagon' ? 'bg-[#009270] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="w-3 h-3" />
                {lang === 'bn' ? 'ওয়াগন হুইল' : 'Wagon Wheel'}
              </button>
            </div>

            {/* Quality & Fullscreen */}
            <div className="flex items-center gap-2">
              <select
                value={streamQuality}
                onChange={(e) => setStreamQuality(e.target.value as any)}
                className="bg-slate-800 border border-slate-700 text-slate-300 text-[11px] rounded px-1.5 py-0.5"
              >
                <option value="1080p">1080p 60fps</option>
                <option value="720p">720p HD</option>
                <option value="Auto">Auto</option>
              </select>

              <button
                onClick={toggleFullscreen}
                className="p-1 rounded hover:bg-slate-800 text-slate-300"
                title="Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>

          </div>
        </div>

        {/* Right 4 Columns: Live Fan Chat & Interactive Reactions */}
        <div className="lg:col-span-4 xl:col-span-4 bg-[#08121f] border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col justify-between h-[360px] sm:h-[480px]">
          
          {/* Fan Room Header */}
          <div className="p-3 bg-[#050c14] border-b border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-[#ffd700]" />
              <span className="font-bold text-slate-100">
                {lang === 'bn' ? 'লাইভ ফ্যান চ্যাট ও রিঅ্যাকশন' : 'Live Fan Arena'}
              </span>
            </div>
            <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              {lang === 'bn' ? 'সরাসরি যুক্ত' : 'Active'}
            </span>
          </div>

          {/* Quick Match Poll Widget */}
          <div className="p-2.5 bg-slate-900/90 border-b border-slate-800 text-xs">
            <span className="font-bold text-slate-300 block mb-1.5 text-[11px]">
              📊 {lang === 'bn' ? 'কে জিতবে এই রোমাঞ্চকর ম্যাচ?' : 'Who will win this match?'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleVote('team1')}
                className={`py-1 px-2 rounded border text-xs font-bold transition-all ${
                  pollVoted === 'team1'
                    ? 'bg-blue-600 border-blue-400 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                }`}
              >
                {match.team1.shortName} ({pollVotes.team1}%)
              </button>
              <button
                onClick={() => handleVote('team2')}
                className={`py-1 px-2 rounded border text-xs font-bold transition-all ${
                  pollVoted === 'team2'
                    ? 'bg-[#009270] border-emerald-400 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                }`}
              >
                {match.team2.shortName} ({pollVotes.team2}%)
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-3 overflow-y-auto space-y-2.5 thin-scrollbar text-xs">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`p-2 rounded-lg text-xs leading-relaxed ${
                  msg.isUser
                    ? 'bg-[#009270]/20 border border-[#009270]/40 text-emerald-100 ml-4'
                    : 'bg-slate-800/80 border border-slate-700/60 text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] mb-1">
                  <span className="font-bold text-slate-100 flex items-center gap-1">
                    {msg.team === 'BAN' ? '🇧🇩' : '🇮🇳'} {msg.user}
                  </span>
                  <span className="text-slate-500">{msg.time}</span>
                </div>
                <p>{msg.text}</p>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Emoji Reactions Bar */}
          <div className="px-3 py-1.5 bg-[#060d17] border-t border-slate-800 flex items-center justify-between">
            <span className="text-[10px] text-slate-400">
              {lang === 'bn' ? 'রিঅ্যাক্ট করুন:' : 'React:'}
            </span>
            <div className="flex items-center gap-1.5">
              {['🔥', '🏏', '🇧🇩', '🇮🇳', '👏', '💯'].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => triggerReaction(emoji)}
                  className="w-7 h-7 rounded hover:bg-slate-800 flex items-center justify-center text-sm transition-transform active:scale-125"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* User Comment Form */}
          <form
            onSubmit={handleSendComment}
            className="p-2.5 bg-[#050c14] border-t border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={lang === 'bn' ? 'আপনার মন্তব্য লিখুন...' : 'Drop your cheer or prediction...'}
              value={userComment}
              onChange={(e) => setUserComment(e.target.value)}
              className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#009270]"
            />
            <button
              type="submit"
              className="p-2 rounded-lg bg-[#009270] hover:bg-[#007a5d] text-white transition-colors"
              title="Send comment"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
};
