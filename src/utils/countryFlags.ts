/**
 * BIO-INEXA Country Flag & Location Resolution Utilities
 *
 * Maps countries and opportunity locations accurately to ISO country codes,
 * display names, and regional flag emojis. Explicitly outputs "Worldwide"
 * for global/multi-country/remote-worldwide opportunities rather than
 * assigning an inaccurate country flag.
 */

export interface ResolvedCountryFlag {
  code: string;
  country: string;
  flag: string;
  isWorldwide: boolean;
}

interface CountryDefinition {
  code: string;
  country: string;
  flag: string;
  aliases: string[];
}

export const SUPPORTED_COUNTRIES: readonly CountryDefinition[] = [
  {
    code: 'IN',
    country: 'India',
    flag: '🇮🇳',
    aliases: [
      'india',
      'pan-india',
      'pan india',
      'bengaluru',
      'bangalore',
      'hyderabad',
      'pune',
      'mumbai',
      'navi mumbai',
      'new delhi',
      'delhi',
      'ncr',
      'kolkata',
      'chennai',
      'ahmedabad',
      'vadodara',
      'noida',
      'gurugram',
      'gurgaon',
      'chandigarh',
      'mohali',
      'lucknow',
      'thiruvananthapuram',
      'trivandrum',
      'kochi',
      'coimbatore',
      'bhubaneswar',
      'guwahati',
      'jaipur',
      'indore',
      'nagpur',
      'mysuru',
      'mysore',
      'karnataka',
      'maharashtra',
      'telangana',
      'tamil nadu',
      'west bengal',
      'gujarat',
      'kerala',
      'uttar pradesh',
      'haryana',
      'punjab',
      'odisha',
      'andhra pradesh',
      'iisc',
      'iit ',
      'iiser',
      'csir',
      'icmr',
      'dbt',
      'ncbs',
      'tifr',
      'jncasr',
      'igib',
      'ccmb',
    ],
  },
  {
    code: 'US',
    country: 'USA',
    flag: '🇺🇸',
    aliases: [
      'usa',
      'u.s.a',
      'u.s.',
      'united states',
      'united states of america',
      'california',
      'massachusetts',
      'boston',
      'cambridge, ma',
      'new york',
      'san francisco',
      'san diego',
      'seattle',
      'bethesda',
      'maryland',
      'texas',
      'nih',
      'mit',
      'harvard',
      'stanford',
      'caltech',
      'cold spring harbor',
      'broad institute',
      'fulbright-nehru',
    ],
  },
  {
    code: 'GB',
    country: 'UK',
    flag: '🇬🇧',
    aliases: [
      'uk',
      'u.k.',
      'united kingdom',
      'england',
      'scotland',
      'wales',
      'london',
      'oxford',
      'cambridge, uk',
      'edinburgh',
      'manchester',
      'imperial college',
      'wellcome sanger',
      'francis crick',
      'chevening',
      'commonwealth',
    ],
  },
  {
    code: 'DE',
    country: 'Germany',
    flag: '🇩🇪',
    aliases: [
      'germany',
      'deutschland',
      'munich',
      'berlin',
      'heidelberg',
      'frankfurt',
      'stuttgart',
      'göttingen',
      'gottingen',
      'dresden',
      'hamburg',
      'bonn',
      'aachen',
      'daad',
      'max planck',
      'embl heidelberg',
      'helmholtz',
      'dkfz',
    ],
  },
  {
    code: 'CA',
    country: 'Canada',
    flag: '🇨🇦',
    aliases: [
      'canada',
      'toronto',
      'vancouver',
      'montreal',
      'ottawa',
      'calgary',
      'edmonton',
      'mitacs',
      'mcgill',
      'british columbia',
    ],
  },
  {
    code: 'AU',
    country: 'Australia',
    flag: '🇦🇺',
    aliases: [
      'australia',
      'sydney',
      'melbourne',
      'brisbane',
      'canberra',
      'perth',
      'adelaide',
      'csiro',
      'monash',
      'queensland',
    ],
  },
  {
    code: 'JP',
    country: 'Japan',
    flag: '🇯🇵',
    aliases: [
      'japan',
      'tokyo',
      'kyoto',
      'osaka',
      'okinawa',
      'tsukuba',
      'mext',
      'oist',
      'riken',
      'utokyo',
    ],
  },
  {
    code: 'SG',
    country: 'Singapore',
    flag: '🇸🇬',
    aliases: ['singapore', 'a*star', 'astar', 'nus singapore', 'ntu singapore', 'singa'],
  },
  {
    code: 'FR',
    country: 'France',
    flag: '🇫🇷',
    aliases: [
      'france',
      'paris',
      'lyon',
      'marseille',
      'toulouse',
      'strasbourg',
      'institut pasteur',
      'pasteur',
      'cnrs',
      'charpak',
      'eiffel',
    ],
  },
  {
    code: 'CH',
    country: 'Switzerland',
    flag: '🇨🇭',
    aliases: [
      'switzerland',
      'zurich',
      'zürich',
      'lausanne',
      'basel',
      'geneva',
      'eth zurich',
      'epfl',
      'novartis',
      'roche',
    ],
  },
  {
    code: 'IT',
    country: 'Italy',
    flag: '🇮🇹',
    aliases: [
      'italy',
      'rome',
      'milan',
      'bologna',
      'padua',
      'padova',
      'turin',
      'torino',
      'florence',
      'naples',
      'trieste',
      'icgeb trieste',
      'dsu',
      'edisu',
      'laziodisco',
      'maeci',
    ],
  },
  {
    code: 'IE',
    country: 'Ireland',
    flag: '🇮🇪',
    aliases: ['ireland', 'dublin', 'cork', 'galway', 'trinity college dublin', 'ucd'],
  },
  {
    code: 'TW',
    country: 'Taiwan',
    flag: '🇹🇼',
    aliases: ['taiwan', 'taipei', 'academia sinica', 'tigp', 'moe taiwan'],
  },
  {
    code: 'NL',
    country: 'Netherlands',
    flag: '🇳🇱',
    aliases: ['netherlands', 'holland', 'amsterdam', 'wageningen', 'leiden', 'utrecht', 'delft'],
  },
  {
    code: 'SE',
    country: 'Sweden',
    flag: '🇸🇪',
    aliases: ['sweden', 'stockholm', 'uppsala', 'lund', 'karolinska'],
  },
  {
    code: 'AT',
    country: 'Austria',
    flag: '🇦🇹',
    aliases: ['austria', 'vienna', 'graz', 'innsbruck', 'ist austria', 'ista', 'vbc'],
  },
  {
    code: 'BE',
    country: 'Belgium',
    flag: '🇧🇪',
    aliases: ['belgium', 'brussels', 'leuven', 'ghent', 'antwerp'],
  },
  {
    code: 'PL',
    country: 'Poland',
    flag: '🇵🇱',
    aliases: ['poland', 'krakow', 'kraków', 'warsaw', 'gdansk', 'wroclaw'],
  },
  {
    code: 'DK',
    country: 'Denmark',
    flag: '🇩🇰',
    aliases: ['denmark', 'copenhagen', 'aarhus'],
  },
  {
    code: 'NO',
    country: 'Norway',
    flag: '🇳🇴',
    aliases: ['norway', 'oslo', 'bergen', 'trondheim'],
  },
  {
    code: 'FI',
    country: 'Finland',
    flag: '🇫🇮',
    aliases: ['finland', 'helsinki', 'turku', 'tampere'],
  },
  {
    code: 'ES',
    country: 'Spain',
    flag: '🇪🇸',
    aliases: ['spain', 'madrid', 'barcelona', 'valencia', 'cnio', 'crg'],
  },
  {
    code: 'KR',
    country: 'South Korea',
    flag: '🇰🇷',
    aliases: ['south korea', 'korea', 'seoul', 'kaist', 'gks', 'kgsp'],
  },
  {
    code: 'CN',
    country: 'China',
    flag: '🇨🇳',
    aliases: ['china', 'beijing', 'shanghai', 'tsinghua', 'peking', 'csc scholarship'],
  },
  {
    code: 'NZ',
    country: 'New Zealand',
    flag: '🇳🇿',
    aliases: ['new zealand', 'auckland', 'wellington', 'otago'],
  },
  {
    code: 'HU',
    country: 'Hungary',
    flag: '🇭🇺',
    aliases: ['hungary', 'budapest', 'stipendium hungaricum'],
  },
  {
    code: 'SA',
    country: 'Saudi Arabia',
    flag: '🇸🇦',
    aliases: ['saudi arabia', 'thuwal', 'riyadh', 'kaust'],
  },
  {
    code: 'AE',
    country: 'UAE',
    flag: '🇦🇪',
    aliases: ['uae', 'united arab emirates', 'dubai', 'abu dhabi'],
  },
  {
    code: 'EU',
    country: 'Europe',
    flag: '🇪🇺',
    aliases: [
      'europe',
      'european union',
      'erasmus',
      'multiple european countries',
      'multi-country (europe)',
      'eu member states',
    ],
  },
] as const;

