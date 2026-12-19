/**
 * BIO-INEXA Phase 9 — Resources Hub Data, Search Query Builder & Filter Helpers
 *
 * Strictly grounded in existing verified local PDF/dataset assets and official
 * portals from the 15-page BIO-INEXA reference PDF (Pages 9–11).
 * Zero fabricated URLs, documents, or live-vacancy claims.
 */

import {
  buildCountryPortalSearchPath,
  DIRECTORY_CONSULTED_SOURCES,
  INTERNATIONAL_DIRECTORY_OVERVIEW,
} from './internationalCountryDirectory';
import { INDUSTRY_DIRECTORY_PDF_2026_URL } from './careerDirectory/industryDirectoryPdf2026';

export type PortalCategoryId = 'all' | 'india' | 'global-research' | 'phd-postdoc' | 'general';

export interface ReferenceDocumentItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  href: string;
  meta: string;
  category: 'Career Directory' | 'Internships' | 'Scholarships';
}

export interface CategorizedPortalItem {
  id: string;
  name: string;
  focus: string;
  url: string;
  category: Exclude<PortalCategoryId, 'all'>;
  categoryLabel: string;
}

export interface ResourceDatasetItem {
  id: string;
  label: string;
  description: string;
  csvHref: string | null;
  jsonHref: string;
}

export interface StructuredSearchQueryInput {
  qualification: string;
  roleTitle: string;
  country: string;
  skill: string;
}

export const RESOURCE_DOCUMENTS: readonly ReferenceDocumentItem[] = [
  {
    id: 'combined-15p',
    title: 'BIO-INEXA Career, Internships & Workshops Reference (15 Pages)',
    subtitle: 'December 2026 Combined Directory',
    description:
      'Degree-wise pathways (B.Tech/B.Sc., M.Sc./M.Tech, Ph.D.), Indian & 15-country employers, indicative pay bands, employability skills, 2027 internships, and 2027 workshops.',
    href: '/assets/aistudio/bio-inexa-combined00000000000000000_4385dad5.pdf',
    meta: 'PDF · 15 Pages',
    category: 'Career Directory',
  },
  {
    id: 'master-research-dir',
    title: 'India Biotechnology Industry & Employment Research Master Directory',
    subtitle: 'National Bioeconomy Reference',
    description:
      'Comprehensive Indian biotechnology dataset covering 300+ employers, 16 core sectors, 200+ roles, regional clusters, and government institute listings.',
    href: '/research/India_Biotechnology_Industry_Employment_Research_Master_Directory.pdf',
    meta: 'PDF · Master Report',
    category: 'Career Directory',
  },
  {
    id: 'india-dir-nov-2026',
    title: 'India Biotechnology Industry & Employment Directory (Nov 2026)',
    subtitle: 'Private-Sector Pay Bands & CSIR Remuneration',
    description:
      'Reference report covering qualification pathways, regional hubs, startup activity, CSIR fellowship rates, and preparation checklist.',
    href: INDUSTRY_DIRECTORY_PDF_2026_URL,
    meta: 'PDF · Nov 2026',
    category: 'Career Directory',
  },
  {
    id: 'internships-2027',
    title: 'All Biotechnology Internships — India & Abroad (2027)',
    subtitle: 'Undergraduate, Master’s & PhD Fellowship Guide',
    description:
      'Consolidated reference of open and seasonal summer research programmes across India, North America, and Europe.',
    href: '/assets/aistudio/All_Biotechnology_Internships_India_and_Abroad_2027_a1889b88.pdf',
    meta: 'PDF · 2027 Edition',
    category: 'Internships',
  },
  {
    id: 'scholarships-guide',
    title: 'Biotechnology Scholarships — India & Abroad Guide',
    subtitle: 'Funding, Eligibility & Intake Reference',
    description:
      'Verified national and international fellowship programmes for biotechnology Master’s and doctoral candidates.',
    href: '/assets/aistudio/Biotechnology_Scholarships_India_and_Abroad_Guide_1f821a57.pdf',
    meta: 'PDF · Scholarship Guide',
    category: 'Scholarships',
  },
];

