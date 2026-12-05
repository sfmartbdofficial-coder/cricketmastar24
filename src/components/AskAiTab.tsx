import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Bot, Lock, Mic, MicOff, Send, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { CricketMatch } from '../types/cricket';
import { formatUserGreetingName } from '../services/userProfile';
import { pickLang } from '../data/i18n';

interface AskAiTabProps {
  matches: CricketMatch[];
  selectedMatch: CricketMatch;
  langCode?: string;
  userName?: string;
  onBack?: () => void;
  backLabel?: string;
  backBadgeText?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'tip' | 'error';
  text: string;
  detectedLang?: string;
  time: string;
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
  { code: 'ar-SA', label: 'العربية' }
];

function getSuggestedQuestions(langCode: string, t1: string, t2: string): string[] {
  return [
    pickLang(langCode, {
      en: 'Who will score most runs?',
      hi: 'सबसे ज़्यादा रन कौन बनाएगा?',
      bn: 'আজ সবচেয়ে বেশি রান কে করবে?',
      ur: 'سب سے زیادہ رنز کون بنائے گا؟',
      ar: 'من سيسجل أكثر النقاط؟'
    }),
    pickLang(langCode, {
      en: `${t1} vs ${t2} win prediction?`,
      hi: `${t1} बनाम ${t2} जीत की भविष्यवाणी?`,
      bn: `${t1} বনাম ${t2} আজ কে জিতবে?`,
      ur: `${t1} بمقابلہ ${t2} جیت کی پیشگوئی؟`,
      ar: `توقعات فوز ${t1} ضد ${t2}؟`
    }),
    pickLang(langCode, {
      en: 'Next 10 overs runs?',
      hi: 'अगले 10 ओवर में कितने रन बनेंगे?',
      bn: 'পরবর্তী ১০ ওভারে কত রান হবে?',
      ur: 'اگلے 10 اوورز میں کتنے رنز بنیں گے؟',
      ar: 'كم عدد النقاط في الـ 10 أوفرات القادمة؟'
    }),
    pickLang(langCode, {
      en: 'Pitch & bowler analysis?',
      hi: 'पिच और गेंदबाज़ी विश्लेषण?',
      bn: 'পিচ ও বোলিং বিশ্লেষণ?',
      ur: 'پچ اور باؤلنگ کا تجزیہ؟',
      ar: 'تحليل الملعب والرمي؟'
    })
  ];
}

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
    default:
      return typeof navigator !== 'undefined' && navigator.language
        ? navigator.language
        : 'en-US';
  }
}

function detectLanguageLocale(text: string, fallbackLocale = 'en-US'): string {
  if (/[\u0980-\u09FF]/.test(text)) return 'bn-BD';
  if (/[\u0900-\u097F]/.test(text)) return 'hi-IN';
  if (/[\u0600-\u06FF]/.test(text)) {
    return /[\u0679\u067E\u0686\u0688\u0691\u0698\u06BA\u06BE\u06C1\u06D2]/.test(text)
      ? 'ur-PK'
      : 'ar-SA';
  }
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te-IN';
  if (/\b(ajker|kemon|hobe|jitbe|bhalo|khela|amader|tomar|bangla|bhai)\b/i.test(text)) return 'bn-BD';
  if (/\b(aaj|kaun|jitega|kaisa|match me|kya hoga|batao)\b/i.test(text)) return 'hi-IN';
  if (/[a-zA-Z]/.test(text)) return 'en-US';
  return fallbackLocale;
}

function getTimeLabel(): string {
  try {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Now';
  }
}

