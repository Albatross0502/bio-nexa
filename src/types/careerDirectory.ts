/**
 * BIO-INEXA Career Directory & Career Explorer Domain Types
 * Evergreen India Biotechnology & Life-Sciences Industry Reference Model.
 * Strictly separated from operational live-vacancy Jobs/Opportunities tables.
 */

export type VerificationStatus =
  | 'Verified'
  | 'Partially Verified'
  | 'Unverified / Needs Review'
  | 'Outdated'
  | 'Link Unavailable';

export type EmployerCategory =
  | 'Core Biotechnology'
  | 'Pharmaceutical / Biopharmaceutical'
  | 'CRO / CDMO'
  | 'Diagnostics / Genomics'
  | 'Bioinformatics / Computational Biology'
  | 'Agricultural / Plant Biotechnology'
  | 'Food / Industrial Biotechnology'
  | 'Clinical Research / Pharmacovigilance'
  | 'Quality / Regulatory / Scientific Services'
  | 'Medical Devices / Laboratory Technology'
  | 'Environmental Biotechnology'
  | 'Research / Public Institutions'
  | 'Academic / Research Organizations'
  | 'Other Relevant Life Sciences';

export type LocationPresenceType =
  | 'Headquarters'
  | 'Manufacturing Facility'
  | 'Research Centre'
  | 'Laboratory'
  | 'Corporate Office'
  | 'General Operations'
  | 'Industry Cluster';

export type JobFamily =
  | 'Research & R&D'
  | 'Bioprocess & Manufacturing'
  | 'Quality, Analytical & Regulatory'
  | 'Diagnostics & Genomics'
  | 'Bioinformatics & Data Science'
  | 'Clinical Research & Pharmacovigilance'
  | 'Agriculture, Food & Environment'
  | 'Technical, Commercial & Scientific Support';

export type WorkType =
  | 'Wet Laboratory'
  | 'Bioprocess / Plant'
  | 'Computational / Dry Lab'
  | 'Clinical / Desk-Based'
  | 'Quality / Compliance'
  | 'Field / Agricultural'
  | 'Technical / Client-Facing'
  | 'Hybrid Lab & Desk';

export interface SourceRecord {
  id: string;
  publisher: string;
  title: string;
  url: string;
  sourceTier: 'Primary Government' | 'Primary Institutional' | 'Primary Corporate' | 'Reputable Secondary';
  publicationDate: string;
  accessDate: string;
  supportedInformation: string;
  notes: string;
}

export interface SectorRecord {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  ecosystemScope: 'Core Biotechnology' | 'Adjacent Life Sciences' | 'Public & Academic Ecosystem';
  overview: string;
  whatItDoes: string;
  productsAndServices: string[];
  employerTypes: string[];
  commonRoleIds: string[];
  typicalResponsibilities: string[];
  commonQualificationIds: string[];
  keySkillIds: string[];
  supportedLocations: string[];
  indicativeSalarySummary: string;
  preparationGuidance: string[];
  sourceIds: string[];
  verificationStatus: VerificationStatus;
  lastCheckedDate: string;
}

export interface EmployerRecord {
  id: string;
  slug: string;
  name: string;
  alternateNames: string[];
  category: EmployerCategory;
  sectorId: string;
  sectorName: string;
  description: string;
  biotechActivities: string[];
  headquarters: string;
  headquartersState: string;
  verifiedLocations: Array<{
    city: string;
    state: string;
    presenceType: LocationPresenceType;
  }>;
  commonJobFamilies: JobFamily[];
  commonQualifications: string[];
  usefulSkills: string[];
  officialWebsite: string;
  officialCareersUrl: string | null;
  sourceIds: string[];
  sourceUrl: string;
  verificationStatus: VerificationStatus;
  lastCheckedDate: string;
  confidenceNotes: string;
}

