/**
 * BIO-INEXA — Phase 4: International Country-by-Country Biotechnology Directory
 *
 * Strictly grounded in the primary BIO-INEXA reference PDF
 * (`bio-inexa-combined00000000000000000_4385dad5.pdf`, Pages 1, 4–8, 10–11, 15).
 *
 * Note on usage: Career planning and employer discovery across 15 countries,
 * NOT a live vacancy list or a promise of pay or sponsorship.
 */

export type CountryRegionFilter =
  | 'all'
  | 'India & Asia-Pacific'
  | 'Europe & UK'
  | 'North America';

export type CountryDegreeFilter = 'all' | 'btech' | 'msc' | 'phd';

export interface CountryBiotechProfile {
  id: string;
  country: string;
  canonicalCountry: string;
  flag: string;
  region: Exclude<CountryRegionFilter, 'all'>;
  pdfPage: number;
  marketFocus: string;
  employers: string[];
  rolesToSearch: string[];
  degreeFit: {
    btech: string;
    mscMtech: string;
    phd: string;
  };
  salaryBand: string;
  localNote: string;
  recommendedPortals: string[];
}

export interface IndiaSectorRow {
  sector: string;
  employersToInvestigate: string;
  roleFamilies: string;
}

export interface IndiaSalaryRow {
  roleCluster: string;
  indicativeRangeLpa: string;
  notes: string;
}

export interface OverseasOfferCheck {
  id: string;
  question: string;
  detail: string;
}

export const INTERNATIONAL_DIRECTORY_OVERVIEW = {
  preparedDate: 'December 2026',
  usageNote: 'Career planning and employer discovery, not a live vacancy list.',
  employerDisclaimer:
    'Flags are visual country identifiers. Employer examples are organisations to monitor, not a statement that each is currently hiring or sponsors every applicant.',
  salaryDisclaimer:
    'Salary bands are broad gross annual planning estimates for many early-career technical roles, not a statistical survey, official pay scale, or promise of pay. Compare take-home pay with rent, tax, healthcare, transport, pension, relocation, and family costs.',
  searchFormulaTitle: 'Final Search Reminder',
  searchFormulaText:
    'Search by job title + qualification + country + skill (for example, "B.Tech QC microbiologist Ireland GMP" or "PhD computational biology Germany"). Always read the individual job description: a title alone does not determine eligibility.',
} as const;

export const INDIA_SECTOR_TABLE: readonly IndiaSectorRow[] = [
  {
    sector: 'Biopharma & vaccines',
    employersToInvestigate:
      "Biocon Biologics, Serum Institute of India, Bharat Biotech, Biological E, Indian Immunologicals, Zydus Lifesciences, Dr. Reddy's, Syngene, Gennova",
    roleFamilies:
      'Production, QC/QA, process development, analytical development, R&D, validation',
  },
  {
    sector: 'CRO / CDMO / testing',
    employersToInvestigate:
      'Syngene, Jubilant Biosys, Sai Life Sciences, Aragen, Eurofins, Anthem Biosciences, Lambda Therapeutic Research, IQVIA',
    roleFamilies:
      'Research associate, analytical scientist, clinical operations, bioanalysis, data management',
  },
  {
    sector: 'Diagnostics & genomics',
    employersToInvestigate:
      'MedGenome, Strand Life Sciences, 4baseCare, MapmyGenome, Neuberg, Agilus Diagnostics, Thermo Fisher Scientific India',
    roleFamilies:
      'Molecular diagnostics, NGS, genomics analyst, lab operations, applications',
  },
  {
    sector: 'Instruments & life-science tools',
    employersToInvestigate:
      'Thermo Fisher Scientific, Merck, Sartorius, Cytiva, Agilent, Illumina, Beckman Coulter, Bio-Rad',
    roleFamilies:
      'Application specialist, technical support, field service, product specialist, sales',
  },
  {
    sector: 'Research institutes',
    employersToInvestigate:
      'CSIR labs (including CCMB, IGIB, IMTECH, CDRI, IICB), IISc, IITs, IISERs, NII, THSTI, NCCS, RGCB, inStem, ICGEB',
    roleFamilies:
      'Project assistant, project associate, research assistant, JRF/SRF, scientist (eligibility varies)',
  },
  {
    sector: 'Agriculture / food / environment',
    employersToInvestigate:
      'ICAR institutes, IARI, ICRISAT, NCBS; food-testing labs, biofertiliser and industrial biotech firms',
    roleFamilies:
      'Plant biotech, food microbiology, fermentation, environmental testing',
  },
];

