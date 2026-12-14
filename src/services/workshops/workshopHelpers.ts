/**
 * Pure helper utilities for Phase 08 & Phase 12 Workshops Management System.
 * Keeps validation, normalization, expiry detection, filtering, and mapping decoupled from React components.
 */

import type { Opportunity, WorkMode } from '../../types/opportunity';

export type WorkshopAvailabilityOption = 'Open' | 'Filling Fast' | 'Waitlist' | 'Closed';
export type WorkshopApprovalStatus = 'approved' | 'pending' | 'rejected';

export interface UnifiedWorkshop {
  id: string;
  title: string;
  name?: string;
  description: string;
  instructor: string;
  organizer?: string;
  category?: string;
  date: string;
  time?: string;
  duration?: string;
  format?: 'Online' | 'Offline' | 'Hybrid';
  workMode?: string;
  venue: string;
  location?: string;
  registrationDeadline?: string;
  registrationUrl: string;
  registrationLink?: string;
  availability?: string;
  status?: 'upcoming' | 'ongoing' | 'completed' | string;
  fees?: string;
  capacity?: number | null;
  imageUrl?: string;
  featured?: boolean;
  skillsCovered?: string[];
  approvalStatus?: WorkshopApprovalStatus;
  isApproved?: boolean;
  isExpired?: boolean;
  eligibility?: string;
  certificateInfo?: string;
  officialSource?: string;
  verificationStatus?: string;
  verifiedBy?: string;
  lastCheckedDate?: string;
}

export type WorkshopVerificationLabel =
  | 'Verified'
  | 'Pending Verification'
  | 'Registration Open'
  | 'Registration Closed'
  | 'Completed'
  | 'Expired'
  | 'Link Unavailable';

/**
 * Canonical 10 Biotechnology Workshop & Training Subject Categories
 * aligned with the BIO-INEXA India Biotechnology Workshops & Training guide.
 */
export const PDF_WORKSHOP_SUBJECT_CATEGORIES = [
  'Molecular Biology and Genetic Engineering',
  'Microbiology and Infectious Disease Research',
  'Cell Culture, Stem Cells and Tissue Engineering',
  'Bioinformatics and Computational Biology',
  'Biochemistry, Proteomics and Analytical Techniques',
  'Industrial Biotechnology and Bioprocess Engineering',
  'Drug Discovery and Pharmaceutical Biotechnology',
  'Clinical Research and Medical Biotechnology',
  'Plant, Agricultural and Environmental Biotechnology',
  'Food and Nutrition Biotechnology',
] as const;

export type PdfWorkshopSubjectCategory = (typeof PDF_WORKSHOP_SUBJECT_CATEGORIES)[number];

export const WORKSHOP_CATEGORIES = [
  ...PDF_WORKSHOP_SUBJECT_CATEGORIES,
  'Scientific Writing & Research Methodology',
  'General Biotechnology',
] as const;

export type WorkshopCategory = (typeof WORKSHOP_CATEGORIES)[number];

export interface WorkshopTrainingTopic {
  skill: string;
  subjectCategory: PdfWorkshopSubjectCategory;
  searchHint: string;
}

export const WORKSHOP_TRAINING_TOPICS: readonly WorkshopTrainingTopic[] = [
  { skill: 'DNA and RNA extraction', subjectCategory: 'Molecular Biology and Genetic Engineering', searchHint: 'DNA' },
  { skill: 'PCR and qPCR', subjectCategory: 'Molecular Biology and Genetic Engineering', searchHint: 'PCR' },
  { skill: 'Molecular cloning', subjectCategory: 'Molecular Biology and Genetic Engineering', searchHint: 'cloning' },
  { skill: 'CRISPR gene editing', subjectCategory: 'Molecular Biology and Genetic Engineering', searchHint: 'CRISPR' },
  { skill: 'Microbial culture techniques', subjectCategory: 'Microbiology and Infectious Disease Research', searchHint: 'microbial' },
  { skill: 'Antibiotic susceptibility testing', subjectCategory: 'Microbiology and Infectious Disease Research', searchHint: 'antibiotic' },
  { skill: 'Mammalian cell culture', subjectCategory: 'Cell Culture, Stem Cells and Tissue Engineering', searchHint: 'cell' },
  { skill: 'Stem cell culture', subjectCategory: 'Cell Culture, Stem Cells and Tissue Engineering', searchHint: 'stem' },
  { skill: 'Organoid and 3D cell culture', subjectCategory: 'Cell Culture, Stem Cells and Tissue Engineering', searchHint: 'organoid' },
  { skill: 'Next-generation sequencing analysis', subjectCategory: 'Bioinformatics and Computational Biology', searchHint: 'sequencing' },
  { skill: 'RNA-seq analysis', subjectCategory: 'Bioinformatics and Computational Biology', searchHint: 'RNA-Seq' },
  { skill: 'Molecular docking', subjectCategory: 'Bioinformatics and Computational Biology', searchHint: 'docking' },
  { skill: 'Python and R for bioinformatics', subjectCategory: 'Bioinformatics and Computational Biology', searchHint: 'Python' },
  { skill: 'Protein purification', subjectCategory: 'Biochemistry, Proteomics and Analytical Techniques', searchHint: 'protein' },
  { skill: 'Western blotting', subjectCategory: 'Biochemistry, Proteomics and Analytical Techniques', searchHint: 'Western' },
  { skill: 'ELISA', subjectCategory: 'Biochemistry, Proteomics and Analytical Techniques', searchHint: 'ELISA' },
  { skill: 'HPLC', subjectCategory: 'Biochemistry, Proteomics and Analytical Techniques', searchHint: 'HPLC' },
  { skill: 'LC-MS', subjectCategory: 'Biochemistry, Proteomics and Analytical Techniques', searchHint: 'LC-MS' },
  { skill: 'Fermentation technology', subjectCategory: 'Industrial Biotechnology and Bioprocess Engineering', searchHint: 'fermentation' },
  { skill: 'Bioreactor operation', subjectCategory: 'Industrial Biotechnology and Bioprocess Engineering', searchHint: 'bioreactor' },
  { skill: 'GMP and GLP practices', subjectCategory: 'Drug Discovery and Pharmaceutical Biotechnology', searchHint: 'GMP' },
  { skill: 'Clinical research fundamentals', subjectCategory: 'Clinical Research and Medical Biotechnology', searchHint: 'clinical' },
  { skill: 'Pharmacovigilance', subjectCategory: 'Clinical Research and Medical Biotechnology', searchHint: 'pharmacovigilance' },
  { skill: 'Plant tissue culture', subjectCategory: 'Plant, Agricultural and Environmental Biotechnology', searchHint: 'plant' },
  { skill: 'Food microbiology', subjectCategory: 'Food and Nutrition Biotechnology', searchHint: 'food' },
];

