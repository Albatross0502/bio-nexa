/**
 * BIO-INEXA Scholarship Directory, Master's Courses Directory & Application Guidance Types
 * Sourced strictly from Biotechnology Scholarships India & Abroad Guide (checked 11 December 2026).
 */

export type ScholarshipCategory = 'Indian Scholarships' | 'International Scholarships';

export type ScholarshipFundingTier = 'fully_funded' | 'partially_funded';

export type ScholarshipApplicationStatus =
  | 'Open (Check Entry Rules)'
  | 'Closed (Monitor Next Cycle)'
  | 'Upcoming / Not Yet Open'
  | 'Calls Appearing'
  | 'Varies by Region / Institution'
  | 'Check Official Portal';

export interface ScholarshipDirectoryRecord {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: 'India' | 'Europe' | 'Asia' | 'Oceania';
  category: ScholarshipCategory;
  fundingType: string;
  fundingTier: ScholarshipFundingTier;
  fundingAmount: string;
  eligibleDegreeLevels: string[];
  eligibilitySummary: string;
  applicationPeriod: string;
  applicationStatus: ScholarshipApplicationStatus;
  applicationYears: string[];
  officialWebsite: string | null;
  officialPortalLabel: string;
  lastVerifiedDate: string;

  // 14 Structured Detail Page Sections
  overview: string;
  fundingDetails: string;
  eligibilityRequirements: string[];
  eligibleCourses: string;
  degreeRequirements: string;
  academicRequirements: string;
  englishRequirements: string;
  requiredDocuments: string[];
  applicationProcedure: string;
  applicationDeadlines: string;
  renewalConditions: string;
  importantNotes: string[];

  // Cross-links & Planning Metadata
  priorityTag?: string;
  relatedCourseSlugs: string[];
  searchKeywords: string[];
}

export interface MastersCourseRecord {
  id: string;
  slug: string;
  university: string;
  country: string;
  courseName: string;
  category: string;
  duration: string;
  durationFilter: string;
  teachingLanguage: string;
  languageFilter: 'English' | 'English-Medium Available' | 'Verify Language Rules';
  overview: string;
  majorSubjects: string[];
  scholarshipOpportunities: string[];
  relatedScholarshipSlugs: string[];
  officialWebsite: string | null;
  lastVerifiedDate: string;
}

export interface CourseToScholarshipRoute {
  id: string;
  careerInterest: string;
  courseTypes: string;
  fundingRoutes: string;
  relatedScholarshipSlugs: string[];
}

export interface EligibilityGuideSection {
  id: string;
  title: string;
  summary: string;
  points: string[];
}

export interface DocumentChecklistItem {
  id: string;
  document: string;
  preparationNotes: string;
  category: 'Identity & Academic' | 'Application Essays & References' | 'Tests, Research & Special';
  mandatoryNote: string;
}

export interface ApplicationCalendarEntry {
  id: string;
  period: string;
  headline: string;
  actionPlan: string;
  stageType: 'planning' | 'monitoring' | 'application' | 'decision' | 'verification';
}

export interface PriorityShortlistEntry {
  id: string;
  priority: 'High' | 'Medium–High' | 'Medium' | 'India option' | 'Later career';
  route: string;
  reason: string;
  relatedScholarshipSlugs: string[];
}

export interface ScholarshipFilterState {
  search: string;
  country: string;
  category: string;
  degreeLevel: string;
  fundingType: string;
  fundingTier: 'all' | ScholarshipFundingTier;
  applicationStatus: string;
  applicationYear: string;
}

export interface MastersCourseFilterState {
  search: string;
  country: string;
  university: string;
  category: string;
  duration: string;
  teachingLanguage: string;
}
