import test from 'node:test';
import assert from 'node:assert/strict';
import type { Opportunity } from '../../types/opportunity';
import {
  filterPortalOpportunities,
  isOpportunityTruthfullyActionable,
  type PortalOpportunityFilterCriteria,
} from './opportunityFilter';

function makeOpp(overrides: Partial<Opportunity>): Opportunity {
  return {
    id: 'opp-1',
    title: 'Bioprocess Engineer',
    organization: 'Biocon Biologics',
    type: 'job',
    branches: ['biotechnology'],
    sector: 'Private Biopharma',
    location: 'Bengaluru, Karnataka',
    locationState: 'Karnataka',
    workMode: 'On-site',
    experience: 'Fresher (0-1 yr)',
    qualification: 'M.Sc Biotechnology',
    skills: ['Bioreactor', 'HPLC'],
    salaryTier: 'paid',
    salaryOrStipend: '₹8 LPA',
    description: 'Mammalian upstream bioprocess engineering.',
    deadline: '2027-06-30',
    postedDate: '2026-11-01',
    applicationUrl: 'https://www.biocon.com/careers/',
    sourceUrl: 'https://www.biocon.com/careers/',
    sourceName: 'Biocon Careers',
    isApproved: true,
    isVerified: true,
    verificationStatus: 'Verified',
    status: 'open',
    ...overrides,
  };
}

function makeCriteria(overrides: Partial<PortalOpportunityFilterCriteria> = {}): PortalOpportunityFilterCriteria {
  return {
    selectedTab: 'all',
    selectedBranch: 'all',
    searchQuery: '',
    selectedCity: '',
    workMode: 'all',
    experience: 'all',
    salaryTier: 'all',
    sortBy: 'newest',
    includeExpired: false,
    ...overrides,
  };
}

test('isOpportunityTruthfullyActionable returns actionable only for verified, active, valid-URL listings', () => {
  assert.equal(isOpportunityTruthfullyActionable(makeOpp({})).actionable, true);

  const pending = isOpportunityTruthfullyActionable(
    makeOpp({ verificationStatus: 'Pending Verification', isVerified: false })
  );
  assert.equal(pending.actionable, false);
  assert.equal(pending.statusLabel, 'Pending Verification');

  const broken = isOpportunityTruthfullyActionable(
    makeOpp({ verificationStatus: 'Link Unavailable', isVerified: false })
  );
  assert.equal(broken.actionable, false);
  assert.equal(broken.statusLabel, 'Link Unavailable');

  const rejected = isOpportunityTruthfullyActionable(
    makeOpp({ verificationStatus: 'Rejected', isVerified: false })
  );
  assert.equal(rejected.actionable, false);
  assert.equal(rejected.statusLabel, 'Rejected');

  const expired = isOpportunityTruthfullyActionable(
    makeOpp({ status: 'expired', deadline: '2024-01-10' })
  );
  assert.equal(expired.actionable, false);
  assert.equal(expired.statusLabel, 'Expired');

  const closed = isOpportunityTruthfullyActionable(makeOpp({ status: 'closed' }));
  assert.equal(closed.actionable, false);
  assert.equal(closed.statusLabel, 'Closed');

  const invalidLink = isOpportunityTruthfullyActionable(
    makeOpp({ applicationUrl: 'https://example.com/fake', sourceUrl: '' })
  );
  assert.equal(invalidLink.actionable, false);
  assert.equal(invalidLink.statusLabel, 'Link Unavailable');
});

test('filterPortalOpportunities enforces AND semantics, hides expired by default, and never leaks Not Specified into Experienced', () => {
  const opps: Opportunity[] = [
    makeOpp({
      id: 'job-fresher',
      type: 'job',
      experience: 'Fresher (0-1 yr)',
      location: 'Bengaluru, Karnataka',
      locationState: 'Karnataka',
    }),
    makeOpp({
      id: 'job-unspecified',
      type: 'job',
      title: 'Research Associate',
      experience: 'Not Specified',
      location: 'Bengaluru, Karnataka',
      locationState: 'Karnataka',
    }),
    makeOpp({
      id: 'job-senior',
      type: 'job',
      title: 'Principal Scientist',
      experience: 'Senior (5+ yrs)',
      location: 'Hyderabad, Telangana',
      locationState: 'Telangana',
      workMode: 'Hybrid',
    }),
    makeOpp({
      id: 'job-expired',
      type: 'job',
      title: 'Old Bioprocess Role',
      experience: 'Senior (5+ yrs)',
      status: 'expired',
      deadline: '2024-02-01',
    }),
    makeOpp({
      id: 'course-1',
      type: 'course',
      title: 'Bioinformatics Pipeline Course',
      branches: ['bioinformatics'],
      workMode: 'Online',
      salaryTier: 'unpaid',
    }),
  ];

  // Expired excluded by default
  const defaultJobs = filterPortalOpportunities(opps, makeCriteria({ selectedTab: 'job', includeExpired: false }));
  assert.deepEqual(
    defaultJobs.map((o) => o.id),
    ['job-fresher', 'job-unspecified', 'job-senior']
  );

  // Experienced filter MUST NOT match 'Not Specified'
  const experiencedOnly = filterPortalOpportunities(
    opps,
    makeCriteria({ selectedTab: 'job', experience: 'experienced', includeExpired: false })
  );
  assert.deepEqual(experiencedOnly.map((o) => o.id), ['job-senior']);

  // Fresher filter matches only fresher
  const fresherOnly = filterPortalOpportunities(
    opps,
    makeCriteria({ selectedTab: 'job', experience: 'fresher', includeExpired: false })
  );
  assert.deepEqual(fresherOnly.map((o) => o.id), ['job-fresher']);

  // Combined filters: tab + city + workMode + experience
  const combined = filterPortalOpportunities(
    opps,
    makeCriteria({
      selectedTab: 'job',
      selectedCity: 'Hyderabad',
      workMode: 'Hybrid',
      experience: 'experienced',
    })
  );
  assert.deepEqual(combined.map((o) => o.id), ['job-senior']);

  // Including expired puts expired AFTER active listings
  const withExpired = filterPortalOpportunities(
    opps,
    makeCriteria({ selectedTab: 'job', includeExpired: true })
  );
  assert.equal(withExpired[withExpired.length - 1].id, 'job-expired');
});
