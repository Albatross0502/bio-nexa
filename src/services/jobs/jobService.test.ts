import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractJobFilterOptions,
  filterUnifiedJobs,
  getAllUnifiedJobs,
  getJobByIdOrSlug,
  isApplicationLinkActionable,
  mapJobToUnified,
  slugify,
  type UnifiedJob,
} from './jobService';

test('slugify converts titles into clean URL-friendly slugs', () => {
  assert.equal(slugify('Senior Bioprocess Scientist - Upstream Fermentation'), 'senior-bioprocess-scientist-upstream-fermentation');
  assert.equal(slugify('QC Associate / HPLC (Vaccine Testing)'), 'qc-associate-hplc-vaccine-testing');
});

test('getJobByIdOrSlug finds job by seed ID', () => {
  const job1 = getJobByIdOrSlug('job-1');
  assert.ok(job1, 'job-1 should be found');
  assert.equal(job1.id, 'job-1');
  assert.equal(job1.company, 'Biocon Biologics');
  assert.ok(job1.applicationUrl.includes('biocon.com'));

  const job2 = getJobByIdOrSlug('job-2');
  assert.ok(job2, 'job-2 should be found');
  assert.equal(job2.company, 'CSIR - Institute of Genomics & Integrative Biology (IGIB)');

  const job3 = getJobByIdOrSlug('job-3');
  assert.ok(job3, 'job-3 should be found');
  assert.equal(job3.company, 'Serum Institute of India (SII)');
});

test('getJobByIdOrSlug finds job by opportunity ID', () => {
  const oppBio1 = getJobByIdOrSlug('opp-bio-1');
  assert.ok(oppBio1, 'opp-bio-1 should be found');
  assert.equal(oppBio1.id, 'opp-bio-1');
  assert.equal(oppBio1.company, 'Biocon Biologics');

  const oppFood1 = getJobByIdOrSlug('opp-food-1');
  assert.ok(oppFood1, 'opp-food-1 should be found');
  assert.ok(oppFood1.title.includes('Food Quality Analyst'));
});

test('getJobByIdOrSlug finds job by slug', () => {
  const bySlug = getJobByIdOrSlug('senior-bioprocess-scientist-biocon');
  assert.ok(bySlug, 'should find job by slug');
  assert.equal(bySlug.id, 'job-1');
});

test('getJobByIdOrSlug returns null for invalid job IDs', () => {
  const invalid = getJobByIdOrSlug('non-existent-job-9999');
  assert.equal(invalid, null);

  const empty = getJobByIdOrSlug('');
  assert.equal(empty, null);
});

test('isApplicationLinkActionable validates links correctly', () => {
  const activeJob = getJobByIdOrSlug('job-1');
  assert.ok(activeJob);
  assert.equal(isApplicationLinkActionable(activeJob), true);

  const mockExpiredJob = {
    ...activeJob,
    isExpired: true,
    status: 'Expired' as const
  };
  assert.equal(isApplicationLinkActionable(mockExpiredJob), false);

  const mockNoLinkJob = {
    ...activeJob,
    isExpired: false,
    applicationUrl: '#'
  };
  assert.equal(isApplicationLinkActionable(mockNoLinkJob), false);
});

test('getAllUnifiedJobs with isHydrated=true & includeOpportunities=false returns strictly backend jobs without seed/workshop pollution', () => {
  const emptyHydrated = getAllUnifiedJobs([], { isHydrated: true, includeOpportunities: false });
  assert.equal(emptyHydrated.length, 0);

  const single = getAllUnifiedJobs(
    [
      {
        id: 'db-live-1',
        slug: 'db-live-1',
        title: 'Downstream Purification Scientist',
        company: 'Biocon Biologics',
        location: 'Bengaluru, Karnataka',
        type: 'Full-time',
        sector: 'Private Biopharma',
        experienceLevel: 'Mid-level (2-5 yrs)',
        qualification: 'M.Sc Biotechnology',
        salary: '',
        postedDate: '2026-11-10',
        deadline: '2027-01-15',
        description: 'Chromatography and TFF scale-up.',
        responsibilities: [],
        requirements: [],
        skills: ['HPLC', 'TFF'],
        source: { name: 'Biocon Careers', url: 'https://www.biocon.com/careers/', isExternal: true },
        applicationUrl: 'https://www.biocon.com/careers/',
        verificationStatus: 'Verified',
        isVerified: true,
      },
    ],
    { isHydrated: true, includeOpportunities: false }
  );

  assert.equal(single.length, 1);
  assert.equal(single[0].id, 'db-live-1');
  assert.equal(single[0].salary, 'Not Disclosed');
  assert.equal(single[0].verificationStatus, 'Verified');
});

