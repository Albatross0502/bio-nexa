import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORKSHOPS_2027_SNAPSHOT_ENTRIES,
  WORKSHOPS_2027_SNAPSHOT_META,
  buildOfficialCommunityWatchUrl,
  buildOfficialWorkshopLookupUrl,
  extractSnapshotWorkshopCountries,
  filterSnapshotWorkshops,
  getSnapshotWorkshopCounts,
} from './workshops2027Snapshot';

test('Workshops 2027 Snapshot matches combined PDF p. 14 structure and counts', () => {
  const counts = getSnapshotWorkshopCounts(WORKSHOPS_2027_SNAPSHOT_ENTRIES);
  assert.equal(counts.total, 7);
  assert.equal(counts.openNow, 2);
  assert.equal(counts.openingSoon, 3);
  assert.equal(counts.checkOrOpenCall, 2);
  assert.equal(counts.freeCount, 1);
  assert.equal(counts.distinctDestinations, 5);

  assert.equal(WORKSHOPS_2027_SNAPSHOT_META.compiledDate, '17 December 2026');
  assert.ok(WORKSHOPS_2027_SNAPSHOT_META.indianStudentsNoDatesNote.includes('IISER Pune'));
  assert.ok(WORKSHOPS_2027_SNAPSHOT_META.indianStudentsPortalsNote.includes('IndiaBioscience'));
  assert.ok(WORKSHOPS_2027_SNAPSHOT_META.indianStudentsPortalsNote.includes('BioClues'));
});

test('Every 2027 Snapshot workshop carries an accurate flag (including Poland) or Global icon', () => {
  const byCountry = new Map(
    WORKSHOPS_2027_SNAPSHOT_ENTRIES.map((e) => [e.country, { flag: e.flag, isGlobal: e.isGlobal }])
  );

  assert.deepEqual(byCountry.get('Poland'), { flag: '🇵🇱', isGlobal: false });
  assert.deepEqual(byCountry.get('India'), { flag: '🇮🇳', isGlobal: false });
  assert.deepEqual(byCountry.get('UK'), { flag: '🇬🇧', isGlobal: false });
  assert.deepEqual(byCountry.get('USA'), { flag: '🇺🇸', isGlobal: false });
  assert.deepEqual(byCountry.get('Global (venue TBC)'), { flag: '🌐', isGlobal: true });

  const countries = extractSnapshotWorkshopCountries();
  assert.equal(countries[0].country, 'India');
  assert.equal(countries[countries.length - 1].country, 'Global (venue TBC)');
});

test('filterSnapshotWorkshops filters accurately by timing, country, cost, and keyword', () => {
  const openNow = filterSnapshotWorkshops(WORKSHOPS_2027_SNAPSHOT_ENTRIES, {
    registrationState: 'open-now',
  });
  assert.equal(openNow.length, 2);
  assert.ok(openNow.some((e) => e.program.includes('EFB European Workshop')));
  assert.ok(openNow.some((e) => e.program.includes('Cell to Computation')));

  const poland = filterSnapshotWorkshops(WORKSHOPS_2027_SNAPSHOT_ENTRIES, {
    country: 'Poland',
  });
  assert.equal(poland.length, 1);
  assert.equal(poland[0].locationNote, 'Krakow, Poland');

  const freeOnly = filterSnapshotWorkshops(WORKSHOPS_2027_SNAPSHOT_ENTRIES, {
    cost: 'free',
  });
  assert.equal(freeOnly.length, 1);
  assert.ok(freeOnly[0].program.includes('Norwich EngBio Day'));

  const philly = filterSnapshotWorkshops(WORKSHOPS_2027_SNAPSHOT_ENTRIES, {
    query: '$600',
  });
  assert.equal(philly.length, 1);
  assert.equal(philly[0].program, 'BIO International Convention');
});

test('Official lookup URL helpers avoid unverified domains and preserve verified institute roots', () => {
  for (const entry of WORKSHOPS_2027_SNAPSHOT_ENTRIES) {
    const lookup = buildOfficialWorkshopLookupUrl(entry);
    assert.ok(lookup.url.startsWith('https://www.google.com/search?q='));
    if (entry.verifiedInstituteUrl) {
      assert.ok(entry.verifiedInstituteUrl.startsWith('https://'));
    }
  }

  assert.ok(buildOfficialCommunityWatchUrl('IndiaBioscience events').includes('IndiaBioscience'));
  assert.ok(buildOfficialCommunityWatchUrl('BioClues workshops').includes('BioClues'));
});
