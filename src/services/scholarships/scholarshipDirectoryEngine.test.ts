import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCHOLARSHIP_DIRECTORY_ITEMS,
  MASTERS_COURSES_ITEMS,
  PRIORITY_SHORTLIST_ITEMS,
  DOCUMENT_CHECKLIST_ITEMS,
} from '../../data/scholarshipDirectoryData';
import {
  DEFAULT_SCHOLARSHIP_FILTERS,
  DEFAULT_MASTERS_COURSE_FILTERS,
  filterScholarships,
  filterMastersCourses,
  getScholarshipDirectorySummary,
  getScholarshipBySlugOrId,
  calculateChecklistProgress,
  resolvePriorityShortlistCountry,
  isScholarshipActiveOrAppearing,
} from './scholarshipDirectoryEngine';

test('scholarship directory summary accurately counts Indian, International, funded, and open items', () => {
  const summary = getScholarshipDirectorySummary(SCHOLARSHIP_DIRECTORY_ITEMS);

  assert.equal(summary.totalCount, SCHOLARSHIP_DIRECTORY_ITEMS.length);
  assert.equal(summary.indianCount + summary.internationalCount, summary.totalCount);
  assert.ok(summary.indianCount >= 10);
  assert.ok(summary.internationalCount >= 17);
  assert.ok(summary.fullyFundedCount > 0);
  assert.ok(summary.activeOrOpenCount > 0);
  assert.equal(summary.countryBreakdown[0]?.country, 'India');
});

test('filterScholarships filters cleanly by category, fundingTier, country, and search query', () => {
  const indiaOnly = filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, {
    ...DEFAULT_SCHOLARSHIP_FILTERS,
    category: 'Indian Scholarships',
  });
  assert.ok(indiaOnly.every((s) => s.country === 'India'));

  const fullyFundedGermany = filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, {
    ...DEFAULT_SCHOLARSHIP_FILTERS,
    country: 'Germany',
    fundingTier: 'fully_funded',
  });
  assert.ok(fullyFundedGermany.length > 0);
  assert.ok(
    fullyFundedGermany.every(
      (s) => s.country === 'Germany' && s.fundingTier === 'fully_funded'
    )
  );

  const searchResult = filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, {
    ...DEFAULT_SCHOLARSHIP_FILTERS,
    search: 'Erasmus',
  });
  assert.ok(searchResult.some((s) => s.name.toLowerCase().includes('erasmus')));
});

test('getScholarshipBySlugOrId resolves valid slugs and rejects unknown strings', () => {
  const first = SCHOLARSHIP_DIRECTORY_ITEMS[0];
  assert.equal(getScholarshipBySlugOrId(first.slug)?.id, first.id);
  assert.equal(getScholarshipBySlugOrId(first.id)?.slug, first.slug);
  assert.equal(getScholarshipBySlugOrId('nonexistent-scholarship-slug-999'), null);
});

test('filterMastersCourses supports combined country and language filtering', () => {
  const all = filterMastersCourses(MASTERS_COURSES_ITEMS, DEFAULT_MASTERS_COURSE_FILTERS);
  assert.equal(all.length, MASTERS_COURSES_ITEMS.length);

  const italyEnglish = filterMastersCourses(MASTERS_COURSES_ITEMS, {
    ...DEFAULT_MASTERS_COURSE_FILTERS,
    country: 'Italy',
    teachingLanguage: 'English',
  });
  assert.ok(italyEnglish.length > 0);
  assert.ok(
    italyEnglish.every((c) => c.country === 'Italy' && c.languageFilter === 'English')
  );
});

test('calculateChecklistProgress deduplicates IDs and bounds percentage to 0..100', () => {
  const empty = calculateChecklistProgress([]);
  assert.equal(empty.completedCount, 0);
  assert.equal(empty.totalCount, DOCUMENT_CHECKLIST_ITEMS.length);
  assert.equal(empty.percentage, 0);

  const sampleIds = [
    DOCUMENT_CHECKLIST_ITEMS[0].id,
    DOCUMENT_CHECKLIST_ITEMS[0].id,
    DOCUMENT_CHECKLIST_ITEMS[1].id,
    'invalid-id-ignored',
  ];
  const partial = calculateChecklistProgress(sampleIds);
  assert.equal(partial.completedCount, 2);
  assert.ok(partial.percentage > 0 && partial.percentage < 100);
});

test('resolvePriorityShortlistCountry maps shortlist routes to verified destination countries', () => {
  for (const entry of PRIORITY_SHORTLIST_ITEMS) {
    const resolvedCountry = resolvePriorityShortlistCountry(entry.relatedScholarshipSlugs);
    assert.ok(resolvedCountry.length > 0);
    assert.notEqual(resolvedCountry, 'Worldwide');
  }
});

test('isScholarshipActiveOrAppearing flags Open and Calls Appearing records', () => {
  const activeItems = SCHOLARSHIP_DIRECTORY_ITEMS.filter(isScholarshipActiveOrAppearing);
  assert.ok(activeItems.length > 0);
  assert.ok(
    activeItems.every(
      (i) =>
        i.applicationStatus === 'Open (Check Entry Rules)' ||
        i.applicationStatus === 'Calls Appearing'
    )
  );
});
