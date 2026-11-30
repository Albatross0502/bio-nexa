import type {
  EmployerCategory,
  EmployerRecord,
  JobFamily,
  LocationPresenceType,
  VerificationStatus,
} from '../../src/types/careerDirectory';
import { DATA_DATE } from './sourcesAndMeta';

export interface CompactEmployerRow {
  name: string;
  alt?: string[];
  category: EmployerCategory;
  sectorId: string;
  desc: string;
  activities: string[];
  hq: string;
  state: string;
  otherLocs?: Array<[string, string, LocationPresenceType]>;
  families: JobFamily[];
  quals: string[];
  skills: string[];
  website: string;
  careers?: string | null;
  sourceId: string;
  status?: VerificationStatus;
  notes?: string;
}

const SECTOR_NAMES: Record<string, string> = {
  'sec-biopharma-biologics': 'Biopharmaceuticals & Biologics',
  'sec-vaccines-immunology': 'Vaccines & Immunobiologicals',
  'sec-pharma-api-formulation': 'Pharmaceutical Manufacturing, APIs & Formulations',
  'sec-cro-cdmo': 'Contract Research & Manufacturing (CRO / CDMO)',
  'sec-diagnostics-genomics': 'Diagnostics, Molecular Testing & Genomics',
  'sec-bioinformatics-compbio': 'Bioinformatics & Computational Biology',
  'sec-agri-plant-biotech': 'Agricultural, Plant & Seed Biotechnology',
  'sec-food-dairy-probiotics': 'Food Technology, Dairy, Probiotics & Nutraceuticals',
  'sec-industrial-fermentation': 'Industrial Biotechnology, Fermentation & Enzymes',
  'sec-clinical-pv-medwriting': 'Clinical Research, Pharmacovigilance & Medical Writing',
  'sec-qa-qc-regulatory': 'Quality Assurance, Quality Control & Regulatory Affairs',
  'sec-env-bioenergy': 'Environmental Biotechnology, Bioenergy & Waste Treatment',
  'sec-medtech-devices': 'Medical Devices & In-Vitro Diagnostic Hardware',
  'sec-lab-instruments-reagents': 'Laboratory Instruments, Reagents & Bioprocess Supplies',
  'sec-public-research': 'Public Research Institutions (CSIR, DBT-BRIC, ICMR, ICAR)',
  'sec-academic-incubators': 'Academic Universities & BioNEST Incubators',
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function expandEmployer(seed: CompactEmployerRow, index: number): EmployerRecord {
  const id = `EMP-${String(index + 1).padStart(4, '0')}`;
  const verifiedLocations: EmployerRecord['verifiedLocations'] = [
    { city: seed.hq, state: seed.state, presenceType: 'Headquarters' },
    ...(seed.otherLocs || []).map(([city, state, presenceType]) => ({
      city,
      state,
      presenceType,
    })),
  ];

  return {
    id,
    slug: slugify(seed.name),
    name: seed.name,
    alternateNames: seed.alt || [],
    category: seed.category,
    sectorId: seed.sectorId,
    sectorName: SECTOR_NAMES[seed.sectorId] || 'Life Sciences',
    description: seed.desc,
    biotechActivities: seed.activities,
    headquarters: seed.hq,
    headquartersState: seed.state,
    verifiedLocations,
    commonJobFamilies: seed.families,
    commonQualifications: seed.quals,
    usefulSkills: seed.skills,
    officialWebsite: seed.website,
    officialCareersUrl: seed.careers === undefined ? null : seed.careers,
    sourceIds: [seed.sourceId],
    sourceUrl: seed.website,
    verificationStatus: seed.status || 'Verified',
    lastCheckedDate: DATA_DATE,
    confidenceNotes:
      seed.notes ||
      'Organization profile and India location presence referenced from official corporate/institutional portals. Inclusion does not indicate active hiring.',
  };
}

/**
 * Compact tuple shorthand to keep large verified registries concise and deterministic:
 * [name, sectorId, category, hq, state, website, careersUrl, sourceId, desc, activities, otherLocs?, status?]
 */
export type EmployerTuple = [
  string,
  string,
  EmployerCategory,
  string,
  string,
  string,
  string | null,
  string,
  string,
  string[],
  Array<[string, string, LocationPresenceType]>?,
  VerificationStatus?
];

const SECTOR_DEFAULTS: Record<
  string,
  { families: JobFamily[]; quals: string[]; skills: string[] }
> = {
  'sec-biopharma-biologics': {
    families: ['Bioprocess & Manufacturing', 'Research & R&D', 'Quality, Analytical & Regulatory'],
    quals: ['M.Sc. Biotechnology', 'B.Tech. Biotechnology', 'M.Tech. Biotechnology', 'M.Pharm', 'Ph.D. Life Sciences'],
    skills: ['Mammalian Cell Culture', 'Bioreactor Process Control', 'AKTA Chromatography', 'HPLC / UPLC', 'cGMP'],
  },
  'sec-vaccines-immunology': {
    families: ['Bioprocess & Manufacturing', 'Quality, Analytical & Regulatory', 'Research & R&D'],
    quals: ['M.Sc. Microbiology', 'M.Sc. Biotechnology', 'B.Tech. Biotechnology', 'M.Pharm', 'Ph.D. Life Sciences'],
    skills: ['Aseptic Technique', 'Biosafety (BSL-2/3)', 'ELISA & Bioassays', 'Fermentation', 'WHO cGMP'],
  },
  'sec-pharma-api-formulation': {
    families: ['Quality, Analytical & Regulatory', 'Research & R&D', 'Bioprocess & Manufacturing'],
    quals: ['B.Pharm', 'M.Pharm', 'M.Sc. Microbiology', 'M.Sc. Biochemistry', 'M.Sc. Biotechnology'],
    skills: ['HPLC / Analytical QC', 'Compendial Microbiology', 'cGMP QMS', 'Regulatory Affairs'],
  },
  'sec-cro-cdmo': {
    families: ['Research & R&D', 'Bioprocess & Manufacturing', 'Quality, Analytical & Regulatory'],
    quals: ['M.Sc. Biotechnology', 'M.Sc. Biochemistry', 'B.Tech. Biotechnology', 'M.Pharm', 'Ph.D. Life Sciences'],
    skills: ['Assay Biology', 'Mammalian Cell Culture', 'LC-MS/MS', 'OECD GLP', 'cGMP'],
  },
  'sec-diagnostics-genomics': {
    families: ['Diagnostics & Genomics', 'Bioinformatics & Data Science', 'Quality, Analytical & Regulatory'],
    quals: ['M.Sc. Biotechnology', 'M.Sc. Genetics', 'M.Sc. Microbiology', 'M.Sc. Bioinformatics', 'B.Sc. Biotechnology'],
    skills: ['PCR & RT-PCR', 'NGS Library Preparation', 'Clinical Variant Interpretation', 'NABL ISO 15189'],
  },
  'sec-bioinformatics-compbio': {
    families: ['Bioinformatics & Data Science', 'Research & R&D', 'Technical, Commercial & Scientific Support'],
    quals: ['M.Sc. Bioinformatics', 'B.Tech. Biotechnology', 'M.Tech. Biotechnology', 'M.Sc. Biotechnology', 'Ph.D. Life Sciences'],
    skills: ['Python', 'R & Bioconductor', 'Linux / Nextflow', 'Machine Learning', 'SQL & Biological Databases'],
  },
  'sec-agri-plant-biotech': {
    families: ['Agriculture, Food & Environment', 'Research & R&D', 'Quality, Analytical & Regulatory'],
    quals: ['B.Sc. Agriculture', 'M.Sc. Agriculture', 'M.Sc. Biotechnology', 'M.Sc. Microbiology', 'Ph.D. Life Sciences'],
    skills: ['Molecular Marker PCR', 'Plant Tissue Culture', 'Agronomic Field Trials', 'Biostatistics'],
  },
  'sec-food-dairy-probiotics': {
    families: ['Agriculture, Food & Environment', 'Quality, Analytical & Regulatory', 'Bioprocess & Manufacturing'],
    quals: ['B.Tech. Food Technology', 'M.Sc. Food Technology', 'M.Sc. Microbiology', 'M.Sc. Biotechnology'],
    skills: ['Food Microbiology', 'HACCP & FSSAI', 'Fermentation', 'HPLC'],
  },
  'sec-industrial-fermentation': {
    families: ['Bioprocess & Manufacturing', 'Research & R&D', 'Quality, Analytical & Regulatory'],
    quals: ['B.Tech. Biotechnology', 'M.Tech. Biotechnology', 'M.Sc. Microbiology', 'M.Sc. Biotechnology'],
    skills: ['Microbial Fermentation', 'Bioreactor Scale-Up', 'Enzymology Assays', 'Downstream Recovery'],
  },
  'sec-clinical-pv-medwriting': {
    families: ['Clinical Research & Pharmacovigilance', 'Quality, Analytical & Regulatory', 'Bioinformatics & Data Science'],
    quals: ['B.Pharm', 'M.Pharm', 'Pharm.D', 'M.Sc. Biotechnology', 'M.Sc. Life Sciences'],
    skills: ['ICH-GCP', 'Pharmacovigilance (ICSR/MedDRA)', 'Clinical Data Management', 'Medical Writing', 'SAS / Biostatistics'],
  },
  'sec-qa-qc-regulatory': {
    families: ['Quality, Analytical & Regulatory', 'Agriculture, Food & Environment'],
    quals: ['M.Sc. Microbiology', 'M.Sc. Biochemistry', 'B.Pharm', 'M.Pharm', 'M.Sc. Biotechnology'],
    skills: ['HPLC / LC-MS', 'ISO 17025 / NABL', 'cGMP QMS', 'Regulatory Compliance'],
  },
  'sec-env-bioenergy': {
    families: ['Agriculture, Food & Environment', 'Bioprocess & Manufacturing', 'Research & R&D'],
    quals: ['M.Sc. Environmental Science', 'B.Tech. Biotechnology', 'M.Tech. Biotechnology', 'M.Sc. Microbiology'],
    skills: ['Wastewater & Biogas Analysis', 'Anaerobic Digestion', 'Industrial Fermentation', 'Environmental Microbiology'],
  },
  'sec-medtech-devices': {
    families: ['Quality, Analytical & Regulatory', 'Diagnostics & Genomics', 'Technical, Commercial & Scientific Support'],
    quals: ['B.E. Biomedical Engineering', 'B.Tech. Biotechnology', 'M.Sc. Biotechnology', 'M.Pharm'],
    skills: ['ISO 13485 & ISO 14971', 'IVD Assay Development', 'Clinical Evaluation', 'Field Application Support'],
  },
  'sec-lab-instruments-reagents': {
    families: ['Technical, Commercial & Scientific Support', 'Diagnostics & Genomics', 'Bioprocess & Manufacturing'],
    quals: ['M.Sc. Biotechnology', 'B.Tech. Biotechnology', 'M.Sc. Biochemistry', 'M.Sc. Microbiology', 'Ph.D. Life Sciences'],
    skills: ['Field Application Support', 'HPLC / qPCR / NGS / Flow Cytometry', 'Consultative Scientific Sales'],
  },
  'sec-public-research': {
    families: ['Research & R&D', 'Diagnostics & Genomics', 'Bioinformatics & Data Science'],
    quals: ['M.Sc. Biotechnology', 'M.Sc. Life Sciences', 'M.Sc. Microbiology', 'M.Tech. Biotechnology', 'Ph.D. Life Sciences'],
    skills: ['Molecular Cloning', 'PCR & Cell Culture', 'Scientific Communication', 'Grant Writing', 'Biostatistics'],
  },
  'sec-academic-incubators': {
    families: ['Research & R&D', 'Technical, Commercial & Scientific Support', 'Bioinformatics & Data Science'],
    quals: ['Ph.D. Life Sciences', 'M.Sc. Biotechnology', 'M.Tech. Biotechnology', 'M.Pharm', 'Integrated BS-MS'],
    skills: ['Scientific Communication', 'Grant & Startup Incubation', 'IP & Tech Transfer', 'Molecular Biology'],
  },
};

export function fromTuple(t: EmployerTuple): CompactEmployerRow {
  const [name, sectorId, category, hq, state, website, careers, sourceId, desc, activities, otherLocs, status] = t;
  const defs = SECTOR_DEFAULTS[sectorId] || SECTOR_DEFAULTS['sec-biopharma-biologics'];
  return {
    name,
    category,
    sectorId,
    desc,
    activities,
    hq,
    state,
    otherLocs,
    families: defs.families,
    quals: defs.quals,
    skills: defs.skills,
    website,
    careers,
    sourceId,
    status: status || 'Verified',
  };
}
