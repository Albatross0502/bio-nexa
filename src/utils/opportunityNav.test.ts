import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UNIVERSAL_OPPORTUNITY_NAV_ITEMS,
  getActiveOpportunityNavId,
  shouldShowUniversalOpportunityNav,
} from './opportunityNav';

test('defines all canonical BIO-INEXA navigation items in strict required order', () => {
  assert.deepEqual(
    UNIVERSAL_OPPORTUNITY_NAV_ITEMS.map((item) => ({ label: item.label, path: item.path })),
    [
      { label: 'Career Explorer', path: '/career-explorer' },
      { label: 'Biotechnology Jobs', path: '/jobs' },
      { label: 'Internships', path: '/internships' },
      { label: 'Scholarships', path: '/scholarships' },
      { label: 'Workshops', path: '/workshops' },
      { label: 'Courses', path: '/courses' },
      { label: 'All Opportunities', path: '/opportunities' },
      { label: 'Live Job Portal', path: '/live-job-portal' },
    ]
  );
});

test('resolves active tab across all opportunity routes, aliases, query params, and subpages', () => {
  assert.equal(getActiveOpportunityNavId('/career-explorer'), 'career-explorer');
  assert.equal(getActiveOpportunityNavId('/career-explorer?qual=qual-msc-biotech'), 'career-explorer');

  assert.equal(getActiveOpportunityNavId('/opportunities'), 'opportunities');
  assert.equal(getActiveOpportunityNavId('/opportunity'), 'opportunities');
  assert.equal(getActiveOpportunityNavId('/opportunities?branch=biotechnology'), 'opportunities');
  assert.equal(getActiveOpportunityNavId('/opportunities/opp-101'), 'opportunities');
  assert.equal(getActiveOpportunityNavId('/opportunities?id=opp-101'), 'opportunities');

  assert.equal(getActiveOpportunityNavId('/jobs'), 'jobs');
  assert.equal(getActiveOpportunityNavId('/job'), 'jobs');
  assert.equal(getActiveOpportunityNavId('/jobs/job-42'), 'jobs');
  assert.equal(getActiveOpportunityNavId('/jobs?id=job-42'), 'jobs');
  assert.equal(getActiveOpportunityNavId('/biotech-jobs'), 'jobs');

  assert.equal(getActiveOpportunityNavId('/internships'), 'internships');
  assert.equal(getActiveOpportunityNavId('/internship'), 'internships');
  assert.equal(getActiveOpportunityNavId('/internships?id=int-9'), 'internships');

  assert.equal(getActiveOpportunityNavId('/scholarships'), 'scholarships');
  assert.equal(getActiveOpportunityNavId('/scholarships/masters-courses'), 'scholarships');
  assert.equal(getActiveOpportunityNavId('/scholarships/guidance'), 'scholarships');
  assert.equal(getActiveOpportunityNavId('/scholarships/erasmus-mundus-joint-masters-europe'), 'scholarships');

  assert.equal(getActiveOpportunityNavId('/workshops'), 'workshops');
  assert.equal(getActiveOpportunityNavId('/workshop'), 'workshops');
  assert.equal(getActiveOpportunityNavId('/workshops?id=ws-3'), 'workshops');

  assert.equal(getActiveOpportunityNavId('/courses'), 'courses');
  assert.equal(getActiveOpportunityNavId('/course'), 'courses');
  assert.equal(getActiveOpportunityNavId('/courses?category=Bioinformatics'), 'courses');

  assert.equal(getActiveOpportunityNavId('/live-job-portal'), 'live-job-portal');
  assert.equal(getActiveOpportunityNavId('/live-jobs'), 'live-job-portal');
  assert.equal(getActiveOpportunityNavId('/jobs?tab=google-search'), 'live-job-portal');
  assert.equal(getActiveOpportunityNavId('/jobs?tab=live-portal'), 'live-job-portal');
});

test('returns null active tab on non-opportunity pages such as homepage or directory', () => {
  assert.equal(getActiveOpportunityNavId('/'), null);
  assert.equal(getActiveOpportunityNavId('/home'), null);
  assert.equal(getActiveOpportunityNavId('/career-directory'), null);
  assert.equal(getActiveOpportunityNavId('/exams'), null);
});

test('shows navigation on homepage, opportunity domains, and public pages while hiding on dashboards/auth/admin', () => {
  assert.equal(shouldShowUniversalOpportunityNav('/'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/career-explorer'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/opportunities'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/jobs'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/jobs/biocon-01'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/internships'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/scholarships'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/scholarships/masters-courses'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/workshops'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/courses'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/live-job-portal'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/career-directory'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/career-directory/employers/biocon-limited'), true);
  assert.equal(shouldShowUniversalOpportunityNav('/exams'), true);

  assert.equal(shouldShowUniversalOpportunityNav('/admin'), false);
  assert.equal(shouldShowUniversalOpportunityNav('/dashboard-student'), false);
  assert.equal(shouldShowUniversalOpportunityNav('/dashboard-company'), false);
  assert.equal(shouldShowUniversalOpportunityNav('/student/login'), false);
  assert.equal(shouldShowUniversalOpportunityNav('/company/register'), false);
});
