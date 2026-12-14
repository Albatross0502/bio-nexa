/**
 * Structured reference data extracted verbatim from:
 * "India Biotechnology Industry & Employment Directory" (Prepared: November 2026)
 * Asset path: /assets/aistudio/India_Biotechnology_Industry_and_Employment_Directory_a375f2a8.pdf
 */

export const INDUSTRY_DIRECTORY_PDF_2026_URL =
  '/assets/aistudio/India_Biotechnology_Industry_and_Employment_Directory_a375f2a8.pdf';

export interface PdfSalaryBandRow {
  role: string;
  indicativeFresherCtc: string;
  aroundFiveToEightYears: string;
}

export const PDF_2026_SALARY_TABLE: PdfSalaryBandRow[] = [
  { role: 'Research Associate', indicativeFresherCtc: '₹3–5 LPA', aroundFiveToEightYears: '₹6–12 LPA' },
  { role: 'Molecular Biology Associate', indicativeFresherCtc: '₹3–6 LPA', aroundFiveToEightYears: '₹7–14 LPA' },
  { role: 'QC Analyst / QA Associate', indicativeFresherCtc: '₹2.8–5.5 LPA', aroundFiveToEightYears: '₹7–14 LPA' },
  { role: 'Production / Bioprocess Associate', indicativeFresherCtc: '₹2.8–5.5 LPA', aroundFiveToEightYears: '₹8–18 LPA' },
  { role: 'Bioinformatics Analyst', indicativeFresherCtc: '₹3.5–7 LPA', aroundFiveToEightYears: '₹10–18 LPA' },
  { role: 'Computational Biologist', indicativeFresherCtc: '₹5–9 LPA', aroundFiveToEightYears: '₹12–25 LPA' },
  { role: 'Genomics / NGS Analyst', indicativeFresherCtc: '₹4–8 LPA', aroundFiveToEightYears: '₹10–20 LPA' },
  { role: 'Clinical Data Associate', indicativeFresherCtc: '₹3–6 LPA', aroundFiveToEightYears: '₹7–14 LPA' },
  { role: 'Clinical Trial Assistant', indicativeFresherCtc: '₹2.8–5 LPA', aroundFiveToEightYears: '₹6–11 LPA' },
  { role: 'Pharmacovigilance Associate', indicativeFresherCtc: '₹3–5 LPA', aroundFiveToEightYears: '₹7–14 LPA' },
  { role: 'Regulatory Affairs Associate', indicativeFresherCtc: '₹3.5–6 LPA', aroundFiveToEightYears: '₹9–18 LPA' },
  { role: 'Medical Writer', indicativeFresherCtc: '₹3–6 LPA', aroundFiveToEightYears: '₹8–16 LPA' },
  { role: 'Food Quality / Microbiology Associate', indicativeFresherCtc: '₹2.8–5.5 LPA', aroundFiveToEightYears: '₹6–12 LPA' },
  { role: 'Plant / Tissue Culture Associate', indicativeFresherCtc: '₹2.8–5.5 LPA', aroundFiveToEightYears: '₹6–12 LPA' },
  { role: 'Application / Technical Support Scientist', indicativeFresherCtc: '₹3.5–8 LPA', aroundFiveToEightYears: '₹9–18 LPA' },
  { role: 'Environmental / Wastewater Associate', indicativeFresherCtc: '₹2.8–6 LPA', aroundFiveToEightYears: '₹6–13 LPA' },
];

export const PDF_2026_CTC_NOTE =
  'CTC may include fixed salary, employer PF, gratuity, insurance, variable pay, bonus and other benefits. In-hand monthly pay is lower than annual CTC divided by 12 in many offers. Compare fixed pay, variable pay, deductions, shifts, transport, bond/contract terms and work location before accepting a role.';

export const PDF_2026_CSIR_REMUNERATION = [
  { role: 'Junior Research Fellow (JRF)', amount: '₹37,000/month' },
  { role: 'Senior Research Fellow (SRF)', amount: '₹42,000/month' },
  { role: 'Research Associate-I (RA-I)', amount: '₹58,000/month' },
  { role: 'Research Associate-II (RA-II)', amount: '₹61,000/month' },
  { role: 'Research Associate-III (RA-III)', amount: '₹67,000/month' },
  { role: 'Project Associate-I', amount: '₹25,000/month + HRA or ₹31,000/month + HRA (eligibility-specific)' },
];

