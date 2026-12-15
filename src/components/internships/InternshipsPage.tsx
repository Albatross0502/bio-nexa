import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Internship } from '../../types';
import { bionexaApi, PublicInternship } from '../../services/api/bionexaApiClient';
import {
  INTERNSHIP_CATEGORIES,
  INTERNSHIP_MODES,
  classifyInternshipCompensation,
  extractInternshipLocations,
  filterInternships,
  getInternshipDaysRemaining,
  isInternshipDeadlineExpired,
  sortInternshipsByUpcomingDeadline,
  validateInternshipApplicationUrl,
  validateInternshipSubmissionPayload,
  type InternshipCompensationFilter
} from '../../services/internships/internshipHelpers';
import {
  Search,
  MapPin,
  GraduationCap,
  Bookmark,
  Share2,
  Calendar,
  CheckCircle2,
  Building2,
  X,
  ExternalLink,
  ShieldCheck,
  Clock,
  AlertTriangle,
  Plus,
  RefreshCw,
  Globe,
  RotateCcw,
  ArrowUpDown,
  Download,
} from 'lucide-react';
import {
  INTERNSHIP_DIRECTORY_PDF_2027_URL,
  PDF_2027_APPLICATION_STRATEGY,
  PDF_2027_DOCUMENTS_CHECKLIST,
  PDF_2027_ELIGIBILITY_CAUTIONS,
  PDF_2027_INDIA_INSTITUTE_ROUTES,
  PDF_2027_INDIAN_PORTALS,
  PDF_2027_OFFICIAL_SOURCE_LINKS,
  PDF_2027_RESEARCH_INTEREST_TRACKS,
  PDF_2027_SUMMER_CALENDAR,
} from '../../data/internshipsDirectoryPdf2027';
import {
  Badge,
  Button,
  CountryFlagBadge,
  EmptyState,
  ErrorState,
  SearchField,
  mapVerificationToBadgeVariant,
} from '../ui';
import {
  extractUniqueCountries,
  formatCountryWithFlag,
  resolveCountryFlag,
} from '../../utils/countryFlags';
import {
  extractUniqueDurations,
  matchesDurationFilter,
  sortInternships,
  type InternshipSortOption,
} from '../../services/opportunities/opportunitySortHelpers';

function mapPublicInternship(item: PublicInternship): Internship {
  const mode = (
    item.mode === 'Hybrid' || item.workMode === 'Hybrid'
      ? 'Hybrid'
      : item.mode === 'Remote / Dry Lab' || item.workMode === 'Remote / Dry Lab'
        ? 'Remote / Dry Lab'
        : 'On-site Lab'
  ) as Internship['mode'];

  const category = (
    item.category === 'Summer Fellowship' ||
    item.category === 'Industrial R&D' ||
    item.category === 'Academic Dissertation' ||
    item.category === 'Clinical Research'
      ? item.category
      : 'Industrial R&D'
  ) as Internship['category'];

  const expired =
    Boolean(item.isExpired) ||
    item.verificationStatus === 'Expired' ||
    item.isActive === false ||
    isInternshipDeadlineExpired(item.deadline);

  return {
    id: item.id,
    slug: item.slug || item.id,
    title: item.title,
    organization: item.organization,
    location: item.location,
    mode,
    stipend: item.stipend,
    duration: item.duration,
    deadline: item.deadline || 'Not Specified',
    category,
    eligibility: item.eligibility,
    description: item.description,
    learningOutcomes: item.learningOutcomes || [],
    skillsRequired: item.skillsRequired || [],
    source: {
      name: item.source?.name || item.sourceName || 'Official Fellowship Portal',
      url: item.source?.url || item.sourceUrl || item.applicationUrl || '',
      isExternal: true
    },
    applicationUrl: item.applicationUrl || item.source?.url || item.sourceUrl || '',
    featured: Boolean(item.featured),
    verificationStatus: (expired
      ? 'Expired'
      : item.verificationStatus || 'Pending Verification') as Internship['verificationStatus'],
    verificationNotes: item.verificationNotes || '',
    lastVerificationDate: item.lastVerificationDate || '',
    isVerified: !expired && Boolean(item.isVerified ?? item.verificationStatus === 'Verified'),
    isApproved: Boolean(item.isApproved ?? true),
    isActive: !expired && Boolean(item.isActive ?? true),
    isExpired: expired,
    compensationType: item.compensationType || classifyInternshipCompensation(item.stipend)
  };
}

interface SubmissionFormState {
  title: string;
  organization: string;
  category: string;
  mode: string;
  location: string;
  stipend: string;
  duration: string;
  deadline: string;
  eligibility: string;
  applicationUrl: string;
  sourceName: string;
  description: string;
  skillsRequired: string;
  learningOutcomes: string;
}

const INITIAL_SUBMISSION_FORM: SubmissionFormState = {
  title: '',
  organization: '',
  category: 'Summer Fellowship',
  mode: 'On-site Lab',
  location: '',
  stipend: '',
  duration: '',
  deadline: '',
  eligibility: '',
  applicationUrl: '',
  sourceName: '',
  description: '',
  skillsRequired: '',
  learningOutcomes: ''
};

