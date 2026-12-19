/**
 * BIO-INEXA Phase 19 — SEO, Canonical URLs, Open Graph, Structured Data & Sitemap Manager
 *
 * Pure, deterministic helpers for:
 *  - Canonical URL normalization (resolving route aliases & stripping tracking params)
 *  - Per-route page titles, meta descriptions, robots directives, and Open Graph / Twitter tags
 *  - Honest Schema.org Organization & WebSite JSON-LD (no invented corporate entities or addresses)
 *  - Strict eligibility gating for Schema.org JobPosting JSON-LD (verified, active, genuine vacancies only)
 *  - XML Sitemap generation (static public routes + active verified jobs)
 *  - Remote stock image size optimization (Unsplash width/quality tuning)
 */

import { parseRoute } from '../../utils/routeMatcher';

export const CANONICAL_SITE_URL = 'https://bio-inexa-0.netlify.app';
export const BRAND_NAME = 'BIO-INEXA';
export const BRAND_TAGLINE = 'Connecting Science. Creating Careers.';
export const DEFAULT_OG_IMAGE_URL = `${CANONICAL_SITE_URL}/assets/aistudio/LOGO_2306a641.jpeg`;
export const DEFAULT_OG_IMAGE_ALT = 'BIO-INEXA — Biotechnology, Internship, Education & Careers Portal';

export interface RouteSeoMetadata {
  routeKey: string;
  title: string;
  description: string;
  canonicalPath: string;
  canonicalUrl: string;
  robots: 'index, follow' | 'noindex, nofollow';
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
}

export interface SitemapRouteEntry {
  path: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

export const PUBLIC_SITEMAP_ROUTES: SitemapRouteEntry[] = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/career-directory', changefreq: 'weekly', priority: '0.95' },
  { path: '/career-explorer', changefreq: 'weekly', priority: '0.95' },
  { path: '/career-directory/employers', changefreq: 'weekly', priority: '0.9' },
  { path: '/career-directory/sectors', changefreq: 'weekly', priority: '0.9' },
  { path: '/career-directory/roles', changefreq: 'weekly', priority: '0.9' },
  { path: '/career-directory/locations', changefreq: 'weekly', priority: '0.85' },
  { path: '/career-directory/salary-guide', changefreq: 'monthly', priority: '0.85' },
  { path: '/career-directory/qualifications', changefreq: 'monthly', priority: '0.8' },
  { path: '/career-directory/skills', changefreq: 'monthly', priority: '0.8' },
  { path: '/career-directory/sources', changefreq: 'monthly', priority: '0.7' },
  { path: '/opportunities', changefreq: 'daily', priority: '0.9' },
  { path: '/jobs', changefreq: 'daily', priority: '0.9' },
  { path: '/live-job-portal', changefreq: 'daily', priority: '0.9' },
  { path: '/international-directory', changefreq: 'weekly', priority: '0.9' },
  { path: '/biotech-jobs', changefreq: 'daily', priority: '0.8' },
  { path: '/internships', changefreq: 'daily', priority: '0.9' },
  { path: '/workshops', changefreq: 'weekly', priority: '0.8' },
  { path: '/courses', changefreq: 'weekly', priority: '0.8' },
  { path: '/exams', changefreq: 'weekly', priority: '0.8' },
  { path: '/scholarships', changefreq: 'weekly', priority: '0.85' },
  { path: '/scholarships/masters-courses', changefreq: 'weekly', priority: '0.8' },
  { path: '/scholarships/guidance', changefreq: 'monthly', priority: '0.8' },
  { path: '/resources', changefreq: 'weekly', priority: '0.85' },
  { path: '/research', changefreq: 'daily', priority: '0.8' },
  { path: '/career-guidance', changefreq: 'weekly', priority: '0.7' },
  { path: '/community', changefreq: 'daily', priority: '0.7' },
  { path: '/news', changefreq: 'daily', priority: '0.7' },
  { path: '/verify-certificate', changefreq: 'monthly', priority: '0.5' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' },
  { path: '/privacy', changefreq: 'monthly', priority: '0.4' },
  { path: '/terms', changefreq: 'monthly', priority: '0.4' },
  { path: '/job-disclaimer', changefreq: 'monthly', priority: '0.4' },
  { path: '/external-links', changefreq: 'monthly', priority: '0.3' },
  { path: '/cookies', changefreq: 'monthly', priority: '0.4' },
  { path: '/grievance', changefreq: 'monthly', priority: '0.4' },
  { path: '/report-job', changefreq: 'monthly', priority: '0.4' },
  { path: '/content-removal', changefreq: 'monthly', priority: '0.4' },
];

export function resolveCanonicalUrl(canonicalPath: string, baseUrl: string = CANONICAL_SITE_URL): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  if (!canonicalPath || canonicalPath === '/') {
    return `${cleanBase}/`;
  }
  const normalizedPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  return `${cleanBase}${normalizedPath.replace(/\/+$/, '')}`;
}

interface RouteSeoPreset {
  title: string;
  description: string;
  canonicalPath: string;
  robots?: 'index, follow' | 'noindex, nofollow';
  ogType?: 'website' | 'article';
}

