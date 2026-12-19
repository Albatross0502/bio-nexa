import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTERNSHIPS_2027_SNAPSHOT_ENTRIES,
  INTERNSHIPS_2027_SNAPSHOT_META,
  buildOfficialProgramLookupUrl,
  extractSnapshotCountries,
  filterSnapshotInternships,
  getSnapshotInternshipCounts,
} from './internships2027Snapshot';

test('Internships 2027 Snapshot matches combined PDF pp. 12-13 structure and counts', () => {
  const counts = getSnapshotInternshipCounts(INTERNSHIPS_2027_SNAPSHOT_ENTRIES);
  assert.equal(counts.total, 16);
  assert.equal(counts.open, 10);
  assert.equal(counts.closedOrClosing, 5);
  assert.equal(counts.mtechPhd, 1);
  assert.equal(counts.distinctCountries, 6); // India, USA, Austria, Virtual, Germany, Canada

  assert.equal(INTERNSHIPS_2027_SNAPSHOT_META.compiledDate, '17 December 2026');
  assert.ok(INTERNSHIPS_2027_SNAPSHOT_META.btechFocusNote.includes('BTech'));
  assert.ok(INTERNSHIPS_2027_SNAPSHOT_META.mtechPhdRoutesNote.includes('lab exchanges'));
});

test('Every 2027 Snapshot entry carries an accurate visible country flag or Virtual icon', () => {
  const byId = new Map(INTERNSHIPS_2027_SNAPSHOT_ENTRIES.map((e) => [e.id, e]));

  assert.equal(byId.get('snap-2027-jncasr')?.flag, '🇮🇳');
  assert.equal(byId.get('snap-2027-johns-hopkins-sip')?.flag, '🇺🇸');
  assert.equal(byId.get('snap-2027-vienna-biocenter')?.flag, '🇦🇹');
  assert.equal(byId.get('snap-2027-vienna-biocenter')?.country, 'Austria');
  assert.equal(byId.get('snap-2027-rna-institute-albany')?.flag, '🌐');
  assert.equal(byId.get('snap-2027-rna-institute-albany')?.isVirtual, true);
  assert.equal(byId.get('snap-2027-daad-rise-germany')?.flag, '🇩🇪');
  assert.equal(byId.get('snap-2027-aicte-mitacs-globalink')?.flag, '🇨🇦');
  assert.equal(byId.get('snap-2027-penn-state-qiagen')?.status, 'mtech-phd');

  const countries = extractSnapshotCountries();
  assert.equal(countries[0].country, 'India');
  assert.equal(countries[countries.length - 1].country, 'Virtual');
});

test('filterSnapshotInternships filters cleanly by status, country, degree level, and keyword', () => {
  const onlyOpen = filterSnapshotInternships(INTERNSHIPS_2027_SNAPSHOT_ENTRIES, { status: 'open' });
  assert.equal(onlyOpen.length, 10);

  const onlyAustria = filterSnapshotInternships(INTERNSHIPS_2027_SNAPSHOT_ENTRIES, {
    country: 'Austria',
  });
  assert.equal(onlyAustria.length, 1);
  assert.equal(onlyAustria[0].program, 'Vienna BioCenter Summer School');

  const onlyMtechPhd = filterSnapshotInternships(INTERNSHIPS_2027_SNAPSHOT_ENTRIES, {
    degree: 'mtech-phd',
  });
  assert.ok(onlyMtechPhd.some((i) => i.id === 'snap-2027-penn-state-qiagen'));
  assert.ok(onlyMtechPhd.some((i) => i.id === 'snap-2027-nih-sip'));
  assert.equal(onlyMtechPhd.some((i) => i.id === 'snap-2027-harvard-hip'), false);

  const stipendsQuery = filterSnapshotInternships(INTERNSHIPS_2027_SNAPSHOT_ENTRIES, {
    query: '$4,000',
  });
  assert.equal(stipendsQuery.length, 1);
  assert.equal(stipendsQuery[0].id, 'snap-2027-uconn-health');
});

test('buildOfficialProgramLookupUrl uses verified URLs where present and safe search fallback otherwise', () => {
  const jncasr = INTERNSHIPS_2027_SNAPSHOT_ENTRIES.find((i) => i.id === 'snap-2027-jncasr')!;
  const jncasrLink = buildOfficialProgramLookupUrl(jncasr);
  assert.equal(jncasrLink.isDirectOfficial, true);
  assert.equal(jncasrLink.url, 'https://www.jncasr.ac.in/');

  const vienna = INTERNSHIPS_2027_SNAPSHOT_ENTRIES.find((i) => i.id === 'snap-2027-vienna-biocenter')!;
  const viennaLink = buildOfficialProgramLookupUrl(vienna);
  assert.equal(viennaLink.isDirectOfficial, false);
  assert.ok(viennaLink.url.startsWith('https://www.google.com/search?q='));
  assert.ok(viennaLink.url.includes('Vienna'));
});
