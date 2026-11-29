/**
 * Pure display & filter helpers for unified BIO-INEXA opportunities.
 * Shared across HomePage, OpportunitiesPortal, and backend /api/opportunities mapping.
 */

export type NormalizedSectorGroup = 'Government' | 'Private' | 'Academic';

const PRIVATE_PATTERNS = [
  'private',
  'biopharma',
  'industrial',
  'industry',
  'corporate',
  'diagnostics & cro',
  'cro',
  'biocon',
  "dr. reddy",
  'dr reddy',
  'syngene',
  'serum institute',
  'reliance life',
  'bharat biotech',
  'cipla',
  'sun pharma',
  'panacea',
  'lupin',
  'novartis',
  'pfizer',
  'roche',
  'thermo fisher',
  'illumina',
];

const GOVERNMENT_PUBLIC_PATTERNS = [
  'government',
  'govt',
  'autonomous',
  'public',
  'national',
  'csir',
  'icmr',
  'dbt',
  'dst',
  'icar',
  'iisc',
  'iasc',
  'insa',
  'nasi',
  'ncbs',
  'tifr',
  'aiims',
  'iiser',
  'iit',
  'nptel',
  'swayam',
  'ibab',
  'niv',
  'igib',
  'ccmb',
  'niab',
  'thsti',
  'rcb',
  'ncbi',
  'embl-ebi',
  'afsti',
  'academic research',
  'summer fellowship',
  'academic dissertation',
];

export interface SectorCandidate {
  sector?: string | null;
  subCategory?: string | null;
  organization?: string | null;
  sourceName?: string | null;
}

/**
 * Derives a truthful, deterministic sector classification from existing
 * stored metadata (sector, subCategory, organization, sourceName).
 */
export function deriveOpportunitySector(item: SectorCandidate): NormalizedSectorGroup {
  const sectorRaw = String(item.sector || '').trim().toLowerCase();
  const subRaw = String(item.subCategory || '').trim().toLowerCase();
  const orgRaw = String(item.organization || '').trim().toLowerCase();
  const srcRaw = String(item.sourceName || '').trim().toLowerCase();

  // Explicit stored sector takes highest precedence
  if (sectorRaw) {
    if (
      sectorRaw.includes('private') ||
      sectorRaw.includes('biopharma') ||
      sectorRaw.includes('cro') ||
      sectorRaw.includes('industry') ||
      sectorRaw.includes('industrial') ||
      sectorRaw.includes('corporate')
    ) {
      return 'Private';
    }
    if (
      sectorRaw.includes('government') ||
      sectorRaw.includes('govt') ||
      sectorRaw.includes('autonomous') ||
      sectorRaw.includes('public')
    ) {
      return 'Government';
    }
    if (sectorRaw.includes('academic') || sectorRaw.includes('university') || sectorRaw.includes('institute')) {
      return 'Academic';
    }
  }

  const combined = `${subRaw} ${orgRaw} ${srcRaw}`.trim();

  if (PRIVATE_PATTERNS.some((p) => combined.includes(p))) {
    return 'Private';
  }
  if (GOVERNMENT_PUBLIC_PATTERNS.some((p) => combined.includes(p))) {
    return 'Government';
  }

  return 'Academic';
}

/**
 * Matches an opportunity against HomePage's All / Government / Private filter.
 * Note: 'Government' includes public national/autonomous research institutes &
 * public academic portals (CSIR, DBT, DST, IISc, NCBS-TIFR, NIV, NPTEL/SWAYAM).
 */
export function matchesSectorFilter(
  item: SectorCandidate,
  selectedSector: 'all' | 'Government' | 'Private'
): boolean {
  if (selectedSector === 'all') return true;
  const derived = deriveOpportunitySector(item);
  if (selectedSector === 'Private') {
    return derived === 'Private';
  }
  return derived === 'Government' || derived === 'Academic';
}

/**
 * Matches an internship opportunity against HomePage's Section 03 mode pills.
 * Handles real DB workMode strings like "On-site Lab", "Hybrid", "Remote", "Online".
 */
export function matchesInternshipModeFilter(
  item: SectorCandidate & { workMode?: string | null },
  modeFilter: string
): boolean {
  const mode = String(modeFilter || 'all').toLowerCase().trim();
  if (mode === 'all') return true;
  if (mode === 'government') {
    return matchesSectorFilter(item, 'Government');
  }
  const wm = String(item.workMode || '').toLowerCase().trim();
  if (mode === 'remote') {
    return wm.includes('remote') || wm.includes('virtual') || wm.includes('online') || wm.includes('wfh');
  }
  if (mode === 'onsite') {
    return (
      wm.includes('on-site') ||
      wm.includes('onsite') ||
      wm.includes('in-person') ||
      wm.includes('offline') ||
      wm.includes('lab')
    );
  }
  if (mode === 'hybrid') {
    return wm.includes('hybrid');
  }
  return true;
}

export interface ParsedPortalQueryParams {
  id: string | null;
  searchQuery: string | null;
  cityFilter: string | null;
  branch: string | null;
  tab: string | null;
  workMode: string | null;
}

const VALID_PORTAL_TABS = new Set(['all', 'job', 'biotech_jobs', 'internship', 'workshop', 'course']);
const VALID_WORK_MODES = new Set(['all', 'onsite', 'remote', 'hybrid']);

/**
 * Parses URL search parameters for OpportunitiesPortal (/opportunities?q=...&loc=...&type=...&branch=...).
 */
export function parseOpportunitiesQueryParams(search: string): ParsedPortalQueryParams {
  const params = new URLSearchParams(search || '');
  const rawId = params.get('id')?.trim() || null;
  const rawQ = (params.get('q') ?? params.get('search'))?.trim();
  const rawLoc = (params.get('loc') ?? params.get('city') ?? params.get('location'))?.trim();
  const rawBranch = params.get('branch')?.trim() || null;
  const rawTab = (params.get('type') ?? params.get('tab'))?.trim().toLowerCase() || null;
  const rawWorkMode = params.get('workMode')?.trim().toLowerCase() || null;

  let normalizedTab: string | null = null;
  if (rawTab) {
    if (rawTab === 'jobs' || rawTab === 'biotech_job') normalizedTab = 'job';
    else if (rawTab === 'internships') normalizedTab = 'internship';
    else if (rawTab === 'workshops') normalizedTab = 'workshop';
    else if (rawTab === 'courses') normalizedTab = 'course';
    else if (VALID_PORTAL_TABS.has(rawTab)) normalizedTab = rawTab;
  }

  return {
    id: rawId,
    searchQuery: rawQ !== undefined ? rawQ : null,
    cityFilter: rawLoc !== undefined ? rawLoc : null,
    branch: rawBranch,
    tab: normalizedTab,
    workMode: rawWorkMode && VALID_WORK_MODES.has(rawWorkMode) ? rawWorkMode : null,
  };
}
