import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORIZED_APPLICATION_PORTALS,
  RESOURCE_DATASETS,
  RESOURCE_DOCUMENTS,
  SOURCES_AND_LIMITATIONS_SUMMARY,
  buildStructuredBiotechSearchQuery,
  filterPortalsByCategoryAndQuery,
  filterResourceDocuments,
} from './resourcesHubData';

describe('Phase 9 Resources Hub Data & Search Formula Helpers', () => {
  it('lists verified reference PDFs, 7 open datasets, and 10 HTTPS application portals', () => {
    assert.equal(RESOURCE_DOCUMENTS.length, 5);
    assert.equal(RESOURCE_DATASETS.length, 7);
    assert.equal(CATEGORIZED_APPLICATION_PORTALS.length, 10);
    assert.ok(SOURCES_AND_LIMITATIONS_SUMMARY.consultedSources.length >= 5);

    for (const portal of CATEGORIZED_APPLICATION_PORTALS) {
      assert.ok(portal.url.startsWith('https://'), `Expected HTTPS URL for ${portal.name}`);
    }
    for (const doc of RESOURCE_DOCUMENTS) {
      assert.ok(doc.href.startsWith('/'), `Expected root-relative verified PDF path for ${doc.id}`);
      assert.ok(doc.href.endsWith('.pdf'), `Expected PDF extension for ${doc.id}`);
    }
  });

  it('filters portals cleanly by category and search query', () => {
    const phdPortals = filterPortalsByCategoryAndQuery(CATEGORIZED_APPLICATION_PORTALS, {
      category: 'phd-postdoc',
    });
    assert.equal(phdPortals.length, 3);
    assert.ok(phdPortals.some((p) => p.id === 'euraxess'));
    assert.ok(phdPortals.some((p) => p.id === 'findaphd'));

    const searchMatch = filterPortalsByCategoryAndQuery(CATEGORIZED_APPLICATION_PORTALS, {
      category: 'india',
      query: 'fresher',
    });
    assert.equal(searchMatch.length, 1);
    assert.equal(searchMatch[0].id, 'naukri');
  });

  it('filters reference documents by keyword', () => {
    const internshipsDocs = filterResourceDocuments(RESOURCE_DOCUMENTS, 'internships');
    assert.ok(internshipsDocs.some((d) => d.id === 'internships-2027'));
    assert.ok(internshipsDocs.some((d) => d.id === 'combined-15p'));

    const allDocs = filterResourceDocuments(RESOURCE_DOCUMENTS, '   ');
    assert.equal(allDocs.length, RESOURCE_DOCUMENTS.length);
  });

  it('builds structured search strings and pre-filled Live Job Portal routes', () => {
    const built = buildStructuredBiotechSearchQuery({
      qualification: 'B.Tech',
      roleTitle: 'QC microbiologist',
      country: 'Ireland',
      skill: 'GMP',
    });
    assert.equal(built.queryString, 'B.Tech QC microbiologist Ireland GMP');
    assert.equal(
      built.portalPath,
      '/live-job-portal?q=B.Tech+QC+microbiologist+GMP&location=Ireland'
    );

    const fallback = buildStructuredBiotechSearchQuery({
      qualification: '',
      roleTitle: '',
      country: 'Germany',
      skill: '',
    });
    assert.equal(fallback.queryString, 'Germany');
    assert.equal(fallback.portalPath, '/live-job-portal?q=Biotechnology&location=Germany');
  });
});
