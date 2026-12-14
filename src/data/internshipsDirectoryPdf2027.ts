import type { Internship } from '../types';

/**
 * Structured data extracted verbatim from:
 * "Biotechnology Internship Directory — India + International | Research, Laboratory & Computational Opportunities"
 * 2027 planning edition · Information checked: 14 December 2026
 * Asset path: /assets/aistudio/All_Biotechnology_Internships_India_and_Abroad_2027_a1889b88.pdf
 */

export const INTERNSHIP_DIRECTORY_PDF_2027_URL =
  '/assets/aistudio/All_Biotechnology_Internships_India_and_Abroad_2027_a1889b88.pdf';

export const PDF_2027_INTERNSHIPS: Internship[] = [
  // =========================================================================
  // SECTION 1: INDIA — CURRENT 2027 OPPORTUNITIES (5)
  // =========================================================================
  {
    id: 'intern-2027-csir-iicb',
    slug: 'csir-iicb-kolkata-summer-internship-2027',
    title: 'CSIR–Indian Institute of Chemical Biology (IICB), Kolkata — Summer Internship 2027',
    organization: 'CSIR–Indian Institute of Chemical Biology (IICB)',
    location: 'Kolkata, West Bengal (India)',
    mode: 'On-site Lab',
    stipend: 'Unpaid (No programme fee; accommodation not provided)',
    duration: 'Summer 2027',
    deadline: '2027-01-31',
    category: 'Summer Fellowship',
    eligibility:
      'UG/PG students in biological and chemical sciences. Online form plus hard-copy application and recommendation letter are mandatory (window: 1–31 January 2027).',
    description:
      'Biological and chemical sciences summer internship at CSIR–IICB Kolkata. Application window: 1–31 January 2027. No programme fee; accommodation not provided. Prepare a 250-word statement of purpose, Class 10/12 and university marksheets, recommendation letter and photograph.',
    learningOutcomes: [
      'Hands-on laboratory training in biological and chemical sciences at a premier CSIR institute',
      'Direct research exposure in molecular biology, cloning, microbiology, and infection biology',
    ],
    skillsRequired: ['250-word Statement of Purpose', 'Recommendation Letter', 'Class 10/12 & University Marksheets'],
    source: {
      name: 'CSIR–IICB Official Notification PDF (Checked 14 Dec 2026)',
      url: 'https://iicb.res.in/sites/default/files/news-events/Notification%20CSIR-IICB%20Summer%20Internship%20Program-UG%20PG.pdf',
      isExternal: true,
    },
    applicationUrl:
      'https://iicb.res.in/sites/default/files/news-events/Notification%20CSIR-IICB%20Summer%20Internship%20Program-UG%20PG.pdf',
    featured: true,
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Window: 1–31 Jan 2027.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-jncasr-srfp',
    slug: 'jncasr-summer-research-fellowship-programme-2027',
    title: 'JNCASR — Summer Research Fellowship Programme 2027',
    organization: 'Jawaharlal Nehru Centre for Advanced Scientific Research (JNCASR)',
    location: 'Bengaluru, Karnataka (India)',
    mode: 'On-site Lab',
    stipend: '₹12,500 / month + Eligible Round-Trip Train Travel',
    duration: '2 Months (Summer 2027)',
    deadline: '2027-01-15',
    category: 'Summer Fellowship',
    eligibility:
      'Undergraduate and eligible students in life, chemical, physical sciences or engineering. Check minimum marks and semester requirements in current JNCASR guidelines.',
    description:
      'Two-month research placement in life, chemical, physical sciences or engineering. Deadline listed: 15 January 2027. Fellowship: ₹12,500/month plus eligible round-trip train travel support.',
    learningOutcomes: [
      'Two-month mentored laboratory research placement in life or interdisciplinary sciences',
      'Exposure to advanced biomedical, molecular, and experimental workflows',
    ],
    skillsRequired: ['Academic Transcripts', 'Statement of Purpose', 'Faculty Recommendation'],
    source: {
      name: 'JNCASR Official Portal (Checked 14 Dec 2026)',
      url: 'https://www.jncasr.ac.in/',
      isExternal: true,
    },
    applicationUrl: 'https://www.jncasr.ac.in/',
    featured: true,
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Deadline listed: 15 Jan 2027.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-ngsf',
    slug: 'next-gen-scientists-foundation-ngsf-internship-2027',
    title: 'Next Gen Scientists Foundation (NGSF) — Internship 2027',
    organization: 'Next Gen Scientists Foundation (NGSF)',
    location: 'Pan-India Host Institutes / Remote Computational Track',
    mode: 'Hybrid',
    stipend: '₹6,000 / month (on-site) or ₹3,000 / month (remote), up to 3 months',
    duration: '2 Months (56 days min) or 3 Months (84 days min)',
    deadline: '2027-03-30',
    category: 'Summer Fellowship',
    eligibility:
      'Undergraduate/life-science students pursuing research with an eligible PI mentor at an Indian institute (on-site or limited remote computational biology placements).',
    description:
      'Life-science research with a PI at an Indian institute; on-site and limited remote computational biology placements. Deadline: 30 March 2027. Duration: 2 months (56 days minimum) or 3 months (84 days minimum). Stipend listed: ₹6,000/month on-site or ₹3,000/month remote, up to 3 months. Identify an eligible PI mentor.',
    learningOutcomes: [
      'Independent research project with an approved Indian Principal Investigator (PI)',
      'Supports both wet-lab life sciences and remote computational biology tracks',
    ],
    skillsRequired: ['PI Mentor Identification', 'Research Proposal / SOP', 'Python / R (for remote computational track)'],
    source: {
      name: 'NGSF Official Internship Portal (Checked 14 Dec 2026)',
      url: 'https://ngsf.in/ngs-internship-program/',
      isExternal: true,
    },
    applicationUrl: 'https://ngsf.in/ngs-internship-program/',
    featured: true,
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Deadline: 30 Mar 2027.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-amgen-asia',
    slug: 'amgen-scholars-asia-2027',
    title: 'Amgen Scholars Asia 2027 (India, Singapore, Japan & China)',
    organization: 'Amgen Scholars Program (IIIT Hyderabad, Kyoto, NUS, UTokyo, Tsinghua)',
    location: 'IIIT Hyderabad / Kyoto / NUS Singapore / UTokyo / Tsinghua',
    mode: 'On-site Lab',
    stipend: 'Host-Specific Stipend, Housing & Travel Support',
    duration: '8 Weeks (Summer 2027)',
    deadline: '2027-02-01',
    category: 'Summer Fellowship',
    eligibility:
      'Undergraduate-only biomedical/biotechnology research. Each host (IIIT Hyderabad, Kyoto University, NUS, University of Tokyo, Tsinghua University) has its own nationality, year-of-study, portal, and funding rules.',
    description:
      'Eight-week undergraduate biomedical/biotechnology research programme across Asian host institutions including IIIT Hyderabad, Kyoto University, NUS, University of Tokyo, and Tsinghua University. Deadline listed: 1 February 2027. Verify host-specific eligibility and support on the official portal.',
    learningOutcomes: [
      'Eight weeks of intensive undergraduate biomedical and biotechnology research',
      'International research symposium participation and scientific mentorship',
    ],
    skillsRequired: ['Molecular Biology / Biomedical Sciences', 'Academic Transcripts', 'Statement of Purpose & Referees'],
    source: {
      name: 'Amgen Scholars Asia Official Page (Checked 14 Dec 2026)',
      url: 'https://amgenscholars.com/asia-program/',
      isExternal: true,
    },
    applicationUrl: 'https://amgenscholars.com/asia-program/',
    featured: true,
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Deadline listed: 1 Feb 2027.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-icts-tifr',
    slug: 'icts-tifr-summer-research-programme-2027',
    title: 'ICTS–TIFR Summer Research Programme',
    organization: 'International Centre for Theoretical Sciences (ICTS–TIFR)',
    location: 'Bengaluru, Karnataka (India)',
    mode: 'On-site Lab',
    stipend: 'Call-Specific Stipend & Accommodation',
    duration: 'Summer 2027',
    deadline: '2026-12-15',
    category: 'Summer Fellowship',
    eligibility:
      'Undergraduate and postgraduate students across science and interdisciplinary areas. Verify exact eligibility and imminent call deadline immediately on the official ICTS site.',
    description:
      'Research placements across science and interdisciplinary areas at ICTS–TIFR. The 2027 call was reported with a 15 December 2026 deadline; check the official site immediately because the deadline is imminent. Stipend and accommodation details are call-specific.',
    learningOutcomes: [
      'Interdisciplinary research placement in quantitative and biological sciences',
      'Mentorship from TIFR/ICTS faculty researchers',
    ],
    skillsRequired: ['Quantitative / Interdisciplinary Science Foundation', 'Academic Transcripts', 'Referees'],
    source: {
      name: 'ICTS–TIFR Official Site (Checked 14 Dec 2026)',
      url: 'https://www.icts.res.in/',
      isExternal: true,
    },
    applicationUrl: 'https://www.icts.res.in/',
    featured: true,
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Imminent 15 Dec 2026 call deadline.',
    lastVerificationDate: '2026-12-14',
  },

  // =========================================================================
  // SECTION 3: INTERNATIONAL — STRUCTURED RESEARCH PROGRAMMES (15 additional;
  // Amgen Scholars Asia is already listed above)
  // =========================================================================
  {
    id: 'intern-2027-amgen-europe',
    slug: 'amgen-scholars-europe-2027',
    title: 'Amgen Scholars Europe',
    organization: 'Amgen Scholars Program — European Host Universities',
    location: 'Europe (International)',
    mode: 'On-site Lab',
    stipend: 'Host-Specific Fellowship Support',
    duration: 'Summer (8–10 Weeks)',
    deadline: 'Rolling / Check Host Deadlines',
    category: 'Summer Fellowship',
    eligibility:
      'CAUTION: Host sites set their own rules; some require enrolment at a European university, so students enrolled in India must verify host-specific eligibility before applying.',
    description:
      'Summer biomedical and biotechnology research at participating European universities. Check each European host site individually for eligibility, nationality/enrolment criteria, and application deadlines.',
    learningOutcomes: [
      'Structured undergraduate summer research at European host laboratories',
      'Scientific symposium and international research networking',
    ],
    skillsRequired: ['Biotechnology / Life Sciences Foundation', 'SOP & Academic CV', 'Faculty Recommendations'],
    source: {
      name: 'Amgen Scholars Europe Official Page',
      url: 'https://amgenscholars.com/europe-program/',
      isExternal: true,
    },
    applicationUrl: 'https://amgenscholars.com/europe-program/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Verify enrolment rules for India-based students.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-amgen-japan',
    slug: 'amgen-scholars-japan-2027',
    title: 'Amgen Scholars Japan',
    organization: 'Amgen Scholars Program — Japanese Host Universities',
    location: 'Japan (International)',
    mode: 'On-site Lab',
    stipend: 'Host-Specific Stipend & Support',
    duration: 'Summer (8 Weeks)',
    deadline: 'Rolling / Check Host Deadlines',
    category: 'Summer Fellowship',
    eligibility:
      'Undergraduate students in biotechnology/life sciences. Eligibility, project areas, support and deadlines are host-specific.',
    description:
      'Undergraduate summer research at participating Japanese universities under the Amgen Scholars Japan umbrella. Verify host-specific eligibility, project tracks, funding, and deadlines on the official page.',
    learningOutcomes: [
      'Hands-on biomedical research in participating Japanese university laboratories',
      'Exposure to molecular biology, genomics, and translational life sciences',
    ],
    skillsRequired: ['Molecular Biology / Life Sciences', 'Academic Transcripts', 'Motivation Letter'],
    source: {
      name: 'Amgen Scholars Japan Official Page',
      url: 'https://amgenscholars.com/japan-program/',
      isExternal: true,
    },
    applicationUrl: 'https://amgenscholars.com/japan-program/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026).',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-daad-rise',
    slug: 'daad-rise-germany-eligibility-reference',
    title: 'DAAD RISE Germany (Check Eligibility Caution)',
    organization: 'DAAD — Research Internships in Science and Engineering',
    location: 'Germany (International)',
    mode: 'On-site Lab',
    stipend: 'DAAD Monthly Scholarship (Eligible Regions Only)',
    duration: 'Summer (10–12 Weeks)',
    deadline: 'Rolling / Annual Call',
    category: 'Summer Fellowship',
    eligibility:
      'IMPORTANT CAUTION: The 2027 RISE Germany undergraduate call is for students enrolled at universities in the US, Canada, UK or Ireland (with additional residence/enrolment rules). A student enrolled in India is generally NOT eligible for this route.',
    description:
      'Biology and related research internships in Germany. Listed for completeness with an explicit eligibility caution: students enrolled at Indian universities are generally not eligible for the undergraduate RISE Germany call.',
    learningOutcomes: [
      'Reference listing with verified official DAAD eligibility guidelines',
      'Prevents wasted application effort for students enrolled outside US/Canada/UK/Ireland',
    ],
    skillsRequired: ['Verify University Enrolment Region First'],
    source: {
      name: 'DAAD RISE Germany Eligibility Page',
      url: 'https://www.daad.de/rise/en/rise-germany/find-an-internship/what-applicants-need-to-know/',
      isExternal: true,
    },
    applicationUrl: 'https://www.daad.de/rise/en/rise-germany/find-an-internship/what-applicants-need-to-know/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). India-enrolled students generally not eligible.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-mitacs-globalink',
    slug: 'mitacs-globalink-research-internship-canada',
    title: 'Mitacs Globalink Research Internship — Canada (Watch Next Cycle)',
    organization: 'Mitacs Canada',
    location: 'Canada (International)',
    mode: 'On-site Lab',
    stipend: 'Partner-Funded Research Award (Verify Next Cycle)',
    duration: '12 Weeks (Summer)',
    deadline: 'Rolling / Watch Next Cycle (2027 Summer Concluded)',
    category: 'Summer Fellowship',
    eligibility:
      'Eligibility depends on partner-country and institution rules. The 2027 summer cycle has concluded according to the latest available notice (checked 14 Dec 2026); watch the next call and verify Indian institution eligibility.',
    description:
      'Competitive research placements at Canadian universities. The 2027 summer cycle has already concluded; monitor the official Mitacs page for the next annual cycle and confirm current Indian partner-institution eligibility.',
    learningOutcomes: [
      '12-week supervised university research placement in Canada in eligible future cycles',
      'Research training across biosciences, bioinformatics, and engineering',
    ],
    skillsRequired: ['Academic Transcripts', 'Faculty Reference Letters', 'Research Statement'],
    source: {
      name: 'Mitacs Globalink Official Page',
      url: 'https://www.mitacs.ca/our-programs/globalink-research-internship-students/',
      isExternal: true,
    },
    applicationUrl: 'https://www.mitacs.ca/our-programs/globalink-research-internship-students/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). 2027 summer cycle concluded; watch next cycle.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-utokyo-utrip',
    slug: 'university-of-tokyo-utrip-international',
    title: 'University of Tokyo — UTRIP',
    organization: 'University of Tokyo (Graduate School of Science)',
    location: 'Tokyo, Japan (International)',
    mode: 'On-site Lab',
    stipend: 'Call-Specific Scholarship / Support (Verify Official Call)',
    duration: 'Summer (6 Weeks)',
    deadline: 'Rolling / Annual Call',
    category: 'Summer Fellowship',
    eligibility:
      'Undergraduate research in natural sciences and related fields. Check annual call, academic-year requirements, English language proof, and funding conditions on the official UTRIP portal.',
    description:
      'University of Tokyo Research Internship Program (UTRIP) offering intensive summer undergraduate research in natural sciences, biological sciences, and related disciplines.',
    learningOutcomes: [
      'Research placement inside University of Tokyo natural science laboratories',
      'Scientific presentation and international lab collaboration experience',
    ],
    skillsRequired: ['Natural / Biological Sciences Foundation', 'English Proficiency (if required)', 'Academic Transcripts'],
    source: {
      name: 'University of Tokyo UTRIP Official Page',
      url: 'https://www.s.u-tokyo.ac.jp/en/utrip/',
      isExternal: true,
    },
    applicationUrl: 'https://www.s.u-tokyo.ac.jp/en/utrip/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026).',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-kaust-vsrp',
    slug: 'kaust-visiting-student-research-program-vsrp',
    title: 'KAUST Visiting Student Research Program (VSRP) — Saudi Arabia',
    organization: 'King Abdullah University of Science and Technology (KAUST)',
    location: 'Thuwal, Saudi Arabia (International)',
    mode: 'On-site Lab',
    stipend: 'May Include Stipend, Housing & Travel Support (Verify Project)',
    duration: '3–6 Months (Project-Specific)',
    deadline: 'Rolling Applications',
    category: 'Summer Fellowship',
    eligibility:
      'Undergraduate (3rd/4th year) and Master’s students matching an open KAUST faculty project in bioscience, bioengineering, computational bioscience, or plant science.',
    description:
      'Projects may include bioscience, bioengineering, computational bioscience, and plant science. Programme information may include stipend, housing, and travel support; verify current project conditions and application windows on the official VSRP site.',
    learningOutcomes: [
      'Full-time research project in bioscience, bioengineering, computational biology, or plant science',
      'Access to core genomics, imaging, and computational facilities',
    ],
    skillsRequired: ['Bioscience / Bioinformatics', 'Academic Transcripts', 'Statement of Purpose & Referees'],
    source: {
      name: 'KAUST VSRP Official Page',
      url: 'https://vsrp.kaust.edu.sa/',
      isExternal: true,
    },
    applicationUrl: 'https://vsrp.kaust.edu.sa/',
    featured: true,
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026).',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-embl',
    slug: 'embl-european-molecular-biology-laboratory-internships',
    title: 'EMBL — European Molecular Biology Laboratory Internships',
    organization: 'European Molecular Biology Laboratory (EMBL)',
    location: 'Europe — Multi-Site (International)',
    mode: 'On-site Lab',
    stipend: 'Site- & Call-Specific Stipend / Unpaid (Verify Call)',
    duration: 'Project-Specific',
    deadline: 'Rolling / Site-Specific Calls',
    category: 'Academic Dissertation',
    eligibility:
      'Undergraduate and postgraduate students across molecular biology, genomics, structural biology, computational biology, and bioinformatics. Calls and eligibility differ by EMBL site.',
    description:
      'Student and internship opportunities across EMBL sites in molecular biology, genomics, structural biology, computational biology, and bioinformatics. Check open positions and direct lab enquiries via the official EMBL portal.',
    learningOutcomes: [
      'Research training in molecular biology, genomics, structural biology, or computational biology',
      'Exposure to European flagship life-science research groups',
    ],
    skillsRequired: ['Molecular Biology / Genomics / Bioinformatics', 'Tailored CV & Motivation Letter'],
    source: {
      name: 'EMBL Official Jobs & Internships Portal',
      url: 'https://www.embl.org/jobs/',
      isExternal: true,
    },
    applicationUrl: 'https://www.embl.org/jobs/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026).',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-eth-zurich',
    slug: 'eth-zurich-summer-research-lab-internships',
    title: 'ETH Zurich Summer Research / Lab Internships',
    organization: 'ETH Zurich',
    location: 'Zurich, Switzerland (International)',
    mode: 'On-site Lab',
    stipend: 'Fellowship- / Lab-Specific (Verify Call)',
    duration: 'Summer (2 Months)',
    deadline: 'Rolling / Annual Call',
    category: 'Summer Fellowship',
    eligibility:
      'Undergraduate and Master’s students in computational biology, systems biology, biotechnology, and related departments. Some fellowships are restricted by discipline or university status.',
    description:
      'Potential summer research fellowships and lab placements in computational biology, systems biology, biotechnology, and related ETH Zurich departments. Verify discipline and university-status rules for each call.',
    learningOutcomes: [
      'Mentored research in computational biology, systems biology, or biotechnology',
      'Experience in an international research group',
    ],
    skillsRequired: ['Computational Biology / Systems Biology / Wet Lab', 'Academic CV & Transcripts'],
    source: {
      name: 'ETH Zurich Summer Research Fellowship Page',
      url: 'https://inf.ethz.ch/studies/summer-research-fellowship.html',
      isExternal: true,
    },
    applicationUrl: 'https://inf.ethz.ch/studies/summer-research-fellowship.html',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026).',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-epfl',
    slug: 'epfl-summer-research-programmes',
    title: 'EPFL Summer Research Programmes',
    organization: 'École Polytechnique Fédérale de Lausanne (EPFL)',
    location: 'Lausanne, Switzerland (International)',
    mode: 'On-site Lab',
    stipend: 'Programme-Specific Stipend & Housing (Verify Call)',
    duration: 'Summer (8 Weeks)',
    deadline: 'Rolling / Annual Call',
    category: 'Summer Fellowship',
    eligibility:
      'Students in life sciences, bioengineering, neuroscience, and computational biology. Some programmes are limited to partner institutions or specific degree stages.',
    description:
      'Monitor EPFL summer research calls across life sciences, bioengineering, neuroscience, and computational biology. Confirm eligibility and partner-university conditions on the official EPFL page.',
    learningOutcomes: [
      'Hands-on summer research in life sciences, bioengineering, or computational biology',
      'Mentored project work in EPFL research laboratories',
    ],
    skillsRequired: ['Life Sciences / Bioengineering / Computational Biology', 'Transcripts & Motivation Letter'],
    source: {
      name: 'EPFL Summer Research Programmes Page',
      url: 'https://www.epfl.ch/education/international/en/coming-to-epfl/summer-research-programs/',
      isExternal: true,
    },
    applicationUrl: 'https://www.epfl.ch/education/international/en/coming-to-epfl/summer-research-programs/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026).',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-scripps',
    slug: 'scripps-research-student-internship-usa-eligibility',
    title: 'Scripps Research Student Internship — USA (Check Eligibility Caution)',
    organization: 'Scripps Research Translational Institute',
    location: 'La Jolla, California, USA (International)',
    mode: 'On-site Lab',
    stipend: 'Programme-Specific (US Enrolment Required)',
    duration: 'Summer (10 Weeks)',
    deadline: 'Rolling / Annual Call',
    category: 'Summer Fellowship',
    eligibility:
      'IMPORTANT CAUTION: 2027 eligibility generally requires international students to already be enrolled in a US academic programme and have US work authorisation (CPT/AT), so it is not normally a direct route for students enrolled in India.',
    description:
      'Biomedical research internship in the USA. Included with an explicit eligibility warning: students enrolled in Indian universities without US academic enrolment and CPT/AT authorisation are normally not eligible.',
    learningOutcomes: [
      'Verified eligibility reference for translational biomedical research internships in the USA',
    ],
    skillsRequired: ['US Enrolment & CPT/AT Authorisation Required'],
    source: {
      name: 'Scripps Research Student Internship Page',
      url: 'https://www.scripps.edu/science/translational-institute/education-training/student-research-internship-program/',
      isExternal: true,
    },
    applicationUrl:
      'https://www.scripps.edu/science/translational-institute/education-training/student-research-internship-program/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Not normally direct route for India-enrolled students.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-riken',
    slug: 'riken-japan-research-internships',
    title: 'RIKEN — Japan Research Internships & Student Programmes',
    organization: 'RIKEN (Japan)',
    location: 'Japan (International)',
    mode: 'On-site Lab',
    stipend: 'Lab- & Programme-Specific (Verify Call)',
    duration: 'Project-Specific',
    deadline: 'Rolling / Lab-Specific Calls',
    category: 'Summer Fellowship',
    eligibility:
      'Students in life sciences, brain science, genetics, immunology, and computational biology. Lab and degree-stage rules vary by RIKEN centre.',
    description:
      'Monitor RIKEN research internship and student programme openings across life sciences, brain science, genetics, immunology, and computational biology.',
    learningOutcomes: [
      'Research experience in molecular biology, genomics, neuroscience, or computational biology',
      'Mentorship within Japan’s national scientific research institute network',
    ],
    skillsRequired: ['Molecular Biology / Genetics / Computational Biology', 'CV & Research Statement'],
    source: {
      name: 'RIKEN Careers & Student Openings',
      url: 'https://www.riken.jp/en/careers/',
      isExternal: true,
    },
    applicationUrl: 'https://www.riken.jp/en/careers/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026).',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-astar',
    slug: 'astar-singapore-research-internships',
    title: 'A*STAR — Singapore Institute Internships & Attachments',
    organization: 'Agency for Science, Technology and Research (A*STAR)',
    location: 'Singapore (International)',
    mode: 'On-site Lab',
    stipend: 'Programme-Specific Allowance (Verify Call)',
    duration: 'Project-Specific',
    deadline: 'Rolling / Check Official Portal',
    category: 'Summer Fellowship',
    eligibility:
      'Undergraduate and postgraduate students in biomedical sciences, molecular biology, immunology, genomics, bioinformatics, and bioprocessing. Some openings are tied to partner universities.',
    description:
      'Watch A*STAR institute internships and research attachments in biomedical sciences, molecular biology, immunology, genomics, bioinformatics, and bioprocessing.',
    learningOutcomes: [
      'Applied biomedical, genomics, or bioprocessing laboratory attachment in Singapore',
      'Exposure to translational life-science institutes',
    ],
    skillsRequired: ['Molecular Biology / Genomics / Bioprocessing', 'Academic Transcripts & CV'],
    source: {
      name: 'A*STAR Official Portal',
      url: 'https://www.a-star.edu.sg/',
      isExternal: true,
    },
    applicationUrl: 'https://www.a-star.edu.sg/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026).',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-nus-ntu',
    slug: 'nus-and-ntu-singapore-research-attachments',
    title: 'NUS and NTU — Singapore Faculty-Lab Attachments',
    organization: 'National University of Singapore (NUS) & Nanyang Technological University (NTU)',
    location: 'Singapore (International)',
    mode: 'On-site Lab',
    stipend: 'Lab- / Programme-Specific (Confirm Before Accepting)',
    duration: 'Summer / Semester Attachment',
    deadline: 'Rolling / Direct Faculty Contact',
    category: 'Academic Dissertation',
    eligibility:
      'Undergraduate and postgraduate students in biological sciences, biomedical engineering, life sciences, bioinformatics, and biotechnology. Direct faculty contact or nomination may be required.',
    description:
      'Explore faculty-lab attachments and undergraduate research opportunities across NUS and NTU in biological sciences, biomedical engineering, life sciences, bioinformatics, and biotechnology.',
    learningOutcomes: [
      'Faculty-mentored wet-lab or computational life-sciences research attachment',
      'International academic laboratory exposure in Singapore',
    ],
    skillsRequired: ['Concise Supervisor Email', 'Tailored CV & Transcripts', 'Relevant Lab / Bioinformatics Skills'],
    source: {
      name: 'NUS Official Portal',
      url: 'https://www.nus.edu.sg/',
      isExternal: true,
    },
    applicationUrl: 'https://www.nus.edu.sg/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026).',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-oist',
    slug: 'oist-research-internship-japan',
    title: 'OIST Research Internship — Japan',
    organization: 'Okinawa Institute of Science and Technology (OIST)',
    location: 'Okinawa, Japan (International)',
    mode: 'On-site Lab',
    stipend: 'Programme-Specific Allowance & Travel Support (Verify Round)',
    duration: '2–6 Months (Round-Specific)',
    deadline: 'Rolling / Twice-Yearly Rounds',
    category: 'Summer Fellowship',
    eligibility:
      'Highly competitive interdisciplinary research internship for final-year UG/Master’s/recent graduates. Check degree-stage rules, application rounds, duration, and funding on the official OIST admissions page.',
    description:
      'Interdisciplinary research placements at OIST Japan including molecular biology, neuroscience, computational science, and biophysics.',
    learningOutcomes: [
      'Full-time research internship inside an OIST research unit',
      'Interdisciplinary training in molecular biology, neuroscience, biophysics, or computational science',
    ],
    skillsRequired: ['Statement of Purpose', 'Academic Transcripts', 'Recommendation Letters'],
    source: {
      name: 'OIST Research Internship Official Page',
      url: 'https://www.oist.jp/admissions/research-internship',
      isExternal: true,
    },
    applicationUrl: 'https://www.oist.jp/admissions/research-internship',
    featured: true,
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026).',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-australia',
    slug: 'australian-universities-bioscience-research-projects',
    title: 'Australian Universities — Summer/Winter Bioscience Research Projects',
    organization: 'Australian Universities (e.g., University of Queensland & Partner Campuses)',
    location: 'Australia (International)',
    mode: 'On-site Lab',
    stipend: 'Programme-Specific (Many Funded Calls Domestic/Partner Only)',
    duration: 'Summer / Winter Term',
    deadline: 'Rolling / University-Specific Calls',
    category: 'Summer Fellowship',
    eligibility:
      'Undergraduate research in molecular biosciences, biotechnology, bioinformatics, and biomedical science. CAUTION: Many funded programmes are limited to domestic or partner-university students—verify external eligibility first.',
    description:
      'Search faculty summer/winter projects and undergraduate research experiences at Australian universities in molecular biosciences, biotechnology, bioinformatics, and biomedical science.',
    learningOutcomes: [
      'Exposure to Australian university research projects in molecular biosciences and bioinformatics',
    ],
    skillsRequired: ['Molecular Biosciences / Bioinformatics', 'Verify Partner-University Eligibility'],
    source: {
      name: 'University of Queensland Study Portal',
      url: 'https://study.uq.edu.au/',
      isExternal: true,
    },
    applicationUrl: 'https://study.uq.edu.au/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026).',
    lastVerificationDate: '2026-12-14',
  },

  // =========================================================================
  // SECTION 4: INDUSTRY & APPLIED BIOTECHNOLOGY INTERNSHIP ROUTES (11)
  // =========================================================================
  {
    id: 'intern-2027-ind-biocon',
    slug: 'biocon-industry-internship-trainee-route',
    title: 'Biocon — Biopharma R&D, Bioprocess & Quality Internship Route',
    organization: 'Biocon',
    location: 'Bengaluru, Karnataka / India Operations',
    mode: 'On-site Lab',
    stipend: 'Role- & Vacancy-Specific (Check Official Careers)',
    duration: 'Vacancy- / Placement-Specific',
    deadline: 'Rolling / Official Careers Portal',
    category: 'Industrial R&D',
    eligibility:
      'UG/PG students in Biotechnology, Life Sciences, Microbiology, or Bioprocess. Directory route—verify current trainee, project placement, or campus internship openings on official careers page.',
    description:
      'Biopharmaceutical R&D, manufacturing, analytical development, quality, and process development. Company internships are often advertised as vacancies, trainee roles, project placements, or campus opportunities; appearing here does not mean a vacancy is open today.',
    learningOutcomes: [
      'Biopharmaceutical R&D, analytical development, quality, and process development exposure',
    ],
    skillsRequired: ['Bioprocess / Manufacturing', 'Analytical Development', 'GMP & Quality Systems'],
    source: { name: 'Biocon Official Careers', url: 'https://www.biocon.com/careers/', isExternal: true },
    applicationUrl: 'https://www.biocon.com/careers/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Official company careers route.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-ind-syngene',
    slug: 'syngene-international-internship-route',
    title: 'Syngene International — Discovery Biology & Biologics Internship Route',
    organization: 'Syngene International',
    location: 'Bengaluru, Karnataka / Hyderabad / Mangaluru',
    mode: 'On-site Lab',
    stipend: 'Role- & Vacancy-Specific (Check Official Careers)',
    duration: 'Vacancy- / Placement-Specific',
    deadline: 'Rolling / Official Careers Portal',
    category: 'Industrial R&D',
    eligibility:
      'Biotechnology, Life Sciences, Biochemistry, or Chemistry students. Check official careers page for current trainee/internship openings.',
    description:
      'Discovery biology, analytical development, process chemistry, biologics, and research support. Check official career pages; inclusion in the directory does not guarantee a live opening today.',
    learningOutcomes: [
      'CRO/CDMO exposure in discovery biology, analytical development, and biologics research support',
    ],
    skillsRequired: ['Discovery Biology', 'Analytical Development', 'Documentation'],
    source: { name: 'Syngene International Careers', url: 'https://www.syngeneintl.com/careers/', isExternal: true },
    applicationUrl: 'https://www.syngeneintl.com/careers/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Official company careers route.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-ind-serum',
    slug: 'serum-institute-of-india-internship-route',
    title: 'Serum Institute of India — Vaccine Research & Bioprocessing Route',
    organization: 'Serum Institute of India',
    location: 'Pune, Maharashtra',
    mode: 'On-site Lab',
    stipend: 'Role- & Vacancy-Specific (Check Official Site)',
    duration: 'Vacancy- / Placement-Specific',
    deadline: 'Rolling / Official Portal',
    category: 'Industrial R&D',
    eligibility:
      'Students in Biotechnology, Microbiology, or Bioprocess Engineering. Verify current trainee or internship openings via official portal.',
    description:
      'Vaccine research, quality, production, microbiology, and bioprocessing. Appearing in the directory does not mean a vacancy is open today—check official announcements.',
    learningOutcomes: ['Vaccine quality, microbiology, production, and bioprocessing workflow exposure'],
    skillsRequired: ['Microbiology', 'Aseptic Technique', 'Bioprocessing', 'GMP Awareness'],
    source: { name: 'Serum Institute of India', url: 'https://www.seruminstitute.com/', isExternal: true },
    applicationUrl: 'https://www.seruminstitute.com/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Official company route.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-ind-bharat-biotech',
    slug: 'bharat-biotech-vaccine-rd-internship-route',
    title: 'Bharat Biotech — Vaccine R&D, Microbiology & Quality Route',
    organization: 'Bharat Biotech',
    location: 'Hyderabad, Telangana',
    mode: 'On-site Lab',
    stipend: 'Role- & Vacancy-Specific (Check Official Site)',
    duration: 'Vacancy- / Placement-Specific',
    deadline: 'Rolling / Official Portal',
    category: 'Industrial R&D',
    eligibility:
      'Biotechnology, Microbiology, or Molecular Biology students. Check official site for live trainee, project placement, or campus opportunities.',
    description:
      'Vaccine R&D, microbiology, molecular biology, quality, and manufacturing. Directory reference route—verify current openings on the official website.',
    learningOutcomes: ['Exposure to vaccine R&D, molecular biology, microbiology, and biopharma QC/manufacturing'],
    skillsRequired: ['Molecular Biology', 'Microbiology', 'Quality & Biosafety'],
    source: { name: 'Bharat Biotech Official Portal', url: 'https://www.bharatbiotech.com/', isExternal: true },
    applicationUrl: 'https://www.bharatbiotech.com/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Official company route.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-ind-dr-reddys',
    slug: 'dr-reddys-laboratories-biopharma-internship-route',
    title: "Dr. Reddy's Laboratories — Biopharma, Analytical & Quality Route",
    organization: "Dr. Reddy's Laboratories",
    location: 'Hyderabad, Telangana / India Operations',
    mode: 'On-site Lab',
    stipend: 'Role- & Vacancy-Specific (Check Official Careers)',
    duration: 'Vacancy- / Placement-Specific',
    deadline: 'Rolling / Official Careers Portal',
    category: 'Industrial R&D',
    eligibility:
      'Biotechnology, Life Sciences, Pharmacy, or Chemistry students. Check official careers portal for current internship/trainee calls.',
    description:
      'Biopharma, analytical testing, quality, process, and research roles. Directory reference route—confirm live openings on the official careers portal.',
    learningOutcomes: ['Industrial biopharma, analytical testing, quality assurance, and process research exposure'],
    skillsRequired: ['Analytical Testing', 'Quality Systems', 'Process & Lab Documentation'],
    source: { name: "Dr. Reddy's Official Careers", url: 'https://careers.drreddys.com/', isExternal: true },
    applicationUrl: 'https://careers.drreddys.com/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Official company careers route.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-ind-lupin',
    slug: 'lupin-biotechnology-microbiology-internship-route',
    title: 'Lupin — Biotechnology, Microbiology & QA Internship Route',
    organization: 'Lupin',
    location: 'Mumbai / Pune, Maharashtra / India Operations',
    mode: 'On-site Lab',
    stipend: 'Role- & Vacancy-Specific (Check Official Careers)',
    duration: 'Vacancy- / Placement-Specific',
    deadline: 'Rolling / Official Careers Portal',
    category: 'Industrial R&D',
    eligibility:
      'Biotechnology, Microbiology, or Life Sciences students. Monitor official Lupin careers portal for trainee and project internship vacancies.',
    description:
      'Biotechnology, microbiology, quality assurance, analytical, and manufacturing roles. Inclusion does not guarantee an active opening today.',
    learningOutcomes: ['Microbiology, quality assurance, analytical testing, and pharmaceutical/biotech manufacturing exposure'],
    skillsRequired: ['Microbiology', 'Quality Assurance', 'Analytical Methods'],
    source: { name: 'Lupin Official Careers', url: 'https://www.lupin.com/careers/', isExternal: true },
    applicationUrl: 'https://www.lupin.com/careers/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Official company careers route.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-ind-thermofisher',
    slug: 'thermo-fisher-scientific-life-science-internship-route',
    title: 'Thermo Fisher Scientific — Life-Science Tools & Applications Route',
    organization: 'Thermo Fisher Scientific',
    location: 'India Operations (Major Metros)',
    mode: 'Hybrid',
    stipend: 'Role- & Vacancy-Specific (Check Official Careers)',
    duration: 'Vacancy- / Placement-Specific',
    deadline: 'Rolling / Official Careers Portal',
    category: 'Industrial R&D',
    eligibility:
      'Biotechnology, Life Sciences, Biochemistry, or Bioinformatics students. Check official careers page for open internships or early-career trainee listings.',
    description:
      'Life-science tools, applications, lab support, field applications, and quality. Verify live openings on the official Thermo Fisher Scientific careers portal.',
    learningOutcomes: ['Exposure to life-science instrumentation, applications support, lab workflows, and quality'],
    skillsRequired: ['Molecular Biology Instrumentation', 'Lab Support', 'Technical Communication'],
    source: { name: 'Thermo Fisher Scientific Careers', url: 'https://jobs.thermofisher.com/', isExternal: true },
    applicationUrl: 'https://jobs.thermofisher.com/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Official company careers route.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-ind-agilent',
    slug: 'agilent-technologies-analytical-internship-route',
    title: 'Agilent Technologies — Analytical Instruments & Lab Support Route',
    organization: 'Agilent Technologies',
    location: 'India Operations (Gurugram / Bengaluru / Metros)',
    mode: 'Hybrid',
    stipend: 'Role- & Vacancy-Specific (Check Official Careers)',
    duration: 'Vacancy- / Placement-Specific',
    deadline: 'Rolling / Official Careers Portal',
    category: 'Industrial R&D',
    eligibility:
      'Biotechnology, Analytical Chemistry, or Life Sciences students. Monitor official Agilent careers page for current student or trainee openings.',
    description:
      'Analytical instruments, applications, field support, and laboratory roles. Appearing here does not guarantee a vacancy is open today.',
    learningOutcomes: ['Analytical instrumentation (chromatography/spectroscopy/genomics), applications, and lab support exposure'],
    skillsRequired: ['Analytical Instrumentation Basics', 'Troubleshooting', 'Scientific Communication'],
    source: { name: 'Agilent Technologies Careers', url: 'https://careers.agilent.com/', isExternal: true },
    applicationUrl: 'https://careers.agilent.com/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Official company careers route.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-ind-eurofins',
    slug: 'eurofins-testing-labs-molecular-internship-route',
    title: 'Eurofins — Testing Labs, Molecular Biology & Analytical Route',
    organization: 'Eurofins',
    location: 'Bengaluru / India Operations',
    mode: 'On-site Lab',
    stipend: 'Role- & Vacancy-Specific (Check Official Careers)',
    duration: 'Vacancy- / Placement-Specific',
    deadline: 'Rolling / Official Careers Portal',
    category: 'Industrial R&D',
    eligibility:
      'Biotechnology, Microbiology, Food Science, or Environmental Science students. Check official Eurofins careers page for active openings.',
    description:
      'Testing laboratories, molecular biology, food/environmental testing, and analytical services. Check official career pages for open internships and trainee roles.',
    learningOutcomes: ['Accredited laboratory testing workflows in molecular biology, food, and environmental analysis'],
    skillsRequired: ['Molecular Biology / PCR', 'Food & Environmental Testing', 'Lab QC & SOPs'],
    source: { name: 'Eurofins Official Careers', url: 'https://careers.eurofins.com/', isExternal: true },
    applicationUrl: 'https://careers.eurofins.com/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Official company careers route.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-ind-medgenome',
    slug: 'medgenome-genomics-bioinformatics-internship-route',
    title: 'MedGenome — Genomics, Molecular Diagnostics & Bioinformatics Route',
    organization: 'MedGenome',
    location: 'Bengaluru, Karnataka / India Operations',
    mode: 'Hybrid',
    stipend: 'Role- & Vacancy-Specific (Check Official Careers)',
    duration: 'Vacancy- / Placement-Specific',
    deadline: 'Rolling / Official Careers Portal',
    category: 'Industrial R&D',
    eligibility:
      'Biotechnology, Genomics, Genetics, or Bioinformatics students. Check official MedGenome careers portal for current openings.',
    description:
      'Genomics, molecular diagnostics, bioinformatics, and next-generation sequencing. Directory reference route—verify live vacancies on the official portal.',
    learningOutcomes: ['Clinical genomics, NGS sequencing workflows, molecular diagnostics, and bioinformatics analysis'],
    skillsRequired: ['NGS & Genomics', 'Molecular Diagnostics', 'Python / R Bioinformatics'],
    source: { name: 'MedGenome Official Careers', url: 'https://www.medgenome.com/careers/', isExternal: true },
    applicationUrl: 'https://www.medgenome.com/careers/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Official company careers route.',
    lastVerificationDate: '2026-12-14',
  },
  {
    id: 'intern-2027-ind-strand',
    slug: 'strand-life-sciences-bioinformatics-internship-route',
    title: 'Strand Life Sciences — Bioinformatics & Computational Biology Route',
    organization: 'Strand Life Sciences',
    location: 'Bengaluru, Karnataka',
    mode: 'Remote / Dry Lab',
    stipend: 'Role- & Vacancy-Specific (Check Official Site)',
    duration: 'Vacancy- / Placement-Specific',
    deadline: 'Rolling / Official Portal',
    category: 'Industrial R&D',
    eligibility:
      'Bioinformatics, Computational Biology, Biotechnology, or Genomics students. Verify current internship or trainee openings on the official Strand site.',
    description:
      'Bioinformatics, genomics, clinical interpretation, and computational biology. Check official career pages; appearing here does not mean a vacancy is open today.',
    learningOutcomes: ['Genomic variant analysis, clinical interpretation, and reproducible computational biology workflows'],
    skillsRequired: ['Python / R', 'Linux & Statistics', 'Sequence Analysis & Genomics'],
    source: { name: 'Strand Life Sciences', url: 'https://www.strandls.com/', isExternal: true },
    applicationUrl: 'https://www.strandls.com/',
    verificationStatus: 'Verified',
    verificationNotes: 'Biotechnology Internship Directory 2027 (checked 14 Dec 2026). Official company route.',
    lastVerificationDate: '2026-12-14',
  },
];

