import type {
  ApplicationCalendarEntry,
  CourseToScholarshipRoute,
  DocumentChecklistItem,
  EligibilityGuideSection,
  MastersCourseRecord,
  PriorityShortlistEntry,
  ScholarshipDirectoryRecord,
} from '../types/scholarshipDirectory';

export const SCHOLARSHIP_DIRECTORY_LAST_VERIFIED = '11 December 2026';

export const UNAVAILABLE_INFO_TEXT =
  'Information not currently available – Check Official Website.';

export const SCHOLARSHIP_GUIDE_PDF_URL =
  '/assets/aistudio/Biotechnology_Scholarships_India_and_Abroad_Guide_1f821a57.pdf';

export const SCHOLARSHIP_FUNDING_TERMS_NOTE =
  'Fully funded normally means tuition plus living support and possibly insurance/travel. A tuition waiver or one-time grant is not necessarily enough to cover living expenses.';

export const SCHOLARSHIP_PLANNING_NOTE =
  "For a student completing a four-year BTech Biotechnology programme in 2028, the main application period for a 2028 Master's intake is likely to fall during 2027. Confirm the exact graduation date and whether each scholarship accepts final-year applicants.";

export const SCHOLARSHIP_DISCLAIMER_TEXT =
  'Scholarship rules, benefits, eligible courses and deadlines change. This guide is a planning reference, not a guarantee of admission or funding. The latest official call and university admission notice take precedence. Confirm exact eligibility, duration, renewal, fee coverage, stipend payment and visa requirements before making financial commitments.';

export const SCHOLARSHIP_CURRENT_DATE_ALERT =
  'Current date alert (11 December 2026): PM-USP CSSS fresh applications are listed on NSP through 31 December 2026, but the first-year entry conditions are important. Do not apply as a fresh applicant if already beyond the permitted entry year.';

/**
 * Complete 27-entry Scholarship Directory (10 Indian + 17 International)
 * Preserving exact figures, dates, statuses, and official portals from the uploaded 7-page guide.
 */
