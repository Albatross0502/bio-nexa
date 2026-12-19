/**
 * BIO-INEXA Phase 3 — Biotechnology Job Directory Reference Data & Filters
 *
 * Primary source:
 * "BIOTECHNOLOGY JOBS: INDIA & INTERNATIONAL CAREER DIRECTORY"
 * (bio-inexa-combined00000000000000000.pdf, Prepared December 2026, Pages 1-3 & 9-10).
 *
 * IMPORTANT: Explicitly structured as general career planning and employer
 * discovery data — NOT a live vacancy feed. Live vacancies live in the
 * moderated BIO-INEXA Jobs DB or external employer portals.
 */

import type { GoogleJobsDiscipline } from '../services/jobs/googleJobsSearch';

export type QualificationTrackId = 'btech-bsc' | 'msc-mtech' | 'phd' | 'postdoc';
export type QualificationTrackFilter = 'all' | QualificationTrackId;

export interface QualificationCareerTrack {
  id: QualificationTrackId;
  qualification: string;
  shortLabel: string;
  commonEntryRoles: readonly string[];
  typicalProgression: readonly string[];
  applicationStrategyIndia: string;
  searchPhrases: readonly string[];
}

export interface BiotechJobFamilyGuideItem {
  id: string;
  family: string;
  sampleTitles: readonly string[];
  typicalWork: string;
  commonPreparation: string;
  eligibleTracks: readonly QualificationTrackId[];
  primarySearchQuery: string;
  disciplineHint: GoogleJobsDiscipline;
}

export interface AcademicPhdCareerStage {
  id: string;
  careerStage: string;
  commonTitles: string;
  whereToLook: string;
}

export interface SpecialistResearchJobBoard {
  id: string;
  name: string;
  bestUse: string;
  url: string;
  displayUrl: string;
}

export const JOB_DIRECTORY_SOURCE_META = {
  title: 'BIOTECHNOLOGY JOBS — INDIA & INTERNATIONAL CAREER DIRECTORY',
  preparedDate: 'December 2026',
  usageNotice: 'Use: Career planning and employer discovery, not a live vacancy list.',
  importantNote:
    'The degree listed is a typical hiring pattern, not a universal legal requirement. Some employers accept equivalent experience, and some regulated or clinical roles require additional certification, registration or country-specific training.',
  pdfAssetPath: '/assets/aistudio/bio-inexa-combined00000000000000000_4385dad5.pdf',
} as const;

