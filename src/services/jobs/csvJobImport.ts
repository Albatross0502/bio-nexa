import type { Job } from '../../types';

export const CSV_IMPORT_REFERENCE_DATE = '2026-12-19';

export interface CsvJobRow {
  title: string;
  employer: string;
  location: string;
  employment_type: string;
  sector: string;
  qualification: string;
  experience_level: string;
  salary: string;
  publication_date: string;
  expiry_date: string;
  application_url: string;
  source: string;
  skills: string;
  description: string;
}

/**
 * RFC-4180 CSV parser supporting quoted fields, embedded commas, and escaped double quotes.
 */
export function parseCsvRecords(csvText: string): Record<string, string>[] {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell.length > 0)) rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  const records: Record<string, string>[] = [];

  for (let r = 1; r < rows.length; r++) {
    const values = rows[r];
    const record: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      record[headers[c]] = (values[c] ?? '').trim();
    }
    records.push(record);
  }

  return records;
}

export function slugifyJobTitle(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isIsoDateOpen(expiryDate: string, referenceDate: string = CSV_IMPORT_REFERENCE_DATE): boolean {
  const normalized = (expiryDate || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) return false;
  return normalized >= referenceDate;
}

export function isSafeHttpUrl(rawUrl?: string): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildImportedJobRecord(
  raw: CsvJobRow,
  index: number,
  referenceDate: string = CSV_IMPORT_REFERENCE_DATE
): Job {
  const padded = String(index + 1).padStart(2, '0');
  const id = `job-csv-${padded}`;
  const isOpen = isIsoDateOpen(raw.expiry_date, referenceDate);
  const skills = raw.skills
    ? raw.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const titleSlug = slugifyJobTitle(raw.title).slice(0, 48) || 'vacancy';
  const cleanUrl = raw.application_url.trim();

  return {
    id,
    slug: `${titleSlug}-${padded}`,
    title: raw.title,
    company: raw.employer,
    employer: raw.employer,
    location: raw.location || 'India',
    type: raw.employment_type || 'Project-based',
    sector: raw.sector || 'Autonomous Research',
    experienceLevel: raw.experience_level || 'Fresher (0-1 yr)',
    qualification: raw.qualification || 'Life Sciences Graduate',
    salary: raw.salary || 'Not disclosed',
    postedDate: raw.publication_date,
    deadline: raw.expiry_date,
    description: raw.description,
    responsibilities: [
      `Review the full recruitment notice published by ${raw.employer} for scope of work and selection procedure.`,
      skills.length > 0
        ? `Apply core competencies listed in the notice: ${skills.join(', ')}.`
        : 'Execute laboratory, research, or project support activities described in the official advertisement.',
      'Maintain accurate experimental, field, or project documentation as required by the host institution.',
    ],
    requirements: [
      raw.qualification,
      raw.experience_level ? `Experience tier: ${raw.experience_level}.` : 'Check official advertisement for exact experience criteria.',
      `Confirm full eligibility, age limits, and submission steps on ${raw.source}.`,
    ],
    skills,
    source: {
      name: raw.source || 'Official Institutional Notice',
      url: cleanUrl,
      isExternal: true,
    },
    applicationUrl: cleanUrl,
    originalJobUrl: cleanUrl,
    publicationDate: raw.publication_date,
    expiryDate: raw.expiry_date,
    lastVerificationDate: referenceDate,
    verificationStatus: isOpen ? 'Verified' : 'Expired',
    verificationNotes: isOpen
      ? `Open by listed deadline as of ${referenceDate} from imported official recruitment notice. Confirm current availability on the employer portal before applying.`
      : `Closed / archive record as of ${referenceDate}. Application deadline (${raw.expiry_date}) has passed; official archive URL retained for notice review.`,
    isVerified: isOpen,
    isApproved: true,
    isActive: isOpen,
    isExpired: !isOpen,
    featured: isOpen,
  };
}

export function isOfficialArchiveLinkViewable(job: {
  applicationUrl?: string;
  originalJobUrl?: string;
  sourceUrl?: string;
}): boolean {
  return (
    isSafeHttpUrl(job.applicationUrl) ||
    isSafeHttpUrl(job.originalJobUrl) ||
    isSafeHttpUrl(job.sourceUrl)
  );
}
