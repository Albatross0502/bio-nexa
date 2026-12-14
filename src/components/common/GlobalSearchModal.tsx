import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, X, Briefcase, GraduationCap, FileText, Award, BookOpen, ChevronRight, Sparkles, Calendar } from 'lucide-react';
import { SEED_EXAMS, SEED_RESEARCH } from '../../data/seedData';
import {
  SCHOLARSHIP_DIRECTORY_ITEMS,
  MASTERS_COURSES_ITEMS,
} from '../../data/scholarshipDirectoryData';
import { opportunityStore } from '../../services/opportunities/opportunityStore';
import { Opportunity } from '../../types/opportunity';
import type { UnifiedWorkshop } from '../workshops/WorkshopCard';
import { mapApiWorkshopToUnified } from '../../services/workshops/workshopHelpers';
import { UnifiedCourse, mapApiCourseToUnified } from '../../services/courses/courseHelpers';

export const GlobalSearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, jobs, internships, courses, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'jobs' | 'internships' | 'workshops' | 'courses' | 'exams' | 'scholarships' | 'research'>('all');
  const [liveWorkshops, setLiveWorkshops] = useState<UnifiedWorkshop[]>([]);
  const [liveCourses, setLiveCourses] = useState<UnifiedCourse[]>([]);
  const [liveCoursesLoaded, setLiveCoursesLoaded] = useState(false);
  const hasFetchedCatalogRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      if (!hasFetchedCatalogRef.current) {
        hasFetchedCatalogRef.current = true;
        Promise.allSettled([
          fetch('/api/workshops').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/courses').then((r) => (r.ok ? r.json() : null))
        ]).then(([wsRes, coursesRes]) => {
          if (wsRes.status === 'fulfilled' && wsRes.value && Array.isArray(wsRes.value.workshops)) {
            setLiveWorkshops(wsRes.value.workshops.map(mapApiWorkshopToUnified));
          }
          if (coursesRes.status === 'fulfilled' && coursesRes.value && Array.isArray(coursesRes.value.courses)) {
            setLiveCourses(coursesRes.value.courses.map(mapApiCourseToUnified));
            setLiveCoursesLoaded(true);
          }
        });
      }
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  const q = query.toLowerCase().trim();

  const matchedOpportunities = React.useMemo(() => {
    if (!isSearchOpen) return [];
    try {
      const opps: Opportunity[] = opportunityStore.getAllOpportunities();
      return opps
        .filter((o: Opportunity) => o.isApproved && o.type !== 'workshop' && o.type !== 'course' && (!q || o.title.toLowerCase().includes(q) || o.organization.toLowerCase().includes(q) || o.branches.some((b: string) => b.toLowerCase().includes(q))))
        .slice(0, 3);
    } catch {
      return [];
    }
  }, [q, isSearchOpen]);

  if (!isSearchOpen) return null;

  const matchedJobs = jobs
    .filter((j) => !q || j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q) || j.skills.some((s) => s.toLowerCase().includes(q)))
    .slice(0, 4);

  const matchedInternships = internships
    .filter((i) => !q || i.title.toLowerCase().includes(q) || i.organization.toLowerCase().includes(q))
    .slice(0, 3);

  const matchedCourses = (liveCoursesLoaded
    ? liveCourses.map((c) => ({
        id: c.id,
        title: c.title,
        subtitle: c.provider,
        category: c.category,
        meta: c.deliveryMode,
        status: c.status
      }))
    : courses.map((c) => ({
        id: c.id,
        title: c.title,
        subtitle: c.instructor,
        category: c.category,
        meta: c.level,
        status: 'available' as const
      }))
  )
    .filter(
      (c) =>
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q)
    )
    .slice(0, 4);

  const matchedExams = SEED_EXAMS
    .filter((e) => !q || e.fullName.toLowerCase().includes(q) || e.shortName.toLowerCase().includes(q))
    .slice(0, 3);

  const matchedScholarships = SCHOLARSHIP_DIRECTORY_ITEMS.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.country.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.fundingAmount.toLowerCase().includes(q) ||
      s.eligibleCourses.toLowerCase().includes(q)
  ).slice(0, 4);

  const matchedMastersCourses = MASTERS_COURSES_ITEMS.filter(
    (c) =>
      !q ||
      c.courseName.toLowerCase().includes(q) ||
      c.university.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.overview.toLowerCase().includes(q)
  ).slice(0, 3);

  const matchedResearch = SEED_RESEARCH
    .filter((r) => !q || r.title.toLowerCase().includes(q) || r.keywords.some((k) => k.toLowerCase().includes(q)))
    .slice(0, 3);

  const matchedWorkshops = liveWorkshops
    .filter(
      (w) =>
        !q ||
        w.title.toLowerCase().includes(q) ||
        (w.organizer || '').toLowerCase().includes(q) ||
        w.instructor.toLowerCase().includes(q) ||
        w.venue.toLowerCase().includes(q) ||
        (w.skillsCovered || []).some((s) => s.toLowerCase().includes(q))
    )
    .slice(0, 4);

  const handleSelect = (path: string) => {
    setIsSearchOpen(false);
    navigate(path);
  };

  const showAll = filterType === 'all';

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-slate-900/60 backdrop-blur-xs"
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global search across BIO-INEXA"
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            aria-label="Search jobs, internships, courses, exams, scholarships, and research"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search jobs, internships, courses, exams, scholarships, CRISPR research..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <kbd className="hidden sm:inline-block text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
            ESC
          </kbd>
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close global search"
            className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Filter buttons */}
        <div
          role="group"
          aria-label="Filter search results by module"
          className="flex items-center gap-1.5 px-4 py-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 overflow-x-auto text-xs"
        >
          {(
            [
              ['all', 'All Modules'],
              ['jobs', 'Jobs'],
              ['internships', 'Internships'],
              ['workshops', 'Workshops'],
              ['courses', 'Courses'],
              ['exams', 'Exams'],
              ['scholarships', 'Scholarships'],
              ['research', 'Research']
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              aria-pressed={filterType === val}
              onClick={() => setFilterType(val)}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterType === val
                  ? 'bg-[#071D38] text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Results Container */}
        <div className="flex-1 overflow-y-auto p-4 divide-y divide-slate-100 dark:divide-slate-800">
          {/* Live Opportunities Portal listings */}
          {(showAll || filterType === 'jobs' || filterType === 'internships') && matchedOpportunities.length > 0 && (
            <div className="py-2.5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Verified Opportunities & Workshops</span>
                </div>
                <button
                  onClick={() => handleSelect(`/opportunities${query ? `?q=${encodeURIComponent(query)}` : ''}`)}
                  className="text-[11px] font-medium text-sky-600 hover:underline cursor-pointer"
                >
                  View in Portal →
                </button>
              </div>
              <div className="space-y-1">
                {matchedOpportunities.map((opp: Opportunity) => (
                  <button
                    key={opp.id}
                    type="button"
                    onClick={() => handleSelect(`/opportunities?id=${opp.id}`)}
                    className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer group transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-sky-600 transition-colors">
                        {opp.title}
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span>{opp.organization}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{opp.type.replace('_', ' ')}</span>
                        <span aria-hidden="true">·</span>
                        <span>{opp.location}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Jobs */}
          {(showAll || filterType === 'jobs') && matchedJobs.length > 0 && (
            <div className="py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                <span>Biotech Openings</span>
              </div>
              <div className="space-y-1">
                {matchedJobs.map((job) => (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => handleSelect(`/jobs/${job.id}`)}
                    className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer group transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-600 transition-colors">
                        {job.title}
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span>{job.company}</span>
                        <span aria-hidden="true">·</span>
                        <span>{job.location}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-emerald-700 dark:text-emerald-400">{job.salary}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Workshops */}
          {(showAll || filterType === 'workshops') && matchedWorkshops.length > 0 && (
            <div className="py-2.5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-purple-600" />
                  <span>Biotech Workshops &amp; Lab Training</span>
                </div>
                <button
                  onClick={() => handleSelect('/workshops')}
                  className="text-[11px] font-medium text-sky-600 hover:underline cursor-pointer"
                >
                  All Workshops →
                </button>
              </div>
              <div className="space-y-1">
                {matchedWorkshops.map((ws) => (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => handleSelect(`/workshops?id=${ws.id}`)}
                    className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer group transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-purple-600 transition-colors">
                        {ws.title}
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span>{ws.instructor}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ws.format}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ws.date}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Internships */}
          {(showAll || filterType === 'internships') && matchedInternships.length > 0 && (
            <div className="py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <GraduationCap className="w-3.5 h-3.5 text-teal-600" />
                <span>Internships & Fellowships</span>
              </div>
              <div className="space-y-1">
                {matchedInternships.map((intern) => (
                  <button
                    key={intern.id}
                    type="button"
                    onClick={() => handleSelect(`/internships?id=${intern.id}`)}
                    className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer group transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-teal-600 transition-colors">
                        {intern.title}
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span>{intern.organization}</span>
                        <span aria-hidden="true">·</span>
                        <span>{intern.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-emerald-700 dark:text-emerald-400">{intern.stipend}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Courses */}
          {(showAll || filterType === 'courses') && matchedCourses.length > 0 && (
            <div className="py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                <span>Academy Courses</span>
              </div>
              <div className="space-y-1">
                {matchedCourses.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelect(`/courses?id=${c.id}`)}
                    className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer group transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 transition-colors">
                        {c.title}
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span>{c.subtitle}</span>
                        <span aria-hidden="true">·</span>
                        <span>{c.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{c.meta}</span>
                        {c.status === 'closed' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-rose-600 font-semibold">Closed</span>
                          </>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Exams */}
          {(showAll || filterType === 'exams') && matchedExams.length > 0 && (
            <div className="py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>National Biotech Exams</span>
              </div>
              <div className="space-y-1">
                {matchedExams.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => handleSelect(`/exams?slug=${e.slug}`)}
                    className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer group transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-amber-600 transition-colors">
                        {e.fullName} ({e.shortName})
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span>{e.conductingBody}</span>
                        <span aria-hidden="true">·</span>
                        <span>Next Date: {e.upcomingDate}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Scholarships */}
          {(showAll || filterType === 'scholarships') && matchedScholarships.length > 0 && (
            <div className="py-2.5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <div className="flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Biotechnology Scholarships (India &amp; Abroad)</span>
                </div>
                <button
                  onClick={() => handleSelect('/scholarships')}
                  className="text-[11px] font-medium text-sky-600 hover:underline cursor-pointer"
                >
                  All 27 Scholarships →
                </button>
              </div>
              <div className="space-y-1">
                {matchedScholarships.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelect(`/scholarships/${s.slug}`)}
                    className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer group transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 transition-colors">
                        {s.name}
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span>{s.country}</span>
                        <span aria-hidden="true">·</span>
                        <span>{s.fundingType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate max-w-[220px]">{s.fundingAmount}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Biotechnology Master's Courses Abroad */}
          {(showAll || filterType === 'scholarships' || filterType === 'courses') &&
            matchedMastersCourses.length > 0 && (
              <div className="py-2.5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-3.5 h-3.5 text-teal-600" />
                    <span>Biotechnology Master&apos;s Courses Abroad</span>
                  </div>
                  <button
                    onClick={() => handleSelect('/scholarships/masters-courses')}
                    className="text-[11px] font-medium text-sky-600 hover:underline cursor-pointer"
                  >
                    All 10 Programmes →
                  </button>
                </div>
                <div className="space-y-1">
                  {matchedMastersCourses.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelect('/scholarships/masters-courses')}
                      className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer group transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-teal-600 transition-colors">
                          {c.courseName}
                        </div>
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span>{c.university}</span>
                          <span aria-hidden="true">·</span>
                          <span>{c.country}</span>
                          <span aria-hidden="true">·</span>
                          <span>{c.duration}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

          {/* Research */}
          {(showAll || filterType === 'research') && matchedResearch.length > 0 && (
            <div className="py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <FileText className="w-3.5 h-3.5 text-sky-600" />
                <span>PubMed & Literature Discoveries</span>
              </div>
              <div className="space-y-1">
                {matchedResearch.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelect(`/research?doi=${r.doi}`)}
                    className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer group transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-sky-600 transition-colors line-clamp-1">
                        {r.title}
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span>{r.journal}</span>
                        <span aria-hidden="true">·</span>
                        <span>DOI: {r.doi}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Empty search state */}
          {matchedOpportunities.length === 0 &&
            matchedJobs.length === 0 &&
            matchedInternships.length === 0 &&
            matchedWorkshops.length === 0 &&
            matchedCourses.length === 0 &&
            matchedExams.length === 0 &&
            matchedScholarships.length === 0 &&
            matchedMastersCourses.length === 0 &&
            matchedResearch.length === 0 && (
              <div className="py-12 text-center text-slate-500 space-y-2">
                <p className="text-sm">No matches found for &ldquo;{query}&rdquo;</p>
                <p className="text-xs text-slate-400">Try searching for &quot;Fermentation&quot;, &quot;CRISPR&quot;, &quot;CSIR NET&quot;, or &quot;Biocon&quot;</p>
                {query.trim() && (
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setIsSearchOpen(false);
                        navigate(`/jobs?tab=google&q=${encodeURIComponent(query)}`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0B2A5B] text-white rounded-xl text-xs font-bold hover:bg-blue-900 transition-colors cursor-pointer shadow-xs"
                    >
                      <span>Search &ldquo;{query}&rdquo; on Google Jobs</span>
                      <ChevronRight className="w-3.5 h-3.5 text-teal-300" />
                    </button>
                  </div>
                )}
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