export const PDF_2026_QUALIFICATION_PATHWAYS = [
  {
    qualification: 'BSc Biotechnology / Life Sciences',
    pathways: 'Lab assistant, sample processing, selected QC/production trainee, clinical data support, research project support',
    caution: 'Some roles require MSc, professional registration or a specific subject combination.',
  },
  {
    qualification: 'BTech Biotechnology',
    pathways: 'Selected production, bioprocess, QC/QA, technical support, research assistant, bioinformatics trainee roles',
    caution: 'A BTech does not automatically qualify for every clinical lab, scientist or fellowship post.',
  },
  {
    qualification: 'MSc Biotechnology / Microbiology / Biochemistry',
    pathways: 'Research associate, molecular biology, diagnostics, QC microbiology, genomics and project roles',
    caution: 'Hands-on lab experience and role-specific methods matter.',
  },
  {
    qualification: 'MTech / MSc specialisation',
    pathways: 'Process development, bioprocess, advanced analytics, bioinformatics, specialist R&D',
    caution: "Specialisation should match the employer's work and job description.",
  },
  {
    qualification: 'PhD',
    pathways: 'Scientist, advanced research, principal investigator track, specialist computational or discovery roles',
    caution: 'Many industry jobs do not require a PhD; experience and output are important.',
  },
  {
    qualification: 'Pharmacy / clinical / allied health degrees',
    pathways: 'Pharmacovigilance, regulatory, clinical operations, diagnostics and pharma roles where specified',
    caution: 'Clinical and regulated positions may have statutory eligibility requirements.',
  },
];

export const PDF_2026_VALUED_SKILLS = [
  {
    group: 'Laboratory',
    items: 'PCR/qPCR, electrophoresis, microbiology, aseptic technique, cell culture, media preparation, sample handling and biosafety.',
  },
  {
    group: 'Bioprocess',
    items: 'Fermentation, bioreactor basics, upstream/downstream processing, scale-up, process monitoring and documentation.',
  },
  {
    group: 'Quality',
    items: 'GMP, GLP, SOPs, deviations, CAPA, validation, data integrity, environmental monitoring and audit readiness.',
  },
  {
    group: 'Computational',
    items: 'Python/R, Linux, statistics, databases, NGS pipelines, sequence analysis, variant annotation and reproducible code.',
  },
  {
    group: 'Clinical',
    items: 'ICH-GCP awareness, clinical-trial phases, medical terminology, pharmacovigilance concepts, Excel and accurate documentation.',
  },
  {
    group: 'Professional',
    items: 'Scientific writing, communication, teamwork, attention to detail, presentation and problem-solving.',
  },
];

export const PDF_2026_CAREER_PREP_CHECKLIST = [
  'Choose one target job family before collecting certificates; build relevant depth rather than listing unrelated courses.',
  'Complete a practical project, internship or laboratory placement and describe your own contribution clearly.',
  'Create a role-specific CV with techniques, instruments, software, projects and measurable outcomes.',
  'For bioinformatics, publish a small reproducible portfolio; for lab roles, document methods and quality practices.',
  'Check the degree requirement, work location, shift pattern, contract/permanent status, training period and CTC structure.',
];

export const PDF_2026_GEOGRAPHIC_HUBS = [
  {
    region: 'Bengaluru, Karnataka',
    summary: 'Biotech R&D, genomics, bioinformatics, biologics, CRO/CDMO, life-sciences technology; examples include Biocon, Syngene, MedGenome, Strand, Genotypic and 4baseCare.',
  },
  {
    region: 'Hyderabad, Telangana',
    summary: "Vaccines, biologics, pharma manufacturing, CRO/CDMO, diagnostics and agricultural research; examples include Bharat Biotech, Biological E., Dr. Reddy's, Aurobindo, Aragen, Laurus Bio and ICRISAT.",
  },
  {
    region: 'Pune, Maharashtra',
    summary: 'Vaccines, pharma, research services, bioprocess, industrial biotechnology and life-science suppliers; examples include Serum Institute, Gennova, Syngene operations and Praj.',
  },
  {
    region: 'Mumbai / Navi Mumbai / Thane, Maharashtra',
    summary: 'Pharma headquarters, diagnostics, life-science suppliers, biopharma and corporate/regulatory functions; examples include Sun Pharma, Cipla, Reliance Life Sciences, Metropolis and Advanced Enzyme.',
  },
  {
    region: 'Ahmedabad / Vadodara, Gujarat',
    summary: 'Pharma, vaccines, clinical research, diagnostics, agrochemicals and manufacturing; examples include Zydus, Intas, Alembic, Torrent, Veeda, Lambda and Cliantha.',
  },
  {
    region: 'Delhi NCR / Gurugram / Faridabad',
    summary: 'Clinical research, diagnostics, life-science services, research institutes, corporate operations and biotech startups; examples include IQVIA, CORE Diagnostics, Indegene, THSTI, NII and CSIR-IGIB.',
  },
  {
    region: 'Chennai / Coimbatore, Tamil Nadu',
    summary: 'Diagnostics, pharma, food, medical technology, research and industrial biotechnology; examples include Neuberg, Xcode Life, VA Tech WABAG and Hatsun.',
  },
  {
    region: 'Kochi / Thiruvananthapuram, Kerala',
    summary: 'Diagnostics, life-science startups, fermentation/food and research; examples include Agappe, SciGenom and regional research institutions.',
  },
  {
    region: 'Lucknow / Kanpur, Uttar Pradesh',
    summary: 'Pharma, public research and academic biotechnology; examples include CSIR-CDRI and university/research ecosystems.',
  },
  {
    region: 'Bhopal / Indore, Madhya Pradesh',
    summary: 'Molecular diagnostics, pharma, agricultural research and academic life sciences; examples include 3B BlackBio and regional research institutions.',
  },
  {
    region: 'Anand / Vadodara, Gujarat',
    summary: 'Dairy science, food biotechnology, veterinary vaccines and agricultural inputs; examples include Amul, Hester and regional dairy research.',
  },
  {
    region: 'Nagpur / Pune, Maharashtra',
    summary: 'Environmental biotechnology, agricultural research, vaccines and pharmaceutical services; examples include CSIR-NEERI and ICAR-linked institutions.',
  },
];

