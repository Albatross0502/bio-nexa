import fs from 'node:fs';
import path from 'node:path';
import type {
  CareerDirectorySummary,
  EmployerRecord,
  RoleRecord,
  SectorRecord,
} from '../../src/types/careerDirectory';
import {
  DATA_DATE,
  QUALIFICATIONS,
  RESEARCH_LIMITATIONS,
  SALARY_RANGES,
  SECTORS,
  SKILLS,
  SOURCES,
  STATISTICS,
} from './sourcesAndMeta';
import { expandEmployer, slugify } from './employerTypes';
import { EMPLOYERS_INDUSTRY_A } from './employersIndustryA';
import { EMPLOYERS_INDUSTRY_B } from './employersIndustryB';
import { EMPLOYERS_PUBLIC } from './employersPublic';
import { expandRole, ROLES_PART_A } from './rolesCatalogA';
import { ROLES_PART_B } from './rolesCatalogB';
import { buildLocationsCatalog } from './locationsCatalog';
import { generateMasterResearchPdf } from './generateMasterPdf';

const ROOT = process.cwd();
const SRC_OUT = path.join(ROOT, 'src', 'data', 'careerDirectory');
const PUB_JSON = path.join(ROOT, 'public', 'research', 'json');
const PUB_CSV = path.join(ROOT, 'public', 'research', 'csv');
const PUB_ROOT = path.join(ROOT, 'public', 'research');
const MASTER_PDF_PATH = path.join(
  PUB_ROOT,
  'India_Biotechnology_Industry_Employment_Research_Master_Directory.pdf',
);

function csvCell(val: unknown): string {
  const s = Array.isArray(val) ? val.join('; ') : String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsv<T extends Record<string, unknown>>(rows: T[], columns: Array<keyof T>): string {
  const header = columns.map((c) => csvCell(String(c))).join(',');
  const lines = rows.map((row) => columns.map((c) => csvCell(row[c])).join(','));
  return [header, ...lines].join('\r\n') + '\r\n';
}

function writeJson(filePath: string, data: unknown): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function writeText(filePath: string, text: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, text, 'utf8');
}

function assertValidUrl(url: string | null | undefined, label: string): void {
  if (!url) return;
  if (!/^https?:\/\/[^\s]+$/i.test(url)) {
    throw new Error(`Invalid URL for ${label}: ${url}`);
  }
}

