/**
 * BIO-INEXA Phase 8 — Career Guide, Employability Skills, Application Strategy & Official Portals
 *
 * Strictly grounded in the primary BIO-INEXA 15-page reference PDF:
 * `bio-inexa-combined00000000000000000_4385dad5.pdf` (Pages 9–11, Prepared December 2026).
 *
 * Zero fabricated claims: No invented vacancies, salaries, or match percentages.
 */

import type { Job } from '../types';
import type { RoleRecord } from '../types/careerDirectory';

export interface EmployabilitySkillDirection {
  id: string;
  careerDirection: string;
  skillsList: readonly string[];
  recommendedRoute: string;
  routeLabel: string;
}

export interface DocumentPrepItem {
  id: string;
  document: string;
  whatToInclude: string;
}

export interface IndiaApplicationStrategyTrack {
  id: 'btech' | 'msc-mtech' | 'phd';
  qualificationLabel: string;
  strategySummary: string;
  searchPhrases: readonly string[];
}

export interface ApplicationPortalItem {
  id: string;
  portal: string;
  bestUse: string;
  url: string | null;
  urlLabel: string;
}

export interface TechnicalReviewConcept {
  id: string;
  domain: string;
  question: string;
  technicalSummary: string;
}

export const EMPLOYABILITY_SKILLS_DIRECTIONS: readonly EmployabilitySkillDirection[] = [
  {
    id: 'wet-lab-molecular',
    careerDirection: 'Wet-lab / molecular biology',
    skillsList: [
      'PCR / qPCR',
      'Cloning',
      'Gel electrophoresis',
      'DNA / RNA extraction',
      'Cell culture',
      'ELISA',
      'Western blot',
      'Microscopy',
      'Aseptic technique',
      'Experimental design & lab records',
    ],
    recommendedRoute: '/courses?category=Molecular%20Biology',
    routeLabel: 'Explore Molecular Biology Courses',
  },
  {
    id: 'microbiology-industrial',
    careerDirection: 'Microbiology / industrial biotech',
    skillsList: [
      'Microbial culture',
      'Fermentation',
      'Bioreactors',
      'Sterilisation',
      'Downstream processing',
      'Contamination control',
      'Microbial identification',
      'GMP practices',
    ],
    recommendedRoute: '/courses?category=Bioprocess%20%26%20Industrial%20Biotech',
    routeLabel: 'Explore Bioprocess & Fermentation',
  },
  {
    id: 'bioinformatics-computational',
    careerDirection: 'Bioinformatics / computational biology',
    skillsList: [
      'Python',
      'R',
      'Linux',
      'Git',
      'Statistics',
      'SQL',
      'Biopython',
      'Sequence alignment',
      'NGS / RNA-seq workflows',
      'Genomics',
      'Reproducible analysis & data visualisation',
    ],
    recommendedRoute: '/courses?category=Bioinformatics',
    routeLabel: 'Explore Bioinformatics Courses',
  },
  {
    id: 'quality-manufacturing',
    careerDirection: 'Quality / manufacturing',
    skillsList: [
      'GMP / GLP / GDP',
      'SOPs',
      'Deviation / CAPA',
      'Validation',
      'HPLC',
      'Chromatography',
      'LIMS',
      'Data integrity',
      'Audit readiness',
    ],
    recommendedRoute: '/jobs?tab=directory',
    routeLabel: 'View Quality & Validation Roles',
  },
  {
    id: 'clinical-regulatory',
    careerDirection: 'Clinical / regulatory',
    skillsList: [
      'ICH-GCP',
      'Clinical-trial documentation',
      'Safety reporting',
      'Medical writing',
      'Regulatory pathways',
      'Clinical data tools',
    ],
    recommendedRoute: '/courses?category=Clinical%20Research',
    routeLabel: 'Explore Clinical & Regulatory',
  },
  {
    id: 'all-roles',
    careerDirection: 'All roles',
    skillsList: [
      'Scientific writing',
      'Clear communication',
      'Teamwork',
      'Presentation',
      'Problem-solving',
      'Evidence-based decision-making',
    ],
    recommendedRoute: '/career-guide?tab=strategy',
    routeLabel: 'View Application Strategy',
  },
] as const;