export const AskAiTab: React.FC<AskAiTabProps> = ({
  matches,
  selectedMatch,
  langCode = 'en',
  userName = 'Cricket Fan',
  onBack,
  backLabel,
  backBadgeText
}) => {
  const greetingName = formatUserGreetingName(userName);
  const liveMatch =
    selectedMatch?.status === 'live'
      ? selectedMatch
      : matches.find((m) => m.status === 'live') || selectedMatch;
  const resolvedBackLabel =
    backLabel ||
    pickLang(langCode, {
      en: `Back to Match (${liveMatch.team1.shortName} vs ${liveMatch.team2.shortName})`,
      hi: `मैच पर वापस जाएँ (${liveMatch.team1.shortName} vs ${liveMatch.team2.shortName})`,
      bn: `খেলায় ফিরে যান (${liveMatch.team1.shortName} vs ${liveMatch.team2.shortName})`,
      ur: `میچ پر واپس جائیں (${liveMatch.team1.shortName} vs ${liveMatch.team2.shortName})`,
      ar: `العودة إلى المباراة (${liveMatch.team1.shortName} vs ${liveMatch.team2.shortName})`
    });
  const suggestedQuestions = useMemo(
    () => getSuggestedQuestions(langCode, liveMatch.team1.shortName, liveMatch.team2.shortName),
    [langCode, liveMatch.team1.shortName, liveMatch.team2.shortName]
  );
  const welcomeText = pickLang(langCode, {
    en: `Hi ${greetingName}! Today's focus is ${liveMatch.team1.shortName} vs ${liveMatch.team2.shortName}. Ask me about run scorers, pitch stats, or match signals!`,
    hi: `नमस्ते ${greetingName}! आज ${liveMatch.team1.shortName} बनाम ${liveMatch.team2.shortName} का मैच है। रन स्कोरर, पिच रिपोर्ट या जीत की संभावना के बारे में कुछ भी पूछें!`,
    bn: `হ্যালো ${greetingName}! আজ ${liveMatch.team1.shortName} বনাম ${liveMatch.team2.shortName} ম্যাচ। রান, পিচ রিপোর্ট বা জয়ের সম্ভাবনা নিয়ে যা খুশি জিজ্ঞাসা করুন!`,
    ur: `سلام ${greetingName}! آج ${liveMatch.team1.shortName} بمقابلہ ${liveMatch.team2.shortName} کا میچ ہے۔ رنز، پچ رپورٹ یا جیت کے امکانات کے بارے میں کچھ بھی پوچھیں!`,
    ar: `مرحباً ${greetingName}! مباراة اليوم ${liveMatch.team1.shortName} ضد ${liveMatch.team2.shortName}. اسألني عن الهدافين أو تقرير الملعب!`
  });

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
      text: welcomeText,
      detectedLang: defaultSpeechLocale,
      time: getTimeLabel()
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
      prev.map((m) => (m.id === 'welcome' ? { ...m, text: welcomeText } : m))
    );
  }, [welcomeText]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isListening, isLoading]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // ignore cleanup error
      }
    };
  }, []);

  const matchContextSummary = useMemo(() => {
    const activeSummary = [
      `Active Match: ${liveMatch.title} (${liveMatch.series})`,
      `Format: ${liveMatch.format} | Venue: ${liveMatch.venue}`,
      `Scores: ${liveMatch.team1.shortName} ${liveMatch.team1.score} (${liveMatch.team1.overs} Ov) vs ${liveMatch.team2.shortName} ${liveMatch.team2.score} (${liveMatch.team2.overs} Ov)`,
      `Status: ${liveMatch.statusText} | CRR: ${liveMatch.crr}${liveMatch.rrr ? ` | RRR: ${liveMatch.rrr}` : ''}`,
      `Win Probability: ${liveMatch.team1.shortName} ${liveMatch.winProbability.team1}% - ${liveMatch.team2.shortName} ${liveMatch.winProbability.team2}%`,
      `Active Batters: ${liveMatch.activeBatsmen.map((b) => `${b.name} ${b.runs}(${b.balls})`).join(', ')}`,
      `Active Bowlers: ${liveMatch.activeBowlers.map((bw) => `${bw.name} ${bw.overs}-${bw.runs}-${bw.wickets}`).join(', ')}`,
      `Pitch Report: ${liveMatch.fantasy.pitchReport}`
    ].join('\n');

    return activeSummary;
  }, [liveMatch]);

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
          const chosenVoice =
            voices.find((v) => v.lang.toLowerCase() === resolvedLang.toLowerCase()) ||
            voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
            null;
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
        if (synth.paused) synth.resume();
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
      text: trimmed,
      time: getTimeLabel()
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

      const buildFallbackAnalysis = (locale: string): string => {
        const b1 = selectedMatch.activeBatsmen[0];
        const b2 = selectedMatch.activeBatsmen[1];
        const topBatter =
          b1 && b2 ? (b1.runs >= b2.runs ? b1 : b2) : b1 || b2;
        const bw = selectedMatch.activeBowlers[0];
        const scoreLine = `${selectedMatch.team1.shortName} ${selectedMatch.team1.score} (${selectedMatch.team1.overs} Ov) vs ${selectedMatch.team2.shortName} ${selectedMatch.team2.score} (${selectedMatch.team2.overs} Ov)`;

        if (locale.startsWith('bn')) {
          return `${greetingName}, লাইভ ম্যাচ বিশ্লেষণ (${scoreLine}): ${selectedMatch.statusText}। ${selectedMatch.team1.shortName} জয়ের সম্ভাবনা ${selectedMatch.winProbability.team1}% এবং ${selectedMatch.team2.shortName} ${selectedMatch.winProbability.team2}%। ${
            topBatter
              ? `সর্বোচ্চ রানের দৌড়ে এগিয়ে ${topBatter.name} (${topBatter.runs} রান, ${topBatter.balls} বল)।`
              : ''
          } ${bw ? `বোলিংয়ে ${bw.name} (${bw.wickets}/${bw.runs}) গুরুত্বপূর্ণ ভূমিকা রাখছেন।` : ''}`.trim();
        }
        if (locale.startsWith('hi')) {
          return `${greetingName}, लाइव मैच विश्लेषण (${scoreLine}): ${selectedMatch.statusText}. ${selectedMatch.team1.shortName} की जीत की संभावना ${selectedMatch.winProbability.team1}% और ${selectedMatch.team2.shortName} ${selectedMatch.winProbability.team2}% है। ${
            topBatter
              ? `सबसे ज्यादा रन बनाने में ${topBatter.name} (${topBatter.runs} रन, ${topBatter.balls} गेंद) सबसे आगे हैं।`
              : ''
          } ${bw ? `गेंदबाजी में ${bw.name} (${bw.wickets}/${bw.runs}) शानदार प्रदर्शन कर रहे हैं।` : ''}`.trim();
        }
        if (locale.startsWith('ur')) {
          return `${greetingName}، لائیو میچ تجزیہ (${scoreLine}): ${selectedMatch.statusText}۔ ${selectedMatch.team1.shortName} کے جیتنے کا امکان ${selectedMatch.winProbability.team1}% ہے۔ ${
            topBatter
              ? `سب سے زیادہ رنز کی دوڑ میں ${topBatter.name} (${topBatter.runs} رنز) آگے ہیں۔`
              : ''
          }`.trim();
        }
        if (locale.startsWith('ar')) {
          return `${greetingName}، تحليل المباراة المباشر (${scoreLine}): ${selectedMatch.statusText}. نسبة فوز ${selectedMatch.team1.shortName} هي ${selectedMatch.winProbability.team1}%. ${
            topBatter ? `يتصدر ${topBatter.name} قائمة الهدافين بـ ${topBatter.runs} نقطة.` : ''
          }`.trim();
        }
        return `${greetingName}, live match breakdown (${scoreLine}): ${selectedMatch.statusText}. Win probability: ${selectedMatch.team1.shortName} ${selectedMatch.winProbability.team1}% vs ${selectedMatch.team2.shortName} ${selectedMatch.winProbability.team2}%. ${
          topBatter
            ? `Top scorer right now is ${topBatter.name} on ${topBatter.runs} (${topBatter.balls}b, SR ${topBatter.strikeRate.toFixed(1)}).`
            : ''
        } ${bw ? `Key bowler: ${bw.name} (${bw.wickets}/${bw.runs}, Eco ${bw.economy.toFixed(2)}).` : ''}`.trim();
      };

      if (!res.ok || !data?.reply) {
        const fallbackReply = buildFallbackAnalysis(inputDetectedLang);
        const aiMsgId = `ai-fb-${Date.now()}`;
        setMessages((prev) => [
          ...prev,
          {
            id: aiMsgId,
            role: 'assistant',
            text: fallbackReply,
            detectedLang: inputDetectedLang,
            time: getTimeLabel()
          }
        ]);
        if (viaVoice || autoSpeak) {
          speakText(fallbackReply, aiMsgId, inputDetectedLang);
        }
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
          detectedLang,
          time: getTimeLabel()
        }
      ]);

      if (viaVoice || autoSpeak) {
        speakText(data.reply, aiMsgId, detectedLang);
      }
    } catch {
      const b1 = selectedMatch.activeBatsmen[0];
      const fallbackText = inputDetectedLang.startsWith('bn')
        ? `${greetingName}, লাইভ স্কোর: ${selectedMatch.team1.shortName} ${selectedMatch.team1.score} vs ${selectedMatch.team2.shortName} ${selectedMatch.team2.score}। ${selectedMatch.statusText}। ${b1 ? `${b1.name} এখন ${b1.runs} রানে অপরাজিত।` : ''}`
        : `${greetingName}, live stats: ${selectedMatch.team1.shortName} ${selectedMatch.team1.score} vs ${selectedMatch.team2.shortName} ${selectedMatch.team2.score}. ${selectedMatch.statusText}. ${b1 ? `${b1.name} is leading with ${b1.runs} runs (${b1.balls}b).` : ''}`;
      const aiMsgId = `ai-fb-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: aiMsgId,
          role: 'assistant',
          text: fallbackText,
          detectedLang: inputDetectedLang,
          time: getTimeLabel()
        }
      ]);
      if (viaVoice || autoSpeak) {
        speakText(fallbackText, aiMsgId, inputDetectedLang);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    try {
      const pending = sessionStorage.getItem('cm_pending_ai_prompt');
      if (pending && pending.trim()) {
        sessionStorage.removeItem('cm_pending_ai_prompt');
        void sendMessage(pending.trim(), false);
      }
    } catch {
      // ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
          text: pickLang(langCode, {
            en: 'Voice input is not supported in this browser. Please type below.',
            hi: 'इस ब्राउज़र में वॉइस सपोर्ट उपलब्ध नहीं है, कृपया नीचे टाइप करें।',
            bn: 'এই ব্রাউজারে ভয়েস সাপোর্ট করে না, অনুগ্রহ করে নিচে টাইপ করুন।',
            ur: 'اس براؤزر میں وائس سپورٹ دستیاب نہیں، براہ کرم نیچے ٹائپ کریں۔',
            ar: 'الإدخال الصوتي غير مدعوم في هذا المتصفح، يرجى الكتابة أدناه.'
          }),
          time: getTimeLabel()
        }
      ]);
      return;
    }

    try {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }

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
          if (row?.isFinal) hasFinal = true;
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
              text: pickLang(langCode, {
                en: 'Tap the 🔒 lock icon near the address bar to allow Microphone access, then tap 🎤 Mic again.',
                hi: 'माइक्रोफ़ोन अनुमति देने के लिए ऊपर एड्रेस बार के पास 🔒 आइकन दबाएँ, फिर 🎤 माइक दबाएँ।',
                bn: 'উপরে Address Bar এর পাশে 🔒 তালা Icon এ চাপ দিয়ে Microphone Allow করুন, তারপর আবার 🎤 Mic চাপুন।',
                ur: 'مائیکروفون کی اجازت کے لیے ایڈریس بار کے پاس 🔒 آئیکن دبائیں، پھر 🎤 مائیک دبائیں۔',
                ar: 'اضغط على أيقونة القفل 🔒 في شريط العنوان للسماح بالميكروفون ثم اضغط 🎤 مرة أخرى.'
              }),
              time: getTimeLabel()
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
      recognition.start();
    } catch {
      setIsListening(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `tip-${Date.now()}`,
          role: 'tip',
          text: pickLang(langCode, {
            en: 'Tap the 🔒 lock icon near the address bar to allow Microphone access, then tap 🎤 Mic again.',
            hi: 'माइक्रोफ़ोन अनुमति देने के लिए ऊपर 🔒 आइकन दबाएँ, फिर 🎤 माइक दबाएँ।',
            bn: 'উপরে Address Bar এর পাশে 🔒 তালা Icon এ চাপ দিয়ে Microphone Allow করুন, তারপর আবার 🎤 Mic চাপুন।',
            ur: 'مائیکروفون کی اجازت کے لیے اوپر 🔒 آئیکن دبائیں، پھر 🎤 مائیک دبائیں۔',
            ar: 'اسمح بالوصول إلى الميكروفون من أيقونة القفل 🔒 ثم اضغط 🎤 مجدداً.'
          }),
          time: getTimeLabel()
        }
      ]);
    }
  };

  return (
    <div className="px-3 sm:px-6 pt-2.5 pb-4">
      {onBack && (
        <div className="max-w-3xl mx-auto mb-2">
          <button
            type="button"
            onClick={onBack}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#009270] hover:bg-[#007a5e] active:scale-[0.99] text-white font-extrabold text-[13px] flex items-center justify-between gap-2 shadow-sm cursor-pointer transition-all"
          >
            <span className="flex items-center gap-2 min-w-0">
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="truncate">{resolvedBackLabel}</span>
            </span>
            {backBadgeText && (
              <span className="text-[11px] font-bold bg-black/25 px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
                {backBadgeText}
              </span>
            )}
          </button>
        </div>
      )}

      <div
        className={`max-w-3xl mx-auto ${
          onBack ? 'h-[calc(100vh-238px)] min-h-[390px]' : 'h-[calc(100vh-190px)] min-h-[440px]'
        } bg-white dark:bg-[#0D141F] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg flex flex-col overflow-hidden`}
      >
        {/* WhatsApp-style AI Analyst Header */}
        <div className="px-4 py-3 bg-[#10b981] dark:bg-[#0B111C] border-b border-emerald-600/30 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white/15 dark:bg-[#10b981]/20 text-white dark:text-[#10b981] flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-extrabold text-white truncate">
                {pickLang(langCode, {
                  en: `Hello ${greetingName}! Ask Anything`,
                  hi: `नमस्ते ${greetingName}! कुछ भी पूछें`,
                  bn: `হ্যালো ${greetingName}! যা খুশি জিজ্ঞাসা করুন`,
                  ur: `سلام ${greetingName}! کچھ بھی پوچھیں`,
                  ar: `مرحباً ${greetingName}! اسأل أي شيء`
                })}
              </div>
              <div className="text-[11px] text-emerald-50 dark:text-[#10b981] truncate flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white dark:bg-[#10b981]" />
                <span>Cricket Master AI • {liveMatch.team1.shortName} vs {liveMatch.team2.shortName}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <select
              value={activeVoiceLang}
              onChange={(e) => setActiveVoiceLang(e.target.value)}
              aria-label="Voice language"
              className="bg-black/20 dark:bg-slate-800 text-white text-[11px] font-bold rounded-lg px-2 py-1 border border-white/20 dark:border-slate-700 focus:outline-none cursor-pointer"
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
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                autoSpeak
                  ? 'bg-[#052e16] text-[#10b981] border border-[#10b981]/50'
                  : 'bg-black/25 text-white/80'
              }`}
            >
              {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{autoSpeak ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Suggested Questions Chips */}
        <div className="px-3 py-2 bg-slate-50 dark:bg-[#131A26] border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-[#10b981] shrink-0" />
          {suggestedQuestions.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q, false)}
              disabled={isLoading}
              className="px-3 py-1 rounded-full bg-white dark:bg-[#0B111C] border border-slate-200 dark:border-slate-700 hover:border-[#10b981] text-[11.5px] font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat Stream */}
        <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 bg-slate-100/70 dark:bg-[#0B0F17]">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[82%] rounded-2xl rounded-br-xs bg-[#10b981] text-[#052e16] px-3.5 py-2 shadow-xs">
                    <p className="text-[13px] font-semibold leading-snug">{msg.text}</p>
                    <div className="text-[9.5px] font-bold text-[#064e3b]/80 text-right mt-1">
                      {msg.time}
                    </div>
                  </div>
                </div>
              );
            }

            if (msg.role === 'tip') {
              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="max-w-[90%] rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200 px-3 py-2 text-[12px] flex items-start gap-2">
                    <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                    <span className="whitespace-pre-line">{msg.text}</span>
                  </div>
                </div>
              );
            }

            const isSpeaking = speakingMsgId === msg.id;
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[86%] rounded-2xl rounded-bl-xs bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 shadow-xs flex items-start gap-2.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] leading-relaxed whitespace-pre-line">{msg.text}</p>
                    <div className="text-[9.5px] text-slate-400 mt-1">{msg.time}</div>
                  </div>
                  {msg.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => speakText(msg.text, msg.id, msg.detectedLang || activeVoiceLang)}
                      aria-label="Play voice response"
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 cursor-pointer ${
                        isSpeaking
                          ? 'bg-[#10b981] text-[#052e16]'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {isListening && (
            <div className="flex justify-center py-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/15 border border-red-500/40 text-red-400 text-xs font-bold">
                <span>
                  {pickLang(langCode, {
                    en: '🔴 Listening... Speak now',
                    hi: '🔴 सुन रहे हैं... बोलिए',
                    bn: '🔴 শুনছি... বলুন',
                    ur: '🔴 سن رہے ہیں... بولیں',
                    ar: '🔴 جارٍ الاستماع... تفضل'
                  })}
                </span>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs text-slate-400">
                {pickLang(langCode, {
                  en: 'Checking stats, pitch & match signals...',
                  hi: 'आँकड़े, पिच और मैच सिग्नल जाँचे जा रहे हैं...',
                  bn: 'স্ট্যাটস, পিচ ও ম্যাচ সিগন্যাল দেখা হচ্ছে...',
                  ur: 'اعدادوشمار، پچ اور میچ سگنلز دیکھے جا رہے ہیں...',
                  ar: 'جارٍ فحص الإحصائيات والملعب وإشارات المباراة...'
                })}
              </div>
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(inputText, false);
          }}
          className="px-3 py-2.5 bg-white dark:bg-[#131A26] border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0"
        >
          <button
            type="button"
            onClick={toggleListening}
            aria-label={isListening ? 'Stop listening' : 'Speak question'}
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
              isListening
                ? 'bg-[#ef4444] text-white animate-pulse'
                : 'bg-slate-100 dark:bg-[#0B111C] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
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
              en: 'Ask who will score most runs (Any language)...',
              hi: 'मैच, पिच या खिलाड़ी के बारे में कुछ भी पूछें...',
              bn: 'ম্যাচ, পিচ বা খেলোয়াড় নিয়ে যেকোনো প্রশ্ন করুন...',
              ur: 'میچ، پچ یا کھلاڑی کے بارے میں کوئی بھی سوال پوچھیں...',
              ar: 'اسأل عن المباراة أو الملعب أو أي لاعب...'
            })}
            className="flex-1 h-10 px-3.5 rounded-xl bg-slate-100 dark:bg-[#0B111C] border border-slate-200 dark:border-slate-700 text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#10b981]"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            aria-label="Send message"
            className="w-10 h-10 rounded-xl bg-[#10b981] hover:bg-[#059669] disabled:opacity-40 text-[#052e16] flex items-center justify-center shrink-0 cursor-pointer transition-colors font-bold"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