export interface RoleRecord {
  id: string;
  slug: string;
  title: string;
  jobFamily: JobFamily;
  workType: WorkType;
  workDescription: string;
  typicalResponsibilities: string[];
  workEnvironment: string;
  relevantSectorIds: string[];
  commonQualifications: string[];
  qualificationIds: string[];
  technicalSkills: string[];
  professionalSkills: string[];
  typicalExperienceLevel: 'Entry-Level (0–2 yrs)' | 'Early-Career (2–5 yrs)' | 'Mid-Career (5–10 yrs)' | 'Senior / Lead (10+ yrs)' | 'Entry to Mid-Career';
  exampleEmployerIds: string[];
  careerProgression: string[];
  preparationTips: string[];
  indicativeSalaryBandId: string;
  sourceIds: string[];
  eligibilityCaution: string;
  verificationStatus: VerificationStatus;
  lastCheckedDate: string;
}

export interface LocationRecord {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  locationType: LocationPresenceType;
  tierLabel: 'Major Life-Sciences Hub' | 'Established Pharma / Biotech Cluster' | 'Regional Research & Academic Centre' | 'Industrial / Manufacturing Estate' | 'District / Emerging Site';
  relevantSectorIds: string[];
  associatedEmployerIds: string[];
  associatedEmployerNames: string[];
  supportedActivity: string;
  sourceIds: string[];
  verificationStatus: VerificationStatus;
  confidenceNotes: string;
}

export interface StatisticRecord {
  id: string;
  name: string;
  topic: string;
  value: string;
  unit: string;
  reportingPeriod: string;
  geography: string;
  scopeClassification: 'Core Biotechnology / BioEconomy' | 'Pharmaceuticals (Adjacent)' | 'Clinical & Healthcare' | 'Public R&D & Innovation';
  definition: string;
  sourceOrganization: string;
  publicationDate: string;
  sourceUrl: string;
  sourceId: string;
  limitations: string;
}

export interface SkillRecord {
  id: string;
  name: string;
  domain:
    | 'Molecular & Cell Biology'
    | 'Bioprocess & Manufacturing'
    | 'Analytical & QC Instrumentation'
    | 'Quality & Regulatory'
    | 'Bioinformatics & Computation'
    | 'Clinical & Pharmacovigilance'
    | 'Agriculture, Food & Environment'
    | 'Professional & Scientific Communication';
  description: string;
  relevantJobFamilies: JobFamily[];
  howToBuild: string;
}

export interface QualificationRecord {
  id: string;
  name: string;
  level: 'Undergraduate' | 'Postgraduate' | 'Doctoral' | 'Professional / Specialized';
  discipline: string;
  typicalDuration: string;
  commonEntryRoles: string[];
  alignedJobFamilies: JobFamily[];
  alignedSectorIds: string[];
  higherStudyAndExams: string[];
  practicalPreparation: string[];
  eligibilityNote: string;
  sourceIds: string[];
}

export interface SalaryRangeRecord {
  id: string;
  jobFamily: JobFamily;
  roleBandTitle: string;
  experienceTier: 'Entry-Level (0–2 yrs)' | 'Early-Career (2–5 yrs)' | 'Mid-Career (5–10 yrs)' | 'Senior / Lead (10+ yrs)';
  indicativeAnnualCtcInrLpa: string;
  minLpa: number;
  maxLpa: number;
  typicalEmployerTypes: string;
  variationFactors: string[];
  ctcVsInHandNote: string;
  disclaimer: 'Indicative salary range — not a guaranteed offer.';
  sourceIds: string[];
}

export interface EmployerSuggestionInput {
  organizationName: string;
  category: EmployerCategory;
  sectorId: string;
  headquarters: string;
  headquartersState: string;
  officialWebsite: string;
  officialCareersUrl?: string;
  description: string;
  biotechActivities?: string;
  submitterName: string;
  submitterEmail: string;
  sourceReferenceUrl?: string;
  notes?: string;
}

export interface EmployerSuggestionRecord extends EmployerSuggestionInput {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes: string;
  reviewedBy: string;
  reviewedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CareerDirectorySummary {
  counts: {
    employers: number;
    verifiedEmployers: number;
    partiallyVerifiedEmployers: number;
    roles: number;
    locations: number;
    sectors: number;
    skills: number;
    qualifications: number;
    statistics: number;
    sources: number;
    salaryRanges: number;
  };
  dataDate: string;
  masterPdfUrl: string;
  limitations: string[];
}
