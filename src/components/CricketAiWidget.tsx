import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, MicOff, Send, Volume2, VolumeX, X, AlertCircle, Lock } from 'lucide-react';
import { CricketMatch } from '../types/cricket';
import { formatUserGreetingName } from '../services/userProfile';
import { pickLang } from '../data/i18n';

interface CricketAiWidgetProps {
  matches: CricketMatch[];
  selectedMatch: CricketMatch;
  isPremium: boolean;
  langCode?: string;
  userName?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'tip' | 'error';
  text: string;
  detectedLang?: string;
}

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResultRow extends ArrayLike<SpeechRecognitionResultItem> {
  isFinal?: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultRow>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const VOICE_LANG_OPTIONS: Array<{ code: string; label: string }> = [
  { code: 'bn-BD', label: 'বাংলা' },
  { code: 'hi-IN', label: 'हिन्दी' },
  { code: 'en-US', label: 'EN' },
  { code: 'ur-PK', label: 'اردو' },
  { code: 'ar-SA', label: 'العربية' },
  { code: 'ta-IN', label: 'தமிழ்' },
  { code: 'te-IN', label: 'తెలుగు' },
  { code: 'es-ES', label: 'ES' },
  { code: 'fr-FR', label: 'FR' }
];

function getQuickChips(langCode: string): string[] {
  return [
    pickLang(langCode, {
      en: 'Pitch Report?',
      hi: 'पिच रिपोर्ट?',
      bn: 'পিচ রিপোর্ট?',
      ur: 'پچ رپورٹ؟',
      ar: 'تقرير الملعب؟'
    }),
    pickLang(langCode, {
      en: 'Who will win?',
      hi: 'आज कौन जीतेगा?',
      bn: 'আজ কে জিতবে?',
      ur: 'آج کون جیتے گا؟',
      ar: 'من سيفوز اليوم؟'
    }),
    pickLang(langCode, {
      en: 'Best Player Today?',
      hi: 'आज का सर्वश्रेष्ठ खिलाड़ी?',
      bn: 'আজ সেরা খেলোয়াড় কে?',
      ur: 'آج کا بہترین کھلاڑی؟',
      ar: 'أفضل لاعب اليوم؟'
    })
  ];
}

const CricketBallIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="#dc2626" stroke="#ffffff" strokeWidth="1.5" />
    <path
      d="M6.5 5.2C10.2 9.2 10.2 14.8 6.5 18.8"
      stroke="#ffffff"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeDasharray="1.8 1.8"
    />
    <path
      d="M17.5 5.2C13.8 9.2 13.8 14.8 17.5 18.8"
      stroke="#ffffff"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeDasharray="1.8 1.8"
    />
  </svg>
);

function mapAppLangToSpeechLocale(langCode?: string): string {
  switch (langCode) {
    case 'bn':
      return 'bn-BD';
    case 'hi':
      return 'hi-IN';
    case 'ur':
      return 'ur-PK';
    case 'ar':
      return 'ar-SA';
    case 'ta':
      return 'ta-IN';
    case 'te':
      return 'te-IN';
    case 'es':
      return 'es-ES';
    case 'fr':
      return 'fr-FR';
    case 'de':
      return 'de-DE';
    case 'pt':
      return 'pt-BR';
    case 'ja':
      return 'ja-JP';
    case 'ko':
      return 'ko-KR';
    case 'zh':
      return 'zh-CN';
    case 'ru':
      return 'ru-RU';
    case 'id':
      return 'id-ID';
    case 'tr':
      return 'tr-TR';
    default:
      return typeof navigator !== 'undefined' && navigator.language
        ? navigator.language
        : 'en-US';
  }
}

