/**
 * BIO-INEXA Biotechnology Job Categories & Organization Classification (Phase 2)
 *
 * Defines the 16 canonical biotechnology job role categories, organization-type
 * classification (Government / Private / Academic), and Active vs Archived
 * lifecycle filtering so expired vacancies are never presented as active.
 */

import type { UnifiedJob } from './jobService';

export interface BiotechJobCategoryDefinition {
  id: string;
  label: string;
  keywords: readonly string[];
}

export const BIOTECH_JOB_CATEGORIES: readonly BiotechJobCategoryDefinition[] = [
  {
    id: 'research-assistant',
    label: 'Research Assistant',
    keywords: ['research assistant', 'ra-i', 'ra ', 'lab assistant'],
  },
  {
    id: 'junior-research-fellow',
    label: 'Junior Research Fellow',
    keywords: ['junior research fellow', 'jrf', 'csir-jrf', 'dbt-jrf', 'icmr-jrf'],
  },
  {
    id: 'senior-research-fellow',
    label: 'Senior Research Fellow',
    keywords: ['senior research fellow', 'srf'],
  },
  {
    id: 'project-associate',
    label: 'Project Associate',
    keywords: ['project associate', 'project scientist', 'project research scientist'],
  },
  {
    id: 'project-assistant',
    label: 'Project Assistant',
    keywords: ['project assistant', 'project fellow', 'project trainee'],
  },
  {
    id: 'microbiologist',
    label: 'Microbiologist',
    keywords: ['microbiologist', 'microbiology', 'sterility', 'endotoxin', 'environmental monitoring', 'bioburden'],
  },
  {
    id: 'bioinformatics-analyst',
    label: 'Bioinformatics Analyst',
    keywords: ['bioinformatics', 'computational biology', 'genomics', 'transcriptomics', 'ngs', 'biostatistics', 'pipeline'],
  },
  {
    id: 'molecular-biology-researcher',
    label: 'Molecular Biology Researcher',
    keywords: ['molecular biology', 'pcr', 'qpcr', 'cloning', 'nucleic acid', 'rna', 'dna'],
  },
  {
    id: 'quality-control-analyst',
    label: 'Quality Control Analyst',
    keywords: ['quality control', 'qc ', 'qc associate', 'qc analyst', 'hplc', 'analytical', 'release testing', 'elisa'],
  },
  {
    id: 'quality-assurance-executive',
    label: 'Quality Assurance Executive',
    keywords: ['quality assurance', 'qa ', 'qa executive', 'cgmp', 'gmp', 'capa', 'regulatory compliance', 'validation'],
  },
  {
    id: 'clinical-research-associate',
    label: 'Clinical Research Associate',
    keywords: ['clinical research', 'clinical trial', 'cra', 'crc', 'pharmacovigilance', 'gcp', 'medical writing'],
  },
  {
    id: 'laboratory-technician',
    label: 'Laboratory Technician',
    keywords: ['laboratory technician', 'lab technician', 'lab tech', 'diagnostic technician', 'wet lab'],
  },
  {
    id: 'research-scientist',
    label: 'Research Scientist',
    keywords: ['research scientist', 'principal scientist', 'scientist', 'discovery biology', 'r&d scientist'],
  },
  {
    id: 'bioprocess-engineer',
    label: 'Bioprocess Engineer',
    keywords: ['bioprocess', 'fermentation', 'upstream', 'downstream', 'bioreactor', 'cell culture', 'purification'],
  },
  {
    id: 'genetic-engineering-researcher',
    label: 'Genetic Engineering Researcher',
    keywords: ['genetic engineering', 'crispr', 'gene editing', 'cas9', 'cas12', 'cas13', 'recombinant', 'transgenic'],
  },
  {
    id: 'biopharmaceutical-production-executive',
    label: 'Biopharmaceutical Production Executive',
    keywords: ['biopharmaceutical', 'pharmaceutical production', 'production executive', 'manufacturing', 'vaccine production', 'fill finish', 'formulation'],
  },
] as const;

export type JobOrganizationType = 'Government / Public' | 'Private Industry' | 'Academic / University';
export type JobLifecycleTab = 'active' | 'archived' | 'all';

export function classifyJobOrganizationType(job: Pick<UnifiedJob, 'sector' | 'company' | 'employer'>): JobOrganizationType {
  const combined = `${job.sector || ''} ${job.company || ''} ${job.employer || ''}`.toLowerCase();

  if (
    /\b(government|autonomous|csir|dbt|icmr|icar|drdo|barc|dst|bric|public research|ministry|national institute|aiims|niab|igib|ccmb|ncbs|iicb|thsti|rcb|ils|inStem)\b/i.test(
      combined
    )
  ) {
    return 'Government / Public';
  }

  if (
    /\b(university|college|iit\b|iisc\b|iiser\b|jnu\b|bhu\b|academia|academic|school of|faculty of|institute of technology)\b/i.test(
      combined
    )
  ) {
    return 'Academic / University';
  }

  return 'Private Industry';
}

export function matchesBiotechJobCategory(
  job: Pick<UnifiedJob, 'title' | 'description' | 'skills' | 'sector'>,
  categoryLabel: string
): boolean {
  if (!categoryLabel || categoryLabel === 'all') return true;
  const def = BIOTECH_JOB_CATEGORIES.find(
    (c) => c.label.toLowerCase() === categoryLabel.toLowerCase() || c.id === categoryLabel.toLowerCase()
  );
  if (!def) return true;

  const haystack = `${job.title || ''} ${job.description || ''} ${(job.skills || []).join(' ')} ${job.sector || ''}`.toLowerCase();
  return def.keywords.some((kw) => haystack.includes(kw.toLowerCase()));
}

export function matchesJobLifecycleTab(
  job: Pick<UnifiedJob, 'isExpired' | 'isClosed' | 'verificationStatus'>,
  lifecycle: JobLifecycleTab
): boolean {
  const isArchived = Boolean(
    job.isExpired || job.isClosed || job.verificationStatus === 'Expired' || job.verificationStatus === 'Rejected'
  );
  const isLinkUnavailable = job.verificationStatus === 'Link Unavailable';
  if (lifecycle === 'active') return !isArchived && !isLinkUnavailable;
  if (lifecycle === 'archived') return isArchived;
  return true;
}