export const InternshipsPage: React.FC = () => {
  const { isItemSaved, toggleSaveItem, recordExternalApplicationRedirect, addToast } = useApp();

  const [records, setRecords] = useState<Internship[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedQualification, setSelectedQualification] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedCompensation, setSelectedCompensation] = useState<InternshipCompensationFilter>('all');
  const [selectedMode, setSelectedMode] = useState<string>('all');
  const [selectedDuration, setSelectedDuration] = useState<string>('all');
  const [sortBy, setSortBy] = useState<InternshipSortOption>('deadline');
  const [showExpired, setShowExpired] = useState<boolean>(false);
  const INTERNSHIPS_PAGE_SIZE = 12;
  const [visibleCount, setVisibleCount] = useState<number>(INTERNSHIPS_PAGE_SIZE);

  const [selectedIntern, setSelectedIntern] = useState<Internship | null>(null);

  // Submit Internship Modal state
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [submissionForm, setSubmissionForm] = useState<SubmissionFormState>(INITIAL_SUBMISSION_FORM);
  const [submissionErrors, setSubmissionErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionReceipt, setSubmissionReceipt] = useState<{ title: string; message: string } | null>(null);

  const fetchInternships = useCallback(async (includeExpiredFlag: boolean) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const apiRows = await bionexaApi.getInternships({
        includeExpired: includeExpiredFlag,
        limit: 100
      });
      const mapped = apiRows.map(mapPublicInternship);
      setRecords(mapped);
    } catch (err: any) {
      setRecords([]);
      setLoadError(err?.message || 'Unable to reach the internship registry backend.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInternships(showExpired);
  }, [fetchInternships, showExpired]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get('q');
    const idParam = params.get('id');
    if (qParam) setSearchTerm(qParam);
    if (idParam && records.length > 0) {
      const match = records.find((i) => i.id === idParam);
      if (match) setSelectedIntern(match);
    }
  }, [records]);

  const countryOptions = useMemo(
    () => extractUniqueCountries(records, (item) => ({ location: item.location })),
    [records]
  );
  const locationOptions = useMemo(() => extractInternshipLocations(records), [records]);
  const durationOptions = useMemo(() => extractUniqueDurations(records), [records]);

  const filteredInternships = useMemo(() => {
    const filtered = filterInternships(records, {
      search: searchTerm,
      category: selectedCategory,
      location: selectedLocation,
      compensation: selectedCompensation,
      mode: selectedMode,
      includeExpired: showExpired
    })
      .filter((item) => matchesDurationFilter(item.duration, selectedDuration))
      .filter((item) => {
        if (selectedCountry !== 'all') {
          const resolved = resolveCountryFlag(undefined, item.location);
          if (resolved.country.toLowerCase() !== selectedCountry.toLowerCase()) return false;
        }
        if (selectedQualification !== 'all') {
          const elig = `${item.eligibility || ''} ${item.title || ''} ${item.description || ''}`.toLowerCase();
          if (selectedQualification === 'UG') {
            if (!/\b(ug|undergraduate|b\.?sc|b\.?tech|bachelor|2nd year|3rd year)\b/i.test(elig)) return false;
          } else if (selectedQualification === 'PG') {
            if (!/\b(pg|postgraduate|m\.?sc|m\.?tech|master|graduate)\b/i.test(elig)) return false;
          } else if (selectedQualification === 'PhD') {
            if (!/\b(ph\.?d|doctoral|research scholar|postdoc)\b/i.test(elig)) return false;
          }
        }
        return true;
      });
    if (sortBy === 'deadline') {
      return sortInternshipsByUpcomingDeadline(filtered);
    }
    return sortInternships(filtered, sortBy);
  }, [records, searchTerm, selectedCountry, selectedQualification, selectedCategory, selectedLocation, selectedCompensation, selectedMode, selectedDuration, showExpired, sortBy]);

  useEffect(() => {
    setVisibleCount(INTERNSHIPS_PAGE_SIZE);
  }, [searchTerm, selectedCountry, selectedQualification, selectedCategory, selectedLocation, selectedCompensation, selectedMode, selectedDuration, showExpired, sortBy]);

  const displayedInternships = useMemo(
    () => filteredInternships.slice(0, visibleCount),
    [filteredInternships, visibleCount]
  );

  // Keep selectedIntern synchronized with currently filtered list
  useEffect(() => {
    if (filteredInternships.length === 0) {
      setSelectedIntern(null);
      return;
    }
    if (!selectedIntern || !filteredInternships.some((item) => item.id === selectedIntern.id)) {
      setSelectedIntern(filteredInternships[0]);
    }
  }, [filteredInternships, selectedIntern]);

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    selectedCountry !== 'all' ||
    selectedQualification !== 'all' ||
    selectedCategory !== 'all' ||
    selectedLocation !== 'all' ||
    selectedCompensation !== 'all' ||
    selectedMode !== 'all' ||
    selectedDuration !== 'all' ||
    showExpired;

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCountry('all');
    setSelectedQualification('all');
    setSelectedCategory('all');
    setSelectedLocation('all');
    setSelectedCompensation('all');
    setSelectedMode('all');
    setSelectedDuration('all');
    setShowExpired(false);
    setVisibleCount(INTERNSHIPS_PAGE_SIZE);
  };

  const handleShare = (intern: Internship) => {
    const url = `${window.location.origin}/internships?id=${intern.id}`;
    navigator.clipboard?.writeText(url);
    addToast('Internship link copied to clipboard!', 'info');
  };

  const openSubmitModal = () => {
    setSubmissionErrors([]);
    setSubmissionReceipt(null);
    setIsSubmitModalOpen(true);
  };

  const handleSubmissionChange = (field: keyof SubmissionFormState, value: string) => {
    setSubmissionForm((prev) => ({ ...prev, [field]: value }));
    if (submissionErrors.length > 0) setSubmissionErrors([]);
  };

  const handleSubmitInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionErrors([]);

    const payload = {
      title: submissionForm.title,
      organization: submissionForm.organization,
      category: submissionForm.category,
      mode: submissionForm.mode,
      location: submissionForm.location,
      stipend: submissionForm.stipend.trim() || 'Unpaid',
      duration: submissionForm.duration,
      deadline: submissionForm.deadline,
      eligibility: submissionForm.eligibility,
      applicationUrl: submissionForm.applicationUrl,
      sourceName: submissionForm.sourceName,
      description: submissionForm.description,
      skillsRequired: submissionForm.skillsRequired
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      learningOutcomes: submissionForm.learningOutcomes
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    };

    const validation = validateInternshipSubmissionPayload(payload);
    if (!validation.valid) {
      setSubmissionErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await bionexaApi.submitInternship(payload);
      setSubmissionReceipt({
        title: submissionForm.title.trim(),
        message:
          response.message ||
          'Internship submitted with Pending Verification status. It will appear publicly only after editorial approval.'
      });
      setSubmissionForm(INITIAL_SUBMISSION_FORM);
      addToast('Internship submitted for editorial verification.', 'success');
    } catch (err: any) {
      const msg = err?.message || 'Unable to submit internship at this time.';
      setSubmissionErrors([msg]);
      addToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderVerificationBadge = (intern: Internship) => {
    const expired = Boolean(intern.isExpired) || intern.verificationStatus === 'Expired' || intern.isActive === false;
    if (expired) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
          <Clock className="w-3 h-3" />
          <span>Expired</span>
        </span>
      );
    }
    if (intern.verificationStatus === 'Verified' && intern.isVerified) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
          <ShieldCheck className="w-3 h-3" />
          <span>Verified</span>
        </span>
      );
    }
    if (intern.verificationStatus === 'Link Unavailable') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
          <AlertTriangle className="w-3 h-3" />
          <span>Link Unavailable</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
        <Clock className="w-3 h-3" />
        <span>{intern.verificationStatus || 'Pending Verification'}</span>
      </span>
    );
  };

  const getDeadlineSummary = (intern: Internship) => {
    const expired = Boolean(intern.isExpired) || intern.verificationStatus === 'Expired' || intern.isActive === false;
    if (expired) {
      return {
        label: 'Deadline Passed · Closed',
        tone: 'text-rose-700 dark:text-rose-300',
        isClosed: true
      };
    }
    const daysLeft = getInternshipDaysRemaining(intern.deadline);
    if (daysLeft === null) {
      const isExplicitRolling = /rolling/i.test(intern.deadline || '');
      return {
        label: isExplicitRolling ? 'Rolling Applications Open' : 'Deadline Not Specified',
        tone: isExplicitRolling ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400',
        isClosed: false
      };
    }
    if (daysLeft <= 0) {
      return {
        label: 'Deadline Passed · Closed',
        tone: 'text-rose-700 dark:text-rose-300',
        isClosed: true
      };
    }
    if (daysLeft <= 14) {
      return {
        label: `Closing Soon · ${daysLeft} day${daysLeft === 1 ? '' : 's'} left`,
        tone: 'text-amber-700 dark:text-amber-400',
        isClosed: false
      };
    }
    return {
      label: `Open · ${daysLeft} days remaining`,
      tone: 'text-emerald-700 dark:text-emerald-400',
      isClosed: false
    };
  };

  const selectedUrlCheck = selectedIntern
    ? validateInternshipApplicationUrl(selectedIntern.applicationUrl || selectedIntern.source.url)
    : null;
  const selectedDeadlineInfo = selectedIntern ? getDeadlineSummary(selectedIntern) : null;
  const selectedCanApply = Boolean(
    selectedIntern &&
      selectedUrlCheck?.valid &&
      !selectedDeadlineInfo?.isClosed &&
      selectedIntern.verificationStatus !== 'Link Unavailable' &&
      selectedIntern.verificationStatus !== 'Rejected'
  );

  return (
    <div className="bio-container py-7 sm:py-9 space-y-6">
      {/* Header */}
      <div className="border-b border-[#E3EAF1] dark:border-[#1E334D] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F7A6E] dark:text-[#66DCCB]">
            BIO-INEXA Research &amp; Industrial Training
          </p>
          <h1 className="bio-h1 text-[#071D38] dark:text-white">
            Biotechnology Internships &amp; Research Fellowships
          </h1>
          <p className="text-sm text-[#5A6B82] dark:text-slate-400 max-w-2xl leading-relaxed">
            Verified summer research programs, national academy fellowships, and biopharma industrial training with official application portals.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={openSubmitModal}
          leadingIcon={<Plus className="w-4 h-4" />}
          className="shrink-0"
        >
          Submit Internship
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white dark:bg-[#0D1B2E] p-4 sm:p-5 rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <SearchField
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search by program, institution (e.g. IISc, NCBS, Biocon), eligibility, or technique..."
            ariaLabel="Search internships"
            className="flex-1"
          />
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="internships-sort-select" className="text-xs font-semibold text-[#5A6B82] dark:text-slate-400 inline-flex items-center gap-1 whitespace-nowrap">
              <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sort:</span>
            </label>
            <select
              id="internships-sort-select"
              aria-label="Sort internships"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as InternshipSortOption)}
              className="min-h-[44px] px-3 py-2 text-xs font-semibold bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
            >
              <option value="deadline">Upcoming Deadline</option>
              <option value="stipend">Highest Stipend</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <select
            aria-label="Filter internships by country"
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="min-h-[40px] px-3 py-2 bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
          >
            <option value="all">All Countries</option>
            {countryOptions.map((country) => (
              <option key={country} value={country}>
                {formatCountryWithFlag(country)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter internships by qualification"
            value={selectedQualification}
            onChange={(e) => setSelectedQualification(e.target.value)}
            className="min-h-[40px] px-3 py-2 bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
          >
            <option value="all">All Qualifications</option>
            <option value="UG">Undergraduate (B.Sc / B.Tech)</option>
            <option value="PG">Postgraduate (M.Sc / M.Tech)</option>
            <option value="PhD">Ph.D / Research Scholar</option>
          </select>

          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="min-h-[40px] px-3 py-2 bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
          >
            <option value="all">All Internship Types</option>
            {INTERNSHIP_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by location"
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="min-h-[40px] px-3 py-2 bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] max-w-[200px] cursor-pointer"
          >
            <option value="all">All Locations</option>
            {locationOptions.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          {durationOptions.length > 0 && (
            <select
              aria-label="Filter by duration"
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(e.target.value)}
              className="min-h-[40px] px-3 py-2 bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] max-w-[180px] cursor-pointer"
            >
              <option value="all">All Durations</option>
              {durationOptions.map((dur) => (
                <option key={dur} value={dur}>
                  {dur}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Filter by stipend"
            value={selectedCompensation}
            onChange={(e) => setSelectedCompensation(e.target.value as InternshipCompensationFilter)}
            className="min-h-[40px] px-3 py-2 bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
          >
            <option value="all">Paid &amp; Unpaid</option>
            <option value="paid">Paid / Stipend</option>
            <option value="unpaid">Unpaid / Volunteer</option>
          </select>

          <select
            aria-label="Filter by work mode"
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value)}
            className="min-h-[40px] px-3 py-2 bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
          >
            <option value="all">All Modes</option>
            <option value="On-site Lab">On-site Wet Lab</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Remote / Dry Lab">Remote / Dry Lab</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#E3EAF1] dark:border-[#1E334D] text-xs">
          <label className="inline-flex items-center gap-2 text-[#47586E] dark:text-slate-300 font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showExpired}
              onChange={(e) => setShowExpired(e.target.checked)}
              className="rounded border-[#CBD8E4] text-[#0F7A6E] focus:ring-[#26B7A5]"
            />
            <span>Include expired internships</span>
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-[#0F7A6E] dark:text-[#66DCCB] hover:underline font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Error State */}
      {loadError && (
        <ErrorState
          title="Unable to reach the internship registry"
          description={loadError}
          retryLabel="Retry"
          onRetry={() => fetchInternships(showExpired)}
        />
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Listings column */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="flex items-center justify-between text-xs text-[#5A6B82] dark:text-slate-400 pb-1">
            <span>
              Showing <strong className="text-[#071D38] dark:text-white bio-mono">{displayedInternships.length}</strong> of{' '}
              <strong className="text-[#071D38] dark:text-white bio-mono">{filteredInternships.length}</strong>{' '}
              {filteredInternships.length === 1 ? 'opportunity' : 'opportunities'}
            </span>
            <span className="font-medium">
              {sortBy === 'stipend' ? 'Highest Stipend' : sortBy === 'title' ? 'Title (A–Z)' : 'Upcoming Deadline'}
            </span>
          </div>

          {isLoading ? (
            <div className="space-y-3" aria-busy="true">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] bg-white dark:bg-[#0D1B2E] animate-pulse space-y-3"
                >
                  <div className="h-3 w-32 bg-[#E3EAF1] dark:bg-[#1E334D] rounded" />
                  <div className="h-4 w-3/4 bg-[#E3EAF1] dark:bg-[#1E334D] rounded" />
                  <div className="h-3 w-1/2 bg-[#E3EAF1] dark:bg-[#1E334D] rounded" />
                </div>
              ))}
            </div>
          ) : filteredInternships.length === 0 ? (
            <EmptyState
              title="No verified internships match your current filters"
              description={
                records.length === 0
                  ? 'No approved internships are currently published in the registry. Check back soon or submit a verified fellowship for review.'
                  : 'Try adjusting your research area, location, duration, stipend, or work mode filters.'
              }
              actionLabel={hasActiveFilters ? 'Clear All Filters' : undefined}
              onAction={hasActiveFilters ? resetFilters : undefined}
            />
          ) : (
            <>
              {displayedInternships.map((intern) => {
                const isSelected = selectedIntern?.id === intern.id;
                const compType = intern.compensationType || classifyInternshipCompensation(intern.stipend);
                const urlCheck = validateInternshipApplicationUrl(intern.applicationUrl || intern.source.url);
                const deadlineInfo = getDeadlineSummary(intern);
                const canApply =
                  urlCheck.valid &&
                  !deadlineInfo.isClosed &&
                  intern.verificationStatus !== 'Link Unavailable' &&
                  intern.verificationStatus !== 'Rejected';

                return (
                  <article
                    key={intern.id}
                    onClick={() => setSelectedIntern(intern)}
                    className={`p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all space-y-3 ${
                      isSelected
                        ? 'border-[#0F7A6E] bg-[#F7FAFD] dark:bg-[#12243B] shadow-sm ring-1 ring-[#26B7A5]/30'
                        : 'border-[#E3EAF1] dark:border-[#1E334D] bg-white dark:bg-[#0D1B2E] hover:border-[#26B7A5]/60 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="info">
                          <CountryFlagBadge location={intern.location} compact />
                        </Badge>
                        <Badge variant="verified">{intern.category}</Badge>
                        <Badge variant="neutral">{intern.mode}</Badge>
                      </div>
                      <Badge
                        variant={
                          mapVerificationToBadgeVariant(
                            deadlineInfo.isClosed ? 'Expired' : intern.verificationStatus
                          ).variant
                        }
                      >
                        {deadlineInfo.isClosed ? 'Expired' : intern.verificationStatus || 'Pending'}
                      </Badge>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                        {intern.organization}
                      </p>
                      <h2 className="text-base font-bold text-[#071D38] dark:text-white leading-snug mt-0.5">
                        {intern.title}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5A6B82] dark:text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{intern.location}</span>
                      </span>
                      {intern.duration && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{intern.duration}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="bio-mono font-bold text-[#0F7A6E] dark:text-[#66DCCB]">
                        {intern.stipend || (compType === 'paid' ? 'Paid' : 'Unpaid')}
                      </span>
                    </div>

                    {intern.eligibility && (
                      <p className="text-xs text-[#47586E] dark:text-slate-300 line-clamp-2 leading-relaxed">
                        <strong className="text-[#13243B] dark:text-slate-200">Eligibility:</strong> {intern.eligibility}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6B82] dark:text-slate-400 pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          Deadline:{' '}
                          <strong className={deadlineInfo.isClosed ? 'text-[#BE123C] dark:text-rose-400' : 'text-[#13243B] dark:text-slate-200'}>
                            {intern.deadline}
                          </strong>
                        </span>
                      </span>
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedIntern(intern);
                            if (window.innerWidth < 1024) {
                              window.scrollTo({ top: 380, behavior: 'smooth' });
                            }
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-[#071D38] dark:text-slate-200 border border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#0F7A6E] rounded-lg transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                        {canApply ? (
                          <a
                            href={urlCheck.normalizedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1"
                          >
                            <span>Apply</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="px-2.5 py-1.5 bg-[#F0F6FA] dark:bg-[#12243B] text-[#5A6B82] dark:text-slate-500 text-xs font-semibold rounded-lg">
                            {deadlineInfo.isClosed ? 'Closed' : 'Unavailable'}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
              {filteredInternships.length > visibleCount && (
                <div className="pt-2 flex justify-center">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setVisibleCount((prev) => prev + INTERNSHIPS_PAGE_SIZE)}
                  >
                    Load more internships ({filteredInternships.length - visibleCount} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Detail column */}
        <div className="lg:col-span-7 lg:sticky lg:top-20">
          {selectedIntern ? (
            <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-6 space-y-6 shadow-xs">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E3EAF1] dark:border-[#1E334D]">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                    <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{selectedIntern.organization}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#5A6B82] dark:text-slate-400">{selectedIntern.category}</span>
                    {renderVerificationBadge(selectedIntern)}
                  </div>
                  <h2 className="text-xl font-bold text-[#071D38] dark:text-white leading-snug">
                    {selectedIntern.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#47586E] dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <CountryFlagBadge location={selectedIntern.location} compact />
                      <span aria-hidden="true">·</span>
                      <span>{selectedIntern.location}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Mode: <strong className="text-[#071D38] dark:text-white">{selectedIntern.mode}</strong>
                    </span>
                    {selectedIntern.duration && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          Duration: <strong className="text-[#071D38] dark:text-white">{selectedIntern.duration}</strong>
                        </span>
                      </>
                    )}
                    {selectedIntern.stipend && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="bio-mono text-[#0F7A6E] dark:text-[#66DCCB] font-bold">
                          {selectedIntern.stipend}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Save ${selectedIntern.title}`}
                    onClick={() =>
                      toggleSaveItem(selectedIntern.id, selectedIntern.title, {
                        itemType: 'internship',
                        organization: selectedIntern.organization,
                        location: selectedIntern.location,
                        url: `/internships?id=${selectedIntern.id}`,
                        metadata: {
                          duration: selectedIntern.duration || '',
                          stipend: selectedIntern.stipend || '',
                        },
                      })
                    }
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                      isItemSaved(selectedIntern.id)
                        ? 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A] dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300'
                        : 'text-[#5A6B82] hover:text-[#071D38] dark:hover:text-white border-[#CBD8E4] dark:border-[#2B4566]'
                    }`}
                    title={isItemSaved(selectedIntern.id) ? 'Saved Internship' : 'Save Internship'}
                  >
                    <Bookmark className="w-4 h-4" fill={isItemSaved(selectedIntern.id) ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Share ${selectedIntern.title}`}
                    onClick={() => handleShare(selectedIntern)}
                    className="p-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] text-[#5A6B82] hover:text-[#071D38] dark:hover:text-white transition-colors cursor-pointer"
                    title="Copy Internship Link"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Action & Deadline Banner */}
              <div
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border ${
                  selectedCanApply
                    ? 'bg-[#F0FAF8] dark:bg-teal-950/35 border-[#BDE7DF] dark:border-teal-800'
                    : 'bg-[#F7FAFD] dark:bg-[#12243B] border-[#E3EAF1] dark:border-[#1E334D]'
                }`}
              >
                <div className="space-y-1 text-xs">
                  <div className="text-[#47586E] dark:text-slate-300">
                    Application Deadline:{' '}
                    <strong className="bio-mono text-[#071D38] dark:text-white">{selectedIntern.deadline}</strong>
                  </div>
                  {selectedDeadlineInfo && (
                    <div className={`inline-flex items-center gap-1 font-semibold ${selectedDeadlineInfo.tone}`}>
                      {selectedDeadlineInfo.isClosed ? (
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{selectedDeadlineInfo.label}</span>
                    </div>
                  )}
                </div>

                {selectedCanApply && selectedUrlCheck ? (
                  <a
                    href={selectedUrlCheck.normalizedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      recordExternalApplicationRedirect({
                        opportunityId: selectedIntern.id,
                        opportunityType: 'internship',
                        title: selectedIntern.title,
                        organization: selectedIntern.organization,
                        externalUrl: selectedUrlCheck.normalizedUrl,
                      })
                    }
                    className="px-5 py-2.5 bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-xs font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-1.5 shadow-xs shrink-0"
                  >
                    <span>Apply on Official Fellowship Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Button type="button" variant="secondary" size="sm" disabled>
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {selectedDeadlineInfo?.isClosed
                        ? 'Application Window Closed'
                        : 'Official Link Unavailable'}
                    </span>
                  </Button>
                )}
              </div>

              {/* Official Destination & Verification Audit */}
              <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] text-xs space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#071D38] dark:text-white inline-flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                    <span>Official Portal &amp; Next Steps</span>
                  </span>
                  {selectedIntern.lastVerificationDate && (
                    <span className="text-[11px] text-[#5A6B82] dark:text-slate-400">
                      Verified: {selectedIntern.lastVerificationDate.slice(0, 10)}
                    </span>
                  )}
                </div>
                <div className="text-[#47586E] dark:text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>
                    Destination domain:{' '}
                    <strong className="bio-mono text-[#071D38] dark:text-white">
                      {selectedUrlCheck?.valid ? selectedUrlCheck.domain : 'Link unavailable'}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Compensation:{' '}
                    <strong className="capitalize text-[#071D38] dark:text-white">
                      {selectedIntern.compensationType || classifyInternshipCompensation(selectedIntern.stipend)}
                    </strong>
                  </span>
                </div>
                <p className="text-[11px] text-[#5A6B82] dark:text-slate-400 leading-relaxed">
                  Review eligibility below, prepare your academic transcript/CV, and submit directly on the host institution&apos;s portal. BIO-INEXA never charges application fees.
                </p>
              </div>

              {/* Eligibility */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400 mb-1.5">
                  Eligibility Criteria
                </h3>
                <p className="text-sm text-[#13243B] dark:text-slate-200 bg-[#F7FAFD] dark:bg-[#12243B] p-3.5 rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] leading-relaxed">
                  {selectedIntern.eligibility}
                </p>
              </div>

              {/* Overview */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400 mb-2">
                  Program Description &amp; Scope
                </h3>
                <p className="text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
                  {selectedIntern.description}
                </p>
              </div>

              {/* Learning Outcomes */}
              {selectedIntern.learningOutcomes.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400 mb-2">
                    Hands-on Learning Outcomes
                  </h3>
                  <ul className="space-y-2 text-sm text-[#47586E] dark:text-slate-300">
                    {selectedIntern.learningOutcomes.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0F7A6E] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Skills required */}
              {selectedIntern.skillsRequired.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400 mb-2">
                    Preferred Foundation
                  </h3>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {selectedIntern.skillsRequired.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] text-[#13243B] dark:text-slate-200 rounded-lg font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#E3EAF1] dark:border-[#1E334D] text-xs text-[#5A6B82] dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Source: <strong className="text-[#071D38] dark:text-slate-200">{selectedIntern.source.name}</strong>
                </span>
                {selectedUrlCheck?.valid && (
                  <a
                    href={selectedUrlCheck.normalizedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-[#0F7A6E] dark:text-[#66DCCB] font-semibold inline-flex items-center gap-1"
                  >
                    <span>Official Fellowship Portal</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-[#0D1B2E] rounded-2xl border border-dashed border-[#CBD8E4] dark:border-[#2B4566] text-[#5A6B82]">
              <GraduationCap className="w-8 h-8 mx-auto mb-2 text-[#94A3B8]" aria-hidden="true" />
              <p className="text-sm">Select an internship or summer fellowship to review eligibility, duration, and official portal details.</p>
            </div>
          )}
        </div>
      </div>

      {/* 2027 Biotechnology Internship Directory Reference Guide (PDF Data) */}
      <section className="pt-8 border-t border-[#E3EAF1] dark:border-[#1E334D] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F7A6E] dark:text-[#66DCCB]">
              Biotechnology Internship Directory · 2027 Planning Edition (Checked 14 Dec 2026)
            </p>
            <h2 className="text-xl font-bold text-[#071D38] dark:text-white">
              Institute Routes, Research Track Matcher &amp; Summer 2027 Planning Guide
            </h2>
            <p className="text-xs text-[#5A6B82] dark:text-slate-400 max-w-3xl">
              Consolidated guide combining Indian research institutes, international summer programmes, bioinformatics options, industry routes, eligibility cautions, application documents, and Summer 2027 timeline. Verify every call on its official page.
            </p>
          </div>
          <a
            href={INTERNSHIP_DIRECTORY_PDF_2027_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#071D38] hover:bg-[#0D2E57] text-white text-xs font-semibold rounded-xl transition-colors shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download 2027 Internship Directory PDF</span>
          </a>
        </div>

        {/* India Research Institute Routes to Monitor */}
        <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#071D38] dark:text-white">
              India — Research Institute Routes to Monitor
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {PDF_2027_INDIAN_PORTALS.map((portal) => (
                <a
                  key={portal.url}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline"
                >
                  <span>{portal.label}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {PDF_2027_INDIA_INSTITUTE_ROUTES.map((route) => (
              <div
                key={route.name}
                className="p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1.5 text-xs"
              >
                <div className="font-bold text-[#071D38] dark:text-white">{route.name}</div>
                <p className="text-[#47586E] dark:text-slate-300 leading-relaxed">{route.details}</p>
                {route.url && (
                  <a
                    href={route.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline pt-0.5"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Match Opportunities to Research Interests */}
        <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#071D38] dark:text-white">
            Match Opportunities to Research Interests
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {PDF_2027_RESEARCH_INTEREST_TRACKS.map((item) => (
              <div
                key={item.track}
                className="p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1"
              >
                <div className="font-bold text-[#0F7A6E] dark:text-[#66DCCB]">{item.track}</div>
                <div className="text-[#13243B] dark:text-slate-200">{item.targets}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Documents Checklist & Application Strategy */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-[#071D38] dark:text-white">Documents Checklist</h3>
            <ul className="space-y-2 text-[#47586E] dark:text-slate-300">
              {PDF_2027_DOCUMENTS_CHECKLIST.map((doc) => (
                <li key={doc} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0F7A6E] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-[#071D38] dark:text-white">Application Strategy</h3>
            <ul className="space-y-2 text-[#47586E] dark:text-slate-300">
              {PDF_2027_APPLICATION_STRATEGY.map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0F7A6E] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Suggested Calendar for Summer 2027 */}
        <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#071D38] dark:text-white">
            Suggested Calendar for Summer 2027
          </h3>
          <div className="overflow-x-auto border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E3EAF1] dark:border-[#1E334D] bg-[#F7FAFD] dark:bg-[#12243B] text-[#5A6B82] dark:text-slate-400">
                  <th className="py-2.5 px-4 font-semibold">Period</th>
                  <th className="py-2.5 px-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAF1] dark:divide-[#1E334D]">
                {PDF_2027_SUMMER_CALENDAR.map((row) => (
                  <tr key={row.period}>
                    <td className="py-2.5 px-4 font-mono font-bold text-[#071D38] dark:text-white whitespace-nowrap">
                      {row.period}
                    </td>
                    <td className="py-2.5 px-4 text-[#47586E] dark:text-slate-300">{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Eligibility Cautions & Official Source Links */}
        <div className="bg-amber-50/70 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-900/60 p-5 space-y-3 text-xs text-amber-950 dark:text-amber-200">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
            <span>Eligibility Cautions &amp; Official Source Links</span>
          </div>
          <ul className="list-disc pl-5 space-y-1">
            {PDF_2027_ELIGIBILITY_CAUTIONS.map((caution) => (
              <li key={caution}>{caution}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 pt-2">
            {PDF_2027_OFFICIAL_SOURCE_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#0D1B2E] border border-amber-200 dark:border-amber-800 text-[#071D38] dark:text-slate-200 hover:border-[#0F7A6E] font-medium"
              >
                <span>{link.label}</span>
                <ExternalLink className="w-3 h-3 text-[#0F7A6E]" aria-hidden="true" />
              </a>
            ))}
          </div>
          <p className="text-[11px] pt-1">
            <strong>Final reminder:</strong> This is a consolidated directory, not a guarantee that every listed organisation has a vacancy open now. Contact programme offices when eligibility or funding is unclear.
          </p>
        </div>
      </section>

      {/* Submit Internship for Admin Verification Modal */}
      {isSubmitModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-internship-title"
        >
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                  Community &amp; Institutional Submission
                </span>
                <h3 id="submit-internship-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Submit a Biotechnology Internship
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Submissions enter the admin moderation queue as <strong>Pending Verification</strong> and are published only after official URL verification.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close submission modal"
                onClick={() => setIsSubmitModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submissionReceipt ? (
              <div className="space-y-4 py-4">
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>Submission Received — Pending Verification</span>
                  </div>
                  <p className="text-xs text-emerald-800 dark:text-emerald-200 leading-relaxed">
                    <strong>{submissionReceipt.title}</strong> has been queued for editorial review. {submissionReceipt.message}
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSubmissionReceipt(null)}
                    className="px-4 py-2 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 rounded-lg cursor-pointer"
                  >
                    Submit Another
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(false)}
                    className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitInternship} className="space-y-3.5 text-xs" noValidate>
                {submissionErrors.length > 0 && (
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 space-y-1">
                    {submissionErrors.map((err, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{err}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="intern-title" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Internship / Fellowship Title *
                    </label>
                    <input
                      id="intern-title"
                      type="text"
                      required
                      value={submissionForm.title}
                      onChange={(e) => handleSubmissionChange('title', e.target.value)}
                      placeholder="e.g. Summer Research Fellowship in Genomics"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="intern-org" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Host Institution / Organization *
                    </label>
                    <input
                      id="intern-org"
                      type="text"
                      required
                      value={submissionForm.organization}
                      onChange={(e) => handleSubmissionChange('organization', e.target.value)}
                      placeholder="e.g. CSIR-IGIB / IISc Bengaluru"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="intern-category" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Category *
                    </label>
                    <select
                      id="intern-category"
                      value={submissionForm.category}
                      onChange={(e) => handleSubmissionChange('category', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    >
                      {INTERNSHIP_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="intern-mode" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Work Mode *
                    </label>
                    <select
                      id="intern-mode"
                      value={submissionForm.mode}
                      onChange={(e) => handleSubmissionChange('mode', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    >
                      {INTERNSHIP_MODES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="intern-location" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Location *
                    </label>
                    <input
                      id="intern-location"
                      type="text"
                      required
                      value={submissionForm.location}
                      onChange={(e) => handleSubmissionChange('location', e.target.value)}
                      placeholder="e.g. Bengaluru, Karnataka"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="intern-stipend" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Stipend / Compensation *
                    </label>
                    <input
                      id="intern-stipend"
                      type="text"
                      required
                      value={submissionForm.stipend}
                      onChange={(e) => handleSubmissionChange('stipend', e.target.value)}
                      placeholder="e.g. ₹15,000 / month or Unpaid"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="intern-duration" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Duration *
                    </label>
                    <input
                      id="intern-duration"
                      type="text"
                      required
                      value={submissionForm.duration}
                      onChange={(e) => handleSubmissionChange('duration', e.target.value)}
                      placeholder="e.g. 8 Weeks or 6 Months"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="intern-deadline" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Application Deadline
                    </label>
                    <input
                      id="intern-deadline"
                      type="date"
                      value={submissionForm.deadline}
                      onChange={(e) => handleSubmissionChange('deadline', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="intern-url" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Official Application URL *
                    </label>
                    <input
                      id="intern-url"
                      type="url"
                      required
                      value={submissionForm.applicationUrl}
                      onChange={(e) => handleSubmissionChange('applicationUrl', e.target.value)}
                      placeholder="https://institute.res.in/fellowships/apply"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="intern-eligibility" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Eligibility Criteria *
                    </label>
                    <input
                      id="intern-eligibility"
                      type="text"
                      required
                      value={submissionForm.eligibility}
                      onChange={(e) => handleSubmissionChange('eligibility', e.target.value)}
                      placeholder="e.g. M.Sc / B.Tech Biotechnology students"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="intern-desc" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Program Description &amp; Scope *
                  </label>
                  <textarea
                    id="intern-desc"
                    rows={3}
                    required
                    value={submissionForm.description}
                    onChange={(e) => handleSubmissionChange('description', e.target.value)}
                    placeholder="Describe lab training modules, research theme, mentorship, and expected outcomes..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="intern-skills" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Preferred Skills (comma-separated)
                    </label>
                    <input
                      id="intern-skills"
                      type="text"
                      value={submissionForm.skillsRequired}
                      onChange={(e) => handleSubmissionChange('skillsRequired', e.target.value)}
                      placeholder="PCR, Python, Cell Culture"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="intern-source" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Official Source Name
                    </label>
                    <input
                      id="intern-source"
                      type="text"
                      value={submissionForm.sourceName}
                      onChange={(e) => handleSubmissionChange('sourceName', e.target.value)}
                      placeholder="e.g. CSIR-IGIB Official Portal"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-500 hover:to-sky-500 disabled:opacity-60 text-white font-bold rounded-lg shadow-xs cursor-pointer"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit for Verification'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
