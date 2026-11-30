import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildDirectorySummary,
  filterEmployers,
  filterLocations,
  filterRoles,
  matchCareerExplorer,
  STATIC_EMPLOYERS,
  STATIC_LOCATIONS,
  STATIC_QUALIFICATIONS,
  STATIC_ROLES,
  STATIC_SALARY_RANGES,
  STATIC_SECTORS,
  STATIC_SKILLS,
  STATIC_SOURCES,
  STATIC_STATISTICS,
  unifiedSearch,
  validateEmployerSuggestionInput,
} from './careerDirectoryEngine';
import { CareerDirectoryDb } from '../../db/careerDirectoryDb';
import { parseRoute } from '../../utils/routeMatcher';

describe('India Biotechnology Career Directory — Dataset Integrity', () => {
  it('contains the full normalized dataset counts with zero duplicate IDs or slugs', () => {
    assert.ok(STATIC_EMPLOYERS.length >= 300, `Expected >=300 employers, got ${STATIC_EMPLOYERS.length}`);
    assert.ok(STATIC_ROLES.length >= 200, `Expected >=200 roles, got ${STATIC_ROLES.length}`);
    assert.ok(STATIC_LOCATIONS.length >= 300, `Expected >=300 locations, got ${STATIC_LOCATIONS.length}`);
    assert.equal(STATIC_SECTORS.length, 16);
    assert.ok(STATIC_SKILLS.length >= 40);
    assert.ok(STATIC_QUALIFICATIONS.length >= 12);
    assert.ok(STATIC_SOURCES.length >= 30);
    assert.ok(STATIC_SALARY_RANGES.length >= 20);

    const empIds = new Set(STATIC_EMPLOYERS.map((e) => e.id));
    const empSlugs = new Set(STATIC_EMPLOYERS.map((e) => e.slug));
    assert.equal(empIds.size, STATIC_EMPLOYERS.length, 'Duplicate employer IDs found');
    assert.equal(empSlugs.size, STATIC_EMPLOYERS.length, 'Duplicate employer slugs found');

    const roleIds = new Set(STATIC_ROLES.map((r) => r.id));
    const roleSlugs = new Set(STATIC_ROLES.map((r) => r.slug));
    const roleTitles = new Set(STATIC_ROLES.map((r) => r.title.toLowerCase()));
    assert.equal(roleIds.size, STATIC_ROLES.length, 'Duplicate role IDs found');
    assert.equal(roleSlugs.size, STATIC_ROLES.length, 'Duplicate role slugs found');
    assert.equal(roleTitles.size, STATIC_ROLES.length, 'Duplicate role titles found');

    const locIds = new Set(STATIC_LOCATIONS.map((l) => l.id));
    assert.equal(locIds.size, STATIC_LOCATIONS.length, 'Duplicate location IDs found');
  });

  it('enforces valid foreign keys, safe HTTP(S) URLs, mandatory salary disclaimer, and Core vs Adjacent stats separation', () => {
    const sectorIds = new Set(STATIC_SECTORS.map((s) => s.id));
    const salaryIds = new Set(STATIC_SALARY_RANGES.map((s) => s.id));

    for (const emp of STATIC_EMPLOYERS) {
      assert.ok(sectorIds.has(emp.sectorId), `Employer ${emp.id} references unknown sector ${emp.sectorId}`);
      assert.match(emp.officialWebsite, /^https?:\/\//, `Employer ${emp.id} has invalid website URL`);
      if (emp.officialCareersUrl) {
        assert.match(emp.officialCareersUrl, /^https?:\/\//, `Employer ${emp.id} has invalid careers URL`);
      }
    }

    for (const role of STATIC_ROLES) {
      assert.ok(
        salaryIds.has(role.indicativeSalaryBandId),
        `Role ${role.id} references unknown salary band ${role.indicativeSalaryBandId}`,
      );
      assert.ok(role.relevantSectorIds.length > 0, `Role ${role.id} has no sectors`);
      for (const sid of role.relevantSectorIds) {
        assert.ok(sectorIds.has(sid), `Role ${role.id} references unknown sector ${sid}`);
      }
      assert.ok(role.eligibilityCaution.length > 10, `Role ${role.id} missing eligibility caution`);
    }

    for (const band of STATIC_SALARY_RANGES) {
      assert.equal(
        band.disclaimer,
        'Indicative salary range — not a guaranteed offer.',
        `Salary band ${band.id} missing exact disclaimer`,
      );
      assert.ok(band.maxLpa >= band.minLpa);
    }

    const scopes = new Set(STATIC_STATISTICS.map((s) => s.scopeClassification));
    assert.ok(scopes.has('Core Biotechnology / BioEconomy'));
    assert.ok(scopes.has('Pharmaceuticals (Adjacent)'));
  });

  it('has generated the Master PDF and CSV/JSON research artifacts on disk', () => {
    const summary = buildDirectorySummary();
    const pdfDiskPath = path.resolve(process.cwd(), 'public', summary.masterPdfUrl.replace(/^\/+/, ''));
    assert.ok(fs.existsSync(pdfDiskPath), `Master PDF missing at ${pdfDiskPath}`);
    const pdfBuf = fs.readFileSync(pdfDiskPath);
    assert.ok(pdfBuf.subarray(0, 5).toString('ascii') === '%PDF-', 'Generated file is not a valid PDF header');
    assert.ok(pdfBuf.length > 20000, 'Master PDF unexpectedly small');
  });
});

describe('India Biotechnology Career Directory — Search, Filters & Career Explorer', () => {
  it('filters employers, roles, and locations accurately with pagination', () => {
    const biocon = filterEmployers(STATIC_EMPLOYERS, { q: 'Biocon', page: 1, limit: 10 });
    assert.ok(biocon.total >= 1);
    assert.ok(biocon.items.some((e) => e.name.toLowerCase().includes('biocon')));

    const karnataka = filterEmployers(STATIC_EMPLOYERS, { state: 'Karnataka', page: 1, limit: 12 });
    assert.ok(karnataka.total > 20);
    assert.equal(karnataka.items.length, 12);
    assert.ok(
      karnataka.items.every(
        (e) =>
          e.headquartersState === 'Karnataka' ||
          e.verifiedLocations.some((l) => l.state === 'Karnataka'),
      ),
    );

    const bioinfoRoles = filterRoles(STATIC_ROLES, { jobFamily: 'Bioinformatics & Data Science' });
    assert.ok(bioinfoRoles.total >= 10);
    assert.ok(bioinfoRoles.items.every((r) => r.jobFamily === 'Bioinformatics & Data Science'));

    const hydLocations = filterLocations(STATIC_LOCATIONS, { state: 'Telangana' });
    assert.ok(hydLocations.total >= 10);

    const uni = unifiedSearch('Genomics');
    assert.ok(uni.counts.employers > 0 || uni.counts.roles > 0 || uni.counts.sectors > 0);
  });

  it('ranks relevant Career Explorer matches and attaches salary disclaimer and example employers', () => {
    const result = matchCareerExplorer({
      qualificationId: 'qual-msc-biotech',
      workInterests: ['Computational / Dry Lab'],
      skills: ['Python / R Bioinformatics', 'NGS Data Analysis'],
      limit: 10,
    });

    assert.ok(result.matches.length > 0);
    assert.equal(result.qualification?.id, 'qual-msc-biotech');
    assert.ok(result.matches[0].matchScore >= result.matches[result.matches.length - 1].matchScore);
    assert.equal(
      result.matches[0].salaryBand?.disclaimer,
      'Indicative salary range — not a guaranteed offer.',
    );
    assert.ok(result.matches[0].matchedReasons.length > 0);
  });

  it('validates public employer suggestions and rejects unsafe URLs or short descriptions', () => {
    const bad = validateEmployerSuggestionInput({
      organizationName: 'X',
      category: 'Core Biotechnology',
      sectorId: 'sec-biopharma-biologics',
      headquarters: 'Pune',
      headquartersState: 'Maharashtra',
      officialWebsite: 'javascript:alert(1)',
      description: 'too short',
      submitterName: 'A',
      submitterEmail: 'not-an-email',
    });
    assert.equal(bad.valid, false);
    assert.ok(bad.errors.length >= 4);

    const good = validateEmployerSuggestionInput({
      organizationName: 'Example BioLabs India Pvt Ltd',
      category: 'Core Biotechnology',
      sectorId: 'sec-biopharma-biologics',
      headquarters: 'Hyderabad',
      headquartersState: 'Telangana',
      officialWebsite: 'https://example-biolabs.in',
      officialCareersUrl: 'https://example-biolabs.in/careers',
      description: 'Indian bioprocessing and recombinant protein development company based in Genome Valley.',
      submitterName: 'Dr. Meera Nair',
      submitterEmail: 'meera.nair@institute.edu.in',
    });
    assert.equal(good.valid, true);
    assert.equal(good.sanitized?.organizationName, 'Example BioLabs India Pvt Ltd');
  });

  it('parses all new Career Directory and Career Explorer routes cleanly', () => {
    assert.equal(parseRoute('/career-directory').route, 'career-directory');
    assert.equal(parseRoute('/career-explorer?qual=qual-msc-biotech').route, 'career-explorer');
    assert.equal(parseRoute('/career-directory/employers').route, 'career-directory-employers');
    assert.equal(parseRoute('/career-directory/sectors/biopharmaceuticals-biologics').route, 'career-directory-sector-detail');
    assert.equal(parseRoute('/career-directory/employers/biocon-limited').params.id, 'biocon-limited');
    assert.equal(parseRoute('/career-directory/roles/bioprocess-engineer').params.id, 'bioprocess-engineer');
    assert.equal(parseRoute('/career-directory/salary-guide').route, 'career-directory-salary-guide');
    assert.equal(parseRoute('/jobs').route, 'jobs');
  });
});

describe('India Biotechnology Career Directory — SQLite Repository Lifecycle', () => {
  it('auto-seeds employers, creates pending suggestions, and promotes approved suggestions to the directory', () => {
    const db = new CareerDirectoryDb(':memory:');
    try {
      const initialCount = db.getAllEmployers().length;
      assert.equal(initialCount, STATIC_EMPLOYERS.length);

      const created = db.createSuggestion({
        organizationName: 'Deccan Enzyme BioSolutions Pvt Ltd',
        category: 'Food / Industrial Biotechnology',
        sectorId: 'sec-industrial-fermentation',
        headquarters: 'Pune',
        headquartersState: 'Maharashtra',
        officialWebsite: 'https://deccan-enzymes.example.org',
        description: 'Industrial enzyme fermentation and specialty biocatalyst manufacturer operating in Pune.',
        biotechActivities: 'Enzyme Fermentation, Biocatalysis',
        submitterName: 'Rohan Kulkarni',
        submitterEmail: 'rohan@example.org',
      });

      assert.equal(created.status, 'pending');
      assert.equal(db.listSuggestions('pending').length, 1);

      const reviewed = db.reviewSuggestion(
        created.id,
        'approved',
        'admin_test',
        'Verified via MCA and official portal',
        true,
      );

      assert.equal(reviewed?.suggestion.status, 'approved');
      assert.ok(reviewed?.promotedEmployer);
      assert.equal(db.getAllEmployers().length, initialCount + 1);
      assert.ok(db.getEmployerByIdOrSlug(reviewed!.promotedEmployer!.id));
    } finally {
      db.close();
    }
  });
});
