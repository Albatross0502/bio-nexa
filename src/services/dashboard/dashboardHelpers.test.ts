import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeSavedItemType,
  normalizeExternalRedirectStatus,
  isSafeHttpUrl,
  validateSavedItemInput,
  validateExternalRedirectInput,
  validateExternalRedirectUpdate,
  partitionSavedItems,
  buildStudentApplicationSummary,
  computeCompanyOpportunityCounts,
  filterCompanyJobsByBucket,
  buildCompanySubmissionHistory,
  type StudentSavedItemRecord,
  type StudentExternalRedirectRecord,
  type CompanyJobLike,
} from './dashboardHelpers';
import { BionexaDatabase } from '../../db/bionexaDatabase';

test('Phase 16 pure validators: saved items, external redirect URLs, and self-reported status updates', () => {
  assert.equal(normalizeSavedItemType('internships'), 'internship');
  assert.equal(normalizeSavedItemType('workshops'), 'workshop');
  assert.equal(normalizeSavedItemType('courses'), 'course');
  assert.equal(normalizeSavedItemType('unknown'), 'job');

  assert.equal(
    normalizeExternalRedirectStatus('Applied Externally (Self-Reported)'),
    'Applied Externally (Self-Reported)'
  );
  assert.equal(normalizeExternalRedirectStatus('Invalid Status'), 'Redirect Opened');

  assert.equal(isSafeHttpUrl('https://www.biocon.com/careers'), true);
  assert.equal(isSafeHttpUrl('http://igib.res.in/jobs'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('ftp://files.example.org/job'), false);
  assert.equal(isSafeHttpUrl(''), false);

  const badSaved = validateSavedItemInput({ itemId: '', title: 'Role' });
  assert.equal(badSaved.valid, false);

  const badSavedType = validateSavedItemInput({
    itemId: 'job-1',
    itemType: 'podcast',
    title: 'Biotech Role',
  });
  assert.equal(badSavedType.valid, false);

  const okSaved = validateSavedItemInput({
    itemId: 'intern-1',
    itemType: 'internship',
    title: 'Summer Genomics Fellowship',
    organization: 'CSIR-IGIB',
    location: 'New Delhi',
    url: 'https://www.igib.res.in/fellowship',
    metadata: { stipend: '₹15,000/mo', empty: '' },
  });
  assert.equal(okSaved.valid, true);
  assert.equal(okSaved.value?.itemType, 'internship');
  assert.deepEqual(okSaved.value?.metadata, { stipend: '₹15,000/mo' });

  const badRedirectUrl = validateExternalRedirectInput({
    opportunityId: 'job-1',
    title: 'Research Associate',
    externalUrl: 'javascript:void(0)',
  });
  assert.equal(badRedirectUrl.valid, false);

  const okRedirect = validateExternalRedirectInput({
    opportunityId: 'job-1',
    opportunityType: 'job',
    title: 'Upstream Bioprocess Associate',
    organization: 'Biocon Biologics',
    externalUrl: 'https://www.biocon.com/careers/upstream-bioprocess',
  });
  assert.equal(okRedirect.valid, true);
  assert.equal(okRedirect.value?.selfStatus, 'Redirect Opened');

  const badUpdate = validateExternalRedirectUpdate({ selfStatus: 'Hired via BIO-INEXA' });
  assert.equal(badUpdate.valid, false);

  const emptyUpdate = validateExternalRedirectUpdate({});
  assert.equal(emptyUpdate.valid, false);

  const okUpdate = validateExternalRedirectUpdate({
    selfStatus: 'Applied Externally (Self-Reported)',
    notes: 'Submitted CV on Biocon portal.',
  });
  assert.equal(okUpdate.valid, true);
  assert.equal(okUpdate.value?.selfStatus, 'Applied Externally (Self-Reported)');
});

test('Phase 16 strict honesty: external website redirects NEVER increment bionexaPortalCount', () => {
  const portalApps = [{ id: 'app-1' }];
  const redirects: StudentExternalRedirectRecord[] = [
    {
      id: 'ext-1',
      studentId: 'stu-1',
      opportunityId: 'job-10',
      opportunityType: 'job',
      title: 'QC Microbiologist',
      organization: 'Serum Institute',
      externalUrl: 'https://www.seruminstitute.com/careers',
      selfStatus: 'Applied Externally (Self-Reported)',
      notes: 'Applied on employer careers site.',
      openedAt: '2026-11-10T10:00:00Z',
      updatedAt: '2026-11-10T10:05:00Z',
    },
    {
      id: 'ext-2',
      studentId: 'stu-1',
      opportunityId: 'intern-2',
      opportunityType: 'internship',
      title: 'Wet Lab Intern',
      organization: 'NCBS',
      externalUrl: 'https://www.ncbs.res.in/internships',
      selfStatus: 'Redirect Opened',
      notes: '',
      openedAt: '2026-11-11T10:00:00Z',
      updatedAt: '2026-11-11T10:00:00Z',
    },
  ];

  const summary = buildStudentApplicationSummary(portalApps, redirects);
  assert.equal(summary.bionexaPortalCount, 1);
  assert.equal(summary.externalRedirectCount, 2);
  assert.equal(summary.externalSelfReportedAppliedCount, 1);
  assert.match(summary.note, /never counted as BIO-INEXA portal transactions/i);

  const zeroPortalSummary = buildStudentApplicationSummary([], redirects);
  assert.equal(zeroPortalSummary.bionexaPortalCount, 0);
  assert.equal(zeroPortalSummary.externalRedirectCount, 2);
});

test('Phase 16 saved items partitioning cleanly separates Opportunities, Internships, Courses, and Workshops', () => {
  const items: StudentSavedItemRecord[] = [
    {
      id: 's1',
      studentId: 'stu-1',
      itemType: 'job',
      itemId: 'job-1',
      title: 'Bioinformatics Scientist',
      organization: 'MedGenome',
      location: 'Bengaluru',
      url: '/jobs/job-1',
      metadata: {},
      createdAt: '2026-11-10T10:00:00Z',
    },
    {
      id: 's2',
      studentId: 'stu-1',
      itemType: 'internship',
      itemId: 'intern-1',
      title: 'Summer Genomics Intern',
      organization: 'CSIR-IGIB',
      location: 'New Delhi',
      url: 'https://www.igib.res.in/',
      metadata: {},
      createdAt: '2026-11-10T11:00:00Z',
    },
    {
      id: 's3',
      studentId: 'stu-1',
      itemType: 'course',
      itemId: 'course-1',
      title: 'NPTEL Structural Biology',
      organization: 'NPTEL',
      location: 'Online',
      url: 'https://nptel.ac.in/',
      metadata: {},
      createdAt: '2026-11-10T12:00:00Z',
    },
    {
      id: 's4',
      studentId: 'stu-1',
      itemType: 'workshop',
      itemId: 'work-1',
      title: 'CRISPR Lab Workshop',
      organization: 'IISc',
      location: 'Bengaluru',
      url: 'https://iisc.ac.in/',
      metadata: {},
      createdAt: '2026-11-10T13:00:00Z',
    },
  ];

  const partitioned = partitionSavedItems(items);
  assert.equal(partitioned.savedOpportunities.length, 1);
  assert.equal(partitioned.savedInternships.length, 1);
  assert.equal(partitioned.savedCourses.length, 1);
  assert.equal(partitioned.savedWorkshops.length, 1);
  assert.equal(partitioned.savedOpportunities[0].itemId, 'job-1');
  assert.equal(partitioned.savedInternships[0].itemId, 'intern-1');
});

test('Phase 16 company opportunity counts, bucket filtering, and chronological submission history', () => {
  const jobs: CompanyJobLike[] = [
    {
      id: 'j1',
      title: 'Published Role',
      location: 'Bengaluru',
      status: 'Published',
      applicationDestinationType: 'bionexa_portal',
      createdAt: '2026-11-01T10:00:00Z',
      updatedAt: '2026-11-02T10:00:00Z',
    },
    {
      id: 'j2',
      title: 'Pending Role',
      location: 'Hyderabad',
      status: 'Pending Review',
      applicationDestinationType: 'external_url',
      createdAt: '2026-11-05T10:00:00Z',
      updatedAt: '2026-11-05T10:00:00Z',
    },
    {
      id: 'j3',
      title: 'Rejected Role',
      location: 'Pune',
      status: 'Rejected',
      verificationNotes: 'Incomplete career URL',
      createdAt: '2026-11-03T10:00:00Z',
      updatedAt: '2026-11-04T10:00:00Z',
    },
    {
      id: 'j4',
      title: 'Expired Role',
      location: 'Chennai',
      status: 'Expired',
      isExpired: true,
      createdAt: '2026-10-01T10:00:00Z',
      updatedAt: '2026-10-30T10:00:00Z',
    },
    {
      id: 'j5',
      title: 'Closed Role',
      location: 'Mumbai',
      status: 'Closed',
      createdAt: '2026-10-15T10:00:00Z',
      updatedAt: '2026-10-20T10:00:00Z',
    },
  ];

  const counts = computeCompanyOpportunityCounts(jobs);
  assert.deepEqual(counts, {
    totalSubmitted: 5,
    published: 1,
    pendingReview: 1,
    rejected: 1,
    expired: 1,
    closed: 1,
  });

  assert.equal(filterCompanyJobsByBucket(jobs, 'all').length, 5);
  assert.equal(filterCompanyJobsByBucket(jobs, 'published').length, 1);
  assert.equal(filterCompanyJobsByBucket(jobs, 'pending_review').length, 1);
  assert.equal(filterCompanyJobsByBucket(jobs, 'rejected').length, 1);
  assert.equal(filterCompanyJobsByBucket(jobs, 'expired').length, 1);
  assert.equal(filterCompanyJobsByBucket(jobs, 'closed').length, 1);

  const history = buildCompanySubmissionHistory(jobs, [
    {
      id: 'aud-1',
      action: 'COMPANY_VERIFIED',
      targetType: 'verification',
      targetId: 'comp-1',
      actorType: 'admin',
      actorEmail: 'admin@bio-inexa.org',
      status: 'success',
      details: 'Employer domain verified by admin.',
      createdAt: '2026-11-06T12:00:00Z',
    },
    {
      id: 'aud-ignored',
      action: 'COMPANY_LOGIN',
      targetType: 'session',
      targetId: 'sess-1',
      actorType: 'company',
      actorEmail: 'hr@lab.in',
      status: 'success',
      details: 'Routine sign in.',
      createdAt: '2026-11-07T12:00:00Z',
    },
  ]);

  // 5 jobs + 1 relevant audit log (routine login excluded)
  assert.equal(history.length, 6);
  // Newest first
  assert.equal(history[0].id, 'aud-aud-1');
  assert.equal(history[1].targetId, 'j2');
});

test('Phase 16 SQLite persistence: saved items, external redirects, scoped portal apps, and notifications', () => {
  const db = new BionexaDatabase(':memory:');

  // Create a real student & real company in memory DB
  const expiresAt = new Date(Date.now() + 86_400_000).toISOString();
  const student = db.createStudentAccount({
    fullName: 'Dr. Kavya Nair',
    email: 'kavya.nair@iisc.ac.in',
    passwordHash: 'scrypt$salt$hash',
    degreeTitle: 'M.Sc Biotechnology',
    institution: 'IISc Bengaluru',
    verificationTokenHash: 'test-student-token-hash',
    verificationExpiresAt: expiresAt,
  });

  const company = db.createCompanyAccount({
    contactName: 'Rohan Mehta',
    email: 'talent@helixbiologics.in',
    passwordHash: 'scrypt$salt$hash',
    organizationName: 'Helix Biologics Pvt Ltd',
    organizationType: 'Biotech / Pharma Industry',
    officialWebsite: 'https://helixbiologics.in',
    headquartersLocation: 'Bengaluru, Karnataka',
    verificationTokenHash: 'test-company-token-hash',
    verificationTokenExpiresAt: expiresAt,
  });

  // 1. Saved items upsert, dedupe, partition, and delete
  const savedJob = db.upsertStudentSavedItem({
    studentId: student.id,
    itemType: 'job',
    itemId: 'job-1',
    title: 'Research Associate - Bioprocess',
    organization: 'Helix Biologics Pvt Ltd',
    location: 'Bengaluru',
    url: '/jobs/job-1',
  });
  assert.equal(savedJob.itemType, 'job');

  // Re-saving same itemId + itemType updates in place without duplicating
  db.upsertStudentSavedItem({
    studentId: student.id,
    itemType: 'job',
    itemId: 'job-1',
    title: 'Research Associate - Upstream Bioprocess',
    organization: 'Helix Biologics Pvt Ltd',
  });
  db.upsertStudentSavedItem({
    studentId: student.id,
    itemType: 'internship',
    itemId: 'intern-1',
    title: 'Genomics Summer Fellowship',
    organization: 'CSIR-IGIB',
  });

  const savedAll = db.getStudentSavedItems(student.id);
  assert.equal(savedAll.length, 2);
  const parts = partitionSavedItems(savedAll);
  assert.equal(parts.savedOpportunities.length, 1);
  assert.equal(parts.savedOpportunities[0].title, 'Research Associate - Upstream Bioprocess');
  assert.equal(parts.savedInternships.length, 1);

  assert.equal(db.deleteStudentSavedItem(student.id, 'intern-1', 'internship'), true);
  assert.equal(db.deleteStudentSavedItem(student.id, 'intern-1', 'internship'), false);
  assert.equal(db.getStudentSavedItems(student.id).length, 1);

  // 2. External employer redirects separate from BIO-INEXA portal applications
  const redir = db.recordStudentExternalRedirect({
    studentId: student.id,
    opportunityId: 'job-ext-99',
    opportunityType: 'job',
    title: 'External QC Role',
    organization: 'Biocon',
    externalUrl: 'https://www.biocon.com/careers/qc-99',
  });
  assert.equal(redir.selfStatus, 'Redirect Opened');

  const updatedRedir = db.updateStudentExternalRedirect(student.id, redir.id, {
    selfStatus: 'Applied Externally (Self-Reported)',
    notes: 'Completed form on employer site.',
  });
  assert.equal(updatedRedir?.selfStatus, 'Applied Externally (Self-Reported)');
  assert.equal(updatedRedir?.notes, 'Completed form on employer site.');

  // Portal applications remain 0 until an actual BIO-INEXA portal application is created
  assert.equal(db.getStudentPortalApplications(student.email).length, 0);

  // 3. Company job + real BIO-INEXA portal application scoped strictly to that company
  const compJob = db.createJob({
    title: 'Molecular Diagnostics Scientist',
    employer: company.organizationName,
    description: 'Develop RT-PCR diagnostic assays for infectious diseases.',
    location: 'Bengaluru, Karnataka',
    qualification: 'M.Sc / PhD',
    skills: ['qPCR', 'NGS'],
    employmentType: 'Full-Time',
    salary: '₹12 LPA',
    applicationUrl: 'https://helixbiologics.in/careers/mol-dx',
    source: 'Verified Employer Portal',
    originalJobUrl: 'https://helixbiologics.in/careers/mol-dx',
    publicationDate: '2026-11-15',
    expiryDate: '2027-06-30',
    lastVerificationDate: '',
    verificationStatus: 'Pending Verification',
    verificationNotes: '',
    isVerified: false,
    isActive: true,
    isApproved: false,
    featured: false,
    responsibilities: [],
    requirements: [],
    sector: 'Diagnostics',
    companyAccountId: company.id,
    applicationDestinationType: 'bionexa_portal',
  });

  const portalApp = db.createJobApplication({
    jobId: compJob.id,
    jobTitle: compJob.title,
    company: company.organizationName,
    applicantName: student.fullName,
    applicantEmail: student.email,
    phone: '',
    qualification: 'M.Sc Biotechnology',
    experienceYears: '1-3 Years',
    coverNote: 'Applying directly via BIO-INEXA portal.',
  });

  const studentApps = db.getStudentPortalApplications(student.email);
  assert.equal(studentApps.length, 1);
  assert.equal(studentApps[0].id, portalApp.id);

  const compApps = db.getCompanyPortalApplications(company.id, company.organizationName);
  assert.equal(compApps.length, 1);
  assert.equal(compApps[0].applicantEmail, student.email);

  const summary = buildStudentApplicationSummary(
    studentApps,
    db.getStudentExternalRedirects(student.id)
  );
  assert.equal(summary.bionexaPortalCount, 1);
  assert.equal(summary.externalRedirectCount, 1);
  assert.equal(summary.externalSelfReportedAppliedCount, 1);

  assert.equal(db.deleteStudentExternalRedirect(student.id, redir.id), true);
  assert.equal(db.getStudentExternalRedirects(student.id).length, 0);

  // 4. Event-driven user notifications (read + mark-all-read + role isolation)
  const n1 = db.createUserNotification({
    userRole: 'student',
    userId: student.id,
    category: 'application',
    title: 'Application Submitted',
    message: 'Your BIO-INEXA portal application was sent to Helix Biologics Pvt Ltd.',
    link: '/dashboard-student',
  });
  const n2 = db.createUserNotification({
    userRole: 'student',
    userId: student.id,
    category: 'account',
    title: 'Welcome to BIO-INEXA',
    message: 'Verify your academic email address.',
  });
  db.createUserNotification({
    userRole: 'company',
    userId: company.id,
    category: 'opportunity',
    title: 'Opening Submitted',
    message: 'Your job opening is pending verification.',
  });

  const studentNotifs = db.getUserNotifications('student', student.id);
  assert.equal(studentNotifs.length, 2);
  assert.equal(studentNotifs.every((n) => !n.isRead), true);

  // Company cannot mark student's notification read
  assert.equal(db.markUserNotificationRead('company', company.id, n1.id), false);
  // Student marks one read
  assert.equal(db.markUserNotificationRead('student', student.id, n1.id), true);
  assert.equal(
    db.getUserNotifications('student', student.id).filter((n) => !n.isRead).length,
    1
  );
  // Student marks all read
  const updatedCount = db.markAllUserNotificationsRead('student', student.id);
  assert.equal(updatedCount, 1);
  assert.equal(
    db.getUserNotifications('student', student.id).filter((n) => !n.isRead).length,
    0
  );
  // Company's notification remains unread
  assert.equal(
    db.getUserNotifications('company', company.id).filter((n) => !n.isRead).length,
    1
  );
});