export type TrainingProviderGroup =
  | 'National Research Institute'
  | 'IIT / IISc / IISER'
  | 'Specialized Biotech Training'
  | 'Online MOOC Platform';

export interface IndianTrainingProvider {
  id: string;
  name: string;
  shortName: string;
  group: TrainingProviderGroup;
  location: string;
  officialUrl: string;
  focusAreas: string[];
  verificationNote: string;
}

/**
 * Reference directory of recognized Indian and online biotechnology training organizers.
 * Presented transparently as official organizer portals — BIO-INEXA does not claim that
 * every institute currently has an open registration cohort for every listed topic.
 */
export const INDIAN_TRAINING_PROVIDERS: readonly IndianTrainingProvider[] = [
  {
    id: 'bric',
    name: 'Biotechnology Research and Innovation Council (BRIC-DBT)',
    shortName: 'BRIC',
    group: 'National Research Institute',
    location: 'Pan-India (14 DBT Institutes)',
    officialUrl: 'https://www.bric.nic.in/',
    focusAreas: ['Molecular Biology', 'Genomics', 'Translational Life Sciences'],
    verificationNote: 'Check official BRIC & constituent institute notices for active workshop calls.',
  },
  {
    id: 'icgeb',
    name: 'International Centre for Genetic Engineering and Biotechnology (ICGEB)',
    shortName: 'ICGEB New Delhi',
    group: 'National Research Institute',
    location: 'New Delhi',
    officialUrl: 'https://www.icgeb.org/activities/meeting-and-courses/',
    focusAreas: ['Genetic Engineering', 'Infectious Diseases', 'Plant & Industrial Biotech'],
    verificationNote: 'Check ICGEB Meetings & Courses portal for current fellowship and workshop deadlines.',
  },
  {
    id: 'ibab',
    name: 'Institute of Bioinformatics and Applied Biotechnology (IBAB)',
    shortName: 'IBAB',
    group: 'National Research Institute',
    location: 'Bengaluru, Karnataka',
    officialUrl: 'https://www.ibab.ac.in/',
    focusAreas: ['Bioinformatics', 'NGS Analytics', 'Computational Biology'],
    verificationNote: 'Verify current short-term workshop dates directly on IBAB official site.',
  },
  {
    id: 'csir',
    name: 'CSIR Life-Science Institutes (IGIB, CCMB, IMTECH, IICB, CDRI)',
    shortName: 'CSIR Institutes',
    group: 'National Research Institute',
    location: 'New Delhi / Hyderabad / Chandigarh / Kolkata / Lucknow',
    officialUrl: 'https://www.csir.res.in/',
    focusAreas: ['CRISPR & Genomics', 'Microbiology', 'Proteomics', 'Drug Discovery'],
    verificationNote: 'Individual CSIR labs announce Skill Initiative workshops on their institutional portals.',
  },
  {
    id: 'nibmg',
    name: 'National Institute of Biomedical Genomics (BRIC-NIBMG)',
    shortName: 'NIBMG',
    group: 'National Research Institute',
    location: 'Kalyani, West Bengal',
    officialUrl: 'https://www.nibmg.ac.in/',
    focusAreas: ['Biomedical Genomics', 'NGS Analysis', 'Clinical Genetics'],
    verificationNote: 'Consult NIBMG training announcements for open genomics workshops.',
  },
  {
    id: 'nccs',
    name: 'National Centre for Cell Science (BRIC-NCCS)',
    shortName: 'NCCS Pune',
    group: 'National Research Institute',
    location: 'Pune, Maharashtra',
    officialUrl: 'https://www.nccs.res.in/',
    focusAreas: ['Mammalian Cell Culture', 'Stem Cells', 'Microbial Repository'],
    verificationNote: 'Check NCCS repository & training pages for hands-on cell culture schedules.',
  },
  {
    id: 'nipgr',
    name: 'National Institute of Plant Genome Research (BRIC-NIPGR)',
    shortName: 'NIPGR',
    group: 'National Research Institute',
    location: 'New Delhi',
    officialUrl: 'https://www.nipgr.ac.in/',
    focusAreas: ['Plant Tissue Culture', 'Agri-Biotechnology', 'Plant Genomics'],
    verificationNote: 'Verify seasonal plant biotechnology workshops on NIPGR portal.',
  },
  {
    id: 'thsti',
    name: 'Translational Health Science and Technology Institute (BRIC-THSTI)',
    shortName: 'THSTI',
    group: 'National Research Institute',
    location: 'Faridabad, Haryana',
    officialUrl: 'https://thsti.res.in/',
    focusAreas: ['Clinical Research', 'Infectious Diseases', 'Translational Medicine'],
    verificationNote: 'Check THSTI events & training notices for active cohorts.',
  },
  {
    id: 'icar-iari',
    name: 'ICAR - Indian Agricultural Research Institute (IARI)',
    shortName: 'ICAR-IARI',
    group: 'National Research Institute',
    location: 'New Delhi',
    officialUrl: 'https://www.iari.res.in/',
    focusAreas: ['Agricultural Biotech', 'Plant Molecular Biology', 'Food & Soil Microbiology'],
    verificationNote: 'Consult IARI training circulars for current winter/summer schools.',
  },
  {
    id: 'iisc',
    name: 'Indian Institute of Science (IISc Bengaluru)',
    shortName: 'IISc Bengaluru',
    group: 'IIT / IISc / IISER',
    location: 'Bengaluru, Karnataka',
    officialUrl: 'https://iisc.ac.in/',
    focusAreas: ['Molecular Biophysics', 'Biochemistry', 'Computational Biology'],
    verificationNote: 'Check IISc Continuing Education (CCE) and biological sciences department notices.',
  },
  {
    id: 'iits',
    name: 'IIT Madras, IIT Delhi, IIT Bombay & IIT Guwahati (Biosciences & Bioengineering)',
    shortName: 'IITs (M / D / B / G)',
    group: 'IIT / IISc / IISER',
    location: 'Chennai / New Delhi / Mumbai / Guwahati',
    officialUrl: 'https://www.iitm.ac.in/',
    focusAreas: ['Bioprocess Engineering', 'Tissue Engineering', 'Analytical Techniques', 'Bioinformatics'],
    verificationNote: 'Verify active short-term courses via each IIT department or CEP portal.',
  },
  {
    id: 'iiser',
    name: 'Indian Institutes of Science Education and Research (IISER Network)',
    shortName: 'IISERs',
    group: 'IIT / IISc / IISER',
    location: 'Pune / Kolkata / Mohali / Bhopal / Thiruvananthapuram / Tirupati / Berhampur',
    officialUrl: 'https://www.iiserpune.ac.in/',
    focusAreas: ['Cell Biology', 'Structural Biology', 'Microbiology', 'Molecular Genetics'],
    verificationNote: 'Check individual IISER campus events pages for seasonal workshops.',
  },
  {
    id: 'biotecnika',
    name: 'BioTecNika',
    shortName: 'BioTecNika',
    group: 'Specialized Biotech Training',
    location: 'Bengaluru / Online',
    officialUrl: 'https://www.biotecnika.org/',
    focusAreas: ['Bioinformatics', 'CRISPR & Molecular Biology', 'Clinical Research'],
    verificationNote: 'Private training provider — review curriculum, fees, and cohort dates on official portal.',
  },
  {
    id: 'nanoschool',
    name: 'NanoSchool (NSTC)',
    shortName: 'NanoSchool',
    group: 'Specialized Biotech Training',
    location: 'Noida / Online',
    officialUrl: 'https://nanoschool.in/',
    focusAreas: ['Bioinformatics', 'Molecular Docking', 'Nanobiotechnology'],
    verificationNote: 'Private training provider — confirm fee terms and schedule directly on official portal.',
  },
  {
    id: 'nptel',
    name: 'NPTEL (IIT/IISc Biotechnology & Bioengineering Courses)',
    shortName: 'NPTEL',
    group: 'Online MOOC Platform',
    location: 'Online (Pan-India)',
    officialUrl: 'https://nptel.ac.in/',
    focusAreas: ['Bioprocess Engineering', 'Immunology', 'Genomics', 'Analytical Biochemistry'],
    verificationNote: 'Verify current semester enrollment windows and optional proctored exam dates on NPTEL.',
  },
  {
    id: 'swayam',
    name: 'SWAYAM (Ministry of Education, Govt. of India)',
    shortName: 'SWAYAM',
    group: 'Online MOOC Platform',
    location: 'Online (Pan-India)',
    officialUrl: 'https://swayam.gov.in/',
    focusAreas: ['Microbiology', 'Food Biotechnology', 'Biochemistry', 'Environmental Biotech'],
    verificationNote: 'Verify open enrollment periods and university credit-transfer terms on SWAYAM.',
  },
  {
    id: 'coursera',
    name: 'Coursera (Genomics, Bioinformatics & Clinical Research)',
    shortName: 'Coursera',
    group: 'Online MOOC Platform',
    location: 'Online (Global)',
    officialUrl: 'https://www.coursera.org/',
    focusAreas: ['Genomic Data Science', 'Clinical Trials', 'Python & R for Biology'],
    verificationNote: 'Third-party platform — check audit vs paid certificate terms directly on Coursera.',
  },
  {
    id: 'edx',
    name: 'edX (Molecular Biology, Biopharma & Computational Biology)',
    shortName: 'edX',
    group: 'Online MOOC Platform',
    location: 'Online (Global)',
    officialUrl: 'https://www.edx.org/',
    focusAreas: ['Molecular Biology', 'Quantitative Biology', 'Pharmaceutical Biotech'],
    verificationNote: 'Third-party platform — verify audit access and certificate fees directly on edX.',
  },
];

