import { parseRoute } from './routeMatcher';

export interface PlatformSection {
  id:
    | 'home'
    | 'jobs'
    | 'internships'
    | 'workshops'
    | 'companies'
    | 'career-guide'
    | 'salary-guide'
    | 'skills-preparation'
    | 'resources';
  label: string;
  path: string;
  categoryLabel: string;
  shortPurpose: string;
}

export interface BreadcrumbItem {
  label: string;
  path: string;
  isCurrent?: boolean;
}

/**
 * Organized 9-section BIO-INEXA platform architecture (Phase 2).
 * Each section has a distinct role and destination without duplicating workflows.
 */
export const PLATFORM_SECTIONS: readonly PlatformSection[] = [
  {
    id: 'home',
    label: 'Home',
    path: '/',
    categoryLabel: 'Platform Entry',
    shortPurpose: 'Overview of biotechnology opportunities, Indian bioeconomy hubs, and curated quick pathways.',
  },
  {
    id: 'jobs',
    label: 'Biotechnology Jobs',
    path: '/jobs',
    categoryLabel: 'Biotechnology',
    shortPurpose: 'Verified industry and research institute openings plus live employer career portal search.',
  },
  {
    id: 'internships',
    label: 'Internships',
    path: '/internships',
    categoryLabel: 'Internships',
    shortPurpose: 'Summer research fellowships, wet-lab training, and bioinformatics internships in India and abroad.',
  },
  {
    id: 'workshops',
    label: 'Workshops & Events',
    path: '/workshops',
    categoryLabel: 'Education',
    shortPurpose: 'Upcoming hands-on laboratory workshops, symposia, conferences, and bioinformatics bootcamps.',
  },
  {
    id: 'companies',
    label: 'Companies',
    path: '/companies',
    categoryLabel: 'Biotechnology',
    shortPurpose: 'Directory of biopharma companies, vaccine manufacturers, CROs/CDMOs, and CSIR/DBT/ICMR institutes.',
  },
  {
    id: 'career-guide',
    label: 'Career Guide',
    path: '/career-guide',
    categoryLabel: 'Careers',
    shortPurpose: 'Degree-wise career roadmaps, scientific CV builders, SOP templates, and transition guidance.',
  },
  {
    id: 'salary-guide',
    label: 'Salary Guide',
    path: '/salary-guide',
    categoryLabel: 'Careers',
    shortPurpose: 'Indicative early-to-senior compensation benchmarks across biotech job families with transparent notes.',
  },
  {
    id: 'skills-preparation',
    label: 'Skills & Preparation',
    path: '/skills-preparation',
    categoryLabel: 'Education',
    shortPurpose: 'Technical wet-lab, bioprocess, regulatory, and computational skills alongside exam preparation.',
  },
  {
    id: 'resources',
    label: 'Resources',
    path: '/resources',
    categoryLabel: 'Education & Reference',
    shortPurpose: 'Official reference PDFs, open CSV/JSON datasets, specialist job portals, and platform guides.',
  },
] as const;

const ALIAS_CANONICAL_MAP: Record<string, string> = {
  '/home': '/',
  '/directory': '/career-directory',
  '/explorer': '/career-explorer',
  '/sectors': '/career-directory/sectors',
  '/employers': '/career-directory/employers',
  '/companies': '/career-directory/employers',
  '/career-guide': '/career-guidance',
  '/guidance': '/career-guidance',
  '/salary-guide': '/career-directory/salary-guide',
  '/skills': '/career-directory/skills',
  '/skills-preparation': '/career-directory/skills',
  '/events': '/workshops',
  '/workshop': '/workshops',
  '/internship': '/internships',
  '/course': '/courses',
  '/exam': '/exams',
  '/job': '/jobs',
  '/biotech-jobs': '/jobs',
  '/live-jobs': '/live-job-portal',
  '/countries': '/international-directory',
  '/opportunity': '/opportunities',
  '/scholarship': '/scholarships',
};

