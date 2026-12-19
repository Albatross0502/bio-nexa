import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  APPLICATION_PORTALS_DIRECTORY,
  DOCUMENTS_TO_PREPARE,
  EMPLOYABILITY_SKILLS_DIRECTIONS,
  INDIA_APPLICATION_STRATEGIES,
  computeChecklistProgress,
  filterEmployabilitySkills,
  matchCandidateToDirectoryRoles,
  matchCandidateToJobs,
} from './careerGuidancePdf';
import type { Job } from '../types';
import type { RoleRecord } from '../types/careerDirectory';

describe('Phase 8 Career Guidance, Application Strategy & Employability Skills Data', () => {
  it('contains exact PDF-grounded counts for employability tracks, documents, strategies, and portals', () => {
    assert.equal(EMPLOYABILITY_SKILLS_DIRECTIONS.length, 6);
    assert.equal(DOCUMENTS_TO_PREPARE.length, 6);
    assert.equal(INDIA_APPLICATION_STRATEGIES.length, 3);
    assert.equal(APPLICATION_PORTALS_DIRECTORY.length, 9);

    const portalsWithHttps = APPLICATION_PORTALS_DIRECTORY.filter((p) => p.url !== null);
    assert.equal(portalsWithHttps.length, 8);
    for (const p of portalsWithHttps) {
      assert.ok(p.url?.startsWith('https://'), `Expected https URL for ${p.portal}`);
    }
  });

  it('filters employability directions by directionId and skill keyword', () => {
    const bioinformatics = filterEmployabilitySkills(EMPLOYABILITY_SKILLS_DIRECTIONS, {
      query: 'Biopython',
    });
    assert.equal(bioinformatics.length, 1);
    assert.equal(bioinformatics[0].id, 'bioinformatics-computational');

    const qualityOnly = filterEmployabilitySkills(EMPLOYABILITY_SKILLS_DIRECTIONS, {
      directionId: 'quality-manufacturing',
    });
    assert.equal(qualityOnly.length, 1);
    assert.ok(qualityOnly[0].skillsList.some((s) => s.includes('HPLC')));
  });

  it('computes checklist progress safely without exceeding 100%', () => {
    assert.deepEqual(computeChecklistProgress([], 6), {
      completed: 0,
      total: 6,
      percentage: 0,
    });
    assert.deepEqual(computeChecklistProgress(['a', 'a', 'b', 'c'], 6), {
      completed: 3,
      total: 6,
      percentage: 50,
    });
    assert.deepEqual(computeChecklistProgress(['1', '2', '3', '4', '5', '6', '7'], 6), {
      completed: 6,
      total: 6,
      percentage: 100,
    });
  });

  it('matches live jobs and directory roles deterministically by degree and skill with explicit reasons', () => {
    const sampleJobs: Job[] = [
      {
        id: 'j1',
        slug: 'bioprocess-engineer',
        title: 'Upstream Bioprocess Associate',
        company: 'Example Biologics',
        location: 'Bengaluru',
        type: 'Full-time',
        sector: 'Private Biopharma',
        qualification: 'M.Sc / M.Tech',
        experienceLevel: 'Mid-level (2-5 yrs)',
        salary: 'INR 5-8 LPA',
        deadline: '2027-02-01',
        postedDate: '2026-12-01',
        skills: ['Fermentation', 'Bioreactors', 'GMP'],
        description: 'Upstream bioreactor optimization.',
        responsibilities: [],
        requirements: [],
        source: {
          name: 'Example Biologics Careers',
          url: 'https://example.org',
          isExternal: true,
        },
        applicationUrl: 'https://example.org',
        verificationStatus: 'Verified',
      },
      {
        id: 'j2',
        slug: 'qc-analyst',
        title: 'QC HPLC Analyst',
        company: 'Example Pharma',
        location: 'Hyderabad',
        type: 'Full-time',
        sector: 'Private Biopharma',
        qualification: 'B.Sc / B.Tech',
        experienceLevel: 'Fresher (0-1 yr)',
        salary: 'INR 3-5 LPA',
        deadline: '2027-02-01',
        postedDate: '2026-12-01',
        skills: ['HPLC', 'GMP'],
        description: 'Analytical testing.',
        responsibilities: [],
        requirements: [],
        source: {
          name: 'Example Pharma Careers',
          url: 'https://example.org',
          isExternal: true,
        },
        applicationUrl: 'https://example.org',
        verificationStatus: 'Verified',
      },
    ];

    const matchedJobs = matchCandidateToJobs(sampleJobs, {
      degreeTier: 'msc',
      skillKeyword: 'Fermentation',
    });
    assert.equal(matchedJobs.length, 1);
    assert.equal(matchedJobs[0].job.id, 'j1');
    assert.equal(matchedJobs[0].matchStrength, 2);

    const sampleRoles: RoleRecord[] = [
      {
        id: 'r1',
        slug: 'bioprocess-engineer',
        title: 'Bioprocess Engineer',
        jobFamily: 'Bioprocess & Manufacturing',
        workType: 'Bioprocess / Plant',
        workDescription: 'Fermentation and upstream scale-up',
        typicalResponsibilities: ['Operate bioreactors and monitor fermentation'],
        workEnvironment: 'Biomanufacturing plant and process lab',
        relevantSectorIds: ['sec-biopharma-biologics'],
        commonQualifications: ['M.Tech Biotechnology', 'M.Sc. Biotechnology'],
        qualificationIds: ['qual-mtech'],
        technicalSkills: ['Fermentation', 'Bioreactors'],
        professionalSkills: ['Batch documentation'],
        typicalExperienceLevel: 'Early-Career (2–5 yrs)',
        exampleEmployerIds: ['emp-biocon'],
        careerProgression: ['Senior Bioprocess Engineer'],
        preparationTips: ['Review upstream mass balance and DO control'],
        indicativeSalaryBandId: 'sal-bioprocess-early',
        sourceIds: [],
        eligibilityCaution: 'Employer-specific scale-up criteria apply.',
        verificationStatus: 'Verified',
        lastCheckedDate: '2026-12-18',
      },
    ];

    const matchedRoles = matchCandidateToDirectoryRoles(sampleRoles, {
      degreeTier: 'msc',
      skillKeyword: 'Fermentation',
    });
    assert.equal(matchedRoles.length, 1);
    assert.equal(matchedRoles[0].matchStrength, 2);
    assert.ok(matchedRoles[0].matchedCriteria.includes('Uses Fermentation'));
  });
});
