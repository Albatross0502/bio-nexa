import { resolveCountryFlag } from '../utils/countryFlags';

export type SnapshotWorkshopRegistrationState =
  | 'open-now'
  | 'opening-soon'
  | 'check-or-open-call';

export type SnapshotWorkshopCostFilter = 'all' | 'free' | 'paid' | 'unspecified';

export interface SnapshotWorkshopEntry {
  id: string;
  program: string;
  country: string;
  flag: string;
  isGlobal: boolean;
  organizer: string;
  eventDates: string;
  locationNote: string;
  registrationState: SnapshotWorkshopRegistrationState;
  registrationLabel: string;
  audienceLabel: string;
  costType: 'free' | 'paid' | 'unspecified';
  costLabel: string;
  focusDomain: string;
  detailsAndDeadline: string;
  cautionNote?: string;
  /** Official institutional root URL only when already curated and verified in BIO-INEXA's repository. */
  verifiedInstituteUrl?: string;
  verifiedInstituteLabel?: string;
}

export interface SnapshotWorkshopFilterCriteria {
  registrationState?: 'all' | SnapshotWorkshopRegistrationState;
  country?: string;
  cost?: SnapshotWorkshopCostFilter;
  query?: string;
}

export const COMBINED_WORKSHOPS_PDF_2027_URL =
  '/assets/aistudio/bio-inexa-combined00000000000000000_4385dad5.pdf';

export const WORKSHOPS_2027_SNAPSHOT_META = {
  title: 'Biotechnology and Life Sciences Workshops 2027',
  compiledDate: '17 December 2026',
  targetAudience: 'For BTech, MTech and PhD students',
  sectionTitle: 'Open or opening soon',
  indianStudentsTitle: 'For Indian students',
  indianStudentsNoDatesNote:
    "No 2027 dates were found yet for the regular Indian hands-on workshops. IISER Pune's genomics workshop ran in July 2026. It was free, limited to 20 students and mainly for new PhD students. A 2027 edition may follow, but it is not confirmed.",
  indianStudentsPortalsNote:
    "Watch IndiaBioscience's events page and BioClues for new announcements, since many workshops there run online or hybrid.",
  officialConfirmReminder:
    'Always confirm dates and eligibility on each official page before registering.',
  iiserPuneOfficialUrl: 'https://www.iiserpune.ac.in/',
} as const;

function resolveWorkshopCountryMeta(country: string): { flag: string; isGlobal: boolean } {
  const clean = country.trim();
  if (/^global/i.test(clean)) {
    return { flag: '🌐', isGlobal: true };
  }
  const resolved = resolveCountryFlag(clean);
  return { flag: resolved.flag, isGlobal: resolved.isWorldwide };
}