function detectLanguageLocale(text: string, fallbackLocale = 'bn-BD'): string {
  if (/[\u0980-\u09FF]/.test(text)) return 'bn-BD';
  if (/[\u0900-\u097F]/.test(text)) return 'hi-IN';
  if (/[\u0600-\u06FF]/.test(text)) {
    return /[\u0679\u067E\u0686\u0688\u0691\u0698\u06BA\u06BE\u06C1\u06D2]/.test(text)
      ? 'ur-PK'
      : 'ar-SA';
  }
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te-IN';
  if (/[\u0D80-\u0DFF]/.test(text)) return 'si-LK';
  if (/[\u3040-\u30FF]/.test(text)) return 'ja-JP';
  if (/[\uAC00-\uD7AF]/.test(text)) return 'ko-KR';
  if (/[\u4E00-\u9FFF]/.test(text)) return 'zh-CN';
  if (/[\u0400-\u04FF]/.test(text)) return 'ru-RU';
  if (/[\u0E00-\u0E7F]/.test(text)) return 'th-TH';
  if (/\b(ajker|kemon|hobe|jitbe|bhalo|khela|amader|tomar|bangla|bhai)\b/i.test(text)) return 'bn-BD';
  if (/\b(aaj|kaun|jitega|kaisa|match me|kya hoga|batao)\b/i.test(text)) return 'hi-IN';
  if (/[¿¡ñ]|(\b(quién|ganará|partido|cómo|hoy|está)\b)/i.test(text)) return 'es-ES';
  if (/(\b(qui|va|gagner|match|aujourd|quel|est)\b)/i.test(text)) return 'fr-FR';
  if (/[a-zA-Z]/.test(text)) return 'en-US';
  return fallbackLocale;
}

