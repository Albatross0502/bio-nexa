import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  getAllUnifiedJobs,
  UnifiedJob,
  extractJobFilterOptions,
  filterUnifiedJobs,
  isApplicationLinkActionable,
  isJobQuickApplyAllowed,
  parseApplicationDestination,
  getOfficialEmployerPortal,
} from '../../services/jobs/jobService';
import { bionexaApi } from '../../services/api/bionexaApiClient';
import {
  Search,
  MapPin,
  Briefcase,
  Bookmark,
  Share2,
  Flag,
  CheckCircle2,
  AlertTriangle,
  X,
  Send,
  Building2,
  Clock,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Compass,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  AlertCircle,
  HelpCircle,
  Lock,
  RefreshCw,
  RotateCcw,
  ArrowUpDown,
} from 'lucide-react';
import { GoogleJobsSearchSection } from './GoogleJobsSearchSection';
import { JobFamilyDirectorySection } from './JobFamilyDirectorySection';
import type { GoogleJobsDiscipline } from '../../services/jobs/googleJobsSearch';
import {
  Badge,
  Button,
  CountryFlagBadge,
  EmptyState,
  ErrorState,
  SearchField,
  mapVerificationToBadgeVariant,
} from '../ui';
import { sortJobs, type JobSortOption } from '../../services/opportunities/opportunitySortHelpers';
import {
  BIOTECH_JOB_CATEGORIES,
  classifyJobOrganizationType,
  matchesBiotechJobCategory,
  matchesJobLifecycleTab,
  type JobLifecycleTab,
} from '../../services/jobs/jobCategories';
import {
  extractUniqueCountries,
  formatCountryWithFlag,
  resolveCountryFlag,
} from '../../utils/countryFlags';
import { isSafeHttpUrl } from '../../services/jobs/csvJobImport';

const JOBS_PAGE_SIZE = 12;

export type JobsPageTab = 'verified' | 'directory' | 'google-search';

interface JobsPageProps {
  initialTab?: JobsPageTab;
}

