import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLATFORM_SECTIONS,
  canonicalizeNavPath,
  isExploreMenuActive,
  isPrimaryNavItemActive,
  isSecondaryNavItemActive,
  resolveBreadcrumbs,
} from './navigationStructure';
import { parseRoute } from './routeMatcher';

test('defines all 9 Phase 2 platform sections with working routes and distinct purpose', () => {
  assert.equal(PLATFORM_SECTIONS.length, 9);
  assert.deepEqual(
    PLATFORM_SECTIONS.map((s) => s.label),
    [
      'Home',
      'Biotechnology Jobs',
      'Internships',
      'Workshops & Events',
      'Companies',
      'Career Guide',
      'Salary Guide',
      'Skills & Preparation',
      'Resources',
    ]
  );

  for (const section of PLATFORM_SECTIONS) {
    assert.ok(section.shortPurpose.length >= 30, `Missing clear purpose for ${section.label}`);
    assert.notEqual(parseRoute(section.path).route, 'not-found', `Section route must resolve: ${section.path}`);
  }
});

test('resolves active indicators cleanly across canonical paths and route aliases', () => {
  assert.equal(canonicalizeNavPath('/companies'), '/career-directory/employers');
  assert.equal(canonicalizeNavPath('/career-guide'), '/career-guidance');
  assert.equal(canonicalizeNavPath('/salary-guide'), '/career-directory/salary-guide');
  assert.equal(canonicalizeNavPath('/skills-preparation'), '/career-directory/skills');
  assert.equal(canonicalizeNavPath('/events'), '/workshops');

  assert.equal(isPrimaryNavItemActive('/events', '/workshops'), true);
  assert.equal(isPrimaryNavItemActive('/live-job-portal', '/jobs'), true);
  assert.equal(isPrimaryNavItemActive('/resources', '/jobs'), false);

  assert.equal(isSecondaryNavItemActive('/companies', '/companies'), true);
  assert.equal(isSecondaryNavItemActive('/career-directory/employers', '/companies'), true);
  assert.equal(isSecondaryNavItemActive('/career-directory/employers/biocon-limited', '/companies'), true);
  assert.equal(isSecondaryNavItemActive('/career-directory/employers', '/career-directory'), false);
  assert.equal(isSecondaryNavItemActive('/salary-guide', '/salary-guide'), true);
  assert.equal(isSecondaryNavItemActive('/skills-preparation', '/skills-preparation'), true);
  assert.equal(isSecondaryNavItemActive('/skills', '/skills-preparation'), true);

  const primary = ['/career-explorer', '/jobs', '/internships', '/scholarships', '/workshops', '/courses'];
  const explore = ['/companies', '/career-guide', '/salary-guide', '/skills-preparation', '/resources'];

  assert.equal(isExploreMenuActive('/', primary, ['/', ...explore]), false);
  assert.equal(isExploreMenuActive('/resources', primary, ['/', ...explore]), true);
  assert.equal(isExploreMenuActive('/companies', primary, explore), true);
  assert.equal(isExploreMenuActive('/salary-guide', primary, explore), true);
  assert.equal(isExploreMenuActive('/jobs', primary, explore), false);
  assert.equal(isExploreMenuActive('/events', primary, explore), false);
});

test('resolves breadcrumbs for interior pages and hides them on home, job-detail, and private portals', () => {
  assert.deepEqual(resolveBreadcrumbs('/'), []);
  assert.deepEqual(resolveBreadcrumbs('/jobs/job-1'), []);
  assert.deepEqual(resolveBreadcrumbs('/admin'), []);
  assert.deepEqual(resolveBreadcrumbs('/dashboard-student'), []);
  assert.deepEqual(resolveBreadcrumbs('/student/login'), []);

  const resCrumb = resolveBreadcrumbs('/resources');
  assert.deepEqual(
    resCrumb.map((c) => c.label),
    ['Home', 'Resources']
  );
  assert.equal(resCrumb[resCrumb.length - 1].isCurrent, true);

  const compDetailCrumb = resolveBreadcrumbs('/career-directory/employers/biocon-limited');
  assert.deepEqual(
    compDetailCrumb.map((c) => c.label),
    ['Home', 'Career Directory', 'Companies & Employers', 'Biocon Limited']
  );

  const skillsCrumb = resolveBreadcrumbs('/skills-preparation');
  assert.deepEqual(
    skillsCrumb.map((c) => c.label),
    ['Home', 'Career Directory', 'Skills & Preparation']
  );

  const salaryCrumb = resolveBreadcrumbs('/salary-guide');
  assert.deepEqual(
    salaryCrumb.map((c) => c.label),
    ['Home', 'Career Directory', 'Salary Guide']
  );

  assert.equal(canonicalizeNavPath('/countries'), '/international-directory');
  const intlCrumb = resolveBreadcrumbs('/international-directory');
  assert.deepEqual(
    intlCrumb.map((c) => c.label),
    ['Home', 'Biotechnology Jobs', 'International Country Directory']
  );
  assert.equal(intlCrumb[intlCrumb.length - 1].isCurrent, true);
});
