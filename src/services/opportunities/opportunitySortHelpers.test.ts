import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractUniqueDurations,
  matchesDurationFilter,
  sortCourses,
  sortInternships,
  sortJobs,
  sortScholarships,
  sortWorkshops,
} from './opportunitySortHelpers';
import type { UnifiedJob } from '../jobs/jobService';
import type { Internship } from '../../types';
import type { ScholarshipDirectoryRecord } from '../../types/scholarshipDirectory';
import type { UnifiedWorkshop } from '../../components/workshops/WorkshopCard';
import type { UnifiedCourse } from '../courses/courseHelpers';

test('extractUniqueDurations ignores empty and placeholder labels while deduplicating case-insensitively', () => {
  const durations = extractUniqueDurations([
    { duration: '8 Weeks' },
    { duration: '8 weeks' },
    { duration: '6 Months' },
    { duration: 'TBA' },
    { duration: '' },
    { duration: undefined },
  ]);
  assert.deepEqual(durations, ['6 Months', '8 Weeks']);
  assert.equal(matchesDurationFilter('8 Weeks', '8 weeks'), true);
  assert.equal(matchesDurationFilter('6 Months', 'all'), true);
  assert.equal(matchesDurationFilter(undefined, '8 Weeks'), false);
});

test('sortJobs keeps active jobs ahead of expired jobs and sorts by deadline and title', () => {
  const base = {
    company: 'Biocon',
    location: 'Bengaluru',
    type: 'Full-time' as const,
    sector: 'Biopharma',
    qualification: 'M.Sc',
    salary: '₹8 LPA',
    description: 'Desc',
    responsibilities: [],
    requirements: [],
    skills: [],
    applicationUrl: 'https://biocon.com/careers',
    sourceName: 'Biocon',
    sourceUrl: 'https://biocon.com/careers',
    verificationStatus: 'Verified' as const,
    isVerified: true,
    isExpired: false,
    isClosed: false,
    featured: false,
  };

  const list = [
    { ...base, id: 'j-expired', title: 'Alpha Expired Role', deadline: '2025-01-01', postedDate: '2026-12-01', isExpired: true, verificationStatus: 'Expired' },
    { ...base, id: 'j-late', title: 'Beta Later Deadline', deadline: '2027-06-30', postedDate: '2026-12-10' },
    { ...base, id: 'j-soon', title: 'Gamma Soon Deadline', deadline: '2027-01-15', postedDate: '2026-12-05' },
  ] as unknown as UnifiedJob[];

  const byDeadline = sortJobs(list, 'deadline');
  assert.deepEqual(byDeadline.map((j) => j.id), ['j-soon', 'j-late', 'j-expired']);

  const byTitle = sortJobs(list, 'title');
  assert.deepEqual(byTitle.map((j) => j.id), ['j-late', 'j-soon', 'j-expired']);
});

test('sortInternships sorts active fellowships by stipend and keeps expired items last', () => {
  const base: Internship = {
    id: 'i1',
    slug: 'iisc-fellowship',
    title: 'Fellowship',
    organization: 'IISc',
    location: 'Bengaluru',
    mode: 'On-site Lab',
    stipend: '₹10,000 / month',
    duration: '8 Weeks',
    deadline: '2027-03-01',
    category: 'Summer Fellowship',
    eligibility: 'B.Tech',
    description: 'Desc',
    learningOutcomes: [],
    skillsRequired: [],
    source: { name: 'IISc', url: 'https://iisc.ac.in', isExternal: true },
    applicationUrl: 'https://iisc.ac.in',
    verificationStatus: 'Verified',
    isVerified: true,
    isExpired: false,
    isActive: true,
  };

  const list: Internship[] = [
    { ...base, id: 'i-low', title: 'Low Stipend', stipend: '₹8,000 / month' },
    { ...base, id: 'i-high', title: 'High Stipend', stipend: '₹25,000 / month' },
    { ...base, id: 'i-expired', title: 'Expired High', stipend: '₹50,000 / month', isExpired: true },
  ];

  const byStipend = sortInternships(list, 'stipend');
  assert.deepEqual(byStipend.map((i) => i.id), ['i-high', 'i-low', 'i-expired']);
});

