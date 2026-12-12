import { parseRoute } from './routeMatcher';

export type OpportunityNavId =
  | 'opportunities'
  | 'jobs'
  | 'internships'
  | 'scholarships'
  | 'workshops'
  | 'courses'
  | 'live-job-portal';

export interface OpportunityNavItem {
  id: OpportunityNavId;
  label: string;
  path: string;
}

export const UNIVERSAL_OPPORTUNITY_NAV_ITEMS: readonly OpportunityNavItem[] = [
  { id: 'opportunities', label: 'All Opportunities', path: '/opportunities' },
  { id: 'jobs', label: 'Jobs', path: '/jobs' },
  { id: 'internships', label: 'Internships', path: '/internships' },
  { id: 'scholarships', label: 'Scholarships', path: '/scholarships' },
  { id: 'workshops', label: 'Workshops', path: '/workshops' },
  { id: 'courses', label: 'Courses', path: '/courses' },
  { id: 'live-job-portal', label: 'Live Job Portal', path: '/live-job-portal' },
] as const;

const HIDDEN_ROUTES = new Set<string>([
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
]);

/**
 * Determines whether the Universal Opportunity Navigation bar should be
 * displayed for the given route. Shown on the homepage, all opportunity
 * domains and detail subpages, and public discovery pages; hidden on private
 * dashboards, auth screens, and the admin console.
 */
export function shouldShowUniversalOpportunityNav(rawPath: string): boolean {
  const parsed = parseRoute(rawPath || '/');
  return !HIDDEN_ROUTES.has(parsed.route);
}

/**
 * Resolves the active Universal Opportunity Navigation tab ID strictly from
 * the current route (pathname + query string), ensuring automatic updates on
 * client navigation and full consistency after browser refreshes.
 */
export function getActiveOpportunityNavId(rawPath: string): OpportunityNavId | null {
  const parsed = parseRoute(rawPath || '/');
  const cleanPathname = parsed.pathname.toLowerCase();
  const tabParam = (
    parsed.queryParams.tab ||
    parsed.queryParams.source ||
    parsed.queryParams.discovery ||
    ''
  ).toLowerCase();

  if (
    parsed.route === 'live-job-portal' ||
    (parsed.route === 'jobs' &&
      (tabParam === 'google' || tabParam === 'google-search' || tabParam === 'live-portal'))
  ) {
    return 'live-job-portal';
  }

  if (parsed.route === 'jobs' || parsed.route === 'biotech-jobs') {
    return 'jobs';
  }

  if (parsed.route === 'opportunities' || parsed.route === 'opportunity-detail') {
    return 'opportunities';
  }

  if (parsed.route === 'job-detail') {
    if (cleanPathname.startsWith('/opportunit')) {
      return 'opportunities';
    }
    return 'jobs';
  }

  if (parsed.route === 'internships') {
    return 'internships';
  }

  if (
    parsed.route === 'scholarships' ||
    parsed.route === 'scholarships-masters-courses' ||
    parsed.route === 'scholarships-guidance' ||
    parsed.route === 'scholarship-detail'
  ) {
    return 'scholarships';
  }

  if (parsed.route === 'workshops') {
    return 'workshops';
  }

  if (parsed.route === 'courses') {
    return 'courses';
  }

  return null;
}