export function canonicalizeNavPath(rawPath: string): string {
  const pathOnly = (rawPath || '/').split('?')[0].trim();
  const normalized = pathOnly.length > 1 ? pathOnly.replace(/\/+$/, '') : pathOnly || '/';
  const lower = normalized.startsWith('/') ? normalized.toLowerCase() : `/${normalized.toLowerCase()}`;
  return ALIAS_CANONICAL_MAP[lower] || lower;
}

/**
 * Checks whether a primary top-bar navigation link should show the active indicator.
 * Covers sub-routes cleanly (e.g. /jobs/* and /live-job-portal under Biotechnology Jobs).
 */
export function isPrimaryNavItemActive(currentPath: string, targetPath: string): boolean {
  const cleanCurrent = canonicalizeNavPath(currentPath);
  const cleanTarget = canonicalizeNavPath(targetPath);

  if (cleanTarget === '/') {
    return cleanCurrent === '/';
  }

  if (cleanTarget === '/jobs') {
    return (
      cleanCurrent === '/jobs' ||
      cleanCurrent.startsWith('/jobs/') ||
      cleanCurrent === '/live-job-portal' ||
      cleanCurrent === '/biotech-jobs'
    );
  }

  if (cleanTarget === '/scholarships') {
    return cleanCurrent === '/scholarships' || cleanCurrent.startsWith('/scholarships/');
  }

  return cleanCurrent === cleanTarget || cleanCurrent.startsWith(`${cleanTarget}/`);
}

/**
 * Checks whether an item inside the secondary Explore menu or Mobile Drawer is active.
 * Matches exact canonical destinations and entity detail children (e.g. employer details under Companies).
 */
export function isSecondaryNavItemActive(currentPath: string, targetPath: string): boolean {
  const cleanCurrent = canonicalizeNavPath(currentPath);
  const cleanTarget = canonicalizeNavPath(targetPath);

  if (cleanTarget === '/') {
    return cleanCurrent === '/';
  }

  if (cleanCurrent === cleanTarget) {
    return true;
  }

  // Detail sub-routes highlight their immediate parent collection without highlighting the whole /career-directory root
  if (
    cleanTarget === '/career-directory/employers' ||
    cleanTarget === '/career-directory/sectors' ||
    cleanTarget === '/career-directory/roles'
  ) {
    return cleanCurrent.startsWith(`${cleanTarget}/`);
  }

  return false;
}

/**
 * Highlights the "Explore" dropdown button whenever the user is viewing a page
 * hosted inside the Explore directory and not already highlighted in the primary bar.
 */
export function isExploreMenuActive(
  currentPath: string,
  primaryPaths: readonly string[],
  explorePaths: readonly string[]
): boolean {
  const cleanCurrent = canonicalizeNavPath(currentPath);
  if (cleanCurrent === '/') {
    return false;
  }
  const coveredByPrimary = primaryPaths.some((p) => isPrimaryNavItemActive(currentPath, p));
  if (coveredByPrimary) {
    return false;
  }
  return explorePaths
    .filter((p) => canonicalizeNavPath(p) !== '/')
    .some((p) => isSecondaryNavItemActive(currentPath, p));
}

const UPPERCASE_ACRONYMS = new Set([
  'csir',
  'dbt',
  'icmr',
  'icar',
  'iisc',
  'iit',
  'iiser',
  'jrf',
  'srf',
  'ngs',
  'pcr',
  'qpcr',
  'qc',
  'qa',
  'gmp',
  'glp',
  'cro',
  'cdmo',
  'rna',
  'dna',
  'usa',
  'uk',
  'eu',
  'embo',
  'daad',
  'mext',
  'gate',
  'ukri',
  'nih',
]);