export const PDF_2026_STATE_STARTUP_ACTIVITY = [
  { state: 'Maharashtra', newStartups2025: 235 },
  { state: 'Karnataka', newStartups2025: 218 },
  { state: 'Telangana', newStartups2025: 190 },
  { state: 'Delhi', newStartups2025: 160 },
  { state: 'Uttar Pradesh', newStartups2025: 154 },
  { state: 'Gujarat', newStartups2025: 122 },
  { state: 'Tamil Nadu', newStartups2025: 112 },
];

export const PDF_2026_JOB_FAMILY_MAP = [
  {
    workArea: 'R&D / molecular biology',
    typicalTasks: 'Design experiments, prepare samples, run assays, analyse results and maintain records',
    usefulSkills: 'PCR, electrophoresis, cell culture, microbiology, lab notebooks',
  },
  {
    workArea: 'Manufacturing / production',
    typicalTasks: 'Run or support production processes, monitor batches, follow SOPs and maintain cleanroom practices',
    usefulSkills: 'GMP, aseptic processing, fermentation, bioreactors, batch records',
  },
  {
    workArea: 'QC / analytical testing',
    typicalTasks: 'Test raw materials, in-process samples and finished products; record and investigate results',
    usefulSkills: 'HPLC/UV-Vis where relevant, microbiology, method basics, data integrity',
  },
  {
    workArea: 'QA / compliance',
    typicalTasks: 'Review documentation, deviations, CAPA, training, validation and audit readiness',
    usefulSkills: 'GMP/GLP, SOPs, change control, documentation',
  },
  {
    workArea: 'Clinical research / safety',
    typicalTasks: 'Support trial sites, manage trial data, process safety reports and prepare documents',
    usefulSkills: 'ICH-GCP, Excel, medical terminology, attention to detail',
  },
  {
    workArea: 'Diagnostics / genomics',
    typicalTasks: 'Process samples, run molecular workflows, analyse sequence or test results',
    usefulSkills: 'PCR/qPCR, NGS workflows, biosafety, QC, data interpretation',
  },
  {
    workArea: 'Bioinformatics',
    typicalTasks: 'Analyse sequence and omics data, annotate variants and produce reproducible reports',
    usefulSkills: 'Python/R, Linux, statistics, databases, NGS',
  },
  {
    workArea: 'Applications / technical support',
    typicalTasks: 'Demonstrate instruments, train users, troubleshoot and support scientific customers',
    usefulSkills: 'Instrument knowledge, communication, presentations, travel readiness',
  },
  {
    workArea: 'Agriculture / food / environment',
    typicalTasks: 'Support plant, seed, food safety, fermentation or wastewater processes',
    usefulSkills: 'Tissue culture, microbiology, HACCP, field trials, process monitoring',
  },
];

export const PDF_2026_ELIGIBILITY_CAUTIONS = [
  'A BTech Biotechnology degree is accepted for some roles but not all clinical laboratory, medical, regulated, scientist or fellowship positions.',
  'Clinical laboratory roles can have specific degree, registration or experience requirements. Do not assume a general biotechnology degree qualifies for every diagnostic job.',
  'Government project roles are governed by the exact funding scheme and advertisement, including degree, subject, age, NET/GATE or other national-test conditions.',
  'Research Associate, Scientist and specialist roles may require postgraduate qualifications, research experience or a PhD.',
  'For food businesses, specific roles may require Food Technology, Dairy Technology, Microbiology or other qualifications; check employer criteria.',
];
