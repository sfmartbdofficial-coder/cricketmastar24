export interface CountryPricing {
  countryCode: string;
  countryName: string;
  currencyCode: string;
  symbol: string;
  silver1Month: string;
  gold3MonthsOld: string;
  gold3Months: string;
  diamond6MonthsOld?: string;
  diamond6Months?: string;
  platinum12MonthsOld: string;
  platinum12Months: string;
}

/**
 * Local currency pricing is strictly limited to:
 * - Bangladesh (BDT ৳) via aamarPay
 * - Currencies natively supported by Paddle Billing (29 official ISO currencies)
 * All other countries seamlessly fall back to USD ($) matching Paddle checkout.
 */
const PRICING_BY_COUNTRY: Record<string, CountryPricing> = {
  BD: {
    countryCode: 'BD',
    countryName: 'Bangladesh',
    currencyCode: 'BDT',
    symbol: '৳',
    silver1Month: '৳ 199',
    gold3MonthsOld: '৳ 597',
    gold3Months: '৳ 499',
    diamond6MonthsOld: '৳ 1,194',
    diamond6Months: '৳ 899',
    platinum12MonthsOld: '৳ 2,388',
    platinum12Months: '৳ 1,499'
  },
  IN: {
    countryCode: 'IN',
    countryName: 'India',
    currencyCode: 'INR',
    symbol: '₹',
    silver1Month: '₹ 199',
    gold3MonthsOld: '₹ 599.00',
    gold3Months: '₹ 499.00',
    platinum12MonthsOld: '₹ 2399.00',
    platinum12Months: '₹ 1199.00'
  },
  GB: {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    currencyCode: 'GBP',
    symbol: '£',
    silver1Month: '£ 1.99',
    gold3MonthsOld: '£ 5.99',
    gold3Months: '£ 4.99',
    platinum12MonthsOld: '£ 23.99',
    platinum12Months: '£ 11.99'
  },
  EU: {
    countryCode: 'EU',
    countryName: 'Europe',
    currencyCode: 'EUR',
    symbol: '€',
    silver1Month: '€ 2.29',
    gold3MonthsOld: '€ 6.99',
    gold3Months: '€ 5.79',
    platinum12MonthsOld: '€ 27.99',
    platinum12Months: '€ 13.99'
  },
  AU: {
    countryCode: 'AU',
    countryName: 'Australia',
    currencyCode: 'AUD',
    symbol: 'A$',
    silver1Month: 'A$ 3.79',
    gold3MonthsOld: 'A$ 11.49',
    gold3Months: 'A$ 9.49',
    platinum12MonthsOld: 'A$ 45.99',
    platinum12Months: 'A$ 22.99'
  },
  NZ: {
    countryCode: 'NZ',
    countryName: 'New Zealand',
    currencyCode: 'NZD',
    symbol: 'NZ$',
    silver1Month: 'NZ$ 3.99',
    gold3MonthsOld: 'NZ$ 11.99',
    gold3Months: 'NZ$ 9.99',
    platinum12MonthsOld: 'NZ$ 47.99',
    platinum12Months: 'NZ$ 23.99'
  },
  CA: {
    countryCode: 'CA',
    countryName: 'Canada',
    currencyCode: 'CAD',
    symbol: 'CA$',
    silver1Month: 'CA$ 3.49',
    gold3MonthsOld: 'CA$ 10.49',
    gold3Months: 'CA$ 8.69',
    platinum12MonthsOld: 'CA$ 41.99',
    platinum12Months: 'CA$ 20.99'
  },
  ZA: {
    countryCode: 'ZA',
    countryName: 'South Africa',
    currencyCode: 'ZAR',
    symbol: 'R',
    silver1Month: 'R 45',
    gold3MonthsOld: 'R 135.00',
    gold3Months: 'R 112.00',
    platinum12MonthsOld: 'R 540.00',
    platinum12Months: 'R 270.00'
  },
  SG: {
    countryCode: 'SG',
    countryName: 'Singapore',
    currencyCode: 'SGD',
    symbol: 'S$',
    silver1Month: 'S$ 3.29',
    gold3MonthsOld: 'S$ 9.99',
    gold3Months: 'S$ 8.29',
    platinum12MonthsOld: 'S$ 39.99',
    platinum12Months: 'S$ 19.99'
  },
  TR: {
    countryCode: 'TR',
    countryName: 'Turkey',
    currencyCode: 'TRY',
    symbol: '₺',
    silver1Month: '₺ 85',
    gold3MonthsOld: '₺ 255.00',
    gold3Months: '₺ 210.00',
    platinum12MonthsOld: '₺ 999.00',
    platinum12Months: '₺ 499.00'
  },
  JP: {
    countryCode: 'JP',
    countryName: 'Japan',
    currencyCode: 'JPY',
    symbol: '¥',
    silver1Month: '¥ 380',
    gold3MonthsOld: '¥ 1140',
    gold3Months: '¥ 940',
    platinum12MonthsOld: '¥ 4560',
    platinum12Months: '¥ 2280'
  },
  US: {
    countryCode: 'US',
    countryName: 'United States',
    currencyCode: 'USD',
    symbol: '$',
    silver1Month: '$ 2.49',
    gold3MonthsOld: '$ 7.49',
    gold3Months: '$ 5.99',
    platinum12MonthsOld: '$ 29.99',
    platinum12Months: '$ 14.99'
  },
  BR: {
    countryCode: 'BR',
    countryName: 'Brazil',
    currencyCode: 'BRL',
    symbol: 'R$',
    silver1Month: 'R$ 13.90',
    gold3MonthsOld: 'R$ 41.70',
    gold3Months: 'R$ 34.90',
    platinum12MonthsOld: 'R$ 166.80',
    platinum12Months: 'R$ 89.90'
  },
  MX: {
    countryCode: 'MX',
    countryName: 'Mexico',
    currencyCode: 'MXN',
    symbol: 'MX$',
    silver1Month: 'MX$ 49',
    gold3MonthsOld: 'MX$ 147',
    gold3Months: 'MX$ 119',
    platinum12MonthsOld: 'MX$ 588',
    platinum12Months: 'MX$ 299'
  },
  CH: {
    countryCode: 'CH',
    countryName: 'Switzerland',
    currencyCode: 'CHF',
    symbol: 'CHF',
    silver1Month: 'CHF 2.20',
    gold3MonthsOld: 'CHF 6.60',
    gold3Months: 'CHF 5.40',
    platinum12MonthsOld: 'CHF 26.40',
    platinum12Months: 'CHF 13.90'
  },
  PL: {
    countryCode: 'PL',
    countryName: 'Poland',
    currencyCode: 'PLN',
    symbol: 'zł',
    silver1Month: 'zł 9.99',
    gold3MonthsOld: 'zł 29.97',
    gold3Months: 'zł 23.99',
    platinum12MonthsOld: 'zł 119.88',
    platinum12Months: 'zł 59.99'
  },
  SE: {
    countryCode: 'SE',
    countryName: 'Sweden',
    currencyCode: 'SEK',
    symbol: 'kr',
    silver1Month: 'kr 26',
    gold3MonthsOld: 'kr 78',
    gold3Months: 'kr 64',
    platinum12MonthsOld: 'kr 312',
    platinum12Months: 'kr 159'
  },
  NO: {
    countryCode: 'NO',
    countryName: 'Norway',
    currencyCode: 'NOK',
    symbol: 'kr',
    silver1Month: 'kr 27',
    gold3MonthsOld: 'kr 81',
    gold3Months: 'kr 67',
    platinum12MonthsOld: 'kr 324',
    platinum12Months: 'kr 165'
  },
  DK: {
    countryCode: 'DK',
    countryName: 'Denmark',
    currencyCode: 'DKK',
    symbol: 'kr',
    silver1Month: 'kr 17',
    gold3MonthsOld: 'kr 51',
    gold3Months: 'kr 42',
    platinum12MonthsOld: 'kr 204',
    platinum12Months: 'kr 105'
  },
  HK: {
    countryCode: 'HK',
    countryName: 'Hong Kong',
    currencyCode: 'HKD',
    symbol: 'HK$',
    silver1Month: 'HK$ 19',
    gold3MonthsOld: 'HK$ 57',
    gold3Months: 'HK$ 47',
    platinum12MonthsOld: 'HK$ 228',
    platinum12Months: 'HK$ 118'
  },
  KR: {
    countryCode: 'KR',
    countryName: 'South Korea',
    currencyCode: 'KRW',
    symbol: '₩',
    silver1Month: '₩ 3,400',
    gold3MonthsOld: '₩ 10,200',
    gold3Months: '₩ 8,400',
    platinum12MonthsOld: '₩ 40,800',
    platinum12Months: '₩ 20,900'
  },
  TH: {
    countryCode: 'TH',
    countryName: 'Thailand',
    currencyCode: 'THB',
    symbol: '฿',
    silver1Month: '฿ 89',
    gold3MonthsOld: '฿ 267',
    gold3Months: '฿ 219',
    platinum12MonthsOld: '฿ 1,068',
    platinum12Months: '฿ 549'
  },
  TW: {
    countryCode: 'TW',
    countryName: 'Taiwan',
    currencyCode: 'TWD',
    symbol: 'NT$',
    silver1Month: 'NT$ 79',
    gold3MonthsOld: 'NT$ 237',
    gold3Months: 'NT$ 195',
    platinum12MonthsOld: 'NT$ 948',
    platinum12Months: 'NT$ 480'
  },
  AR: {
    countryCode: 'AR',
    countryName: 'Argentina',
    currencyCode: 'ARS',
    symbol: 'ARS',
    silver1Month: 'ARS 2,490',
    gold3MonthsOld: 'ARS 7,470',
    gold3Months: 'ARS 5,990',
    platinum12MonthsOld: 'ARS 29,880',
    platinum12Months: 'ARS 14,990'
  },
  CN: {
    countryCode: 'CN',
    countryName: 'China',
    currencyCode: 'CNY',
    symbol: '¥',
    silver1Month: '¥ 18',
    gold3MonthsOld: '¥ 54',
    gold3Months: '¥ 44',
    platinum12MonthsOld: '¥ 216',
    platinum12Months: '¥ 108'
  },
  CO: {
    countryCode: 'CO',
    countryName: 'Colombia',
    currencyCode: 'COP',
    symbol: 'COL$',
    silver1Month: 'COL$ 10,500',
    gold3MonthsOld: 'COL$ 31,500',
    gold3Months: 'COL$ 25,900',
    platinum12MonthsOld: 'COL$ 126,000',
    platinum12Months: 'COL$ 64,900'
  },
  CZ: {
    countryCode: 'CZ',
    countryName: 'Czechia',
    currencyCode: 'CZK',
    symbol: 'Kč',
    silver1Month: 'Kč 59',
    gold3MonthsOld: 'Kč 177',
    gold3Months: 'Kč 145',
    platinum12MonthsOld: 'Kč 708',
    platinum12Months: 'Kč 359'
  },
  HU: {
    countryCode: 'HU',
    countryName: 'Hungary',
    currencyCode: 'HUF',
    symbol: 'Ft',
    silver1Month: 'Ft 950',
    gold3MonthsOld: 'Ft 2,850',
    gold3Months: 'Ft 2,290',
    platinum12MonthsOld: 'Ft 11,400',
    platinum12Months: 'Ft 5,790'
  },
  IL: {
    countryCode: 'IL',
    countryName: 'Israel',
    currencyCode: 'ILS',
    symbol: '₪',
    silver1Month: '₪ 9',
    gold3MonthsOld: '₪ 27',
    gold3Months: '₪ 22',
    platinum12MonthsOld: '₪ 108',
    platinum12Months: '₪ 54'
  },
  UA: {
    countryCode: 'UA',
    countryName: 'Ukraine',
    currencyCode: 'UAH',
    symbol: '₴',
    silver1Month: '₴ 105',
    gold3MonthsOld: '₴ 315',
    gold3Months: '₴ 249',
    platinum12MonthsOld: '₴ 1,260',
    platinum12Months: '₴ 629'
  }
};