const ROUTE_SEO_PRESETS: Record<string, RouteSeoPreset> = {
  home: {
    title: 'BIO-INEXA — India Biotechnology Career Directory & Jobs Portal',
    description:
      'Explore India’s verified biotechnology directory of 300+ employers, 200+ career roles, 16 sectors, Career Explorer, and live biotech jobs on BIO-INEXA.',
    canonicalPath: '/',
  },
  'career-directory': {
    title: 'India Biotechnology Career Directory | BIO-INEXA',
    description:
      'Browse 300+ verified Indian biotechnology employers, 16 sectors, 200+ career roles, 300+ cluster locations, salary bands, and Master Research PDF.',
    canonicalPath: '/career-directory',
  },
  'career-directory-employers': {
    title: 'India Biotechnology Employers & Institutes Directory | BIO-INEXA',
    description:
      'Search 300+ verified Indian biopharma companies, vaccine manufacturers, CROs, diagnostics firms, CSIR/DBT/ICMR labs, and BioNEST incubators.',
    canonicalPath: '/career-directory/employers',
  },
  'career-directory-sectors': {
    title: '16 Biotechnology & Life Sciences Sectors in India | BIO-INEXA',
    description:
      'Explore 16 core biotechnology and adjacent life-sciences sectors in India with activities, qualifications, skills, hubs, and verified employers.',
    canonicalPath: '/career-directory/sectors',
  },
  'career-directory-roles': {
    title: '200+ Biotechnology Career Roles & Job Families | BIO-INEXA',
    description:
      'Explore 200+ biotechnology roles across wet lab, bioprocess, QA/regulatory, genomics, bioinformatics, clinical research, agri-biotech, and support.',
    canonicalPath: '/career-directory/roles',
  },
  'career-directory-locations': {
    title: 'India Biotechnology Hubs, Clusters & Locations | BIO-INEXA',
    description:
      'Explore 300+ Indian biotechnology hubs including Genome Valley, Bengaluru BioCluster, Pune, NCR, Gujarat, and regional research facilities.',
    canonicalPath: '/career-directory/locations',
  },
  'career-directory-salary-guide': {
    title: 'Indicative Biotechnology Salary Guide (India) | BIO-INEXA',
    description:
      'Reference indicative annual CTC ranges across biotechnology job families in India from entry-level to senior roles, with transparent disclaimers.',
    canonicalPath: '/career-directory/salary-guide',
  },
  'career-directory-qualifications': {
    title: 'Biotechnology Qualifications & Degree Pathways | BIO-INEXA',
    description:
      'Compare career pathways for B.Sc., B.Tech., M.Sc., M.Tech., M.Pharm., and Ph.D. biotechnology graduates across Indian industry and academia.',
    canonicalPath: '/career-directory/qualifications',
  },
  'career-directory-skills': {
    title: 'Biotechnology Technical & Professional Skills Matrix | BIO-INEXA',
    description:
      'Explore wet-lab, bioprocessing, analytical QC, regulatory GMP, bioinformatics, and clinical research skills across India’s bioeconomy.',
    canonicalPath: '/career-directory/skills',
  },
  'career-directory-sources': {
    title: 'Research Methodology, Sources & Data Downloads | BIO-INEXA',
    description:
      'Review primary government and institutional sources, scope notes, Master PDF report, and CSV/JSON datasets for BIO-INEXA Career Directory.',
    canonicalPath: '/career-directory/sources',
  },
  'career-explorer': {
    title: 'Career Explorer — What Work Can I Do in Biotech? | BIO-INEXA',
    description:
      'Match your biotechnology degree, work interests, and skills to real Indian industry and research roles with employers and indicative salaries.',
    canonicalPath: '/career-explorer',
  },
  opportunities: {
    title: 'Life Science Opportunities Across 13 Branches | BIO-INEXA',
    description:
      'Browse verified biotechnology, genomics, bioinformatics, pharma, and clinical research opportunities filtered across 13 life-science branches on BIO-INEXA.',
    canonicalPath: '/opportunities',
  },
  jobs: {
    title: 'Verified Biotechnology & Life Science Jobs in India | BIO-INEXA',
    description:
      'Explore verified biotech R&D, biopharma, QC/QA, genomics, and academic research vacancies across India with transparent source links on BIO-INEXA.',
    canonicalPath: '/jobs',
  },
  'live-job-portal': {
    title: 'Live Biotechnology Job Portal & Employer Search | BIO-INEXA',
    description:
      'Discover live biotechnology, bioprocess, pharma, clinical research, and bioinformatics vacancies via targeted search tools and official Indian employer career portals.',
    canonicalPath: '/live-job-portal',
  },
  'international-directory': {
    title: 'International Biotech Country Directory (15) | BIO-INEXA',
    description:
      'Explore biotechnology employers, searchable roles, degree fit, and indicative early-career salaries across India and 14 global countries on BIO-INEXA.',
    canonicalPath: '/international-directory',
  },
  'biotech-jobs': {
    title: 'Biotech & Pharma Career Vacancies | BIO-INEXA',
    description:
      'Find current biotechnology, bioprocessing, and pharmaceutical career openings across research institutes and life science companies on BIO-INEXA.',
    canonicalPath: '/biotech-jobs',
  },
  internships: {
    title: 'Biotech Internships & Summer Research Fellowships | BIO-INEXA',
    description:
      'Apply to curated wet-lab internships, dry-lab bioinformatics projects, and summer research fellowships at Indian institutes and biotech organizations.',
    canonicalPath: '/internships',
  },
  workshops: {
    title: 'Biotechnology Workshops & Hands-On Lab Training | BIO-INEXA',
    description:
      'Browse upcoming online, hybrid, and on-site biotechnology workshops, wet-lab training programs, and bioinformatics bootcamps with official links.',
    canonicalPath: '/workshops',
  },
  courses: {
    title: 'Biotech Courses & Life Science Study Guides | BIO-INEXA',
    description:
      'Explore curated online biotechnology courses from verified providers alongside open reference study guides for molecular biology and bioinformatics.',
    canonicalPath: '/courses',
  },
  exams: {
    title: 'CSIR NET, GATE BT & DBT-BET Exam Prep Hub | BIO-INEXA',
    description:
      'Prepare for CSIR NET Life Sciences, GATE Biotechnology, DBT-BET, and ICMR-JRF with structured syllabi, timelines, and practice tools on BIO-INEXA.',
    canonicalPath: '/exams',
  },
  scholarships: {
    title: 'Biotech Scholarships India & Abroad Directory | BIO-INEXA',
    description:
      'Explore 27 verified Indian and international biotechnology scholarships, Master’s courses abroad, eligibility guides, and 2028 planning tools on BIO-INEXA.',
    canonicalPath: '/scholarships',
  },
  'scholarships-masters-courses': {
    title: 'Biotechnology Master’s Courses Abroad Directory | BIO-INEXA',
    description:
      'Compare English-taught biotechnology and bioinformatics Master’s programmes across Italy, Germany, Ireland, and Taiwan with scholarship routes on BIO-INEXA.',
    canonicalPath: '/scholarships/masters-courses',
  },
  'scholarships-guidance': {
    title: 'Biotech Scholarship Eligibility, Checklist & 2028 Calendar | BIO-INEXA',
    description:
      'Use BIO-INEXA’s biotechnology scholarship eligibility guide, interactive 12-document checklist, and suggested 2028 Master’s intake application calendar.',
    canonicalPath: '/scholarships/guidance',
  },
  resources: {
    title: 'Biotechnology Resources, PDFs & Portals | BIO-INEXA',
    description:
      'Download official BIO-INEXA career directory PDFs, open CSV/JSON biotechnology datasets, CSIR NET/GATE prep tools, and verified application portals.',
    canonicalPath: '/resources',
  },
  research: {
    title: 'PubMed & Crossref Life Science Research Hub | BIO-INEXA',
    description:
      'Search peer-reviewed biotechnology papers, open-access preprints, and DOI citations through the BIO-INEXA scientific literature discovery hub.',
    canonicalPath: '/research',
  },
  'career-guidance': {
    title: 'Biotech Career Guidance, CV & SOP Resources | BIO-INEXA',
    description:
      'Access structured career pathways, scientific CV formatting guidance, and graduate SOP preparation resources tailored for biotechnology students.',
    canonicalPath: '/career-guidance',
  },
  community: {
    title: 'Biotech Protocol & Career Discussion Forum | BIO-INEXA',
    description:
      'Join life-science students and researchers discussing wet-lab protocols, bioinformatics workflows, exam strategies, and biotech career pathways.',
    canonicalPath: '/community',
  },
  news: {
    title: 'Biotechnology & Life Sciences News Updates | BIO-INEXA',
    description:
      'Stay updated with curated biotechnology research breakthroughs, biopharma policy notices, and national life-science funding announcements on BIO-INEXA.',
    canonicalPath: '/news',
  },
  'verify-certificate': {
    title: 'Verify BIO-INEXA Certificate Authenticity | BIO-INEXA',
    description:
      'Verify the authenticity and issuance details of a BIO-INEXA study or program certificate using its unique certificate identification code.',
    canonicalPath: '/verify-certificate',
  },
  about: {
    title: 'About BIO-INEXA — Mission & Scientific Standards',
    description:
      'Learn about BIO-INEXA’s mission to connect life-science students, researchers, and employers through transparent, verified opportunity discovery.',
    canonicalPath: '/about',
  },
  contact: {
    title: 'Contact BIO-INEXA Support & Institutional Desk',
    description:
      'Reach the BIO-INEXA team for institutional listings, technical feedback, verification queries, or platform support across India.',
    canonicalPath: '/contact',
  },
  privacy: {
    title: 'Privacy Policy (India DPDP Act, 2023) | BIO-INEXA',
    description:
      'Read how BIO-INEXA collects, stores, retains, and erases personal data in alignment with India’s Digital Personal Data Protection Act, 2023.',
    canonicalPath: '/privacy',
  },
  terms: {
    title: 'Terms and Conditions | BIO-INEXA',
    description:
      'Review BIO-INEXA’s Terms and Conditions covering platform scope, account responsibilities, employer submissions, and Indian governing law.',
    canonicalPath: '/terms',
  },
  'job-disclaimer': {
    title: 'Job Listing Disclaimer & Anti-Fraud Notice | BIO-INEXA',
    description:
      'Understand BIO-INEXA’s verification scope, external website application redirects, third-party sourcing, and zero-fee candidate protection notice.',
    canonicalPath: '/job-disclaimer',
  },
  'external-links': {
    title: 'External Links Disclaimer | BIO-INEXA',
    description:
      'Read BIO-INEXA’s policy on outbound links to official employer, university, course, and workshop portals and third-party payment independence.',
    canonicalPath: '/external-links',
  },
  cookies: {
    title: 'Cookie Notice & Privacy Controls | BIO-INEXA',
    description:
      'Inspect BIO-INEXA’s HttpOnly session cookies, browser storage, self-hosted fonts, and opt-in toggles for optional telemetry and YouTube embeds.',
    canonicalPath: '/cookies',
  },
  grievance: {
    title: 'Grievance Redressal & DPDP Data Requests | BIO-INEXA',
    description:
      'Submit a DPDP Act data access, correction, erasure, or statutory grievance request to BIO-INEXA with tracked reference confirmation.',
    canonicalPath: '/grievance',
  },
  'report-job': {
    title: 'Report a Suspicious or Expired Listing | BIO-INEXA',
    description:
      'Report fraudulent recruiters, application-fee demands, broken URLs, or expired vacancies on BIO-INEXA for rapid moderation review.',
    canonicalPath: '/report-job',
  },
  'content-removal': {
    title: 'Content Removal & Correction Policy | BIO-INEXA',
    description:
      'Request listing takedown, employer correction, or intellectual property removal on BIO-INEXA under India’s IT Rules, 2021.',
    canonicalPath: '/content-removal',
  },
  'student-login': {
    title: 'Student Sign In | BIO-INEXA',
    description: 'Sign in to your private BIO-INEXA student account to manage saved opportunities and applications.',
    canonicalPath: '/student/login',
    robots: 'noindex, nofollow',
  },
  'student-register': {
    title: 'Create Student Account | BIO-INEXA',
    description: 'Create a private BIO-INEXA student account to bookmark biotechnology jobs and internships.',
    canonicalPath: '/student/register',
    robots: 'noindex, nofollow',
  },
  'student-verify-email': {
    title: 'Verify Student Email | BIO-INEXA',
    description: 'Confirm your email address for your BIO-INEXA student account.',
    canonicalPath: '/student/verify-email',
    robots: 'noindex, nofollow',
  },
  'student-reset-password': {
    title: 'Reset Student Password | BIO-INEXA',
    description: 'Reset your password securely for your BIO-INEXA student account.',
    canonicalPath: '/student/reset-password',
    robots: 'noindex, nofollow',
  },
  'dashboard-student': {
    title: 'Student Dashboard | BIO-INEXA',
    description: 'Private BIO-INEXA student dashboard for saved items, applications, and account settings.',
    canonicalPath: '/dashboard-student',
    robots: 'noindex, nofollow',
  },
  'company-login': {
    title: 'Employer Sign In | BIO-INEXA',
    description: 'Sign in to your BIO-INEXA employer portal to manage organization verification and openings.',
    canonicalPath: '/company/login',
    robots: 'noindex, nofollow',
  },
  'company-register': {
    title: 'Register Organization | BIO-INEXA',
    description: 'Register your biotechnology organization or research institute on BIO-INEXA.',
    canonicalPath: '/company/register',
    robots: 'noindex, nofollow',
  },
  'company-verify-email': {
    title: 'Verify Employer Email | BIO-INEXA',
    description: 'Confirm your official work email address for your BIO-INEXA employer account.',
    canonicalPath: '/company/verify-email',
    robots: 'noindex, nofollow',
  },
  'company-reset-password': {
    title: 'Reset Employer Password | BIO-INEXA',
    description: 'Reset your password securely for your BIO-INEXA employer account.',
    canonicalPath: '/company/reset-password',
    robots: 'noindex, nofollow',
  },
  'dashboard-company': {
    title: 'Employer Dashboard | BIO-INEXA',
    description: 'Private BIO-INEXA employer dashboard for managing vacancies and organization profile.',
    canonicalPath: '/dashboard-company',
    robots: 'noindex, nofollow',
  },
  admin: {
    title: 'Staff Administration Portal | BIO-INEXA',
    description: 'Restricted BIO-INEXA administration console.',
    canonicalPath: '/admin',
    robots: 'noindex, nofollow',
  },
  unsubscribe: {
    title: 'Email Preferences & Unsubscribe | BIO-INEXA',
    description: 'Manage your BIO-INEXA email notification preferences or unsubscribe from optional alerts.',
    canonicalPath: '/unsubscribe',
    robots: 'noindex, nofollow',
  },
  'not-found': {
    title: 'Page Not Found | BIO-INEXA',
    description: 'The requested page could not be found on BIO-INEXA.',
    canonicalPath: '/404',
    robots: 'noindex, nofollow',
  },
};

