import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APPLICATION_CALENDAR_2028,
  COURSE_TO_SCHOLARSHIP_ROUTES,
  DOCUMENT_CHECKLIST_ITEMS,
  ELIGIBILITY_GUIDE_SECTIONS,
  MASTERS_COURSES_ITEMS,
  PRIORITY_SHORTLIST_ITEMS,
  SCHOLARSHIP_DIRECTORY_ITEMS,
  SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  UNAVAILABLE_INFO_TEXT,
} from '../../data/scholarshipDirectoryData';
import {
  DEFAULT_MASTERS_COURSE_FILTERS,
  DEFAULT_SCHOLARSHIP_FILTERS,
  calculateChecklistProgress,
  filterMastersCourses,
  filterScholarships,
  getMastersCourseBySlugOrId,
  getMastersCourseFilterFacets,
  getScholarshipBySlugOrId,
  getScholarshipFilterFacets,
} from './scholarshipDirectoryEngine';

test('Scholarship directory dataset contains all 10 Indian and 17 International scholarships with unique slugs and verified dates', () => {
  const indian = SCHOLARSHIP_DIRECTORY_ITEMS.filter((s) => s.category === 'Indian Scholarships');
  const international = SCHOLARSHIP_DIRECTORY_ITEMS.filter(
    (s) => s.category === 'International Scholarships'
  );

  assert.equal(indian.length, 10);
  assert.equal(international.length, 17);
  assert.equal(SCHOLARSHIP_DIRECTORY_ITEMS.length, 27);

  const slugs = new Set(SCHOLARSHIP_DIRECTORY_ITEMS.map((s) => s.slug));
  const ids = new Set(SCHOLARSHIP_DIRECTORY_ITEMS.map((s) => s.id));
  assert.equal(slugs.size, 27, 'All scholarship slugs must be unique');
  assert.equal(ids.size, 27, 'All scholarship IDs must be unique');

  for (const s of SCHOLARSHIP_DIRECTORY_ITEMS) {
    assert.equal(s.lastVerifiedDate, SCHOLARSHIP_DIRECTORY_LAST_VERIFIED);
    assert.ok(s.name.length > 3);
    assert.ok(s.country.length > 1);
    assert.ok(s.overview.length > 15);
    assert.ok(s.fundingDetails.length > 10);
    if (s.officialWebsite) {
      assert.ok(
        s.officialWebsite.startsWith('https://'),
        `Official website for ${s.name} must be HTTPS`
      );
    } else {
      assert.equal(s.officialPortalLabel, UNAVAILABLE_INFO_TEXT);
    }
  }
});

test('Master’s courses, eligibility guide, document checklist, and 2028 calendar match PDF scope completely', () => {
  assert.equal(MASTERS_COURSES_ITEMS.length, 10);
  assert.equal(COURSE_TO_SCHOLARSHIP_ROUTES.length, 6);
  assert.equal(ELIGIBILITY_GUIDE_SECTIONS.length, 5);
  assert.equal(DOCUMENT_CHECKLIST_ITEMS.length, 12);
  assert.equal(APPLICATION_CALENDAR_2028.length, 6);
  assert.equal(PRIORITY_SHORTLIST_ITEMS.length, 10);

  const courseSlugs = new Set(MASTERS_COURSES_ITEMS.map((c) => c.slug));
  assert.equal(courseSlugs.size, 10);

  // Every relatedScholarshipSlug on a course must resolve to a real scholarship
  for (const course of MASTERS_COURSES_ITEMS) {
    for (const slug of course.relatedScholarshipSlugs) {
      assert.ok(
        getScholarshipBySlugOrId(slug),
        `Course ${course.courseName} references unknown scholarship slug ${slug}`
      );
    }
  }
});