export const DOCUMENTS_TO_PREPARE: readonly DocumentPrepItem[] = [
  {
    id: 'doc-cv',
    document: 'CV / resume',
    whatToInclude:
      'One or two pages for most industry entry roles; methods, instruments, project outcomes, publications, presentations and quantified contributions.',
  },
  {
    id: 'doc-academic',
    document: 'Academic records',
    whatToInclude:
      'Degree certificate or provisional certificate, transcripts, grading scale and relevant course details.',
  },
  {
    id: 'doc-portfolio',
    document: 'Research portfolio',
    whatToInclude:
      'Short project summaries, posters/publications, GitHub or reproducible code portfolio for computational roles; do not disclose confidential data.',
  },
  {
    id: 'doc-references',
    document: 'References',
    whatToInclude: 'Academic or professional referees who have agreed to be contacted.',
  },
  {
    id: 'doc-role-proof',
    document: 'Role-specific proof',
    whatToInclude:
      'GMP/GCP training, instrument experience, coding projects, certifications, language skills or work samples when relevant.',
  },
  {
    id: 'doc-international',
    document: 'International applications',
    whatToInclude:
      'Passport, translated documents if required, proof of work rights/visa eligibility and employer-specific forms.',
  },
] as const;

export const INDIA_APPLICATION_STRATEGIES: readonly IndiaApplicationStrategyTrack[] = [
  {
    id: 'btech',
    qualificationLabel: 'B.Tech / B.Sc. Applicants',
    strategySummary:
      'Prioritise graduate trainee, research assistant, project assistant, QC/QA, production, microbiology, diagnostics, technical support and carefully selected bioinformatics analyst roles. For overseas employment, employers may prefer local work authorisation or prior experience; a postgraduate degree can improve access to R&D positions.',
    searchPhrases: [
      'Graduate Trainee Biotechnology',
      'QC Analyst Fresher',
      'Production Associate Biologics',
      'Research Assistant Molecular Biology',
      'Microbiology Analyst',
      'Lab Technician',
      'Bioinformatics Trainee',
      'Clinical Trial Assistant',
    ],
  },
  {
    id: 'msc-mtech',
    qualificationLabel: 'M.Sc. / M.Tech Applicants',
    strategySummary:
      'Target research associate, process development, bioinformatics, analytical development, clinical research, regulatory affairs and specialist laboratory roles. Match each application to the exact methods and instruments in the job description.',
    searchPhrases: [
      'Research Associate Biotechnology',
      'Scientist I',
      'Bioinformatics Analyst',
      'NGS Analyst',
      'Process Development Associate',
      'Cell Culture Specialist',
      'Analytical Development Scientist',
      'Regulatory Affairs Associate',
    ],
  },
  {
    id: 'phd',
    qualificationLabel: 'Ph.D. & Postdoctoral Applicants',
    strategySummary:
      'Search by scientific specialism, platform and disease area rather than only the word "biotechnology". Include postdoctoral, scientist, computational scientist, translational research and industry discovery roles.',
    searchPhrases: [
      'Postdoctoral Fellow',
      'Research Scientist',
      'Computational Biologist',
      'Principal Scientist',
      'Translational Scientist',
      'Staff Scientist',
      'Group Leader',
    ],
  },
] as const;

export const APPLICATION_PORTALS_DIRECTORY: readonly ApplicationPortalItem[] = [
  {
    id: 'linkedin-jobs',
    portal: 'LinkedIn Jobs',
    bestUse: 'Industry roles across countries',
    url: 'https://www.linkedin.com/jobs/',
    urlLabel: 'linkedin.com/jobs',
  },
  {
    id: 'naukri',
    portal: 'Naukri',
    bestUse: 'India industry and fresher roles',
    url: 'https://www.naukri.com/',
    urlLabel: 'naukri.com',
  },
  {
    id: 'ncs',
    portal: 'National Career Service',
    bestUse: 'India jobs and career services',
    url: 'https://www.ncs.gov.in/',
    urlLabel: 'ncs.gov.in',
  },
  {
    id: 'biotecnika',
    portal: 'BioTecNika',
    bestUse: 'Indian and international life-science roles',
    url: 'https://www.biotecnika.com/',
    urlLabel: 'biotecnika.com',
  },
  {
    id: 'nature-careers',
    portal: 'Nature Careers',
    bestUse: 'Research and academic jobs',
    url: 'https://www.nature.com/naturecareers',
    urlLabel: 'nature.com/naturecareers',
  },
  {
    id: 'euraxess',
    portal: 'EURAXESS',
    bestUse: 'European research vacancies',
    url: 'https://euraxess.ec.europa.eu/jobs',
    urlLabel: 'euraxess.ec.europa.eu/jobs',
  },
  {
    id: 'science-careers',
    portal: 'Science Careers',
    bestUse: 'Global research and science jobs',
    url: 'https://www.science.org/careers',
    urlLabel: 'science.org/careers',
  },
  {
    id: 'academic-positions',
    portal: 'Academic Positions',
    bestUse: 'University and research roles',
    url: 'https://academicpositions.com/',
    urlLabel: 'academicpositions.com',
  },
  {
    id: 'company-career-pages',
    portal: 'Company career pages',
    bestUse: 'Direct employer vacancies (official employer careers page is the final reference)',
    url: null,
    urlLabel: 'Search the official company name + careers',
  },
] as const;