export function getRouteSeoMetadata(rawPath: string, siteUrl: string = CANONICAL_SITE_URL): RouteSeoMetadata {
  const parsed = parseRoute(rawPath);

  if (parsed.route === 'job-detail' || parsed.route === 'opportunity-detail') {
    const cleanId = encodeURIComponent((parsed.params.id || '').trim());
    const canonicalPath = cleanId ? `/jobs/${cleanId}` : '/jobs';
    return {
      routeKey: 'job-detail',
      title: 'Biotechnology Vacancy Details | BIO-INEXA',
      description:
        'View verified job requirements, employer details, application deadline, and official application link on BIO-INEXA.',
      canonicalPath,
      canonicalUrl: resolveCanonicalUrl(canonicalPath, siteUrl),
      robots: 'index, follow',
      ogType: 'article',
      ogImage: DEFAULT_OG_IMAGE_URL,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    };
  }

  if (parsed.route === 'career-directory-employer-detail') {
    const cleanId = encodeURIComponent((parsed.params.id || '').trim());
    const canonicalPath = cleanId ? `/career-directory/employers/${cleanId}` : '/career-directory/employers';
    return {
      routeKey: 'career-directory-employer-detail',
      title: 'Biotechnology Employer Profile | BIO-INEXA Career Directory',
      description:
        'Explore verified organization profile, biotechnology activities, locations, common roles, and official careers link on BIO-INEXA.',
      canonicalPath,
      canonicalUrl: resolveCanonicalUrl(canonicalPath, siteUrl),
      robots: 'index, follow',
      ogType: 'article',
      ogImage: DEFAULT_OG_IMAGE_URL,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    };
  }

  if (parsed.route === 'career-directory-sector-detail') {
    const cleanId = encodeURIComponent((parsed.params.id || '').trim());
    const canonicalPath = cleanId ? `/career-directory/sectors/${cleanId}` : '/career-directory/sectors';
    return {
      routeKey: 'career-directory-sector-detail',
      title: 'Biotechnology Sector Profile | BIO-INEXA Career Directory',
      description:
        'Explore sector overview, products, verified Indian employers, common career roles, qualifications, and skills on BIO-INEXA.',
      canonicalPath,
      canonicalUrl: resolveCanonicalUrl(canonicalPath, siteUrl),
      robots: 'index, follow',
      ogType: 'article',
      ogImage: DEFAULT_OG_IMAGE_URL,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    };
  }

  if (parsed.route === 'career-directory-role-detail') {
    const cleanId = encodeURIComponent((parsed.params.id || '').trim());
    const canonicalPath = cleanId ? `/career-directory/roles/${cleanId}` : '/career-directory/roles';
    return {
      routeKey: 'career-directory-role-detail',
      title: 'Biotechnology Role Profile & Career Path | BIO-INEXA',
      description:
        'Detailed biotechnology role description, typical responsibilities, qualifications, skills, example Indian employers, and indicative salary band.',
      canonicalPath,
      canonicalUrl: resolveCanonicalUrl(canonicalPath, siteUrl),
      robots: 'index, follow',
      ogType: 'article',
      ogImage: DEFAULT_OG_IMAGE_URL,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    };
  }

  if (parsed.route === 'scholarship-detail') {
    const cleanId = encodeURIComponent((parsed.params.id || '').trim());
    const canonicalPath = cleanId ? `/scholarships/${cleanId}` : '/scholarships';
    return {
      routeKey: 'scholarship-detail',
      title: 'Biotechnology Scholarship Details & Official Portal | BIO-INEXA',
      description:
        'Review verified funding details, eligibility requirements, required documents, application deadlines, and official website links on BIO-INEXA.',
      canonicalPath,
      canonicalUrl: resolveCanonicalUrl(canonicalPath, siteUrl),
      robots: 'index, follow',
      ogType: 'article',
      ogImage: DEFAULT_OG_IMAGE_URL,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    };
  }

  const preset = ROUTE_SEO_PRESETS[parsed.route] || ROUTE_SEO_PRESETS['not-found'];
  return {
    routeKey: parsed.route,
    title: preset.title,
    description: preset.description,
    canonicalPath: preset.canonicalPath,
    canonicalUrl: resolveCanonicalUrl(preset.canonicalPath, siteUrl),
    robots: preset.robots || 'index, follow',
    ogType: preset.ogType || 'website',
    ogImage: DEFAULT_OG_IMAGE_URL,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
  };
}