test('sortScholarships supports open_first and country ordering without mutating input', () => {
  const base = {
    slug: 's',
    category: 'International Scholarships' as const,
    eligibleDegreeLevels: ['Master’s'],
    fundingType: 'Full',
    fundingTier: 'fully_funded' as const,
    fundingAmount: 'Full',
    eligibilitySummary: 'Elig',
    applicationPeriod: '2027',
    applicationYears: ['2027'],
    officialWebsite: 'https://example.org',
  };

  const list = [
    { ...base, id: 's-closed', name: 'Japan MEXT', country: 'Japan', applicationStatus: 'Closed (Monitor Next Cycle)' },
    { ...base, id: 's-open', name: 'PM-USP CSSS', country: 'India', applicationStatus: 'Open (Check Entry Rules)' },
    { ...base, id: 's-calls', name: 'China CSC', country: 'China', applicationStatus: 'Calls Appearing' },
  ] as unknown as ScholarshipDirectoryRecord[];

  const openFirst = sortScholarships(list, 'open_first');
  assert.deepEqual(openFirst.map((s) => s.id), ['s-open', 's-calls', 's-closed']);

  const byCountry = sortScholarships(list, 'country');
  assert.deepEqual(byCountry.map((s) => s.id), ['s-calls', 's-open', 's-closed']);
});

test('sortWorkshops and sortCourses place open listings before closed/expired ones', () => {
  const workshops: UnifiedWorkshop[] = [
    {
      id: 'w-closed',
      title: 'Closed Workshop',
      description: 'Past',
      instructor: 'Dr A',
      date: '2024-01-01',
      venue: 'Online',
      registrationDeadline: '2023-12-15',
      registrationUrl: 'https://iisc.ac.in/ws',
      status: 'completed',
      isExpired: true,
    },
    {
      id: 'w-later',
      title: 'CRISPR Bootcamp',
      description: 'Future',
      instructor: 'Dr B',
      date: '2027-08-10',
      venue: 'Bengaluru',
      registrationDeadline: '2027-08-01',
      registrationUrl: 'https://iisc.ac.in/ws2',
      status: 'upcoming',
    },
    {
      id: 'w-sooner',
      title: 'Bioinformatics Lab',
      description: 'Sooner',
      instructor: 'Dr C',
      date: '2027-04-05',
      venue: 'Online',
      registrationDeadline: '2027-03-20',
      registrationUrl: 'https://iisc.ac.in/ws3',
      status: 'upcoming',
    },
  ];

  assert.deepEqual(
    sortWorkshops(workshops, 'upcoming').map((w) => w.id),
    ['w-sooner', 'w-later', 'w-closed']
  );

  const courses: UnifiedCourse[] = [
    {
      id: 'c-closed',
      title: 'Alpha Closed Course',
      provider: 'NPTEL',
      providerType: 'third_party',
      category: 'Biotechnology',
      description: 'Closed',
      duration: '8 Weeks',
      deliveryMode: 'Online',
      fees: 'Free',
      pricingType: 'free',
      eligibility: 'B.Sc / B.Tech',
      curriculum: [],
      featured: false,
      registrationUrl: 'https://nptel.ac.in',
      registrationDeadline: '2024-01-01',
      status: 'closed',
      isExpired: true,
      approvalStatus: 'approved',
      isApproved: true,
    },
    {
      id: 'c-open',
      title: 'Zeta Open Course',
      provider: 'NPTEL',
      providerType: 'third_party',
      category: 'Bioinformatics',
      description: 'Open',
      duration: '12 Weeks',
      deliveryMode: 'Online',
      fees: 'Free',
      pricingType: 'free',
      eligibility: 'B.Sc / M.Sc',
      curriculum: [],
      featured: true,
      registrationUrl: 'https://nptel.ac.in/open',
      registrationDeadline: '2027-05-01',
      status: 'available',
      approvalStatus: 'approved',
      isApproved: true,
    },
  ];

  assert.deepEqual(
    sortCourses(courses, 'title').map((c) => c.id),
    ['c-open', 'c-closed']
  );
});