export const CricketAiWidget: React.FC<CricketAiWidgetProps> = ({
  matches,
  selectedMatch,
  isPremium,
  langCode = 'en',
  userName = 'Cricket Fan'
}) => {
  const greetingName = formatUserGreetingName(userName);
  const liveMatchTeam =
    matches.find((m) => m.status === 'live')?.team1.shortName ||
    selectedMatch.team1.shortName ||
    'BAN';
  const quickChips = useMemo(() => getQuickChips(langCode), [langCode]);
  const welcomeGreetingText = pickLang(langCode, {
    en: `Hi ${greetingName}! Today's featured team is ${liveMatchTeam}. Ask anything about pitch, winner, or stats!`,
    hi: `नमस्ते ${greetingName}! आज ${liveMatchTeam} का मैच है। पिच, विजेता या आँकड़ों के बारे में कुछ भी पूछें!`,
    bn: `হ্যালো ${greetingName}! আজ ${liveMatchTeam}-এর ম্যাচ রয়েছে। পিচ, জয় বা স্ট্যাটস নিয়ে যা খুশি জিজ্ঞাসা করুন!`,
    ur: `سلام ${greetingName}! آج ${liveMatchTeam} کا میچ ہے۔ پچ، فاتح یا اعدادوشمار کے بارے میں کچھ بھی پوچھیں!`,
    ar: `مرحباً ${greetingName}! مباراة اليوم لـ ${liveMatchTeam}. اسأل عن الملعب أو الفائز أو الإحصائيات!`
  });

  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const defaultSpeechLocale = mapAppLangToSpeechLocale(langCode);
  const [activeVoiceLang, setActiveVoiceLang] = useState<string>(defaultSpeechLocale);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: welcomeGreetingText,
      detectedLang: defaultSpeechLocale
    }
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const lastTranscriptRef = useRef<string>('');
  const voiceDispatchedRef = useRef<boolean>(false);

  useEffect(() => {
    setActiveVoiceLang(mapAppLangToSpeechLocale(langCode));
  }, [langCode]);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.id === 'welcome' ? { ...m, text: welcomeGreetingText } : m))
    );
  }, [welcomeGreetingText]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
      }
    }
  }, [messages, isOpen, isListening]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // ignore cleanup errors
      }
    };
  }, []);

  const matchContextSummary = useMemo(() => {
    const activeSummary = [
      `Active Match: ${selectedMatch.title} (${selectedMatch.series})`,
      `Format: ${selectedMatch.format} | Venue: ${selectedMatch.venue}`,
      `Toss: ${selectedMatch.toss}`,
      `Scores: ${selectedMatch.team1.shortName} ${selectedMatch.team1.score} (${selectedMatch.team1.overs} Ov) vs ${selectedMatch.team2.shortName} ${selectedMatch.team2.score} (${selectedMatch.team2.overs} Ov)`,
      `Status: ${selectedMatch.statusText} | CRR: ${selectedMatch.crr}${selectedMatch.rrr ? ` | RRR: ${selectedMatch.rrr}` : ''}${selectedMatch.target ? ` | Target: ${selectedMatch.target}` : ''}`,
      `Win Probability: ${selectedMatch.team1.shortName} ${selectedMatch.winProbability.team1}% - ${selectedMatch.team2.shortName} ${selectedMatch.winProbability.team2}%`,
      `Pitch Report: ${selectedMatch.fantasy.pitchReport}`,
      `Weather: ${selectedMatch.fantasy.weatherReport} | Venue Avg Score: ${selectedMatch.fantasy.averageScore}`,
      `Active Batters: ${selectedMatch.activeBatsmen.map((b) => `${b.name} ${b.runs}(${b.balls}) SR ${b.strikeRate.toFixed(1)}`).join(', ')}`,
      `Active Bowlers: ${selectedMatch.activeBowlers.map((bw) => `${bw.name} ${bw.overs}-${bw.runs}-${bw.wickets} Eco ${bw.economy.toFixed(2)}`).join(', ')}`
    ].join('\n');

    const otherLive = matches
      .filter((m) => m.id !== selectedMatch.id && m.status === 'live')
      .map(
        (m) =>
          `- ${m.team1.shortName} ${m.team1.score} vs ${m.team2.shortName} ${m.team2.score} (${m.statusText})`
      )
      .join('\n');

    return otherLive ? `${activeSummary}\nOther Live Matches:\n${otherLive}` : activeSummary;
  }, [matches, selectedMatch]);

  const speakText = (text: string, msgId: string, preferredLang?: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      const wasSpeaking = synth.speaking || synth.pending;
      if (speakingMsgId === msgId) {
        synth.cancel();
        utteranceRef.current = null;
        setSpeakingMsgId(null);
        return;
      }

      const cleanText = text.replace(/[*_`#]/g, '').trim();
      if (!cleanText) return;

      const resolvedLang = detectLanguageLocale(cleanText, preferredLang || activeVoiceLang);

      const dispatchSpeak = () => {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = resolvedLang;
        utterance.rate = 0.92;
        utterance.volume = 1;

        const voices = synth.getVoices();
        if (voices.length > 0) {
          const langPrefix = resolvedLang.split('-')[0].toLowerCase();
          const exactVoice = voices.find((v) => v.lang.toLowerCase() === resolvedLang.toLowerCase());
          const prefixVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
          const chosenVoice = exactVoice || prefixVoice || null;
          if (chosenVoice) {
            utterance.voice = chosenVoice;
            utterance.lang = chosenVoice.lang;
          }
        }

        utterance.onend = () => {
          utteranceRef.current = null;
          setSpeakingMsgId(null);
        };
        utterance.onerror = () => {
          utteranceRef.current = null;
          setSpeakingMsgId(null);
        };

        utteranceRef.current = utterance;
        setSpeakingMsgId(msgId);
        if (synth.paused) {
          synth.resume();
        }
        synth.speak(utterance);
      };

      if (wasSpeaking) {
        synth.cancel();
        setTimeout(dispatchSpeak, 50);
      } else {
        dispatchSpeak();
      }
    } catch {
      utteranceRef.current = null;
      setSpeakingMsgId(null);
    }
  };

  const sendMessage = async (rawText: string, viaVoice = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const inputDetectedLang = detectLanguageLocale(trimmed, activeVoiceLang);
    setActiveVoiceLang(inputDetectedLang);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed
    };

    const historyPayload = messages
      .filter((m) => m.role !== 'error' && m.role !== 'tip')
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          message: trimmed,
          matchContext: matchContextSummary,
          history: historyPayload,
          userName: greetingName
        })
      });

      const rawBody = await res.text();
      let data: { reply?: string; error?: string; detectedLang?: string } | null = null;
      if (rawBody && !rawBody.trim().startsWith('<')) {
        try {
          data = JSON.parse(rawBody) as { reply?: string; error?: string; detectedLang?: string };
        } catch {
          data = null;
        }
      }

      if (!res.ok || !data?.reply) {
        const errMsg =
          data?.error ||
          (res.status >= 500
            ? 'AI server is temporarily busy or restarting. Please try again in a second.'
            : `AI request failed (${res.status})`);
        setMessages((prev) => [
          ...prev,
          { id: `err-${Date.now()}`, role: 'error', text: errMsg }
        ]);
        return;
      }

      const aiMsgId = `ai-${Date.now()}`;
      const detectedLang = data.detectedLang || detectLanguageLocale(data.reply, inputDetectedLang);
      setActiveVoiceLang(detectedLang);
      setMessages((prev) => [
        ...prev,
        {
          id: aiMsgId,
          role: 'assistant',
          text: data.reply!,
          detectedLang
        }
      ]);

      if (viaVoice || autoSpeak) {
        speakText(data.reply, aiMsgId, detectedLang);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'error',
          text: err instanceof Error ? err.message : 'Unable to reach Cricket Master AI right now.'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop error
      }
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setMessages((prev) => [
        ...prev,
        {
          id: `tip-${Date.now()}`,
          role: 'tip',
          text: 'এই Browser এ Voice Support করে না, অনুগ্রহ করে নিচে Type করুন।'
        }
      ]);
      return;
    }

    try {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore previous recognition cleanup
      }

      // Warm up speechSynthesis inside the user-tap gesture so auto-reply audio plays smoothly
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
        window.speechSynthesis.getVoices();
      }

      const recognition = new SpeechRec();
      const micLang = inputText.trim()
        ? detectLanguageLocale(inputText, activeVoiceLang)
        : activeVoiceLang;
      recognition.lang = micLang || 'bn-BD';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      lastTranscriptRef.current = '';
      voiceDispatchedRef.current = false;

      recognition.onresult = (event) => {
        let combined = '';
        let hasFinal = false;
        for (let i = 0; i < event.results.length; i++) {
          const row = event.results[i];
          const piece = row?.[0]?.transcript || '';
          combined += piece;
          if (row?.isFinal) {
            hasFinal = true;
          }
        }
        const cleaned = combined.trim();
        if (cleaned) {
          lastTranscriptRef.current = cleaned;
          setInputText(cleaned);
          setActiveVoiceLang(detectLanguageLocale(cleaned, micLang));
        }
        if (hasFinal && cleaned && !voiceDispatchedRef.current) {
          voiceDispatchedRef.current = true;
          setIsListening(false);
          try {
            recognition.stop();
          } catch {
            // ignore
          }
          sendMessage(cleaned, true);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        const code = event?.error || '';
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setMessages((prev) => [
            ...prev,
            {
              id: `tip-${Date.now()}`,
              role: 'tip',
              text: 'ভাই উপরে Address Bar এর পাশে 🔒 তালা Icon এ চাপ দিয়ে Microphone Allow করুন, তারপর আবার 🎤 Mic চাপুন।\nOr: Phone Settings > Chrome > Permissions > Microphone > Allow'
            }
          ]);
        } else if (code === 'audio-capture') {
          setMessages((prev) => [
            ...prev,
            {
              id: `tip-${Date.now()}`,
              role: 'tip',
              text: 'মাইক্রোফোন পাওয়া যাচ্ছে না বা অন্য ট্যাবে চালু আছে। অনুগ্রহ করে Mic চেক করে আবার চেষ্টা করুন।'
            }
          ]);
        } else if (code === 'no-speech') {
          setMessages((prev) => [
            ...prev,
            {
              id: `tip-${Date.now()}`,
              role: 'tip',
              text: 'কোনো শব্দ শোনা যায়নি। 🎤 Mic বাটনে চাপ দিয়ে পরিষ্কার করে বলুন।'
            }
          ]);
        } else if (code === 'network') {
          setMessages((prev) => [
            ...prev,
            {
              id: `tip-${Date.now()}`,
              role: 'tip',
              text: 'ভয়েস সার্ভিসে নেটওয়ার্ক সমস্যা হয়েছে। নিচে টাইপ করেও প্রশ্ন করতে পারেন।'
            }
          ]);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        const pending = lastTranscriptRef.current.trim();
        if (pending && !voiceDispatchedRef.current) {
          voiceDispatchedRef.current = true;
          sendMessage(pending, true);
        }
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      // Start synchronously inside user tap so browser triggers microphone permission prompt reliably
      recognition.start();
    } catch {
      setIsListening(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `tip-${Date.now()}`,
          role: 'tip',
          text: 'ভাই উপরে Address Bar এর পাশে 🔒 তালা Icon এ চাপ দিয়ে Microphone Allow করুন, তারপর আবার 🎤 Mic চাপুন।'
        }
      ]);
    }
  };

  return (
    <>
      {/* 56x56px Floating Cricket Ball AI Button (Bottom Right) */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open Cricket AI"
        style={{ bottom: isPremium ? '70px' : '122px' }}
        className="fixed right-3.5 z-[1050] w-[56px] h-[56px] rounded-full bg-[#111827] dark:bg-[#009270] text-white shadow-[0_6px_20px_rgba(15,23,42,0.32)] border-2 border-white dark:border-slate-900 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        <CricketBallIcon />
      </button>

      {/* Half-Screen Cricket AI Chat Sheet */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[1350] bg-black/45 flex items-end justify-center"
          onClick={() => setIsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl h-[62vh] min-h-[390px] max-h-[560px] bg-white dark:bg-slate-900 rounded-t-2xl shadow-2xl border-t border-[#e5e7eb] dark:border-slate-700 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-2.5 bg-[#111827] text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[14px] font-bold truncate">
                  {pickLang(langCode, {
                    en: `Hello ${greetingName}! Ask Anything`,
                    hi: `नमस्ते ${greetingName}! कुछ भी पूछें`,
                    bn: `হ্যালো ${greetingName}! যা খুশি জিজ্ঞাসা করুন`,
                    ur: `سلام ${greetingName}! کچھ بھی پوچھیں`,
                    ar: `مرحباً ${greetingName}! اسأل أي شيء`
                  })}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <select
                  value={activeVoiceLang}
                  onChange={(e) => setActiveVoiceLang(e.target.value)}
                  aria-label="Detected voice language"
                  className="bg-white/15 text-white text-[11px] font-semibold rounded-md px-1.5 py-1 border border-white/20 focus:outline-none cursor-pointer"
                >
                  {VOICE_LANG_OPTIONS.map((loc) => (
                    <option key={loc.code} value={loc.code} className="text-black">
                      {loc.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => {
                    const next = !autoSpeak;
                    setAutoSpeak(next);
                    if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                      setSpeakingMsgId(null);
                    }
                  }}
                  aria-label={autoSpeak ? 'Disable auto voice reply' : 'Enable auto voice reply'}
                  className={`px-2 py-1 rounded-full text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    autoSpeak
                      ? 'bg-[#10B981] text-white'
                      : 'bg-white/15 text-white/80 hover:bg-white/25'
                  }`}
                >
                  {autoSpeak ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                  <span>{autoSpeak ? 'Voice ON' : 'OFF'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Cricket AI"
                  className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Chips */}
            <div className="px-3 py-2 bg-[#F5F5F5] dark:bg-slate-800/80 border-b border-[#e5e7eb] dark:border-slate-700 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip, false)}
                  disabled={isLoading}
                  className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-[#d1d5db] dark:border-slate-700 text-[11.5px] font-semibold text-[#111827] dark:text-slate-100 hover:border-[#10B981] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Chat Bubbles */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5 bg-white dark:bg-slate-900">
              {messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[82%] rounded-xl rounded-br-xs bg-[#111827] dark:bg-[#009270] text-white px-3 py-2 text-[12.5px] leading-snug">
                        {msg.text}
                      </div>
                    </div>
                  );
                }

                if (msg.role === 'tip') {
                  return (
                    <div key={msg.id} className="flex justify-start">
                      <div className="max-w-[90%] rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200 px-3 py-2 text-[12px] leading-relaxed flex items-start gap-2">
                        <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                        <span className="whitespace-pre-line">{msg.text}</span>
                      </div>
                    </div>
                  );
                }

                if (msg.role === 'error') {
                  return (
                    <div key={msg.id} className="flex justify-start">
                      <div className="max-w-[88%] rounded-xl bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 text-[#111827] dark:text-slate-200 px-3 py-2 text-[12px] flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                        <span>{msg.text}</span>
                      </div>
                    </div>
                  );
                }

                const isSpeaking = speakingMsgId === msg.id;
                return (
                  <div key={msg.id} className="flex justify-start">
                    <div className="max-w-[88%] rounded-xl rounded-bl-xs bg-[#F5F5F5] dark:bg-slate-800 border border-[#e5e7eb] dark:border-slate-700 text-[#111827] dark:text-slate-100 px-3 py-2 text-[12.5px] leading-relaxed flex items-start gap-2">
                      <p className="flex-1 whitespace-pre-line">{msg.text}</p>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            msg.text,
                            msg.id,
                            detectLanguageLocale(msg.text, msg.detectedLang || activeVoiceLang)
                          )
                        }
                        aria-label="Play voice response"
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 cursor-pointer transition-colors ${
                          isSpeaking
                            ? 'bg-[#10B981] text-white'
                            : 'bg-white dark:bg-slate-700 text-[#4b5563] dark:text-slate-200 border border-[#e5e7eb] dark:border-slate-600'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {isListening && (
                <div className="flex justify-center py-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#EF4444] text-[12px] font-semibold">
                    <span>
                      {pickLang(langCode, {
                        en: '🔴 Listening... Speak now',
                        hi: '🔴 सुन रहे हैं... बोलिए',
                        bn: '🔴 শুনছি... বলুন',
                        ur: '🔴 سن رہے ہیں... بولیں',
                        ar: '🔴 جارٍ الاستماع...'
                      })}
                    </span>
                    <span className="inline-flex items-end gap-0.5 h-3">
                      <span className="w-0.5 h-2 bg-[#EF4444] animate-pulse" />
                      <span className="w-0.5 h-3 bg-[#EF4444] animate-pulse" />
                      <span className="w-0.5 h-1.5 bg-[#EF4444] animate-pulse" />
                      <span className="w-0.5 h-2.5 bg-[#EF4444] animate-pulse" />
                    </span>
                  </div>
                </div>
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="rounded-xl bg-[#F5F5F5] dark:bg-slate-800 px-3 py-2 text-[12px] text-[#6b7280] dark:text-slate-400">
                    {pickLang(langCode, {
                      en: 'Analyzing pitch, stats & form...',
                      hi: 'पिच, आँकड़े और फॉर्म का विश्लेषण हो रहा है...',
                      bn: 'পিচ, স্ট্যাটস ও ফর্ম বিশ্লেষণ হচ্ছে...',
                      ur: 'پچ، اعدادوشمار اور فارم کا تجزیہ ہو رہا ہے...',
                      ar: 'جارٍ تحليل الملعب والإحصائيات...'
                    })}
                  </div>
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            {/* Bottom Input Bar: [Mic 🎤] [Text Box] [Send >] */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(inputText, false);
              }}
              className="px-3 py-2.5 bg-[#F5F5F5] dark:bg-slate-800 border-t border-[#e5e7eb] dark:border-slate-700 flex items-center gap-2 shrink-0"
            >
              <button
                type="button"
                onClick={toggleListening}
                aria-label={isListening ? 'Stop listening' : 'Speak question'}
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                  isListening
                    ? 'bg-[#EF4444] text-white animate-pulse'
                    : 'bg-white dark:bg-slate-900 text-[#111827] dark:text-slate-200 border border-[#d1d5db] dark:border-slate-600'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => {
                  const val = e.target.value;
                  setInputText(val);
                  if (val.trim()) {
                    setActiveVoiceLang(detectLanguageLocale(val, activeVoiceLang));
                  }
                }}
                placeholder={pickLang(langCode, {
                  en: 'Ask pitch, winner, Kohli form...',
                  hi: 'पिच, विजेता या खिलाड़ी फॉर्म के बारे में पूछें...',
                  bn: 'পিচ, জয় বা খেলোয়াড়দের নিয়ে জিজ্ঞাসা করুন...',
                  ur: 'پچ، فاتح یا کھلاڑی کے بارے میں پوچھیں...',
                  ar: 'اسأل عن الملعب أو الفائز أو اللاعبين...'
                })}
                className="flex-1 h-9 px-3 rounded-[8px] bg-white dark:bg-slate-900 border border-[#d1d5db] dark:border-slate-600 text-[13px] text-[#111827] dark:text-white placeholder:text-[#9ca3af] focus:outline-none focus:border-[#10B981]"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                aria-label="Send message"
                className="w-9 h-9 rounded-[8px] bg-[#10B981] hover:bg-[#059669] disabled:opacity-45 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