export const TECHNICAL_REVIEW_CONCEPTS: readonly TechnicalReviewConcept[] = [
  {
    id: 'chrom-ciex-aiex',
    domain: 'Bioprocess & Downstream Purification',
    question:
      'What are the critical differences between Cation Exchange (CIEX) and Anion Exchange (AIEX) chromatography in monoclonal antibody (mAb) purification?',
    technicalSummary:
      'Monoclonal antibodies typically have basic isoelectric points (pI 8.0–9.5). In CIEX bind-and-elute mode, negatively charged resin ligands bind positively charged mAbs below their pI (commonly pH 5.5–6.5). In AIEX flow-through mode at neutral pH, positively charged ligands capture acidic host-cell DNA, endotoxins, and viral particles while the mAb passes through.',
  },
  {
    id: 'crispr-pam',
    domain: 'Molecular Biology & Gene Editing',
    question: 'Why does SpCas9 fail to cleave target DNA if the Protospacer Adjacent Motif (PAM) is mutated?',
    technicalSummary:
      'Target recognition begins when the Cas9 PAM-interacting (PI) domain interrogates 5\'-NGG-3\' via specific hydrogen-bonding contacts. Only after PAM binding does Cas9 initiate local DNA duplex melting and R-loop formation with the sgRNA; without an intact PAM, HNH and RuvC nuclease domains remain catalytically inactive.',
  },
  {
    id: 'sds-page-smearing',
    domain: 'Analytical Biochemistry & QC',
    question: 'What typically causes band smearing during SDS-PAGE analysis of cell lysates?',
    technicalSummary:
      'Common causes include high viscosity from unfragmented genomic DNA (mitigated with Benzonase or sonication), lane overloading beyond stacking gel capacity, proteolytic degradation from omitted protease inhibitors, or high sample salt distorting ionic strength during stacking.',
  },
  {
    id: 'gmp-capa-data-integrity',
    domain: 'Quality Assurance & GMP Compliance',
    question: 'How do ALCOA+ data integrity principles apply to Deviation and CAPA investigations in QC/QA?',
    technicalSummary:
      'Raw analytical chromatograms, equipment logs, and electronic audit trails must remain Attributable, Legible, Contemporaneous, Original, and Accurate (+ Complete, Consistent, Enduring, Available). Deviations require root-cause analysis before closing Corrective and Preventive Actions (CAPA) rather than re-testing until passing.',
  },
] as const;

export function filterEmployabilitySkills(
  directions: readonly EmployabilitySkillDirection[],
  options: { directionId?: string; query?: string }
): EmployabilitySkillDirection[] {
  const dir = options.directionId || 'all';
  const q = (options.query || '').trim().toLowerCase();

  return directions.filter((item) => {
    if (dir !== 'all' && item.id !== dir) return false;
    if (!q) return true;
    const haystack = [item.careerDirection, ...item.skillsList].join(' ').toLowerCase();
    return haystack.includes(q);
  });
}

export function computeChecklistProgress(completedIds: readonly string[], totalItems: number): {
  completed: number;
  total: number;
  percentage: number;
} {
  if (totalItems <= 0) return { completed: 0, total: 0, percentage: 0 };
  const uniqueCount = Math.min(new Set(completedIds).size, totalItems);
  return {
    completed: uniqueCount,
    total: totalItems,
    percentage: Math.round((uniqueCount / totalItems) * 100),
  };
}