export const PORTAL_FILTER_CATEGORIES: ReadonlyArray<{ id: PortalCategoryId; label: string }> = [
  { id: 'all', label: 'All Portals' },
  { id: 'india', label: 'India Jobs' },
  { id: 'global-research', label: 'Global Research' },
  { id: 'phd-postdoc', label: 'Ph.D. & Postdoc' },
  { id: 'general', label: 'Industry Discovery' },
];

export const CATEGORIZED_APPLICATION_PORTALS: readonly CategorizedPortalItem[] = [
  {
    id: 'linkedin-jobs',
    name: 'LinkedIn Jobs',
    focus: 'Industry roles across India and international biotechnology hubs',
    url: 'https://www.linkedin.com/jobs/',
    category: 'general',
    categoryLabel: 'Industry Discovery',
  },
  {
    id: 'naukri',
    name: 'Naukri',
    focus: 'Indian industry, QC/QA, production, clinical, and fresher vacancies',
    url: 'https://www.naukri.com/',
    category: 'india',
    categoryLabel: 'India Jobs',
  },
  {
    id: 'ncs',
    name: 'National Career Service (NCS)',
    focus: 'Government of India employment portal and career services',
    url: 'https://www.ncs.gov.in/',
    category: 'india',
    categoryLabel: 'India Jobs',
  },
  {
    id: 'biotecnika',
    name: 'BioTecNika',
    focus: 'Indian and international life-sciences fellowships, jobs, and announcements',
    url: 'https://www.biotecnika.com/',
    category: 'india',
    categoryLabel: 'India Jobs',
  },
  {
    id: 'nature-careers',
    name: 'Nature Careers',
    focus: 'Academic research, postdoctoral, and discovery science roles globally',
    url: 'https://www.nature.com/naturecareers',
    category: 'global-research',
    categoryLabel: 'Global Research',
  },
  {
    id: 'euraxess',
    name: 'EURAXESS',
    focus: 'European research fellowships, Ph.D., and postdoctoral vacancies',
    url: 'https://euraxess.ec.europa.eu/jobs',
    category: 'phd-postdoc',
    categoryLabel: 'Ph.D. & Postdoc',
  },
  {
    id: 'science-careers',
    name: 'Science Careers',
    focus: 'Global scientific research, lab scientist, and faculty opportunities',
    url: 'https://www.science.org/careers',
    category: 'global-research',
    categoryLabel: 'Global Research',
  },
  {
    id: 'academic-positions',
    name: 'Academic Positions',
    focus: 'University faculty, doctoral, and postdoctoral postings worldwide',
    url: 'https://academicpositions.com/',
    category: 'phd-postdoc',
    categoryLabel: 'Ph.D. & Postdoc',
  },
  {
    id: 'nih-jobs',
    name: 'NIH Jobs',
    focus: 'US National Institutes of Health scientific and clinical research careers',
    url: 'https://jobs.nih.gov/',
    category: 'global-research',
    categoryLabel: 'Global Research',
  },
  {
    id: 'findaphd',
    name: 'FindAPhD',
    focus: 'Funded doctoral programmes across global universities and institutes',
    url: 'https://www.findaphd.com/',
    category: 'phd-postdoc',
    categoryLabel: 'Ph.D. & Postdoc',
  },
];