/**
 * Maps legacy or free-text workshop category names to one of the 10 canonical PDF
 * subject categories when an unambiguous domain correspondence exists.
 */
export function mapWorkshopCategoryToCanonicalSubject(rawCategory?: string): string {
  const clean = String(rawCategory || '').trim();
  if (!clean) return '';
  const lower = clean.toLowerCase();

  const exact = PDF_WORKSHOP_SUBJECT_CATEGORIES.find((cat) => cat.toLowerCase() === lower);
  if (exact) return exact;

  if (lower.includes('crispr') || lower.includes('genomics') || lower.includes('gene edit') || lower.includes('molecular biology')) {
    return 'Molecular Biology and Genetic Engineering';
  }
  if (lower.includes('microbiol') || lower.includes('infectious') || lower.includes('antimicrobial')) {
    return 'Microbiology and Infectious Disease Research';
  }
  if (lower.includes('cell') || lower.includes('stem') || lower.includes('tissue engineering') || lower.includes('flow cytometry') || lower.includes('immunology')) {
    return 'Cell Culture, Stem Cells and Tissue Engineering';
  }
  if (lower.includes('bioinformatics') || lower.includes('ngs') || lower.includes('computational') || lower.includes('rna-seq') || lower.includes('docking')) {
    return 'Bioinformatics and Computational Biology';
  }
  if (lower.includes('biochem') || lower.includes('proteomics') || lower.includes('analytical') || lower.includes('hplc') || lower.includes('lc-ms') || lower.includes('elisa')) {
    return 'Biochemistry, Proteomics and Analytical Techniques';
  }
  if (lower.includes('bioprocess') || lower.includes('fermentation') || lower.includes('industrial') || lower.includes('bioreactor')) {
    return 'Industrial Biotechnology and Bioprocess Engineering';
  }
  if (lower.includes('drug discovery') || lower.includes('pharma') || lower.includes('gmp') || lower.includes('quality control')) {
    return 'Drug Discovery and Pharmaceutical Biotechnology';
  }
  if (lower.includes('clinical') || lower.includes('medical') || lower.includes('pharmacovigilance')) {
    return 'Clinical Research and Medical Biotechnology';
  }
  if (lower.includes('plant') || lower.includes('agri') || lower.includes('environment')) {
    return 'Plant, Agricultural and Environmental Biotechnology';
  }
  if (lower.includes('food') || lower.includes('nutrition') || lower.includes('haccp') || lower.includes('fssai')) {
    return 'Food and Nutrition Biotechnology';
  }
  return clean;
}