export const INDIA_EARLY_CAREER_SALARIES: readonly IndiaSalaryRow[] = [
  {
    roleCluster: 'Lab / research assistant, project assistant',
    indicativeRangeLpa: 'INR 2.4–5.5 LPA',
    notes: 'Institute project pay may follow a fixed fellowship or project scale.',
  },
  {
    roleCluster: 'QC / QA / microbiology / production',
    indicativeRangeLpa: 'INR 2.8–6.5 LPA',
    notes: 'GMP experience, shifts, site and company size affect pay.',
  },
  {
    roleCluster: 'Research associate / molecular biology',
    indicativeRangeLpa: 'INR 3–7 LPA',
    notes: 'Some research roles require M.Sc.; project-funded roles can differ.',
  },
  {
    roleCluster: 'Clinical research / pharmacovigilance',
    indicativeRangeLpa: 'INR 3–7 LPA',
    notes: 'GCP, medical writing and data skills can improve prospects.',
  },
  {
    roleCluster: 'Bioinformatics / NGS analyst',
    indicativeRangeLpa: 'INR 4–9 LPA',
    notes: 'Python/R, Linux, NGS pipelines and statistics are differentiators.',
  },
  {
    roleCluster: 'Bioprocess / process development',
    indicativeRangeLpa: 'INR 3.5–8 LPA',
    notes: 'M.Tech/M.Sc. and scale-up experience can raise entry level.',
  },
];

export const INDIA_WHERE_TO_SEARCH =
  'Employer career pages; CSIR and individual institute recruitment pages; DBT/BIRAC; NCS; LinkedIn Jobs; Naukri; BioTecNika; Nature Careers for research roles. Research-project posts may be temporary and funded for a specified period.';

