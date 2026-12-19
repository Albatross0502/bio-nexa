import { resolveCountryFlag } from '../utils/countryFlags';

export type SnapshotInternshipStatus = 'open' | 'closed-or-closing' | 'mtech-phd';
export type SnapshotDegreeTarget = 'btech' | 'btech-pg' | 'mtech-phd';

export interface SnapshotInternshipEntry {
  id: string;
  program: string;
  country: string;
  flag: string;
  isVirtual: boolean;
  status: SnapshotInternshipStatus;
  statusLabel: string;
  degreeTarget: SnapshotDegreeTarget;
  degreeLabel: string;
  detailsAndDeadline: string;
  deadlineDisplay: string;
  eligibilityCaution?: string;
  /** Only populated when an exact official URL is verified in BIO-INEXA 2027 PDF references. */
  verifiedOfficialUrl?: string;
  /** Direct link to an equivalent entry on the BIO-INEXA Verified Registry when available. */
  registrySearchQuery?: string;
}

export interface SnapshotFilterCriteria {
  status?: 'all' | SnapshotInternshipStatus;
  country?: string;
  degree?: 'all' | 'btech' | 'mtech-phd';
  query?: string;
}

export const COMBINED_PDF_2027_URL =
  '/assets/aistudio/bio-inexa-combined00000000000000000_4385dad5.pdf';

export const INTERNSHIPS_2027_SNAPSHOT_META = {
  title: 'Biotechnology and Life Sciences Internships 2027',
  compiledDate: '17 December 2026',
  targetAudience: 'For BTech, MTech and PhD students',
  btechFocusNote:
    'Almost all of these programs target undergraduates (BTech level). Few 2027 programs are aimed specifically at MTech or PhD students.',
  mtechPhdItemNote:
    'The one PhD-level item found is the Penn State and QIAGEN industry internship. Applications for 2027 open near the end of 2026. It appears to be for Penn State graduate students.',
  mtechPhdRoutesNote:
    'No open 2027 programs specifically for MTech or PhD students were verified. Their usual routes are industry internships, lab exchanges and research visits, so search those directly.',
  officialVerifyReminder:
    'Always confirm deadlines and eligibility on each official program page before applying.',
} as const;

function buildCountryMeta(country: string): { flag: string; isVirtual: boolean } {
  if (country.trim().toLowerCase() === 'virtual') {
    return { flag: '🌐', isVirtual: true };
  }
  const resolved = resolveCountryFlag(country);
  return { flag: resolved.flag, isVirtual: resolved.isWorldwide };
}