// =========================================================================
// SECTION 2: INDIA — RESEARCH INSTITUTE ROUTES TO MONITOR (9 routes + 3 portals)
// =========================================================================
export const PDF_2027_INDIA_INSTITUTE_ROUTES = [
  {
    name: 'CSIR laboratories',
    details:
      'CSIR-IICB, CDRI Lucknow, IGIB Delhi, CCMB Hyderabad, IMTECH Chandigarh, CIMAP Lucknow and other CSIR labs. Calls vary; some accept direct enquiries to scientists. Match research areas and ask about eligibility, duration, fees, stipend and accommodation.',
  },
  {
    name: 'CSIR-CDRI Lucknow',
    details:
      'Short-term training portal for UG/PG students. Browse scientists and research areas, contact a preferred scientist for consent, then follow nomination and institute approval. Hostel may be available subject to capacity. This is not a guaranteed funded fellowship.',
    url: 'https://www.cdri.res.in/SkillDevelopment_InternshipPortal',
  },
  {
    name: 'IISc Bengaluru',
    details:
      'Watch IISc and centre/lab pages for summer projects, visiting student opportunities and project-specific openings. Eligibility varies by centre and degree stage.',
  },
  {
    name: 'IITs',
    details:
      "Monitor IIT Bombay, Delhi, Kanpur, Kharagpur, Madras, Guwahati, Roorkee, Hyderabad and Gandhinagar. Opportunities may be institute-wide, department-based or PI-funded. IIT Bombay's 2026–27 award deadline has passed; watch the next cycle.",
  },
  {
    name: 'IISERs',
    details:
      'Monitor IISER Pune, Kolkata, Mohali, Bhopal, Thiruvananthapuram, Tirupati and Berhampur for summer student programmes and faculty projects. Year-of-study rules vary.',
  },
  {
    name: 'Indian Science Academies SRFP',
    details:
      'Joint summer research fellowship. Watch the next annual call; it generally requires academic records and faculty recommendations.',
  },
  {
    name: 'DBT/BRIC centres',
    details:
      'Monitor NII, NIBMG, RGCB, inStem, THSTI, NCCS, ICGEB, NIPGR and other DBT-supported centres for summer internships, project trainees and thesis placements.',
  },
  {
    name: 'Bioinformatics groups',
    details:
      'Explore SCFBio at IIT Delhi, computational biology groups at IISc/IITs/IIITs and university bioinformatics centres. Some offer summer training; others accept direct enquiries.',
    url: 'https://scfbio.iitd.ac.in/joinus.php',
  },
  {
    name: 'NCCS Pune / ICGEB New Delhi / IGIB Delhi',
    details:
      'Monitor official announcements and research group pages for molecular biology, immunology, microbiology, genomics, infectious disease, structural biology and computational biology openings.',
  },
];