export const INTERNATIONAL_COUNTRY_PROFILES: readonly CountryBiotechProfile[] = [
  {
    id: 'india',
    country: 'India',
    canonicalCountry: 'India',
    flag: '🇮🇳',
    region: 'India & Asia-Pacific',
    pdfPage: 4,
    marketFocus:
      'Biopharma manufacturing, vaccines, biosimilars, diagnostics, CRO/CDMO services, research institutes, agricultural biotechnology and bioinformatics.',
    employers: [
      'Biocon Biologics',
      'Serum Institute of India',
      'Bharat Biotech',
      'Biological E',
      'Zydus Lifesciences',
      "Dr. Reddy's",
      'Syngene',
      'Sai Life Sciences',
      'Aragen',
      'MedGenome',
      'Strand Life Sciences',
      'Thermo Fisher Scientific India',
      'CSIR labs (CCMB, IGIB, IMTECH, CDRI, IICB)',
      'IISc / IITs / IISERs',
      'ICAR / IARI / ICRISAT',
    ],
    rolesToSearch: [
      'QC/QA Analyst',
      'Process Development',
      'Research Associate',
      'Molecular Diagnostics',
      'Bioinformatics / NGS Analyst',
      'Application Specialist',
      'Project Assistant / JRF',
      'Clinical Operations',
    ],
    degreeFit: {
      btech: 'Production, QC/QA, lab/project assistant, diagnostics, technical support and selected bioinformatics trainee roles.',
      mscMtech: 'Research associate, analytical/process development, bioinformatics, clinical research and institute JRF/SRF roles.',
      phd: 'Scientist, postdoctoral researcher, R&D lead and CSIR/DBT/ICMR/ICAR institute faculty.',
    },
    salaryBand: 'INR 2.4–9.0 LPA across early-career role clusters',
    localNote:
      'Public-sector project fellowships, private employers and metro-city packages differ substantially; research-project posts may be temporary and grant-funded.',
    recommendedPortals: ['CSIR / Institute Career Pages', 'DBT / BIRAC', 'NCS', 'LinkedIn Jobs', 'Naukri', 'BioTecNika', 'Nature Careers'],
  },
  {
    id: 'united-states',
    country: 'United States',
    canonicalCountry: 'USA',
    flag: '🇺🇸',
    region: 'North America',
    pdfPage: 5,
    marketFocus:
      'Strong in biotech R&D, cell/gene therapy, pharma, genomics, diagnostics and computational biology.',
    employers: [
      'Amgen',
      'Genentech/Roche',
      'Gilead',
      'Regeneron',
      'Moderna',
      'Pfizer',
      'Eli Lilly',
      'Thermo Fisher',
      'Illumina',
      'Danaher',
      'Broad Institute',
      'NIH / universities',
    ],
    rolesToSearch: [
      'Research associate',
      'Scientist',
      'Process development',
      'Bioinformatics/NGS analyst',
      'QC/QA',
      'Clinical research',
    ],
    degreeFit: {
      btech: 'Lab associate, manufacturing, QC and selected analyst roles.',
      mscMtech: 'Research associate, engineer, analyst.',
      phd: 'Scientist, computational scientist, postdoc.',
    },
    salaryBand: 'USD 45,000–85,000 for many early-career technical roles',
    localNote:
      'Specialised computational and engineering roles may exceed this range. Verify visa sponsorship and immigration salary thresholds.',
    recommendedPortals: ['Company Career Pages', 'LinkedIn Jobs', 'NIH Jobs', 'Science Careers', 'Nature Careers'],
  },
  {
    id: 'united-kingdom',
    country: 'United Kingdom',
    canonicalCountry: 'UK',
    flag: '🇬🇧',
    region: 'Europe & UK',
    pdfPage: 5,
    marketFocus:
      'Biopharma, genomics, cell and gene therapy, clinical research and university research.',
    employers: [
      'AstraZeneca',
      'GSK',
      'Oxford Nanopore',
      'Illumina',
      'Lonza',
      'Thermo Fisher',
      'Charles River',
      'UK universities and research institutes',
    ],
    rolesToSearch: [
      'Research technician',
      'Associate scientist',
      'QC analyst',
      'Clinical trial assistant',
      'Bioinformatics analyst',
      'Research scientist',
    ],
    degreeFit: {
      btech: 'Technician/associate/quality roles.',
      mscMtech: 'Research associate, analyst, CRA-track roles.',
      phd: 'Scientist, postdoc, fellowship roles.',
    },
    salaryBand: 'GBP 25,000–42,000 for many early-career roles',
    localNote:
      'Scientist and specialist posts can be higher. Check skilled-worker sponsorship and current UK immigration thresholds.',
    recommendedPortals: ['Company Career Pages', 'LinkedIn Jobs', 'Nature Careers', 'Science Careers', 'FindAPhD'],
  },
  {
    id: 'germany',
    country: 'Germany',
    canonicalCountry: 'Germany',
    flag: '🇩🇪',
    region: 'Europe & UK',
    pdfPage: 5,
    marketFocus:
      'Biopharma, industrial biotech, diagnostics, automation, vaccines and process engineering.',
    employers: [
      'BioNTech',
      'Bayer',
      'Merck KGaA',
      'Boehringer Ingelheim',
      'Sartorius',
      'Qiagen',
      'Evotec',
      'Miltenyi Biotec',
      'Fraunhofer institutes',
      'Max Planck institutes',
    ],
    rolesToSearch: [
      'Bioprocess/production associate',
      'QC analyst',
      'Research associate',
      'Bioinformatics analyst',
      'Scientist',
    ],
    degreeFit: {
      btech: 'Production, QC, technician and selected support roles.',
      mscMtech: 'R&D, process and bioinformatics.',
      phd: 'Scientist, postdoc and group-leader path.',
    },
    salaryBand: 'EUR 38,000–58,000 for many graduate technical roles',
    localNote:
      'Specialist roles may pay more. German language helps in many workplaces.',
    recommendedPortals: ['EURAXESS', 'Academic Positions', 'Company Career Pages', 'LinkedIn Jobs'],
  },
  {
    id: 'ireland',
    country: 'Ireland',
    canonicalCountry: 'Ireland',
    flag: '🇮🇪',
    region: 'Europe & UK',
    pdfPage: 5,
    marketFocus:
      'Biopharma manufacturing, biologics, quality, regulatory, clinical operations and medical technology.',
    employers: [
      'Regeneron',
      'Pfizer',
      'MSD',
      'AbbVie',
      'Bristol Myers Squibb',
      'Eli Lilly',
      'Amgen',
      'Thermo Fisher',
      'ICON',
      'Charles River',
    ],
    rolesToSearch: [
      'Manufacturing associate',
      'QC analyst',
      'QA specialist',
      'Validation',
      'Process technician',
      'Clinical research',
    ],
    degreeFit: {
      btech: 'Manufacturing/QC/technical operations.',
      mscMtech: 'Process, analytical, clinical and research roles.',
      phd: 'Scientist and advanced R&D.',
    },
    salaryBand: 'EUR 32,000–50,000 for many early-career roles',
    localNote:
      'Location and shift premiums matter across biomanufacturing and GMP operations sites.',
    recommendedPortals: ['Company Career Pages', 'LinkedIn Jobs', 'EURAXESS'],
  },
  {
    id: 'singapore',
    country: 'Singapore',
    canonicalCountry: 'Singapore',
    flag: '🇸🇬',
    region: 'India & Asia-Pacific',
    pdfPage: 6,
    marketFocus:
      'Biomanufacturing, biologics, translational research, diagnostics, pharma and biomedical sciences.',
    employers: [
      'A*STAR institutes',
      'Biopolis research ecosystem',
      'GSK',
      'Novartis',
      'Roche',
      'Sanofi',
      'Thermo Fisher',
      'Lonza',
      'Illumina',
      'Takeda',
    ],
    rolesToSearch: [
      'Research assistant',
      'Research associate',
      'QC/QA',
      'Manufacturing',
      'Bioinformatics',
      'Clinical research',
    ],
    degreeFit: {
      btech: 'Lab/production/quality associate.',
      mscMtech: 'Research associate, analyst, process roles.',
      phd: 'Scientist, postdoc, research fellow.',
    },
    salaryBand: 'SGD 36,000–60,000 for many early-career roles',
    localNote:
      'Work-pass eligibility and employer sponsorship are essential.',
    recommendedPortals: ['Company Career Pages', 'A*STAR Careers', 'LinkedIn Jobs', 'Nature Careers'],
  },
  {
    id: 'canada',
    country: 'Canada',
    canonicalCountry: 'Canada',
    flag: '🇨🇦',
    region: 'North America',
    pdfPage: 6,
    marketFocus:
      'Genomics, biomanufacturing, vaccines, medical research, diagnostics and agricultural biotech.',
    employers: [
      'AbCellera',
      'STEMCELL Technologies',
      'Thermo Fisher',
      'Sanofi',
      'Roche',
      'Amgen',
      'GSK',
      'National Research Council',
      'Canadian universities',
    ],
    rolesToSearch: [
      'Research technician',
      'Lab associate',
      'QC',
      'Clinical research',
      'Bioinformatics analyst',
      'Research scientist',
    ],
    degreeFit: {
      btech: 'Technician, lab, manufacturing, QA/QC.',
      mscMtech: 'Analyst, research associate.',
      phd: 'Scientist, postdoc, research faculty track.',
    },
    salaryBand: 'CAD 42,000–70,000 for many early-career technical roles',
    localNote:
      'Province and employer matter for pay scales and local labour market rules.',
    recommendedPortals: ['Company Career Pages', 'LinkedIn Jobs', 'Science Careers', 'Academic Positions'],
  },
  {
    id: 'australia',
    country: 'Australia',
    canonicalCountry: 'Australia',
    flag: '🇦🇺',
    region: 'India & Asia-Pacific',
    pdfPage: 6,
    marketFocus:
      'Medical research, vaccines, clinical trials, genomics, cell therapy, agricultural and environmental biotech.',
    employers: [
      'CSL',
      'Cochlear',
      'Seqirus',
      'Thermo Fisher',
      'Australian Genome Research Facility',
      'WEHI',
      'Garvan',
      'CSIRO',
      'Australian universities',
    ],
    rolesToSearch: [
      'Research assistant',
      'Lab technician',
      'QC',
      'Clinical trial coordinator',
      'Bioinformatics analyst',
      'Scientist',
    ],
    degreeFit: {
      btech: 'Technician/assistant/quality roles.',
      mscMtech: 'Research assistant/associate, analyst.',
      phd: 'Postdoc, research scientist.',
    },
    salaryBand: 'AUD 55,000–85,000 for many early-career roles',
    localNote:
      'Award rates and university classifications may apply.',
    recommendedPortals: ['Company Career Pages', 'LinkedIn Jobs', 'Nature Careers', 'Academic Positions'],
  },
  {
    id: 'switzerland',
    country: 'Switzerland',
    canonicalCountry: 'Switzerland',
    flag: '🇨🇭',
    region: 'Europe & UK',
    pdfPage: 6,
    marketFocus:
      'High-value pharma, biologics, protein engineering, diagnostics, CRO and precision medicine.',
    employers: [
      'Roche',
      'Novartis',
      'Lonza',
      'CSL Behring',
      'Bachem',
      'Siegfried',
      'Thermo Fisher',
      'ETH Zurich',
      'EPFL',
      'University of Basel',
    ],
    rolesToSearch: [
      'Research associate',
      'QC/QA',
      'Process scientist',
      'Analytical development',
      'Bioinformatics',
      'Scientist',
    ],
    degreeFit: {
      btech: 'Production, QC and technical associate roles.',
      mscMtech: 'Research/process/analytical roles.',
      phd: 'Scientist and postdoc.',
    },
    salaryBand: 'CHF 70,000–100,000 for many graduate technical roles',
    localNote:
      'High living costs and work-permit rules apply.',
    recommendedPortals: ['Company Career Pages', 'EURAXESS', 'Academic Positions', 'LinkedIn Jobs'],
  },
  {
    id: 'netherlands',
    country: 'Netherlands',
    canonicalCountry: 'Netherlands',
    flag: '🇳🇱',
    region: 'Europe & UK',
    pdfPage: 7,
    marketFocus:
      'Biopharma, vaccines, diagnostics, agricultural biotech, synthetic biology and life-science tools.',
    employers: [
      'Genmab',
      'Janssen',
      'MSD',
      'Qiagen',
      'uniQure',
      'NIZO',
      'Wageningen University & Research',
      'Leiden Bio Science Park companies',
    ],
    rolesToSearch: [
      'Research technician',
      'Associate scientist',
      'QC',
      'Process development',
      'Bioinformatics',
      'Clinical research',
    ],
    degreeFit: {
      btech: 'Lab, quality and manufacturing.',
      mscMtech: 'Research associate/analyst.',
      phd: 'Scientist, postdoc, academic roles.',
    },
    salaryBand: 'EUR 35,000–52,000 for many early-career roles',
    localNote:
      'Dutch language may be needed for some operational posts.',
    recommendedPortals: ['EURAXESS', 'Academic Positions', 'Company Career Pages', 'LinkedIn Jobs'],
  },
  {
    id: 'denmark',
    country: 'Denmark',
    canonicalCountry: 'Denmark',
    flag: '🇩🇰',
    region: 'Europe & UK',
    pdfPage: 7,
    marketFocus:
      'Biopharma, enzyme technology, fermentation, insulin/metabolic disease and biologics.',
    employers: [
      'Novo Nordisk',
      'Novonesis',
      'Lundbeck',
      'Leo Pharma',
      'Genmab',
      'Bavarian Nordic',
      'University of Copenhagen',
      'DTU',
    ],
    rolesToSearch: [
      'Fermentation/bioprocess',
      'QC',
      'Research associate',
      'Protein science',
      'Bioinformatics',
      'Clinical research',
    ],
    degreeFit: {
      btech: 'Production/quality/process technician.',
      mscMtech: 'Process, analytical and research roles.',
      phd: 'Scientist, postdoc and advanced R&D.',
    },
    salaryBand: 'DKK 350,000–500,000 for many early-career roles',
    localNote:
      'Collective agreements and pension structure affect total compensation.',
    recommendedPortals: ['Company Career Pages', 'EURAXESS', 'LinkedIn Jobs', 'Academic Positions'],
  },
  {
    id: 'japan',
    country: 'Japan',
    canonicalCountry: 'Japan',
    flag: '🇯🇵',
    region: 'India & Asia-Pacific',
    pdfPage: 7,
    marketFocus:
      'Pharma, regenerative medicine, diagnostics, fermentation, food biotech and precision medicine.',
    employers: [
      'Takeda',
      'Astellas',
      'Daiichi Sankyo',
      'Chugai',
      'Fujifilm',
      'Sysmex',
      'RIKEN',
      'AIST',
      'Japanese universities',
    ],
    rolesToSearch: [
      'Research assistant',
      'QC',
      'Process development',
      'Molecular diagnostics',
      'Bioinformatics',
      'Scientist',
    ],
    degreeFit: {
      btech: 'Production/QC/lab support.',
      mscMtech: 'R&D and analytical roles.',
      phd: 'Scientist, postdoc and academic roles. Japanese language often improves access.',
    },
    salaryBand: 'JPY 3.5–6.0 million for many early-career technical roles',
    localNote:
      'Japanese proficiency is a major advantage and often improves access.',
    recommendedPortals: ['Company Career Pages', 'Nature Careers', 'Science Careers', 'LinkedIn Jobs'],
  },
  {
    id: 'south-korea',
    country: 'South Korea',
    canonicalCountry: 'South Korea',
    flag: '🇰🇷',
    region: 'India & Asia-Pacific',
    pdfPage: 7,
    marketFocus:
      'Biopharma, biosimilars, biologics manufacturing, diagnostics and cell/gene therapy.',
    employers: [
      'Samsung Biologics',
      'Celltrion',
      'SK bioscience',
      'LG Chem',
      'GC Biopharma',
      'Seegene',
      'KRIBB',
      'South Korean universities',
    ],
    rolesToSearch: [
      'Bioprocess associate',
      'QC/QA',
      'Research assistant',
      'Bioinformatics',
      'Analytical development',
    ],
    degreeFit: {
      btech: 'Manufacturing/quality/lab roles.',
      mscMtech: 'Research and process roles.',
      phd: 'Scientist, postdoc and academic positions.',
    },
    salaryBand: 'KRW 32–50 million for many early-career roles',
    localNote:
      'Korean language can be important.',
    recommendedPortals: ['Company Career Pages', 'LinkedIn Jobs', 'Nature Careers'],
  },
  {
    id: 'taiwan',
    country: 'Taiwan',
    canonicalCountry: 'Taiwan',
    flag: '🇹🇼',
    region: 'India & Asia-Pacific',
    pdfPage: 8,
    marketFocus:
      'Semiconductor-adjacent bioengineering, biomedical devices, genomics, pharma, diagnostics and academic research.',
    employers: [
      'Academia Sinica',
      'NHRI',
      'ITRI',
      'TTY Biopharm',
      'ScinoPharm',
      'Medigen',
      'National Taiwan University',
      'NYCU',
      'NTHU',
    ],
    rolesToSearch: [
      'Research assistant',
      'Molecular biology associate',
      'Bioinformatics',
      'QC',
      'Bioprocess',
      'Diagnostics',
    ],
    degreeFit: {
      btech: 'Assistant, QC and technical roles.',
      mscMtech: 'Research associate, analyst, process roles.',
      phd: 'Scientist, postdoc and faculty track.',
    },
    salaryBand: 'TWD 500,000–850,000 for many early-career technical roles',
    localNote:
      'Mandarin can be useful.',
    recommendedPortals: ['Academia Sinica / Institute Pages', 'Company Career Pages', 'LinkedIn Jobs'],
  },
  {
    id: 'france',
    country: 'France',
    canonicalCountry: 'France',
    flag: '🇫🇷',
    region: 'Europe & UK',
    pdfPage: 8,
    marketFocus:
      'Pharma, vaccines, immunology, genomics, industrial biotech and public research.',
    employers: [
      'Sanofi',
      'Servier',
      'Ipsen',
      'bioMérieux',
      'Institut Pasteur',
      'Inserm',
      'CNRS',
      'CEA',
      'French universities',
    ],
    rolesToSearch: [
      'Research engineer/assistant',
      'QC',
      'Clinical research',
      'Bioinformatics',
      'Process development',
      'Scientist',
    ],
    degreeFit: {
      btech: 'Technician and quality roles.',
      mscMtech: 'Engineer/analyst/research associate.',
      phd: 'Researcher, postdoc, scientist.',
    },
    salaryBand: 'EUR 30,000–45,000 for many early-career roles',
    localNote:
      'French is often useful outside international research teams.',
    recommendedPortals: ['EURAXESS', 'Company Career Pages', 'Academic Positions', 'LinkedIn Jobs'],
  },
];