test('filterScholarships supports combined country, category, funding tier, degree, status, year, and text search', () => {
  // All items when default filters applied
  assert.equal(
    filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, DEFAULT_SCHOLARSHIP_FILTERS).length,
    27
  );

  // Filter by Country = Italy
  const italyAll = filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, {
    ...DEFAULT_SCHOLARSHIP_FILTERS,
    country: 'Italy',
  });
  assert.equal(italyAll.length, 3);

  // Combined Country = Italy + search by course keyword "Genoa" matches DSU & IYT
  const italyGenoa = filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, {
    ...DEFAULT_SCHOLARSHIP_FILTERS,
    country: 'Italy',
    search: 'Genoa',
  });
  assert.equal(italyGenoa.length, 2);

  // Combined Country = Italy + search "Invest Your Talent" matches IYT uniquely
  const italyIyt = filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, {
    ...DEFAULT_SCHOLARSHIP_FILTERS,
    country: 'Italy',
    search: 'Invest Your Talent',
  });
  assert.equal(italyIyt.length, 1);
  assert.equal(italyIyt[0].slug, 'italy-invest-your-talent-in-italy-iyt');

  // Filter by Fully Funded vs Partially Funded
  const fullyFunded = filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, {
    ...DEFAULT_SCHOLARSHIP_FILTERS,
    fundingTier: 'fully_funded',
  });
  const partiallyFunded = filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, {
    ...DEFAULT_SCHOLARSHIP_FILTERS,
    fundingTier: 'partially_funded',
  });
  assert.equal(fullyFunded.length + partiallyFunded.length, 27);
  assert.ok(fullyFunded.some((s) => s.slug === 'erasmus-mundus-joint-masters-europe'));
  assert.ok(partiallyFunded.some((s) => s.slug === 'netherlands-nl-scholarship-university-awards'));
  assert.ok(partiallyFunded.some((s) => s.slug === 'germany-deutschlandstipendium'));

  // Search by country name & course topic
  const bioinformaticsResults = filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, {
    ...DEFAULT_SCHOLARSHIP_FILTERS,
    search: 'bioinformatics',
  });
  assert.ok(bioinformaticsResults.length >= 2);

  // Application year filter
  const cycle2028 = filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, {
    ...DEFAULT_SCHOLARSHIP_FILTERS,
    applicationYear: '2028',
  });
  assert.ok(cycle2028.length >= 10);

  // Facets include India first
  const facets = getScholarshipFilterFacets(SCHOLARSHIP_DIRECTORY_ITEMS);
  assert.equal(facets.countries[0], 'India');
  assert.ok(facets.countries.includes('Italy'));
  assert.ok(facets.countries.includes('Germany'));
  assert.ok(facets.countries.includes('Taiwan'));
});

test('filterMastersCourses combines country, university, category, duration, language, and search', () => {
  assert.equal(
    filterMastersCourses(MASTERS_COURSES_ITEMS, DEFAULT_MASTERS_COURSE_FILTERS).length,
    10
  );

  const germanyCourses = filterMastersCourses(MASTERS_COURSES_ITEMS, {
    ...DEFAULT_MASTERS_COURSE_FILTERS,
    country: 'Germany',
  });
  assert.equal(germanyCourses.length, 3);

  const paduaCourses = filterMastersCourses(MASTERS_COURSES_ITEMS, {
    ...DEFAULT_MASTERS_COURSE_FILTERS,
    university: 'University of Padua',
  });
  assert.equal(paduaCourses.length, 2);

  const oneYearBioinfo = filterMastersCourses(MASTERS_COURSES_ITEMS, {
    ...DEFAULT_MASTERS_COURSE_FILTERS,
    duration: '1 Year',
    category: 'Bioinformatics & Computational Biology',
  });
  assert.equal(oneYearBioinfo.length, 1);
  assert.equal(oneYearBioinfo[0].university, 'University College Cork');

  const facets = getMastersCourseFilterFacets(MASTERS_COURSES_ITEMS);
  assert.deepEqual(facets.countries, ['Germany', 'Ireland', 'Italy', 'Taiwan']);
  assert.ok(getMastersCourseBySlugOrId('university-of-genoa-msc-medical-pharmaceutical-biotechnology'));
});

test('calculateChecklistProgress accurately computes percentage and deduplicates/ignores invalid IDs', () => {
  assert.deepEqual(calculateChecklistProgress([]), {
    completedCount: 0,
    totalCount: 12,
    percentage: 0,
  });

  assert.deepEqual(
    calculateChecklistProgress(['doc-passport', 'doc-passport', 'doc-transcripts', 'invalid-id']),
    {
      completedCount: 2,
      totalCount: 12,
      percentage: 17,
    }
  );

  assert.deepEqual(
    calculateChecklistProgress(DOCUMENT_CHECKLIST_ITEMS.map((d) => d.id)),
    {
      completedCount: 12,
      totalCount: 12,
      percentage: 100,
    }
  );
});