export const PDF_2027_INDIAN_PORTALS = [
  {
    label: 'India Science & Technology internship listings',
    url: 'https://www.indiascienceandtechnology.gov.in/listingpage/internships',
  },
  {
    label: 'CSIR-CDRI training portal',
    url: 'https://www.cdri.res.in/SkillDevelopment_InternshipPortal',
  },
  {
    label: 'SCFBio IIT Delhi',
    url: 'https://scfbio.iitd.ac.in/joinus.php',
  },
];

// =========================================================================
// SECTION 5: MATCH OPPORTUNITIES TO RESEARCH INTERESTS (6 tracks)
// =========================================================================
export const PDF_2027_RESEARCH_INTEREST_TRACKS = [
  {
    track: 'Molecular biology / cloning',
    targets: 'CSIR-IICB, CDRI, NCCS, ICGEB, IISc/IIT labs, Amgen Scholars, EMBL, RIKEN',
  },
  {
    track: 'Microbiology / infection biology',
    targets: 'IICB, IMTECH, CCMB, THSTI, NII, ICGEB, Amgen Scholars, EMBL',
  },
  {
    track: 'Bioinformatics / computational biology',
    targets: 'NGSF remote track, SCFBio IIT Delhi, IGIB, IISc/IIT groups, KAUST, OIST, EMBL',
  },
  {
    track: 'Genomics / proteomics',
    targets: 'IGIB, NIBMG, NCCS, ICGEB, A*STAR, EMBL, RIKEN',
  },
  {
    track: 'Bioprocess / industrial biotechnology',
    targets: 'Biocon, Syngene, Serum Institute, Bharat Biotech, DBT/BRIC centres',
  },
  {
    track: 'Neuroscience / biomedical research',
    targets: 'NII, THSTI, inStem, IISc groups, OIST, RIKEN, Amgen Scholars',
  },
];