export function getWorkshopVerificationState(
  workshop: {
    approvalStatus?: string;
    isApproved?: boolean;
    verificationStatus?: string;
    status?: string;
    availability?: string;
    registrationDeadline?: string;
    date?: string;
    startDate?: string;
    endDate?: string;
    isExpired?: boolean;
    registrationUrl?: string;
    registrationLink?: string;
  },
  now: Date = new Date()
): {
  verificationLabel: 'Verified' | 'Pending Verification';
  lifecycleLabel: 'Registration Open' | 'Registration Closed' | 'Completed' | 'Expired' | 'Link Unavailable';
  isActionable: boolean;
} {
  const approval = normalizeWorkshopApprovalStatus(workshop.approvalStatus, workshop.isApproved);
  const rawVerif = String(workshop.verificationStatus || '').trim().toLowerCase();
  const verificationLabel: 'Verified' | 'Pending Verification' =
    approval === 'approved' && rawVerif !== 'pending verification' && rawVerif !== 'unverified'
      ? 'Verified'
      : 'Pending Verification';

  const expired = isWorkshopExpired(workshop, now);
  const normStatus = normalizeWorkshopStatus(workshop.status);
  const avail = String(workshop.availability || '').trim().toLowerCase();
  const urlCheck = validateWorkshopRegistrationUrl(workshop.registrationUrl || workshop.registrationLink);

  if (normStatus === 'completed') {
    return { verificationLabel, lifecycleLabel: 'Completed', isActionable: false };
  }
  if (expired) {
    const deadlineDate = parseWorkshopDate(workshop.registrationDeadline);
    const eventDate = parseWorkshopDate(workshop.endDate || workshop.date || workshop.startDate);
    if (eventDate && eventDate.getTime() < now.getTime()) {
      return { verificationLabel, lifecycleLabel: 'Completed', isActionable: false };
    }
    if (deadlineDate && deadlineDate.getTime() < now.getTime()) {
      return { verificationLabel, lifecycleLabel: 'Expired', isActionable: false };
    }
    return { verificationLabel, lifecycleLabel: 'Registration Closed', isActionable: false };
  }
  if (avail.includes('closed') || avail === 'full') {
    return { verificationLabel, lifecycleLabel: 'Registration Closed', isActionable: false };
  }
  if (!urlCheck.valid) {
    return { verificationLabel, lifecycleLabel: 'Link Unavailable', isActionable: false };
  }
  return { verificationLabel, lifecycleLabel: 'Registration Open', isActionable: true };
}