// Eurozone countries mapped to official EUR pricing supported by Paddle
['DE', 'FR', 'ES', 'IT', 'NL', 'PT', 'BE', 'AT', 'IE', 'FI', 'GR', 'LU', 'SK', 'SI', 'EE', 'LV', 'LT', 'CY', 'MT', 'HR'].forEach((cc) => {
  PRICING_BY_COUNTRY[cc] = { ...PRICING_BY_COUNTRY.EU, countryCode: cc };
});

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  'Asia/Dhaka': 'BD',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Europe/London': 'GB',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL',
  'Europe/Lisbon': 'PT',
  'Europe/Brussels': 'BE',
  'Europe/Vienna': 'AT',
  'Europe/Dublin': 'IE',
  'Europe/Helsinki': 'FI',
  'Europe/Athens': 'GR',
  'Europe/Warsaw': 'PL',
  'Europe/Zurich': 'CH',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Prague': 'CZ',
  'Europe/Budapest': 'HU',
  'Europe/Kiev': 'UA',
  'Europe/Kyiv': 'UA',
  'Europe/Istanbul': 'TR',
  'Asia/Jerusalem': 'IL',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Brisbane': 'AU',
  'Pacific/Auckland': 'NZ',
  'Africa/Johannesburg': 'ZA',
  'Asia/Singapore': 'SG',
  'Asia/Bangkok': 'TH',
  'Asia/Hong_Kong': 'HK',
  'Asia/Seoul': 'KR',
  'Asia/Taipei': 'TW',
  'Asia/Shanghai': 'CN',
  'Asia/Tokyo': 'JP',
  'America/Sao_Paulo': 'BR',
  'America/Argentina/Buenos_Aires': 'AR',
  'America/Bogota': 'CO',
  'America/Mexico_City': 'MX',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US'
};