// =========================================================================
// SECTION 6: DOCUMENTS CHECKLIST (8 items)
// =========================================================================
export const PDF_2027_DOCUMENTS_CHECKLIST = [
  'Updated one- or two-page academic CV with research experience, techniques, software and project outcomes.',
  'Class 10, Class 12 and all available university marksheets/transcripts; use the latest corrected CGPA consistently.',
  'Tailored statement of purpose or motivation letter explaining fit with the specific lab/project.',
  'Recommendation letter from a faculty member or research supervisor; request it early.',
  'Bonafide/student-status certificate and NOC, if required by your university or host.',
  'Passport and visa documents for international placements; check validity and processing times.',
  'English proficiency evidence only when explicitly required.',
  'Portfolio or code samples for computational roles; never share confidential lab data.',
];

// =========================================================================
// SECTION 7: APPLICATION STRATEGY (6 points)
// =========================================================================
export const PDF_2027_APPLICATION_STRATEGY = [
  'Apply to a mix of funded fellowships, institute programmes and direct PI enquiries.',
  'Prioritise programmes whose eligibility clearly includes students enrolled at Indian universities.',
  'Build a coherent profile: combine wet-lab experience with Python/R, statistics, sequence analysis and reproducible data handling for computational biology.',
  'Email supervisors concisely: degree/year, relevant techniques, research interest, availability and attached tailored CV/transcript.',
  'Ask in writing about stipend, accommodation, travel, bench fees, insurance, certificate, hours and external-student eligibility.',
  'Track deadlines, referee submission dates, portal status and follow-up dates in a spreadsheet.',
];