export const RESOURCE_DATASETS: readonly ResourceDatasetItem[] = [
  {
    id: 'employers',
    label: 'Employers & Institutes',
    description: 'Biopharma firms, CROs/CDMOs, diagnostics companies, and public institutes.',
    csvHref: '/research/csv/employers.csv',
    jsonHref: '/research/json/employers.json',
  },
  {
    id: 'roles',
    label: 'Career Roles',
    description: 'Biotechnology roles mapped across job families, qualifications, and skills.',
    csvHref: '/research/csv/roles.csv',
    jsonHref: '/research/json/roles.json',
  },
  {
    id: 'sectors',
    label: 'Biotech Sectors',
    description: '16 core biotechnology and adjacent life-sciences sectors in India.',
    csvHref: '/research/csv/sectors.csv',
    jsonHref: '/research/json/sectors.json',
  },
  {
    id: 'locations',
    label: 'Hubs & Locations',
    description: 'Regional bioclusters, research campuses, and manufacturing estates.',
    csvHref: '/research/csv/locations.csv',
    jsonHref: '/research/json/locations.json',
  },
  {
    id: 'salary_ranges',
    label: 'Salary Planning Ranges',
    description: 'Indicative annual CTC reference bands with explicit scope notes.',
    csvHref: '/research/csv/salary_ranges.csv',
    jsonHref: '/research/json/salary_ranges.json',
  },
  {
    id: 'sources',
    label: 'Primary Sources',
    description: 'Institutional publications and reference URLs behind the directory.',
    csvHref: '/research/csv/sources.csv',
    jsonHref: '/research/json/sources.json',
  },
  {
    id: 'statistics',
    label: 'Macro Statistics',
    description: 'Core bioeconomy benchmarks separated from adjacent pharma figures.',
    csvHref: '/research/csv/statistics.csv',
    jsonHref: '/research/json/statistics.json',
  },
];

export const SEARCH_BUILDER_QUALIFICATIONS = [
  'B.Tech',
  'B.Sc.',
  'M.Sc.',
  'M.Tech',
  'Ph.D.',
  'Postdoctoral',
] as const;

export const SOURCES_AND_LIMITATIONS_SUMMARY = {
  disclaimerTitle: 'Career-Planning Directory — Not a Live Vacancy Census',
  disclaimerText:
    'This is a career-planning directory, not an exhaustive census of every biotechnology employer or vacancy. Company examples are illustrative. Salary ranges are indicative and should be checked against current job advertisements and local salary surveys before making decisions.',
  consultedSources: DIRECTORY_CONSULTED_SOURCES,
  finalReminderTitle: INTERNATIONAL_DIRECTORY_OVERVIEW.searchFormulaTitle,
  finalReminderText: INTERNATIONAL_DIRECTORY_OVERVIEW.searchFormulaText,
} as const;

export function filterPortalsByCategoryAndQuery(
  portals: readonly CategorizedPortalItem[],
  options: { category?: PortalCategoryId; query?: string }
): CategorizedPortalItem[] {
  const category = options.category || 'all';
  const q = (options.query || '').trim().toLowerCase();

  return portals.filter((portal) => {
    if (category !== 'all' && portal.category !== category) {
      return false;
    }
    if (!q) return true;
    return `${portal.name} ${portal.focus} ${portal.categoryLabel}`.toLowerCase().includes(q);
  });
}

export function filterResourceDocuments(
  docs: readonly ReferenceDocumentItem[],
  query: string
): ReferenceDocumentItem[] {
  const q = (query || '').trim().toLowerCase();
  if (!q) return [...docs];
  return docs.filter((doc) =>
    `${doc.title} ${doc.subtitle} ${doc.description} ${doc.category}`.toLowerCase().includes(q)
  );
}

/**
 * Implements the PDF Page 11 Final Search Reminder formula:
 * `qualification + job title + country + skill`
 */
export function buildStructuredBiotechSearchQuery(input: StructuredSearchQueryInput): {
  queryString: string;
  portalPath: string;
} {
  const qualification = (input.qualification || '').trim();
  const roleTitle = (input.roleTitle || '').trim();
  const country = (input.country || '').trim();
  const skill = (input.skill || '').trim();

  const queryString = [qualification, roleTitle, country, skill].filter(Boolean).join(' ');
  const rolePlusSkill = [qualification, roleTitle, skill].filter(Boolean).join(' ') || 'Biotechnology';
  const portalPath = buildCountryPortalSearchPath(country, rolePlusSkill);

  return { queryString, portalPath };
}