export const OVERSEAS_OFFER_CHECKS: readonly OverseasOfferCheck[] = [
  {
    id: 'work-permit',
    question: 'Is the role eligible for the relevant work permit, and will the employer sponsor it?',
    detail: 'Always confirm sponsorship eligibility in writing before making relocation decisions.',
  },
  {
    id: 'salary-threshold',
    question: 'Does the advertised salary meet current immigration thresholds where applicable?',
    detail: 'Check official skilled-worker and national visa pay thresholds for your destination country.',
  },
  {
    id: 'contract-type',
    question: 'Is the contract permanent, fixed-term, project-funded, postdoctoral or temporary?',
    detail: 'Confirm grant duration, notice period, and renewal terms for research and industry contracts.',
  },
  {
    id: 'benefits-relocation',
    question: 'Are relocation, health insurance, pension, visa fees and annual leave included?',
    detail: 'Compare net take-home pay against local rent, taxes, healthcare, transport, pension, and family costs.',
  },
  {
    id: 'language-registration',
    question: 'Are language, professional registration, background checks or degree recognition required?',
    detail: 'Regulated QC, clinical, or operational posts may require certified degree equivalence or local language fluency.',
  },
  {
    id: 'genuine-location',
    question: 'Is the job genuinely based in the country shown, rather than remote or a third-party recruiter listing?',
    detail: 'Verify the live vacancy directly on the official employer or research institute careers page.',
  },
];

