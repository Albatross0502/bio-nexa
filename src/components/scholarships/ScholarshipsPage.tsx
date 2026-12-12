import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Search,
  Bookmark,
  ExternalLink,
  RotateCcw,
  BookOpen,
  ClipboardCheck,
  AlertCircle,
  ShieldCheck,
  ArrowRight,
  Download,
  Globe,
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
  UNAVAILABLE_INFO_TEXT,
} from '../../data/scholarshipDirectoryData';
import {
  DEFAULT_SCHOLARSHIP_FILTERS,
  filterScholarships,
  getScholarshipBySlugOrId,
  getScholarshipFilterFacets,
  hasActiveScholarshipFilters,
} from '../../services/scholarships/scholarshipDirectoryEngine';
import type { ScholarshipFilterState } from '../../types/scholarshipDirectory';
import { MastersCoursesDirectorySection } from './MastersCoursesDirectorySection';
import { ApplicationGuidanceSection } from './ApplicationGuidanceSection';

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
  const filteredScholarships = useMemo(
    () => filterScholarships(SCHOLARSHIP_DIRECTORY_ITEMS, filters),
    [filters]
  );

  const indianCount = useMemo(
    () => SCHOLARSHIP_DIRECTORY_ITEMS.filter((s) => s.category === 'Indian Scholarships').length,
    []
  );
  const internationalCount = useMemo(
    () =>
      SCHOLARSHIP_DIRECTORY_ITEMS.filter((s) => s.category === 'International Scholarships').length,
    []
  );

  const filtersActive = hasActiveScholarshipFilters(filters);

  const switchSection = (sec: ScholarshipHubSection) => {
    setActiveSection(sec);
    if (sec === 'directory') navigate('/scholarships');
    else if (sec === 'masters-courses') navigate('/scholarships/masters-courses');
    else navigate('/scholarships/guidance');
  };

  const resetFilters = () => {
    setFilters(DEFAULT_SCHOLARSHIP_FILTERS);
  };

  const getStatusClass = (status: string) => {
    if (status === 'Open (Check Entry Rules)' || status === 'Calls Appearing') {
      return 'text-emerald-700 dark:text-emerald-300';
    }
    if (status === 'Closed (Monitor Next Cycle)') {
      return 'text-rose-700 dark:text-rose-300';
    }
    return 'text-amber-700 dark:text-amber-300';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 space-y-6">
      {/* Page Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-[#14A3A0]">
                BIO-INEXA Education &amp; Funding Directory
              </span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#14A3A0]" aria-hidden="true" />
                <span>Information checked: {SCHOLARSHIP_DIRECTORY_LAST_VERIFIED}</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2A5B] dark:text-white tracking-tight">
              Biotechnology Scholarships — India &amp; Abroad
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Verified Indian schemes, international scholarships across 15 destinations, biotechnology Master&apos;s course examples, eligibility guidance, interactive document checklist, and 2028 intake calendar.
            </p>
          </div>

          <a
            href={SCHOLARSHIP_GUIDE_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-[#0B2A5B] dark:text-sky-300 transition-colors shrink-0 min-h-[42px]"
          >
            <Download className="w-4 h-4 text-[#14A3A0]" />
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
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[42px] ${
              activeSection === 'directory'
                ? 'bg-[#0B2A5B] text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Scholarship Directory ({SCHOLARSHIP_DIRECTORY_ITEMS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => switchSection('masters-courses')}
            aria-current={activeSection === 'masters-courses' ? 'page' : undefined}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[42px] ${
              activeSection === 'masters-courses'
                ? 'bg-[#0B2A5B] text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Master&apos;s Courses ({MASTERS_COURSES_ITEMS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => switchSection('guidance')}
            aria-current={activeSection === 'guidance' ? 'page' : undefined}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[42px] ${
              activeSection === 'guidance'
                ? 'bg-[#0B2A5B] text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#F4F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5 text-slate-700 dark:text-slate-300 leading-relaxed">
              <AlertCircle
                className="w-4 h-4 text-[#1F6FB2] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <strong className="text-[#0B2A5B] dark:text-sky-300">Funding Terms: </strong>
                {SCHOLARSHIP_FUNDING_TERMS_NOTE}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/60 flex items-start gap-2.5 text-amber-900 dark:text-amber-200 leading-relaxed">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>{SCHOLARSHIP_CURRENT_DATE_ALERT}</div>
            </div>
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
                      country: tab.value === 'Indian Scholarships' ? 'India' : prev.country === 'India' && tab.value === 'International Scholarships' ? 'all' : prev.country,
                    }))
                  }
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[38px] ${
                    active
                      ? 'bg-[#14A3A0] text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#14A3A0]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search & All Combined Filters */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
            {/* Search Input + Fully/Partially Funded Toggle */}
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="flex-1 relative">
                <label htmlFor="scholarship-search-input" className="sr-only">
                  Search by scholarship name, country, or course
                </label>
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-3"
                  aria-hidden="true"
                />
                <input
                  id="scholarship-search-input"
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                  placeholder="Search by scholarship name, country, or course (e.g. Erasmus, Italy, Bioinformatics, GAT-B)..."
                  className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#14A3A0]"
                />
              </div>

              <div
                className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 self-start lg:self-auto"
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
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      filters.fundingTier === val
                        ? 'bg-white dark:bg-slate-700 text-[#0B2A5B] dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dropdown Filter Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <select
                aria-label="Filter by country"
                value={filters.country}
                onChange={(e) => setFilters((prev) => ({ ...prev, country: e.target.value }))}
                className="px-3 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              >
                <option value="all">All Countries</option>
                {facets.countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by degree level"
                value={filters.degreeLevel}
                onChange={(e) => setFilters((prev) => ({ ...prev, degreeLevel: e.target.value }))}
                className="px-3 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              >
                <option value="all">All Degree Levels</option>
                {facets.degreeLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by funding type"
                value={filters.fundingType}
                onChange={(e) => setFilters((prev) => ({ ...prev, fundingType: e.target.value }))}
                className="px-3 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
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
                className="px-3 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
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
                className="px-3 py-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              >
                <option value="all">All Application Years</option>
                {facets.applicationYears.map((yr) => (
                  <option key={yr} value={yr}>
                    Cycle {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* Result Counter & Clear Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div
                className="text-xs sm:text-sm text-slate-600 dark:text-slate-300"
                data-testid="scholarship-result-counter"
              >
                Showing{' '}
                <strong className="font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">
                  {filteredScholarships.length}
                </strong>{' '}
                of{' '}
                <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {SCHOLARSHIP_DIRECTORY_ITEMS.length}
                </strong>{' '}
                {filteredScholarships.length === 1 ? 'scholarship' : 'scholarships'}
              </div>

              {filtersActive && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Scholarship Cards Grid */}
          {filteredScholarships.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
              <Award className="w-8 h-8 mx-auto text-slate-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                No scholarships match your active filters
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Try clearing one or more filters or broadening your search keyword to view all 27 Indian and international programmes.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-lg bg-[#0B2A5B] hover:bg-blue-900 text-white text-xs font-semibold cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredScholarships.map((sch) => {
                const saved = isItemSaved(sch.id);
                return (
                  <article
                    key={sch.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#14A3A0] transition-colors p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      {/* Clean unboxed top metadata line */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                          <span className="font-semibold text-[#14A3A0]">{sch.country}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{sch.category === 'Indian Scholarships' ? 'Indian Scheme' : 'International'}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-semibold text-[#0B2A5B] dark:text-sky-300">
                            {sch.fundingTier === 'fully_funded' ? 'Fully Funded' : 'Partially Funded'}
                          </span>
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
                          className={`p-1.5 rounded-lg border shrink-0 cursor-pointer transition-colors ${
                            saved
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 border-amber-200 dark:border-amber-800'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      {/* Scholarship Title */}
                      <h2 className="text-base font-bold text-[#0B2A5B] dark:text-white leading-snug">
                        <button
                          type="button"
                          onClick={() => navigate(`/scholarships/${sch.slug}`)}
                          className="text-left hover:text-[#14A3A0] transition-colors cursor-pointer"
                        >
                          {sch.name}
                        </button>
                      </h2>

                      {/* Funding Amount & Type */}
                      <div className="p-3 rounded-xl bg-[#F4F8FB] dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/80 space-y-1">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {sch.fundingType}
                        </div>
                        <div className="text-xs font-bold text-[#0B2A5B] dark:text-sky-200 leading-snug">
                          {sch.fundingAmount}
                        </div>
                      </div>

                      {/* Degree Level & Eligibility Summary */}
                      <div className="space-y-1.5 text-xs">
                        <div className="text-slate-700 dark:text-slate-200">
                          <strong className="text-slate-900 dark:text-white">Degree Level:</strong>{' '}
                          {sch.eligibleDegreeLevels.join(', ')}
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                          {sch.eligibilitySummary}
                        </p>
                      </div>

                      {/* Period & Status */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500 dark:text-slate-400">Status</span>
                          <span className={`font-semibold text-right ${getStatusClass(sch.applicationStatus)}`}>
                            {sch.applicationStatus}
                          </span>
                        </div>
                        <div className="text-slate-600 dark:text-slate-400 leading-snug">
                          <strong className="text-slate-700 dark:text-slate-300">Period:</strong>{' '}
                          {sch.applicationPeriod}
                        </div>
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/scholarships/${sch.slug}`)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B2A5B] hover:bg-blue-900 text-white text-xs font-semibold transition-colors cursor-pointer min-h-[38px]"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {sch.officialWebsite ? (
                        <a
                          href={sch.officialWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Official website for ${sch.name}`}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#14A3A0] hover:text-[#14A3A0] transition-colors min-h-[38px]"
                        >
                          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Official Site</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 text-right">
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
              className="text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="text-sm font-bold text-[#0B2A5B] dark:text-white">
                  Explore Biotechnology Master&apos;s Courses Abroad ({MASTERS_COURSES_ITEMS.length})
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Compare programmes in Italy, Germany, Ireland, and Taiwan with subjects and scholarship routes.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#14A3A0] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => switchSection('guidance')}
              className="text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="text-sm font-bold text-[#0B2A5B] dark:text-white">
                  Eligibility Guide, Document Checklist &amp; 2028 Calendar
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Track all 12 application documents locally and plan your 2028 Master&apos;s intake timeline.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#14A3A0] shrink-0" />
            </button>
          </div>

          {/* Disclaimer */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <strong>Disclaimer (Checked {SCHOLARSHIP_DIRECTORY_LAST_VERIFIED}):</strong>{' '}
            {SCHOLARSHIP_DISCLAIMER_TEXT}
          </div>
        </div>
      )}
    </div>
  );
};
