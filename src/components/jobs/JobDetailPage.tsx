import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  getJobByIdOrSlug, 
  getAllUnifiedJobs, 
  isApplicationLinkActionable, 
  isJobQuickApplyAllowed,
  parseApplicationDestination,
  getOfficialEmployerPortal,
  mapJobToUnified,
  normalizeJobVerificationStatus,
  UnifiedJob 
} from '../../services/jobs/jobService';
import { Job } from '../../types';
import { bionexaApi } from '../../services/api/bionexaApiClient';
import { NotFoundPage } from '../pages/NotFoundPage';
import { Badge, Button, LoadingState, NoticeBanner } from '../ui';
import {
  describeDeadlineStatus,
  describeVerificationTrust,
  formatUserFriendlyError,
  getOpportunityNextSteps,
  hasMeaningfulValue,
} from '../../services/opportunities/opportunityJourneyHelpers';
import {
  applyDocumentSeo,
  buildJobDetailSeoMetadata,
  buildJobPostingJsonLd,
  upsertJsonLdScript
} from '../../services/seo/seoManager';
import {
  Building2,
  MapPin,
  Briefcase,
  Calendar,
  Clock,
  Sparkles,
  ExternalLink,
  Bookmark,
  Share2,
  Flag,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  GraduationCap,
  Send,
  X,
  ShieldCheck,
  ChevronRight,
  Info,
  Compass,
  ShieldAlert,
  Link2,
  XCircle,
  ArrowUpRight,
  Lock,
  FileText,
  Globe
} from 'lucide-react';

interface JobDetailPageProps {
  jobId: string;
}

