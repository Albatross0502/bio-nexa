import type { EmployerRecord } from '../../types/careerDirectory';

/**
 * Lightweight static subset of the 6 featured Indian biotechnology organizations
 * shown on the Homepage before full directory navigation.
 * Keeping this subset decoupled from the full 301-employer / 200-role JSON catalog
 * prevents >1.4 MB of directory JSON from blocking initial page load.
 */
export type HomeFeaturedEmployer = Pick<
  EmployerRecord,
  | 'id'
  | 'slug'
  | 'name'
  | 'category'
  | 'sectorId'
  | 'sectorName'
  | 'description'
  | 'headquarters'
  | 'headquartersState'
  | 'officialWebsite'
  | 'officialCareersUrl'
>;

export const HOME_FEATURED_EMPLOYERS: HomeFeaturedEmployer[] = [
  {
    id: 'EMP-0001',
    slug: 'biocon-limited',
    name: 'Biocon Limited',
    category: 'Core Biotechnology',
    sectorId: 'sec-biopharma-biologics',
    sectorName: 'Biopharmaceuticals & Biologics',
    description:
      'Integrated Indian biopharmaceutical company operating across generics, peptides, fermentation-derived APIs, and biologics.',
    headquarters: 'Bengaluru',
    headquartersState: 'Karnataka',
    officialWebsite: 'https://www.biocon.com/',
    officialCareersUrl: 'https://www.biocon.com/careers/',
  },
  {
    id: 'EMP-0036',
    slug: 'serum-institute-of-india-sii',
    name: 'Serum Institute of India (SII)',
    category: 'Core Biotechnology',
    sectorId: 'sec-vaccines-immunology',
    sectorName: 'Vaccines & Immunobiologicals',
    description:
      'World’s largest vaccine manufacturer by number of doses produced, supplying WHO-prequalified routine and pandemic vaccines globally.',
    headquarters: 'Pune',
    headquartersState: 'Maharashtra',
    officialWebsite: 'https://www.seruminstitute.com/',
    officialCareersUrl: 'https://www.seruminstitute.com/careers.php',
  },
  {
    id: 'EMP-0067',
    slug: 'syngene-international',
    name: 'Syngene International',
    category: 'CRO / CDMO',
    sectorId: 'sec-cro-cdmo',
    sectorName: 'Contract Research & Manufacturing (CRO / CDMO)',
    description:
      'India’s largest integrated CRDMO (Biocon group) delivering discovery biology, DMPK, GLP toxicology, biologics CDMO, and clinical trials.',
    headquarters: 'Bengaluru',
    headquartersState: 'Karnataka',
    officialWebsite: 'https://www.syngeneintl.com/',
    officialCareersUrl: 'https://careers.syngeneintl.com/',
  },
  {
    id: 'EMP-0037',
    slug: 'bharat-biotech-international-limited',
    name: 'Bharat Biotech International Limited',
    category: 'Core Biotechnology',
    sectorId: 'sec-vaccines-immunology',
    sectorName: 'Vaccines & Immunobiologicals',
    description:
      'Genome Valley vaccine pioneer developing rotavirus, typhoid conjugate, polio, chikungunya, and viral vaccines under BSL-3 containment.',
    headquarters: 'Hyderabad',
    headquartersState: 'Telangana',
    officialWebsite: 'https://www.bharatbiotech.com/',
    officialCareersUrl: 'https://www.bharatbiotech.com/careers.html',
  },
  {
    id: 'EMP-0200',
    slug: 'csir-centre-for-cellular-and-molecular-biology-csir-ccmb',
    name: 'CSIR-Centre for Cellular and Molecular Biology (CSIR-CCMB)',
    category: 'Research / Public Institutions',
    sectorId: 'sec-public-research',
    sectorName: 'Public Research Institutions (CSIR, DBT-BRIC, ICMR, ICAR)',
    description:
      'Premier CSIR life-science institute conducting fundamental and translational research in cell biology, genomics, wildlife conservation, and infectious disease.',
    headquarters: 'Hyderabad',
    headquartersState: 'Telangana',
    officialWebsite: 'https://www.ccmb.res.in/',
    officialCareersUrl: 'https://www.ccmb.res.in/Careers',
  },
  {
    id: 'EMP-0106',
    slug: 'medgenome-labs',
    name: 'MedGenome Labs',
    category: 'Diagnostics / Genomics',
    sectorId: 'sec-diagnostics-genomics',
    sectorName: 'Diagnostics, Molecular Testing & Genomics',
    description:
      'India’s flagship CAP-accredited clinical genomics and NGS diagnostics company serving oncology, rare diseases, and translational research.',
    headquarters: 'Bengaluru',
    headquartersState: 'Karnataka',
    officialWebsite: 'https://www.medgenome.com/',
    officialCareersUrl: 'https://www.medgenome.com/careers/',
  },
];

export const INITIAL_SECTOR_EMPLOYER_COUNTS: Record<string, number> = {
  'sec-biopharma-biologics': 35,
  'sec-vaccines-immunology': 10,
  'sec-pharma-api-formulation': 21,
  'sec-cro-cdmo': 20,
  'sec-diagnostics-genomics': 21,
  'sec-bioinformatics-compbio': 9,
  'sec-agri-plant-biotech': 15,
  'sec-food-dairy-probiotics': 11,
  'sec-industrial-fermentation': 9,
  'sec-clinical-pv-medwriting': 14,
  'sec-qa-qc-regulatory': 5,
  'sec-env-bioenergy': 6,
  'sec-medtech-devices': 6,
  'sec-lab-instruments-reagents': 17,
  'sec-public-research': 64,
  'sec-academic-incubators': 38,
};
