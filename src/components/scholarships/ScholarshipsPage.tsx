import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  ExternalLink,
  RotateCcw,
  BookOpen,
  ClipboardCheck,
  ShieldCheck,
  ArrowRight,
  Download,
  Globe,
  Calendar,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  MASTERS_COURSES_ITEMS,
  SCHOLARSHIP_CURRENT_DATE_ALERT,
  SCHOLARSHIP_DISCLAIMER_TEXT,
  SCHOLARSHIP_DIRECTORY_ITEMS,
  SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  SCHOLARSHIP_FUNDING_TERMS_NOTE,
  SCHOLARSHIP_GUIDE_PDF_URL,
} from '../../data/scholarshipDirectoryData';
import {
  DEFAULT_SCHOLARSHIP_FILTERS,
  filterScholarships,
  getScholarshipBySlugOrId,
  getScholarshipFilterFacets,
  hasActiveScholarshipFilters,
} from '../../services/scholarships/scholarshipDirectoryEngine';
import {
  sortScholarships,
  type ScholarshipSortOption,
} from '../../services/opportunities/opportunitySortHelpers';
import type { ScholarshipFilterState } from '../../types/scholarshipDirectory';
import { MastersCoursesDirectorySection } from './MastersCoursesDirectorySection';
import { ApplicationGuidanceSection } from './ApplicationGuidanceSection';
import { Badge, Button, CountryFlagBadge, EmptyState, NoticeBanner, SearchField } from '../ui';
import { formatCountryWithFlag } from '../../utils/countryFlags';

const SCHOLARSHIP_SUBJECT_OPTIONS = [
  'Biotechnology',
  'Molecular Biology',
  'Bioinformatics',
  'Microbiology',
  'Life Sciences',
  'Genetics',
  'Biomedical Sciences',
] as const;

const SCHOLARSHIP_PROVIDER_TYPES = [
  { value: 'all', label: 'All Providers' },
  { value: 'government', label: 'Government / National Agency' },
  { value: 'international', label: 'International / Intergovernmental' },
  { value: 'university', label: 'University / Institutional' },
  { value: 'foundation', label: 'Foundation / Trust' },
] as const;

function classifyScholarshipProvider(name: string, overview: string, category: string): string {
  const haystack = `${name} ${overview}`.toLowerCase();
  if (/(erasmus|commonwealth|fulbright|chevening|daad|mext|csc|eiffel|swiss|stipendium|italy|maeci|taiwan|ireland|australia awards|global korea|gks)/i.test(haystack)) {
    return category === 'International Scholarships' ? 'international' : 'government';
  }
  if (/(foundation|trust|tata|inlaks|narotam|seksaria|wellcome|gates|rotary)/i.test(haystack)) {
    return 'foundation';
  }
  if (/(university|institute|college|school of)/i.test(haystack)) {
    return 'university';
  }
  return 'government';
}

export type ScholarshipHubSection = 'directory' | 'masters-courses' | 'guidance';

interface ScholarshipsPageProps {
  initialSection?: ScholarshipHubSection;
}