// =========================================================================
// SECTION 8: SUGGESTED CALENDAR FOR SUMMER 2027 (5 periods)
// =========================================================================
export const PDF_2027_SUMMER_CALENDAR = [
  {
    period: '14–31 Dec 2026',
    action: 'Check ICTS-TIFR immediately; prepare IICB/JNCASR applications; shortlist NGSF mentors and referees.',
  },
  {
    period: 'Jan 2027',
    action: 'IICB window 1–31 Jan; JNCASR deadline listed 15 Jan; prepare Amgen Asia application for 1 Feb.',
  },
  {
    period: 'Feb–Mar 2027',
    action: 'Amgen host deadlines; NGSF deadline 30 Mar; monitor IISER/IIT/CSIR/DBT and university calls.',
  },
  {
    period: 'Apr–May 2027',
    action: 'Interviews and offers; arrange NOC, accommodation, travel and visa where required.',
  },
  {
    period: 'Jun–Aug 2027',
    action: 'Complete internship; request certificate and supervisor feedback; record project outcomes for CV.',
  },
];

// =========================================================================
// SECTION 9: ELIGIBILITY CAUTIONS & OFFICIAL SOURCE LINKS (14 links)
// =========================================================================
export const PDF_2027_ELIGIBILITY_CAUTIONS = [
  'International programmes may restrict applicants to partner universities or students enrolled in a particular region. "International" does not always mean open to every country.',
  'Some listings are internships; others are fellowships, training courses, research attachments or thesis placements.',
  'Funding, travel and housing can be conditional or host-specific. Confirm whether the placement is paid before accepting.',
  'Dates are a snapshot checked 14 December 2026. Verify the live official call before applying.',
];