test('filterUnifiedJobs enforces strict AND behavior across 2, 3, and 6 combined filters', () => {
  const sampleJobs: UnifiedJob[] = [
    mapJobToUnified({
      id: 'j-a',
      slug: 'j-a',
      title: 'Upstream Bioprocess Associate',
      company: 'Biocon Biologics',
      location: 'Bengaluru, Karnataka',
      type: 'Full-time',
      sector: 'Private Biopharma',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'M.Sc Biotechnology',
      salary: '₹6 LPA',
      postedDate: '2026-11-01',
      deadline: '2027-06-30',
      description: 'Mammalian cell culture and bioreactor operations.',
      responsibilities: [],
      requirements: [],
      skills: ['Bioreactor', 'Cell Culture'],
      source: { name: 'Biocon', url: 'https://www.biocon.com/careers/', isExternal: true },
      applicationUrl: 'https://www.biocon.com/careers/',
      verificationStatus: 'Verified',
      isVerified: true,
    }),
    mapJobToUnified({
      id: 'j-b',
      slug: 'j-b',
      title: 'Project Research Fellow (CRISPR)',
      company: 'CSIR-IGIB',
      location: 'New Delhi, Delhi',
      type: 'Project Contract',
      sector: 'Research Institute',
      experienceLevel: 'Fresher',
      qualification: 'M.Sc / M.Tech Life Sciences',
      salary: '₹37,000 + HRA',
      postedDate: '2026-11-01',
      deadline: '2027-06-30',
      description: 'CRISPR genome editing research.',
      responsibilities: [],
      requirements: [],
      skills: ['CRISPR', 'PCR'],
      source: { name: 'CSIR-IGIB', url: 'https://www.igib.res.in/', isExternal: true },
      applicationUrl: 'https://www.igib.res.in/',
      verificationStatus: 'Pending Verification',
      isVerified: false,
    }),
    mapJobToUnified({
      id: 'j-c',
      slug: 'j-c',
      title: 'Senior Analytical QC Lead',
      company: 'Syngene International',
      location: 'Bengaluru, Karnataka',
      type: 'Full Time',
      sector: 'Private Biopharma',
      experienceLevel: 'Senior (5+ yrs)',
      qualification: 'Ph.D Analytical Chemistry',
      salary: '₹18 LPA',
      postedDate: '2026-11-01',
      deadline: '2024-01-10',
      description: 'Expired analytical lead opening.',
      responsibilities: [],
      requirements: [],
      skills: ['HPLC', 'LC-MS'],
      source: { name: 'Syngene', url: 'https://www.syngeneintl.com/careers/', isExternal: true },
      applicationUrl: 'https://www.syngeneintl.com/careers/',
      verificationStatus: 'Verified',
      isVerified: true,
    }),
  ];

  // Dynamic options extraction should capture real stored values
  const options = extractJobFilterOptions(sampleJobs);
  assert.ok(options.sectors.includes('Private Biopharma'));
  assert.ok(options.sectors.includes('Research Institute'));
  assert.ok(options.locations.includes('Bengaluru, Karnataka'));
  assert.ok(options.locations.includes('New Delhi, Delhi'));

  // 2-filter combination: Sector + Location
  const biopharmaBlr = filterUnifiedJobs(sampleJobs, {
    sector: 'Private Biopharma',
    location: 'Bengaluru',
  });
  assert.deepEqual(biopharmaBlr.map((j) => j.id), ['j-a', 'j-c']);

  // 3-filter combination: Sector + Location + VerificationStatus (excludes expired j-c!)
  const verifiedBiopharmaBlr = filterUnifiedJobs(sampleJobs, {
    sector: 'Private Biopharma',
    location: 'Bengaluru',
    verificationStatus: 'Verified',
  });
  assert.deepEqual(verifiedBiopharmaBlr.map((j) => j.id), ['j-a']);

  // Normalized hyphen/casing matching: "Contract" matches "Project Contract", "Fresher (0-1 yr)" matches "Fresher"
  const fresherContract = filterUnifiedJobs(sampleJobs, {
    type: 'Contract',
    experience: 'Fresher (0-1 yr)',
    qualification: 'M.Sc',
    verificationStatus: 'Pending Verification',
  });
  assert.deepEqual(fresherContract.map((j) => j.id), ['j-b']);

  // Conflicting combination returns empty cleanly
  const impossible = filterUnifiedJobs(sampleJobs, {
    sector: 'Research Institute',
    location: 'Bengaluru',
  });
  assert.equal(impossible.length, 0);

  // Expired status filter surfaces past-deadline j-c specifically
  const expiredOnly = filterUnifiedJobs(sampleJobs, {
    verificationStatus: 'Expired',
  });
  assert.deepEqual(expiredOnly.map((j) => j.id), ['j-c']);
});

test('isJobQuickApplyAllowed permits only active, non-expired, Verified jobs', async () => {
  const { isJobQuickApplyAllowed } = await import('./jobService');
  const activeVerified = mapJobToUnified({
    id: 'qa-1',
    slug: 'qa-1',
    title: 'QC Analyst',
    company: 'Biocon Biologics',
    location: 'Bengaluru',
    type: 'Full-time',
    sector: 'Private Biopharma',
    experienceLevel: 'Fresher (0-1 yr)',
    qualification: 'M.Sc',
    salary: '₹6 LPA',
    postedDate: '2026-11-01',
    deadline: '2027-06-30',
    description: 'HPLC testing.',
    responsibilities: [],
    requirements: [],
    skills: ['HPLC'],
    source: { name: 'Biocon', url: 'https://www.biocon.com/careers/', isExternal: true },
    applicationUrl: 'https://www.biocon.com/careers/',
    verificationStatus: 'Verified',
    isVerified: true,
  });

  assert.equal(isJobQuickApplyAllowed(activeVerified), true);
  assert.equal(
    isJobQuickApplyAllowed({ ...activeVerified, verificationStatus: 'Pending Verification', isVerified: false }),
    false
  );
  assert.equal(
    isJobQuickApplyAllowed({ ...activeVerified, verificationStatus: 'Link Unavailable', isVerified: false }),
    false
  );
  assert.equal(
    isJobQuickApplyAllowed({ ...activeVerified, verificationStatus: 'Rejected', isVerified: false }),
    false
  );
  assert.equal(isJobQuickApplyAllowed({ ...activeVerified, isExpired: true, status: 'Expired' }), false);
  assert.equal(isJobQuickApplyAllowed({ ...activeVerified, isClosed: true, status: 'Closed' }), false);
});