export const ScholarshipsPage: React.FC<ScholarshipsPageProps> = ({
  initialSection = 'directory',
}) => {
  const { isItemSaved, toggleSaveItem, currentPath, navigate } = useApp();

  const [activeSection, setActiveSection] = useState<ScholarshipHubSection>(initialSection);
  const [filters, setFilters] = useState<ScholarshipFilterState>(DEFAULT_SCHOLARSHIP_FILTERS);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [providerTypeFilter, setProviderTypeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<ScholarshipSortOption>('recommended');

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  // Sync URL query parameters (?country=, ?category=, ?q=, ?id=)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    if (idParam) {
      const matched = getScholarshipBySlugOrId(idParam);
      if (matched) {
        navigate(`/scholarships/${matched.slug}`);
        return;
      }
    }
    const countryParam = params.get('country');
    const categoryParam = params.get('category');
    const qParam = params.get('q');
    if (countryParam || categoryParam || qParam) {
      setFilters((prev) => ({
        ...prev,
        ...(countryParam ? { country: countryParam } : {}),
        ...(categoryParam ? { category: categoryParam } : {}),
        ...(qParam ? { search: qParam } : {}),
      }));
    }
  }, [currentPath, navigate]);

  const facets = useMemo(() => getScholarshipFilterFacets(SCHOLARSHIP_DIRECTORY_ITEMS), []);
  const filteredScholarships = useMemo(() => {
    let matched = filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, filters);
    if (subjectFilter !== 'all') {
      const needle = subjectFilter.toLowerCase();
      matched = matched.filter((s) => {
        const hay = `${s.name} ${s.overview} ${s.eligibleCourses || ''} ${s.eligibilitySummary}`.toLowerCase();
        return hay.includes(needle) || hay.includes('life science') || hay.includes('biotech') || hay.includes('all fields') || hay.includes('stem');
      });
    }
    if (providerTypeFilter !== 'all') {
      matched = matched.filter(
        (s) => classifyScholarshipProvider(s.name, s.overview, s.category) === providerTypeFilter
      );
    }
    return sortScholarships(matched, sortBy);
  }, [filters, subjectFilter, providerTypeFilter, sortBy]);

  const indianCount = useMemo(
    () => SCHOLARSHIP_DIRECTORY_ITEMS.filter((s) => s.category === 'Indian Scholarships').length,
    []
  );
  const internationalCount = useMemo(
    () =>
      SCHOLARSHIP_DIRECTORY_ITEMS.filter((s) => s.category === 'International Scholarships').length,
    []
  );

  const filtersActive =
    hasActiveScholarshipFilters(filters) ||
    subjectFilter !== 'all' ||
    providerTypeFilter !== 'all' ||
    sortBy !== 'recommended';

  const switchSection = (sec: ScholarshipHubSection) => {
    setActiveSection(sec);
    if (sec === 'directory') navigate('/scholarships');
    else if (sec === 'masters-courses') navigate('/scholarships/masters-courses');
    else navigate('/scholarships/guidance');
  };

  const resetFilters = () => {
    setFilters(DEFAULT_SCHOLARSHIP_FILTERS);
    setSubjectFilter('all');
    setProviderTypeFilter('all');
    setSortBy('recommended');
  };

  const getStatusBadgeVariant = (status: string): 'open' | 'expired' | 'pending' | 'info' => {
    if (status === 'Open (Check Entry Rules)' || status === 'Calls Appearing') {
      return 'open';
    }
    if (status === 'Closed (Monitor Next Cycle)') {
      return 'expired';
    }
    if (status === 'Varies by Region / Institution' || status === 'Check Official Portal') {
      return 'info';
    }
    return 'pending';
  };

  return (
    <div className="bio-container py-6 sm:py-8 pb-24 space-y-6">
      {/* Page Header */}
      <header className="border-b border-[#E3EAF1] dark:border-[#1E334D] pb-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#5A6B82] dark:text-slate-400">
              <span className="font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
                BIO-INEXA Education &amp; Funding Directory
              </span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
                <span>Information checked: {SCHOLARSHIP_DIRECTORY_LAST_VERIFIED}</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071D38] dark:text-white tracking-tight">
              Biotechnology Scholarships — India &amp; Abroad
            </h1>
            <p className="text-sm text-[#5A6B82] dark:text-slate-400 leading-relaxed">
              Verified Indian schemes, international scholarships across 15 destinations, biotechnology Master&apos;s course examples, eligibility guidance, interactive document checklist, and 2028 intake calendar.
            </p>
          </div>

          <a
            href={SCHOLARSHIP_GUIDE_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#0D1B2E] hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] text-xs font-semibold text-[#071D38] dark:text-slate-100 transition-colors shrink-0 min-h-[42px]"
          >
            <Download className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
            <span>Reference PDF Guide (7 Pages)</span>
          </a>
        </div>

        {/* 3 Primary Section Tabs */}
        <nav
          aria-label="Scholarship and higher education sections"
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          <button
            type="button"
            onClick={() => switchSection('directory')}
            aria-current={activeSection === 'directory' ? 'page' : undefined}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[42px] ${
              activeSection === 'directory'
                ? 'bg-[#071D38] text-white shadow-xs dark:bg-[#12385A]'
                : 'bg-[#F0F6FA] dark:bg-[#12243B] text-[#13243B] dark:text-slate-200 hover:bg-[#E3EAF1] dark:hover:bg-[#1A3352]'
            }`}
          >
            <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Scholarship Directory ({SCHOLARSHIP_DIRECTORY_ITEMS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => switchSection('masters-courses')}
            aria-current={activeSection === 'masters-courses' ? 'page' : undefined}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[42px] ${
              activeSection === 'masters-courses'
                ? 'bg-[#071D38] text-white shadow-xs dark:bg-[#12385A]'
                : 'bg-[#F0F6FA] dark:bg-[#12243B] text-[#13243B] dark:text-slate-200 hover:bg-[#E3EAF1] dark:hover:bg-[#1A3352]'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Master&apos;s Courses ({MASTERS_COURSES_ITEMS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => switchSection('guidance')}
            aria-current={activeSection === 'guidance' ? 'page' : undefined}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[42px] ${
              activeSection === 'guidance'
                ? 'bg-[#071D38] text-white shadow-xs dark:bg-[#12385A]'
                : 'bg-[#F0F6FA] dark:bg-[#12243B] text-[#13243B] dark:text-slate-200 hover:bg-[#E3EAF1] dark:hover:bg-[#1A3352]'
            }`}
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Application Guidance, Checklist &amp; 2028 Calendar</span>
          </button>
        </nav>
      </header>

      {/* SECTION 2: MASTER'S COURSES DIRECTORY */}
      {activeSection === 'masters-courses' && (
        <MastersCoursesDirectorySection
          onSelectScholarshipSlug={(slug) => navigate(`/scholarships/${slug}`)}
          onBrowseScholarshipsByCountry={(country) => {
            setFilters({ ...DEFAULT_SCHOLARSHIP_FILTERS, country });
            switchSection('directory');
          }}
        />
      )}

      {/* SECTION 3: APPLICATION GUIDANCE, CHECKLIST & CALENDAR */}
      {activeSection === 'guidance' && <ApplicationGuidanceSection />}

      {/* SECTION 1: SCHOLARSHIP DIRECTORY */}
      {activeSection === 'directory' && (
        <div className="space-y-6" data-testid="scholarship-directory-section">
          {/* Verification & Current Date Notice */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <NoticeBanner tone="info" title="Funding Terms" className="text-xs sm:text-sm">
              {SCHOLARSHIP_FUNDING_TERMS_NOTE}
            </NoticeBanner>
            <NoticeBanner tone="warning" title="Current Cycle Alert" className="text-xs sm:text-sm">
              {SCHOLARSHIP_CURRENT_DATE_ALERT}
            </NoticeBanner>
          </div>

          {/* Category Quick Selector */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter by scholarship category"
          >
            {[
              { value: 'all', label: `All Scholarships (${SCHOLARSHIP_DIRECTORY_ITEMS.length})` },
              { value: 'Indian Scholarships', label: `Indian Scholarships (${indianCount})` },
              {
                value: 'International Scholarships',
                label: `International Scholarships (${internationalCount})`,
              },
            ].map((tab) => {
              const active = filters.category === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      category: tab.value,
                      country:
                        tab.value === 'Indian Scholarships'
                          ? 'India'
                          : tab.value === 'all' ||
                              (prev.country === 'India' && tab.value === 'International Scholarships')
                            ? 'all'
                            : prev.country,
                    }))
                  }
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer min-h-[40px] ${
                    active
                      ? 'bg-[#0F7A6E] text-white shadow-xs'
                      : 'bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] text-[#13243B] dark:text-slate-200 hover:border-[#26B7A5]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search & All Combined Filters */}
          <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-4 sm:p-5 space-y-4 shadow-[0_1px_2px_rgba(7,29,56,0.04)]">
            {/* Search Input + Fully/Partially Funded Toggle */}
            <div className="flex flex-col lg:flex-row gap-3">
              <SearchField
                id="scholarship-search-input"
                value={filters.search}
                onChange={(val) => setFilters((prev) => ({ ...prev, search: val }))}
                placeholder="Search by scholarship name, country, or course (e.g. Erasmus, Italy, Bioinformatics, GAT-B)..."
                ariaLabel="Search by scholarship name, country, or course"
                className="flex-1"
              />

              <div
                className="flex items-center gap-1 p-1 rounded-xl bg-[#F0F6FA] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] shrink-0 self-start lg:self-auto"
                role="group"
                aria-label="Filter by funding coverage level"
              >
                {(
                  [
                    ['all', 'All Funding'],
                    ['fully_funded', 'Fully Funded'],
                    ['partially_funded', 'Partially Funded'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFilters((prev) => ({ ...prev, fundingTier: val }))}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      filters.fundingTier === val
                        ? 'bg-white dark:bg-[#071D38] text-[#071D38] dark:text-white shadow-2xs'
                        : 'text-[#5A6B82] dark:text-slate-300 hover:text-[#13243B] dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dropdown Filter Grid + Sort */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <select
                aria-label="Filter by country"
                value={filters.country}
                onChange={(e) => setFilters((prev) => ({ ...prev, country: e.target.value }))}
                className="min-h-[42px] px-3 py-2 text-xs font-medium rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 focus:outline-none focus:border-[#0F7A6E]"
              >
                <option value="all">All Countries</option>
                {facets.countries.map((c) => (
                  <option key={c} value={c}>
                    {formatCountryWithFlag(c)}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by degree level"
                value={filters.degreeLevel}
                onChange={(e) => setFilters((prev) => ({ ...prev, degreeLevel: e.target.value }))}
                className="min-h-[42px] px-3 py-2 text-xs font-medium rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 focus:outline-none focus:border-[#0F7A6E]"
              >
                <option value="all">All Degree Levels</option>
                {facets.degreeLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by subject"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="min-h-[42px] px-3 py-2 text-xs font-medium rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 focus:outline-none focus:border-[#0F7A6E]"
              >
                <option value="all">All Biotechnology Subjects</option>
                {SCHOLARSHIP_SUBJECT_OPTIONS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by provider type"
                value={providerTypeFilter}
                onChange={(e) => setProviderTypeFilter(e.target.value)}
                className="min-h-[42px] px-3 py-2 text-xs font-medium rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 focus:outline-none focus:border-[#0F7A6E]"
              >
                {SCHOLARSHIP_PROVIDER_TYPES.map((pt) => (
                  <option key={pt.value} value={pt.value}>
                    {pt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by funding type"
                value={filters.fundingType}
                onChange={(e) => setFilters((prev) => ({ ...prev, fundingType: e.target.value }))}
                className="min-h-[42px] px-3 py-2 text-xs font-medium rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 focus:outline-none focus:border-[#0F7A6E]"
              >
                <option value="all">All Funding Types</option>
                {facets.fundingTypes.map((ft) => (
                  <option key={ft} value={ft}>
                    {ft}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by application status"
                value={filters.applicationStatus}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, applicationStatus: e.target.value }))
                }
                className="min-h-[42px] px-3 py-2 text-xs font-medium rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 focus:outline-none focus:border-[#0F7A6E]"
              >
                <option value="all">All Application Statuses</option>
                {facets.applicationStatuses.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by application year"
                value={filters.applicationYear}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, applicationYear: e.target.value }))
                }
                className="min-h-[42px] px-3 py-2 text-xs font-medium rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 focus:outline-none focus:border-[#0F7A6E]"
              >
                <option value="all">All Application Cycles</option>
                {facets.applicationYears.map((yr) => (
                  <option key={yr} value={yr}>
                    Cycle {yr}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort scholarships"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ScholarshipSortOption)}
                className="min-h-[42px] px-3 py-2 text-xs font-semibold rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#0D1B2E] text-[#071D38] dark:text-slate-100 focus:outline-none focus:border-[#0F7A6E]"
              >
                <option value="recommended">Sort: Recommended</option>
                <option value="open_first">Sort: Open / Active First</option>
                <option value="country">Sort: Country (A–Z)</option>
                <option value="title">Sort: Name (A–Z)</option>
              </select>
            </div>

            {/* Result Counter & Clear Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D]">
              <div
                className="text-xs sm:text-sm text-[#5A6B82] dark:text-slate-300"
                data-testid="scholarship-result-counter"
              >
                Showing{' '}
                <strong className="font-mono tabular-nums text-[#071D38] dark:text-sky-300">
                  {filteredScholarships.length}
                </strong>{' '}
                of{' '}
                <strong className="font-mono tabular-nums text-[#13243B] dark:text-white">
                  {SCHOLARSHIP_DIRECTORY_ITEMS.length}
                </strong>{' '}
                {filteredScholarships.length === 1 ? 'scholarship' : 'scholarships'}
              </div>

              {filtersActive && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={resetFilters}
                  leadingIcon={<RotateCcw className="w-3.5 h-3.5" />}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          {/* Scholarship Cards Grid */}
          {filteredScholarships.length === 0 ? (
            <EmptyState
              icon={<Award className="w-6 h-6" />}
              title="No scholarships match your active filters"
              description={`Try clearing one or more filters or broadening your search keyword to view all ${SCHOLARSHIP_DIRECTORY_ITEMS.length} Indian and international programmes.`}
              actionLabel="Clear Filters"
              onAction={resetFilters}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredScholarships.map((sch) => {
                const saved = isItemSaved(sch.id);
                const statusVariant = getStatusBadgeVariant(sch.applicationStatus);
                return (
                  <article
                    key={sch.id}
                    className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5]/70 shadow-[0_1px_2px_rgba(7,29,56,0.04)] hover:shadow-[0_8px_24px_rgba(7,29,56,0.08)] transition-all p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3.5">
                      {/* Top Badges + Bookmark */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <CountryFlagBadge country={sch.country} compact />
                          <Badge variant={sch.fundingTier === 'fully_funded' ? 'funded' : 'partial'}>
                            {sch.fundingTier === 'fully_funded' ? 'Fully Funded' : 'Partially Funded'}
                          </Badge>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            toggleSaveItem(sch.id, sch.name, {
                              itemType: 'opportunity',
                              organization: sch.country,
                              url: `/scholarships/${sch.slug}`,
                            })
                          }
                          aria-label={saved ? `Remove ${sch.name} from saved` : `Save ${sch.name}`}
                          className={`p-2 rounded-xl border shrink-0 cursor-pointer transition-colors ${
                            saved
                              ? 'bg-[#FFFBEB] dark:bg-amber-950/40 text-amber-600 border-amber-300 dark:border-amber-800'
                              : 'text-[#5A6B82] hover:text-[#13243B] dark:hover:text-slate-100 border-[#E3EAF1] dark:border-[#1E334D]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      {/* Scholarship Title & Category */}
                      <div>
                        <p className="text-xs font-medium text-[#5A6B82] dark:text-slate-400 mb-1">
                          {sch.category === 'Indian Scholarships'
                            ? 'Indian Government / National Scheme'
                            : 'International Scholarship'}
                        </p>
                        <h2 className="text-base font-bold text-[#071D38] dark:text-white leading-snug">
                          <button
                            type="button"
                            onClick={() => navigate(`/scholarships/${sch.slug}`)}
                            className="text-left hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] transition-colors cursor-pointer"
                          >
                            {sch.name}
                          </button>
                        </h2>
                      </div>

                      {/* Funding Amount & Type */}
                      <div className="p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-[#5A6B82] dark:text-slate-400">
                          {sch.fundingType}
                        </div>
                        <div className="text-xs sm:text-[13px] font-bold text-[#071D38] dark:text-sky-200 leading-snug">
                          {sch.fundingAmount}
                        </div>
                      </div>

                      {/* Degree Level & Eligibility Summary */}
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-start gap-1.5 text-[#13243B] dark:text-slate-200">
                          <GraduationCap className="w-3.5 h-3.5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            <strong className="font-semibold">Level:</strong>{' '}
                            {sch.eligibleDegreeLevels.join(', ')}
                          </span>
                        </div>
                        <p className="text-[#5A6B82] dark:text-slate-400 line-clamp-3 leading-relaxed">
                          {sch.eligibilitySummary}
                        </p>
                      </div>

                      {/* Period & Status */}
                      <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D] space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#5A6B82] dark:text-slate-400 font-medium">Status</span>
                          <Badge variant={statusVariant}>{sch.applicationStatus}</Badge>
                        </div>
                        <div className="flex items-start gap-1.5 text-[#5A6B82] dark:text-slate-400 leading-snug">
                          <Calendar className="w-3.5 h-3.5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            <strong className="text-[#13243B] dark:text-slate-200">Period:</strong>{' '}
                            {sch.applicationPeriod}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D] flex items-center justify-between gap-2">
                      <Button
                        type="button"
                        variant="navy"
                        size="sm"
                        onClick={() => navigate(`/scholarships/${sch.slug}`)}
                        trailingIcon={<ArrowRight className="w-3.5 h-3.5" />}
                      >
                        View Details
                      </Button>

                      {sch.officialWebsite ? (
                        <a
                          href={sch.officialWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Official website for ${sch.name}`}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CBD8E4] dark:border-[#2B4566] text-xs font-semibold text-[#13243B] dark:text-slate-200 hover:border-[#0F7A6E] hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] transition-colors min-h-[36px]"
                        >
                          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Official Site</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-[11px] font-medium text-[#5A6B82] dark:text-slate-400 text-right">
                          Check Official Portal
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Cross-navigation strip to Master's Courses & Guidance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <button
              type="button"
              onClick={() => switchSection('masters-courses')}
              className="text-left p-5 rounded-2xl border border-[#CFE5FC] dark:border-[#1D3E66] bg-[#EDF6FF] dark:bg-[#0F233D] hover:border-[#26B7A5] transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="text-sm font-bold text-[#071D38] dark:text-white">
                  Explore Biotechnology Master&apos;s Courses Abroad ({MASTERS_COURSES_ITEMS.length})
                </div>
                <p className="text-xs text-[#5A6B82] dark:text-slate-300">
                  Compare programmes in Italy, Germany, Ireland, and Taiwan with subjects and scholarship routes.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => switchSection('guidance')}
              className="text-left p-5 rounded-2xl border border-[#C5ECE2] dark:border-[#18494A] bg-[#EBF9F5] dark:bg-[#0C292A] hover:border-[#26B7A5] transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="text-sm font-bold text-[#071D38] dark:text-white">
                  Eligibility Guide, Document Checklist &amp; 2028 Calendar
                </div>
                <p className="text-xs text-[#5A6B82] dark:text-slate-300">
                  Track all 12 application documents locally and plan your 2028 Master&apos;s intake timeline.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" />
            </button>
          </div>

          {/* Disclaimer */}
          <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] text-xs text-[#5A6B82] dark:text-slate-400 leading-relaxed">
            <strong className="text-[#13243B] dark:text-slate-200">
              Disclaimer (Checked {SCHOLARSHIP_DIRECTORY_LAST_VERIFIED}):
            </strong>{' '}
            {SCHOLARSHIP_DISCLAIMER_TEXT}
          </div>
        </div>
      )}
    </div>
  );
};