export interface RealJobMatchResult {
  job: Job;
  matchedCriteria: string[];
  matchStrength: number;
}

export interface RealRoleDirectoryMatchResult {
  role: RoleRecord;
  matchedCriteria: string[];
  matchStrength: number;
}

const DEGREE_KEYWORD_MAP: Record<string, string[]> = {
  btech: ['b.tech', 'btech', 'b.sc', 'bsc', 'bachelor', 'graduate', 'trainee', 'fresher'],
  msc: ['m.sc', 'msc', 'm.tech', 'mtech', 'master', 'postgraduate'],
  phd: ['ph.d', 'phd', 'doctoral', 'postdoc', 'postdoctoral', 'scientist'],
};

/**
 * Transparently matches live jobs against a candidate's selected degree tier and
 * technical skill keyword — returning exact matched reasons instead of a hardcoded score.
 */
export function matchCandidateToJobs(
  jobs: readonly Job[],
  options: { degreeTier: 'btech' | 'msc' | 'phd'; skillKeyword: string }
): RealJobMatchResult[] {
  const degreeKeys = DEGREE_KEYWORD_MAP[options.degreeTier] || [];
  const skillNorm = (options.skillKeyword || '').trim().toLowerCase();

  const results: RealJobMatchResult[] = [];
  for (const job of jobs) {
    const matchedCriteria: string[] = [];
    const qualText = `${job.qualification || ''} ${job.title || ''} ${job.experienceLevel || ''}`.toLowerCase();
    const skillText = `${(job.skills || []).join(' ')} ${job.description || ''} ${job.title || ''}`.toLowerCase();

    const degreeHit = degreeKeys.some((kw) => qualText.includes(kw));
    if (degreeHit) {
      matchedCriteria.push(
        options.degreeTier === 'btech'
          ? 'B.Tech / B.Sc. qualification match'
          : options.degreeTier === 'msc'
            ? 'M.Sc. / M.Tech qualification match'
            : 'Ph.D. / Postdoc qualification match'
      );
    }

    if (skillNorm && skillText.includes(skillNorm)) {
      matchedCriteria.push(`Skill match: ${options.skillKeyword}`);
    }

    if (matchedCriteria.length > 0) {
      results.push({
        job,
        matchedCriteria,
        matchStrength: matchedCriteria.length,
      });
    }
  }

  return results.sort((a, b) => b.matchStrength - a.matchStrength);
}

/**
 * Transparently matches Career Directory reference roles against qualification and skill keyword.
 */
export function matchCandidateToDirectoryRoles(
  roles: readonly RoleRecord[],
  options: { degreeTier: 'btech' | 'msc' | 'phd'; skillKeyword: string; limit?: number }
): RealRoleDirectoryMatchResult[] {
  const degreeKeys = DEGREE_KEYWORD_MAP[options.degreeTier] || [];
  const skillNorm = (options.skillKeyword || '').trim().toLowerCase();
  const maxItems = options.limit ?? 8;

  const results: RealRoleDirectoryMatchResult[] = [];
  for (const role of roles) {
    const matchedCriteria: string[] = [];
    const qualText = `${role.commonQualifications.join(' ')} ${role.typicalExperienceLevel}`.toLowerCase();
    const skillText = `${[...role.technicalSkills, ...role.professionalSkills].join(' ')} ${role.workDescription} ${role.title} ${role.jobFamily}`.toLowerCase();

    if (degreeKeys.some((kw) => qualText.includes(kw))) {
      matchedCriteria.push(
        options.degreeTier === 'btech'
          ? 'Fits B.Tech / B.Sc.'
          : options.degreeTier === 'msc'
            ? 'Fits M.Sc. / M.Tech'
            : 'Fits Ph.D. / Postdoc'
      );
    }

    if (skillNorm && skillText.includes(skillNorm)) {
      matchedCriteria.push(`Uses ${options.skillKeyword}`);
    }

    if (matchedCriteria.length > 0) {
      results.push({
        role,
        matchedCriteria,
        matchStrength: matchedCriteria.length,
      });
    }
  }

  return results.sort((a, b) => b.matchStrength - a.matchStrength).slice(0, maxItems);
}