function main(): void {
  const sourceIds = new Set(SOURCES.map((s) => s.id));
  const sectorIds = new Set(SECTORS.map((s) => s.id));
  const qualIds = new Set(QUALIFICATIONS.map((q) => q.id));
  const salaryIds = new Set(SALARY_RANGES.map((s) => s.id));

  // 1. Assemble and deduplicate employers strictly by normalized name
  const rawEmployers = [...EMPLOYERS_INDUSTRY_A, ...EMPLOYERS_INDUSTRY_B, ...EMPLOYERS_PUBLIC];
  const seenEmployerSlugs = new Set<string>();
  const employers: EmployerRecord[] = [];
  for (const row of rawEmployers) {
    const slug = slugify(row.name);
    if (seenEmployerSlugs.has(slug)) {
      throw new Error(`Duplicate employer detected: ${row.name}`);
    }
    seenEmployerSlugs.add(slug);
    if (!sectorIds.has(row.sectorId)) {
      throw new Error(`Employer "${row.name}" references unknown sectorId "${row.sectorId}"`);
    }
    if (!sourceIds.has(row.sourceId)) {
      throw new Error(`Employer "${row.name}" references unknown sourceId "${row.sourceId}"`);
    }
    assertValidUrl(row.website, row.name);
    assertValidUrl(row.careers ?? null, `${row.name} careers`);
    employers.push(expandEmployer(row, employers.length));
  }

  // Group employer IDs by sector for role cross-linking
  const employerIdsBySector: Record<string, string[]> = {};
  for (const e of employers) {
    if (!employerIdsBySector[e.sectorId]) employerIdsBySector[e.sectorId] = [];
    employerIdsBySector[e.sectorId].push(e.id);
  }

  // 2. Assemble and deduplicate roles strictly by normalized title
  const rawRoles = [...ROLES_PART_A, ...ROLES_PART_B];
  const seenRoleSlugs = new Set<string>();
  const roles: RoleRecord[] = [];
  for (const tuple of rawRoles) {
    const title = tuple[0];
    const slug = slugify(title);
    if (seenRoleSlugs.has(slug)) {
      throw new Error(`Duplicate role detected: ${title}`);
    }
    seenRoleSlugs.add(slug);
    const expanded = expandRole(tuple, roles.length, employerIdsBySector);
    if (!salaryIds.has(expanded.indicativeSalaryBandId)) {
      throw new Error(`Role "${title}" references unknown salaryBandId "${expanded.indicativeSalaryBandId}"`);
    }
    for (const sid of expanded.relevantSectorIds) {
      if (!sectorIds.has(sid)) throw new Error(`Role "${title}" references unknown sectorId "${sid}"`);
    }
    for (const qid of expanded.qualificationIds) {
      if (!qualIds.has(qid)) throw new Error(`Role "${title}" references unknown qualificationId "${qid}"`);
    }
    roles.push(expanded);
  }

  // 3. Populate sector.commonRoleIds from verified roles
  const sectors: SectorRecord[] = SECTORS.map((sec) => ({
    ...sec,
    commonRoleIds: roles
      .filter((r) => r.relevantSectorIds.includes(sec.id))
      .slice(0, 14)
      .map((r) => r.id),
  }));

  // 4. Build locations catalog
  const locations = buildLocationsCatalog(employers);

  // 5. Verify all sources & statistics URLs
  for (const s of SOURCES) assertValidUrl(s.url, s.id);
  for (const st of STATISTICS) {
    assertValidUrl(st.sourceUrl, st.id);
    if (!sourceIds.has(st.sourceId)) throw new Error(`Statistic ${st.id} unknown sourceId ${st.sourceId}`);
  }
  for (const sal of SALARY_RANGES) {
    if (sal.disclaimer !== 'Indicative salary range — not a guaranteed offer.') {
      throw new Error(`Salary band ${sal.id} missing mandatory disclaimer`);
    }
  }

  const verifiedEmployers = employers.filter((e) => e.verificationStatus === 'Verified').length;
  const partiallyVerifiedEmployers = employers.filter((e) => e.verificationStatus === 'Partially Verified').length;

  const summary: CareerDirectorySummary = {
    counts: {
      employers: employers.length,
      verifiedEmployers,
      partiallyVerifiedEmployers,
      roles: roles.length,
      locations: locations.length,
      sectors: sectors.length,
      skills: SKILLS.length,
      qualifications: QUALIFICATIONS.length,
      statistics: STATISTICS.length,
      sources: SOURCES.length,
      salaryRanges: SALARY_RANGES.length,
    },
    dataDate: DATA_DATE,
    masterPdfUrl: '/research/India_Biotechnology_Industry_Employment_Research_Master_Directory.pdf',
    limitations: RESEARCH_LIMITATIONS,
  };

  // 6. Write normalized JSON datasets to BOTH src/data/careerDirectory/ and public/research/json/
  const jsonMap: Record<string, unknown> = {
    'summary.json': summary,
    'sectors.json': sectors,
    'employers.json': employers,
    'roles.json': roles,
    'locations.json': locations,
    'statistics.json': STATISTICS,
    'skills.json': SKILLS,
    'qualifications.json': QUALIFICATIONS,
    'salary_ranges.json': SALARY_RANGES,
    'sources.json': SOURCES,
  };

  for (const [filename, payload] of Object.entries(jsonMap)) {
    writeJson(path.join(SRC_OUT, filename), payload);
    writeJson(path.join(PUB_JSON, filename), payload);
  }

  // 7. Write RFC-4180 CSV exports to public/research/csv/
  writeText(
    path.join(PUB_CSV, 'employers.csv'),
    toCsv(
      employers.map((e) => ({
        id: e.id,
        name: e.name,
        category: e.category,
        sectorId: e.sectorId,
        sectorName: e.sectorName,
        headquarters: e.headquarters,
        headquartersState: e.headquartersState,
        verifiedLocations: e.verifiedLocations.map((l) => `${l.city}, ${l.state} (${l.presenceType})`).join(' | '),
        commonJobFamilies: e.commonJobFamilies.join('; '),
        commonQualifications: e.commonQualifications.join('; '),
        usefulSkills: e.usefulSkills.join('; '),
        officialWebsite: e.officialWebsite,
        officialCareersUrl: e.officialCareersUrl || '',
        verificationStatus: e.verificationStatus,
        lastCheckedDate: e.lastCheckedDate,
        description: e.description,
      })),
      [
        'id',
        'name',
        'category',
        'sectorId',
        'sectorName',
        'headquarters',
        'headquartersState',
        'verifiedLocations',
        'commonJobFamilies',
        'commonQualifications',
        'usefulSkills',
        'officialWebsite',
        'officialCareersUrl',
        'verificationStatus',
        'lastCheckedDate',
        'description',
      ],
    ),
  );

  writeText(
    path.join(PUB_CSV, 'roles.csv'),
    toCsv(
      roles.map((r) => ({
        id: r.id,
        title: r.title,
        jobFamily: r.jobFamily,
        workType: r.workType,
        typicalExperienceLevel: r.typicalExperienceLevel,
        relevantSectorIds: r.relevantSectorIds.join('; '),
        commonQualifications: r.commonQualifications.join('; '),
        technicalSkills: r.technicalSkills.join('; '),
        indicativeSalaryBandId: r.indicativeSalaryBandId,
        workEnvironment: r.workEnvironment,
        workDescription: r.workDescription,
        eligibilityCaution: r.eligibilityCaution,
      })),
      [
        'id',
        'title',
        'jobFamily',
        'workType',
        'typicalExperienceLevel',
        'relevantSectorIds',
        'commonQualifications',
        'technicalSkills',
        'indicativeSalaryBandId',
        'workEnvironment',
        'workDescription',
        'eligibilityCaution',
      ],
    ),
  );

  writeText(
    path.join(PUB_CSV, 'locations.csv'),
    toCsv(
      locations.map((l) => ({
        id: l.id,
        name: l.name,
        city: l.city,
        state: l.state,
        locationType: l.locationType,
        tierLabel: l.tierLabel,
        associatedEmployerCount: l.associatedEmployerIds.length,
        associatedEmployerNames: l.associatedEmployerNames.join('; '),
        supportedActivity: l.supportedActivity,
        verificationStatus: l.verificationStatus,
      })),
      [
        'id',
        'name',
        'city',
        'state',
        'locationType',
        'tierLabel',
        'associatedEmployerCount',
        'associatedEmployerNames',
        'supportedActivity',
        'verificationStatus',
      ],
    ),
  );

  writeText(
    path.join(PUB_CSV, 'sectors.csv'),
    toCsv(
      sectors.map((s) => ({
        id: s.id,
        name: s.name,
        ecosystemScope: s.ecosystemScope,
        supportedLocations: s.supportedLocations.join('; '),
        indicativeSalarySummary: s.indicativeSalarySummary,
        overview: s.overview,
      })),
      ['id', 'name', 'ecosystemScope', 'supportedLocations', 'indicativeSalarySummary', 'overview'],
    ),
  );

  writeText(
    path.join(PUB_CSV, 'statistics.csv'),
    toCsv(
      STATISTICS.map((st) => ({
        id: st.id,
        name: st.name,
        topic: st.topic,
        value: st.value,
        unit: st.unit,
        reportingPeriod: st.reportingPeriod,
        scopeClassification: st.scopeClassification,
        sourceOrganization: st.sourceOrganization,
        publicationDate: st.publicationDate,
        sourceUrl: st.sourceUrl,
      })),
      [
        'id',
        'name',
        'topic',
        'value',
        'unit',
        'reportingPeriod',
        'scopeClassification',
        'sourceOrganization',
        'publicationDate',
        'sourceUrl',
      ],
    ),
  );

  writeText(
    path.join(PUB_CSV, 'salary_ranges.csv'),
    toCsv(
      SALARY_RANGES.map((s) => ({
        id: s.id,
        jobFamily: s.jobFamily,
        roleBandTitle: s.roleBandTitle,
        experienceTier: s.experienceTier,
        indicativeAnnualCtcInrLpa: s.indicativeAnnualCtcInrLpa,
        typicalEmployerTypes: s.typicalEmployerTypes,
        disclaimer: s.disclaimer,
      })),
      [
        'id',
        'jobFamily',
        'roleBandTitle',
        'experienceTier',
        'indicativeAnnualCtcInrLpa',
        'typicalEmployerTypes',
        'disclaimer',
      ],
    ),
  );

  writeText(
    path.join(PUB_CSV, 'sources.csv'),
    toCsv(
      SOURCES.map((s) => ({
        id: s.id,
        publisher: s.publisher,
        title: s.title,
        sourceTier: s.sourceTier,
        publicationDate: s.publicationDate,
        accessDate: s.accessDate,
        url: s.url,
        supportedInformation: s.supportedInformation,
      })),
      ['id', 'publisher', 'title', 'sourceTier', 'publicationDate', 'accessDate', 'url', 'supportedInformation'],
    ),
  );

  // 8. Write Data Dictionary & Source Ledger Markdown files
  const statesSet = new Set(locations.map((l) => l.state));
  const dataDictionary = `# BIO-INEXA India Biotechnology Career Directory — Data Dictionary

- **Edition Date**: ${DATA_DATE}
- **Employers & Institutions**: ${employers.length} (${verifiedEmployers} Verified, ${partiallyVerifiedEmployers} Partially Verified)
- **Career Roles**: ${roles.length} across 8 Job Families
- **Locations & Clusters**: ${locations.length} across ${statesSet.size} Indian States & Union Territories
- **Sectors**: ${sectors.length} (strictly distinguishing Core Biotechnology, Adjacent Life Sciences, and Public & Academic Ecosystem)
- **Statistics**: ${STATISTICS.length} | **Qualifications**: ${QUALIFICATIONS.length} | **Skills**: ${SKILLS.length} | **Salary Bands**: ${SALARY_RANGES.length} | **Sources**: ${SOURCES.length}

## Integrity & Separation Rules
${RESEARCH_LIMITATIONS.map((l) => `- ${l}`).join('\n')}

## Normalized Datasets
- \`/research/json/sectors.json\` & \`/research/csv/sectors.csv\`
- \`/research/json/employers.json\` & \`/research/csv/employers.csv\`
- \`/research/json/roles.json\` & \`/research/csv/roles.csv\`
- \`/research/json/locations.json\` & \`/research/csv/locations.csv\`
- \`/research/json/statistics.json\` & \`/research/csv/statistics.csv\`
- \`/research/json/salary_ranges.json\` & \`/research/csv/salary_ranges.csv\`
- \`/research/json/qualifications.json\`
- \`/research/json/skills.json\`
- \`/research/json/sources.json\` & \`/research/csv/sources.csv\`
- \`/research/India_Biotechnology_Industry_Employment_Research_Master_Directory.pdf\`
`;
  writeText(path.join(PUB_ROOT, 'data_dictionary.md'), dataDictionary);

  const sourceLedgerMd = `# BIO-INEXA Research Source Ledger (${SOURCES.length} Sources)

Last verified: ${DATA_DATE}

| ID | Tier | Publisher | Title | Published | URL |
|---|---|---|---|---|---|
${SOURCES.map((s) => `| ${s.id} | ${s.sourceTier} | ${s.publisher} | ${s.title} | ${s.publicationDate} | ${s.url} |`).join('\n')}
`;
  writeText(path.join(PUB_ROOT, 'source_ledger.md'), sourceLedgerMd);

  // 9. Generate Master PDF
  const pdfStats = generateMasterResearchPdf(MASTER_PDF_PATH, {
    dataDate: DATA_DATE,
    limitations: RESEARCH_LIMITATIONS,
    sectors,
    employers,
    roles,
    locations,
    statistics: STATISTICS,
    skills: SKILLS,
    qualifications: QUALIFICATIONS,
    salaryRanges: SALARY_RANGES,
    sources: SOURCES,
  });

  console.log('BIO-INEXA Research Asset Generation Complete:');
  console.log(JSON.stringify({ ...summary.counts, statesCovered: statesSet.size, masterPdfPages: pdfStats.pages, masterPdfBytes: pdfStats.bytes }, null, 2));
}

main();