export const INTERNSHIPS_2027_SNAPSHOT_ENTRIES: readonly SnapshotInternshipEntry[] = [
  // =========================================================================
  // STILL OPEN (AS OF 17 DECEMBER 2026 SEARCH) — 10 PROGRAMMES (PDF p. 12)
  // =========================================================================
  {
    id: 'snap-2027-jncasr',
    program: 'JNCASR Summer Research Fellowship',
    country: 'India',
    ...buildCountryMeta('India'),
    status: 'open',
    statusLabel: 'Still open (as of search)',
    degreeTarget: 'btech',
    degreeLabel: 'B.Tech / Undergraduate',
    detailsAndDeadline: 'Listed as open; last date 15 January 2027.',
    deadlineDisplay: '15 January 2027',
    verifiedOfficialUrl: 'https://www.jncasr.ac.in/',
    registrySearchQuery: 'JNCASR',
  },
  {
    id: 'snap-2027-johns-hopkins-sip',
    program: 'Johns Hopkins SIP',
    country: 'USA',
    ...buildCountryMeta('USA'),
    status: 'open',
    statusLabel: 'Still open (as of search)',
    degreeTarget: 'btech',
    degreeLabel: 'B.Tech / Undergraduate',
    detailsAndDeadline: 'Due 1 February 2027. Runs 30 May to 6 August.',
    deadlineDisplay: '1 February 2027',
  },
  {
    id: 'snap-2027-harvard-hip',
    program: 'Harvard HIP',
    country: 'USA',
    ...buildCountryMeta('USA'),
    status: 'open',
    statusLabel: 'Still open (as of search)',
    degreeTarget: 'btech',
    degreeLabel: 'B.Tech / Undergraduate',
    detailsAndDeadline: 'Deadline 1 February 2027. No late materials accepted.',
    deadlineDisplay: '1 February 2027',
  },
  {
    id: 'snap-2027-harvard-immunology',
    program: 'Harvard Immunology Summer Program',
    country: 'USA',
    ...buildCountryMeta('USA'),
    status: 'open',
    statusLabel: 'Still open (as of search)',
    degreeTarget: 'btech',
    degreeLabel: 'B.Tech / Undergraduate',
    detailsAndDeadline: '10 weeks, 7 June to 12 August 2027. Applications open.',
    deadlineDisplay: 'Applications open (Summer 2027)',
  },
  {
    id: 'snap-2027-uconn-health',
    program: 'UConn Health Summer Research',
    country: 'USA',
    ...buildCountryMeta('USA'),
    status: 'open',
    statusLabel: 'Still open (as of search)',
    degreeTarget: 'btech',
    degreeLabel: 'B.Tech / Undergraduate',
    detailsAndDeadline:
      '10 weeks, $4,000 stipend. US citizens, permanent residents and F-1 students only.',
    deadlineDisplay: 'Open · Check official portal',
    eligibilityCaution: 'US citizens, permanent residents, and F-1 students only.',
  },
  {
    id: 'snap-2027-nih-sip',
    program: 'NIH Summer Internship Program',
    country: 'USA',
    ...buildCountryMeta('USA'),
    status: 'open',
    statusLabel: 'Still open (as of search)',
    degreeTarget: 'btech-pg',
    degreeLabel: 'College, Graduate & Professional',
    detailsAndDeadline:
      'College, graduate and professional students. Complete between 10 May and 31 August 2027. One listing gives 26 January 2027 as the closing date; confirm on the NIH site.',
    deadlineDisplay: '26 January 2027 (confirm on NIH site)',
    eligibilityCaution: 'Confirm exact closing date and visa/citizenship criteria on the NIH site.',
  },
  {
    id: 'snap-2027-isb-seattle-sure',
    program: 'ISB Seattle SURE',
    country: 'USA',
    ...buildCountryMeta('USA'),
    status: 'open',
    statusLabel: 'Still open (as of search)',
    degreeTarget: 'btech',
    degreeLabel: 'B.Tech / Undergraduate',
    detailsAndDeadline: 'Preliminary application 7 December 2026 to 18 January 2027.',
    deadlineDisplay: '18 January 2027 (preliminary)',
  },
  {
    id: 'snap-2027-princeton-pni',
    program: 'Princeton PNI Summer Interns',
    country: 'USA',
    ...buildCountryMeta('USA'),
    status: 'open',
    statusLabel: 'Still open (as of search)',
    degreeTarget: 'btech',
    degreeLabel: 'B.Tech / Undergraduate',
    detailsAndDeadline: 'Closes around 1 February 2027 (tentative).',
    deadlineDisplay: 'Around 1 February 2027 (tentative)',
  },
  {
    id: 'snap-2027-vienna-biocenter',
    program: 'Vienna BioCenter Summer School',
    country: 'Austria',
    ...buildCountryMeta('Austria'),
    status: 'open',
    statusLabel: 'Still open (as of search)',
    degreeTarget: 'btech',
    degreeLabel: 'B.Tech / Life-Science Students',
    detailsAndDeadline:
      'Apply by 11 January 2027. Open program 1 July to 31 August for life-science students. No fee. Eligible-country list applies; check that India is on it.',
    deadlineDisplay: '11 January 2027',
    eligibilityCaution: 'Eligible-country list applies; verify that India is included.',
  },
  {
    id: 'snap-2027-rna-institute-albany',
    program: 'RNA Institute bioinformatics (Albany, SUNY)',
    country: 'Virtual',
    ...buildCountryMeta('Virtual'),
    status: 'open',
    statusLabel: 'Still open (as of search)',
    degreeTarget: 'btech',
    degreeLabel: 'B.Tech / Open Virtual Track',
    detailsAndDeadline:
      'USA-hosted online program. Tuition-free, held virtually, no prior bioinformatics experience needed.',
    deadlineDisplay: 'Open · Virtual (USA-hosted)',
  },

  // =========================================================================
  // PROBABLY CLOSED OR CLOSING NOW (AS OF 17 DECEMBER 2026 SEARCH) — 5 (PDF p. 12)
  // =========================================================================
  {
    id: 'snap-2027-daad-rise-germany',
    program: 'DAAD RISE Germany',
    country: 'Germany',
    ...buildCountryMeta('Germany'),
    status: 'closed-or-closing',
    statusLabel: 'Probably closed or closing now',
    degreeTarget: 'btech',
    degreeLabel: 'Undergraduate (North America, UK & Ireland)',
    detailsAndDeadline:
      'For undergraduates in North America, the UK and Ireland. Applications ran 15 October to 15 December 2026.',
    deadlineDisplay: '15 December 2026 (closed)',
    eligibilityCaution: 'Restricted to undergraduates in North America, the UK, and Ireland.',
    verifiedOfficialUrl:
      'https://www.daad.de/rise/en/rise-germany/find-an-internship/what-applicants-need-to-know/',
    registrySearchQuery: 'DAAD RISE',
  },
  {
    id: 'snap-2027-daad-wise',
    program: 'DAAD WISE',
    country: 'Germany',
    ...buildCountryMeta('Germany'),
    status: 'closed-or-closing',
    statusLabel: 'Probably closed or closing now',
    degreeTarget: 'btech',
    degreeLabel: 'Indian Students (Selected Institutes)',
    detailsAndDeadline:
      "For Indian students at selected institutes. Deadline was late November 2026. Needs a German professor's invitation letter.",
    deadlineDisplay: 'Late November 2026 (closed)',
    eligibilityCaution:
      "Open to Indian students at selected institutes; requires a German professor's invitation letter.",
  },
  {
    id: 'snap-2027-mpi-infection-biology',
    program: 'Max Planck Institute for Infection Biology',
    country: 'Germany',
    ...buildCountryMeta('Germany'),
    status: 'closed-or-closing',
    statusLabel: 'Probably closed or closing now',
    degreeTarget: 'btech-pg',
    degreeLabel: "International Bachelor's & Master's",
    detailsAndDeadline: "International Bachelor's and Master's students. Deadline was 27 November 2026.",
    deadlineDisplay: '27 November 2026 (closed)',
  },
  {
    id: 'snap-2027-science-academies-srfp',
    program: 'Science Academies SRFP (IASc, INSA, NASI)',
    country: 'India',
    ...buildCountryMeta('India'),
    status: 'closed-or-closing',
    statusLabel: 'Probably closed or closing now',
    degreeTarget: 'btech-pg',
    degreeLabel: 'B.Tech / M.Sc. / Integrated',
    detailsAndDeadline: 'Applications closed 30 November 2026.',
    deadlineDisplay: '30 November 2026 (closed)',
  },
  {
    id: 'snap-2027-aicte-mitacs-globalink',
    program: 'AICTE-Mitacs Globalink Research Internship',
    country: 'Canada',
    ...buildCountryMeta('Canada'),
    status: 'closed-or-closing',
    statusLabel: 'Probably closed or closing now',
    degreeTarget: 'btech',
    degreeLabel: 'B.Tech / Undergraduate (Fully Funded 12 Weeks)',
    detailsAndDeadline: 'Fully funded 12 weeks. Last date was 16 September 2026.',
    deadlineDisplay: '16 September 2026 (closed)',
    verifiedOfficialUrl: 'https://www.mitacs.ca/our-programs/globalink-research-internship-students/',
    registrySearchQuery: 'Mitacs Globalink',
  },

  // =========================================================================
  // FOR MTECH AND PHD STUDENTS (PDF pp. 12–13) — 1 PH.D. ITEM NOTED
  // =========================================================================
  {
    id: 'snap-2027-penn-state-qiagen',
    program: 'Penn State and QIAGEN Industry Internship',
    country: 'USA',
    ...buildCountryMeta('USA'),
    status: 'mtech-phd',
    statusLabel: 'For M.Tech & Ph.D. students',
    degreeTarget: 'mtech-phd',
    degreeLabel: 'Ph.D. / Penn State Graduate Students',
    detailsAndDeadline:
      'Applications for 2027 open near the end of 2026. It appears to be for Penn State graduate students.',
    deadlineDisplay: 'Opens near end of 2026',
    eligibilityCaution: 'Appears limited to Penn State graduate students.',
  },
];