function withSixMonthPricing(p: CountryPricing): CountryPricing & {
  diamond6MonthsOld: string;
  diamond6Months: string;
} {
  if (p.diamond6MonthsOld && p.diamond6Months) {
    return {
      ...p,
      diamond6MonthsOld: p.diamond6MonthsOld,
      diamond6Months: p.diamond6Months
    };
  }
  const numMatch = p.silver1Month.replace(/,/g, '').match(/[\d.]+/);
  const base = numMatch ? parseFloat(numMatch[0]) : 1.99;
  const isWhole = Number.isInteger(base);
  const oldVal = isWhole ? Math.round(base * 6).toLocaleString() : (base * 6).toFixed(2);
  const discVal = isWhole ? Math.round(base * 6 * 0.75).toLocaleString() : (base * 6 * 0.75).toFixed(2);
  return {
    ...p,
    diamond6MonthsOld: `${p.symbol} ${oldVal}`,
    diamond6Months: `${p.symbol} ${discVal}`
  };
}

function formatFallbackCountryName(code: string): string {
  try {
    const dn = new Intl.DisplayNames(['en'], { type: 'region' });
    return dn.of(code) || 'Global';
  } catch {
    return 'Global';
  }
}

export function getPricingForCountryCode(code?: string | null): CountryPricing | null {
  if (!code) return null;
  const upper = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return null;
  const found = PRICING_BY_COUNTRY[upper];
  if (found) {
    return withSixMonthPricing({
      ...found,
      countryName: found.countryCode === 'EU' ? 'Europe' : formatFallbackCountryName(upper) || found.countryName
    });
  }
  return withSixMonthPricing({
    ...PRICING_BY_COUNTRY.US,
    countryCode: upper,
    countryName: formatFallbackCountryName(upper)
  });
}