export const JobsPage: React.FC<JobsPageProps> = ({ initialTab = 'verified' }) => {
  const {
    jobs,
    jobsLoading,
    jobsError,
    refreshJobs,
    isItemSaved,
    toggleSaveItem,
    recordExternalApplicationRedirect,
    applyToJob,
    addReport,
    addToast,
    currentUser,
    navigate,
    currentPath,
  } = useApp();

  // Authoritative DB jobs only (never mix workshops, courses, or static seeds)
  const allJobs = useMemo(
    () =>
      getAllUnifiedJobs(jobs, {
        includeOpportunityStore: false,
        allowSeedFallback: false,
      }),
    [jobs]
  );

  const filterOptions = useMemo(() => extractJobFilterOptions(allJobs), [allJobs]);

  // View mode tab state ('verified' BIO-INEXA listings, 'directory' PDF Guide, 'google-search' Live Job Portal)
  const [activeTab, setActiveTab] = useState<JobsPageTab>(initialTab);
  const [portalPrefillKeyword, setPortalPrefillKeyword] = useState<string>('');
  const [portalPrefillDiscipline, setPortalPrefillDiscipline] = useState<GoogleJobsDiscipline | undefined>(undefined);

  // Search & combinable filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJobCategory, setSelectedJobCategory] = useState<string>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedOrgType, setSelectedOrgType] = useState<string>('all');
  const [selectedSector, setSelectedSector] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedQualification, setSelectedQualification] = useState<string>('all');
  const [selectedExp, setSelectedExp] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedVerification, setSelectedVerification] = useState<string>('all');
  const [lifecycleTab, setLifecycleTab] = useState<JobLifecycleTab>('all');
  const [sortBy, setSortBy] = useState<JobSortOption>('latest');
  const [visibleCount, setVisibleCount] = useState<number>(JOBS_PAGE_SIZE);
  const [selectedJob, setSelectedJob] = useState<UnifiedJob | null>(null);

  const countryOptions = useMemo(
    () => extractUniqueCountries(allJobs, (j) => ({ location: j.location })),
    [allJobs]
  );

  const lifecycleCounts = useMemo(() => {
    const active = allJobs.filter((j) => matchesJobLifecycleTab(j, 'active')).length;
    const archived = allJobs.filter((j) => matchesJobLifecycleTab(j, 'archived')).length;
    return { active, archived, total: allJobs.length };
  }, [allJobs]);

  // Application Modal state (no fabricated demo phone or CV filename)
  const [isApplying, setIsApplying] = useState(false);
  const [applicantName, setApplicantName] = useState(currentUser.name || '');
  const [applicantEmail, setApplicantEmail] = useState(currentUser.email || '');
  const [phone, setPhone] = useState('');
  const [qualification, setQualification] = useState<'B.Sc / B.Tech' | 'M.Sc / M.Tech' | 'Ph.D / Postdoc'>('M.Sc / M.Tech');
  const [experienceYears, setExperienceYears] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [cvFileName, setCvFileName] = useState('');

  // External Destination Safety Guard Modal state
  const [isRedirectModalOpen, setIsRedirectModalOpen] = useState(false);
  const [targetRedirectJob, setTargetRedirectJob] = useState<UnifiedJob | null>(null);

  // Report Modal state
  const [isReporting, setIsReporting] = useState(false);
  const [reportReason, setReportReason] = useState<'Expired' | 'Incorrect Information' | 'Spam' | 'Broken Link' | 'Demanded Application Fee'>('Expired');
  const [reportNote, setReportNote] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    selectedJobCategory !== 'all' ||
    selectedCountry !== 'all' ||
    selectedOrgType !== 'all' ||
    selectedSector !== 'all' ||
    selectedLocation !== 'all' ||
    selectedQualification !== 'all' ||
    selectedExp !== 'all' ||
    selectedType !== 'all' ||
    selectedVerification !== 'all' ||
    lifecycleTab !== 'all';

  const handleClearAllFilters = () => {
    setSearchTerm('');
    setSelectedJobCategory('all');
    setSelectedCountry('all');
    setSelectedOrgType('all');
    setSelectedSector('all');
    setSelectedLocation('all');
    setSelectedQualification('all');
    setSelectedExp('all');
    setSelectedType('all');
    setSelectedVerification('all');
    setLifecycleTab('all');
    setVisibleCount(JOBS_PAGE_SIZE);
  };

  // Sync initial route & query params from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get('q');
    const idParam = params.get('id');
    const tabParam = params.get('tab') || params.get('source') || params.get('discovery');
    const cleanPath = (currentPath || '').split('?')[0];

    if (
      cleanPath === '/live-job-portal' ||
      cleanPath === '/live-jobs' ||
      tabParam === 'google' ||
      tabParam === 'google-search' ||
      tabParam === 'live-portal'
    ) {
      setActiveTab('google-search');
    } else if (tabParam === 'directory' || tabParam === 'guide' || tabParam === 'job-families') {
      setActiveTab('directory');
    } else {
      setActiveTab(initialTab);
    }
    if (qParam) setSearchTerm(qParam);
    if (idParam) {
      const match = allJobs.find((j) => j.id.toLowerCase() === idParam.toLowerCase());
      if (match) setSelectedJob(match);
    }
  }, [allJobs, currentPath, initialTab]);

  const handleSwitchMode = (nextMode: JobsPageTab) => {
    setActiveTab(nextMode);
    if (nextMode === 'google-search') {
      navigate('/live-job-portal');
    } else if (nextMode === 'directory') {
      navigate('/jobs?tab=directory');
    } else {
      navigate('/jobs');
    }
  };

  const handleSearchVerifiedFromGuide = (query: string) => {
    setSearchTerm(query);
    setLifecycleTab('all');
    setActiveTab('verified');
    navigate('/jobs');
  };

  const handleSearchLivePortalFromGuide = (query: string, discipline?: GoogleJobsDiscipline) => {
    setPortalPrefillKeyword(query);
    setPortalPrefillDiscipline(discipline);
    setActiveTab('google-search');
    navigate('/live-job-portal');
  };

  const filteredJobs = useMemo(
    () =>
      sortJobs(
        filterUnifiedJobs(allJobs, {
          search: searchTerm,
          sector: selectedSector,
          location: selectedLocation,
          qualification: selectedQualification,
          experienceLevel: selectedExp,
          type: selectedType,
          verificationStatus: selectedVerification,
          includeExpired: true,
        }).filter((job) => {
          if (!matchesJobLifecycleTab(job, lifecycleTab)) return false;
          if (!matchesBiotechJobCategory(job, selectedJobCategory)) return false;
          if (selectedCountry !== 'all') {
            const resolved = resolveCountryFlag(undefined, job.location);
            if (resolved.country.toLowerCase() !== selectedCountry.toLowerCase()) return false;
          }
          if (selectedOrgType !== 'all') {
            if (classifyJobOrganizationType(job) !== selectedOrgType) return false;
          }
          return true;
        }),
        sortBy
      ),
    [
      allJobs,
      searchTerm,
      selectedJobCategory,
      selectedCountry,
      selectedOrgType,
      selectedSector,
      selectedLocation,
      selectedQualification,
      selectedExp,
      selectedType,
      selectedVerification,
      lifecycleTab,
      sortBy,
    ]
  );

  // Keep detail pane and pagination strictly in sync with filtered results
  useEffect(() => {
    setVisibleCount(JOBS_PAGE_SIZE);
  }, [
    searchTerm,
    selectedJobCategory,
    selectedCountry,
    selectedOrgType,
    selectedSector,
    selectedLocation,
    selectedQualification,
    selectedExp,
    selectedType,
    selectedVerification,
    lifecycleTab,
  ]);

  useEffect(() => {
    if (filteredJobs.length === 0) {
      setSelectedJob(null);
      return;
    }
    if (!selectedJob || !filteredJobs.some((j) => j.id === selectedJob.id)) {
      setSelectedJob(filteredJobs[0]);
    }
  }, [filteredJobs, selectedJob]);

  const displayedJobs = useMemo(
    () => filteredJobs.slice(0, visibleCount),
    [filteredJobs, visibleCount]
  );

  const handleShare = (job: UnifiedJob) => {
    const url = `${window.location.origin}/jobs/${job.id}`;
    navigator.clipboard?.writeText(url);
    addToast('Job link copied to clipboard!', 'info');
  };

  const handleOpenExternalApply = (job: UnifiedJob) => {
    setTargetRedirectJob(job);
    setIsRedirectModalOpen(true);
  };

  const handleConfirmRedirect = () => {
    if (targetRedirectJob?.applicationUrl) {
      recordExternalApplicationRedirect({
        opportunityId: targetRedirectJob.id,
        opportunityType: 'job',
        title: targetRedirectJob.title,
        organization: targetRedirectJob.company,
        externalUrl: targetRedirectJob.applicationUrl,
      });
      setIsRedirectModalOpen(false);
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    try {
      await applyToJob({
        jobId: selectedJob.id,
        jobTitle: selectedJob.title,
        company: selectedJob.company,
        applicantName,
        applicantEmail,
        phone,
        qualification,
        experienceYears,
        coverNote: coverNote || 'I am keenly interested in contributing to this bioprocess / scientific opening.',
      });

      setIsApplying(false);
      setCoverNote('');
    } catch {
      // Toast already surfaced by AppContext; keep modal open
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob || isSubmittingReport) return;
    setIsSubmittingReport(true);
    try {
      const result = await bionexaApi.reportJob(selectedJob.id, {
        reason: reportReason,
        details: reportNote,
        reporterEmail: currentUser.email,
      });
      const mappedReason = reportReason === 'Demanded Application Fee' ? 'Spam' : reportReason;
      addReport('Job', `${selectedJob.title} (${selectedJob.company})`, mappedReason);
      addToast(result.message || 'Thank you for reporting. Our verification team will review this listing.', 'success');
      setIsReporting(false);
      setReportNote('');
    } catch (err: any) {
      addToast(err?.message || 'Unable to submit job report. Please try again.', 'error');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  return (
    <div className="bio-container py-7 sm:py-9 space-y-6">
      {/* Page Header with Mode Switcher */}
      <div className="flex flex-col gap-4 border-b border-[#E3EAF1] dark:border-[#1E334D] pb-5">
        <div className="space-y-1.5 max-w-3xl">
          <p className="bio-eyebrow text-xs font-bold uppercase tracking-[0.08em] text-[#0F7A6E] dark:text-[#66DCCB]">
            BIO-INEXA Career Opportunities
          </p>
          <h1 className="bio-h1-page text-[#071D38] dark:text-white">
            {activeTab === 'google-search'
              ? 'Live Biotechnology Job Portal'
              : activeTab === 'directory'
                ? 'Biotechnology Job Families & Degree Guide'
                : 'Biotechnology & Life Sciences Jobs'}
          </h1>
          <p className="bio-body text-[#5A6B82] dark:text-slate-400 leading-relaxed">
            {activeTab === 'google-search'
              ? 'Run real-time Google Search job discovery queries and visit verified official employer career portals.'
              : activeTab === 'directory'
                ? 'Degree-wise career pathways from B.Tech / B.Sc. to M.Sc. / M.Tech, Ph.D., and postdoctoral roles — use for career planning alongside live vacancy boards.'
                : 'Explore verified BIO-INEXA job listings in fermentation, molecular biology, bioinformatics, QC/QA, and regulatory affairs.'}
          </p>
        </div>

        {/* Search Mode Switcher */}
        <div
          role="tablist"
          aria-label="Biotechnology jobs discovery modes"
          className="flex flex-col sm:inline-flex sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-1 p-1 bg-[#F0F6FA] dark:bg-[#0D1B2E] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] text-[15px] md:text-xs w-full sm:w-auto self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'verified'}
            onClick={() => handleSwitchMode('verified')}
            className={`min-h-[44px] md:min-h-[36px] px-4 py-2 rounded-lg font-semibold transition-all text-left sm:text-center whitespace-nowrap cursor-pointer ${
              activeTab === 'verified'
                ? 'bg-white dark:bg-[#12243B] text-[#071D38] dark:text-white shadow-2xs'
                : 'text-[#5A6B82] dark:text-slate-400 hover:text-[#071D38] dark:hover:text-white'
            }`}
          >
            Verified Listings (<span className="tabular-nums">{allJobs.length}</span>)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'directory'}
            onClick={() => handleSwitchMode('directory')}
            className={`min-h-[44px] md:min-h-[36px] px-4 py-2 rounded-lg font-semibold transition-all text-left sm:text-center whitespace-nowrap cursor-pointer ${
              activeTab === 'directory'
                ? 'bg-white dark:bg-[#12243B] text-[#071D38] dark:text-white shadow-2xs'
                : 'text-[#5A6B82] dark:text-slate-400 hover:text-[#071D38] dark:hover:text-white'
            }`}
          >
            Job Families Guide (<span className="tabular-nums">11</span>)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'google-search'}
            onClick={() => handleSwitchMode('google-search')}
            className={`min-h-[44px] md:min-h-[36px] px-4 py-2 rounded-lg font-semibold transition-all flex items-center justify-start sm:justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'google-search'
                ? 'bg-[#071D38] text-white shadow-2xs'
                : 'text-[#5A6B82] dark:text-slate-400 hover:text-[#071D38] dark:hover:text-[#66DCCB]'
            }`}
          >
            <Compass className="w-4 h-4 md:w-3.5 md:h-3.5 text-[#26B7A5]" aria-hidden="true" />
            <span>Live Job Portal</span>
          </button>
        </div>
      </div>

      {/* Conditional Content: Live Job Portal, Career Planning Directory, or Verified Listings */}
      {activeTab === 'google-search' ? (
        <GoogleJobsSearchSection
          onClose={() => handleSwitchMode('verified')}
          initialKeyword={portalPrefillKeyword}
          initialDiscipline={portalPrefillDiscipline}
          currentPath={currentPath}
        />
      ) : activeTab === 'directory' ? (
        <JobFamilyDirectorySection
          verifiedListingCount={allJobs.length}
          onSearchVerified={handleSearchVerifiedFromGuide}
          onSearchLivePortal={handleSearchLivePortalFromGuide}
          onViewVerifiedBoard={() => handleSwitchMode('verified')}
        />
      ) : (
        <>
          {/* Clear Distinction Banner: Verified Live Vacancies vs General Job-Family Guide vs External Portal */}
          <div className="p-4 sm:p-5 bg-[#EDF6FF] dark:bg-[#0F233D] rounded-2xl border border-[#CFE5FC] dark:border-[#1D3E66] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#071D38] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#66DCCB]" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB] mb-0.5">
                  Verified BIO-INEXA Listings · Moderated vacancies with audit dates
                </div>
                <div className="bio-card-title text-sm font-bold text-[#071D38] dark:text-white">
                  Comparing degree pathways or searching live openings beyond this board?
                </div>
                <p className="bio-card-desc text-[#47586E] dark:text-slate-300 mt-0.5 leading-relaxed">
                  Listings below are moderated live or archived vacancies. For general career planning by degree (B.Tech, M.Sc./M.Tech, Ph.D.), open the Job Families Guide or launch the Live Job Portal.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleSwitchMode('directory')}
                className="w-full sm:w-auto"
              >
                Job Families &amp; Degree Guide
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/international-directory')}
                className="w-full sm:w-auto"
              >
                15-Country Guide
              </Button>
              <Button
                variant="navy"
                size="sm"
                onClick={() => handleSwitchMode('google-search')}
                trailingIcon={<ArrowRight className="w-3.5 h-3.5" />}
                className="w-full sm:w-auto"
              >
                Open Live Job Portal
              </Button>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="bg-white dark:bg-[#0D1B2E] p-4 sm:p-5 rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              <SearchField
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Search by job title, lab technique (e.g. CRISPR, HPLC, PCR), or company..."
                ariaLabel="Search biotechnology jobs"
                className="flex-1"
              />
              <div className="flex items-center gap-2 shrink-0">
                <label htmlFor="jobs-sort-select" className="text-sm md:text-xs font-semibold text-[#5A6B82] dark:text-slate-400 inline-flex items-center gap-1 whitespace-nowrap">
                  <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sort:</span>
                </label>
                <select
                  id="jobs-sort-select"
                  aria-label="Sort jobs"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as JobSortOption)}
                  className="min-h-[44px] w-full sm:w-auto px-3 py-2 text-base md:text-xs font-semibold bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
                >
                  <option value="latest">Latest &amp; Featured</option>
                  <option value="deadline">Soonest Deadline</option>
                  <option value="title">Title (A–Z)</option>
                </select>
              </div>
            </div>

            {/* Active vs Expired / Archived Status Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E3EAF1] dark:border-[#1E334D] text-[15px] md:text-xs">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F0F6FA] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] w-full sm:w-auto" role="group" aria-label="Filter jobs by active or archived status">
                {(
                  [
                    ['all', `All Listings (${lifecycleCounts.total})`],
                    ['active', `Active Open (${lifecycleCounts.active})`],
                    ['archived', `Expired / Archive (${lifecycleCounts.archived})`],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setLifecycleTab(val)}
                    className={`min-h-[42px] md:min-h-[34px] px-3 py-1.5 rounded-lg font-semibold transition-colors sm:whitespace-nowrap cursor-pointer ${
                      lifecycleTab === val
                        ? 'bg-[#071D38] dark:bg-[#0F7A6E] text-white'
                        : 'text-[#5A6B82] dark:text-slate-300 hover:text-[#071D38] dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="text-sm md:text-[11px] text-[#5A6B82] dark:text-slate-400">
                Expired vacancies automatically transition to the Archive and are never promoted as active.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-base md:text-xs">
              {/* 16 Biotechnology Job Categories Filter */}
              <select
                aria-label="Filter jobs by biotechnology category"
                value={selectedJobCategory}
                onChange={(e) => setSelectedJobCategory(e.target.value)}
                className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto sm:max-w-[230px] px-3 py-2 text-base md:text-xs bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
              >
                <option value="all">All 16 Job Categories</option>
                {BIOTECH_JOB_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.label}>
                    {cat.label}
                  </option>
                ))}
              </select>

              {/* Country Filter with Flags */}
              <select
                aria-label="Filter jobs by country"
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto px-3 py-2 text-base md:text-xs bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
              >
                <option value="all">All Countries</option>
                {countryOptions.map((c) => (
                  <option key={c} value={c}>
                    {formatCountryWithFlag(c)}
                  </option>
                ))}
              </select>

              {/* Organization Type Filter (Government / Private / Academic) */}
              <select
                aria-label="Filter jobs by organization type"
                value={selectedOrgType}
                onChange={(e) => setSelectedOrgType(e.target.value)}
                className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto px-3 py-2 text-base md:text-xs bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
              >
                <option value="all">All Organizations</option>
                <option value="Government / Public">Government / Public</option>
                <option value="Private Industry">Private Industry</option>
                <option value="Academic / University">Academic / University</option>
              </select>

              {/* Sector filter (data-backed) */}
              <select
                aria-label="Filter jobs by sector"
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto px-3 py-2 text-base md:text-xs bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
              >
                <option value="all">All Sectors</option>
                {filterOptions.sectors.map((sector) => (
                  <option key={sector} value={sector}>
                    {sector}
                  </option>
                ))}
              </select>

              {/* Location filter (data-backed) */}
              {filterOptions.locations.length > 0 && (
                <select
                  aria-label="Filter jobs by location"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto sm:max-w-[190px] px-3 py-2 text-base md:text-xs bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
                >
                  <option value="all">All Locations</option>
                  {filterOptions.locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              )}

              {/* Qualification filter (data-backed) */}
              {filterOptions.qualifications.length > 0 && (
                <select
                  aria-label="Filter jobs by qualification"
                  value={selectedQualification}
                  onChange={(e) => setSelectedQualification(e.target.value)}
                  className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto sm:max-w-[200px] px-3 py-2 text-base md:text-xs bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
                >
                  <option value="all">All Qualifications</option>
                  {filterOptions.qualifications.map((qual) => (
                    <option key={qual} value={qual}>
                      {qual}
                    </option>
                  ))}
                </select>
              )}

              {/* Experience level (data-backed) */}
              {filterOptions.experienceLevels.length > 0 && (
                <select
                  aria-label="Filter jobs by experience level"
                  value={selectedExp}
                  onChange={(e) => setSelectedExp(e.target.value)}
                  className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto px-3 py-2 text-base md:text-xs bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
                >
                  <option value="all">All Experience</option>
                  {filterOptions.experienceLevels.map((exp) => (
                    <option key={exp} value={exp}>
                      {exp}
                    </option>
                  ))}
                </select>
              )}

              {/* Job Type (data-backed) */}
              <select
                aria-label="Filter jobs by employment type"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto px-3 py-2 text-base md:text-xs bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
              >
                <option value="all">All Types</option>
                {filterOptions.types.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              {/* Verification Status Filter */}
              <select
                aria-label="Filter jobs by verification status"
                value={selectedVerification}
                onChange={(e) => setSelectedVerification(e.target.value)}
                className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto px-3 py-2 text-base md:text-xs bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] font-medium cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="Verified">Verified Only</option>
                <option value="Pending Verification">Pending Verification</option>
                <option value="Expired">Expired</option>
                <option value="Link Unavailable">Link Unavailable</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="min-h-[44px] md:min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F0F6FA] dark:bg-[#12243B] hover:bg-[#E3EAF1] dark:hover:bg-[#1A3150] text-[#071D38] dark:text-slate-100 text-[15px] md:text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear all filters</span>
                </button>
              )}
            </div>

            {/* Quick filter keywords */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D] text-sm md:text-xs">
              <span className="text-[#5A6B82] dark:text-slate-400 font-medium whitespace-nowrap">Popular searches:</span>
              {['CRISPR', 'Fermentation', 'HPLC', 'CSIR', 'Biocon', 'Serum Institute'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchTerm(tag)}
                  className="min-h-[36px] md:min-h-0 px-1 text-[#071D38] dark:text-sky-300 hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] font-medium underline underline-offset-4 decoration-[#CBD8E4] dark:decoration-slate-600 whitespace-nowrap cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
          {/* (Filter bar unified above) */}

      {/* Main Jobs Layout: Listing & Detail Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Job Cards */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="flex items-center justify-between text-xs text-[#5A6B82] dark:text-slate-400 pb-1">
            <span>
              Showing <strong className="text-[#071D38] dark:text-white bio-mono">{displayedJobs.length}</strong> of{' '}
              <strong className="text-[#071D38] dark:text-white bio-mono">{filteredJobs.length}</strong>{' '}
              {filteredJobs.length === 1 ? 'matching position' : 'matching positions'}
            </span>
            <span className="font-medium">
              {sortBy === 'deadline' ? 'Soonest Deadline' : sortBy === 'title' ? 'Title (A–Z)' : 'Latest & Featured'}
            </span>
          </div>

          {jobsLoading ? (
            <div className="space-y-3" aria-busy="true">
              {[1, 2, 3].map((idx) => (
                <div key={idx} className="h-36 rounded-2xl bg-[#F0F6FA] dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] animate-pulse" />
              ))}
            </div>
          ) : jobsError ? (
            <ErrorState
              title="Unable to load job openings right now"
              description={jobsError}
              retryLabel="Retry"
              onRetry={refreshJobs}
            />
          ) : filteredJobs.length === 0 ? (
            <EmptyState
              title="No direct listings match your current filters"
              description="Try clearing your filters, broadening your keywords, or searching live external openings in the Live Job Portal."
              actionLabel={hasActiveFilters ? 'Clear all filters' : 'Open Live Job Portal'}
              onAction={hasActiveFilters ? handleClearAllFilters : () => handleSwitchMode('google-search')}
            />
          ) : (
            <>
              {displayedJobs.map((job) => {
                const isSelected = selectedJob?.id === job.id;
                const isExpiredOrClosed = Boolean(job.isExpired || job.isClosed || job.verificationStatus === 'Expired');
                const hasRealSalary = Boolean(job.salary && !/not disclosed|not specified|n\/a/i.test(job.salary));
                return (
                  <article
                    key={job.id}
                    onClick={() => setSelectedJob(job)}
                    className={`p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all space-y-3 ${
                      isSelected
                        ? 'border-[#0F7A6E] bg-[#F7FAFD] dark:bg-[#12243B] shadow-sm ring-1 ring-[#26B7A5]/30'
                        : 'border-[#E3EAF1] dark:border-[#1E334D] bg-white dark:bg-[#0D1B2E] hover:border-[#26B7A5]/60 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="funded">{job.type || 'Full-time'}</Badge>
                        {job.sector && <Badge variant="neutral">{job.sector}</Badge>}
                      </div>
                      <Badge
                        variant={
                          mapVerificationToBadgeVariant(
                            isExpiredOrClosed ? 'Expired' : job.verificationStatus
                          ).variant
                        }
                      >
                        {isExpiredOrClosed ? 'Expired' : job.verificationStatus}
                      </Badge>
                    </div>

                    <div>
                      <div className="text-sm md:text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                        {job.company}
                      </div>
                      <h2 className="bio-card-title text-[#071D38] dark:text-white leading-snug mt-0.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedJob(job);
                          }}
                          className="bio-card-title text-left hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] transition-colors cursor-pointer"
                        >
                          {job.title}
                        </button>
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[15px] md:text-xs text-[#5A6B82] dark:text-slate-300">
                      <span className="inline-flex items-center gap-2">
                        <CountryFlagBadge location={job.location} />
                        <span aria-hidden="true">·</span>
                        <span>{job.location}</span>
                      </span>
                      {job.experienceLevel && job.experienceLevel !== 'Not Specified' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{job.experienceLevel}</span>
                        </>
                      )}
                    </div>

                    {hasRealSalary && (
                      <div className="text-[15px] md:text-xs bio-mono font-bold text-[#0F7A6E] dark:text-[#66DCCB]">
                        {job.salary}
                      </div>
                    )}

                    {job.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 text-sm md:text-[11px] text-[#5A6B82] dark:text-slate-400">
                        {job.skills.slice(0, 3).map((s, idx) => (
                          <span key={s}>
                            {s}
                            {idx < Math.min(job.skills.length, 3) - 1 && (
                              <span className="ml-1.5 text-[#CBD8E4] dark:text-slate-600" aria-hidden="true">·</span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2.5 text-sm md:text-xs text-[#5A6B82] dark:text-slate-400 pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          Deadline:{' '}
                          <strong className={isExpiredOrClosed ? 'text-[#BE123C] dark:text-rose-400' : 'text-[#13243B] dark:text-slate-200'}>
                            {job.deadline || 'Not Specified'}
                          </strong>
                        </span>
                      </span>
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => navigate(`/jobs/${job.id}`)}
                          className="min-h-[42px] md:min-h-[34px] px-3.5 py-2 md:py-1.5 text-[15px] md:text-xs font-semibold text-[#071D38] dark:text-slate-200 border border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#0F7A6E] rounded-lg transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                        {isApplicationLinkActionable(job) ? (
                          <button
                            type="button"
                            onClick={() => handleOpenExternalApply(job)}
                            className="min-h-[42px] md:min-h-[34px] px-3.5 py-2 md:py-1.5 bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-[15px] md:text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Apply</span>
                            <ExternalLink className="w-3.5 h-3.5 md:w-3 md:h-3" aria-hidden="true" />
                          </button>
                        ) : (job.isExpired || job.verificationStatus === 'Expired') && isSafeHttpUrl(job.applicationUrl) ? (
                          <a
                            href={job.applicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View official archive notice for ${job.title}`}
                            className="min-h-[42px] md:min-h-[34px] px-3.5 py-2 md:py-1.5 bg-[#F7FAFD] dark:bg-[#12243B] hover:border-[#071D38] text-[#071D38] dark:text-slate-100 text-[15px] md:text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 border border-[#CBD8E4] dark:border-[#2B4566] transition-colors"
                          >
                            <span>View Notice</span>
                            <ExternalLink className="w-3.5 h-3.5 md:w-3 md:h-3" aria-hidden="true" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="min-h-[42px] md:min-h-[34px] px-3.5 py-2 md:py-1.5 bg-[#F0F6FA] dark:bg-[#12243B] text-[#5A6B82] dark:text-slate-500 text-[15px] md:text-xs font-semibold rounded-lg cursor-not-allowed border border-[#E3EAF1] dark:border-[#1E334D]"
                          >
                            <span>{job.isExpired || job.verificationStatus === 'Expired' ? 'Expired' : job.isClosed ? 'Closed' : 'Unavailable'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
              {filteredJobs.length > visibleCount && (
                <div className="pt-2 flex justify-center">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setVisibleCount((prev) => prev + JOBS_PAGE_SIZE)}
                  >
                    Load more positions ({filteredJobs.length - visibleCount} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Column: Selected Job Detail View */}
        <div className="lg:col-span-7 lg:sticky lg:top-20">
          {selectedJob ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-6 shadow-xs">
              {/* Top Banner */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-sm md:text-xs font-semibold text-[#1F6FB2] dark:text-sky-400">
                    <Building2 className="w-4 h-4 shrink-0" />
                    <span>{selectedJob.company}</span>
                    <span>·</span>
                    <span className="text-slate-500">{selectedJob.sector}</span>
                  </div>
                  <h2 className="bio-h2 text-slate-900 dark:text-slate-100 mt-1">
                    {selectedJob.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[15px] md:text-xs text-slate-500 mt-2">
                    <span className="inline-flex items-center gap-2">
                      <CountryFlagBadge location={selectedJob.location} />
                      <span>·</span>
                      <span>{selectedJob.location}</span>
                    </span>
                    <span>·</span>
                    <span>{selectedJob.type}</span>
                    <span>·</span>
                    <span className="font-mono text-emerald-600 font-bold">{selectedJob.salary}</span>
                  </div>
                </div>

                {/* Top Action Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label="Save Job"
                    onClick={() => toggleSaveItem(selectedJob.id, selectedJob.title)}
                    className={`min-h-[42px] min-w-[42px] md:min-h-0 md:min-w-0 p-2 rounded-lg border transition-colors flex items-center justify-center ${
                      isItemSaved(selectedJob.id)
                        ? 'bg-amber-50 text-amber-600 border-amber-200'
                        : 'text-slate-500 hover:text-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                    title="Save Job"
                  >
                    <Bookmark className="w-4 h-4" fill={isItemSaved(selectedJob.id) ? 'currentColor' : 'none'} />
                  </button>

                  <button
                    type="button"
                    aria-label="Share Job"
                    onClick={() => handleShare(selectedJob)}
                    className="min-h-[42px] min-w-[42px] md:min-h-0 md:min-w-0 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 transition-colors flex items-center justify-center"
                    title="Share Job"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    aria-label="Report Listing"
                    onClick={() => setIsReporting(true)}
                    className="min-h-[42px] min-w-[42px] md:min-h-0 md:min-w-0 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-600 transition-colors flex items-center justify-center"
                    title="Report Listing"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Primary Call to Action */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="text-sm md:text-xs text-slate-500">
                  Application Deadline: <strong className={selectedJob.isExpired ? 'text-rose-600' : 'text-slate-900 dark:text-slate-100'}>{selectedJob.deadline}</strong>
                  {selectedJob.isExpired || selectedJob.verificationStatus === 'Expired' || selectedJob.verificationStatus === 'Rejected' ? (
                    <span className="ml-2 inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Applications Closed
                    </span>
                  ) : selectedJob.verificationStatus === 'Link Unavailable' ? (
                    <span className="ml-2 inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Direct Link Unavailable
                    </span>
                  ) : selectedJob.verificationStatus === 'Pending Verification' ? (
                    <span className="ml-2 inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Pending Verification
                    </span>
                  ) : (
                    <span className="ml-2 inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Open for Applications
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/jobs/${selectedJob.id}`)}
                    className="min-h-[44px] md:min-h-0 px-3.5 py-2 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[15px] md:text-xs font-bold rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                    title="Open Dedicated Full Page"
                  >
                    <span>Full Page</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  {isJobQuickApplyAllowed(selectedJob) && (
                    <button
                      type="button"
                      onClick={() => setIsApplying(true)}
                      className="min-h-[44px] md:min-h-0 px-3.5 py-2 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[15px] md:text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Quick Apply</span>
                    </button>
                  )}
                  {isApplicationLinkActionable(selectedJob) ? (
                    <button
                      type="button"
                      onClick={() => handleOpenExternalApply(selectedJob)}
                      className="min-h-[44px] md:min-h-0 px-5 py-2 bg-gradient-to-r from-[#0B2A5B] to-[#14A3A0] hover:from-blue-900 hover:to-teal-700 text-white text-[15px] md:text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <span>Apply on Official Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  ) : (selectedJob.isExpired || selectedJob.verificationStatus === 'Expired') && isSafeHttpUrl(selectedJob.applicationUrl) ? (
                    <a
                      href={selectedJob.applicationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] md:min-h-0 px-5 py-2 bg-[#F7FAFD] dark:bg-[#12243B] hover:border-[#071D38] text-[#071D38] dark:text-slate-100 text-[15px] md:text-xs font-bold rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>View Official Archive Notice</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="min-h-[44px] md:min-h-0 px-5 py-2 bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[15px] md:text-xs font-bold rounded-xl cursor-not-allowed border border-slate-300 dark:border-slate-700"
                    >
                      <span>{selectedJob.isExpired || selectedJob.verificationStatus === 'Expired' ? 'Applications Closed' : 'Link Unavailable'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 8-Point Verification Summary Card */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Listing Verification &amp; Application Audit</span>
                  </span>
                  {selectedJob.verificationStatus === 'Verified' ? (
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800">
                      Verified
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-950 px-2 py-0.5 rounded-full border border-amber-300 dark:border-amber-800">
                      {selectedJob.verificationStatus}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-700/60">
                  <div>
                    <span className="text-slate-400 block">Employer:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{selectedJob.employer || selectedJob.company}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Destination Domain:</span>
                    <strong className="text-slate-800 dark:text-slate-200 font-mono">
                      {parseApplicationDestination(selectedJob).domain || 'Internal Portal'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Original Source:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{selectedJob.sourceName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Last Verification:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{selectedJob.lastVerificationDate || 'Not yet verified'}</strong>
                  </div>
                  {selectedJob.recheckDate && (
                    <div className="col-span-2">
                      <span className="text-slate-400 block">Next Scheduled Recheck:</span>
                      <strong className="text-slate-800 dark:text-slate-200">{selectedJob.recheckDate}</strong>
                    </div>
                  )}
                </div>
                {selectedJob.verificationStatus === 'Link Unavailable' && (() => {
                  const officialPortal = getOfficialEmployerPortal(selectedJob);
                  if (!officialPortal) return null;
                  return (
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-600 dark:text-slate-300">
                        Direct link offline. Official employer career portal:
                      </span>
                      <a
                        href={officialPortal.portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-[#0B2A5B] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                      >
                        <span>{officialPortal.portalLabel} ({officialPortal.portalDomain})</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  );
                })()}
              </div>

              {/* Role Overview */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Role Overview
                </h3>
                <p className="bio-body text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selectedJob.description}
                </p>
              </div>

              {/* Responsibilities */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Key Technical Responsibilities
                </h3>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {selectedJob.responsibilities.map((r, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#14A3A0] font-bold">&bull;</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Requirements & Qualification */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Qualifications &amp; Requirements
                </h3>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {selectedJob.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Lab Techniques & Skills */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Target Laboratory Competencies
                </h3>
                <div className="flex flex-wrap gap-2 text-xs">
                  {selectedJob.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Source & Transparency Note */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                <span>
                  Source: <strong>{selectedJob.sourceName}</strong>
                </span>
                {selectedJob.sourceUrl && (
                  <a
                    href={selectedJob.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-[#0B2A5B] dark:text-sky-400 font-medium"
                  >
                    Verify Original Source &rarr;
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400">
              <Briefcase className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm">Select a job from the listing to review responsibilities and submit an application.</p>
            </div>
          )}
        </div>
      </div>

      {/* PHASE 07 — Independent Platform & Transparency Disclaimer */}
      <div className="p-4 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
          <HelpCircle className="w-4 h-4 text-teal-600 shrink-0" />
          <span>Independent Platform Disclaimer &amp; Candidate Protection Guidelines</span>
        </div>
        <p className="leading-relaxed">
          <strong>BIO-INEXA</strong> is an independent career-opportunity and academic directory. Unless explicitly indicated with an official partnership seal, BIO-INEXA does not act as a hiring agency or formal recruitment partner for listed entities. All job titles, employer logos, and trademarks belong to their respective registered owners.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-[11px]">
          <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <strong className="text-slate-900 dark:text-slate-100 block mb-0.5">Zero Application Fees</strong>
            BIO-INEXA and legitimate biotechnology employers never demand payment or processing fees for job applications or interviews.
          </div>
          <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <strong className="text-slate-900 dark:text-slate-100 block mb-0.5">Original Employer Portals</strong>
            External application links lead directly to the official employer careers destination. We never route traffic through intermediate ad walls.
          </div>
          <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <strong className="text-slate-900 dark:text-slate-100 block mb-0.5">Audited Verification</strong>
            Only opportunities audited by BIO-INEXA administrators display the "Verified" seal. Unaudited listings show "Pending Audit".
          </div>
        </div>
      </div>
        </>
      )}

      {/* Application Modal */}
      {isApplying && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-xs font-semibold text-teal-600">Native Application Submission</span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {selectedJob.title}
                </h3>
                <p className="text-xs text-slate-500">{selectedJob.company} · {selectedJob.location}</p>
              </div>
              <button onClick={() => setIsApplying(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Highest Qualification
                  </label>
                  <select
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value as any)}
                    className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  >
                    <option value="B.Sc / B.Tech">B.Sc / B.Tech</option>
                    <option value="M.Sc / M.Tech">M.Sc / M.Tech</option>
                    <option value="Ph.D / Postdoc">Ph.D / Postdoc</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Relevant Experience
                  </label>
                  <input
                    type="text"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    placeholder="e.g. 2 years fermentation"
                    className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Attached Scientific Curriculum Vitae (PDF)
                </label>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-between">
                  <span className="font-mono text-slate-600 dark:text-slate-300">{cvFileName || 'No CV file attached yet'}</span>
                  <label className="cursor-pointer text-xs font-semibold text-[#0B2A5B] dark:text-sky-400 hover:underline">
                    {cvFileName ? 'Change' : 'Choose file'}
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
                  Brief Statement of Research &amp; Technical Fit
                </label>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Summarize your relevant wet lab or computational skills (e.g. bioreactor scale-up, Western blotting, molecular cloning)..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsApplying(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0B2A5B] hover:bg-blue-900 text-white font-bold rounded-lg shadow-xs"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* External Redirection Guard Modal */}
      {isRedirectModalOpen && targetRedirectJob && (() => {
        const destination = parseApplicationDestination(targetRedirectJob);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                    <ExternalLink className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      External Application Notice
                    </h3>
                    <p className="text-xs text-slate-500">Leaving BIO-INEXA for Employer Portal</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsRedirectModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Destination Preview Card */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Employer Destination:</span>
                  <span className="font-mono text-xs font-bold text-[#0B2A5B] dark:text-sky-300">
                    {destination.domain}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Full Destination URL:</span>
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-400 truncate max-w-[260px]">
                    {targetRedirectJob.applicationUrl}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Verification Status:</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    targetRedirectJob.verificationStatus === 'Verified'
                      ? 'text-emerald-700 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300'
                      : 'text-amber-700 bg-amber-100 dark:bg-amber-950/60 border border-amber-300'
                  }`}>
                    {targetRedirectJob.verificationStatus}
                  </span>
                </div>
              </div>

              {/* Security Warning If Suspicious */}
              {destination.isSuspicious && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">Caution: Destination Advisory</strong>
                    <span>{destination.warning}</span>
                  </div>
                </div>
              )}

              {/* Legal & Anti-Fraud Notice */}
              <div className="p-3 bg-blue-50/60 dark:bg-slate-800/80 rounded-xl border border-blue-100 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                  <Lock className="w-3.5 h-3.5 text-teal-600" />
                  <span>Applicant Protection Guarantee</span>
                </div>
                <ul className="space-y-1 text-xs list-disc list-inside">
                  <li>Never pay fees for applications, exams, or interview scheduling. BIO-INEXA never collects hiring charges.</li>
                  <li>BIO-INEXA is an independent platform and does not guarantee interview selection or hiring outcomes.</li>
                  <li>Verify all communications match the official employer domain ({destination.domain}).</li>
                </ul>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRedirectModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <a
                  href={targetRedirectJob.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleConfirmRedirect}
                  className="px-5 py-2 text-xs font-bold bg-[#0B2A5B] hover:bg-blue-900 text-white rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Proceed to Employer Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Report Modal */}
      {isReporting && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Report Job Listing
              </h3>
              <button onClick={() => setIsReporting(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Reporting: <strong>{selectedJob.title}</strong> at {selectedJob.company}
            </p>
            <form onSubmit={handleReportSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reason for Report
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                >
                  <option value="Expired">Position has expired / Closed</option>
                  <option value="Broken Link">Application portal link is broken or unavailable</option>
                  <option value="Demanded Application Fee">Demanded application or interview fee (Illegal)</option>
                  <option value="Incorrect Information">Inaccurate eligibility / salary details</option>
                  <option value="Spam">Spam or fraudulent recruiter identity</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Additional Context (Optional)
                </label>
                <textarea
                  rows={3}
                  value={reportNote}
                  onChange={(e) => setReportNote(e.target.value)}
                  placeholder="Provide any details (e.g. error message encountered, email demanding payment)..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReporting(false)}
                  className="px-3 py-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReport}
                  className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-semibold rounded cursor-pointer"
                >
                  {isSubmittingReport ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