export const JobDetailPage: React.FC<JobDetailPageProps> = ({ jobId }) => {
  const { jobs, isItemSaved, toggleSaveItem, recordExternalApplicationRedirect, applyToJob, addReport, addToast, currentUser, isStudentAuthenticated, navigate } = useApp();

  // Resolve job from state and seed sources
  const inMemoryJob = useMemo<UnifiedJob | null>(() => {
    return getJobByIdOrSlug(jobId, jobs);
  }, [jobId, jobs]);

  const [fetchedJob, setFetchedJob] = useState<UnifiedJob | null>(null);
  const [isLoadingJob, setIsLoadingJob] = useState<boolean>(() => !inMemoryJob);
  const job = inMemoryJob || fetchedJob;

  // Destination intelligence
  const destinationInfo = useMemo(() => {
    return job ? parseApplicationDestination(job) : null;
  }, [job]);

  const officialPortal = useMemo(() => {
    return job ? getOfficialEmployerPortal(job) : null;
  }, [job]);

  // Synchronize job-specific SEO metadata & emit Schema.org JobPosting JSON-LD ONLY for verified, active, genuine vacancies
  useEffect(() => {
    if (!job) {
      upsertJsonLdScript('job-posting', null);
      return;
    }

    const seoMeta = buildJobDetailSeoMetadata({
      id: job.id,
      title: job.title,
      employer: job.employer || job.company,
      location: job.location,
      description: job.description,
      verificationStatus: job.verificationStatus,
      isExpired: job.isExpired
    });
    applyDocumentSeo(seoMeta);

    const jobPostingLd = buildJobPostingJsonLd(
      {
        id: job.id,
        title: job.title,
        employer: job.employer || job.company,
        location: job.location,
        type: job.type,
        description: job.description,
        responsibilities: job.responsibilities,
        requirements: job.requirements,
        qualification: job.qualification,
        postedDate: job.postedDate,
        publicationDate: job.publicationDate,
        deadline: job.deadline,
        expiryDate: job.expiryDate,
        verificationStatus: job.verificationStatus,
        isVerified: job.isVerified,
        isExpired: job.isExpired,
        applicationUrl: job.applicationUrl,
        originalJobUrl: job.originalJobUrl,
        source: { name: job.sourceName, url: job.sourceUrl }
      },
      seoMeta.canonicalUrl
    );
    upsertJsonLdScript('job-posting', jobPostingLd);

    return () => {
      upsertJsonLdScript('job-posting', null);
    };
  }, [job]);

  // Persistent verification audit history from backend
  const [verificationHistory, setVerificationHistory] = useState<
    Array<{ id: string; verifiedBy: string; verifiedAt: string; sourceStatus: string; notes: string }>
  >([]);

  useEffect(() => {
    const targetId = inMemoryJob?.id || jobId;
    if (!targetId) return;
    let active = true;
    if (!inMemoryJob) {
      setIsLoadingJob(true);
    }
    bionexaApi
      .getJobById(targetId)
      .then((res) => {
        if (!active) return;
        if (res?.verifications) {
          setVerificationHistory(res.verifications);
        }
        if (!inMemoryJob && res?.job) {
          const j = res.job;
          const verStatus = normalizeJobVerificationStatus(j.verificationStatus);
          setFetchedJob(
            mapJobToUnified({
              id: j.id,
              slug: j.id,
              title: j.title,
              company: j.employer,
              employer: j.employer,
              location: j.location,
              type: (j.employmentType || 'Full-time') as Job['type'],
              sector: (j.sector || 'Biotechnology') as Job['sector'],
              experienceLevel: (j.experienceLevel || '').trim() || 'Not Specified',
              qualification: (j.qualification || '') as Job['qualification'],
              salary: j.salary || 'Not Disclosed',
              postedDate: j.publicationDate || '',
              deadline: j.expiryDate || 'Not Specified',
              publicationDate: j.publicationDate || '',
              expiryDate: j.expiryDate || 'Not Specified',
              lastVerificationDate: j.lastVerificationDate || '',
              recheckDate: j.recheckDate || '',
              verificationStatus: verStatus,
              verificationNotes: j.verificationNotes,
              isVerified: verStatus === 'Verified',
              isApproved: j.isApproved !== undefined ? Boolean(j.isApproved) : undefined,
              isActive: j.isActive !== undefined ? Boolean(j.isActive) : undefined,
              isExpired: j.isExpired !== undefined ? Boolean(j.isExpired) : undefined,
              description: j.description || '',
              responsibilities: j.responsibilities || [],
              requirements: j.requirements || [],
              skills: j.skills || [],
              source: {
                name: j.source || 'BIO-INEXA Portal',
                url: j.originalJobUrl || j.applicationUrl || '',
                isExternal: true,
              },
              originalJobUrl: j.originalJobUrl || j.applicationUrl || '',
              applicationUrl: j.applicationUrl || '',
              featured: Boolean(j.featured),
            })
          );
        } else if (!inMemoryJob) {
          setFetchedJob(null);
        }
      })
      .catch(() => {
        if (active && !inMemoryJob) {
          setFetchedJob(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingJob(false);
        }
      });
    return () => {
      active = false;
    };
  }, [inMemoryJob?.id, jobId]);

  // Modals state (no fabricated demo phone or CV filename)
  const [isQuickApplying, setIsQuickApplying] = useState(false);
  const [applicantName, setApplicantName] = useState(currentUser.name || '');
  const [applicantEmail, setApplicantEmail] = useState(currentUser.email || '');
  const [phone, setPhone] = useState('');
  const [qualification, setQualification] = useState<'B.Sc / B.Tech' | 'M.Sc / M.Tech' | 'Ph.D / Postdoc'>('M.Sc / M.Tech');
  const [experienceYears, setExperienceYears] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [cvFileName, setCvFileName] = useState('');

  // External Destination Safety Guard Modal
  const [isRedirectModalOpen, setIsRedirectModalOpen] = useState(false);

  // Report Modal state
  const [isReporting, setIsReporting] = useState(false);
  const [reportReason, setReportReason] = useState<
    'Demanded Application Fee / Fraudulent Recruiter' |
    'Suspicious / Unofficial Application URL' |
    'Broken / 404 Destination Link' |
    'Expired Vacancy / Deadline Passed' |
    'Incorrect Employer / Misleading Description' |
    'Other Suspicious Activity'
  >('Demanded Application Fee / Fraudulent Recruiter');
  const [reportDetails, setReportDetails] = useState('');
  const [reporterEmail, setReporterEmail] = useState(currentUser.email || '');

  // Related jobs (authoritative DB jobs only)
  const relatedJobs = useMemo(() => {
    if (!job) return [];
    return getAllUnifiedJobs(jobs, {
      includeOpportunityStore: false,
      allowSeedFallback: false,
    })
      .filter((j) => j.id !== job.id && !j.isExpired)
      .slice(0, 3);
  }, [job, jobs]);

  if (!job && isLoadingJob) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <LoadingState label="Loading opportunity details and verification status..." />
      </div>
    );
  }

  // If job was not found in any source -> render dedicated 404
  if (!job) {
    return (
      <NotFoundPage
        title="Job Opening Not Found"
        message={`We could not find a live listing matching "${jobId}". It may have expired, been filled, or been removed by the hiring organization.`}
        requestedResource={jobId}
      />
    );
  }

  const isSaved = isItemSaved(job.id);
  const isApplyActionable = isApplicationLinkActionable(job);
  const hasSalary = hasMeaningfulValue(job.salary);
  const hasExperience = hasMeaningfulValue(job.experienceLevel);
  const hasQualification = hasMeaningfulValue(job.qualification);
  const deadlineMeta = describeDeadlineStatus({
    deadline: job.deadline,
    isExpired: job.isExpired || job.verificationStatus === 'Expired',
    daysLeft: job.daysLeft,
  });
  const trustMeta = describeVerificationTrust({
    status: job.verificationStatus,
    isExpired: job.isExpired || job.verificationStatus === 'Expired',
    providerName: job.sourceName || job.employer,
  });
  const nextSteps = getOpportunityNextSteps({
    type: 'job',
    isActionable: isApplyActionable,
    isExpired: job.isExpired || job.verificationStatus === 'Expired',
    destinationDomain: destinationInfo?.domain || null,
    isAuthenticated: isStudentAuthenticated,
  });

  const handleShare = () => {
    const url = `${window.location.origin}/jobs/${job.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        addToast('Direct job link copied to clipboard!', 'info');
      });
    } else {
      addToast('Job link ready: ' + url, 'info');
    }
  };

  const handleProceedToExternal = () => {
    if (!job.applicationUrl) return;
    recordExternalApplicationRedirect({
      opportunityId: job.id,
      opportunityType: 'job',
      title: job.title,
      organization: job.company,
      externalUrl: job.applicationUrl,
    });
    setIsRedirectModalOpen(false);
    addToast(`Opening ${destinationInfo?.domain || 'external portal'} in a new tab...`, 'info');
  };

  const handleQuickApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await applyToJob({
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        applicantName,
        applicantEmail,
        phone,
        qualification,
        experienceYears,
        coverNote: coverNote || 'I am keenly interested in contributing to this bioprocess / scientific opening.',
      });
      setIsQuickApplying(false);
      setCoverNote('');
    } catch {
      // Keep modal open; error toast handled by AppContext
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await bionexaApi.reportJob(job.id, {
        reason: reportReason,
        details: reportDetails,
        reportedBy: reporterEmail
      });

      const appReason = 
        reportReason.includes('Expired') ? 'Expired' :
        reportReason.includes('Broken') ? 'Broken Link' :
        reportReason.includes('Fee') ? 'Spam' : 'Incorrect Information';

      addReport('Job', `${job.title} (${job.company}) - ${reportReason}`, appReason);
      setIsReporting(false);
      setReportDetails('');
      addToast(result.message || 'Report logged. BIO-INEXA Trust & Safety team will audit this vacancy within 24 hours.', 'success');
    } catch (err: any) {
      addToast(
        formatUserFriendlyError(
          err,
          'We could not submit your report right now. Please review your details and try again.'
        ),
        'error'
      );
    }
  };

  // Status Badge Rendering Helper (using Phase 1 Badge primitive)
  const renderVerificationBadge = () => {
    switch (job.verificationStatus) {
      case 'Verified':
        return (
          <Badge variant="verified" icon={<CheckCircle2 className="w-3.5 h-3.5" />}>
            Verified Listing
          </Badge>
        );
      case 'Pending Verification':
        return (
          <Badge variant="pending" icon={<Clock className="w-3.5 h-3.5" />}>
            Pending Verification
          </Badge>
        );
      case 'Link Unavailable':
        return (
          <Badge variant="pending" icon={<AlertTriangle className="w-3.5 h-3.5" />}>
            Link Unavailable
          </Badge>
        );
      case 'Expired':
        return (
          <Badge variant="expired" icon={<AlertTriangle className="w-3.5 h-3.5" />}>
            Expired Vacancy
          </Badge>
        );
      case 'Rejected':
        return (
          <Badge variant="expired" icon={<XCircle className="w-3.5 h-3.5" />}>
            Listing Inactive
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAFD] dark:bg-[#07111F] py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Breadcrumb & Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3EAF1] dark:border-[#1E334D] text-xs">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[#5A6B82] dark:text-slate-400">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="hover:text-[#071D38] dark:hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => navigate('/jobs')}
              className="hover:text-[#071D38] dark:hover:text-white transition-colors cursor-pointer"
            >
              Jobs
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />
            <span className="font-semibold text-[#071D38] dark:text-slate-200 truncate max-w-[200px] sm:max-w-md">
              {job.title}
            </span>
          </nav>

          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to All Jobs</span>
          </button>
        </div>

        {/* Hero Header Card */}
        <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            {/* Title & Company info */}
            <div className="space-y-4 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="info">{job.type}</Badge>
                <Badge variant="neutral">{job.sector}</Badge>
                {renderVerificationBadge()}
                {deadlineMeta.isClosedOrExpired ? (
                  <Badge variant="expired" icon={<AlertTriangle className="w-3.5 h-3.5" />}>
                    Applications Closed
                  </Badge>
                ) : job.isClosingSoon ? (
                  <Badge variant="pending" icon={<Clock className="w-3.5 h-3.5" />}>
                    Closing Soon
                  </Badge>
                ) : null}
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#071D38] dark:text-white tracking-tight leading-tight">
                  {job.title}
                </h1>

                <div className="flex flex-wrap items-center gap-y-2 gap-x-4 mt-3 text-[#47586E] dark:text-slate-300 text-sm">
                  <div className="flex items-center gap-1.5 font-bold text-[#071D38] dark:text-white text-base">
                    <Building2 className="w-4 h-4 text-[#0F7A6E] shrink-0" aria-hidden="true" />
                    <span>{job.employer}</span>
                  </div>

                  <span className="text-[#CBD8E4] dark:text-slate-700" aria-hidden="true">·</span>

                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
                    <span>
                      {job.location}
                      {job.workMode ? ` (${job.workMode})` : ''}
                    </span>
                  </div>

                  {hasSalary && (
                    <>
                      <span className="text-[#CBD8E4] dark:text-slate-700" aria-hidden="true">·</span>
                      <div className="flex items-center gap-1.5 font-semibold bio-mono text-[#0F7A6E] dark:text-[#66DCCB]">
                        <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{job.salary}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Actions (Bookmark, Share, Report) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  toggleSaveItem(job.id, job.title, {
                    itemType: 'opportunity',
                    organization: job.employer || job.company,
                    location: job.location,
                    url: `/jobs/${job.id}`,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  isSaved
                    ? 'bg-[#FFFBEB] dark:bg-amber-950/40 text-[#92400E] dark:text-amber-300 border-[#FDE68A] dark:border-amber-700'
                    : 'text-[#13243B] dark:text-slate-200 border-[#CBD8E4] dark:border-[#2B4566] hover:bg-[#F7FAFD] dark:hover:bg-[#12243B]'
                }`}
                title={isSaved ? 'Job Saved' : 'Save Job'}
                aria-label={isSaved ? 'Remove job from saved list' : 'Save Job'}
              >
                <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="p-2.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] text-[#47586E] hover:text-[#071D38] dark:hover:text-white hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] transition-colors cursor-pointer"
                title="Share Job"
                aria-label="Share Job"
              >
                <Share2 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsReporting(true)}
                className="p-2.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] text-[#5A6B82] hover:text-[#BE123C] hover:bg-[#FFF1F2] dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                title="Report This Job"
                aria-label="Report This Job"
              >
                <Flag className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Metrics Strip (cleanly handles unavailable optional fields) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-[#E3EAF1] dark:border-[#1E334D] text-xs">
            <div className="p-3 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl">
              <span className="text-[#5A6B82] dark:text-slate-400 block font-medium">Experience Level</span>
              <strong
                className={`text-sm block mt-0.5 ${
                  hasExperience ? 'text-[#071D38] dark:text-white' : 'text-[#5A6B82] dark:text-slate-400 font-medium'
                }`}
              >
                {hasExperience ? job.experienceLevel : 'See role details'}
              </strong>
            </div>

            <div className="p-3 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl">
              <span className="text-[#5A6B82] dark:text-slate-400 block font-medium">Qualification</span>
              <strong
                className={`text-sm block mt-0.5 truncate ${
                  hasQualification ? 'text-[#071D38] dark:text-white' : 'text-[#5A6B82] dark:text-slate-400 font-medium'
                }`}
              >
                {hasQualification ? job.qualification : 'See eligibility below'}
              </strong>
            </div>

            <div className="p-3 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl">
              <span className="text-[#5A6B82] dark:text-slate-400 block font-medium">Application Deadline</span>
              <strong
                className={`text-sm block mt-0.5 bio-mono ${
                  deadlineMeta.isClosedOrExpired
                    ? 'text-[#BE123C] dark:text-rose-400'
                    : job.isClosingSoon
                    ? 'text-[#B45309] dark:text-amber-400'
                    : 'text-[#071D38] dark:text-white'
                }`}
              >
                {hasMeaningfulValue(job.deadline) ? job.deadline : 'Check Official Portal'}
              </strong>
            </div>

            <div className="p-3 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl">
              <span className="text-[#5A6B82] dark:text-slate-400 block font-medium">Original Source</span>
              <strong className="text-[#071D38] dark:text-white text-sm block mt-0.5 truncate">
                {job.sourceName}
              </strong>
            </div>
          </div>
        </div>

        {/* SECTION: Comprehensive Verification & Audit Ledger Card */}
        <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-6 sm:p-7 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Job Verification &amp; Application Integrity Audit
                </h2>
                <p className="text-xs text-slate-500">
                  Verified transparency records to protect life science scholars and job seekers.
                </p>
              </div>
            </div>
            <div>
              {renderVerificationBadge()}
            </div>
          </div>

          {/* 8-Point Verification Matrix Required by Phase 07 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs pt-1">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 space-y-1">
              <span className="text-slate-400 font-medium block">1. Employer Identity</span>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">
                {job.employer}
              </div>
              <span className="text-[11px] text-slate-500 block truncate">
                Sector: {job.sector}
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 space-y-1">
              <span className="text-slate-400 font-medium block">2. Original Listing Source</span>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">
                {job.sourceName}
              </div>
              <span className="text-[11px] text-slate-500 block">
                Primary Publication Feed
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 space-y-1">
              <span className="text-slate-400 font-medium block">3. Original Job URL</span>
              {job.originalJobUrl ? (
                <a
                  href={job.originalJobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 truncate text-xs pt-0.5"
                >
                  <span className="truncate">View Original Notice</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              ) : (
                <span className="text-slate-400">Not Disclosed</span>
              )}
              <span className="text-[11px] text-slate-500 block">Official Announcement</span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 space-y-1">
              <span className="text-slate-400 font-medium block">4. Application Destination</span>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span className="truncate">{destinationInfo?.domain || 'Direct Employer'}</span>
              </div>
              <span className="text-[11px] text-slate-500 block">
                External Employer Portal
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 space-y-1">
              <span className="text-slate-400 font-medium block">5. Publication Date</span>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                {job.publicationDate || job.postedDate || 'Recent'}
              </div>
              <span className="text-[11px] text-slate-500 block">First Indexed Date</span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 space-y-1">
              <span className="text-slate-400 font-medium block">6. Expiry Date</span>
              <div className={`font-bold text-sm ${job.isExpired ? 'text-rose-600' : 'text-slate-900 dark:text-slate-100'}`}>
                {job.expiryDate || job.deadline || 'Open / Not Specified'}
              </div>
              <span className="text-[11px] text-slate-500 block">Application Deadline</span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 space-y-1">
              <span className="text-slate-400 font-medium block">7. Last Verification Date</span>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                {job.lastVerificationDate || 'Not yet verified'}
              </div>
              <span className="text-[11px] text-slate-500 block">
                {job.recheckDate
                  ? `Next recheck: ${job.recheckDate}`
                  : job.verificationStatus === 'Pending Verification'
                    ? 'Awaiting Administrative Audit'
                    : job.isVerified
                      ? 'Audited by BIO-INEXA Operations'
                      : `Status Audited: ${job.verificationStatus}`}
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 space-y-1">
              <span className="text-slate-400 font-medium block">8. Verification Status</span>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                {job.verificationStatus}
              </div>
              <span className="text-[11px] text-slate-500 block truncate">
                {job.verificationNotes || (job.verificationStatus === 'Pending Verification' ? 'Pending verification audit' : 'Status recorded in verification ledger')}
              </span>
            </div>
          </div>

          {verificationHistory.length > 0 && (
            <div className="p-3.5 bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 space-y-1.5 text-[11px]">
              <div className="font-bold text-slate-700 dark:text-slate-200">
                Verification Audit Log ({verificationHistory.length})
              </div>
              <div className="space-y-1">
                {verificationHistory.slice(0, 3).map((rec) => (
                  <div key={rec.id} className="flex flex-wrap items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                    <span>
                      <strong>{rec.sourceStatus}</strong> — {rec.notes || 'Audit completed'}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {rec.verifiedBy} · {new Date(rec.verifiedAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Verification Warning Notice if Pending */}
          {job.verificationStatus === 'Pending Verification' && (
            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-start gap-3 text-xs">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-bold text-amber-900 dark:text-amber-200">
                  Notice: This listing is currently Pending Administrative Verification
                </h4>
                <p className="text-amber-800 dark:text-amber-300">
                  BIO-INEXA adheres to strict verification transparency. This vacancy was submitted or aggregated from public career bulletins and has not yet completed full editorial verification of employer identity and application destination. Always verify credentials directly on the employer website.
                </p>
              </div>
            </div>
          )}

          {job.verificationStatus === 'Link Unavailable' && (
            <div className="p-4 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl flex items-start gap-3 text-xs">
              <AlertTriangle className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-900 dark:text-white">
                  Destination Link Offline / Temporarily Unavailable
                </h4>
                <p className="text-slate-600 dark:text-slate-300">
                  The specific employer application destination for this listing is currently unreachable. Direct application links are disabled to protect candidates.
                </p>
                {officialPortal && (
                  <a
                    href={officialPortal.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-bold text-[#0B2A5B] dark:text-sky-400 hover:underline"
                  >
                    <span>Check Official Employer Career Portal: {officialPortal.portalLabel} ({officialPortal.portalDomain})</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Main Grid: Details on Left, Sticky Sidebar on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Full Content & Transparency Disclaimers */}
          <div className="lg:col-span-8 space-y-6">

            {/* Expired / Closed Notice */}
            {job.isExpired && (
              <div className="p-5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-3xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <h3 className="font-bold text-rose-900 dark:text-rose-200 text-sm">
                    This vacancy has expired — applications closed
                  </h3>
                  <p className="text-rose-700 dark:text-rose-300">
                    The deadline for &ldquo;{job.title}&rdquo; closed on {job.deadline}. External application links are disabled to prevent stale candidate submissions. This record remains visible for candidate salary benchmarking and historical research.
                  </p>
                </div>
              </div>
            )}

            {/* Description & Overview */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-sky-600" />
                <span>Job Overview &amp; Role Context</span>
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {/* Key Technical Responsibilities */}
            {job.responsibilities.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-teal-600" />
                  <span>Key Responsibilities &amp; Daily Tasks</span>
                </h2>
                <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-2 shrink-0" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Qualifications & Requirements */}
            {job.requirements.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-sky-600" />
                  <span>Educational Qualifications &amp; Prerequisites</span>
                </h2>
                <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  {job.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Target Skills & Competencies */}
            {job.skills.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <span>Required Laboratory &amp; Computational Skills</span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold border border-slate-200/80 dark:border-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION: Important Trust, Safety & Legal Disclaimers Card */}
            <div className="bg-gradient-to-br from-slate-50 to-blue-50/40 dark:from-slate-900 dark:to-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 space-y-4 text-xs">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
                <ShieldAlert className="w-5 h-5 text-sky-600" />
                <span>BIO-INEXA Candidate Protection &amp; Legal Disclaimers</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-600 dark:text-slate-300">
                <div className="p-3.5 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Independent Opportunity Platform</span>
                  </h4>
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    BIO-INEXA is an independent biotechnology career resource. Unless an explicit recruitment partnership is stated, BIO-INEXA is not affiliated with the hiring organization.
                  </p>
                </div>

                <div className="p-3.5 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                  <h4 className="font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5 text-xs">
                    <Lock className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span>Strict Zero-Fee Policy</span>
                  </h4>
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    BIO-INEXA never collects application fees on behalf of employers. Genuine life science employers do not charge applicants for interviews, tests, or placement.
                  </p>
                </div>

                <div className="p-3.5 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                    <Info className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span>No Employment Guarantee</span>
                  </h4>
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    BIO-INEXA never promises employment, test clearance, or interview selection. All candidate evaluations rest entirely with the prospective employer.
                  </p>
                </div>

                <div className="p-3.5 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>Honest Verification Claim</span>
                  </h4>
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    We never claim every vacancy is verified. Only positions audited by our administrative team carry the Verified badge; unverified records are marked transparently.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-500 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800">
                <span>Suspect fraudulent or incorrect details on this listing?</span>
                <button
                  onClick={() => setIsReporting(true)}
                  className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report This Job to BIO-INEXA Trust Team</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Action & Summary Box */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            {/* Primary Action Card */}
            <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-6 space-y-5 shadow-sm">
              <div>
                <span className="text-[11px] font-semibold text-[#0F7A6E] dark:text-[#66DCCB] uppercase tracking-wider block">
                  Position Application
                </span>
                <h2 className="text-lg font-bold text-[#071D38] dark:text-white mt-1">
                  {isApplyActionable ? 'Ready to apply?' : 'Application Status'}
                </h2>
                <p className="text-xs text-[#47586E] dark:text-slate-300 mt-1 leading-relaxed">
                  {trustMeta.explanation}
                </p>
              </div>

              {/* Verification & Deadline Summary */}
              <div className="space-y-2.5 text-xs">
                <div className="p-3 bg-[#F7FAFD] dark:bg-[#12243B] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] flex items-center justify-between gap-2">
                  <span className="text-[#5A6B82] dark:text-slate-400">Verification:</span>
                  <span>{renderVerificationBadge()}</span>
                </div>

                <div className="p-3 bg-[#F7FAFD] dark:bg-[#12243B] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#5A6B82] dark:text-slate-400">Deadline Status:</span>
                    <Badge variant={deadlineMeta.badgeVariant}>{deadlineMeta.label}</Badge>
                  </div>
                  <p className="text-[11px] text-[#47586E] dark:text-slate-300">{deadlineMeta.detail}</p>
                </div>

                <div className="p-3 bg-[#F7FAFD] dark:bg-[#12243B] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] space-y-1">
                  <span className="text-[#5A6B82] dark:text-slate-400 block font-medium">
                    Application Destination
                  </span>
                  <div className="bio-mono text-[#071D38] dark:text-slate-100 text-xs truncate flex items-center gap-1.5 font-semibold">
                    <ExternalLink className="w-3.5 h-3.5 text-[#0F7A6E] shrink-0" aria-hidden="true" />
                    <span className="truncate">{destinationInfo?.domain || 'External Portal'}</span>
                  </div>
                  <span className="text-[11px] text-[#5A6B82] dark:text-slate-400 block">
                    {destinationInfo?.isOfficialDomain ? 'Verified Official Domain' : 'External Website'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5">
                {isApplyActionable ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={() => setIsRedirectModalOpen(true)}
                  >
                    <span>Apply Now on Employer Portal</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <Button type="button" variant="secondary" size="lg" fullWidth disabled>
                      {job.isExpired || job.verificationStatus === 'Expired'
                        ? 'Applications Closed (Expired)'
                        : job.verificationStatus === 'Link Unavailable'
                        ? 'Application Link Unavailable'
                        : job.verificationStatus === 'Rejected'
                        ? 'Listing Inactive'
                        : 'Application Link Unavailable'}
                    </Button>
                    {(job.isExpired || job.verificationStatus === 'Expired') && /^https?:\/\//i.test((job.applicationUrl || '').trim()) && (
                      <a
                        href={job.applicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 bg-[#F7FAFD] dark:bg-[#12243B] hover:border-[#071D38] text-[#071D38] dark:text-sky-300 border border-[#CBD8E4] dark:border-[#2B4566] font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
                      >
                        <span>View Official Archive Notice</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                    {job.verificationStatus === 'Link Unavailable' && officialPortal && (
                      <a
                        href={officialPortal.portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 bg-[#F7FAFD] dark:bg-[#12243B] hover:bg-[#EAF4F2] dark:hover:bg-[#1A3350] text-[#071D38] dark:text-sky-300 border border-[#CBD8E4] dark:border-[#2B4566] font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
                      >
                        <span>Visit Official Career Portal</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}

                {/* Quick Apply Button (Verified active jobs only) */}
                {isJobQuickApplyAllowed(job) && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    fullWidth
                    onClick={() => setIsQuickApplying(true)}
                  >
                    <Send className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                    <span>Quick Apply with BIO-INEXA CV</span>
                  </Button>
                )}

                {isSaved && (
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard-student?tab=saved')}
                    className="w-full py-2 px-3 text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>View saved roles in Student Dashboard</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Your Application Next Steps */}
              <div className="pt-4 border-t border-[#E3EAF1] dark:border-[#1E334D] space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400">
                  Your Application Steps
                </h3>
                <ol className="space-y-2 text-xs text-[#47586E] dark:text-slate-300">
                  {nextSteps.map((step) => (
                    <li key={step.step} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#E6F6F3] dark:bg-teal-950 text-[#0F7A6E] dark:text-[#66DCCB] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                        {step.step}
                      </span>
                      <span>
                        <strong className="text-[#071D38] dark:text-white">{step.title}:</strong> {step.detail}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Fee Warning */}
              <div className="pt-2 text-[11px] text-[#5A6B82] dark:text-slate-400 text-center leading-normal border-t border-[#E3EAF1] dark:border-[#1E334D]">
                Never pay any fee for job applications or tests. Legitimate biotech roles are always free to apply.
              </div>
            </div>

            {/* Similar / Related Jobs Card */}
            {relatedJobs.length > 0 && (
              <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-4 shadow-xs">
                <h3 className="text-sm font-bold text-[#071D38] dark:text-white flex items-center justify-between">
                  <span>Similar Biotech Positions</span>
                  <button
                    type="button"
                    onClick={() => navigate('/jobs')}
                    className="text-xs text-[#0F7A6E] dark:text-[#66DCCB] hover:underline font-semibold cursor-pointer"
                  >
                    View All
                  </button>
                </h3>

                <div className="space-y-2.5">
                  {relatedJobs.map((relJob) => (
                    <button
                      type="button"
                      key={relJob.id}
                      onClick={() => navigate(`/jobs/${relJob.id}`)}
                      className="w-full text-left p-3 bg-[#F7FAFD] dark:bg-[#12243B] hover:bg-[#EAF4F2] dark:hover:bg-[#1A3350] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] transition-all cursor-pointer group"
                    >
                      <div className="text-xs font-bold text-[#071D38] dark:text-white line-clamp-1 group-hover:text-[#0F7A6E] dark:group-hover:text-[#66DCCB]">
                        {relJob.title}
                      </div>
                      <div className="text-[11px] text-[#5A6B82] dark:text-slate-400 mt-1 flex items-center justify-between gap-2">
                        <span className="truncate">{relJob.employer || relJob.company}</span>
                        {hasMeaningfulValue(relJob.salary) && (
                          <span className="font-semibold bio-mono text-[#0F7A6E] dark:text-[#66DCCB] shrink-0">
                            {relJob.salary}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Google Jobs Discovery Card */}
            <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#071D38] dark:text-white">
                <Compass className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
                <span>Search Wider Industry on Google Jobs</span>
              </div>
              <p className="text-xs text-[#47586E] dark:text-slate-300 leading-relaxed">
                Looking for more openings like &ldquo;{job.title}&rdquo;? Explore live postings across employer career pages on Google Jobs.
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => navigate('/jobs?tab=google')}
              >
                <span>Open Google Jobs Discovery</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        {/* MODAL 1: External Application Redirection Guard Modal */}
        {isRedirectModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="external-redirect-modal-title"
            onClick={() => setIsRedirectModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071D38]/65 backdrop-blur-xs animate-fade-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white dark:bg-[#0D1B2E] rounded-2xl shadow-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between border-b border-[#E3EAF1] dark:border-[#1E334D] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#E6F6F3] dark:bg-teal-950/60 flex items-center justify-center text-[#0F7A6E]">
                    <ExternalLink className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 id="external-redirect-modal-title" className="text-base font-bold text-[#071D38] dark:text-white">
                      External Application Destination
                    </h3>
                    <p className="text-xs text-[#5A6B82] dark:text-slate-400">
                      You are leaving BIO-INEXA for the employer&apos;s official portal
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close external destination dialog"
                  onClick={() => setIsRedirectModalOpen(false)}
                  className="text-[#5A6B82] hover:text-[#071D38] dark:hover:text-white p-1.5 rounded-lg hover:bg-[#F0F6FA] dark:hover:bg-[#12243B] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Destination Details Box */}
              <div className="p-4 bg-[#F7FAFD] dark:bg-[#12243B] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] space-y-2 text-xs">
                <div className="flex justify-between items-center gap-3">
                  <span className="text-[#5A6B82] dark:text-slate-400">Employer:</span>
                  <span className="font-bold text-[#071D38] dark:text-white text-right">{job.employer}</span>
                </div>
                <div className="flex justify-between items-center gap-3">
                  <span className="text-[#5A6B82] dark:text-slate-400">Destination Domain:</span>
                  <span className="bio-mono font-bold text-[#0F7A6E] dark:text-[#66DCCB]">{destinationInfo?.domain}</span>
                </div>
                <div className="flex justify-between items-center gap-3">
                  <span className="text-[#5A6B82] dark:text-slate-400">Listing Source:</span>
                  <span className="text-[#13243B] dark:text-slate-200">{job.sourceName}</span>
                </div>
                <div className="flex justify-between items-center gap-3">
                  <span className="text-[#5A6B82] dark:text-slate-400">Verification Status:</span>
                  <span>{renderVerificationBadge()}</span>
                </div>
              </div>

              {/* Suspicious / Unverified Warning */}
              {destinationInfo?.warningMessage && (
                <NoticeBanner tone="warning" title="Please Verify This External Link">
                  {destinationInfo.warningMessage}
                </NoticeBanner>
              )}

              {/* Safety Disclaimers */}
              <div className="p-4 bg-[#FFF1F2] dark:bg-rose-950/30 border border-[#FECDD3] dark:border-rose-900/60 rounded-xl text-xs space-y-2 text-[#9F1239] dark:text-rose-200">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Candidate Security Reminder</span>
                </div>
                <ul className="space-y-1 list-disc list-inside text-[11px]">
                  <li>NEVER pay application fees, registration fees, or training costs.</li>
                  <li>BIO-INEXA never collects funds on behalf of employers or guarantees selection.</li>
                  <li>Confirm the browser address bar matches the employer&apos;s official domain.</li>
                </ul>
              </div>

              {/* Modal Actions */}
              <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsRedirectModalOpen(false)}
                >
                  Stay on BIO-INEXA
                </Button>
                <a
                  href={job.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleProceedToExternal}
                  className="px-5 py-2.5 bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-xs font-semibold rounded-xl shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Continue to Employer Application</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 2: Report This Job Modal */}
        {isReporting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
            <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center text-rose-600">
                    <Flag className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Report This Job Listing
                    </h3>
                    <p className="text-xs text-slate-500">
                      Help maintain trust and security for the scientific community
                    </p>
                  </div>
                </div>
                <button onClick={() => setIsReporting(false)} className="text-slate-400 hover:text-slate-600 p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl text-xs space-y-0.5">
                <div className="font-bold text-slate-900 dark:text-white truncate">{job.title}</div>
                <div className="text-slate-500 truncate">{job.employer} · {destinationInfo?.domain}</div>
              </div>

              <form onSubmit={handleReportSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Select Reason for Report *
                  </label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="Demanded Application Fee / Fraudulent Recruiter">Demanded Application Fee / Fraudulent Recruiter</option>
                    <option value="Suspicious / Unofficial Application URL">Suspicious / Unofficial Application URL</option>
                    <option value="Broken / 404 Destination Link">Broken / 404 Destination Link</option>
                    <option value="Expired Vacancy / Deadline Passed">Expired Vacancy / Deadline Passed</option>
                    <option value="Incorrect Employer / Misleading Description">Incorrect Employer / Misleading Description</option>
                    <option value="Other Suspicious Activity">Other Suspicious Activity</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Specific Details / Observed URL or Demands
                  </label>
                  <textarea
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Provide specific notes (e.g. asked for registration money via UPI, link redirecting to scam site, or deadline was last month)..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Your Contact Email (for moderation updates)
                  </label>
                  <input
                    type="email"
                    value={reporterEmail}
                    onChange={(e) => setReporterEmail(e.target.value)}
                    placeholder="name@university.edu"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsReporting(false)}
                    className="px-4 py-2.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xs"
                  >
                    Submit Report for Audit
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 3: Quick Apply Modal */}
        {isQuickApplying && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
            <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <span className="text-xs font-semibold text-teal-600">Direct Application Dispatch</span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {job.title}
                  </h3>
                  <p className="text-xs text-slate-500">{job.employer} · {job.location}</p>
                </div>
                <button onClick={() => setIsQuickApplying(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleQuickApplySubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={applicantEmail}
                      onChange={(e) => setApplicantEmail(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Contact Phone *
                    </label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Highest Qualification
                    </label>
                    <select
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value as any)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    >
                      <option value="B.Sc / B.Tech">B.Sc / B.Tech</option>
                      <option value="M.Sc / M.Tech">M.Sc / M.Tech</option>
                      <option value="Ph.D / Postdoc">Ph.D / Postdoc</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Experience
                    </label>
                    <input
                      type="text"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      placeholder="e.g. 2 years fermentation"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Curriculum Vitae (PDF)
                  </label>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-between">
                    <span className="font-mono text-slate-600 dark:text-slate-300">{cvFileName || 'No CV file attached yet'}</span>
                    <label className="cursor-pointer text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline">
                      {cvFileName ? 'Replace' : 'Choose file'}
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) setCvFileName(e.target.files[0].name);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Statement of Technical Fit
                  </label>
                  <textarea
                    rows={3}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Summarize your relevant wet lab or computational skills..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsQuickApplying(false)}
                    className="px-4 py-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#0B2A5B] hover:bg-blue-900 text-white font-bold rounded-xl shadow-xs"
                  >
                    Submit Application
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
