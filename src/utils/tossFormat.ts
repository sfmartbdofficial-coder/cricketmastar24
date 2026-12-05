import { pickLang } from '../data/i18n';

export interface FormattedTossInfo {
  isCompleted: boolean;
  label: string;
}

export function hasTossWinner(tossText?: string): boolean {
  const clean = (tossText || '').trim();
  if (!clean) return false;
  if (/scheduled|pending|tbd|not\s+yet|^toss\s+at\b/i.test(clean)) {
    return false;
  }
  return /won\s+the\s+toss|opt(?:ed)?\s+to|elected\s+to|chose\s+to|টসে\s+জিতে|টস\s+জিতে/i.test(
    clean
  );
}

export function formatTossLabel(
  tossText: string | undefined,
  langCode: string = 'en'
): FormattedTossInfo {
  const clean = (tossText || '').trim();

  if (hasTossWinner(clean)) {
    const match = clean.match(
      /^(.*?)\s+(?:won\s+the\s+toss(?:\s+and\s+(?:elected|opted|chose)\s+to)?|opt(?:ed)?\s+to|elected\s+to|chose\s+to)\s+(bat|bowl|field)\b/i
    );

    if (match) {
      const winner = match[1].trim();
      const rawDecision = match[2].toLowerCase();
      const isBat = rawDecision === 'bat';

      return {
        isCompleted: true,
        label: pickLang(langCode, {
          en: `${winner} won the toss • Elected to ${isBat ? 'bat' : 'bowl'}`,
          bn: `${winner} টসে জিতেছে • আগে ${isBat ? 'ব্যাট' : 'বোলিং'} করবে`,
          hi: `${winner} ने टॉस जीता • पहले ${isBat ? 'बल्लेबाज़ी' : 'गेंदबाज़ी'}`,
          ur: `${winner} نے ٹاس جیتا • پہلے ${isBat ? 'بیٹنگ' : 'بولنگ'}`,
          ar: `${winner} فاز بالقرعة • اختار ${isBat ? 'الضرب' : 'البولينج'}`,
          fa: `${winner} قرعه را برد • انتخاب ${isBat ? 'توپ‌زنی' : 'توپ‌اندازی'}`
        })
      };
    }

    return {
      isCompleted: true,
      label: clean
    };
  }

  const timeMatch = clean.match(/^toss\s+at\s+(.+)$/i);
  if (timeMatch) {
    const timeStr = timeMatch[1].trim();
    return {
      isCompleted: false,
      label: pickLang(langCode, {
        en: `Toss at ${timeStr} • Pending`,
        bn: `টস: ${timeStr} • এখনো হয়নি`,
        hi: `टॉस: ${timeStr} • अभी बाकी`,
        ur: `ٹاس: ${timeStr} • ابھی باقی`,
        ar: `القرعة: ${timeStr} • قريباً`
      })
    };
  }

  return {
    isCompleted: false,
    label:
      clean ||
      pickLang(langCode, {
        en: 'Toss scheduled shortly',
        bn: 'টস কিছুক্ষণের মধ্যে হবে',
        hi: 'टॉस जल्द होगा',
        ur: 'ٹاس جلد ہوگا',
        ar: 'القرعة قريباً'
      })
  };
}
