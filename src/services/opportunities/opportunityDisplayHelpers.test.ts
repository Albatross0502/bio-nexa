import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deriveOpportunitySector,
  matchesSectorFilter,
  matchesInternshipModeFilter,
  parseOpportunitiesQueryParams,
} from './opportunityDisplayHelpers';

test('deriveOpportunitySector classifies private biopharma and CRO employers accurately', () => {
  assert.equal(
    deriveOpportunitySector({ sector: 'Private Biopharma', organization: 'Biocon Biologics' }),
    'Private'
  );
  assert.equal(
    deriveOpportunitySector({ sector: 'Diagnostics & CRO', organization: 'Syngene International' }),
    'Private'
  );
  assert.equal(
    deriveOpportunitySector({ subCategory: 'Industrial R&D', organization: 'Reliance Life Sciences' }),
    'Private'
  );
  assert.equal(
    deriveOpportunitySector({ organization: 'Biocon Academy' }),
    'Private'
  );
});

test('deriveOpportunitySector classifies government, autonomous, and national academic institutes', () => {
  assert.equal(
    deriveOpportunitySector({
      sector: 'Academic Research',
      organization: 'National Institute of Virology Research Unit',
    }),
    'Academic'
  );
  assert.equal(
    deriveOpportunitySector({
      organization: 'CSIR-IGIB New Delhi',
      subCategory: 'Molecular Biology & CRISPR',
    }),
    'Government'
  );
  assert.equal(
    deriveOpportunitySector({
      organization: 'National Centre for Biological Sciences (NCBS-TIFR)',
      subCategory: 'Academic Dissertation',
    }),
    'Government'
  );
  assert.equal(
    deriveOpportunitySector({
      organization: 'Indian Institute of Science (IISc) / IASc Bengaluru',
      subCategory: 'Summer Fellowship',
    }),
    'Government'
  );
  assert.equal(
    deriveOpportunitySector({ organization: 'NPTEL / SWAYAM' }),
    'Government'
  );
});

test('matchesSectorFilter matches Government and Private across real BIO-INEXA listings', () => {
  const biocon = { sector: 'Private Biopharma', organization: 'Biocon Biologics' };
  const niv = { sector: 'Academic Research', organization: 'National Institute of Virology Research Unit' };
  const csir = { organization: 'CSIR-IGIB New Delhi' };
  const iisc = { organization: 'Indian Institute of Science (IISc) / IASc Bengaluru', subCategory: 'Summer Fellowship' };

  assert.equal(matchesSectorFilter(biocon, 'Private'), true);
  assert.equal(matchesSectorFilter(biocon, 'Government'), false);

  assert.equal(matchesSectorFilter(niv, 'Government'), true);
  assert.equal(matchesSectorFilter(niv, 'Private'), false);

  assert.equal(matchesSectorFilter(csir, 'Government'), true);
  assert.equal(matchesSectorFilter(iisc, 'Government'), true);
  assert.equal(matchesSectorFilter(biocon, 'all'), true);
});

test('matchesInternshipModeFilter handles On-site Lab, Remote, and Government fellowships', () => {
  const iiscIntern = {
    organization: 'Indian Institute of Science (IISc) / IASc Bengaluru',
    subCategory: 'Summer Fellowship',
    workMode: 'On-site Lab',
  };
  const bioconIntern = {
    organization: 'Biocon Academy',
    subCategory: 'Industrial R&D',
    workMode: 'On-site Lab',
  };
  const remoteIntern = {
    organization: 'DBT Bioinformatics Centre',
    workMode: 'Remote',
  };

  assert.equal(matchesInternshipModeFilter(iiscIntern, 'onsite'), true);
  assert.equal(matchesInternshipModeFilter(bioconIntern, 'onsite'), true);
  assert.equal(matchesInternshipModeFilter(remoteIntern, 'onsite'), false);

  assert.equal(matchesInternshipModeFilter(remoteIntern, 'remote'), true);
  assert.equal(matchesInternshipModeFilter(iiscIntern, 'remote'), false);

  assert.equal(matchesInternshipModeFilter(iiscIntern, 'government'), true);
  assert.equal(matchesInternshipModeFilter(bioconIntern, 'government'), false);
});

test('parseOpportunitiesQueryParams parses HomePage hero search and portal deep links', () => {
  const p1 = parseOpportunitiesQueryParams('?q=CRISPR&loc=Bengaluru');
  assert.equal(p1.searchQuery, 'CRISPR');
  assert.equal(p1.cityFilter, 'Bengaluru');
  assert.equal(p1.id, null);

  const p2 = parseOpportunitiesQueryParams('?search=Bioprocess&city=Pune&type=internships&branch=biotechnology');
  assert.equal(p2.searchQuery, 'Bioprocess');
  assert.equal(p2.cityFilter, 'Pune');
  assert.equal(p2.tab, 'internship');
  assert.equal(p2.branch, 'biotechnology');

  const p3 = parseOpportunitiesQueryParams('?q=&loc=');
  assert.equal(p3.searchQuery, '');
  assert.equal(p3.cityFilter, '');
});
