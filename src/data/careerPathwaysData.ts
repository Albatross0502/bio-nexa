export interface CareerDomainPathway {
  id: string;
  domain: string;
  tagline: string;
  description: string;
  requiredQualifications: string[];
  essentialSkills: string[];
  recommendedCourses: string[];
  relevantJobTitles: string[];
  higherEducationOptions: string[];
  researchPathways: string[];
  industryApplications: string[];
  explorerSectorId?: string;
}

export const CAREER_PATHWAYS_DISCLAIMER =
  'BIO-INEXA provides career pathway information strictly for educational planning. Actual eligibility, hiring criteria, and compensation vary by employer and region; BIO-INEXA does not guarantee job placement or salary outcomes.';

export const CAREER_DOMAIN_PATHWAYS: CareerDomainPathway[] = [
  {
    id: 'research-and-development',
    domain: 'Research and Development',
    tagline: 'Experimental discovery across wet labs, assay development, and translational science',
    description:
      'R&D teams investigate biological mechanisms, design experimental assays, validate therapeutic targets, and transition laboratory prototypes into scalable biotechnology processes.',
    requiredQualifications: ['B.Sc / B.Tech Biotechnology', 'M.Sc / M.Tech Life Sciences or Molecular Biology', 'Ph.D. for Principal Scientist roles'],
    essentialSkills: ['PCR & qPCR', 'Molecular Cloning', 'Cell Culture', 'Experimental Design', 'Data Analysis & ELN Documentation'],
    recommendedCourses: ['Biotechnology Fundamentals', 'Molecular Biology', 'Genetic Engineering'],
    relevantJobTitles: ['Research Assistant', 'Junior Research Fellow', 'Research Associate', 'R&D Scientist'],
    higherEducationOptions: ['M.Sc / M.Tech Biotechnology', 'Ph.D. in Molecular or Cell Biology', 'Postdoctoral Research Fellowship'],
    researchPathways: ['CSIR-NET / GATE / DBT-BET JRF Track', 'Translational Drug Discovery Labs', 'CRISPR Functional Genomics'],
    industryApplications: ['Biologic target validation', 'Assay optimization', 'Enzyme & strain engineering'],
  },
  {
    id: 'pharmaceutical-industry',
    domain: 'Pharmaceutical Industry',
    tagline: 'Drug formulation, QA/QC compliance, analytical validation, and regulatory affairs',
    description:
      'Pharmaceutical companies hire life-science graduates across analytical quality control, GMP quality assurance, stability testing, microbiology labs, and regulatory dossier compilation.',
    requiredQualifications: ['B.Sc / M.Sc Biotechnology, Microbiology, or Biochemistry', 'B.Pharm / M.Pharm', 'PG Diploma in Regulatory Affairs or QA/QC'],
    essentialSkills: ['HPLC / GC Analytical Testing', 'GMP / GLP / SOP Compliance', 'Microbial Limit & Sterility Testing', 'Regulatory Documentation (CDSCO / USFDA)'],
    recommendedCourses: ['Biochemistry', 'Microbiology', 'Protein Chemistry'],
    relevantJobTitles: ['Quality Control Analyst', 'Quality Assurance Executive', 'Microbiologist', 'Regulatory Affairs Specialist'],
    higherEducationOptions: ['M.Sc Analytical / Pharmaceutical Chemistry', 'M.Pharm Quality Assurance', 'PG Diploma in Regulatory Affairs'],
    researchPathways: ['Formulation & Drug Delivery R&D', 'Pharmacokinetics & Bioequivalence', 'Biosimilar Analytical Characterization'],
    industryApplications: ['Sterile injectable QC', 'Batch release QA auditing', 'Active pharmaceutical ingredient testing'],
  },
  {
    id: 'biotechnology-industry',
    domain: 'Biotechnology Industry',
    tagline: 'Biomanufacturing, upstream fermentation, downstream purification, and biologics',
    description:
      'Biotech enterprises manufacture vaccines, monoclonal antibodies, recombinant enzymes, and biosimilars through controlled bioreactor cultivation and chromatographic purification.',
    requiredQualifications: ['B.Tech / M.Tech Bioprocess Engineering or Biotechnology', 'M.Sc Industrial Biotechnology / Microbiology'],
    essentialSkills: ['Upstream Bioreactor Operation', 'Downstream Chromatography (AKTA)', 'TFF & Ultrafiltration', 'Process Validation & Scale-Up'],
    recommendedCourses: ['Industrial Biotechnology', 'Protein Chemistry', 'Genetic Engineering'],
    relevantJobTitles: ['Bioprocess Engineer', 'Upstream / Downstream Executive', 'Process Development Scientist', 'Biomanufacturing Specialist'],
    higherEducationOptions: ['M.Tech Bioprocess Engineering', 'MS Biochemical Engineering', 'Industrial Biotech Certification'],
    researchPathways: ['Continuous Bioprocessing', 'Mammalian CHO Cell Line Engineering', 'Single-Use Bioreactor Optimization'],
    industryApplications: ['Recombinant vaccine manufacturing', 'Monoclonal antibody production', 'Industrial enzyme fermentation'],
  },
  {
    id: 'healthcare',
    domain: 'Healthcare',
    tagline: 'Translational therapeutics, immunology, regenerative medicine, and hospital biotech',
    description:
      'Healthcare biotechnology connects molecular medicine with patient care through vaccine technologies, immunotherapy, cell and gene therapy, and hospital laboratory support.',
    requiredQualifications: ['B.Sc / M.Sc Medical Biotechnology or Biomedical Sciences', 'M.Sc Immunology / Human Genetics', 'Ph.D. Biomedical Research'],
    essentialSkills: ['Immunological Assays (ELISA, Flow Cytometry)', 'Biosafety (BSL-2) Protocols', 'Biomedical Ethics', 'Patient Sample Handling'],
    recommendedCourses: ['Medical Biotechnology', 'Immunology', 'Cell Biology'],
    relevantJobTitles: ['Medical Biotechnology Specialist', 'Biomedical Scientist', 'Application Scientist', 'Genetic Counselor (with specialization)'],
    higherEducationOptions: ['M.Sc Medical Biotechnology', 'M.Sc Genetic Counseling', 'Ph.D. Translational Medicine'],
    researchPathways: ['mRNA & Next-Gen Vaccines', 'CAR-T & Cell Therapy Engineering', 'Biomarker-Guided Oncology'],
    industryApplications: ['Therapeutic antibody platforms', 'Hospital immunology labs', 'Regenerative tissue therapies'],
  },
  {
    id: 'diagnostics',
    domain: 'Diagnostics',
    tagline: 'Molecular diagnostics, clinical pathology, NGS panels, and point-of-care testing',
    description:
      'Diagnostic laboratories and IVD manufacturers rely on molecular biologists and microbiologists to run RT-PCR, ELISA, Sanger/NGS sequencing panels, and quality-accredited clinical testing.',
    requiredQualifications: ['B.Sc / M.Sc Microbiology, Biotechnology, or Molecular Biology', 'DMLT / B.Sc MLT for clinical sign-off tracks'],
    essentialSkills: ['RT-PCR & Nucleic Acid Extraction', 'ELISA & Immunoassays', 'NABL / ISO 15189 Lab Quality Systems', 'NGS Clinical Variant Calling'],
    recommendedCourses: ['Molecular Biology', 'Immunology', 'Genomics'],
    relevantJobTitles: ['Molecular Diagnostics Technologist', 'Lab Technician', 'Clinical Microbiologist', 'IVD Assay Developer'],
    higherEducationOptions: ['M.Sc Clinical Microbiology / Molecular Diagnostics', 'PG Diploma in Medical Lab Technology'],
    researchPathways: ['Point-of-Care Biosensors & CRISPR Diagnostics', 'Liquid Biopsy Assays', 'Antimicrobial Resistance Surveillance'],
    industryApplications: ['Infectious disease molecular testing', 'Oncology genomic panels', 'In-vitro diagnostic kit validation'],
  },
  {
    id: 'agriculture-biotechnology',
    domain: 'Agriculture Biotechnology',
    tagline: 'Crop improvement, plant tissue culture, biofertilizers, and stress-resilient seeds',
    description:
      'Agri-biotech scientists apply plant tissue culture, marker-assisted breeding, genome editing, and microbial bio-inputs to improve crop yield, nutrition, and climate resilience.',
    requiredQualifications: ['B.Sc / M.Sc Plant Biotechnology, Agriculture, or Botany', 'Ph.D. Genetics & Plant Breeding'],
    essentialSkills: ['Plant Tissue Culture & Micropropagation', 'Marker-Assisted Selection (MAS)', 'Agrobacterium Transformation', 'Greenhouse & Field Trial Analysis'],
    recommendedCourses: ['Plant Biotechnology', 'Genetics', 'Microbiology'],
    relevantJobTitles: ['Plant Tissue Culture Scientist', 'Molecular Breeder', 'Agri-Biotech Research Associate', 'Seed Quality Analyst'],
    higherEducationOptions: ['M.Sc Plant Biotechnology / Agricultural Biotechnology', 'ICAR-JRF / SRF & Ph.D. Plant Sciences'],
    researchPathways: ['CRISPR Drought-Tolerant Crops', 'Soil Microbiome & Biofertilizers', 'Plant Pathogen Resistance Genetics'],
    industryApplications: ['Commercial tissue culture nurseries', 'Hybrid seed R&D', 'Microbial biopesticides'],
  },
  {
    id: 'bioinformatics',
    domain: 'Bioinformatics',
    tagline: 'Computational genomics, sequence analysis, structural modeling, and biological data science',
    description:
      'Bioinformaticians build reproducible computational pipelines for NGS genomics, RNA-Seq transcriptomics, protein structure prediction, and machine learning in drug discovery.',
    requiredQualifications: ['B.Tech / M.Sc Bioinformatics, Computational Biology, or Biotechnology + Coding', 'Ph.D. Computational Biology'],
    essentialSkills: ['Python & R (Bioconductor)', 'Linux / Bash Scripting', 'NGS Pipelines (RNA-Seq, Variant Calling)', 'BLAST, Sequence Alignment & Molecular Docking'],
    recommendedCourses: ['Bioinformatics', 'Genomics', 'Proteomics'],
    relevantJobTitles: ['Bioinformatics Analyst', 'Computational Biologist', 'Genomic Data Scientist', 'NGS Pipeline Engineer'],
    higherEducationOptions: ['M.Sc / M.Tech Bioinformatics', 'MS Computational Biology & Data Science', 'Ph.D. Systems Biology'],
    researchPathways: ['Single-Cell Multi-Omics Analysis', 'AI-Driven Protein Folding & Drug Design', 'Population & Metagenomics'],
    industryApplications: ['Clinical NGS bioinformatics', 'In-silico drug screening', 'Multi-omics biomarker pipelines'],
  },
  {
    id: 'academia',
    domain: 'Academia',
    tagline: 'University teaching, doctoral fellowships, postdoctoral research, and lab mentorship',
    description:
      'Academic pathways combine foundational biological research with undergraduate and postgraduate teaching, grant writing, peer-reviewed publishing, and laboratory supervision.',
    requiredQualifications: ['M.Sc / M.Tech with CSIR-UGC NET / GATE / DBT-BET', 'Ph.D. in Life Sciences / Biotechnology', 'Postdoctoral experience for faculty roles'],
    essentialSkills: ['Grant & Manuscript Writing', 'Experimental Research Methodology', 'Scientific Presentation & Teaching', 'Biostatistics'],
    recommendedCourses: ['Molecular Biology', 'Cell Biology', 'Biochemistry'],
    relevantJobTitles: ['Junior Research Fellow', 'Senior Research Fellow', 'Assistant Professor', 'Postdoctoral Fellow'],
    higherEducationOptions: ['Ph.D. (IISc, IITs, IISERs, Central Universities, Abroad)', 'International Postdoctoral Fellowships (Marie Curie, EMBO, NIH)'],
    researchPathways: ['Fundamental Cell & Molecular Biology', 'Structural Biology & Proteomics', 'Interdisciplinary Bioengineering'],
    industryApplications: ['University-industry technology transfer', 'Patent licensing & academic spinouts', 'National curriculum development'],
  },
  {
    id: 'government-research-institutes',
    domain: 'Government Research Institutes',
    tagline: 'Public-sector research across CSIR, DBT/BRIC, ICMR, ICAR, DST, and BARC laboratories',
    description:
      'National research institutes fund mission-oriented scientific projects via Project Associate, JRF/SRF, Technical Officer, and Scientist-B/C cadres across India and partner global agencies.',
    requiredQualifications: ['B.Sc / M.Sc / M.Tech Life Sciences (Project roles)', 'CSIR-NET / GATE / ICMR-JRF / DBT-JRF / ICAR-NET', 'Ph.D. for Scientist positions'],
    essentialSkills: ['Public-Lab Project Execution', 'Wet-Lab or Computational Research', 'Technical Reporting & SOPs', 'Competitive National Exam Readiness'],
    recommendedCourses: ['Biotechnology Fundamentals', 'Genomics', 'Proteomics'],
    relevantJobTitles: ['Project Associate', 'Project Assistant', 'Junior Research Fellow', 'Scientist B / Technical Officer'],
    higherEducationOptions: ['Integrated Ph.D. at IISc / IISER / TIFR-NCBS', 'AcSIR Ph.D. at CSIR Labs', 'DBT / ICMR National Fellowships'],
    researchPathways: ['National Genomics & Rare Disease Consortia', 'Public Health Virology & Vaccines', 'Sustainable Agriculture & Bioenergy Missions'],
    industryApplications: ['Public bio-repositories & reference standards', 'Technology transfer to domestic biotech startups', 'National biosafety & policy support'],
  },
  {
    id: 'clinical-research',
    domain: 'Clinical Research',
    tagline: 'Clinical trial operations, ICH-GCP monitoring, pharmacovigilance, and clinical data',
    description:
      'Clinical research organizations (CROs) and sponsors manage Phase I–IV human trials, ensuring patient safety, ethical protocol adherence, adverse event reporting, and validated clinical datasets.',
    requiredQualifications: ['B.Sc / M.Sc Life Sciences, Biotechnology, or Pharmacy', 'PG Diploma / M.Sc in Clinical Research'],
    essentialSkills: ['ICH-GCP & NDCT Rules', 'Clinical Trial Coordination (CRF / eTMF)', 'Pharmacovigilance & MedDRA Coding', 'Clinical Data Management (CDM)'],
    recommendedCourses: ['Medical Biotechnology', 'Immunology', 'Biochemistry'],
    relevantJobTitles: ['Clinical Research Associate', 'Clinical Research Coordinator', 'Pharmacovigilance Associate', 'Clinical Data Manager'],
    higherEducationOptions: ['PG Diploma / M.Sc Clinical Research', 'M.Sc Pharmacovigilance & Regulatory Science'],
    researchPathways: ['Decentralized & Adaptive Clinical Trials', 'Real-World Evidence (RWE) Analytics', 'Oncology & Biologics Trial Operations'],
    industryApplications: ['Global CRO trial monitoring', 'Drug safety & adverse event reporting', 'Regulatory clinical study submissions'],
  },
];