export const DIRECTORY_CONSULTED_SOURCES: readonly string[] = [
  'India Bioeconomy Report 2026, BIRAC: official report (PDF).',
  'Alion biotech jobs country/sector overview, accessed December 2026: alion.io/biotech-jobs.',
  'BioTecNika Global job and country listings: biotecnika.com.',
  'BioTecNika guide to biotechnology jobs abroad: country and employer overview.',
  'Salary examples are cross-checked as broad planning context, not official pay scales; consult the employer’s published vacancy and local salary data.',
];

export function filterInternationalCountries(
  profiles: readonly CountryBiotechProfile[],
  filters: {
    query?: string;
    region?: CountryRegionFilter;
    degreeFocus?: CountryDegreeFilter;
  }
): CountryBiotechProfile[] {
  const region = filters.region || 'all';
  const degree = filters.degreeFocus || 'all';
  const q = (filters.query || '').trim().toLowerCase();

  return profiles.filter((item) => {
    if (region !== 'all' && item.region !== region) {
      return false;
    }

    if (degree === 'btech' && !item.degreeFit.btech.trim()) return false;
    if (degree === 'msc' && !item.degreeFit.mscMtech.trim()) return false;
    if (degree === 'phd' && !item.degreeFit.phd.trim()) return false;

    if (!q) return true;

    const degreeText =
      degree === 'btech'
        ? item.degreeFit.btech
        : degree === 'msc'
          ? item.degreeFit.mscMtech
          : degree === 'phd'
            ? item.degreeFit.phd
            : `${item.degreeFit.btech} ${item.degreeFit.mscMtech} ${item.degreeFit.phd}`;

    const haystack = [
      item.country,
      item.canonicalCountry,
      item.region,
      item.marketFocus,
      item.employers.join(' '),
      item.rolesToSearch.join(' '),
      degreeText,
      item.salaryBand,
      item.localNote,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}

export function buildCountryPortalSearchPath(
  canonicalCountry: string,
  roleQuery: string = 'Biotechnology'
): string {
  const params = new URLSearchParams();
  if (roleQuery.trim()) {
    params.set('q', roleQuery.trim());
  }
  if (canonicalCountry.trim()) {
    params.set('location', canonicalCountry.trim());
  }
  const qs = params.toString();
  return qs ? `/live-job-portal?${qs}` : '/live-job-portal';
}