export const SCHOLARSHIP_DIRECTORY_ITEMS: ScholarshipDirectoryRecord[] = [
  // =========================================================================
  // A. INDIAN SCHOLARSHIPS (10 Schemes)
  // =========================================================================
  {
    id: 'sch-in-pm-usp-csss',
    slug: 'pm-usp-central-sector-scheme-csss',
    name: 'PM-USP Central Sector Scheme (CSSS)',
    country: 'India',
    region: 'India',
    category: 'Indian Scholarships',
    fundingType: 'Annual Scholarship',
    fundingTier: 'partially_funded',
    fundingAmount: '₹12,000/year (first 3 UG years); ₹20,000/year (later eligible years)',
    eligibleDegreeLevels: ['Undergraduate', "Master's / Later Eligible Years"],
    eligibilitySummary:
      'Fresh applicants generally above 80th percentile in Class XII in their board/stream; regular recognised course; family income up to ₹4.5 lakh/year; no other scholarship/fee reimbursement.',
    applicationPeriod: '2026–27 fresh deadline listed on NSP as 31 Dec 2026',
    applicationStatus: 'Open (Check Entry Rules)',
    applicationYears: ['2026–27'],
    officialWebsite:
      'https://www.education.gov.in/sites/upload_files/mhrd/files/upload_document/FAQs_PM_USP2526.pdf',
    officialPortalLabel: 'PM-USP CSSS Official FAQ / NSP',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Central Sector Scheme of Scholarship for College and University Students (PM-USP CSSS) providing annual financial support under Indian government scheme rules for meritorious students in regular recognised courses.',
    fundingDetails:
      '₹12,000/year for the first 3 undergraduate years and ₹20,000/year for later eligible years under scheme rules. Partial annual support rather than full tuition and living coverage.',
    eligibilityRequirements: [
      'Fresh applicants generally above 80th percentile in Class XII in their board/stream.',
      'Enrolled in a regular recognised course.',
      'Family income up to ₹4.5 lakh/year.',
      'Must not be availing any other scholarship or fee reimbursement.',
      'Fresh entry is normally at UG entry; a student already in 5th semester is unlikely to qualify as a new applicant.',
    ],
    eligibleCourses: 'Regular recognised undergraduate and eligible continuation courses under PM-USP CSSS rules.',
    degreeRequirements: 'Class XII board/stream merit entry into a regular recognised undergraduate course.',
    academicRequirements:
      'Generally above 80th percentile in Class XII in the relevant board/stream for fresh entry.',
    englishRequirements: UNAVAILABLE_INFO_TEXT,
    requiredDocuments: [
      'Class XII marksheet / academic transcripts',
      'Family income certificate (up to ₹4.5 lakh/year threshold)',
      'Institution verification / enrolment proof',
      'Category / domicile / disability certificates (where relevant)',
    ],
    applicationProcedure:
      'Apply through the National Scholarship Portal (NSP) at https://scholarships.gov.in/All-Scholarships and complete institute verification. Refer to the official PM-USP CSSS FAQ for scheme rules.',
    applicationDeadlines:
      'NSP lists 31 December 2026 as the 2026–27 fresh application deadline. Do not apply as a fresh applicant if already beyond the permitted entry year.',
    renewalConditions:
      'Existing awardees may renew under scheme rules. Fresh entry is normally restricted to UG entry year.',
    importantNotes: [
      'Current date alert (11 December 2026): PM-USP CSSS fresh applications are listed on NSP through 31 December 2026, but first-year entry conditions apply.',
      'A student already in 5th semester is unlikely to qualify as a new applicant; existing beneficiaries may renew.',
      'National Scholarship Portal active schemes: https://scholarships.gov.in/All-Scholarships',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['PM-USP', 'CSSS', 'Central Sector Scheme', 'NSP', 'India', 'UG', 'BTech'],
  },
  {
    id: 'sch-in-aicte-pragati',
    slug: 'aicte-pragati-for-girls',
    name: 'AICTE Pragati for Girls',
    country: 'India',
    region: 'India',
    category: 'Indian Scholarships',
    fundingType: 'Annual Scholarship',
    fundingTier: 'partially_funded',
    fundingAmount: '₹50,000/year',
    eligibleDegreeLevels: ['Undergraduate'],
    eligibilitySummary:
      'Girl student in 1st year of an AICTE-approved technical degree or 2nd year via lateral entry; family income below ₹8 lakh/year; maximum two girls per family.',
    applicationPeriod: 'Check active call on AICTE / National Scholarship Portal',
    applicationStatus: 'Check Official Portal',
    applicationYears: ['2026–27'],
    officialWebsite: 'https://www.aicte-india.org/schemes/students-development-schemes',
    officialPortalLabel: 'AICTE Student Development Schemes',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'AICTE scholarship supporting female students admitted to AICTE-approved technical degree programmes in India.',
    fundingDetails:
      '₹50,000/year financial assistance under current AICTE Pragati scheme rules. Partial annual support.',
    eligibilityRequirements: [
      'Girl student admitted in 1st year of an AICTE-approved technical degree OR 2nd year via lateral entry.',
      'Annual family income below ₹8 lakh/year.',
      'Maximum two girl children per family.',
      'New award is entry-year based; a student already in 3rd year normally cannot start a fresh award.',
    ],
    eligibleCourses: 'AICTE-approved technical degree programmes (including eligible BTech Biotechnology programmes at AICTE-approved institutions).',
    degreeRequirements: '1st year of an AICTE-approved technical degree or 2nd year via lateral entry.',
    academicRequirements: UNAVAILABLE_INFO_TEXT,
    englishRequirements: UNAVAILABLE_INFO_TEXT,
    requiredDocuments: [
      'Admission / enrolment proof in an AICTE-approved technical degree',
      'Family income certificate (below ₹8 lakh/year)',
      'Academic transcripts / marksheets',
      'Category / domicile documents where required by NSP/AICTE',
    ],
    applicationProcedure:
      'Verify active call and submit via AICTE / National Scholarship Portal (NSP) following institute verification steps.',
    applicationDeadlines: UNAVAILABLE_INFO_TEXT,
    renewalConditions:
      'New award is entry-year based; a student already in 3rd year normally cannot start a fresh award, but an existing beneficiary may renew.',
    importantNotes: [
      'Confirm institution AICTE approval and active NSP call before applying.',
      'Existing beneficiaries may renew according to scheme conditions.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['AICTE', 'Pragati', 'Girls', 'BTech', 'technical degree', 'India'],
  },
  {
    id: 'sch-in-aicte-saksham',
    slug: 'aicte-saksham',
    name: 'AICTE Saksham',
    country: 'India',
    region: 'India',
    category: 'Indian Scholarships',
    fundingType: 'Annual Scholarship',
    fundingTier: 'partially_funded',
    fundingAmount: 'Financial support under current scheme (verify current amount on AICTE/NSP)',
    eligibleDegreeLevels: ['Undergraduate'],
    eligibilitySummary:
      'Students with benchmark disabilities in eligible AICTE-approved technical programmes; disability, income and admission-year rules apply.',
    applicationPeriod: 'Verify active call on AICTE / NSP',
    applicationStatus: 'Check Official Portal',
    applicationYears: ['2026–27'],
    officialWebsite: 'https://www.aicte-india.org/schemes/students-development-schemes',
    officialPortalLabel: 'AICTE Student Development Schemes',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'AICTE Saksham Scholarship Scheme designed to support specially-abled students with benchmark disabilities pursuing AICTE-approved technical programmes.',
    fundingDetails:
      'Financial support under current AICTE Saksham scheme rules. Verify the current amount and active call directly on AICTE/NSP.',
    eligibilityRequirements: [
      'Students with benchmark disabilities enrolled in eligible AICTE-approved technical programmes.',
      'Disability percentage, family income, and admission-year rules apply as per current AICTE/NSP notice.',
    ],
    eligibleCourses: 'Eligible AICTE-approved technical degree/diploma programmes.',
    degreeRequirements: 'Admission in an eligible AICTE-approved technical programme subject to admission-year rules.',
    academicRequirements: UNAVAILABLE_INFO_TEXT,
    englishRequirements: UNAVAILABLE_INFO_TEXT,
    requiredDocuments: [
      'Valid benchmark disability certificate in official format',
      'Family income certificate',
      'Academic transcripts and admission proof in AICTE-approved programme',
    ],
    applicationProcedure:
      'Check the active scheme notification on the AICTE portal and apply through the National Scholarship Portal (NSP).',
    applicationDeadlines: UNAVAILABLE_INFO_TEXT,
    renewalConditions: UNAVAILABLE_INFO_TEXT,
    importantNotes: [
      'Verify current financial support amount, disability threshold, income limit, and active call on AICTE/NSP.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['AICTE', 'Saksham', 'disability', 'technical', 'India'],
  },
  {
    id: 'sch-in-state-post-matric',
    slug: 'state-post-matric-fee-reimbursement',
    name: 'State Post-Matric / Fee Reimbursement Schemes',
    country: 'India',
    region: 'India',
    category: 'Indian Scholarships',
    fundingType: 'Tuition Reimbursement & Maintenance Allowance',
    fundingTier: 'partially_funded',
    fundingAmount: 'Varies by state (may include tuition reimbursement and maintenance allowance)',
    eligibleDegreeLevels: ['Undergraduate', "Master's", 'PhD / Research'],
    eligibilitySummary:
      'Depends on domicile, category, family income, course and institution recognition. Apply through the relevant state portal or NSP if listed.',
    applicationPeriod: 'Varies by state scholarship portal or NSP schedule',
    applicationStatus: 'Varies by Region / Institution',
    applicationYears: ['2026–27'],
    officialWebsite: 'https://scholarships.gov.in/All-Scholarships',
    officialPortalLabel: 'National Scholarship Portal (NSP)',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'State-level post-matric scholarships and fee reimbursement schemes across Indian states supporting eligible domiciled students in recognised post-matric and higher education programmes.',
    fundingDetails:
      'May include tuition reimbursement and maintenance allowance depending on state scheme rules, category, and course.',
    eligibilityRequirements: [
      'Depends on state domicile, category, family income, course, and institution recognition.',
      'Important: Studying in a state does not automatically make a student domiciled there.',
    ],
    eligibleCourses: 'Recognised post-matric, undergraduate, postgraduate, and technical courses as notified by the respective state.',
    degreeRequirements: 'Enrolment in a recognised post-matric / higher education course as permitted by the domicile state scheme.',
    academicRequirements: UNAVAILABLE_INFO_TEXT,
    englishRequirements: UNAVAILABLE_INFO_TEXT,
    requiredDocuments: [
      'State domicile certificate (official format, current validity)',
      'Category certificate (where applicable)',
      'Family income certificate',
      'Fee receipt, marksheets, and institute verification documents',
    ],
    applicationProcedure:
      'Apply through the relevant domicile state scholarship portal, or through the National Scholarship Portal (NSP) if the state scheme is listed there.',
    applicationDeadlines: UNAVAILABLE_INFO_TEXT,
    renewalConditions: UNAVAILABLE_INFO_TEXT,
    importantNotes: [
      'Studying in a state does not automatically make a student domiciled there; verify home-state domicile eligibility.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['State', 'Post-Matric', 'Fee Reimbursement', 'Domicile', 'NSP', 'India'],
  },
  {
    id: 'sch-in-nsp-welfare',
    slug: 'national-scholarship-portal-welfare-schemes',
    name: 'National Scholarship Portal (NSP) Welfare Schemes',
    country: 'India',
    region: 'India',
    category: 'Indian Scholarships',
    fundingType: 'Government Welfare Scholarships',
    fundingTier: 'partially_funded',
    fundingAmount: 'Amounts and eligible courses vary by individual scheme',
    eligibleDegreeLevels: ['Undergraduate', "Master's", 'PhD / Research'],
    eligibilitySummary:
      'Various central and state schemes for eligible SC, ST, OBC, EBC, DNT, minority, disability and other groups; each scheme has separate conditions.',
    applicationPeriod: 'Check active scheme timelines on National Scholarship Portal',
    applicationStatus: 'Check Official Portal',
    applicationYears: ['2026–27'],
    officialWebsite: 'https://scholarships.gov.in/All-Scholarships',
    officialPortalLabel: 'National Scholarship Portal – Active Schemes',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Umbrella portal hosting central ministry and state welfare scholarships for eligible SC, ST, OBC, EBC, DNT, minority, disability, and other designated student categories.',
    fundingDetails:
      'Amounts, coverage, and eligible courses vary across individual NSP schemes. Confirm exact benefits in the active scheme guidelines.',
    eligibilityRequirements: [
      'Targeted at eligible SC, ST, OBC, EBC, DNT, minority, disability, and other specified groups.',
      'Each individual scheme carries separate income, merit, institution, and course conditions.',
      'NSP One-Time Registration (OTR) is required.',
    ],
    eligibleCourses: 'Varies by individual NSP scheme guidelines.',
    degreeRequirements: 'Depends on the specific central or state NSP scheme.',
    academicRequirements: UNAVAILABLE_INFO_TEXT,
    englishRequirements: UNAVAILABLE_INFO_TEXT,
    requiredDocuments: [
      'NSP One-Time Registration (OTR) credentials',
      'Category / minority / disability / domicile certificate in official format (where relevant)',
      'Family income certificate',
      'Academic transcripts and institute verification records',
    ],
    applicationProcedure:
      'Complete NSP One-Time Registration (OTR) on scholarships.gov.in, select an eligible active scheme, submit documents, and complete institute verification.',
    applicationDeadlines: UNAVAILABLE_INFO_TEXT,
    renewalConditions:
      'Follow current scheme-specific renewal and institute-verification rules on NSP.',
    importantNotes: [
      'NSP One-Time Registration is required before applying.',
      'Check scheme-specific rules to avoid duplicate/conflicting scholarship claims.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['NSP', 'National Scholarship Portal', 'SC', 'ST', 'OBC', 'EBC', 'DNT', 'Minority', 'India'],
  },
  {
    id: 'sch-in-dbt-gat-b',
    slug: 'dbt-gat-b-postgraduate-stipend',
    name: 'DBT GAT-B Postgraduate Stipend',
    country: 'India',
    region: 'India',
    category: 'Indian Scholarships',
    fundingType: 'Monthly Postgraduate Stipend',
    fundingTier: 'partially_funded',
    fundingAmount:
      'MSc Biotech/allied ₹5,000/month; MSc Agricultural Biotech ₹7,500/month; MTech/MVSc ₹12,000/month (2026 bulletin)',
    eligibleDegreeLevels: ["Master's"],
    eligibilitySummary:
      'Indian nationals qualifying GAT-B and admitted to a DBT-supported MSc/MTech/MVSc Biotechnology or allied programme.',
    applicationPeriod: 'Follow annual DBT GAT-B exam & participating programme admission schedule',
    applicationStatus: 'Check Official Portal',
    applicationYears: ['2026–27', '2027–28'],
    officialWebsite: 'https://pgt.dbt.gov.in/',
    officialPortalLabel: 'DBT GAT-B / Postgraduate Portal',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Department of Biotechnology (DBT) Graduate Aptitude Test – Biotechnology (GAT-B) studentship stipend for postgraduate students admitted to DBT-supported Master’s programmes in India.',
    fundingDetails:
      '2026 bulletin rates: MSc Biotechnology/allied ₹5,000/month; MSc Agricultural Biotechnology ₹7,500/month; MTech/MVSc ₹12,000/month. Stipend supports living/study costs at participating programmes.',
    eligibilityRequirements: [
      'Indian nationals who qualify the GAT-B examination.',
      'Admitted to a DBT-supported MSc, MTech, or MVSc Biotechnology or allied programme at a participating institution.',
    ],
    eligibleCourses:
      'DBT-supported MSc Biotechnology/allied, MSc Agricultural Biotechnology, MTech Biotechnology, and MVSc Biotechnology programmes.',
    degreeRequirements: 'Qualifying undergraduate degree required for admission to participating DBT-supported PG programmes.',
    academicRequirements: 'Valid GAT-B qualification and admission under participating university/institute merit rules.',
    englishRequirements: UNAVAILABLE_INFO_TEXT,
    requiredDocuments: [
      'GAT-B rank/scorecard',
      'Undergraduate transcripts and degree / expected graduation proof',
      'Admission confirmation in a DBT-supported participating programme',
      'Category certificates where applicable',
    ],
    applicationProcedure:
      'Qualify GAT-B and apply for admission to participating DBT-supported postgraduate programmes via the DBT postgraduate portal and respective universities.',
    applicationDeadlines: UNAVAILABLE_INFO_TEXT,
    renewalConditions: 'Continuation of the stipend in Year 2 depends on satisfactory academic progress.',
    importantNotes: [
      'Priority shortlist — India option: Domestic route with stipend at participating programmes; requires exam qualification and supported-course admission.',
      'Verify latest DBT bulletin for participating universities and stipend rates.',
    ],
    priorityTag: 'India option',
    relatedCourseSlugs: [],
    searchKeywords: ['DBT', 'GAT-B', 'MSc Biotechnology', 'MTech', 'MVSc', 'Agricultural Biotechnology', 'stipend', 'India'],
  },
  {
    id: 'sch-in-dbt-jrf-bet',
    slug: 'dbt-jrf-through-bet',
    name: 'DBT-JRF through BET',
    country: 'India',
    region: 'India',
    category: 'Indian Scholarships',
    fundingType: 'PhD Research Fellowship',
    fundingTier: 'fully_funded',
    fundingAmount: 'DBT JRF fellowship rate (check latest BET notice for exact rate)',
    eligibleDegreeLevels: ['PhD / Research'],
    eligibilitySummary:
      'Eligible candidates seeking PhD research in biotechnology/life sciences. 2026 notification includes specified 4-year UG degrees such as BTech Biotechnology, subject to minimum marks and other conditions.',
    applicationPeriod: 'Follow annual DBT BET notification cycle',
    applicationStatus: 'Check Official Portal',
    applicationYears: ['2026–27', '2027–28'],
    officialWebsite: 'https://fellowships.gov.in/dbt-jrf',
    officialPortalLabel: 'DBT-JRF / BET Official Portal',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Department of Biotechnology Junior Research Fellowship (DBT-JRF) awarded through the Biotechnology Eligibility Test (BET) for PhD research in biotechnology and life sciences across eligible Indian institutions.',
    fundingDetails:
      'Category-I candidates can avail DBT fellowship at eligible PhD institutions. Category-II is not an automatic DBT fellowship; project/institutional selection applies. Check the latest BET notice for current fellowship rate and allowances.',
    eligibilityRequirements: [
      'Eligible candidates seeking PhD research in biotechnology or life sciences.',
      '2026 notification includes specified 4-year UG degrees such as BTech Biotechnology, subject to minimum marks and other conditions.',
      'Qualification in Biotechnology Eligibility Test (BET) under Category-I or Category-II.',
    ],
    eligibleCourses: 'PhD research programmes in Biotechnology and Life Sciences at eligible Indian institutions.',
    degreeRequirements:
      'Eligible PG degree or specified 4-year UG degree (such as BTech Biotechnology as included in the 2026 notification), subject to minimum marks and notification conditions.',
    academicRequirements: 'Minimum marks and BET merit rank as specified in the latest DBT BET notification.',
    englishRequirements: UNAVAILABLE_INFO_TEXT,
    requiredDocuments: [
      'BET scorecard / award letter',
      'Degree certificate / transcripts meeting minimum marks',
      'PhD admission confirmation at an eligible institution',
      'Category / PwD certificates where applicable',
    ],
    applicationProcedure:
      'Apply for and qualify the DBT BET examination, then activate the Category-I fellowship upon PhD admission at an eligible institution (or seek project/institutional selection for Category-II).',
    applicationDeadlines: UNAVAILABLE_INFO_TEXT,
    renewalConditions: UNAVAILABLE_INFO_TEXT,
    importantNotes: [
      'Category-II is NOT an automatic DBT fellowship; project or institutional selection applies.',
      'Always verify the latest BET notification for exact fellowship rate and 4-year UG eligibility conditions.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['DBT-JRF', 'BET', 'PhD', 'BTech Biotechnology', 'fellowship', 'India'],
  },
  {
    id: 'sch-in-gate-aicte-mtech',
    slug: 'gate-aicte-mtech-scholarship',
    name: 'GATE / AICTE MTech Scholarship',
    country: 'India',
    region: 'India',
    category: 'Indian Scholarships',
    fundingType: 'Monthly PG Stipend',
    fundingTier: 'partially_funded',
    fundingAmount: 'Commonly ₹12,400/month (usually up to 22 months)',
    eligibleDegreeLevels: ["Master's"],
    eligibilitySummary:
      'Valid GATE score and admission to an eligible full-time MTech programme at a participating institution, subject to current rules.',
    applicationPeriod: 'Following GATE result & MTech admission at participating institutions',
    applicationStatus: 'Check Official Portal',
    applicationYears: ['2026–27', '2027–28'],
    officialWebsite: 'https://www.aicte-india.org/schemes/students-development-schemes',
    officialPortalLabel: 'AICTE Student Development Schemes',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Postgraduate stipend supporting GATE-qualified students enrolled in eligible full-time MTech programmes at participating Indian technical institutions.',
    fundingDetails:
      'Commonly ₹12,400/month for eligible MTech students, usually up to 22 months under current rules. GATE qualification alone does not guarantee admission or stipend.',
    eligibilityRequirements: [
      'Valid GATE score.',
      'Admission to an eligible full-time MTech programme at a participating institution.',
      'Subject to current AICTE / institutional stipend rules.',
    ],
    eligibleCourses: 'Eligible full-time MTech programmes (including MTech Biotechnology / Bioprocess Engineering) at participating institutions.',
    degreeRequirements: 'Qualifying undergraduate degree plus valid GATE score and full-time MTech admission.',
    academicRequirements: 'Valid GATE score meeting participating institution cutoff.',
    englishRequirements: UNAVAILABLE_INFO_TEXT,
    requiredDocuments: [
      'Valid GATE scorecard',
      'Full-time MTech admission letter at a participating institution',
      'Undergraduate transcripts and degree proof',
    ],
    applicationProcedure:
      'Qualify GATE, secure admission to an eligible full-time MTech programme at a participating institute, and submit stipend verification through the admitting institution / AICTE portal.',
    applicationDeadlines: UNAVAILABLE_INFO_TEXT,
    renewalConditions: 'Usually paid up to 22 months subject to institutional attendance and progress rules.',
    importantNotes: [
      'GATE alone does not guarantee admission or stipend; check participating institution and current AICTE/MoE rules.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['GATE', 'AICTE', 'MTech', 'stipend', '12400', 'India'],
  },
  {
    id: 'sch-in-inspire-she',
    slug: 'inspire-she-scholarship',
    name: 'INSPIRE-SHE (Scholarship for Higher Education)',
    country: 'India',
    region: 'India',
    category: 'Indian Scholarships',
    fundingType: 'Annual Science Scholarship & Mentorship',
    fundingTier: 'partially_funded',
    fundingAmount: '₹80,000/year (including scholarship/mentorship support)',
    eligibleDegreeLevels: ['Undergraduate', "Master's"],
    eligibilitySummary:
      'For eligible students in natural/basic sciences meeting Class XII merit or other listed entry routes and enrolled in eligible science degree programmes.',
    applicationPeriod: 'Check DST INSPIRE official annual call',
    applicationStatus: 'Check Official Portal',
    applicationYears: ['2026–27'],
    officialWebsite: null,
    officialPortalLabel: UNAVAILABLE_INFO_TEXT,
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'DST INSPIRE Scholarship for Higher Education (SHE) supporting meritorious students pursuing natural and basic science degree programmes in India.',
    fundingDetails:
      'Scheme lists ₹80,000/year including scholarship and mentorship support.',
    eligibilityRequirements: [
      'Enrolled in eligible natural/basic science degree programmes.',
      'Must meet Class XII merit cutoff or other listed INSPIRE entry routes.',
      'Not a general BTech scholarship; professional engineering/technology programmes may not qualify.',
    ],
    eligibleCourses:
      'Eligible natural/basic science degree programmes. Professional engineering/technology programmes (such as BTech) may not qualify — confirm exact course eligibility.',
    degreeRequirements: 'Enrolment in an eligible natural/basic science undergraduate or integrated programme.',
    academicRequirements: 'Class XII board merit cutoff or other listed INSPIRE-SHE entry routes.',
    englishRequirements: UNAVAILABLE_INFO_TEXT,
    requiredDocuments: [
      'Class XII marksheet / merit proof or listed entry-route certificate',
      'Enrolment certificate in an eligible basic/natural sciences degree programme',
    ],
    applicationProcedure: UNAVAILABLE_INFO_TEXT,
    applicationDeadlines: UNAVAILABLE_INFO_TEXT,
    renewalConditions: UNAVAILABLE_INFO_TEXT,
    importantNotes: [
      'Not a general BTech scholarship; professional engineering/technology programmes may not qualify. Always confirm course eligibility.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['INSPIRE', 'INSPIRE-SHE', 'natural sciences', 'basic sciences', '80000', 'India'],
  },
  {
    id: 'sch-in-pmrf-institute-phd',
    slug: 'pmrf-and-institute-phd-fellowships',
    name: 'PMRF & Institute PhD Fellowships',
    country: 'India',
    region: 'India',
    category: 'Indian Scholarships',
    fundingType: 'PhD Research Fellowship',
    fundingTier: 'fully_funded',
    fundingAmount: 'Research fellowship (check participating institute / PMRF call for current rate)',
    eligibleDegreeLevels: ['PhD / Research'],
    eligibilitySummary:
      'Highly qualified applicants entering eligible PhD pathways at participating Indian institutions.',
    applicationPeriod: 'Follow participating institute / PMRF admission cycles',
    applicationStatus: 'Check Official Portal',
    applicationYears: ['2026–27', '2027–28'],
    officialWebsite: null,
    officialPortalLabel: UNAVAILABLE_INFO_TEXT,
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Prime Minister’s Research Fellows (PMRF) and institute-funded PhD fellowships supporting highly qualified doctoral researchers at participating premier Indian institutions.',
    fundingDetails:
      'Doctoral research fellowship pathway; NOT a general taught-Master’s scholarship. Verify exact fellowship amount and contingency grant in the participating institution’s current call.',
    eligibilityRequirements: [
      'Highly qualified applicants entering eligible PhD pathways at participating institutions.',
      'Not applicable for general taught-Master’s programmes.',
    ],
    eligibleCourses: 'Eligible PhD research pathways at participating Indian institutions.',
    degreeRequirements: 'Eligible Bachelor’s/Master’s qualifications for direct or regular PhD admission at participating institutions.',
    academicRequirements: 'High academic standing and selection through participating institute / PMRF criteria.',
    englishRequirements: UNAVAILABLE_INFO_TEXT,
    requiredDocuments: [
      'Academic transcripts and degree proof',
      'Research statement / proposal and academic CV',
      'Recommendation letters and PhD admission records',
    ],
    applicationProcedure:
      'Apply through participating Indian institutions for eligible PhD admission and fellowship nomination.',
    applicationDeadlines: UNAVAILABLE_INFO_TEXT,
    renewalConditions: UNAVAILABLE_INFO_TEXT,
    importantNotes: [
      'Research fellowship strictly for PhD pathways, not a general taught-Master’s scholarship.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['PMRF', 'PhD', 'Institute Fellowships', 'Research Fellowship', 'India'],
  },

  // =========================================================================
  // B. INTERNATIONAL SCHOLARSHIPS (17 Programmes)
  // =========================================================================
  {
    id: 'sch-intl-italy-dsu',
    slug: 'italy-regional-dsu-edisu-ergo-laziodisco',
    name: 'Italy – Regional DSU / EDISU / ER.GO / LazioDiSCo',
    country: 'Italy',
    region: 'Europe',
    category: 'International Scholarships',
    fundingType: 'Need-Based Regional Support (Tuition, Meals, Housing & Cash)',
    fundingTier: 'fully_funded',
    fundingAmount: 'May include tuition exemption/refund, meals, subsidised housing & cash support (varies by region)',
    eligibleDegreeLevels: ['Undergraduate', "Master's", 'PhD / Research'],
    eligibilitySummary:
      'Need-based regional support for students at universities in that Italian region. International applicants usually submit translated/legalised family income and asset documents.',
    applicationPeriod: 'Commonly summer (often July–September); varies by region and year',
    applicationStatus: 'Varies by Region / Institution',
    applicationYears: ['2026–27', '2027–28', '2028'],
    officialWebsite: 'https://edisu.piemonte.it/en/scholarships-and-grants',
    officialPortalLabel: 'EDISU Piemonte (Example Regional Portal)',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Italian regional right-to-study (DSU) scholarship agencies such as EDISU Piemonte, ER.GO, and LazioDiSCo offer need-based support to enrolled students at public universities within their respective regions.',
    fundingDetails:
      'May include tuition exemption/refund, meals, subsidised housing, and cash support. Exact thresholds, benefits, and deadlines vary by region and academic year.',
    eligibilityRequirements: [
      'Must be applying to or enrolled at a university in the relevant Italian region.',
      'Need-based assessment: international applicants usually submit translated and legalised family income, tax, property/assets, and family-composition documents.',
      'Merit credits apply for renewal in subsequent years.',
    ],
    eligibleCourses:
      'Degree courses at participating public universities in the respective Italian region (check regional authority rules; relevant to biotech Master’s at Genoa, Padua, etc. depending on region).',
    degreeRequirements:
      "Recognised Bachelor's degree in Biotechnology, Biology, Biochemistry, Microbiology, Biomedical Science, or related field for Master's admission.",
    academicRequirements:
      'Admission to an eligible regional university; merit credits are required for renewal.',
    englishRequirements:
      'IELTS Academic, TOEFL iBT, or accepted alternative as required by the admitting Italian university (do not assume an automatic waiver).',
    requiredDocuments: [
      'Valid passport',
      'Translated and legalised family income, tax, property/assets, and family-composition evidence as specified by the regional agency',
      'University admission / pre-enrolment documentation',
      'Academic transcripts and degree proof',
    ],
    applicationProcedure:
      'Apply separately from university admission through the regional student-aid authority (e.g., EDISU Piemonte, ER.GO, LazioDiSCo, regional DSU agency), typically during summer.',
    applicationDeadlines:
      'Commonly summer (often July–September). Thresholds, benefits, and exact deadlines vary by region and academic year.',
    renewalConditions:
      'Merit credits (CFU/ECTS completion requirements) apply for renewal in Year 2.',
    importantNotes: [
      'Priority shortlist — High: Need-based route may combine tuition relief, meals/accommodation, and cash contribution.',
      'Start preparing translated and legalised family income and asset documents early (Jul–Sep 2027 for a 2028 intake).',
    ],
    priorityTag: 'High',
    relatedCourseSlugs: [
      'university-of-genoa-msc-medical-pharmaceutical-biotechnology',
      'university-of-padua-msc-medical-biotechnologies',
      'university-of-padua-msc-pharmaceutical-biotechnologies',
    ],
    searchKeywords: ['Italy', 'DSU', 'EDISU', 'ER.GO', 'LazioDiSCo', 'regional', 'need-based', 'Genoa', 'Padua'],
  },
  {
    id: 'sch-intl-italy-iyt',
    slug: 'italy-invest-your-talent-in-italy-iyt',
    name: 'Italy – Invest Your Talent in Italy (IYT)',
    country: 'Italy',
    region: 'Europe',
    category: 'International Scholarships',
    fundingType: 'Government Contribution + Tuition Exemption + Internship',
    fundingTier: 'fully_funded',
    fundingAmount: '2026–27 call: €10,800 contribution + tuition exemption (subject to regional tax/stamp duty)',
    eligibleDegreeLevels: ["Master's"],
    eligibilitySummary:
      'Indian citizens/residents were among eligible countries. Applies only to selected participating Italian Master’s courses, including Medical-Pharmaceutical Biotechnology at Genoa and Molecular Biology / Pharmaceutical Biotechnologies at Padua.',
    applicationPeriod: '2026–27 call closed; 2027–28 not yet open as checked (11 Dec 2026)',
    applicationStatus: 'Closed (Monitor Next Cycle)',
    applicationYears: ['2026–27', '2027–28', '2028'],
    officialWebsite: 'https://investyourtalentapplication.esteri.it/',
    officialPortalLabel: 'Official Invest Your Talent Portal',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Italian government scholarship programme combining a financial contribution, tuition exemption, Italian language course, and compulsory company internship for selected English-taught Master’s courses.',
    fundingDetails:
      '2026–27 call provided €10,800 contribution, tuition exemption subject to regional tax/stamp duty, Italian language course, and a compulsory company internship.',
    eligibilityRequirements: [
      'Indian citizens/residents were among eligible countries in the checked call.',
      'Must apply ONLY to participating courses on the official IYT course list.',
      'Must follow university admission and IYT scholarship portal rules separately where required.',
    ],
    eligibleCourses:
      'Only participating courses on the official IYT list. Selected Master’s course list includes Medical-Pharmaceutical Biotechnology at University of Genoa and Molecular Biology / Pharmaceutical Biotechnologies at University of Padua. Check the exact eligible course list for each new call.',
    degreeRequirements:
      "Recognised Bachelor's degree in Biotechnology or related discipline meeting participating Italian university prerequisites.",
    academicRequirements: 'Competitive academic record; no universal CGPA cutoff listed in the guide.',
    englishRequirements:
      'IELTS Academic, TOEFL iBT, or accepted English proficiency proof as required by the IYT call and host university.',
    requiredDocuments: [
      'Valid passport',
      'Academic transcripts and degree / expected graduation proof',
      'Academic CV and motivation letter / SOP',
      'English proficiency certificate (IELTS/TOEFL or accepted proof)',
      'University pre-admission / application proof for an IYT-listed course',
    ],
    applicationProcedure:
      'Apply through the official Invest Your Talent in Italy portal and apply to a participating Master’s course at the host Italian university.',
    applicationDeadlines:
      '2026–27 call closed; 2027–28 not yet open as checked on 11 December 2026. Monitor calls around April–June 2027 for later intakes.',
    renewalConditions: 'Check official IYT call for renewal, credit progression, and compulsory internship conditions.',
    importantNotes: [
      'Not every biotechnology Master’s in Italy is covered — verify the exact eligible IYT course list when the new call opens.',
      'Tuition exemption remains subject to regional tax and stamp duty.',
    ],
    relatedCourseSlugs: [
      'university-of-genoa-msc-medical-pharmaceutical-biotechnology',
      'university-of-padua-msc-pharmaceutical-biotechnologies',
    ],
    searchKeywords: ['Italy', 'IYT', 'Invest Your Talent', 'Genoa', 'Padua', '10800', 'internship'],
  },
  {
    id: 'sch-intl-italy-maeci',
    slug: 'italy-maeci-government-scholarship',
    name: 'Italy – MAECI Government Scholarship',
    country: 'Italy',
    region: 'Europe',
    category: 'International Scholarships',
    fundingType: 'Italian Government Award',
    fundingTier: 'fully_funded',
    fundingAmount: 'Exact monthly allowance, insurance & duration set by each annual call',
    eligibleDegreeLevels: ["Master's", 'PhD / Research'],
    eligibilitySummary:
      'Annual Italian government award for eligible Master’s, PhD, research and language programmes; admission and scholarship applications may be separate.',
    applicationPeriod: 'Monitor 2027–28 Study in Italy call (commonly Apr–Jun)',
    applicationStatus: 'Upcoming / Not Yet Open',
    applicationYears: ['2027–28', '2028'],
    officialWebsite: null,
    officialPortalLabel: UNAVAILABLE_INFO_TEXT,
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Annual scholarship awarded by Italy’s Ministry of Foreign Affairs and International Cooperation (MAECI) for international students enrolling in eligible Master’s, PhD, research, and Italian language programmes.',
    fundingDetails:
      'Exact monthly allowance, health insurance coverage, and award duration are defined individually in each annual MAECI Study in Italy call.',
    eligibilityRequirements: [
      'Open for eligible international applicants to Master’s, PhD, research, and language programmes in Italy.',
      'University admission and MAECI scholarship applications may be separate.',
    ],
    eligibleCourses: 'Eligible Master’s, PhD, research, and language programmes at Italian institutions.',
    degreeRequirements: "Recognised Bachelor's degree for Master's track or Master's degree for PhD/research track.",
    academicRequirements: UNAVAILABLE_INFO_TEXT,
    englishRequirements:
      'Language proof (English or Italian) depends on the target university programme and annual MAECI call.',
    requiredDocuments: [
      'Valid passport',
      'Academic transcripts and degree / expected graduation proof',
      'Academic CV and SOP / motivation letter',
      'Language proficiency certificate and admission/supervisor documents as required by the call',
    ],
    applicationProcedure:
      'Monitor the 2027–28 Study in Italy call and apply via the official MAECI Study in Italy portal alongside separate university admission where required.',
    applicationDeadlines:
      'Monitor 2027–28 Study in Italy call (suggested monitoring window: Apr–Jun 2027 for 2028 planning).',
    renewalConditions: UNAVAILABLE_INFO_TEXT,
    importantNotes: [
      'Admission and scholarship applications may be separate; an admission offer does not automatically award MAECI funding.',
    ],
    relatedCourseSlugs: [
      'university-of-genoa-msc-medical-pharmaceutical-biotechnology',
      'university-of-padua-msc-medical-biotechnologies',
      'university-of-padua-msc-pharmaceutical-biotechnologies',
    ],
    searchKeywords: ['Italy', 'MAECI', 'Study in Italy', 'Government Scholarship'],
  },
  {
    id: 'sch-intl-erasmus-mundus',
    slug: 'erasmus-mundus-joint-masters-europe',
    name: 'Erasmus Mundus Joint Masters (EMJM) – Europe',
    country: 'Europe (Multi-Country)',
    region: 'Europe',
    category: 'International Scholarships',
    fundingType: 'Fully Funded Consortium Scholarship',
    fundingTier: 'fully_funded',
    fundingAmount: 'Contributes to participation costs plus travel, visa & living allowance (full scholarship)',
    eligibleDegreeLevels: ["Master's"],
    eligibilitySummary:
      'Full scholarships for top-ranked applicants on selected joint Master’s programmes (usually 1–2 years across at least 3 institutions in 3 countries).',
    applicationPeriod: 'Many calls run October–January for the following academic year',
    applicationStatus: 'Varies by Region / Institution',
    applicationYears: ['2026–27', '2027–28', '2028'],
    officialWebsite:
      'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters',
    officialPortalLabel: 'Erasmus Mundus Joint Masters Portal',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Prestigious European Union joint Master’s degree scholarships delivered by international consortia, typically spanning 1–2 years across at least 3 higher education institutions in 3 different countries.',
    fundingDetails:
      'Full scholarships for top-ranked applicants contributing to programme participation costs (tuition/fees) along with travel, visa, and monthly living allowance.',
    eligibilityRequirements: [
      'Must apply directly to an eligible Erasmus Mundus Joint Master consortium.',
      'Scholarships are competitive and awarded to top-ranked applicants on selected joint Master’s programmes.',
      'Not every biotechnology Master’s in Europe is an Erasmus Mundus consortium — search the official catalogue.',
    ],
    eligibleCourses:
      'Selected joint Master’s programmes in the official Erasmus Mundus catalogue — search for biotechnology, molecular biology, infection biology, genomics, bioinformatics, and biomedical science.',
    degreeRequirements:
      "Recognised Bachelor's degree in Biotechnology, Biology, Biochemistry, Microbiology, Biomedical Science, or related field.",
    academicRequirements:
      'Highly competitive; strong academic grades, research internships, lab skills, and academic references improve selection chances.',
    englishRequirements:
      'IELTS Academic, TOEFL iBT, or consortium-accepted English proof; check each consortium’s exact overall and section score requirements.',
    requiredDocuments: [
      'Valid passport',
      'All semester-wise transcripts and grading scale',
      'Degree certificate or official expected graduation proof (where permitted)',
      'Academic CV, SOP / motivation letter, and 2–3 academic/research recommendation letters',
      'English test / accepted waiver evidence and research experience evidence',
    ],
    applicationProcedure:
      'Search the official Erasmus Mundus Joint Masters catalogue for relevant life-science consortia and apply directly to each chosen consortium.',
    applicationDeadlines:
      'Many consortium calls run October–January for the following academic year (suggested monitoring window for 2028 intake: Oct 2027 – Jan 2028).',
    renewalConditions: 'Covers the standard 1–2 year joint Master’s programme duration subject to consortium progression rules.',
    importantNotes: [
      'Priority shortlist — High: Potential full funding; target molecular biology, infection biology, genomics, or bioinformatics.',
      'Check the exact eligible consortium catalogue each cycle as funded programmes rotate.',
    ],
    priorityTag: 'High',
    relatedCourseSlugs: [],
    searchKeywords: [
      'Erasmus Mundus',
      'EMJM',
      'Europe',
      'Joint Masters',
      'molecular biology',
      'infection biology',
      'bioinformatics',
      'genomics',
      'fully funded',
    ],
  },
  {
    id: 'sch-intl-ireland-goi-ies',
    slug: 'ireland-government-of-ireland-ies',
    name: 'Ireland – Government of Ireland International Education Scholarship (GOI-IES)',
    country: 'Ireland',
    region: 'Europe',
    category: 'International Scholarships',
    fundingType: 'One-Year Stipend + Full Host Fee Waiver',
    fundingTier: 'fully_funded',
    fundingAmount: '2026 award: €10,000 for 1 year + host-institution full fee waiver for that scholarship year',
    eligibleDegreeLevels: ["Master's", 'Postgraduate Diploma', 'PhD / Research'],
    eligibilitySummary:
      'For high-calibre international applicants admitted to NFQ Level 9/10 Master’s, postgraduate diploma or PhD. Requires eligible offer and HEA application.',
    applicationPeriod: '2027 call not yet published as of 11 Dec 2026',
    applicationStatus: 'Upcoming / Not Yet Open',
    applicationYears: ['2026–27', '2027–28', '2028'],
    officialWebsite: 'https://hea.ie/policy/internationalisation/goi-ies/',
    officialPortalLabel: 'Higher Education Authority (HEA) GOI-IES',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'National scholarship programme managed by Ireland’s Higher Education Authority (HEA) supporting high-calibre international students admitted to eligible NFQ Level 9/10 postgraduate programmes in Ireland.',
    fundingDetails:
      '2026 award provided a €10,000 stipend for one year plus a full host-institution tuition fee waiver for that scholarship year. Beyond-one-year fee support is NOT automatic (strong fit for 1-year Irish MSc programmes such as UCC MSc Bioinformatics & Computational Biology).',
    eligibilityRequirements: [
      'High-calibre international applicants admitted to an eligible NFQ Level 9/10 Master’s, postgraduate diploma, or PhD at a participating Irish higher education institution.',
      'Requires an eligible admission offer and a separate HEA GOI-IES scholarship application.',
    ],
    eligibleCourses:
      'Eligible NFQ Level 9/10 Master’s, postgraduate diploma, and PhD programmes at participating Irish institutions (strong match for 1-year MSc Bioinformatics & Computational Biology).',
    degreeRequirements: "Recognised Bachelor's degree meeting NFQ Level 9/10 entry requirements.",
    academicRequirements: 'High-calibre academic record, leadership/communication potential, and strong rationale for studying in Ireland.',
    englishRequirements:
      'IELTS Academic, TOEFL iBT, or equivalent accepted by the Irish host university.',
    requiredDocuments: [
      'Eligible conditional or final admission offer from an Irish HEI',
      'Academic transcripts, CV, SOP / motivation letter, and 2–3 references',
      'English proficiency test scores',
    ],
    applicationProcedure:
      'First apply to an eligible Irish university to obtain an admission offer, then submit the GOI-IES application to the Higher Education Authority (HEA) when the annual call opens.',
    applicationDeadlines:
      '2027 call not yet published as of 11 December 2026. Monitor HEA announcements (Oct 2027 – Jan 2028 window for 2028 intake planning).',
    renewalConditions:
      'Award covers one year; beyond-one-year fee support is not automatic.',
    importantNotes: [
      'Priority shortlist — Medium–High: Strong match for 1-year MSc bioinformatics/computational biology in Ireland.',
      'Requires an eligible university offer before/for the HEA application.',
    ],
    priorityTag: 'Medium–High',
    relatedCourseSlugs: ['university-college-cork-msc-bioinformatics-computational-biology'],
    searchKeywords: ['Ireland', 'GOI-IES', 'HEA', '10000', 'UCC', 'Bioinformatics', 'NFQ Level 9'],
  },
  {
    id: 'sch-intl-germany-daad',
    slug: 'germany-daad-masters-scholarships',
    name: 'Germany – DAAD Master’s Scholarships',
    country: 'Germany',
    region: 'Europe',
    category: 'International Scholarships',
    fundingType: 'Programme-Specific Stipend, Insurance & Travel',
    fundingTier: 'fully_funded',
    fundingAmount:
      'Current STEM Master’s route lists €992/month + insurance + travel contribution + €460 annual study allowance',
    eligibleDegreeLevels: ["Master's"],
    eligibilitySummary:
      'Programme-specific awards; only qualifying tuition-free STEM Master’s courses are eligible under the listed STEM Master’s route.',
    applicationPeriod: 'Some 2027/28 calls have already closed; check DAAD database for next cycle',
    applicationStatus: 'Closed (Monitor Next Cycle)',
    applicationYears: ['2027–28', '2028'],
    officialWebsite: 'https://www.daad.de/en/studying-in-germany/scholarships/',
    officialPortalLabel: 'DAAD Scholarship Database',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'German Academic Exchange Service (DAAD) offers programme-specific Master’s scholarships for international graduates pursuing qualifying degree courses in Germany.',
    fundingDetails:
      'A current STEM Master’s route lists €992/month, insurance support, travel contribution, and €460 annual study allowance — strictly for qualifying tuition-free STEM Master’s courses.',
    eligibilityRequirements: [
      'Programme-specific eligibility — check exact DAAD database call restrictions.',
      'Under the listed STEM Master’s route, ONLY qualifying tuition-free STEM Master’s courses are eligible.',
      'Not every biotechnology Master’s in Germany qualifies under every DAAD call.',
    ],
    eligibleCourses:
      'Qualifying tuition-free STEM Master’s courses as defined by the specific DAAD call (check exact course eligibility in the DAAD database).',
    degreeRequirements: "Recognised Bachelor's degree in Biotechnology, Biology, Biochemistry, or related STEM discipline.",
    academicRequirements: 'Strong academic record and programme-specific prerequisites.',
    englishRequirements:
      'IELTS Academic, TOEFL iBT, or German/English test scores required by the specific German Master’s programme and DAAD call.',
    requiredDocuments: [
      'Valid passport and academic transcripts',
      'Degree certificate or expected graduation proof',
      'Academic CV, SOP / motivation letter, and academic recommendation letters',
      'English/German proficiency proof and programme-specific forms',
    ],
    applicationProcedure:
      'Search the official DAAD scholarship database to verify an open call matching your nationality and exact Master’s course, then apply through the DAAD portal and separately to German universities.',
    applicationDeadlines:
      'Some 2027/28 calls have already closed as of 11 December 2026. Check the DAAD database for the next cycle (monitor Oct 2027 – Jan 2028 for 2028 intake).',
    renewalConditions: 'Subject to DAAD scholarship duration and satisfactory academic progress.',
    importantNotes: [
      'Priority shortlist — Medium–High: Good for tuition-free STEM Master’s if the exact course and DAAD call qualify.',
      'Always verify whether the specific course (e.g., Marburg, Göttingen, Anhalt) is eligible under the chosen DAAD programme.',
    ],
    priorityTag: 'Medium–High',
    relatedCourseSlugs: [
      'university-of-marburg-msc-molecular-biotechnology',
      'university-of-gottingen-msc-molecular-life-sciences',
      'anhalt-university-msc-molecular-biotechnology',
    ],
    searchKeywords: ['Germany', 'DAAD', 'STEM', '992', 'tuition-free', 'Marburg', 'Göttingen', 'Anhalt'],
  },
  {
    id: 'sch-intl-germany-deutschlandstipendium',
    slug: 'germany-deutschlandstipendium',
    name: 'Germany – Deutschlandstipendium',
    country: 'Germany',
    region: 'Europe',
    category: 'International Scholarships',
    fundingType: 'Partial Merit-Based University Award',
    fundingTier: 'partially_funded',
    fundingAmount: '€300/month (usually at least two semesters)',
    eligibleDegreeLevels: ['Undergraduate', "Master's"],
    eligibilitySummary:
      'Merit-based university award in Germany; international students may qualify under host university rules. Partial support, not full funding.',
    applicationPeriod: 'Varies by participating German host university',
    applicationStatus: 'Varies by Region / Institution',
    applicationYears: ['2026–27', '2027–28', '2028'],
    officialWebsite: null,
    officialPortalLabel: UNAVAILABLE_INFO_TEXT,
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'National public-private merit scholarship administered directly by participating German universities, open to high-achieving domestic and international students depending on university rules.',
    fundingDetails:
      '€300/month, usually awarded for at least two semesters. Partial support only — NOT full living or tuition funding.',
    eligibilityRequirements: [
      'Merit-based selection administered by participating German universities.',
      'International students may qualify under individual host university rules.',
    ],
    eligibleCourses: 'Degree programmes at participating German universities offering the Deutschlandstipendium.',
    degreeRequirements: 'Enrolment or admission at a participating German university.',
    academicRequirements: 'Merit-based academic achievement and host university evaluation criteria.',
    englishRequirements: UNAVAILABLE_INFO_TEXT,
    requiredDocuments: [
      'University enrolment/admission proof',
      'Academic transcripts and CV',
      'Additional motivation or civic-engagement proofs as required by the host university',
    ],
    applicationProcedure:
      'Apply directly through the participating German host university once admitted or enrolled.',
    applicationDeadlines: 'Deadlines vary by participating German university.',
    renewalConditions: 'Usually awarded for at least two semesters; check host university renewal rules.',
    importantNotes: [
      'Partial support (€300/month), NOT full funding. Plan remaining living expenses independently.',
    ],
    relatedCourseSlugs: [
      'university-of-marburg-msc-molecular-biotechnology',
      'university-of-gottingen-msc-molecular-life-sciences',
      'anhalt-university-msc-molecular-biotechnology',
    ],
    searchKeywords: ['Germany', 'Deutschlandstipendium', '300', 'merit', 'partial'],
  },
  {
    id: 'sch-intl-france-eiffel',
    slug: 'france-eiffel-excellence-scholarship',
    name: 'France – Eiffel Excellence Scholarship',
    country: 'France',
    region: 'Europe',
    category: 'International Scholarships',
    fundingType: 'Monthly Allowance + Selected Services (No Direct Tuition)',
    fundingTier: 'partially_funded',
    fundingAmount: '€1,200/month (from Jan 2026) + selected services (does not directly pay tuition)',
    eligibleDegreeLevels: ["Master's", 'PhD / Research'],
    eligibilitySummary:
      'Master’s in eligible areas including Biology and Health. French host institution MUST nominate; candidates cannot apply directly.',
    applicationPeriod: '2027 campaign institution-submission deadline listed as 6 Jan 2027',
    applicationStatus: 'Open (Check Entry Rules)',
    applicationYears: ['2026–27', '2027–28', '2028'],
    officialWebsite:
      'https://www.campusfrance.org/en/the-france-excellence-eiffel-scholarship-program',
    officialPortalLabel: 'Campus France – Eiffel Program',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'France Excellence Eiffel Scholarship programme administered by Campus France for top international students nominated by French higher education institutions in eligible disciplines including Biology and Health.',
    fundingDetails:
      'Monthly allowance of €1,200/month from January 2026 plus selected services. IMPORTANT: Eiffel does NOT directly pay tuition; public-institution fee exemption may be governed separately.',
    eligibilityRequirements: [
      'Master’s study in eligible disciplinary areas including Biology and Health.',
      'A French higher education institution MUST nominate the candidate; students cannot apply directly to Campus France.',
      'Highly competitive academic selection.',
    ],
    eligibleCourses: 'Eligible French Master’s programmes in areas including Biology and Health.',
    degreeRequirements: "Recognised Bachelor's degree qualifying for a French Master's programme.",
    academicRequirements: 'High academic excellence required for institutional nomination.',
    englishRequirements:
      'English or French proficiency required by the nominating French university programme.',
    requiredDocuments: [
      'Valid passport, academic transcripts, and degree / expected graduation proof',
      'Academic CV, SOP / motivation letter, and academic references',
      'Institutional nomination dossier coordinated with the French university well before Campus France deadline',
    ],
    applicationProcedure:
      'Contact French universities early to request Eiffel institutional nomination; only the French host institution can submit the Eiffel application to Campus France.',
    applicationDeadlines:
      '2027 campaign institution-submission deadline is listed as 6 January 2027 (university internal deadlines are earlier). For a later 2028 intake, contact universities early in autumn 2027.',
    renewalConditions: 'Verify exact Master’s duration coverage (12/24 months) and public-institution fee rules on Campus France.',
    importantNotes: [
      'Priority shortlist — Medium: Biology/health eligible; highly competitive and institution-nominated.',
      'Eiffel does not directly pay tuition; confirm public-institution fee exemption separately.',
    ],
    priorityTag: 'Medium',
    relatedCourseSlugs: [],
    searchKeywords: ['France', 'Eiffel', 'Campus France', 'Biology and Health', '1200', 'nomination'],
  },
  {
    id: 'sch-intl-taiwan-moe',
    slug: 'taiwan-moe-taiwan-scholarship',
    name: 'Taiwan – MOE Taiwan Scholarship',
    country: 'Taiwan',
    region: 'Asia',
    category: 'International Scholarships',
    fundingType: 'Tuition Cap Support + Monthly Living Stipend',
    fundingTier: 'fully_funded',
    fundingAmount:
      'Tuition/misc support up to NTD 40,000/semester + NTD 20,000/month living allowance (Master’s up to 2 years)',
    eligibleDegreeLevels: ["Master's", 'PhD / Research'],
    eligibilitySummary:
      'Master’s award up to 2 years. Apply to Taiwan representative office and separately to university. Amount above tuition cap remains student’s responsibility.',
    applicationPeriod: 'Check India call, commonly early in calendar year',
    applicationStatus: 'Upcoming / Not Yet Open',
    applicationYears: ['2026–27', '2027–28', '2028'],
    officialWebsite: 'https://taiwanscholarship.moe.gov.tw/web/pages.aspx?p=7',
    officialPortalLabel: 'Taiwan MOE Scholarship Guidelines',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Ministry of Education (MOE) Taiwan Scholarship supporting international students pursuing Master’s (up to 2 years) and doctoral degrees at Taiwanese universities, including strong biotechnology and bioinformatics research institutes.',
    fundingDetails:
      'Tuition and miscellaneous expense support up to NTD 40,000 each semester plus NTD 20,000 monthly living allowance for Master’s/doctoral students. Any tuition amount exceeding the NTD 40,000/semester cap remains the student’s responsibility.',
    eligibilityRequirements: [
      'Must apply to the Taiwan representative office in India AND separately to Taiwanese universities.',
      'Check India call guidelines, commonly opened early in the calendar year.',
    ],
    eligibleCourses:
      'Eligible Master’s and doctoral programmes at Taiwanese universities (see NYCU Bioinformatics & Systems Biology, NTU Institute of Biotechnology, and NTHU life-science departments).',
    degreeRequirements: "Recognised Bachelor's degree for Master's admission.",
    academicRequirements: 'Strong academic transcripts and study plan / research statement.',
    englishRequirements:
      'English proficiency (IELTS/TOEFL or accepted proof) for English-medium programmes; verify language and intake rules per university.',
    requiredDocuments: [
      'Valid passport and academic transcripts',
      'Degree certificate / expected graduation proof',
      'Study plan / research proposal, Academic CV, and 2–3 recommendation letters',
      'University admission application copy / supervisor correspondence where needed',
      'English proficiency score / accepted proof',
    ],
    applicationProcedure:
      'Apply separately to your target Taiwanese universities and submit the MOE Taiwan Scholarship application to the Taiwan representative office in India during the early-year call.',
    applicationDeadlines:
      'Commonly early in the calendar year for the India call (monitor Dec 2026 – Mar 2027 and early 2028 for respective intakes).',
    renewalConditions: 'Master’s award up to 2 years; verify semester GPA / progress renewal rules in MOE guidelines.',
    importantNotes: [
      'Priority shortlist — High: Master’s stipend and tuition support with strong research options in biotechnology and computational biology.',
      'Any tuition/fees above the NTD 40,000 per semester cap remain the student’s responsibility.',
    ],
    priorityTag: 'High',
    relatedCourseSlugs: [
      'nycu-institute-of-bioinformatics-and-systems-biology',
      'ntu-institute-of-biotechnology-masters',
      'nthu-molecular-cellular-biology-biotechnology-bioinformatics',
    ],
    searchKeywords: ['Taiwan', 'MOE', 'NTD', 'NYCU', 'NTU', 'NTHU', 'Bioinformatics', 'Biotechnology'],
  },
  {
    id: 'sch-intl-japan-mext',
    slug: 'japan-mext-research-students',
    name: 'Japan – MEXT Research Students Scholarship',
    country: 'Japan',
    region: 'Asia',
    category: 'International Scholarships',
    fundingType: 'Fully Funded Government Research Award',
    fundingTier: 'fully_funded',
    fundingAmount:
      '2027 listing: ~¥144,000/month (regular Master’s) + tuition exemption & travel support under scheme rules',
    eligibleDegreeLevels: ["Master's", 'PhD / Research'],
    eligibilitySummary:
      'Graduate research pathway in eligible areas including Biology and Biotechnology. Apply through Embassy of Japan in India.',
    applicationPeriod: '2027 India Embassy Recommendation call closed May 2026; watch for 2028 call around Apr–May 2027',
    applicationStatus: 'Closed (Monitor Next Cycle)',
    applicationYears: ['2027–28', '2028'],
    officialWebsite: 'https://www.in.emb-japan.go.jp/education/Research_Student.html',
    officialPortalLabel: 'Embassy of Japan in India – MEXT',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Japanese Government (MEXT) Research Students scholarship offering a fully funded graduate research and Master’s/PhD pathway in fields including Biology and Biotechnology.',
    fundingDetails:
      '2027 listing states about ¥144,000/month for regular Master’s students, plus tuition exemption and travel support under MEXT scheme rules.',
    eligibilityRequirements: [
      'Indian applicants applying for graduate research / Master’s pathway in eligible fields including Biology and Biotechnology.',
      'Requires research plan/proposal and selection through the Embassy of Japan in India recommendation process (or university track where available).',
    ],
    eligibleCourses: 'Graduate research and Master’s/PhD programmes in Biology, Biotechnology, and allied life sciences at Japanese universities.',
    degreeRequirements: "Recognised Bachelor's degree in Biotechnology, Biology, or related discipline.",
    academicRequirements: 'Strong academic record and compelling research proposal/study plan.',
    englishRequirements:
      'English (or Japanese) proficiency depending on target Japanese university lab/programme; check official Embassy of Japan guidelines.',
    requiredDocuments: [
      'Valid passport and semester-wise academic transcripts',
      'Degree certificate / expected graduation proof',
      'Detailed research proposal / study plan',
      'Academic CV, recommendation letters, and research evidence',
      'Supervisor acceptance / placement preference forms as required during selection',
    ],
    applicationProcedure:
      'Apply through the Embassy of Japan in India when the annual MEXT Research Students call opens (typically April–May for the following year’s intake).',
    applicationDeadlines:
      '2027 India Embassy Recommendation call closed May 2026. Watch for the 2028 call around April–May 2027.',
    renewalConditions: 'Subject to MEXT scholarship rules and regular Master’s admission/progress.',
    importantNotes: [
      'Priority shortlist — High: Strong graduate research funding in biology/biotechnology; prepare research proposal and contact supervisors early.',
    ],
    priorityTag: 'High',
    relatedCourseSlugs: [],
    searchKeywords: ['Japan', 'MEXT', 'Research Students', '144000', 'Embassy of Japan', 'fully funded'],
  },
  {
    id: 'sch-intl-south-korea-gks',
    slug: 'south-korea-global-korea-scholarship-gks-graduate',
    name: 'South Korea – Global Korea Scholarship (GKS) Graduate',
    country: 'South Korea',
    region: 'Asia',
    category: 'International Scholarships',
    fundingType: 'Fully Funded Government Award',
    fundingTier: 'fully_funded',
    fundingAmount: 'Airfare, Korean-language training, tuition & monthly allowance (per annual GKS guidelines)',
    eligibleDegreeLevels: ["Master's", 'PhD / Research'],
    eligibilitySummary:
      'South Korean government award with airfare, Korean-language training, tuition and monthly allowance; science/life-science fields available at participating universities.',
    applicationPeriod: 'Monitor 2027/2028 graduate guidelines (India embassy / university track)',
    applicationStatus: 'Upcoming / Not Yet Open',
    applicationYears: ['2027–28', '2028'],
    officialWebsite: 'https://www.studyinkorea.go.kr/en/plan/scholarship.do',
    officialPortalLabel: 'Study in Korea – GKS Portal',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Global Korea Scholarship (GKS) Graduate programme funded by the South Korean government providing comprehensive funding for international Master’s and PhD candidates, including science and life-science disciplines.',
    fundingDetails:
      'Covers airfare, Korean-language training, tuition, and monthly living allowance under published GKS graduate guidelines.',
    eligibilityRequirements: [
      'Apply via India embassy track or participating Korean university track.',
      'Quotas, degree eligibility, and language conditions vary by annual GKS guidelines and participating universities.',
    ],
    eligibleCourses: 'Science and life-science graduate fields at participating South Korean universities.',
    degreeRequirements: "Recognised Bachelor's degree for Master's track (verify GPA and graduation timing in annual GKS guidelines).",
    academicRequirements: 'Competitive academic grades; verify official GKS GPA conversion rules (do not self-convert unless instructed).',
    englishRequirements:
      'Language conditions vary by university/programme; Korean-language training is included under GKS.',
    requiredDocuments: [
      'Valid passport, academic transcripts, and degree / expected graduation proof',
      'Personal statement, study plan, and recommendation letters',
      'Language proficiency scores and research/award evidence if available',
    ],
    applicationProcedure:
      'Monitor official 2027/2028 GKS graduate guidelines on Study in Korea and apply through either the Embassy of the Republic of Korea in India or a participating Korean university track.',
    applicationDeadlines: 'Monitor 2027/2028 graduate guidelines on the official Study in Korea portal.',
    renewalConditions: 'Subject to Korean language training completion and graduate academic progression rules.',
    importantNotes: [
      'Quotas, degree requirements, and language conditions vary each cycle — confirm in the official GKS graduate notice.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['South Korea', 'GKS', 'Global Korea Scholarship', 'Study in Korea', 'fully funded'],
  },
  {
    id: 'sch-intl-china-csc',
    slug: 'china-chinese-government-scholarship-csc',
    name: 'China – Chinese Government Scholarship (CSC)',
    country: 'China',
    region: 'Asia',
    category: 'International Scholarships',
    fundingType: 'Fully Funded Government Award',
    fundingTier: 'fully_funded',
    fundingAmount:
      'Tuition, accommodation/housing subsidy, medical insurance + standard Master’s stipend commonly CNY 3,000/month',
    eligibleDegreeLevels: ["Master's", 'PhD / Research'],
    eligibilitySummary:
      'Full scholarship may include tuition, accommodation or housing subsidy, stipend and medical insurance. Universities may require pre-admission/supervisor letter.',
    applicationPeriod: '2027/28 calls have begun appearing (as of 11 Dec 2026)',
    applicationStatus: 'Calls Appearing',
    applicationYears: ['2027–28', '2028'],
    officialWebsite: 'https://www.campuschina.org/',
    officialPortalLabel: 'Campus China – CSC Portal',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Chinese Government Scholarship (CSC) offering full funding for international graduate students pursuing Master’s or doctoral degrees at participating Chinese universities.',
    fundingDetails:
      'Full scholarship may include tuition, university accommodation or housing subsidy, medical insurance, and a monthly stipend (standard Master’s stipend commonly CNY 3,000/month under published scheme standard).',
    eligibilityRequirements: [
      'Apply via Campus China and the relevant university (Type B) or embassy (Type A) route.',
      'Universities may require a pre-admission notice or supervisor acceptance letter.',
      'Language proof requirements depend on whether the target programme is English-taught or Chinese-taught.',
    ],
    eligibleCourses: 'Eligible Master’s and PhD programmes in molecular biology, biotechnology, genomics, pharmaceutical sciences, and related life sciences at participating Chinese universities.',
    degreeRequirements: "Recognised Bachelor's degree for Master's admission.",
    academicRequirements: 'Strong academic record and research/study plan aligned with university supervisor.',
    englishRequirements:
      'Language proof depends on programme (IELTS/TOEFL or accepted alternative for English-taught degrees).',
    requiredDocuments: [
      'Valid passport and academic transcripts',
      'Degree certificate / expected graduation proof',
      'Research proposal / study plan and Academic CV',
      '2–3 recommendation letters',
      'Pre-admission letter or supervisor acceptance letter (where required by university)',
      'Language proficiency proof',
    ],
    applicationProcedure:
      'Register on Campus China (campuschina.org) and apply through the relevant university or embassy route, securing a pre-admission/supervisor letter if required by the host institution.',
    applicationDeadlines:
      '2027/28 calls have begun appearing as of 11 December 2026. Monitor university-specific deadlines (commonly Dec–Mar).',
    renewalConditions: 'Annual scholarship review required under CSC regulations.',
    importantNotes: [
      'Priority shortlist — High: Full funding route; 2027/28 calls appearing; verify university and supervisor fit.',
    ],
    priorityTag: 'High',
    relatedCourseSlugs: [],
    searchKeywords: ['China', 'CSC', 'Campus China', 'CNY 3000', 'fully funded'],
  },
  {
    id: 'sch-intl-uk-commonwealth',
    slug: 'uk-commonwealth-masters-scholarship',
    name: 'UK – Commonwealth Master’s Scholarships',
    country: 'United Kingdom',
    region: 'Europe',
    category: 'International Scholarships',
    fundingType: 'Fully Funded Scholarship',
    fundingTier: 'fully_funded',
    fundingAmount: 'Approved tuition, airfare & living support under CSC terms',
    eligibleDegreeLevels: ["Master's"],
    eligibilitySummary:
      'For eligible Commonwealth citizens including India, on full-time taught Master’s aligned with development themes. India Ministry of Education may require a parallel portal application.',
    applicationPeriod: '2027/28 application closed 20 Oct 2026; monitor 2028/29 call in 2027',
    applicationStatus: 'Closed (Monitor Next Cycle)',
    applicationYears: ['2027–28', '2028'],
    officialWebsite:
      'https://cscuk.fcdo.gov.uk/scholarships/commonwealth-masters-scholarships/',
    officialPortalLabel: 'Commonwealth Scholarship Commission (UK)',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Commonwealth Scholarship Commission (CSC) UK awards enabling eligible citizens from Commonwealth countries including India to pursue full-time taught Master’s degrees in the UK aligned with development themes.',
    fundingDetails:
      'Generally covers approved tuition fees, airfare, and living support under Commonwealth Scholarship Commission (CSC) terms.',
    eligibilityRequirements: [
      'Eligible Commonwealth citizens including Indian nationals.',
      'Full-time taught Master’s aligned with official CSC development themes.',
      'India Ministry of Education may require a parallel national portal application for nomination.',
    ],
    eligibleCourses: 'Full-time taught UK Master’s programmes aligned with CSC development themes (e.g., science & technology for development, global health).',
    degreeRequirements: "Recognised Bachelor's degree meeting UK Master's and CSC eligibility rules.",
    academicRequirements: 'Strong academic merit and demonstrated development impact potential.',
    englishRequirements: 'IELTS Academic or UK university-accepted English language qualification.',
    requiredDocuments: [
      'Valid passport and academic transcripts',
      'Degree proof and academic references',
      'Development impact / study plan statements',
      'Parallel national nominating portal application (India Ministry of Education, if required)',
    ],
    applicationProcedure:
      'Apply through the CSC online system AND complete any required parallel application on the India Ministry of Education nominating portal when the 2028/29 call opens in 2027.',
    applicationDeadlines:
      '2027/28 application closed 20 October 2026. Monitor the 2028/29 call during 2027.',
    renewalConditions: 'Covers the full-time taught UK Master’s duration (typically 1 year).',
    importantNotes: [
      'Do not miss the parallel India Ministry of Education portal requirement if mandated in the active call.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['UK', 'United Kingdom', 'Commonwealth', 'CSC', 'fully funded', 'taught Masters'],
  },
  {
    id: 'sch-intl-uk-chevening',
    slug: 'uk-chevening-scholarship',
    name: 'UK – Chevening Scholarship',
    country: 'United Kingdom',
    region: 'Europe',
    category: 'International Scholarships',
    fundingType: 'Fully Funded Leadership Award',
    fundingTier: 'fully_funded',
    fundingAmount: 'Fully funded one-year UK Master’s (tuition, living support & travel under Chevening terms)',
    eligibleDegreeLevels: ["Master's"],
    eligibilitySummary:
      'Fully funded one-year UK Master’s for future leaders. Requires undergraduate degree, at least 2,800 hours of post-graduation work experience, and 2-year return-home commitment.',
    applicationPeriod: 'Annual cycle (consider after gaining required post-graduation work experience)',
    applicationStatus: 'Check Official Portal',
    applicationYears: ['2027–28', '2028'],
    officialWebsite: 'https://www.chevening.org/resource-hub/guidance/eligibility/',
    officialPortalLabel: 'Chevening Official Eligibility Portal',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'UK Government’s global scholarship programme offering fully funded one-year Master’s degrees in the UK for emerging leaders with substantial post-graduation work experience.',
    fundingDetails:
      'Fully funded one-year UK Master’s covering tuition, living allowance, and travel under official Chevening terms.',
    eligibilityRequirements: [
      'Completed undergraduate degree enabling entry to a UK Master’s programme.',
      'At least 2,800 hours of work experience gained AFTER graduation.',
      'Commitment to return to home country for at least 2 years after the award ends.',
      'Not normally an immediate post-BTech route; consider after gaining required work experience.',
    ],
    eligibleCourses: 'Eligible full-time one-year taught Master’s courses at UK universities.',
    degreeRequirements: "Completed undergraduate degree plus at least 2,800 hours of post-graduation work experience.",
    academicRequirements: 'Admission to eligible UK Master’s courses and strong leadership/networking profile.',
    englishRequirements: 'Check current Chevening and UK university English requirements.',
    requiredDocuments: [
      'Undergraduate degree certificate and transcripts',
      'Proof of at least 2,800 hours of post-graduation work experience',
      'Leadership essays, references, and unconditional UK university offer by Chevening deadline',
    ],
    applicationProcedure:
      'Apply through the official Chevening online portal and separately apply to three eligible UK university Master’s courses.',
    applicationDeadlines: UNAVAILABLE_INFO_TEXT,
    renewalConditions: 'Single one-year Master’s award with mandatory 2-year return-home commitment.',
    importantNotes: [
      'Priority shortlist — Later career: Work-experience requirements (2,800 hours post-graduation) make Chevening more suitable after post-degree employment rather than immediately after BTech.',
    ],
    priorityTag: 'Later career',
    relatedCourseSlugs: [],
    searchKeywords: ['UK', 'United Kingdom', 'Chevening', 'work experience', '2800 hours', 'fully funded'],
  },
  {
    id: 'sch-intl-netherlands-nl',
    slug: 'netherlands-nl-scholarship-university-awards',
    name: 'Netherlands – NL Scholarship / University Awards',
    country: 'Netherlands',
    region: 'Europe',
    category: 'International Scholarships',
    fundingType: 'Partial First-Year Grant / University Merit Award',
    fundingTier: 'partially_funded',
    fundingAmount: 'NL Scholarship: €5,000 in first year; some universities offer €10,000–€15,000 or separate merit awards',
    eligibleDegreeLevels: ['Undergraduate', "Master's"],
    eligibilitySummary:
      'Partial funding, not a full tuition/living award. NL Scholarship provides €5,000 in the first year at participating Dutch institutions; apply through the host university.',
    applicationPeriod: 'Varies by participating Dutch university',
    applicationStatus: 'Varies by Region / Institution',
    applicationYears: ['2026–27', '2027–28', '2028'],
    officialWebsite: 'https://www.studyinnl.org/finances/nl-scholarship',
    officialPortalLabel: 'Study in NL – NL Scholarship',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Partial international student grant financed by the Dutch Ministry of Education and participating Dutch research universities and universities of applied sciences, alongside university-specific merit awards.',
    fundingDetails:
      'NL Scholarship provides €5,000 in the first year at participating institutions. Some Dutch universities separately offer €10,000–€15,000 or distinct merit awards. Partial funding only — NOT a full tuition and living award.',
    eligibilityRequirements: [
      'Must apply through a participating Dutch host university and verify exact course eligibility.',
      'Only include partial awards in your shortlist if the remaining tuition and living cost is affordable.',
    ],
    eligibleCourses: 'Participating English-taught degree programmes at Dutch universities; verify course eligibility per institution.',
    degreeRequirements: "Recognised Bachelor's degree for Master's admission.",
    academicRequirements: 'Depends on host university admission and merit selection criteria.',
    englishRequirements: 'IELTS Academic, TOEFL iBT, or Dutch university-accepted English proof.',
    requiredDocuments: [
      'Valid passport, academic transcripts, and degree proof',
      'Academic CV, motivation letter, and English test results',
      'Host university scholarship application',
    ],
    applicationProcedure:
      'Check participating universities on Study in NL and submit the scholarship application directly through the Dutch host university.',
    applicationDeadlines: 'Deadlines vary by participating Dutch university.',
    renewalConditions: 'NL Scholarship is a first-year grant (€5,000), not renewable across multiple years.',
    importantNotes: [
      'Partial funding only — does not cover full international tuition or living costs in the Netherlands.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['Netherlands', 'NL Scholarship', 'Holland', '5000', 'partial'],
  },
  {
    id: 'sch-intl-singapore-nus',
    slug: 'singapore-nus-research-scholarship',
    name: 'Singapore – NUS Research Scholarship',
    country: 'Singapore',
    region: 'Asia',
    category: 'International Scholarships',
    fundingType: 'Research Master’s / PhD Stipend + Full Tuition Waiver',
    fundingTier: 'fully_funded',
    fundingAmount:
      'Published 2026 international Master’s (Research) rate: SGD 2,900/month + full tuition waiver',
    eligibleDegreeLevels: ["Master's (Research)", 'PhD / Research'],
    eligibilitySummary:
      'For research-based Master’s and PhD at National University of Singapore (NUS). Subject to progress and assistantship requirements. Not a general taught-MSc scholarship.',
    applicationPeriod: 'Follow NUS research graduate programme intake deadlines',
    applicationStatus: 'Check Official Portal',
    applicationYears: ['2026–27', '2027–28', '2028'],
    officialWebsite: 'https://nusgs.nus.edu.sg/scholarships/nus-research-scholarship/',
    officialPortalLabel: 'NUS Graduate School Scholarship Portal',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Graduate research scholarship offered by the National University of Singapore (NUS) for outstanding candidates admitted to research-based Master’s and PhD programmes.',
    fundingDetails:
      'Published 2026 international Master’s (Research) rate: SGD 2,900/month plus full tuition fee waiver, subject to satisfactory progress and assistantship requirements.',
    eligibilityRequirements: [
      'Must apply to an eligible research-based graduate programme (Master’s by Research or PhD) at NUS.',
      'NOT a general taught-MSc coursework scholarship.',
      'Subject to academic progress and graduate assistantship requirements.',
    ],
    eligibleCourses:
      'Research-based Master’s and PhD programmes at NUS (including bioinformatics, biological sciences, and life-science research tracks).',
    degreeRequirements: "Recognised Bachelor's degree with strong research profile for Master's (Research) or PhD entry.",
    academicRequirements: 'Strong academic standing, research experience, publications/projects, and supervisor fit.',
    englishRequirements: 'IELTS Academic / TOEFL iBT as required by NUS Graduate School.',
    requiredDocuments: [
      'Valid passport and academic transcripts',
      'Research proposal / statement, CV, and research evidence',
      'Academic references and supervisor alignment',
      'English proficiency scores',
    ],
    applicationProcedure:
      'Apply directly to the relevant NUS research graduate programme and indicate interest in the NUS Research Scholarship.',
    applicationDeadlines: 'Follow the relevant NUS faculty/research graduate programme intake deadlines.',
    renewalConditions: 'Subject to satisfactory research progress and graduate assistantship obligations.',
    importantNotes: [
      'Applies strictly to research-based Master’s and PhD degrees — not general taught coursework MSc programmes.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['Singapore', 'NUS', 'Research Scholarship', 'SGD 2900', 'fully funded', 'research Masters'],
  },
  {
    id: 'sch-intl-australia-rtp',
    slug: 'australia-research-training-program-rtp',
    name: 'Australia – Research Training Program (RTP)',
    country: 'Australia',
    region: 'Oceania',
    category: 'International Scholarships',
    fundingType: 'Tuition Fee Offset + Research Stipend / Allowances',
    fundingTier: 'fully_funded',
    fundingAmount: 'May include tuition fee offset and stipend/allowances (university-administered)',
    eligibleDegreeLevels: ["Master's (Research)", 'PhD / Research'],
    eligibilitySummary:
      'For international students enrolled in accredited research Master’s or PhD at eligible Australian universities. Competitive; not for ordinary coursework Master’s.',
    applicationPeriod: 'Varies by participating Australian university research intake',
    applicationStatus: 'Varies by Region / Institution',
    applicationYears: ['2026–27', '2027–28', '2028'],
    officialWebsite:
      'https://www.education.gov.au/research-block-grants/research-training-program',
    officialPortalLabel: 'Australian Dept. of Education – RTP',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
    overview:
      'Australian Government Research Training Program (RTP) block grants administered by eligible Australian universities to fund domestic and international students in accredited research Master’s and PhD degrees.',
    fundingDetails:
      'May include a tuition fee offset, living stipend, and research allowances. Exact stipend rate and package are administered competitively by each eligible Australian university.',
    eligibilityRequirements: [
      'International students enrolled in an accredited Higher Degree by Research (research Master’s or PhD) at an eligible Australian university.',
      'University-administered and highly competitive.',
      'NOT for ordinary coursework Master’s programmes.',
    ],
    eligibleCourses: 'Accredited Research Master’s (MPhil / Master by Research) and PhD programmes at eligible Australian universities.',
    degreeRequirements: "Recognised Bachelor's (Honours/4-year research-capable) or Master's degree with research training.",
    academicRequirements: 'High academic achievement, research outputs/internships, and supervisor support.',
    englishRequirements: 'IELTS Academic, TOEFL iBT, or equivalent required by the Australian host university.',
    requiredDocuments: [
      'Academic transcripts and degree proof',
      'Research proposal, CV, and research evidence (projects/publications)',
      'Supervisor expression of interest / acceptance letter',
      'Academic references and English test scores',
    ],
    applicationProcedure:
      'Identify a research supervisor and apply directly to an eligible Australian university for an accredited Research Master’s or PhD along with RTP scholarship consideration.',
    applicationDeadlines: 'Deadlines vary by individual Australian university research round.',
    renewalConditions: 'Subject to satisfactory Higher Degree by Research progress reviews.',
    importantNotes: [
      'Strictly for accredited research Master’s and PhD degrees — not for ordinary coursework Master’s programmes.',
    ],
    relatedCourseSlugs: [],
    searchKeywords: ['Australia', 'RTP', 'Research Training Program', 'PhD', 'research Masters', 'fully funded'],
  },
];

/**
 * Phase 3 — Complete 10-Programme Biotechnology Master's Courses Directory (PDF Page 4 & Page 7)
 */
export const MASTERS_COURSES_ITEMS: MastersCourseRecord[] = [
  {
    id: 'mc-genoa-med-pharma',
    slug: 'university-of-genoa-msc-medical-pharmaceutical-biotechnology',
    university: 'University of Genoa',
    country: 'Italy',
    courseName: 'MSc Medical-Pharmaceutical Biotechnology',
    category: 'Medical & Pharmaceutical Biotechnology',
    duration: '2 years; 120 ECTS',
    durationFilter: '2 Years',
    teachingLanguage: 'English',
    languageFilter: 'English',
    overview:
      'Two-year English-taught Master’s programme (120 ECTS) focused on translational medical and pharmaceutical biotechnology, molecular pathology, genomics, stem cells, and therapeutics.',
    majorSubjects: [
      'Next-generation sequencing',
      'Neuroscience',
      'Regenerative medicine',
      'Nanotechnology',
      'Gene therapy',
      'Cancer biology',
      'Genomics & proteomics',
      'Cancer immunology',
      'Stem cells',
      'Molecular pathology & diagnostics',
    ],
    scholarshipOpportunities: [
      'Italy – Invest Your Talent in Italy (IYT) (listed on checked 2026–27 course list — confirm next call)',
      'Italy – Regional DSU scholarship (Liguria region — verify regional authority rules)',
      'Italy – MAECI Government Scholarship (check annual call eligibility)',
    ],
    relatedScholarshipSlugs: [
      'italy-invest-your-talent-in-italy-iyt',
      'italy-regional-dsu-edisu-ergo-laziodisco',
      'italy-maeci-government-scholarship',
    ],
    officialWebsite: 'https://corsi.unige.it/en/corsi/11922',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  },
  {
    id: 'mc-padua-med-biotech',
    slug: 'university-of-padua-msc-medical-biotechnologies',
    university: 'University of Padua',
    country: 'Italy',
    courseName: 'MSc Medical Biotechnologies',
    category: 'Medical & Pharmaceutical Biotechnology',
    duration: '2 years',
    durationFilter: '2 Years',
    teachingLanguage: 'English',
    languageFilter: 'English',
    overview:
      'Two-year English-taught Master’s focusing on biotechnology methods and instrumentation for the prevention, diagnosis, and therapy of human disease, backed by practical laboratory experience.',
    majorSubjects: [
      'Biotechnology methods & instrumentation',
      'Human disease prevention, diagnosis & therapy',
      'Practical laboratory training',
      'Cellular-level biology',
      'Tissue-level biology',
    ],
    scholarshipOpportunities: [
      'Italy – Regional DSU scholarship (Veneto region — verify regional authority rules)',
      'Italy – MAECI Government Scholarship (check annual call eligibility)',
      'Check University of Padua merit/regional calls (verify whether eligible for IYT in next call)',
    ],
    relatedScholarshipSlugs: [
      'italy-regional-dsu-edisu-ergo-laziodisco',
      'italy-maeci-government-scholarship',
    ],
    officialWebsite: 'https://www.unipd.it/en/corsi-di-laurea/medical-biotechnologies',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  },
  {
    id: 'mc-padua-pharma-biotech',
    slug: 'university-of-padua-msc-pharmaceutical-biotechnologies',
    university: 'University of Padua',
    country: 'Italy',
    courseName: 'MSc Pharmaceutical Biotechnologies',
    category: 'Medical & Pharmaceutical Biotechnology',
    duration: '2 years',
    durationFilter: '2 Years',
    teachingLanguage: 'English',
    languageFilter: 'English',
    overview:
      'Two-year English-taught biopharmaceutical research Master’s covering molecular biology, genetic/protein engineering, medicine development, formulation, analytical quality control, and regulation.',
    majorSubjects: [
      'Biopharmaceutical research',
      'Molecular biology & structural biochemistry',
      'Genetic & protein engineering',
      'Medicine development & production',
      'Formulation & analysis',
      'Quality control & regulation',
    ],
    scholarshipOpportunities: [
      'Italy – Invest Your Talent in Italy (IYT) (listed on checked 2026–27 course list — confirm next call)',
      'Italy – Regional DSU scholarship (verify regional authority rules)',
      'Italy – MAECI Government Scholarship (check annual call eligibility)',
    ],
    relatedScholarshipSlugs: [
      'italy-invest-your-talent-in-italy-iyt',
      'italy-regional-dsu-edisu-ergo-laziodisco',
      'italy-maeci-government-scholarship',
    ],
    officialWebsite:
      'https://www.unipd.it/en/corsi-di-laurea/pharmaceutical-biotechnologies-biotecnologie-farmaceutiche',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  },
  {
    id: 'mc-marburg-mol-biotech',
    slug: 'university-of-marburg-msc-molecular-biotechnology',
    university: 'University of Marburg',
    country: 'Germany',
    courseName: 'MSc Molecular Biotechnology',
    category: 'Molecular Biotechnology & Life Sciences',
    duration: '2 years; 120 ECTS',
    durationFilter: '2 Years',
    teachingLanguage: 'English',
    languageFilter: 'English',
    overview:
      'Two-year English-taught Master’s (120 ECTS) in gene editing, DNA technology, protein engineering, and synthetic biology with practical lab research and industry collaboration/internship opportunities.',
    majorSubjects: [
      'Gene editing',
      'DNA technology',
      'Protein engineering',
      'Synthetic biology',
      'Practical laboratory research',
      'Industry collaboration / internship opportunities',
    ],
    scholarshipOpportunities: [
      'Germany – DAAD Master’s Scholarships (verify exact course eligibility in active DAAD call)',
      'Germany – Deutschlandstipendium (partial merit award through host university)',
    ],
    relatedScholarshipSlugs: [
      'germany-daad-masters-scholarships',
      'germany-deutschlandstipendium',
    ],
    officialWebsite:
      'https://www.uni-marburg.de/en/studying/after-your-first-degree/masters-programs/degree-programs/molecular-biotechnology-m-sc',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  },
  {
    id: 'mc-gottingen-mol-life-sci',
    slug: 'university-of-gottingen-msc-molecular-life-sciences',
    university: 'University of Göttingen',
    country: 'Germany',
    courseName: 'MSc Molecular Life Sciences: Microbiology, Biotechnology and Biochemistry',
    category: 'Molecular Biotechnology & Life Sciences',
    duration: 'Research-oriented Master’s (verify duration on official site)',
    durationFilter: 'Verify / Research-Oriented',
    teachingLanguage: 'English',
    languageFilter: 'English',
    overview:
      'Research-oriented, English-taught graduate programme integrating applied microbiology, genetics, plant–microbe interactions, applied bioinformatics, structural biochemistry, and project-based research.',
    majorSubjects: [
      'Applied microbiology',
      'Genetics',
      'Plant–microbe interactions',
      'Applied bioinformatics',
      'Structural biochemistry',
      'Biophysics & enzyme catalysis',
      'Project-based research',
    ],
    scholarshipOpportunities: [
      'Germany – DAAD Master’s Scholarships (verify exact course eligibility in active DAAD call)',
      'Germany – Deutschlandstipendium (partial merit award through host university)',
    ],
    relatedScholarshipSlugs: [
      'germany-daad-masters-scholarships',
      'germany-deutschlandstipendium',
    ],
    officialWebsite:
      'https://www.uni-goettingen.de/en/msc/phd%2Bmolecular%2Blife%2Bsciences%3A%2Bmicrobiology%2C%2Bbiotechnology%2Band%2Bbiochemistry/35341.html',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  },
  {
    id: 'mc-anhalt-mol-biotech',
    slug: 'anhalt-university-msc-molecular-biotechnology',
    university: 'Anhalt University',
    country: 'Germany',
    courseName: 'MSc Molecular Biotechnology',
    category: 'Molecular Biotechnology & Life Sciences',
    duration: '3 semesters',
    durationFilter: '3 Semesters',
    teachingLanguage: 'English',
    languageFilter: 'English',
    overview:
      'Three-semester English-taught Master’s covering molecular biotechnology and genetic engineering for biological/medical research, recombinant drug/metabolite production, technical enzymes, and food/environmental applications.',
    majorSubjects: [
      'Molecular biotechnology & genetic engineering',
      'Recombinant drug & metabolite production',
      'Technical enzymes',
      'Cellular detection',
      'Environmental management',
      'Food production biotechnology',
    ],
    scholarshipOpportunities: [
      'Germany – DAAD Master’s Scholarships (verify exact course & tuition-free STEM eligibility in DAAD database)',
      'Germany – Deutschlandstipendium (partial merit award through host university)',
    ],
    relatedScholarshipSlugs: [
      'germany-daad-masters-scholarships',
      'germany-deutschlandstipendium',
    ],
    officialWebsite: null,
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  },
  {
    id: 'mc-ucc-bioinformatics',
    slug: 'university-college-cork-msc-bioinformatics-computational-biology',
    university: 'University College Cork',
    country: 'Ireland',
    courseName: 'MSc Bioinformatics & Computational Biology',
    category: 'Bioinformatics & Computational Biology',
    duration: '1 year full-time',
    durationFilter: '1 Year',
    teachingLanguage: 'English',
    languageFilter: 'English',
    overview:
      'One-year full-time English-taught MSc training graduates in genome sequence analysis, microbiome/population variation, gene expression, protein structure prediction, proteomics data, systems biology, and a 3-month research project.',
    majorSubjects: [
      'Genome sequence analysis',
      'Microbiome & population variation',
      'Gene expression & sequence alignment',
      'Genome assembly',
      'Protein structure prediction',
      'Proteomics data analysis',
      'Systems biology',
      '3-month research project',
    ],
    scholarshipOpportunities: [
      'Ireland – Government of Ireland International Education Scholarship (GOI-IES) (strong 1-year fit — requires eligible offer & HEA application)',
    ],
    relatedScholarshipSlugs: ['ireland-government-of-ireland-ies'],
    officialWebsite: 'https://www.ucc.ie/en/ckr33/',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  },
  {
    id: 'mc-nycu-bioinformatics',
    slug: 'nycu-institute-of-bioinformatics-and-systems-biology',
    university: 'National Yang Ming Chiao Tung University (NYCU)',
    country: 'Taiwan',
    courseName: 'Institute of Bioinformatics and Systems Biology (Master’s)',
    category: 'Bioinformatics & Computational Biology',
    duration: 'Master’s (verify duration on official site)',
    durationFilter: '2 Years / Standard Master’s',
    teachingLanguage: 'English-medium courses available',
    languageFilter: 'English-Medium Available',
    overview:
      'Graduate bioinformatics and systems biology programme at NYCU with English-medium courses covering high-throughput sequence analysis, structural bioinformatics, biological machine learning, and computational systems biology.',
    majorSubjects: [
      'Biological sequence analysis & high-throughput technologies',
      'Structural bioinformatics',
      'Biological machine learning',
      'Statistical thermodynamics',
      'Computational systems biology',
    ],
    scholarshipOpportunities: [
      'Taiwan – MOE Taiwan Scholarship (apply separately to Taiwan representative office & university)',
      'University-level Taiwan graduate scholarships (verify directly with NYCU)',
    ],
    relatedScholarshipSlugs: ['taiwan-moe-taiwan-scholarship'],
    officialWebsite: 'https://ceb.nycu.edu.tw/en/ibsb/',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  },
  {
    id: 'mc-ntu-biotech',
    slug: 'ntu-institute-of-biotechnology-masters',
    university: 'National Taiwan University (NTU)',
    country: 'Taiwan',
    courseName: 'Institute of Biotechnology Master’s',
    category: 'Biotechnology & Industry Applications',
    duration: 'Master’s (verify duration & intake rules)',
    durationFilter: '2 Years / Standard Master’s',
    teachingLanguage: 'Verify language and intake rules',
    languageFilter: 'Verify Language Rules',
    overview:
      'Graduate Master’s programme at NTU’s Institute of Biotechnology combining core biotechnology techniques with industry management, industrial strategies, electives, and thesis research.',
    majorSubjects: [
      'Biotechnology core techniques',
      'Industry management & applications',
      'Industrial biotechnology strategies',
      'Graduate electives',
      'Thesis research',
    ],
    scholarshipOpportunities: [
      'Taiwan – MOE Taiwan Scholarship (apply separately to Taiwan representative office & NTU)',
      'University graduate scholarships (verify directly with NTU)',
    ],
    relatedScholarshipSlugs: ['taiwan-moe-taiwan-scholarship'],
    officialWebsite: 'https://iob.ntu.edu.tw/en/student/marule?locale=zh_cn',
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  },
  {
    id: 'mc-nthu-mcb-biotech',
    slug: 'nthu-molecular-cellular-biology-biotechnology-bioinformatics',
    university: 'National Tsing Hua University (NTHU)',
    country: 'Taiwan',
    courseName: 'Molecular and Cellular Biology / Biotechnology / Bioinformatics and Structural Biology',
    category: 'Molecular Biotechnology & Life Sciences',
    duration: 'Master’s (verify duration on official site)',
    durationFilter: '2 Years / Standard Master’s',
    teachingLanguage: 'Check current English-taught course requirements',
    languageFilter: 'Verify Language Rules',
    overview:
      'Graduate pathways at NTHU spanning molecular/cellular biology, biotechnology, bioinformatics, and structural biology. Review department course lists and supervisor research themes before applying.',
    majorSubjects: [
      'Molecular & cellular biology',
      'Biotechnology',
      'Bioinformatics',
      'Structural biology',
      'Supervisor-led research themes',
    ],
    scholarshipOpportunities: [
      'Taiwan – MOE Taiwan Scholarship (apply separately to Taiwan representative office & NTHU)',
      'University / supervisor research funding (verify directly with NTHU)',
    ],
    relatedScholarshipSlugs: ['taiwan-moe-taiwan-scholarship'],
    officialWebsite: null,
    lastVerifiedDate: SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  },
];

/**
 * PDF Section 4 — Match Course Type to Scholarship Route
 */
export const COURSE_TO_SCHOLARSHIP_ROUTES: CourseToScholarshipRoute[] = [
  {
    id: 'route-bioinfo',
    careerInterest: 'Bioinformatics / computational biology',
    courseTypes: 'Bioinformatics, computational biology, genomics, systems biology, biostatistics, AI in biology',
    fundingRoutes:
      'Erasmus Mundus; Ireland GOI-IES; Taiwan MOE; qualifying DAAD STEM calls; NUS research Master’s; university awards',
    relatedScholarshipSlugs: [
      'erasmus-mundus-joint-masters-europe',
      'ireland-government-of-ireland-ies',
      'taiwan-moe-taiwan-scholarship',
      'germany-daad-masters-scholarships',
      'singapore-nus-research-scholarship',
    ],
  },
  {
    id: 'route-molbio',
    careerInterest: 'Molecular biology / genomics / proteomics',
    courseTypes: 'Molecular biotechnology, molecular life sciences, genomics, molecular medicine, proteomics',
    fundingRoutes: 'Italy DSU/IYT where listed; Erasmus Mundus; MEXT; CSC; Taiwan MOE; DAAD',
    relatedScholarshipSlugs: [
      'italy-regional-dsu-edisu-ergo-laziodisco',
      'italy-invest-your-talent-in-italy-iyt',
      'erasmus-mundus-joint-masters-europe',
      'japan-mext-research-students',
      'china-chinese-government-scholarship-csc',
      'taiwan-moe-taiwan-scholarship',
      'germany-daad-masters-scholarships',
    ],
  },
  {
    id: 'route-drug',
    careerInterest: 'Drug discovery / pharmaceutical biotech',
    courseTypes: 'Pharmaceutical biotechnology, medical-pharmaceutical biotechnology, molecular pharmacology',
    fundingRoutes: 'Italy IYT/DSU; France Eiffel nomination; Erasmus Mundus; CSC; university awards',
    relatedScholarshipSlugs: [
      'italy-invest-your-talent-in-italy-iyt',
      'italy-regional-dsu-edisu-ergo-laziodisco',
      'france-eiffel-excellence-scholarship',
      'erasmus-mundus-joint-masters-europe',
      'china-chinese-government-scholarship-csc',
    ],
  },
  {
    id: 'route-industrial',
    careerInterest: 'Industrial biotechnology / bioprocess',
    courseTypes: 'Industrial biotechnology, bioprocess engineering, fermentation, synthetic biology, biomanufacturing',
    fundingRoutes: 'Italy DSU; IYT if course listed; qualifying DAAD STEM; Erasmus Mundus',
    relatedScholarshipSlugs: [
      'italy-regional-dsu-edisu-ergo-laziodisco',
      'italy-invest-your-talent-in-italy-iyt',
      'germany-daad-masters-scholarships',
      'erasmus-mundus-joint-masters-europe',
    ],
  },
  {
    id: 'route-immuno',
    careerInterest: 'Immunology / infection / translational research',
    courseTypes: 'Molecular medicine, immunology, infection biology, biomedical sciences, microbiology',
    fundingRoutes: 'Erasmus Mundus; MEXT; GOI-IES; CSC; Taiwan MOE; research Master’s awards',
    relatedScholarshipSlugs: [
      'erasmus-mundus-joint-masters-europe',
      'japan-mext-research-students',
      'ireland-government-of-ireland-ies',
      'china-chinese-government-scholarship-csc',
      'taiwan-moe-taiwan-scholarship',
    ],
  },
  {
    id: 'route-stemcells',
    careerInterest: 'Stem cells / regenerative medicine',
    courseTypes: 'Medical biotechnology, stem cell biology, regenerative medicine, tissue engineering',
    fundingRoutes: 'Erasmus Mundus; France Eiffel institutional nomination; MEXT; Taiwan MOE; university research awards',
    relatedScholarshipSlugs: [
      'erasmus-mundus-joint-masters-europe',
      'france-eiffel-excellence-scholarship',
      'japan-mext-research-students',
      'taiwan-moe-taiwan-scholarship',
    ],
  },
];

/**
 * Phase 4.1 — Eligibility Guide (PDF Section 5)
 */
export const ELIGIBILITY_GUIDE_SECTIONS: EligibilityGuideSection[] = [
  {
    id: 'elig-degree',
    title: 'Educational Qualifications',
    summary:
      'Most biotechnology Master’s programmes require a recognised Bachelor’s degree in a life-science or allied discipline.',
    points: [
      'Recognised Bachelor’s in Biotechnology, Biology, Biochemistry, Microbiology, Biomedical Science, or a related field.',
      'Some programmes require specific undergraduate credits in chemistry, mathematics, physics, genetics, cell biology, or programming.',
      'For Indian 4-year BTech Biotechnology students graduating in 2028, confirm exact graduation dates and whether each scholarship accepts final-year applicants.',
    ],
  },
  {
    id: 'elig-grades',
    title: 'Academic Grades',
    summary:
      'There is no single universal CGPA cutoff across global or Indian biotechnology scholarships.',
    points: [
      'Competitive scholarships typically expect high grades, class rank, or clear evidence of academic excellence.',
      'Universities convert Indian CGPA / percentage scales using their own institutional formulas.',
      'Do NOT self-convert your Indian CGPA unless the application portal explicitly instructs you to do so.',
    ],
  },
  {
    id: 'elig-english',
    title: 'English-Language Requirements',
    summary:
      'International English-taught programmes generally require standardised proficiency proof.',
    points: [
      'IELTS Academic, TOEFL iBT, or an accepted alternative may be required.',
      'Check both overall score thresholds and individual section (reading, writing, listening, speaking) requirements.',
      'Some universities accept an official Medium of Instruction (MOI) certificate if the previous degree was entirely English-taught — never assume an automatic waiver.',
    ],
  },
  {
    id: 'elig-research',
    title: 'Research Experience & Profile',
    summary:
      'Hands-on scientific depth significantly strengthens research-focused Master’s and fellowship applications.',
    points: [
      'Wet-lab or dry-lab internships, laboratory methods, software/bioinformatics skills, and academic projects.',
      'Publications, conference poster/oral presentations, and concise research statements.',
      'Strong academic/research reference letters from professors or lab supervisors who directly supervised your work.',
    ],
  },
  {
    id: 'elig-special',
    title: 'Special Eligibility Conditions',
    summary:
      'Individual schemes impose targeted eligibility rules beyond grades and degrees.',
    points: [
      'Nationality, age limits, and domicile rules (studying in an Indian state does not automatically confer domicile there).',
      'Family income/assets thresholds (e.g., Indian schemes and Italian regional DSU/EDISU/ER.GO aid).',
      'Post-graduation work experience & return-home commitments (e.g., Chevening requires 2,800 hours post-graduation work experience and a 2-year return-home commitment).',
      'Supervisor acceptance, pre-admission letters, institutional nomination (e.g., France Eiffel), or separate university admission.',
    ],
  },
];

/**
 * Phase 4.2 — Interactive Document Checklist (PDF Section 6 — all 12 items)
 */
export const DOCUMENT_CHECKLIST_ITEMS: DocumentChecklistItem[] = [
  {
    id: 'doc-passport',
    document: 'Passport',
    preparationNotes: 'Valid passport; some countries require validity well beyond arrival.',
    category: 'Identity & Academic',
    mandatoryNote: 'Essential for international applications',
  },
  {
    id: 'doc-transcripts',
    document: 'Academic transcripts',
    preparationNotes: 'All semester-wise marksheets, grading scale and current transcript if final degree is pending.',
    category: 'Identity & Academic',
    mandatoryNote: 'Required by all universities & awards',
  },
  {
    id: 'doc-degree-proof',
    document: 'Degree certificate / expected graduation proof',
    preparationNotes: 'Final degree if graduated; otherwise official enrolment letter and expected completion date where permitted.',
    category: 'Identity & Academic',
    mandatoryNote: 'Confirm final-year applicant acceptance',
  },
  {
    id: 'doc-academic-cv',
    document: 'Academic CV',
    preparationNotes: 'Education, projects, internships, laboratory methods, software, publications, awards and presentations.',
    category: 'Application Essays & References',
    mandatoryNote: 'Keep concise & research-focused',
  },
  {
    id: 'doc-sop',
    document: 'Statement of Purpose (SOP / motivation letter)',
    preparationNotes: 'Why this course, why this university/country, research interests, career plan and scholarship rationale.',
    category: 'Application Essays & References',
    mandatoryNote: 'Tailor to each programme & award',
  },
  {
    id: 'doc-research-proposal',
    document: 'Research proposal / study plan',
    preparationNotes: 'Often needed for research degrees, MEXT, CSC, Taiwan supervisor-based applications and some university awards.',
    category: 'Application Essays & References',
    mandatoryNote: 'Key for MEXT, CSC, Taiwan & research tracks',
  },
  {
    id: 'doc-lors',
    document: 'Recommendation letters',
    preparationNotes: 'Usually 2–3 academic/research references. Ask supervisors early and share CV, transcript and course details.',
    category: 'Application Essays & References',
    mandatoryNote: 'Request 4–6 weeks ahead of calls',
  },
  {
    id: 'doc-english-test',
    document: 'IELTS / TOEFL or accepted waiver',
    preparationNotes: 'IELTS/TOEFL or accepted waiver evidence. Check overall and individual section scores.',
    category: 'Tests, Research & Special',
    mandatoryNote: 'Never assume automatic MOI waiver',
  },
  {
    id: 'doc-research-evidence',
    document: 'Research evidence',
    preparationNotes: 'Internship certificates, project summaries, publications, poster/oral presentation awards and portfolio links.',
    category: 'Tests, Research & Special',
    mandatoryNote: 'Strengthens competitive evaluations',
  },
  {
    id: 'doc-financial',
    document: 'Financial documents',
    preparationNotes: 'For Italian regional aid: family income, tax, property/assets and family-composition evidence, translated/legalised as specified.',
    category: 'Tests, Research & Special',
    mandatoryNote: 'Required for need-based & visa steps',
  },
  {
    id: 'doc-category-domicile',
    document: 'Category / domicile / disability certificates (where applicable)',
    preparationNotes: 'Only where relevant; use official formats and current validity.',
    category: 'Tests, Research & Special',
    mandatoryNote: 'Applicable to targeted Indian schemes',
  },
  {
    id: 'doc-admission-supervisor',
    document: 'Admission / supervisor letter',
    preparationNotes: 'Some awards require an offer first; others require pre-admission or supervisor acceptance.',
    category: 'Tests, Research & Special',
    mandatoryNote: 'Check offer-first vs nomination rules',
  },
];

/**
 * Phase 4.3 — Suggested 2028 Master's Intake Application Calendar (PDF Section 7)
 */
export const APPLICATION_CALENDAR_2028: ApplicationCalendarEntry[] = [
  {
    id: 'cal-dec26-mar27',
    period: 'Dec 2026 – Mar 2027',
    headline: 'Shortlist universities and prepare documents',
    actionPlan:
      'Shortlist programmes and prerequisites; prepare CV, transcripts, references and research statement; take IELTS/TOEFL if needed; monitor Taiwan, China and university calls.',
    stageType: 'planning',
  },
  {
    id: 'cal-apr-jun27',
    period: 'Apr – Jun 2027',
    headline: 'Monitor MEXT, IYT and MAECI calls',
    actionPlan:
      'Monitor MEXT 2028 Embassy Recommendation; track IYT/MAECI calls; contact research supervisors; submit early university applications.',
    stageType: 'monitoring',
  },
  {
    id: 'cal-jul-sep27',
    period: 'Jul – Sep 2027',
    headline: 'Apply to European universities and regional scholarships',
    actionPlan:
      'Apply to European universities with early deadlines; prepare Italian regional scholarship income documents; monitor university merit awards.',
    stageType: 'application',
  },
  {
    id: 'cal-oct27-jan28',
    period: 'Oct 2027 – Jan 2028',
    headline: 'Monitor Erasmus Mundus and other scholarship applications',
    actionPlan:
      'Many Erasmus Mundus and European scholarship calls; monitor Ireland GOI-IES, DAAD and France Eiffel nomination timelines.',
    stageType: 'application',
  },
  {
    id: 'cal-feb-may28',
    period: 'Feb – May 2028',
    headline: 'Admission decisions, visa and travel planning',
    actionPlan:
      'Follow admission and scholarship decisions; complete visa, insurance, accommodation and finance planning.',
    stageType: 'decision',
  },
  {
    id: 'cal-before-accepting',
    period: 'Before accepting',
    headline: 'Verify full net cost, duration & renewal',
    actionPlan:
      'Calculate tuition after waiver + rent + food + insurance + travel + visa minus confirmed scholarship. Confirm award duration and renewal.',
    stageType: 'verification',
  },
];

/**
 * PDF Section 8 — Practical Application Strategy
 */
export const PRACTICAL_APPLICATION_STRATEGY: string[] = [
  'Apply to the course and scholarship separately where required. An admission offer does not automatically award funding.',
  'Prioritise awards with living support, not just tuition discounts. Italy regional awards, Erasmus Mundus, MEXT, CSC, GKS and selected government awards may provide broader support, but exact coverage differs.',
  'Apply across more than one country and include partial awards only if the remaining cost is affordable.',
  'Check the exact eligible course list for IYT, Erasmus Mundus and DAAD; not every biotechnology Master’s is covered.',
  'Use official portals. No legitimate scholarship requires payment to guarantee selection.',
  'Confirm whether the stipend is paid monthly, taxable, renewable, and combinable with other aid.',
];

/**
 * PDF Section 9 — Priority Shortlist
 */
export const PRIORITY_SHORTLIST_ITEMS: PriorityShortlistEntry[] = [
  {
    id: 'ps-italy-dsu',
    priority: 'High',
    route: 'Italy regional DSU / EDISU / ER.GO',
    reason: 'Need-based route may combine tuition relief, meals/accommodation and cash contribution.',
    relatedScholarshipSlugs: ['italy-regional-dsu-edisu-ergo-laziodisco'],
  },
  {
    id: 'ps-erasmus',
    priority: 'High',
    route: 'Erasmus Mundus Joint Masters',
    reason: 'Potential full funding; target molecular biology, infection biology, genomics or bioinformatics.',
    relatedScholarshipSlugs: ['erasmus-mundus-joint-masters-europe'],
  },
  {
    id: 'ps-taiwan',
    priority: 'High',
    route: 'Taiwan MOE + university scholarships',
    reason: 'Master’s stipend and tuition support; research options in biotechnology and computational biology.',
    relatedScholarshipSlugs: ['taiwan-moe-taiwan-scholarship'],
  },
  {
    id: 'ps-mext',
    priority: 'High',
    route: 'MEXT Japan',
    reason: 'Strong graduate research funding in biology/biotechnology; prepare for next embassy cycle.',
    relatedScholarshipSlugs: ['japan-mext-research-students'],
  },
  {
    id: 'ps-csc',
    priority: 'High',
    route: 'China CSC',
    reason: 'Full funding route; 2027/28 calls appearing; verify university and supervisor fit.',
    relatedScholarshipSlugs: ['china-chinese-government-scholarship-csc'],
  },
  {
    id: 'ps-ireland',
    priority: 'Medium–High',
    route: 'Ireland GOI-IES',
    reason: 'Strong match for MSc bioinformatics/computational biology; 2027 call not yet published.',
    relatedScholarshipSlugs: ['ireland-government-of-ireland-ies'],
  },
  {
    id: 'ps-daad',
    priority: 'Medium–High',
    route: 'DAAD Germany',
    reason: 'Good for tuition-free STEM Master’s if the exact course and DAAD call qualify.',
    relatedScholarshipSlugs: ['germany-daad-masters-scholarships'],
  },
  {
    id: 'ps-eiffel',
    priority: 'Medium',
    route: 'France Eiffel',
    reason: 'Biology/health eligible; highly competitive and institution-nominated; tuition not directly paid by Eiffel.',
    relatedScholarshipSlugs: ['france-eiffel-excellence-scholarship'],
  },
  {
    id: 'ps-gatb',
    priority: 'India option',
    route: 'GAT-B / DBT-supported MSc',
    reason: 'Domestic route with stipend at participating programmes; requires exam and supported-course admission.',
    relatedScholarshipSlugs: ['dbt-gat-b-postgraduate-stipend'],
  },
  {
    id: 'ps-chevening',
    priority: 'Later career',
    route: 'Chevening / Fulbright-Nehru',
    reason: 'Work-experience requirements make these more suitable after post-degree employment.',
    relatedScholarshipSlugs: ['uk-chevening-scholarship'],
  },
];
