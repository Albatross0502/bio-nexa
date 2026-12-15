import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIOTECH_JOB_CATEGORIES,
  classifyJobOrganizationType,
  matchesBiotechJobCategory,
  matchesJobLifecycleTab,
} from './jobCategories';

test('defines all 16 canonical biotechnology job categories', () => {
  assert.equal(BIOTECH_JOB_CATEGORIES.length, 16);
  const labels = BIOTECH_JOB_CATEGORIES.map((c) => c.label);
  assert.ok(labels.includes('Research Assistant'));
  assert.ok(labels.includes('Junior Research Fellow'));
  assert.ok(labels.includes('Senior Research Fellow'));
  assert.ok(labels.includes('Bioinformatics Analyst'));
  assert.ok(labels.includes('Bioprocess Engineer'));
  assert.ok(labels.includes('Quality Control Analyst'));
  assert.ok(labels.includes('Quality Assurance Executive'));
  assert.ok(labels.includes('Clinical Research Associate'));
  assert.ok(labels.includes('Genetic Engineering Researcher'));
  assert.ok(labels.includes('Biopharmaceutical Production Executive'));
});

test('matches real biotechnology jobs to their relevant role categories', () => {
  const bioprocessJob = {
    title: 'Senior Bioprocess Scientist - Upstream Fermentation',
    description: 'Lead upstream mammalian and microbial fermentation development in Single-Use Bioreactors.',
    skills: ['Bioreactors', 'Fermentation', 'cGMP'],
    sector: 'Private Biopharma',
  };
  assert.equal(matchesBiotechJobCategory(bioprocessJob, 'Bioprocess Engineer'), true);
  assert.equal(matchesBiotechJobCategory(bioprocessJob, 'Research Scientist'), true);
  assert.equal(matchesBiotechJobCategory(bioprocessJob, 'Clinical Research Associate'), false);

  const crisprJob = {
    title: 'Project Research Scientist I - CRISPR Diagnostics',
    description: 'Cas12/Cas13 based gene editing and RT-qPCR molecular biology diagnostics.',
    skills: ['CRISPR-Cas', 'RT-qPCR'],
    sector: 'Government / Autonomous',
  };
  assert.equal(matchesBiotechJobCategory(crisprJob, 'Genetic Engineering Researcher'), true);
  assert.equal(matchesBiotechJobCategory(crisprJob, 'Project Associate'), true);
  assert.equal(matchesBiotechJobCategory(crisprJob, 'Molecular Biology Researcher'), true);
});

test('classifies organization types and separates active vs expired/archived jobs cleanly', () => {
  assert.equal(
    classifyJobOrganizationType({ sector: 'Government / Autonomous', company: 'CSIR-IGIB', employer: 'CSIR-IGIB' }),
    'Government / Public'
  );
  assert.equal(
    classifyJobOrganizationType({ sector: 'Private Biopharma', company: 'Biocon Biologics', employer: 'Biocon' }),
    'Private Industry'
  );
  assert.equal(
    classifyJobOrganizationType({ sector: 'Higher Education', company: 'IIT Madras', employer: 'IIT Madras' }),
    'Academic / University'
  );

  const activeJob = { isExpired: false, isClosed: false, verificationStatus: 'Verified' as const };
  const expiredJob = { isExpired: true, isClosed: false, verificationStatus: 'Expired' as const };
  assert.equal(matchesJobLifecycleTab(activeJob, 'active'), true);
  assert.equal(matchesJobLifecycleTab(expiredJob, 'active'), false);
  assert.equal(matchesJobLifecycleTab(expiredJob, 'archived'), true);
});