export const PDF_2027_OFFICIAL_SOURCE_LINKS = [
  {
    label: 'CSIR-IICB 2027 notification',
    url: 'https://iicb.res.in/sites/default/files/news-events/Notification%20CSIR-IICB%20Summer%20Internship%20Program-UG%20PG.pdf',
  },
  { label: 'JNCASR', url: 'https://www.jncasr.ac.in/' },
  { label: 'NGSF 2027', url: 'https://ngsf.in/ngs-internship-program/' },
  { label: 'Amgen Scholars Asia', url: 'https://amgenscholars.com/asia-program/' },
  { label: 'ICTS-TIFR', url: 'https://www.icts.res.in/' },
  { label: 'CSIR-CDRI', url: 'https://www.cdri.res.in/SkillDevelopment_InternshipPortal' },
  { label: 'India Science & Technology', url: 'https://www.indiascienceandtechnology.gov.in/listingpage/internships' },
  { label: 'SCFBio IIT Delhi', url: 'https://scfbio.iitd.ac.in/joinus.php' },
  {
    label: 'DAAD RISE eligibility',
    url: 'https://www.daad.de/rise/en/rise-germany/find-an-internship/what-applicants-need-to-know/',
  },
  { label: 'KAUST VSRP', url: 'https://vsrp.kaust.edu.sa/' },
  { label: 'EMBL', url: 'https://www.embl.org/jobs/' },
  {
    label: 'EPFL',
    url: 'https://www.epfl.ch/education/international/en/coming-to-epfl/summer-research-programs/',
  },
  { label: 'OIST', url: 'https://www.oist.jp/admissions/research-internship' },
  { label: 'Mitacs', url: 'https://www.mitacs.ca/our-programs/globalink-research-internship-students/' },
];