export function buildJobDetailSeoMetadata(
  job: {
    id: string;
    title: string;
    employer?: string;
    company?: string;
    location?: string;
    description?: string;
    verificationStatus?: string;
    isExpired?: boolean;
  },
  siteUrl: string = CANONICAL_SITE_URL
): RouteSeoMetadata {
  const truncateWordSafe = (text: string, maxLen: number): string => {
    if (text.length <= maxLen) return text;
    const sliced = text.slice(0, maxLen);
    const lastSpace = sliced.lastIndexOf(' ');
    const boundary = lastSpace > Math.floor(maxLen * 0.6) ? sliced.slice(0, lastSpace) : sliced;
    return boundary.replace(/[\s\-–—,:;|]+$/, '').trim();
  };

  const org = (job.employer || job.company || 'Life Sciences Employer').trim();
  const loc = (job.location || 'India').trim();
  const cleanJobTitle = job.title.trim();
  const rawTitle = `${cleanJobTitle} at ${org} | ${BRAND_NAME}`;
  const title =
    rawTitle.length <= 72
      ? rawTitle
      : cleanJobTitle.length <= 56
      ? `${cleanJobTitle} | ${BRAND_NAME}`
      : `${truncateWordSafe(cleanJobTitle, 54)} | ${BRAND_NAME}`;

  const cleanDesc = (job.description || '')
    .replace(/\s+/g, ' ')
    .trim();
  const baseSummary = `${cleanJobTitle} at ${org} (${loc}). ${cleanDesc}`.trim();
  const description =
    baseSummary.length > 158
      ? `${truncateWordSafe(baseSummary, 155)}...`
      : baseSummary.length >= 80
      ? baseSummary
      : `${cleanJobTitle} opening at ${org} in ${loc}. Inspect eligibility, verification status, and official application details on BIO-INEXA.`;

  const canonicalPath = `/jobs/${encodeURIComponent(job.id)}`;
  const isBlockedStatus =
    job.verificationStatus === 'Rejected' ||
    job.verificationStatus === 'Flagged' ||
    job.verificationStatus === 'Broken Link';

  return {
    routeKey: 'job-detail',
    title,
    description,
    canonicalPath,
    canonicalUrl: resolveCanonicalUrl(canonicalPath, siteUrl),
    robots: isBlockedStatus ? 'noindex, nofollow' : 'index, follow',
    ogType: 'article',
    ogImage: DEFAULT_OG_IMAGE_URL,
    ogImageAlt: `${job.title.trim()} — ${org} on BIO-INEXA`,
  };
}