function formatSlugLabel(rawSlug: string): string {
  const decoded = decodeURIComponent(rawSlug || '').trim();
  if (!decoded) return 'Details';
  return decoded
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (UPPERCASE_ACRONYMS.has(lower)) return lower.toUpperCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

const BREADCRUMB_HIDDEN_ROUTES = new Set<string>([
  'home',
  'job-detail',
  'opportunity-detail',
  'admin',
  'dashboard-student',
  'dashboard-company',
  'student-login',
  'student-register',
  'student-verify-email',
  'student-reset-password',
  'company-login',
  'company-register',
  'company-verify-email',
  'company-reset-password',
  'unsubscribe',
  'not-found',
]);

/**
 * Resolves semantic breadcrumb trails for interior public pages.
 * Returns [] for Homepage, private auth/dashboard/admin routes, 404, and job detail
 * views (which render their own inline contextual job breadcrumb).
 */
export function resolveBreadcrumbs(rawPath: string): BreadcrumbItem[] {
  const parsed = parseRoute(rawPath || '/');
  if (BREADCRUMB_HIDDEN_ROUTES.has(parsed.route)) {
    return [];
  }

  const home: BreadcrumbItem = { label: 'Home', path: '/' };

  switch (parsed.route) {
    case 'jobs':
      return [home, { label: 'Biotechnology Jobs', path: '/jobs', isCurrent: true }];
    case 'live-job-portal':
      return [
        home,
        { label: 'Biotechnology Jobs', path: '/jobs' },
        { label: 'Live Job Portal', path: '/live-job-portal', isCurrent: true },
      ];
    case 'international-directory':
      return [
        home,
        { label: 'Biotechnology Jobs', path: '/jobs' },
        { label: 'International Country Directory', path: '/international-directory', isCurrent: true },
      ];
    case 'biotech-jobs':
      return [
        home,
        { label: 'Biotechnology Jobs', path: '/jobs' },
        { label: 'Biotech & Pharma Vacancies', path: '/biotech-jobs', isCurrent: true },
      ];
    case 'opportunities':
      return [home, { label: 'All Opportunities', path: '/opportunities', isCurrent: true }];
    case 'internships':
      return [home, { label: 'Internships', path: '/internships', isCurrent: true }];
    case 'workshops':
      return [home, { label: 'Workshops & Events', path: '/workshops', isCurrent: true }];
    case 'courses':
      return [home, { label: 'Courses', path: '/courses', isCurrent: true }];
    case 'exams':
      return [
        home,
        { label: 'Skills & Preparation', path: '/skills-preparation' },
        { label: 'CSIR NET & GATE Exams', path: '/exams', isCurrent: true },
      ];
    case 'scholarships':
      return [home, { label: 'Scholarships', path: '/scholarships', isCurrent: true }];
    case 'scholarships-masters-courses':
      return [
        home,
        { label: 'Scholarships', path: '/scholarships' },
        { label: "Master's Courses Abroad", path: '/scholarships/masters-courses', isCurrent: true },
      ];
    case 'scholarships-guidance':
      return [
        home,
        { label: 'Scholarships', path: '/scholarships' },
        { label: '2028 Checklist & Calendar', path: '/scholarships/guidance', isCurrent: true },
      ];
    case 'scholarship-detail':
      return [
        home,
        { label: 'Scholarships', path: '/scholarships' },
        {
          label: formatSlugLabel(parsed.params.id || ''),
          path: parsed.pathname,
          isCurrent: true,
        },
      ];
    case 'career-explorer':
      return [home, { label: 'Career Explorer', path: '/career-explorer', isCurrent: true }];
    case 'career-guidance':
      return [home, { label: 'Career Guide', path: '/career-guide', isCurrent: true }];
    case 'career-directory':
      return [home, { label: 'Career Directory', path: '/career-directory', isCurrent: true }];
    case 'career-directory-employers':
      return [
        home,
        { label: 'Career Directory', path: '/career-directory' },
        { label: 'Companies & Employers', path: '/companies', isCurrent: true },
      ];
    case 'career-directory-employer-detail':
      return [
        home,
        { label: 'Career Directory', path: '/career-directory' },
        { label: 'Companies & Employers', path: '/companies' },
        {
          label: formatSlugLabel(parsed.params.id || ''),
          path: parsed.pathname,
          isCurrent: true,
        },
      ];
    case 'career-directory-sectors':
      return [
        home,
        { label: 'Career Directory', path: '/career-directory' },
        { label: '16 Biotech Sectors', path: '/career-directory/sectors', isCurrent: true },
      ];
    case 'career-directory-sector-detail':
      return [
        home,
        { label: 'Career Directory', path: '/career-directory' },
        { label: '16 Biotech Sectors', path: '/career-directory/sectors' },
        {
          label: formatSlugLabel(parsed.params.id || ''),
          path: parsed.pathname,
          isCurrent: true,
        },
      ];
    case 'career-directory-roles':
      return [
        home,
        { label: 'Career Directory', path: '/career-directory' },
        { label: 'Career Roles Guide', path: '/career-directory/roles', isCurrent: true },
      ];
    case 'career-directory-role-detail':
      return [
        home,
        { label: 'Career Directory', path: '/career-directory' },
        { label: 'Career Roles Guide', path: '/career-directory/roles' },
        {
          label: formatSlugLabel(parsed.params.id || ''),
          path: parsed.pathname,
          isCurrent: true,
        },
      ];
    case 'career-directory-locations':
      return [
        home,
        { label: 'Career Directory', path: '/career-directory' },
        { label: 'Indian Hubs & Locations', path: '/career-directory/locations', isCurrent: true },
      ];
    case 'career-directory-salary-guide':
      return [
        home,
        { label: 'Career Directory', path: '/career-directory' },
        { label: 'Salary Guide', path: '/salary-guide', isCurrent: true },
      ];
    case 'career-directory-qualifications':
      return [
        home,
        { label: 'Career Directory', path: '/career-directory' },
        { label: 'Degree Qualifications', path: '/career-directory/qualifications', isCurrent: true },
      ];
    case 'career-directory-skills':
      return [
        home,
        { label: 'Career Directory', path: '/career-directory' },
        { label: 'Skills & Preparation', path: '/skills-preparation', isCurrent: true },
      ];
    case 'career-directory-sources':
      return [
        home,
        { label: 'Resources', path: '/resources' },
        { label: 'Research Sources & Data', path: '/career-directory/sources', isCurrent: true },
      ];
    case 'resources':
      return [home, { label: 'Resources', path: '/resources', isCurrent: true }];
    case 'research':
      return [
        home,
        { label: 'Resources', path: '/resources' },
        { label: 'PubMed & Research Hub', path: '/research', isCurrent: true },
      ];
    case 'community':
      return [home, { label: 'Community Forum', path: '/community', isCurrent: true }];
    case 'news':
      return [home, { label: 'Biotech News', path: '/news', isCurrent: true }];
    case 'verify-certificate':
      return [
        home,
        { label: 'Resources', path: '/resources' },
        { label: 'Verify Certificate', path: '/verify-certificate', isCurrent: true },
      ];
    case 'about':
      return [home, { label: 'About BIO-INEXA', path: '/about', isCurrent: true }];
    case 'contact':
      return [home, { label: 'Contact & Support', path: '/contact', isCurrent: true }];
    case 'privacy':
      return [home, { label: 'Privacy Policy', path: '/privacy', isCurrent: true }];
    case 'terms':
      return [home, { label: 'Terms & Conditions', path: '/terms', isCurrent: true }];
    case 'job-disclaimer':
      return [home, { label: 'Job Listing Disclaimer', path: '/job-disclaimer', isCurrent: true }];
    case 'external-links':
      return [home, { label: 'External Links Policy', path: '/external-links', isCurrent: true }];
    case 'cookies':
      return [home, { label: 'Cookie Notice', path: '/cookies', isCurrent: true }];
    case 'grievance':
      return [home, { label: 'Grievance & Data Requests', path: '/grievance', isCurrent: true }];
    case 'report-job':
      return [home, { label: 'Report a Listing', path: '/report-job', isCurrent: true }];
    case 'content-removal':
      return [home, { label: 'Content Removal & Correction', path: '/content-removal', isCurrent: true }];
    default:
      return [];
  }
}
