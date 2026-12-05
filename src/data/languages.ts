export interface WorldLanguage {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

export const WORLD_LANGUAGES: WorldLanguage[] = [
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩' },
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'fa', name: 'Persian', nativeName: 'فارسی', flag: '🇮🇷' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', flag: '🇮🇳' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
  { code: 'si', name: 'Sinhala', nativeName: 'සිංහල', flag: '🇱🇰' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', flag: '🇳🇵' },
  { code: 'af', name: 'Afrikaans', nativeName: 'Afrikaans', flag: '🇿🇦' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', flag: '🇲🇾' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', flag: '🇰🇪' }
];

const USER_LANG_STORAGE_KEY = 'appLang';
const LEGACY_LANG_STORAGE_KEY = 'cricket_master_user_lang_v1';
const MANUAL_LANG_FLAG_KEY = 'cricket_master_manual_lang_flag_v1';

const TIMEZONE_TO_LANG: Record<string, { langCode: string; countryLabel: string }> = {
  'Asia/Kolkata': { langCode: 'hi', countryLabel: 'India' },
  'Asia/Calcutta': { langCode: 'hi', countryLabel: 'India' },
  'Asia/Dhaka': { langCode: 'bn', countryLabel: 'Bangladesh' },
  'Asia/Karachi': { langCode: 'ur', countryLabel: 'Pakistan' },
  'Asia/Riyadh': { langCode: 'ar', countryLabel: 'Saudi Arabia' },
  'Asia/Dubai': { langCode: 'ar', countryLabel: 'UAE' },
  'Asia/Qatar': { langCode: 'ar', countryLabel: 'Qatar' },
  'Asia/Kuwait': { langCode: 'ar', countryLabel: 'Kuwait' },
  'Asia/Muscat': { langCode: 'ar', countryLabel: 'Oman' },
  'Asia/Bahrain': { langCode: 'ar', countryLabel: 'Bahrain' },
  'Africa/Cairo': { langCode: 'ar', countryLabel: 'Egypt' },
  'Asia/Baghdad': { langCode: 'ar', countryLabel: 'Iraq' },
  'Asia/Amman': { langCode: 'ar', countryLabel: 'Jordan' },
  'Asia/Tehran': { langCode: 'fa', countryLabel: 'Iran' },
  'Asia/Kabul': { langCode: 'fa', countryLabel: 'Afghanistan' },
  'Asia/Colombo': { langCode: 'si', countryLabel: 'Sri Lanka' },
  'Asia/Kathmandu': { langCode: 'ne', countryLabel: 'Nepal' },
  'Asia/Katmandu': { langCode: 'ne', countryLabel: 'Nepal' },
  'Europe/Istanbul': { langCode: 'tr', countryLabel: 'Turkey' },
  'Asia/Jakarta': { langCode: 'id', countryLabel: 'Indonesia' },
  'Asia/Kuala_Lumpur': { langCode: 'ms', countryLabel: 'Malaysia' },
  'Asia/Bangkok': { langCode: 'th', countryLabel: 'Thailand' },
  'Asia/Ho_Chi_Minh': { langCode: 'vi', countryLabel: 'Vietnam' },
  'Asia/Tokyo': { langCode: 'ja', countryLabel: 'Japan' },
  'Asia/Seoul': { langCode: 'ko', countryLabel: 'South Korea' },
  'Asia/Shanghai': { langCode: 'zh', countryLabel: 'China' },
  'Europe/Paris': { langCode: 'fr', countryLabel: 'France' },
  'Europe/Berlin': { langCode: 'de', countryLabel: 'Germany' },
  'Europe/Madrid': { langCode: 'es', countryLabel: 'Spain' },
  'America/Mexico_City': { langCode: 'es', countryLabel: 'Mexico' },
  'America/Argentina/Buenos_Aires': { langCode: 'es', countryLabel: 'Argentina' },
  'Europe/Lisbon': { langCode: 'pt', countryLabel: 'Portugal' },
  'America/Sao_Paulo': { langCode: 'pt', countryLabel: 'Brazil' },
  'Europe/Rome': { langCode: 'it', countryLabel: 'Italy' },
  'Europe/Amsterdam': { langCode: 'nl', countryLabel: 'Netherlands' },
  'Europe/Moscow': { langCode: 'ru', countryLabel: 'Russia' },
  'Africa/Nairobi': { langCode: 'sw', countryLabel: 'Kenya' },
  'Africa/Johannesburg': { langCode: 'af', countryLabel: 'South Africa' },
  'Europe/London': { langCode: 'en', countryLabel: 'United Kingdom' },
  'America/New_York': { langCode: 'en', countryLabel: 'United States' },
  'America/Chicago': { langCode: 'en', countryLabel: 'United States' },
  'America/Los_Angeles': { langCode: 'en', countryLabel: 'United States' },
  'America/Toronto': { langCode: 'en', countryLabel: 'Canada' },
  'Australia/Sydney': { langCode: 'en', countryLabel: 'Australia' },
  'Australia/Melbourne': { langCode: 'en', countryLabel: 'Australia' },
  'Pacific/Auckland': { langCode: 'en', countryLabel: 'New Zealand' },
  'Asia/Singapore': { langCode: 'en', countryLabel: 'Singapore' }
};

export function normalizeStoredLangCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const base = raw.trim().toLowerCase().split('-')[0];
  return WORLD_LANGUAGES.some((l) => l.code === base) ? base : null;
}

export function getBcp47ForLangCode(langCode: string): string {
  switch (langCode) {
    case 'bn':
      return 'bn-BD';
    case 'hi':
      return 'hi-IN';
    case 'ur':
      return 'ur-PK';
    case 'ar':
      return 'ar-SA';
    case 'fa':
      return 'fa-IR';
    case 'ta':
      return 'ta-IN';
    case 'te':
      return 'te-IN';
    case 'mr':
      return 'mr-IN';
    case 'gu':
      return 'gu-IN';
    case 'kn':
      return 'kn-IN';
    case 'ml':
      return 'ml-IN';
    case 'pa':
      return 'pa-IN';
    case 'si':
      return 'si-LK';
    case 'ne':
      return 'ne-NP';
    case 'af':
      return 'af-ZA';
    case 'es':
      return 'es-ES';
    case 'fr':
      return 'fr-FR';
    case 'de':
      return 'de-DE';
    case 'pt':
      return 'pt-BR';
    case 'it':
      return 'it-IT';
    case 'nl':
      return 'nl-NL';
    case 'ru':
      return 'ru-RU';
    case 'ja':
      return 'ja-JP';
    case 'ko':
      return 'ko-KR';
    case 'zh':
      return 'zh-CN';
    case 'id':
      return 'id-ID';
    case 'ms':
      return 'ms-MY';
    case 'th':
      return 'th-TH';
    case 'vi':
      return 'vi-VN';
    case 'tr':
      return 'tr-TR';
    case 'sw':
      return 'sw-KE';
    default:
      return 'en-US';
  }
}

export function hasManualLanguagePreference(): boolean {
  try {
    return localStorage.getItem(MANUAL_LANG_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveManualLanguagePreference(langCode: string): void {
  try {
    localStorage.setItem(USER_LANG_STORAGE_KEY, getBcp47ForLangCode(langCode));
    localStorage.setItem(LEGACY_LANG_STORAGE_KEY, langCode);
    localStorage.setItem(MANUAL_LANG_FLAG_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

export function clearManualLanguagePreference(): void {
  try {
    localStorage.removeItem(USER_LANG_STORAGE_KEY);
    localStorage.removeItem(LEGACY_LANG_STORAGE_KEY);
    localStorage.removeItem(MANUAL_LANG_FLAG_KEY);
  } catch {
    // ignore storage errors
  }
}

export function detectLanguageFromCountryOrDevice(): {
  langCode: string;
  uiLang: 'bn' | 'en';
  detectedBy: 'saved' | 'timezone' | 'locale' | 'default';
  countryLabel?: string;
} {
  // 1. Respect user's manually saved preference first
  try {
    if (localStorage.getItem(MANUAL_LANG_FLAG_KEY) === '1') {
      const savedRaw =
        localStorage.getItem(LEGACY_LANG_STORAGE_KEY) || localStorage.getItem(USER_LANG_STORAGE_KEY);
      const saved = normalizeStoredLangCode(savedRaw);
      if (saved) {
        return {
          langCode: saved,
          uiLang: saved === 'bn' ? 'bn' : 'en',
          detectedBy: 'saved'
        };
      }
    }
  } catch {
    // ignore storage error
  }

  // 2. Auto-detect Country via Device Timezone (Asia/Dhaka=bn, Asia/Kolkata=hi, Asia/Karachi=ur, etc.)
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_TO_LANG[tz]) {
      const tzMatch = TIMEZONE_TO_LANG[tz];
      return {
        langCode: tzMatch.langCode,
        uiLang: tzMatch.langCode === 'bn' ? 'bn' : 'en',
        detectedBy: 'timezone',
        countryLabel: tzMatch.countryLabel
      };
    }
  } catch {
    // ignore Intl error
  }

  // 3. Fallback to Device / Browser navigator.language
  if (typeof navigator !== 'undefined') {
    const navLang = (navigator.language || '').toLowerCase();
    let matchedCode: string | null = null;
    let countryLabel: string | undefined;

    if (navLang.includes('-in') || navLang.startsWith('hi')) {
      matchedCode = 'hi';
      countryLabel = 'India';
    } else if (navLang.startsWith('bn') || navLang.includes('-bd')) {
      matchedCode = 'bn';
      countryLabel = 'Bangladesh';
    } else if (navLang.startsWith('ur') || navLang.includes('-pk')) {
      matchedCode = 'ur';
      countryLabel = 'Pakistan';
    } else if (navLang.startsWith('ar') || navLang.includes('-sa') || navLang.includes('-ae')) {
      matchedCode = 'ar';
      countryLabel = 'Arab Region';
    } else if (navLang.startsWith('fa') || navLang.includes('-ir')) {
      matchedCode = 'fa';
      countryLabel = 'Iran';
    } else {
      const base = navLang.split('-')[0];
      const matched = WORLD_LANGUAGES.find((l) => l.code === base);
      if (matched) matchedCode = matched.code;
    }

    if (matchedCode) {
      return {
        langCode: matchedCode,
        uiLang: matchedCode === 'bn' ? 'bn' : 'en',
        detectedBy: 'locale',
        countryLabel
      };
    }
  }

  return { langCode: 'en', uiLang: 'en', detectedBy: 'default' };
}

export function detectInitialLanguage(): { langCode: string; uiLang: 'bn' | 'en' } {
  const detected = detectLanguageFromCountryOrDevice();
  return { langCode: detected.langCode, uiLang: detected.uiLang };
}
