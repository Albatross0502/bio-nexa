import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACADEMIC_PHD_CAREER_STAGES,
  BIOTECH_JOB_FAMILIES_GUIDE,
  JOB_DIRECTORY_SOURCE_META,
  QUALIFICATION_CAREER_MAP,
  SPECIALIST_RESEARCH_JOB_BOARDS,
  filterJobFamiliesGuide,
  filterQualificationTracks,
} from './biotechJobDirectoryPdf';

test('PDF job directory contains all 11 job families, 4 degree tracks, 3 academic stages, and 6 specialist boards', () => {
  assert.equal(BIOTECH_JOB_FAMILIES_GUIDE.length, 11);
  assert.equal(QUALIFICATION_CAREER_MAP.length, 4);
  assert.equal(ACADEMIC_PHD_CAREER_STAGES.length, 3);
  assert.equal(SPECIALIST_RESEARCH_JOB_BOARDS.length, 6);

  assert.match(JOB_DIRECTORY_SOURCE_META.usageNotice, /not a live vacancy list/i);

  for (const family of BIOTECH_JOB_FAMILIES_GUIDE) {
    assert.ok(family.family.length > 0);
    assert.ok(family.sampleTitles.length >= 2);
    assert.ok(family.typicalWork.length > 10);
    assert.ok(family.commonPreparation.length > 10);
    assert.ok(family.eligibleTracks.length >= 2);
    assert.ok(family.primarySearchQuery.length > 0);
  }

  for (const board of SPECIALIST_RESEARCH_JOB_BOARDS) {
    assert.ok(board.url.startsWith('https://'), `Board ${board.name} must use https://`);
  }
});

test('filterJobFamiliesGuide filters accurately by qualification track and search keywords', () => {
  const all = filterJobFamiliesGuide(BIOTECH_JOB_FAMILIES_GUIDE, {});
  assert.equal(all.length, 11);

  const phdTracks = filterJobFamiliesGuide(BIOTECH_JOB_FAMILIES_GUIDE, {
    qualificationTrack: 'phd',
  });
  // Quality & validation emphasizes B.Tech/M.Sc. in the PDF directory
  assert.equal(phdTracks.some((item) => item.id === 'quality-validation'), false);
  assert.equal(phdTracks.some((item) => item.id === 'molecular-biology-rd'), true);

  const ngsMatches = filterJobFamiliesGuide(BIOTECH_JOB_FAMILIES_GUIDE, {
    query: 'NGS',
  });
  assert.equal(ngsMatches.length, 1);
  assert.equal(ngsMatches[0].id, 'bioinformatics-computational-biology');

  const hplcMatches = filterJobFamiliesGuide(BIOTECH_JOB_FAMILIES_GUIDE, {
    query: 'HPLC',
  });
  assert.equal(hplcMatches.length, 1);
  assert.equal(hplcMatches[0].id, 'quality-validation');

  const postdocValidation = filterJobFamiliesGuide(BIOTECH_JOB_FAMILIES_GUIDE, {
    query: 'HPLC',
    qualificationTrack: 'postdoc',
  });
  assert.equal(postdocValidation.length, 0);
});

test('filterQualificationTracks returns full career map or matching single track', () => {
  assert.equal(filterQualificationTracks(QUALIFICATION_CAREER_MAP, 'all').length, 4);
  const mscOnly = filterQualificationTracks(QUALIFICATION_CAREER_MAP, 'msc-mtech');
  assert.equal(mscOnly.length, 1);
  assert.equal(mscOnly[0].qualification, 'M.Sc. / M.Tech');
  assert.ok(mscOnly[0].searchPhrases.includes('NGS Analyst'));
});