export interface WorkshopUrlValidationResult {
  valid: boolean;
  normalizedUrl: string;
  domain?: string;
  reason?: string;
}

export interface WorkshopSubmissionInput {
  title: string;
  organizer: string;
  instructor?: string;
  category: string;
  description: string;
  format: string;
  venue: string;
  date: string;
  time?: string;
  duration?: string;
  registrationDeadline?: string;
  registrationUrl: string;
  fees?: string;
  capacity?: number | string | null;
  skillsCovered?: string[];
  imageUrl?: string;
}

const BLOCKED_WORKSHOP_HOSTS = new Set([
  'example.com',
  'www.example.com',
  'example.org',
  'example.net',
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  'test.com',
  'invalid'
]);

export const DEFAULT_WORKSHOP_IMAGE =
  'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=800&q=80';

/**
 * Basic HTTP(S) syntax check retained for backward compatibility.
 */
export function isValidWorkshopRegistrationUrl(url?: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed === '#') return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Strict Phase 12 Registration URL validator.
 * Rejects unsafe schemes, malformed URLs, and localhost/example placeholder domains.
 */
export function validateWorkshopRegistrationUrl(url?: string): WorkshopUrlValidationResult {
  const trimmed = String(url || '').trim();
  if (!trimmed || trimmed === '#') {
    return { valid: false, normalizedUrl: '', reason: 'Official registration URL is required.' };
  }
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return { valid: false, normalizedUrl: '', reason: 'Unsafe URL scheme is not permitted.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        valid: false,
        normalizedUrl: '',
        reason: 'Registration URL must start with https:// or http://.'
      };
    }
    const host = parsed.hostname.toLowerCase();
    if (!host || !host.includes('.') || BLOCKED_WORKSHOP_HOSTS.has(host)) {
      return {
        valid: false,
        normalizedUrl: '',
        reason: 'Please enter a valid official organizer or institutional domain.'
      };
    }
    return {
      valid: true,
      normalizedUrl: parsed.toString(),
      domain: host
    };
  } catch {
    return { valid: false, normalizedUrl: '', reason: 'Malformed registration URL.' };
  }
}

export function isValidWorkshopImageUrl(url?: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) return true;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  return isValidWorkshopRegistrationUrl(trimmed);
}

export function normalizeWorkshopFormat(formatOrMode?: string): 'Online' | 'Offline' | 'Hybrid' {
  const clean = (formatOrMode || '').trim().toLowerCase();
  if (clean === 'offline' || clean === 'in-person' || clean === 'on-site' || clean === 'onsite') {
    return 'Offline';
  }
  if (clean === 'hybrid') return 'Hybrid';
  return 'Online';
}

export function normalizeWorkshopStatus(status?: string): 'upcoming' | 'ongoing' | 'completed' {
  const clean = (status || '').trim().toLowerCase();
  if (clean === 'ongoing' || clean === 'active') return 'ongoing';
  if (clean === 'completed' || clean === 'closed' || clean === 'expired') return 'completed';
  return 'upcoming';
}

export function normalizeWorkshopApprovalStatus(status?: string, isApproved?: boolean): WorkshopApprovalStatus {
  const clean = (status || '').trim().toLowerCase();
  if (clean === 'rejected') return 'rejected';
  if (clean === 'pending' || clean === 'pending_review' || clean === 'pending review') return 'pending';
  if (clean === 'approved') return 'approved';
  return isApproved === false ? 'pending' : 'approved';
}

export function normalizeAvailabilityOption(availability?: string): WorkshopAvailabilityOption {
  const clean = (availability || '').trim().toLowerCase();
  if (clean.includes('closed') || clean === 'full') return 'Closed';
  if (clean.includes('waitlist')) return 'Waitlist';
  if (clean.includes('fast') || clean.includes('limited') || clean.includes('few')) return 'Filling Fast';
  return 'Open';
}

/**
 * Converts common human-readable or ISO dates into YYYY-MM-DD for <input type="date">
 */
export function toDateInputValue(rawDate?: string, fallback: string = ''): string {
  if (!rawDate || typeof rawDate !== 'string') return fallback;
  const trimmed = rawDate.trim();
  if (!trimmed) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

  // Handle "10 - 13 December 2026" -> "10 December 2026"
  const rangeMatch = trimmed.match(/^(\d{1,2})\s*[-–]\s*\d{1,2}\s+([A-Za-z]+\s+\d{4})$/);
  const candidate = rangeMatch ? `${rangeMatch[1]} ${rangeMatch[2]}` : trimmed;

  const parsed = new Date(candidate);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return fallback;
}

/**
 * Parses an ISO YYYY-MM-DD or readable workshop date into end-of-day UTC Date.
 */
export function parseWorkshopDate(rawDate?: string): Date | null {
  const raw = String(rawDate || '').trim();
  if (!raw) return null;
  const lower = raw.toLowerCase();
  if (lower.includes('rolling') || lower.includes('tba') || lower.includes('open') || lower.includes('not specified')) {
    return null;
  }

  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const d = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
    return Number.isNaN(d.getTime()) ? null : d;
  }

  // Handle ranges like "10 - 13 December 2026" -> check end date "13 December 2026"
  const rangeMatch = raw.match(/^\d{1,2}\s*[-–]\s*(\d{1,2})\s+([A-Za-z]+\s+\d{4})$/);
  const candidate = rangeMatch ? `${rangeMatch[1]} ${rangeMatch[2]}` : raw;
  const parsed = new Date(candidate);
  if (Number.isNaN(parsed.getTime())) return null;
  parsed.setUTCHours(23, 59, 59, 999);
  return parsed;
}

