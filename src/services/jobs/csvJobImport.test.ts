import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CSV_IMPORT_REFERENCE_DATE,
  parseCsvRecords,
  isIsoDateOpen,
  isSafeHttpUrl,
  buildImportedJobRecord,
} from './csvJobImport';
import { CSV_IMPORTED_JOBS_2026 } from '../../data/csvImportedJobs2026';

test('parseCsvRecords handles quoted commas and BOM accurately', () => {
  const sample =
    '\uFEFFtitle,employer,location,skills\n"Project Associate-II (Wet Lab, Advt. 06/2026)",BRIC-ILS,"Bhubaneswar, Odisha, India","PCR, ELISA"\n';
  const rows = parseCsvRecords(sample);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].title, 'Project Associate-II (Wet Lab, Advt. 06/2026)');
  assert.equal(rows[0].location, 'Bhubaneswar, Odisha, India');
  assert.equal(rows[0].skills, 'PCR, ELISA');
});

test('isIsoDateOpen honestly separates open vs closed deadlines against reference date', () => {
  assert.equal(isIsoDateOpen('2026-12-31', '2026-12-19'), true);
  assert.equal(isIsoDateOpen('2026-12-19', '2026-12-19'), true);
  assert.equal(isIsoDateOpen('2026-12-18', '2026-12-19'), false);
  assert.equal(isIsoDateOpen('', '2026-12-19'), false);
});

test('isSafeHttpUrl permits only valid http/https links', () => {
  assert.equal(isSafeHttpUrl('https://www.rgcb.res.in/adv-2026-32'), true);
  assert.equal(isSafeHttpUrl('http://example.com'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('#'), false);
  assert.equal(isSafeHttpUrl(''), false);
});

test('CSV_IMPORTED_JOBS_2026 contains all 50 exact records with honest statuses and safe URLs', () => {
  const rawCsv = fs.readFileSync(
    'public/assets/aistudio/BIO_INEXA_50_Biotech_Job_Records_2026-12-19_551eb642.csv',
    'utf8'
  );
  const rawRows = parseCsvRecords(rawCsv);
  assert.equal(rawRows.length, 50);
  assert.equal(CSV_IMPORTED_JOBS_2026.length, 50);

  const openJobs = CSV_IMPORTED_JOBS_2026.filter((j) => !j.isExpired && j.isActive === true);
  const archivedJobs = CSV_IMPORTED_JOBS_2026.filter((j) => j.isExpired && j.isActive === false);
  assert.equal(openJobs.length, 6);
  assert.equal(archivedJobs.length, 44);

  const ids = new Set(CSV_IMPORTED_JOBS_2026.map((j) => j.id));
  assert.equal(ids.size, 50);

  for (const job of CSV_IMPORTED_JOBS_2026) {
    assert.ok(isSafeHttpUrl(job.applicationUrl), `Unsafe or missing URL for ${job.id}`);
    assert.equal(job.isApproved, true, `Record ${job.id} must be approved to appear on board/archive`);
    assert.equal(job.lastVerificationDate, CSV_IMPORT_REFERENCE_DATE);
    if (job.deadline && job.deadline >= CSV_IMPORT_REFERENCE_DATE) {
      assert.equal(job.verificationStatus, 'Verified');
      assert.equal(job.isActive, true);
    } else {
      assert.equal(job.verificationStatus, 'Expired');
      assert.equal(job.isActive, false);
    }
  }
});

test('buildImportedJobRecord derives deterministic id and slug', () => {
  const rec = buildImportedJobRecord(
    {
      title: 'JRF / Project Associate – Sorghum Molecular Biology',
      employer: 'JNU',
      location: 'New Delhi, India',
      employment_type: 'Project-based',
      sector: 'Academic Research',
      qualification: 'M.Sc.',
      experience_level: 'Fresher (0-1 yr)',
      salary: '₹31,000/month + HRA',
      publication_date: '2026-12-01',
      expiry_date: '2026-12-27',
      application_url: 'https://www.jnu.ac.in/career',
      source: 'Official JNU notice',
      skills: 'Plant molecular biology, tissue culture',
      description: 'Official notice.',
    },
    49,
    '2026-12-19'
  );
  assert.equal(rec.id, 'job-csv-50');
  assert.equal(rec.verificationStatus, 'Verified');
  assert.deepEqual(rec.skills, ['Plant molecular biology', 'tissue culture']);
});