export function detectCountryPricing(serverCountryCode?: string | null): CountryPricing & {
  diamond6MonthsOld: string;
  diamond6Months: string;
} {
  // 1. Server Geo-IP header country code takes highest precedence
  const fromServer = getPricingForCountryCode(serverCountryCode);
  if (fromServer) return withSixMonthPricing(fromServer);

  // 2. Device IANA Timezone detection
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) {
      if (TIMEZONE_TO_COUNTRY[tz]) {
        const tzCountry = getPricingForCountryCode(TIMEZONE_TO_COUNTRY[tz]);
        if (tzCountry) return withSixMonthPricing(tzCountry);
      }
      if (tz.startsWith('Australia/')) return withSixMonthPricing(PRICING_BY_COUNTRY.AU);
      if (tz.startsWith('Europe/')) return withSixMonthPricing(PRICING_BY_COUNTRY.EU);
    }
  } catch {
    // ignore Intl fallback
  }

  // 3. Browser / Device Locale region tag (only for supported currencies, otherwise USD)
  if (typeof navigator !== 'undefined') {
    const raw = (navigator.language || '').trim();
    const parts = raw.split('-');
    if (parts.length > 1) {
      const regionMatch = getPricingForCountryCode(parts[1]);
      if (regionMatch) return withSixMonthPricing(regionMatch);
    }
    const base = parts[0].toLowerCase();
    if (base === 'bn') return withSixMonthPricing(PRICING_BY_COUNTRY.BD);
    if (base === 'hi' || base === 'ta' || base === 'te' || base === 'mr') {
      return withSixMonthPricing(PRICING_BY_COUNTRY.IN);
    }
    if (base === 'ja') return withSixMonthPricing(PRICING_BY_COUNTRY.JP);
    if (base === 'ko') return withSixMonthPricing(PRICING_BY_COUNTRY.KR);
    if (base === 'tr') return withSixMonthPricing(PRICING_BY_COUNTRY.TR);
  }

  return withSixMonthPricing(PRICING_BY_COUNTRY.US);
}