const WORLDWIDE_PATTERNS: RegExp[] = [
  /\bworldwide\b/i,
  /\bglobal\b/i,
  /\binternational\s*\(multiple/i,
  /\bmultiple countries\b/i,
  /\bmulti-?country\b/i,
  /\bany country\b/i,
  /\ball countries\b/i,
];

const EXACT_ALIAS_MAP = new Map<string, CountryDefinition>();
for (const def of SUPPORTED_COUNTRIES) {
  EXACT_ALIAS_MAP.set(def.country.toLowerCase(), def);
  EXACT_ALIAS_MAP.set(def.code.toLowerCase(), def);
  for (const alias of def.aliases) {
    EXACT_ALIAS_MAP.set(alias.toLowerCase(), def);
  }
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsKeyword(haystack: string, needle: string): boolean {
  const cleanNeedle = needle.trim().toLowerCase();
  if (!cleanNeedle) return false;
  if (cleanNeedle.length <= 3) {
    const regex = new RegExp(`(?:^|[\\s,;/(\\-])${escapeRegExp(cleanNeedle)}(?:$|[\\s,;/).\\-])`, 'i');
    return regex.test(haystack);
  }
  return haystack.includes(cleanNeedle);
}

/**
 * Resolves a country string and/or free-text location string into a verified
 * country name + flag emoji, or "Worldwide" if multi-country/global/unspecified.
 */
export function resolveCountryFlag(
  countryOrLocation?: string | null,
  fallbackLocation?: string | null
): ResolvedCountryFlag {
  const primary = String(countryOrLocation || '').trim();
  const secondary = String(fallbackLocation || '').trim();
  const combined = [primary, secondary].filter(Boolean).join(' · ');

  if (!combined) {
    return { code: 'WORLD', country: 'Worldwide', flag: '🌐', isWorldwide: true };
  }

  // 1. Direct exact country match first (e.g., "India", "Germany", "Europe")
  if (primary) {
    const exact = EXACT_ALIAS_MAP.get(primary.toLowerCase());
    if (exact) {
      return {
        code: exact.code,
        country: exact.country,
        flag: exact.flag,
        isWorldwide: false,
      };
    }
  }

  // 2. Check explicit Worldwide / Global strings
  if (WORLDWIDE_PATTERNS.some((re) => re.test(primary || combined))) {
    // If explicitly mentions Europe multi-country, show Europe
    if (/europe/i.test(primary || combined)) {
      return { code: 'EU', country: 'Europe', flag: '🇪🇺', isWorldwide: false };
    }
    return { code: 'WORLD', country: 'Worldwide', flag: '🌐', isWorldwide: true };
  }

  // 3. Detect if multiple distinct countries appear in the location (e.g., "India, Singapore, Japan & China")
  const lower = combined.toLowerCase();
  const matchedDefs: CountryDefinition[] = [];
  for (const def of SUPPORTED_COUNTRIES) {
    if (def.code === 'EU') continue;
    const matched =
      containsKeyword(lower, def.country) ||
      def.aliases.some((alias) => containsKeyword(lower, alias));
    if (matched) {
      matchedDefs.push(def);
    }
  }

  if (matchedDefs.length === 1) {
    return {
      code: matchedDefs[0].code,
      country: matchedDefs[0].country,
      flag: matchedDefs[0].flag,
      isWorldwide: false,
    };
  }

  if (matchedDefs.length > 1) {
    // Multi-country international programme -> Worldwide (unless strictly Europe)
    const europeCodes = new Set(['DE', 'FR', 'CH', 'IT', 'IE', 'NL', 'SE', 'AT', 'BE', 'PL', 'DK', 'NO', 'FI', 'ES', 'GB', 'HU']);
    if (matchedDefs.every((d) => europeCodes.has(d.code))) {
      return { code: 'EU', country: 'Europe', flag: '🇪🇺', isWorldwide: false };
    }
    return { code: 'WORLD', country: 'Worldwide', flag: '🌐', isWorldwide: true };
  }

  // Check Europe fallback
  const euDef = SUPPORTED_COUNTRIES.find((d) => d.code === 'EU');
  if (euDef && euDef.aliases.some((alias) => containsKeyword(lower, alias))) {
    return { code: 'EU', country: 'Europe', flag: '🇪🇺', isWorldwide: false };
  }

  // Online / Virtual / Remote without a specific country -> Worldwide
  if (/\b(online|virtual|remote|webinar|anywhere)\b/i.test(lower)) {
    return { code: 'WORLD', country: 'Worldwide', flag: '🌐', isWorldwide: true };
  }

  return { code: 'WORLD', country: 'Worldwide', flag: '🌐', isWorldwide: true };
}

/**
 * Formats a concise label such as "🇮🇳 India" or "Worldwide" for select options and metadata.
 */
export function formatCountryWithFlag(
  countryOrLocation?: string | null,
  fallbackLocation?: string | null
): string {
  const resolved = resolveCountryFlag(countryOrLocation, fallbackLocation);
  if (resolved.isWorldwide) {
    return 'Worldwide';
  }
  return `${resolved.flag} ${resolved.country}`;
}

/**
 * Extracts sorted unique canonical countries from a list of items with country/location fields.
 */
export function extractUniqueCountries<T>(
  items: T[],
  getCountryAndLocation: (item: T) => { country?: string | null; location?: string | null }
): string[] {
  const seen = new Set<string>();
  for (const item of items) {
    const { country, location } = getCountryAndLocation(item);
    const resolved = resolveCountryFlag(country, location);
    seen.add(resolved.country);
  }
  return Array.from(seen).sort((a, b) => {
    if (a === 'India') return -1;
    if (b === 'India') return 1;
    if (a === 'Worldwide') return 1;
    if (b === 'Worldwide') return -1;
    return a.localeCompare(b);
  });
}