export const WORKSHOPS_2027_SNAPSHOT_ENTRIES: readonly SnapshotWorkshopEntry[] = [
  {
    id: 'ws-2027-efb-biobased-materials',
    program: 'EFB European Workshop on Biobased Materials',
    country: 'Poland',
    ...resolveWorkshopCountryMeta('Poland'),
    organizer: 'European Federation of Biotechnology (EFB)',
    eventDates: '1–5 February 2027',
    locationNote: 'Krakow, Poland',
    registrationState: 'open-now',
    registrationLabel: 'Registration open',
    audienceLabel: 'Ph.D. students, postdocs & early-career scientists',
    costType: 'unspecified',
    costLabel: 'Check official page',
    focusDomain: 'Biotechnology & Bioprocess Engineering',
    detailsAndDeadline:
      '1-5 February 2027, Krakow. For PhD students, postdocs and early-career scientists in biotechnology and bioprocess engineering. Registration open.',
  },
  {
    id: 'ws-2027-iit-madras-cell-to-computation',
    program: 'Cell to Computation (IIT Madras)',
    country: 'India',
    ...resolveWorkshopCountryMeta('India'),
    organizer: 'IIT Madras (Bhupat & Jyoti Mehta School of Biosciences / Biotech)',
    eventDates: '19–20 February 2027',
    locationNote: 'IIT Madras, Chennai',
    registrationState: 'open-now',
    registrationLabel: 'Registration open (19 Oct – 30 Jan 2027)',
    audienceLabel: 'Biotech & computational biology participants',
    costType: 'unspecified',
    costLabel: 'Check official page',
    focusDomain: 'Biotherapeutics manufacturing, systems biology & AI/ML',
    detailsAndDeadline:
      '19-20 February 2027. Biotherapeutics manufacturing, systems biology and AI/ML. Registration 19 October to 30 January 2027; open.',
    verifiedInstituteUrl: 'https://biotech.iitm.ac.in/',
    verifiedInstituteLabel: 'IIT Madras Biotech',
  },
  {
    id: 'ws-2027-icts-mcbs',
    program: 'ICTS Bengaluru program MCBS 2027',
    country: 'India',
    ...resolveWorkshopCountryMeta('India'),
    organizer: 'International Centre for Theoretical Sciences (ICTS-TIFR)',
    eventDates: '1–12 March 2027',
    locationNote: 'ICTS Bengaluru',
    registrationState: 'check-or-open-call',
    registrationLabel: 'Eligibility not confirmed · Check ICTS page',
    audienceLabel: 'Eligibility not confirmed (check ICTS page)',
    costType: 'unspecified',
    costLabel: 'Check ICTS page',
    focusDomain: 'Quantitative & Computational Biosciences (MCBS 2027)',
    detailsAndDeadline:
      '1-12 March 2027 at ICTS Bengaluru. Eligibility not confirmed; check the ICTS page.',
    cautionNote: 'Eligibility not confirmed; verify directly on the ICTS program page.',
    verifiedInstituteUrl: 'https://www.icts.res.in/',
    verifiedInstituteLabel: 'ICTS-TIFR Official',
  },
  {
    id: 'ws-2027-norwich-engbio-day',
    program: 'Norwich EngBio Day (Earlham Institute)',
    country: 'UK',
    ...resolveWorkshopCountryMeta('UK'),
    organizer: 'Earlham Institute',
    eventDates: '10 June 2027',
    locationNote: 'Norwich, UK',
    registrationState: 'opening-soon',
    registrationLabel: 'Opens January 2027 · Deadline 16 May 2027',
    audienceLabel: 'Open to all',
    costType: 'free',
    costLabel: 'Free · Open to all',
    focusDomain: 'Synthetic & Computational Biology',
    detailsAndDeadline:
      '10 June 2027. Free; open to all. Synthetic and computational biology. Registrations open January 2027; deadline 16 May 2027.',
  },
  {
    id: 'ws-2027-bio-international-convention',
    program: 'BIO International Convention',
    country: 'USA',
    ...resolveWorkshopCountryMeta('USA'),
    organizer: 'Biotechnology Innovation Organization (BIO)',
    eventDates: '7–10 June 2027',
    locationNote: 'Philadelphia, USA',
    registrationState: 'opening-soon',
    registrationLabel: 'Registration opens January 2027',
    audienceLabel: 'Industry networking event',
    costType: 'paid',
    costLabel: 'Basic Access pass: $600',
    focusDomain: 'Global Biopharma & Industry Networking',
    detailsAndDeadline:
      '7-10 June 2027, Philadelphia. Registration opens January 2027. Basic Access pass is $600. Industry networking event.',
  },
  {
    id: 'ws-2027-bay-area-biotech-day',
    program: 'Bay Area Biotech Day (Berkeley)',
    country: 'USA',
    ...resolveWorkshopCountryMeta('USA'),
    organizer: 'UC Berkeley / Bay Area Biotech Day',
    eventDates: 'Full-day 2027 event',
    locationNote: 'Berkeley, California, USA',
    registrationState: 'opening-soon',
    registrationLabel: 'Registration opens February 2027',
    audienceLabel: 'Industry, faculty, postdocs & graduate students',
    costType: 'unspecified',
    costLabel: 'Check official page',
    focusDomain: 'Industry, Faculty & Translational Biotech',
    detailsAndDeadline:
      'Full-day event for industry, faculty, postdocs and graduate students. Registration opens February 2027.',
  },
  {
    id: 'ws-2027-embl-symposium-workshops',
    program: 'EMBL symposium workshops and tutorials',
    country: 'Global (venue TBC)',
    ...resolveWorkshopCountryMeta('Global (venue TBC)'),
    organizer: 'European Molecular Biology Laboratory (EMBL)',
    eventDates: '11 May 2027',
    locationNote: 'Venue not confirmed (TBC)',
    registrationState: 'check-or-open-call',
    registrationLabel: 'Registration not open yet · Open call',
    audienceLabel: 'Participants chosen through an open call',
    costType: 'unspecified',
    costLabel: 'Open call · Venue TBC',
    focusDomain: 'Symposium Workshops & Scientific Tutorials',
    detailsAndDeadline:
      '11 May 2027. Registration not open yet. Participants are chosen through an open call. Venue not confirmed.',
    cautionNote: 'Registration not open yet and venue is not confirmed; selection is by open call.',
    verifiedInstituteUrl: 'https://www.embl.org/',
    verifiedInstituteLabel: 'EMBL Portal',
  },
];