function truncateSeoText(text: string, maxLen: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  const sliced = normalized.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  const boundary = lastSpace > Math.floor(maxLen * 0.6) ? sliced.slice(0, lastSpace) : sliced;
  return boundary.replace(/[\s\-–—,:;|]+$/, '').trim();
}

export function buildScholarshipDetailSeoMetadata(
  scholarship: {
    slug: string;
    name: string;
    country: string;
    fundingAmount?: string;
    overview?: string;
    applicationPeriod?: string;
  },
  siteUrl: string = CANONICAL_SITE_URL
): RouteSeoMetadata {
  const cleanName = scholarship.name.trim();
  const cleanCountry = scholarship.country.trim();
  const rawTitle = `${cleanName} | ${BRAND_NAME}`;
  const title =
    rawTitle.length <= 68
      ? rawTitle
      : `${truncateSeoText(cleanName, 54)} | ${BRAND_NAME}`;

  const summaryBits = [
    `${cleanName} (${cleanCountry}).`,
    scholarship.fundingAmount ? `Funding: ${scholarship.fundingAmount.trim()}.` : '',
    scholarship.overview ? scholarship.overview.trim() : '',
  ]
    .filter(Boolean)
    .join(' ');

  const description =
    summaryBits.length > 158
      ? `${truncateSeoText(summaryBits, 155)}...`
      : summaryBits.length >= 90
      ? summaryBits
      : `${cleanName} for biotechnology students (${cleanCountry}). Inspect verified funding, eligibility, documents, deadlines, and official portal on ${BRAND_NAME}.`;

  const canonicalPath = `/scholarships/${encodeURIComponent(scholarship.slug.trim())}`;
  return {
    routeKey: 'scholarship-detail',
    title,
    description,
    canonicalPath,
    canonicalUrl: resolveCanonicalUrl(canonicalPath, siteUrl),
    robots: 'index, follow',
    ogType: 'article',
    ogImage: DEFAULT_OG_IMAGE_URL,
    ogImageAlt: `${cleanName} — Biotechnology Scholarship Guide on ${BRAND_NAME}`,
  };
}

