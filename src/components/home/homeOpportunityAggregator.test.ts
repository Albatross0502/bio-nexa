import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateHomeOpportunities,
  buildHeroSearchRoute,
  selectHomeOpportunities
} from './homeOpportunityAggregator';
import { SEED_JOBS, SEED_INTERNSHIPS } from '../../data/seedData';
import { SCHOLARSHIP_DIRECTORY_ITEMS } from '../../data/scholarshipDirectoryData';

test('buildHeroSearchRoute routes cleanly to opportunities or career directory', () => {
  assert.equal(buildHeroSearchRoute('', 'opportunities'), '/opportunities');
  assert.equal(buildHeroSearchRoute('CRISPR', 'opportunities'), '/opportunities?q=CRISPR');
  assert.equal(
    buildHeroSearchRoute('Biocon Bengaluru', 'directory'),
    '/career-directory?q=Biocon%20Bengaluru'
  );
  assert.equal(buildHeroSearchRoute('   ', 'directory'), '/career-directory');
});

test('aggregateHomeOpportunities preserves real fields without inventing missing values', () => {
  const aggregated = aggregateHomeOpportunities({
    jobs: [
      {
        ...SEED_JOBS[0],
        id: 'job-test-1',
        title: 'QC Microbiologist',
        company: 'Biocon Biologics',
        location: 'Bengaluru',
        salary: 'Not Disclosed',
        deadline: '2027-06-30',
        isExpired: false,
        verificationStatus: 'Verified'
      },
      {
        ...SEED_JOBS[0],
        id: 'job-expired-1',
        title: 'Old Biotech Vacancy',
        company: 'Legacy Lab',
        location: 'Pune',
        salary: '₹6 LPA',
        deadline: '2025-01-15',
        isExpired: true,
        verificationStatus: 'Expired'
      }
    ],
    internships: SEED_INTERNSHIPS.slice(0, 2),
    workshops: [
      {
        id: 'ws-test-1',
        name: 'Flow Cytometry Hands-On Training',
        description: 'Practical wet-lab session.',
        organizer: 'CSIR-CCMB',
        date: '2027-03-10',
        venue: 'Hyderabad',
        registrationLink: 'https://www.ccmb.res.in',
        availability: 'Open',
        skillsCovered: ['Flow Cytometry'],
        fees: ''
      }
    ],
    scholarships: SCHOLARSHIP_DIRECTORY_ITEMS.slice(0, 3),
    referenceDate: new Date('2026-12-14T00:00:00Z')
  });

  const qcJob = aggregated.find((item) => item.id === 'job-job-test-1');
  assert.ok(qcJob);
  assert.equal(qcJob.compensation, undefined, 'Placeholder "Not Disclosed" salary must not be invented/shown');
  assert.equal(qcJob.isExpired, false);
  assert.equal(qcJob.detailPath, '/jobs/job-test-1');

  const expiredJob = aggregated.find((item) => item.id === 'job-job-expired-1');
  assert.ok(expiredJob);
  assert.equal(expiredJob.isExpired, true);
  assert.equal(expiredJob.deadlineBadgeLabel, 'Expired / Closed');

  const wsItem = aggregated.find((item) => item.id === 'ws-ws-test-1');
  assert.ok(wsItem);
  assert.equal(wsItem.compensation, undefined);
  assert.equal(wsItem.detailPath, '/workshops?id=ws-test-1');
});

test('selectHomeOpportunities prioritises active items and balances categories for "all"', () => {
  const aggregated = aggregateHomeOpportunities({
    jobs: [
      {
        ...SEED_JOBS[0],
        id: 'expired-first',
        title: 'Expired Role',
        deadline: '2024-05-01',
        isExpired: true
      },
      {
        ...SEED_JOBS[0],
        id: 'active-second',
        title: 'Active Bioprocess Role',
        deadline: '2027-08-01',
        isExpired: false,
        verificationStatus: 'Verified'
      }
    ],
    internships: SEED_INTERNSHIPS.slice(0, 2),
    workshops: [],
    scholarships: SCHOLARSHIP_DIRECTORY_ITEMS.slice(0, 2),
    referenceDate: new Date('2026-12-14T00:00:00Z')
  });

  const jobsOnly = selectHomeOpportunities(aggregated, 'Job', 4);
  assert.equal(jobsOnly[0].title, 'Active Bioprocess Role');
  assert.equal(jobsOnly[1].isExpired, true);

  const balancedAll = selectHomeOpportunities(aggregated, 'all', 6);
  const categoriesPresent = new Set(balancedAll.map((i) => i.type));
  assert.ok(categoriesPresent.has('Job'));
  assert.ok(categoriesPresent.has('Internship'));
  assert.ok(categoriesPresent.has('Scholarship'));
});