export const QUALIFICATION_CAREER_MAP: readonly QualificationCareerTrack[] = [
  {
    id: 'btech-bsc',
    qualification: 'B.Tech / B.Sc.',
    shortLabel: 'B.Tech / B.Sc.',
    commonEntryRoles: [
      'Research/lab assistant',
      'Project or technical assistant',
      'QC analyst/trainee',
      'Production associate',
      'Microbiology analyst',
      'Molecular diagnostics associate',
      'Clinical-trial assistant',
      'Bioinformatics trainee (with coding portfolio)',
      'Field application / technical support associate',
    ],
    typicalProgression: [
      'Senior analyst',
      'Process/QC specialist',
      'Application specialist',
      'Team lead after experience',
      'Postgraduate study for deeper R&D',
    ],
    applicationStrategyIndia:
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
    qualification: 'M.Sc. / M.Tech',
    shortLabel: 'M.Sc. / M.Tech',
    commonEntryRoles: [
      'Research associate',
      'Junior scientist',
      'Bioinformatics analyst',
      'Genomics analyst',
      'Assay-development associate',
      'Bioprocess engineer',
      'Cell-culture specialist',
      'Clinical research associate',
      'Regulatory affairs associate',
      'QA/QC specialist',
    ],
    typicalProgression: [
      'Scientist',
      'Senior research associate',
      'Computational biologist',
      'Process-development scientist',
      'Project manager',
      'Technical/regulatory lead',
    ],
    applicationStrategyIndia:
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
    qualification: 'Ph.D.',
    shortLabel: 'Ph.D.',
    commonEntryRoles: [
      'Scientist',
      'Research scientist',
      'Computational scientist',
      'Translational scientist',
      'Principal investigator track',
      'Drug-discovery scientist',
      'Advanced process or platform scientist',
      'Postdoctoral researcher',
    ],
    typicalProgression: [
      'Senior/principal scientist',
      'Group leader',
      'Faculty',
      'R&D director',
      'Principal investigator',
      'Specialist consultant',
    ],
    applicationStrategyIndia:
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
  {
    id: 'postdoc',
    qualification: 'Postdoctoral / experienced',
    shortLabel: 'Postdoc / Experienced',
    commonEntryRoles: [
      'Postdoctoral fellow',
      'Staff scientist',
      'Research fellow',
      'Senior scientist',
      'Platform lead',
    ],
    typicalProgression: [
      'Group leader',
      'Faculty',
      'Principal scientist',
      'R&D leadership',
    ],
    applicationStrategyIndia:
      'Target independent hypothesis-driven research, platform development, scientific leadership, or academic principal-investigator-track openings via specialist global research boards.',
    searchPhrases: [
      'Postdoctoral Fellow',
      'Staff Scientist',
      'Senior Scientist',
      'Principal Scientist',
      'Group Leader',
    ],
  },
] as const;

export const BIOTECH_JOB_FAMILIES_GUIDE: readonly BiotechJobFamilyGuideItem[] = [
  {
    id: 'molecular-biology-rd',
    family: 'Molecular biology & R&D',
    sampleTitles: ['Research Assistant', 'Research Associate', 'Scientist'],
    typicalWork:
      'PCR, cloning, gene expression, assay development, protein work, experimental design and documentation',
    commonPreparation:
      'B.Tech can enter support/assistant roles; M.Sc./M.Tech commonly for research associate; Ph.D. for independent scientist roles',
    eligibleTracks: ['btech-bsc', 'msc-mtech', 'phd', 'postdoc'],
    primarySearchQuery: 'Molecular Biology Research Associate',
    disciplineHint: 'Molecular Biology',
  },
  {
    id: 'microbiology-infection-biology',
    family: 'Microbiology & infection biology',
    sampleTitles: ['Microbiologist', 'QC Microbiologist', 'Research Associate'],
    typicalWork:
      'Culture, microbial identification, antimicrobial testing, sterility/environmental monitoring, pathogen-host studies',
    commonPreparation: 'B.Tech/M.Sc.; GMP/GLP, aseptic technique and organism-specific training',
    eligibleTracks: ['btech-bsc', 'msc-mtech', 'phd'],
    primarySearchQuery: 'QC Microbiologist GMP',
    disciplineHint: 'Microbiology',
  },
  {
    id: 'cell-culture-advanced-therapeutics',
    family: 'Cell culture & advanced therapeutics',
    sampleTitles: ['Cell Culture Associate', 'Upstream Associate', 'Cell Therapy Scientist'],
    typicalWork:
      'Mammalian cell culture, aseptic processing, media preparation, bioreactors, cell banking and characterisation',
    commonPreparation:
      'B.Tech for production/associate roles; M.Sc./M.Tech for development; Ph.D. for platform R&D',
    eligibleTracks: ['btech-bsc', 'msc-mtech', 'phd', 'postdoc'],
    primarySearchQuery: 'Cell Culture Specialist Biologics',
    disciplineHint: 'Biotechnology',
  },
  {
    id: 'bioinformatics-computational-biology',
    family: 'Bioinformatics / computational biology',
    sampleTitles: ['Bioinformatics Analyst', 'NGS Analyst', 'Computational Biologist'],
    typicalWork:
      'Sequence analysis, NGS pipelines, genomics, transcriptomics, protein modelling, statistics and reproducible coding',
    commonPreparation:
      'B.Tech possible with strong Python/R/Linux/SQL portfolio; M.Sc. often preferred; Ph.D. for research scientist roles',
    eligibleTracks: ['btech-bsc', 'msc-mtech', 'phd', 'postdoc'],
    primarySearchQuery: 'Bioinformatics Analyst NGS Python',
    disciplineHint: 'Bioinformatics',
  },
  {
    id: 'bioprocess-fermentation',
    family: 'Bioprocess & fermentation',
    sampleTitles: ['Production Associate', 'Bioprocess Engineer', 'Process Development Scientist'],
    typicalWork:
      'Fermentation, upstream/downstream processing, scale-up, purification, process optimisation and tech transfer',
    commonPreparation:
      'B.Tech/M.Tech; M.Sc. for process biology; Ph.D. for advanced process/platform research',
    eligibleTracks: ['btech-bsc', 'msc-mtech', 'phd', 'postdoc'],
    primarySearchQuery: 'Bioprocess Engineer Fermentation',
    disciplineHint: 'Biotechnology',
  },
  {
    id: 'quality-validation',
    family: 'Quality & validation',
    sampleTitles: ['QC Analyst', 'QA Associate', 'Validation Specialist'],
    typicalWork:
      'HPLC/GC, analytical testing, deviations, CAPA, SOPs, audits, GMP documentation and validation',
    commonPreparation: 'B.Tech/M.Sc.; GMP, GLP, data integrity and instrument skills',
    eligibleTracks: ['btech-bsc', 'msc-mtech'],
    primarySearchQuery: 'QC Analyst HPLC GMP',
    disciplineHint: 'Pharmaceutical Sciences',
  },
  {
    id: 'clinical-research-pharmacovigilance',
    family: 'Clinical research & pharmacovigilance',
    sampleTitles: ['CTA', 'CRA', 'Clinical Data Associate', 'PV Associate'],
    typicalWork:
      'Trial documentation, site coordination, safety case processing, data cleaning and GCP compliance',
    commonPreparation:
      'B.Tech/M.Sc. depending on role; ICH-GCP and clinical documentation knowledge',
    eligibleTracks: ['btech-bsc', 'msc-mtech', 'phd'],
    primarySearchQuery: 'Clinical Research Associate ICH-GCP',
    disciplineHint: 'Clinical Research',
  },
  {
    id: 'regulatory-affairs',
    family: 'Regulatory affairs',
    sampleTitles: ['Regulatory Associate', 'CMC Associate'],
    typicalWork:
      'Dossiers, product registrations, labelling, change controls and regulatory submissions',
    commonPreparation: 'B.Tech/M.Sc.; regulatory writing and country-specific regulations',
    eligibleTracks: ['btech-bsc', 'msc-mtech', 'phd'],
    primarySearchQuery: 'Regulatory Affairs Associate CMC',
    disciplineHint: 'Pharmaceutical Sciences',
  },
  {
    id: 'diagnostics-medical-biotechnology',
    family: 'Diagnostics & medical biotechnology',
    sampleTitles: ['Molecular Diagnostics Associate', 'Assay Development Associate'],
    typicalWork:
      'PCR/qPCR, ELISA, sequencing-based tests, assay verification, sample processing and instrument support',
    commonPreparation: 'B.Tech/M.Sc.; quality systems and clinical-lab requirements vary',
    eligibleTracks: ['btech-bsc', 'msc-mtech', 'phd'],
    primarySearchQuery: 'Molecular Diagnostics Assay Development qPCR',
    disciplineHint: 'Molecular Biology',
  },
  {
    id: 'agricultural-environmental-food-biotech',
    family: 'Agricultural / environmental / food biotech',
    sampleTitles: ['Research Assistant', 'Food Microbiologist', 'Environmental Analyst'],
    typicalWork:
      'Plant tissue culture, microbial products, biofertilisers, food safety, bioremediation and environmental monitoring',
    commonPreparation: 'B.Tech/M.Sc.; field and analytical skills',
    eligibleTracks: ['btech-bsc', 'msc-mtech', 'phd'],
    primarySearchQuery: 'Food Microbiologist Plant Tissue Culture',
    disciplineHint: 'Biotechnology',
  },
  {
    id: 'technical-sales-applications',
    family: 'Technical sales / applications',
    sampleTitles: ['Field Application Scientist', 'Product Specialist', 'Technical Support'],
    typicalWork:
      'Instrument demonstrations, troubleshooting, customer training, application notes and site visits',
    commonPreparation: 'B.Tech/M.Sc.; communication, instrumentation and travel readiness',
    eligibleTracks: ['btech-bsc', 'msc-mtech', 'phd'],
    primarySearchQuery: 'Field Application Scientist Instruments',
    disciplineHint: 'Biotechnology',
  },
] as const;

export const ACADEMIC_PHD_CAREER_STAGES: readonly AcademicPhdCareerStage[] = [
  {
    id: 'before-during-phd',
    careerStage: 'Before / during Ph.D.',
    commonTitles: 'Project assistant; JRF; research assistant; graduate researcher; doctoral researcher',
    whereToLook:
      'CSIR/DBT/ICMR/ICAR institutes, IITs, IISc, IISERs, universities, funded doctoral programmes',
  },
  {
    id: 'phd-graduate',
    careerStage: 'Ph.D. graduate',
    commonTitles: 'Postdoctoral fellow; research scientist; scientist; computational scientist',
    whereToLook:
      'Universities, Max Planck institutes, EMBL, NIH, A*STAR, CNRS, RIKEN, national labs and biotech R&D',
  },
  {
    id: 'experienced-phd',
    careerStage: 'Experienced Ph.D.',
    commonTitles: 'Senior scientist; principal scientist; staff scientist; group leader; faculty',
    whereToLook: 'Pharma/biotech R&D, research institutes, universities and translational centres',
  },
] as const;

export const SPECIALIST_RESEARCH_JOB_BOARDS: readonly SpecialistResearchJobBoard[] = [
  {
    id: 'nature-careers',
    name: 'Nature Careers',
    bestUse: 'Research and academic jobs worldwide',
    url: 'https://www.nature.com/naturecareers',
    displayUrl: 'nature.com/naturecareers',
  },
  {
    id: 'euraxess',
    name: 'EURAXESS',
    bestUse: 'European research & Ph.D./postdoc vacancies',
    url: 'https://euraxess.ec.europa.eu/jobs',
    displayUrl: 'euraxess.ec.europa.eu/jobs',
  },
  {
    id: 'academic-positions',
    name: 'Academic Positions',
    bestUse: 'University, postdoctoral and research roles',
    url: 'https://academicpositions.com/',
    displayUrl: 'academicpositions.com',
  },
  {
    id: 'science-careers',
    name: 'Science Careers',
    bestUse: 'Global research and life-science jobs',
    url: 'https://www.science.org/careers',
    displayUrl: 'science.org/careers',
  },
  {
    id: 'nih-jobs',
    name: 'NIH Jobs',
    bestUse: 'Biomedical research & federal fellowships (USA)',
    url: 'https://jobs.nih.gov/',
    displayUrl: 'jobs.nih.gov',
  },
  {
    id: 'findaphd',
    name: 'FindAPhD',
    bestUse: 'Funded doctoral programmes worldwide',
    url: 'https://www.findaphd.com/',
    displayUrl: 'findaphd.com',
  },
] as const;

export function filterJobFamiliesGuide(
  items: readonly BiotechJobFamilyGuideItem[],
  options: {
    query?: string;
    qualificationTrack?: QualificationTrackFilter;
  }
): BiotechJobFamilyGuideItem[] {
  const normalizedQuery = (options.query || '').trim().toLowerCase();
  const track = options.qualificationTrack || 'all';

  return items.filter((item) => {
    if (track !== 'all' && !item.eligibleTracks.includes(track)) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      item.family,
      item.sampleTitles.join(' '),
      item.typicalWork,
      item.commonPreparation,
      item.primarySearchQuery,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function filterQualificationTracks(
  tracks: readonly QualificationCareerTrack[],
  qualificationTrack: QualificationTrackFilter = 'all'
): QualificationCareerTrack[] {
  if (qualificationTrack === 'all') {
    return [...tracks];
  }
  return tracks.filter((t) => t.id === qualificationTrack);
}