/**
 * Automatically identifies whether a workshop is expired based on status, availability,
 * registrationDeadline, or workshop date having passed.
 */
export function isWorkshopExpired(
  workshop: {
    status?: string;
    availability?: string;
    registrationDeadline?: string;
    date?: string;
    startDate?: string;
    endDate?: string;
    isExpired?: boolean;
  },
  now: Date = new Date()
): boolean {
  if (workshop.isExpired) return true;
  const status = normalizeWorkshopStatus(workshop.status);
  const avail = (workshop.availability || '').toLowerCase();
  if (status === 'completed' || avail === 'closed' || avail.startsWith('closed')) {
    return true;
  }

  const deadlineDate = parseWorkshopDate(workshop.registrationDeadline);
  if (deadlineDate && deadlineDate.getTime() < now.getTime()) {
    return true;
  }

  const eventDate = parseWorkshopDate(workshop.endDate || workshop.date || workshop.startDate);
  if (eventDate && eventDate.getTime() < now.getTime()) {
    return true;
  }

  return false;
}

export function isWorkshopRegistrationClosed(
  workshop: {
    status?: string;
    availability?: string;
    registrationDeadline?: string;
    date?: string;
    startDate?: string;
    endDate?: string;
    isExpired?: boolean;
  },
  now: Date = new Date()
): boolean {
  return isWorkshopExpired(workshop, now);
}

export function getDefaultWorkshopImageForTitle(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes('rna') || lower.includes('python') || lower.includes('bioinformatics')) {
    return 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80';
  }
  if (lower.includes('bioprocess') || lower.includes('fermentation')) {
    return 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=800&q=80';
  }
  if (lower.includes('flow cytometry') || lower.includes('cell')) {
    return 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=800&q=80';
  }
  if (lower.includes('haccp') || lower.includes('gmp') || lower.includes('food')) {
    return 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80';
  }
  if (lower.includes('manuscript') || lower.includes('writing') || lower.includes('journal')) {
    return 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80';
  }
  return DEFAULT_WORKSHOP_IMAGE;
}

export function extractWorkshopCategories(workshops: Array<{ category?: string }>): string[] {
  const seen = new Map<string, string>();
  for (const ws of workshops) {
    const raw = String(ws.category || '').trim();
    if (!raw) continue;
    const key = raw.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, raw);
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
}

export function extractWorkshopProviders(workshops: Array<{ organizer?: string; instructor?: string }>): string[] {
  const seen = new Map<string, string>();
  for (const ws of workshops) {
    const raw = String(ws.organizer || ws.instructor || '').trim();
    if (!raw) continue;
    const key = raw.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, raw);
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
}

export function extractWorkshopLocations(workshops: Array<{ venue?: string; location?: string; format?: string }>): string[] {
  const seen = new Map<string, string>();
  for (const ws of workshops) {
    const rawVenue = String(ws.venue || ws.location || '').trim();
    if (!rawVenue) continue;
    // Extract concise city/hub label when venue has comma-separated address segments
    let label = rawVenue;
    if (/zoom|virtual|online|cloud|digital/i.test(rawVenue)) {
      label = 'Online / Virtual';
    } else if (rawVenue.includes(',')) {
      const parts = rawVenue
        .split(',')
        .map((p) => p.replace(/\b\d{6}\b/g, '').trim())
        .filter(Boolean);
      const cityPart = parts[parts.length - 1] || rawVenue;
      label = cityPart.length >= 3 ? cityPart : rawVenue;
    }
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, label);
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
}