export function buildCareerDirectoryDetailSeoMetadata(
  kind: 'employer' | 'sector' | 'role',
  item: {
    slug: string;
    name: string;
    subtitle?: string;
    summary?: string;
  },
  siteUrl: string = CANONICAL_SITE_URL
): RouteSeoMetadata {
  const cleanName = item.name.trim();
  const routeSegment =
    kind === 'employer' ? 'employers' : kind === 'sector' ? 'sectors' : 'roles';
  const suffix =
    kind === 'employer'
      ? 'Employer Profile'
      : kind === 'sector'
      ? 'Biotech Sector'
      : 'Career Role';

  const rawWithSuffix = `${cleanName} — ${suffix} | ${BRAND_NAME}`;
  const rawShort = `${cleanName} | ${BRAND_NAME}`;
  const title =
    rawWithSuffix.length <= 68
      ? rawWithSuffix
      : rawShort.length <= 68
      ? rawShort
      : `${truncateSeoText(cleanName, 54)} | ${BRAND_NAME}`;

  const rawDesc = [
    cleanName,
    item.subtitle ? `(${item.subtitle.trim()})` : '',
    item.summary ? `— ${item.summary.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const description =
    rawDesc.length > 158
      ? `${truncateSeoText(rawDesc, 155)}...`
      : rawDesc.length >= 90
      ? rawDesc
      : `Explore ${cleanName} in the BIO-INEXA India Biotechnology Career Directory: verified activities, locations, qualifications, skills, and official links.`;

  const canonicalPath = `/career-directory/${routeSegment}/${encodeURIComponent(item.slug.trim())}`;
  return {
    routeKey: `career-directory-${kind}-detail`,
    title,
    description,
    canonicalPath,
    canonicalUrl: resolveCanonicalUrl(canonicalPath, siteUrl),
    robots: 'index, follow',
    ogType: 'article',
    ogImage: DEFAULT_OG_IMAGE_URL,
    ogImageAlt: `${cleanName} — ${BRAND_NAME} India Biotechnology Career Directory`,
  };
}

/**
 * Honest Organization & WebSite JSON-LD graph.
 * Does NOT fabricate corporate registration numbers, physical street addresses, or fake social handles.
 */
export function buildOrganizationAndWebsiteJsonLd(siteUrl: string = CANONICAL_SITE_URL): Record<string, unknown> {
  const cleanBase = siteUrl.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${cleanBase}/#organization`,
        name: BRAND_NAME,
        url: `${cleanBase}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${cleanBase}/assets/aistudio/LOGO_2306a641.jpeg`,
          width: 1280,
          height: 851,
        },
        description:
          'Independent Indian life sciences and biotechnology opportunity discovery, career guidance, and educational portal.',
        email: 'council@bio-inexa.org',
        areaServed: {
          '@type': 'Country',
          name: 'India',
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            email: 'council@bio-inexa.org',
            url: `${cleanBase}/contact`,
            availableLanguage: ['English'],
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${cleanBase}/#website`,
        name: BRAND_NAME,
        url: `${cleanBase}/`,
        description:
          'Connecting Science. Creating Careers. Biotechnology jobs, internships, workshops, courses, exams, fellowships, and research discovery.',
        publisher: {
          '@id': `${cleanBase}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${cleanBase}/opportunities?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export interface JobPostingCandidate {
  id: string;
  title: string;
  employer?: string;
  company?: string;
  location?: string;
  type?: string;
  employmentType?: string;
  description?: string;
  responsibilities?: string[];
  requirements?: string[];
  qualification?: string;
  postedDate?: string;
  publicationDate?: string;
  deadline?: string;
  expiryDate?: string;
  verificationStatus?: string;
  isVerified?: boolean;
  isExpired?: boolean;
  isSearchFallback?: boolean;
  applicationUrl?: string;
  originalJobUrl?: string;
  applicationMode?: string;
  source?: { name?: string; url?: string; isExternal?: boolean };
}

const DISALLOWED_JOB_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  'example.com',
  'www.example.com',
  'example.org',
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
]);

function isGenuineActionableHttpUrl(raw?: string): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || !host.includes('.') || DISALLOWED_JOB_HOSTS.has(host)) return false;
    return true;
  } catch {
    return false;
  }
}

function parseIsoDateSafe(raw?: string): Date | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (lower === 'rolling' || lower === 'not specified' || lower === 'open' || lower === 'ongoing') {
    return null;
  }
  const ts = Date.parse(trimmed);
  if (Number.isNaN(ts)) return null;
  return new Date(ts);
}

/**
 * Strict Google Jobs / Schema.org JobPosting eligibility gate.
 * Returns true ONLY for verified, active, non-expired, genuine vacancies
 * with real employer, title, description, location, and actionable destination.
 */
export function isJobEligibleForStructuredData(
  job: JobPostingCandidate | null | undefined,
  now: Date = new Date()
): boolean {
  if (!job) return false;
  if (job.isSearchFallback) return false;
  if (job.isExpired) return false;

  const status = (job.verificationStatus || '').trim();
  if (status !== 'Verified' && !(status === '' && job.isVerified === true)) {
    return false;
  }

  const title = (job.title || '').trim();
  const employer = (job.employer || job.company || '').trim();
  const location = (job.location || '').trim();
  const description = (job.description || '').trim();

  if (title.length < 3 || employer.length < 2 || location.length < 2 || description.length < 20) {
    return false;
  }

  const expiryCandidate = parseIsoDateSafe(job.expiryDate || job.deadline);
  if (expiryCandidate) {
    // Compare against start of today UTC so jobs expiring today remain valid through end of day
    const todayStartUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    if (expiryCandidate.getTime() < todayStartUtc) {
      return false;
    }
  }

  const hasValidExternalLink =
    isGenuineActionableHttpUrl(job.applicationUrl) ||
    isGenuineActionableHttpUrl(job.originalJobUrl) ||
    isGenuineActionableHttpUrl(job.source?.url);
  const isPortalApply = (job.applicationMode || '').toLowerCase() === 'portal';

  if (!hasValidExternalLink && !isPortalApply) {
    return false;
  }

  return true;
}

function mapEmploymentTypeToSchema(raw?: string): string {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('intern') || lower.includes('trainee')) return 'INTERN';
  if (lower.includes('part')) return 'PART_TIME';
  if (lower.includes('contract') || lower.includes('project') || lower.includes('fellow')) return 'CONTRACTOR';
  if (lower.includes('temp')) return 'TEMPORARY';
  return 'FULL_TIME';
}

function inferAddressLocality(location: string): { locality: string; country: string; isRemote: boolean } {
  const clean = location.trim();
  const lower = clean.toLowerCase();
  const isRemote = lower.includes('remote') || lower.includes('work from home');
  const firstSegment = clean.split(',')[0]?.trim() || clean;
  const indianSignals = [
    'india',
    'bengaluru',
    'bangalore',
    'hyderabad',
    'pune',
    'mumbai',
    'delhi',
    'new delhi',
    'chennai',
    'kolkata',
    'ahmedabad',
    'noida',
    'gurugram',
    'gurgaon',
    'chandigarh',
    'lucknow',
    'mysuru',
    'jaipur',
    'kochi',
    'thiruvananthapuram',
    'faridabad',
    'karnataka',
    'maharashtra',
    'telangana',
    'tamil nadu',
    'gujarat',
    'west bengal',
    'uttar pradesh',
    'kerala',
  ];
  const isIndia = indianSignals.some((sig) => lower.includes(sig));
  return {
    locality: firstSegment,
    country: isIndia ? 'IN' : 'IN',
    isRemote,
  };
}

/**
 * Builds valid Schema.org JobPosting JSON-LD ONLY when eligibility passes.
 * Returns null for unverified, expired, placeholder, or search-fallback items.
 */
export function buildJobPostingJsonLd(
  job: JobPostingCandidate,
  canonicalUrl?: string,
  now: Date = new Date()
): Record<string, unknown> | null {
  if (!isJobEligibleForStructuredData(job, now)) {
    return null;
  }

  const employerName = (job.employer || job.company || '').trim();
  const resolvedUrl = canonicalUrl || resolveCanonicalUrl(`/jobs/${encodeURIComponent(job.id)}`);
  const postedDateObj = parseIsoDateSafe(job.publicationDate || job.postedDate);
  const datePosted = postedDateObj ? postedDateObj.toISOString().slice(0, 10) : now.toISOString().slice(0, 10);
  const expiryDateObj = parseIsoDateSafe(job.expiryDate || job.deadline);

  const locationInfo = inferAddressLocality(job.location || 'India');
  const isPortalApply = (job.applicationMode || '').toLowerCase() === 'portal';

  const descriptionParts = [(job.description || '').trim()];
  if (Array.isArray(job.responsibilities) && job.responsibilities.length > 0) {
    descriptionParts.push(`Responsibilities: ${job.responsibilities.join('; ')}`);
  }
  if (Array.isArray(job.requirements) && job.requirements.length > 0) {
    descriptionParts.push(`Requirements: ${job.requirements.join('; ')}`);
  }

  const payload: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title.trim(),
    description: descriptionParts.join('\n\n'),
    datePosted,
    employmentType: mapEmploymentTypeToSchema(job.employmentType || job.type),
    hiringOrganization: {
      '@type': 'Organization',
      name: employerName,
      ...(isGenuineActionableHttpUrl(job.originalJobUrl || job.source?.url)
        ? { sameAs: new URL((job.originalJobUrl || job.source?.url)!).origin }
        : {}),
    },
    identifier: {
      '@type': 'PropertyValue',
      name: BRAND_NAME,
      value: job.id,
    },
    url: resolvedUrl,
    directApply: isPortalApply,
  };

  if (expiryDateObj) {
    payload.validThrough = `${expiryDateObj.toISOString().slice(0, 10)}T23:59:59+05:30`;
  }

  if (locationInfo.isRemote) {
    payload.jobLocationType = 'TELECOMMUTE';
    payload.applicantLocationRequirements = {
      '@type': 'Country',
      name: 'India',
    };
  } else {
    payload.jobLocation = {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: locationInfo.locality,
        addressCountry: locationInfo.country,
      },
    };
  }

  if (job.qualification && job.qualification.trim()) {
    payload.qualifications = job.qualification.trim();
  }

  return payload;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export interface SitemapDynamicJobEntry {
  id: string;
  updatedAt?: string;
  publicationDate?: string;
}

export function buildSitemapXml(
  dynamicJobs: SitemapDynamicJobEntry[] = [],
  defaultLastmod: string = new Date().toISOString().slice(0, 10),
  siteUrl: string = CANONICAL_SITE_URL
): string {
  const seen = new Set<string>();
  const urls: string[] = [];

  for (const entry of PUBLIC_SITEMAP_ROUTES) {
    const loc = resolveCanonicalUrl(entry.path, siteUrl);
    if (seen.has(loc)) continue;
    seen.add(loc);
    urls.push(
      `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${escapeXml(defaultLastmod)}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    );
  }

  for (const job of dynamicJobs) {
    if (!job.id || !job.id.trim()) continue;
    const loc = resolveCanonicalUrl(`/jobs/${encodeURIComponent(job.id.trim())}`, siteUrl);
    if (seen.has(loc)) continue;
    seen.add(loc);
    const parsedMod = parseIsoDateSafe(job.updatedAt || job.publicationDate);
    const lastmod = parsedMod ? parsedMod.toISOString().slice(0, 10) : defaultLastmod;
    urls.push(
      `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

/**
 * Optimizes Unsplash CDN image URLs to match card display size and modern format
 * without altering local assets, data URIs, or non-Unsplash URLs.
 */
export function optimizeRemoteImageUrl(rawUrl: string, targetWidth: number = 640): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('https://images.unsplash.com/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const currentW = Number(parsed.searchParams.get('w') || '0');
    if (!currentW || currentW > targetWidth) {
      parsed.searchParams.set('w', String(targetWidth));
    }
    parsed.searchParams.set('auto', 'format');
    parsed.searchParams.set('fit', 'crop');
    parsed.searchParams.set('q', '75');
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

function upsertMetaTag(selectorAttr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${selectorAttr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(selectorAttr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLinkTag(rel: string, href: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applyDocumentSeo(meta: RouteSeoMetadata): void {
  if (typeof document === 'undefined') return;

  document.title = meta.title;
  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'robots', meta.robots);
  upsertLinkTag('canonical', meta.canonicalUrl);

  upsertMetaTag('property', 'og:type', meta.ogType);
  upsertMetaTag('property', 'og:locale', 'en_IN');
  upsertMetaTag('property', 'og:site_name', BRAND_NAME);
  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', meta.canonicalUrl);
  upsertMetaTag('property', 'og:image', meta.ogImage);
  upsertMetaTag('property', 'og:image:alt', meta.ogImageAlt);

  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
  upsertMetaTag('name', 'twitter:image', meta.ogImage);
  upsertMetaTag('name', 'twitter:image:alt', meta.ogImageAlt);
}

export function upsertJsonLdScript(scriptId: string, data: Record<string, unknown> | null): void {
  if (typeof document === 'undefined') return;
  const existing = document.head.querySelector(`script[data-bionexa-ld="${scriptId}"]`);
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  const scriptEl = (existing || document.createElement('script')) as HTMLScriptElement;
  scriptEl.type = 'application/ld+json';
  scriptEl.setAttribute('data-bionexa-ld', scriptId);
  scriptEl.textContent = JSON.stringify(data);
  if (!existing) {
    document.head.appendChild(scriptEl);
  }
}
