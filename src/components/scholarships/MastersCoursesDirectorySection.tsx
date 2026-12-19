import React, { useMemo, useState } from 'react';
import {
  Search,
  RotateCcw,
  ExternalLink,
  GraduationCap,
  Clock,
  Languages,
  AlertCircle,
  ArrowRight,
  Award,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  COURSE_TO_SCHOLARSHIP_ROUTES,
  MASTERS_COURSES_ITEMS,
  SCHOLARSHIP_DIRECTORY_ITEMS,
  SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  UNAVAILABLE_INFO_TEXT,
} from '../../data/scholarshipDirectoryData';
import {
  DEFAULT_MASTERS_COURSE_FILTERS,
  filterMastersCourses,
  getMastersCourseFilterFacets,
  hasActiveMastersCourseFilters,
} from '../../services/scholarships/scholarshipDirectoryEngine';
import type { MastersCourseFilterState } from '../../types/scholarshipDirectory';
import { CountryFlagBadge } from '../ui';
import { formatCountryWithFlag } from '../../utils/countryFlags';

interface MastersCoursesDirectorySectionProps {
  onSelectScholarshipSlug?: (slug: string) => void;
  onBrowseScholarshipsByCountry?: (country: string) => void;
}

export const MastersCoursesDirectorySection: React.FC<MastersCoursesDirectorySectionProps> = ({
  onSelectScholarshipSlug,
  onBrowseScholarshipsByCountry,
}) => {
  const { navigate } = useApp();
  const [filters, setFilters] = useState<MastersCourseFilterState>(DEFAULT_MASTERS_COURSE_FILTERS);

  const facets = useMemo(() => getMastersCourseFilterFacets(MASTERS_COURSES_ITEMS), []);
  const filteredCourses = useMemo(
    () => filterMastersCourses(MASTERS_COURSES_ITEMS, filters),
    [filters]
  );
  const filtersActive = hasActiveMastersCourseFilters(filters);

  const handleOpenScholarship = (slug: string) => {
    if (onSelectScholarshipSlug) {
      onSelectScholarshipSlug(slug);
    } else {
      navigate(`/scholarships/${slug}`);
    }
  };

  return (
    <div className="space-y-8" data-testid="masters-courses-directory">
      {/* Intro & Honest Funding Disclaimer */}
      <div className="bg-[#F4F8FB] dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0B2A5B] dark:text-white tracking-tight">
              Biotechnology &amp; Related Master&apos;s Courses Directory
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              Curated international Master&apos;s programme examples across Italy, Germany, Ireland, and Taiwan. Last verified: {SCHOLARSHIP_DIRECTORY_LAST_VERIFIED}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/scholarships')}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#0B2A5B] dark:text-sky-300 hover:bg-slate-50 dark:hover:bg-slate-700 shrink-0 cursor-pointer min-h-[40px]"
          >
            <Award className="w-4 h-4 text-[#14A3A0]" />
            <span>Switch to Scholarship Directory</span>
          </button>
        </div>

        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong>Funding &amp; Eligibility Notice:</strong> Not every scholarship covers every listed university or course. Check current intake curriculum, prerequisites, teaching language, application deadlines, and exact funding eligibility on each university&apos;s and scholarship&apos;s official website.
          </span>
        </div>
      </div>

      {/* Search & 5 Combined Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <label htmlFor="masters-course-search" className="sr-only">
              Search Master&apos;s courses by university, country, subject, or course name
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-3"
              aria-hidden="true"
            />
            <input
              id="masters-course-search"
              type="text"
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              placeholder="Search course, university, or subject (e.g. Genoa, Bioinformatics)..."
              className="w-full min-h-[44px] md:min-h-[40px] pl-9 pr-3 py-2.5 text-base md:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#14A3A0]"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="masters-filter-country" className="sr-only">
              Filter by country
            </label>
            <select
              id="masters-filter-country"
              value={filters.country}
              onChange={(e) => setFilters((prev) => ({ ...prev, country: e.target.value }))}
              className="w-full min-h-[44px] md:min-h-[40px] px-3 py-2.5 text-base md:text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
            >
              <option value="all">All Countries</option>
              {facets.countries.map((c) => (
                <option key={c} value={c}>
                  {formatCountryWithFlag(c)}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="masters-filter-university" className="sr-only">
              Filter by university
            </label>
            <select
              id="masters-filter-university"
              value={filters.university}
              onChange={(e) => setFilters((prev) => ({ ...prev, university: e.target.value }))}
              className="w-full min-h-[44px] md:min-h-[40px] px-3 py-2.5 text-base md:text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
            >
              <option value="all">All Universities</option>
              {facets.universities.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="masters-filter-category" className="sr-only">
              Filter by course category
            </label>
            <select
              id="masters-filter-category"
              value={filters.category}
              onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
              className="w-full min-h-[44px] md:min-h-[40px] px-3 py-2.5 text-base md:text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
            >
              <option value="all">All Course Categories</option>
              {facets.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <select
              aria-label="Filter by duration"
              value={filters.duration}
              onChange={(e) => setFilters((prev) => ({ ...prev, duration: e.target.value }))}
              className="w-full sm:w-auto min-h-[44px] md:min-h-[40px] px-3 py-2 text-base md:text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
            >
              <option value="all">All Durations</option>
              {facets.durations.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by teaching language"
              value={filters.teachingLanguage}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, teachingLanguage: e.target.value }))
              }
              className="w-full sm:w-auto min-h-[44px] md:min-h-[40px] px-3 py-2 text-base md:text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
            >
              <option value="all">All Teaching Languages</option>
              {facets.teachingLanguages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>

            {filtersActive && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_MASTERS_COURSE_FILTERS)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          <div
            className="text-xs text-slate-600 dark:text-slate-400 font-medium"
            data-testid="masters-courses-result-counter"
          >
            Showing{' '}
            <strong className="font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">
              {filteredCourses.length}
            </strong>{' '}
            of{' '}
            <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
              {MASTERS_COURSES_ITEMS.length}
            </strong>{' '}
            Master&apos;s programmes
          </div>
        </div>
      </div>

      {/* Master's Course Cards */}
      {filteredCourses.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
          <GraduationCap className="w-8 h-8 mx-auto text-slate-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No Master&apos;s programmes match your selected filters
          </h3>
          <button
            type="button"
            onClick={() => setFilters(DEFAULT_MASTERS_COURSE_FILTERS)}
            className="px-4 py-2 rounded-lg bg-[#0B2A5B] hover:bg-blue-900 text-white text-xs font-semibold cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredCourses.map((course) => (
            <article
              key={course.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#14A3A0] transition-colors p-5 sm:p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                    <CountryFlagBadge country={course.country} />
                    <span className="text-sm md:text-xs font-semibold text-slate-600 dark:text-slate-400">
                      {course.category}
                    </span>
                  </div>
                  <h3 className="bio-card-title text-[#0B2A5B] dark:text-white leading-snug pt-0.5">
                    {course.courseName}
                  </h3>
                  <div className="text-base md:text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {course.university}
                  </div>
                </div>

                {/* Duration & Language */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[15px] md:text-xs">
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    <Clock className="w-4 h-4 md:w-3.5 md:h-3.5 text-[#1F6FB2] shrink-0" aria-hidden="true" />
                    <span>
                      <strong>Duration:</strong> {course.duration}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    <Languages className="w-4 h-4 md:w-3.5 md:h-3.5 text-[#14A3A0] shrink-0" aria-hidden="true" />
                    <span>
                      <strong>Language:</strong> {course.teachingLanguage}
                    </span>
                  </div>
                </div>

                {/* Overview */}
                <p className="bio-card-desc text-slate-600 dark:text-slate-300">
                  {course.overview}
                </p>

                {/* Major Subjects */}
                <div className="space-y-1.5">
                  <div className="text-sm md:text-xs font-bold text-slate-700 dark:text-slate-200">
                    Major Subjects Covered
                  </div>
                  <p className="text-sm md:text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {course.majorSubjects.join(' · ')}
                  </p>
                </div>

                {/* Scholarship Opportunities (explicitly non-guaranteed) */}
                <div className="p-3.5 rounded-xl bg-[#F4F8FB] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                  <div className="text-sm md:text-xs font-bold text-[#0B2A5B] dark:text-sky-300">
                    Relevant Scholarship Routes to Verify
                  </div>
                  <ul className="space-y-1.5 text-sm md:text-xs text-slate-600 dark:text-slate-300">
                    {course.scholarshipOpportunities.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-[#14A3A0] font-bold" aria-hidden="true">
                          &bull;
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  {course.relatedScholarshipSlugs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-1">
                      {course.relatedScholarshipSlugs.map((slug) => {
                        const sch = SCHOLARSHIP_DIRECTORY_ITEMS.find((s) => s.slug === slug);
                        if (!sch) return null;
                        return (
                          <button
                            key={slug}
                            type="button"
                            onClick={() => handleOpenScholarship(slug)}
                            className="inline-flex items-center gap-1 text-sm md:text-xs font-semibold text-[#1F6FB2] dark:text-sky-400 hover:underline cursor-pointer min-h-[36px] md:min-h-0"
                          >
                            <span>View {sch.name.split('–')[1]?.trim() || sch.name}</span>
                            <ArrowRight className="w-3.5 h-3.5 md:w-3 md:h-3" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                {course.officialWebsite ? (
                  <a
                    href={course.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B2A5B] hover:bg-blue-900 text-white text-[15px] md:text-xs font-semibold transition-colors min-h-[44px] md:min-h-[38px]"
                  >
                    <span>Official University Website</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-sm md:text-xs text-slate-500 dark:text-slate-400">
                    {UNAVAILABLE_INFO_TEXT}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (onBrowseScholarshipsByCountry) {
                      onBrowseScholarshipsByCountry(course.country);
                    } else {
                      navigate(`/scholarships?country=${encodeURIComponent(course.country)}`);
                    }
                  }}
                  className="inline-flex items-center gap-2 text-[15px] md:text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline cursor-pointer min-h-[44px] md:min-h-0"
                >
                  <CountryFlagBadge country={course.country} showName={false} compact />
                  <span>{course.country} Scholarships</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Section 4 from PDF: Match Course Type to Scholarship Route */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-lg font-bold text-[#0B2A5B] dark:text-white">
            Match Your Biotechnology Interest to Scholarship Routes
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Reference guide matching life-science career interests to relevant Master&apos;s course types and funding pathways to prioritise.
          </p>
        </div>

        <div className="bio-table-wrap">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="py-3 pr-4 font-semibold">Career Interest</th>
                <th className="py-3 pr-4 font-semibold">Course Types to Search</th>
                <th className="py-3 font-semibold">Funding Routes to Prioritise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {COURSE_TO_SCHOLARSHIP_ROUTES.map((row) => (
                <tr key={row.id} className="align-top">
                  <td className="py-3.5 pr-4 font-semibold text-[#0B2A5B] dark:text-sky-200 min-w-[140px] sm:min-w-[180px]">
                    {row.careerInterest}
                  </td>
                  <td className="py-3.5 pr-4 text-slate-600 dark:text-slate-300 min-w-[180px] sm:min-w-[220px]">
                    {row.courseTypes}
                  </td>
                  <td className="py-3.5 text-slate-700 dark:text-slate-200 min-w-[190px] sm:min-w-[240px]">
                    {row.fundingRoutes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