export function getSnapshotWorkshopCounts(
  entries: readonly SnapshotWorkshopEntry[] = WORKSHOPS_2027_SNAPSHOT_ENTRIES
) {
  let openNow = 0;
  let openingSoon = 0;
  let checkOrOpenCall = 0;
  let freeCount = 0;
  const countries = new Set<string>();

  for (const item of entries) {
    if (item.registrationState === 'open-now') openNow += 1;
    else if (item.registrationState === 'opening-soon') openingSoon += 1;
    else if (item.registrationState === 'check-or-open-call') checkOrOpenCall += 1;
    if (item.costType === 'free') freeCount += 1;
    countries.add(item.country);
  }

  return {
    total: entries.length,
    openNow,
    openingSoon,
    checkOrOpenCall,
    freeCount,
    distinctDestinations: countries.size,
  };
}

export function extractSnapshotWorkshopCountries(
  entries: readonly SnapshotWorkshopEntry[] = WORKSHOPS_2027_SNAPSHOT_ENTRIES
): Array<{ country: string; flag: string; count: number }> {
  const counts = new Map<string, { country: string; flag: string; count: number }>();
  for (const item of entries) {
    const existing = counts.get(item.country);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(item.country, { country: item.country, flag: item.flag, count: 1 });
    }
  }
  return Array.from(counts.values()).sort((a, b) => {
    if (a.country === 'India') return -1;
    if (b.country === 'India') return 1;
    if (a.country.startsWith('Global')) return 1;
    if (b.country.startsWith('Global')) return -1;
    return a.country.localeCompare(b.country);
  });
}

export function filterSnapshotWorkshops(
  entries: readonly SnapshotWorkshopEntry[],
  criteria: SnapshotWorkshopFilterCriteria
): SnapshotWorkshopEntry[] {
  const regState = criteria.registrationState || 'all';
  const country = (criteria.country || 'all').trim().toLowerCase();
  const cost = criteria.cost || 'all';
  const query = (criteria.query || '').trim().toLowerCase();

  return entries.filter((entry) => {
    if (regState !== 'all' && entry.registrationState !== regState) {
      return false;
    }

    if (country !== 'all' && entry.country.toLowerCase() !== country) {
      return false;
    }

    if (cost !== 'all' && entry.costType !== cost) {
      return false;
    }

    if (query) {
      const haystack = [
        entry.program,
        entry.country,
        entry.organizer,
        entry.eventDates,
        entry.locationNote,
        entry.focusDomain,
        entry.audienceLabel,
        entry.detailsAndDeadline,
        entry.costLabel,
        entry.cautionNote || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Generates an official-page search lookup URL for each 2027 workshop without fabricating
 * unverified registration links.
 */
export function buildOfficialWorkshopLookupUrl(entry: SnapshotWorkshopEntry): {
  url: string;
  label: string;
} {
  const suffix = entry.isGlobal ? '2027 official page' : `${entry.country} 2027 official page`;
  const query = encodeURIComponent(`${entry.program} ${suffix}`);
  return {
    url: `https://www.google.com/search?q=${query}`,
    label: 'Verify Official Page',
  };
}

export function buildOfficialCommunityWatchUrl(portalName: 'IndiaBioscience events' | 'BioClues workshops'): string {
  return `https://www.google.com/search?q=${encodeURIComponent(`${portalName} India biotechnology`)}`;
}