export function getSnapshotInternshipCounts(
  entries: readonly SnapshotInternshipEntry[] = INTERNSHIPS_2027_SNAPSHOT_ENTRIES
) {
  let open = 0;
  let closedOrClosing = 0;
  let mtechPhd = 0;
  const countries = new Set<string>();

  for (const item of entries) {
    if (item.status === 'open') open += 1;
    else if (item.status === 'closed-or-closing') closedOrClosing += 1;
    else if (item.status === 'mtech-phd') mtechPhd += 1;
    countries.add(item.country);
  }

  return {
    total: entries.length,
    open,
    closedOrClosing,
    mtechPhd,
    distinctCountries: countries.size,
  };
}

export function extractSnapshotCountries(
  entries: readonly SnapshotInternshipEntry[] = INTERNSHIPS_2027_SNAPSHOT_ENTRIES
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
    if (a.country === 'Virtual') return 1;
    if (b.country === 'Virtual') return -1;
    return a.country.localeCompare(b.country);
  });
}

export function filterSnapshotInternships(
  entries: readonly SnapshotInternshipEntry[],
  criteria: SnapshotFilterCriteria
): SnapshotInternshipEntry[] {
  const statusFilter = criteria.status || 'all';
  const countryFilter = (criteria.country || 'all').trim().toLowerCase();
  const degreeFilter = criteria.degree || 'all';
  const query = (criteria.query || '').trim().toLowerCase();

  return entries.filter((entry) => {
    if (statusFilter !== 'all' && entry.status !== statusFilter) {
      return false;
    }

    if (countryFilter !== 'all' && entry.country.toLowerCase() !== countryFilter) {
      return false;
    }

    if (degreeFilter === 'btech') {
      if (entry.degreeTarget !== 'btech' && entry.degreeTarget !== 'btech-pg') {
        return false;
      }
    } else if (degreeFilter === 'mtech-phd') {
      if (entry.degreeTarget !== 'mtech-phd' && entry.degreeTarget !== 'btech-pg') {
        return false;
      }
    }

    if (query) {
      const haystack = [
        entry.program,
        entry.country,
        entry.degreeLabel,
        entry.detailsAndDeadline,
        entry.deadlineDisplay,
        entry.eligibilityCaution || '',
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
 * Returns a curated official program URL if explicitly verified in BIO-INEXA's 2027 PDF
 * references; otherwise generates an explicit official-site search query link without
 * inventing unverified external domains.
 */
export function buildOfficialProgramLookupUrl(entry: SnapshotInternshipEntry): {
  url: string;
  isDirectOfficial: boolean;
  label: string;
} {
  if (entry.verifiedOfficialUrl) {
    return {
      url: entry.verifiedOfficialUrl,
      isDirectOfficial: true,
      label: 'Official Program Portal',
    };
  }
  const searchSuffix = entry.isVirtual ? 'official program page' : `${entry.country} official program page`;
  const q = encodeURIComponent(`${entry.program} ${searchSuffix}`);
  return {
    url: `https://www.google.com/search?q=${q}`,
    isDirectOfficial: false,
    label: 'Verify Official Page',
  };
}