export function filterWorkshops(
  workshops: UnifiedWorkshop[],
  filters: {
    format?: string;
    status?: string;
    category?: string;
    provider?: string;
    location?: string;
    availability?: string;
    search?: string;
    onlyFeatured?: boolean;
    includeExpired?: boolean;
  },
  now: Date = new Date()
): UnifiedWorkshop[] {
  const includeExpired = filters.includeExpired !== false;

  return workshops.filter((w) => {
    const expired = isWorkshopExpired(w, now);
    if (!includeExpired && expired) {
      return false;
    }

    if (filters.onlyFeatured && !w.featured) {
      return false;
    }

    if (filters.category && filters.category !== 'all') {
      const target = filters.category.trim().toLowerCase();
      const rawCat = (w.category || '').trim().toLowerCase();
      const canonicalCat = mapWorkshopCategoryToCanonicalSubject(w.category).toLowerCase();
      if (rawCat !== target && canonicalCat !== target) {
        return false;
      }
    }

    if (filters.provider && filters.provider !== 'all') {
      const targetProvider = filters.provider.trim().toLowerCase();
      const host = `${w.organizer || ''} ${w.instructor || ''}`.toLowerCase();
      if (!host.includes(targetProvider)) {
        return false;
      }
    }

    if (filters.location && filters.location !== 'all') {
      const targetLoc = filters.location.trim().toLowerCase();
      const venueText = `${w.venue || ''} ${w.location || ''} ${w.format || ''}`.toLowerCase();
      if (targetLoc === 'online / virtual') {
        if (!/online|virtual|zoom|cloud|digital/i.test(venueText)) return false;
      } else if (!venueText.includes(targetLoc)) {
        return false;
      }
    }

    if (filters.format && filters.format !== 'all') {
      const fmt = normalizeWorkshopFormat(w.format || w.workMode);
      const targetFmt = normalizeWorkshopFormat(filters.format);
      if (fmt !== targetFmt) return false;
    }

    if (filters.status && filters.status !== 'all') {
      const curStatus = expired ? 'completed' : normalizeWorkshopStatus(w.status);
      if (curStatus !== filters.status.toLowerCase()) return false;
    }

    if (filters.availability && filters.availability !== 'all') {
      const curAvail = (expired ? 'closed' : w.availability || 'open').toLowerCase();
      if (!curAvail.includes(filters.availability.toLowerCase())) return false;
    }

    if (filters.search && filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      const titleMatch = (w.title || w.name || '').toLowerCase().includes(q);
      const descMatch = (w.description || '').toLowerCase().includes(q);
      const orgMatch = (w.organizer || '').toLowerCase().includes(q);
      const instMatch = (w.instructor || '').toLowerCase().includes(q);
      const catMatch =
        (w.category || '').toLowerCase().includes(q) ||
        mapWorkshopCategoryToCanonicalSubject(w.category).toLowerCase().includes(q);
      const venueMatch = (w.venue || w.location || '').toLowerCase().includes(q);
      const eligibilityMatch = (w.eligibility || '').toLowerCase().includes(q);
      const skillsMatch = (w.skillsCovered || []).some((s: string) => s.toLowerCase().includes(q));
      if (
        !titleMatch &&
        !descMatch &&
        !orgMatch &&
        !instMatch &&
        !catMatch &&
        !venueMatch &&
        !eligibilityMatch &&
        !skillsMatch
      ) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Maps an API workshop payload to UnifiedWorkshop preserving ONLY actually saved data.
 * Never fabricates organizer names, fees, schedules, or seat capacities when omitted.
 */
export function mapApiWorkshopToUnified(raw: any): UnifiedWorkshop {
  const title = String(raw.title || raw.name || '').trim();
  const format = normalizeWorkshopFormat(raw.format || raw.workMode);
  const rawStatus = normalizeWorkshopStatus(raw.status);
  const expired = isWorkshopExpired({
    status: rawStatus,
    availability: raw.availability,
    registrationDeadline: raw.registrationDeadline,
    date: raw.date || raw.startDate,
    endDate: raw.endDate,
    isExpired: raw.isExpired
  });

  const parsedCapacity =
    raw.capacity !== undefined && raw.capacity !== null && Number(raw.capacity) > 0
      ? Number(raw.capacity)
      : null;

  return {
    id: raw.id,
    title,
    name: raw.name || title,
    description: String(raw.description || '').trim(),
    organizer: String(raw.organizer || '').trim(),
    instructor: String(raw.instructor || '').trim(),
    category: String(raw.category || '').trim(),
    date: String(raw.date || raw.startDate || '').trim(),
    time: String(raw.time || '').trim(),
    duration: String(raw.duration || '').trim(),
    format,
    workMode: raw.workMode || format,
    venue: String(raw.venue || raw.location || '').trim(),
    location: String(raw.location || raw.venue || '').trim(),
    registrationDeadline: String(raw.registrationDeadline || '').trim(),
    registrationUrl: String(raw.registrationUrl || raw.registrationLink || '').trim(),
    registrationLink: String(raw.registrationLink || raw.registrationUrl || '').trim(),
    availability: expired ? 'Closed' : String(raw.availability || 'Open').trim(),
    status: expired ? 'completed' : rawStatus,
    fees: String(raw.fees || '').trim(),
    capacity: parsedCapacity,
    imageUrl: String(raw.imageUrl || '').trim(),
    featured: Boolean(raw.featured),
    skillsCovered: Array.isArray(raw.skillsCovered) ? raw.skillsCovered : [],
    approvalStatus: normalizeWorkshopApprovalStatus(raw.approvalStatus, raw.isApproved),
    isApproved: raw.isApproved !== false && normalizeWorkshopApprovalStatus(raw.approvalStatus, raw.isApproved) === 'approved',
    isExpired: expired,
    eligibility: String(raw.eligibility || '').trim(),
    certificateInfo: String(raw.certificateInfo || '').trim(),
    officialSource: String(raw.officialSource || '').trim(),
    verificationStatus: String(raw.verificationStatus || '').trim(),
    verifiedBy: String(raw.verifiedBy || '').trim(),
    lastCheckedDate: String(raw.lastCheckedDate || '').trim()
  };
}

export function mapUnifiedWorkshopToOpportunity(w: UnifiedWorkshop): Opportunity {
  const fmt = normalizeWorkshopFormat(w.format || w.workMode);
  const workMode: WorkMode = fmt === 'Offline' ? 'On-site' : fmt === 'Hybrid' ? 'Hybrid' : 'Remote';
  const closed = isWorkshopRegistrationClosed(w);
  const displayOrg = w.organizer || w.instructor || '';

  return {
    id: w.id,
    title: w.title || w.name || '',
    organization: displayOrg,
    description: w.description || '',
    type: 'workshop',
    subCategory: w.category || 'Biotechnology workshops',
    branches: ['biotechnology', 'life_sciences', 'microbiology', 'bioinformatics'],
    skills: w.skillsCovered || [],
    experience: 'Not Specified',
    salaryOrStipend: w.fees || '',
    fees: w.fees || '',
    salaryTier: 'not_disclosed',
    location: w.venue || w.location || '',
    workMode,
    deadline: w.registrationDeadline || w.date || 'Not Specified',
    postedDate: w.date || '',
    sourceName: displayOrg || 'Official Workshop Portal',
    applicationUrl: w.registrationUrl || w.registrationLink || '',
    registrationUrl: w.registrationUrl || w.registrationLink || '',
    status: closed ? 'Closed' : 'Active',
    isApproved: w.isApproved !== false,
    featured: Boolean(w.featured),
    workshopDetails: {
      dates: w.date,
      duration: w.duration || '',
      mode: fmt,
      fees: w.fees || '',
      // Never invent certification claims unless explicitly verified
      certificateAvailable: false,
      registrationUrl: w.registrationUrl || w.registrationLink || '',
      speakerOrTrainer: w.instructor || undefined
    }
  };
}

/**
 * Validates and sanitizes a public workshop submission payload.
 * Governance invariant: ALWAYS forces approvalStatus='pending', isApproved=false, featured=false.
 */
export function validateWorkshopSubmissionPayload(
  input: Partial<WorkshopSubmissionInput>,
  now: Date = new Date()
): {
  valid: boolean;
  errors: string[];
  sanitized?: {
    title: string;
    name: string;
    organizer: string;
    instructor: string;
    category: string;
    description: string;
    format: 'Online' | 'Offline' | 'Hybrid';
    venue: string;
    date: string;
    time: string;
    duration: string;
    registrationDeadline: string;
    registrationUrl: string;
    registrationLink: string;
    fees: string;
    capacity: number | null;
    skillsCovered: string[];
    imageUrl: string;
    availability: 'Open';
    status: 'upcoming';
    approvalStatus: 'pending';
    isApproved: false;
    featured: false;
  };
} {
  const errors: string[] = [];
  const name = String(input.title || '').trim();
  const organizer = String(input.organizer || '').trim();
  const instructor = String(input.instructor || '').trim();
  const description = String(input.description || '').trim();
  const venue = String(input.venue || '').trim();
  const date = String(input.date || '').trim();
  const time = String(input.time || '').trim();
  const duration = String(input.duration || '').trim();
  const registrationDeadline = String(input.registrationDeadline || '').trim();
  const fees = String(input.fees || '').trim();
  const imageUrl = String(input.imageUrl || '').trim();

  if (name.length < 4) errors.push('Workshop title must be at least 4 characters.');
  if (organizer.length < 2) errors.push('Organizer / hosting institution name is required.');
  if (description.length < 15) errors.push('Workshop description must be at least 15 characters.');
  if (venue.length < 2) errors.push('Venue or online meeting platform is required.');
  if (!date) errors.push('Workshop date is required.');

  const parsedDate = date ? parseWorkshopDate(date) : null;
  if (date && !parsedDate) {
    errors.push('Please enter a valid workshop date.');
  } else if (parsedDate && parsedDate.getTime() < now.getTime()) {
    errors.push('Workshop date cannot be in the past.');
  }

  if (registrationDeadline) {
    const parsedDeadline = parseWorkshopDate(registrationDeadline);
    if (!parsedDeadline) {
      errors.push('Please enter a valid registration deadline date.');
    } else if (parsedDeadline.getTime() < now.getTime()) {
      errors.push('Registration deadline cannot be in the past.');
    }
  }

  const urlCheck = validateWorkshopRegistrationUrl(input.registrationUrl);
  if (!urlCheck.valid) {
    errors.push(urlCheck.reason || 'Valid official registration URL is required.');
  }

  if (imageUrl && !isValidWorkshopImageUrl(imageUrl)) {
    errors.push('Banner image URL must be a valid https:// or uploaded image path.');
  }

  let capacity: number | null = null;
  if (input.capacity !== undefined && input.capacity !== null && String(input.capacity).trim() !== '') {
    const parsedCap = Number(input.capacity);
    if (!Number.isFinite(parsedCap) || parsedCap < 1 || parsedCap > 100000) {
      errors.push('Capacity must be a positive number when specified.');
    } else {
      capacity = Math.floor(parsedCap);
    }
  }

  const rawCategory = String(input.category || '').trim();
  const category = (WORKSHOP_CATEGORIES as readonly string[]).includes(rawCategory)
    ? rawCategory
    : rawCategory || 'General Biotechnology';

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const skillsCovered = Array.isArray(input.skillsCovered)
    ? input.skillsCovered.map((s) => String(s).trim()).filter(Boolean).slice(0, 12)
    : [];

  return {
    valid: true,
    errors: [],
    sanitized: {
      title: name,
      name,
      organizer,
      instructor,
      category,
      description,
      format: normalizeWorkshopFormat(input.format),
      venue,
      date,
      time,
      duration,
      registrationDeadline,
      registrationUrl: urlCheck.normalizedUrl,
      registrationLink: urlCheck.normalizedUrl,
      fees,
      capacity,
      skillsCovered,
      imageUrl,
      availability: 'Open',
      status: 'upcoming',
      approvalStatus: 'pending',
      isApproved: false,
      featured: false
    }
  };
}
