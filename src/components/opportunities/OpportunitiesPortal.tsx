import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  RotateCcw, 
  ExternalLink, 
  Briefcase, 
  GraduationCap, 
  Sparkles, 
  Award, 
  Layers, 
  Calendar,
  CheckCircle2,
  SlidersHorizontal,
  ChevronRight,
  ShieldCheck,
  Building,
  MapPin,
  Clock,
  BookOpen,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { Opportunity, OpportunityType, WorkMode } from '../../types/opportunity';
import { EDUCATIONAL_BRANCHES } from '../../config/branches';
import { opportunityStore } from '../../services/opportunities/opportunityStore';
import { generateExternalSearchUrls } from '../../services/opportunities/externalSearchGenerator';
import { isOpportunityExpired } from '../../services/opportunities/expiryManager';
import { filterPortalOpportunities } from '../../services/opportunities/opportunityFilter';
import { parseOpportunitiesQueryParams } from '../../services/opportunities/opportunityDisplayHelpers';
import { OpportunityCard } from './OpportunityCard';
import { OpportunityDetailModal } from './OpportunityDetailModal';
import { SubmitOpportunityModal } from './SubmitOpportunityModal';
import { WorkshopCard, UnifiedWorkshop } from '../workshops/WorkshopCard';
import { WorkshopDetailModal } from '../workshops/WorkshopDetailModal';
import { CourseDetailModal } from '../courses/CourseDetailModal';
import {
  mapApiWorkshopToUnified,
  mapUnifiedWorkshopToOpportunity
} from '../../services/workshops/workshopHelpers';
import {
  UnifiedCourse,
  mapApiCourseToUnified,
  mapUnifiedCourseToOpportunity
} from '../../services/courses/courseHelpers';
import { useApp } from '../../context/AppContext';

const PORTAL_PAGE_SIZE = 12;

interface OpportunitiesPortalProps {
  initialType?: OpportunityType | 'all' | 'biotech_jobs';
  initialBranch?: string;
}

export const OpportunitiesPortal: React.FC<OpportunitiesPortalProps> = ({
  initialType = 'all',
  initialBranch = 'all',
}) => {
  const { navigate, currentPath } = useApp();
  // State from store
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [dbWorkshops, setDbWorkshops] = useState<UnifiedWorkshop[]>([]);
  const [dbWorkshopsLoaded, setDbWorkshopsLoaded] = useState(false);
  const [dbCourses, setDbCourses] = useState<UnifiedCourse[]>([]);
  const [dbCoursesLoaded, setDbCoursesLoaded] = useState(false);
  const [portalLoading, setPortalLoading] = useState(true);
  const [portalError, setPortalError] = useState<string | null>(null);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [selectedWorkshop, setSelectedWorkshop] = useState<UnifiedWorkshop | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<UnifiedCourse | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('bio_nexa_bookmarked_opps');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<string>(initialType);
  const [selectedBranch, setSelectedBranch] = useState<string>(initialBranch);
  const [workMode, setWorkMode] = useState<WorkMode | 'all'>('all');
  const [experience, setExperience] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'deadline' | 'title'>('recent');
  const [showOnlyVerified, setShowOnlyVerified] = useState(false);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [showExpired, setShowExpired] = useState(false);
  const [cityFilter, setCityFilter] = useState('');
  const [visibleCount, setVisibleCount] = useState<number>(PORTAL_PAGE_SIZE);

  // Subscribe to store updates
  useEffect(() => {
    const unsub = opportunityStore.subscribe(setOpportunities);
    return () => unsub();
  }, []);

  const loadPortalData = React.useCallback(async () => {
    setPortalLoading(true);
    setPortalError(null);
    const results = await Promise.allSettled([
      opportunityStore.refreshFromBackend(),
      fetch('/api/workshops').then((r) => {
        if (!r.ok) throw new Error(`Workshops HTTP ${r.status}`);
        return r.json();
      }),
      fetch('/api/courses').then((r) => {
        if (!r.ok) throw new Error(`Courses HTTP ${r.status}`);
        return r.json();
      }),
    ]);

    if (results[1].status === 'fulfilled' && Array.isArray(results[1].value?.workshops)) {
      setDbWorkshops(results[1].value.workshops.map(mapApiWorkshopToUnified));
      setDbWorkshopsLoaded(true);
    }
    if (results[2].status === 'fulfilled' && Array.isArray(results[2].value?.courses)) {
      setDbCourses(results[2].value.courses.map(mapApiCourseToUnified));
      setDbCoursesLoaded(true);
    }

    const allFailed = results.every((r) => r.status === 'rejected');
    if (allFailed) {
      setPortalError('Unable to reach the opportunities database right now. Please try again.');
    }
    setPortalLoading(false);
  }, []);

  // Fetch live unified opportunities, workshops & courses from SQLite API
  useEffect(() => {
    loadPortalData();
  }, [loadPortalData]);

  // Merge live DB workshops and courses into opportunities list
  const mergedOpportunities = useMemo(() => {
    let list = opportunities;
    if (dbWorkshopsLoaded) {
      const nonWorkshops = list.filter((o) => o.type !== 'workshop');
      list = [...nonWorkshops, ...dbWorkshops.map(mapUnifiedWorkshopToOpportunity)];
    }
    if (dbCoursesLoaded) {
      const nonCourses = list.filter((o) => o.type !== 'course');
      list = [...nonCourses, ...dbCourses.map(mapUnifiedCourseToOpportunity)];
    }
    return list;
  }, [opportunities, dbWorkshops, dbWorkshopsLoaded, dbCourses, dbCoursesLoaded]);

  // Update initial tab when props change
  useEffect(() => {
    if (initialType) setSelectedTab(initialType);
  }, [initialType]);

  // Sync URL query params (?q=, ?loc=, ?branch=, ?type=, ?workMode=) on mount and route updates
  useEffect(() => {
    const parsed = parseOpportunitiesQueryParams(window.location.search);
    if (parsed.searchQuery !== null) setSearchQuery(parsed.searchQuery);
    if (parsed.cityFilter !== null) setCityFilter(parsed.cityFilter);
    if (parsed.branch) setSelectedBranch(parsed.branch);
    if (parsed.tab) setSelectedTab(parsed.tab);
    if (parsed.workMode) setWorkMode(parsed.workMode as WorkMode | 'all');
  }, [currentPath]);

  // Handle direct ?id= queries
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    if (idParam && mergedOpportunities.length > 0) {
      const match = mergedOpportunities.find(o => o.id.toLowerCase() === idParam.toLowerCase());
      if (match) {
        if (match.type === 'job' || match.type === 'biotech_job') {
          navigate(`/jobs/${match.id}`);
        } else if (match.type === 'workshop') {
          const wsMatch = dbWorkshops.find((w) => w.id.toLowerCase() === match.id.toLowerCase());
          if (wsMatch) setSelectedWorkshop(wsMatch);
          else setSelectedOpportunity(match);
        } else if (match.type === 'course') {
          const courseMatch = dbCourses.find((c) => c.id.toLowerCase() === match.id.toLowerCase());
          if (courseMatch) setSelectedCourse(courseMatch);
          else setSelectedOpportunity(match);
        } else {
          setSelectedOpportunity(match);
        }
      }
    }
  }, [mergedOpportunities, dbWorkshops, dbCourses, currentPath, navigate]);

  // Persist bookmarks
  const toggleBookmark = (id: string) => {
    setBookmarks(prev => {
      const next = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
      try {
        localStorage.setItem('bio_nexa_bookmarked_opps', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Filter logic powered by pure deterministic filterPortalOpportunities
  const filteredOpportunities = useMemo(() => {
    return filterPortalOpportunities(mergedOpportunities, {
      selectedTab,
      selectedBranch,
      searchQuery,
      selectedCity: cityFilter.trim() || 'all',
      workMode: String(workMode),
      experience,
      salaryTier: 'all',
      showOnlyVerified,
      showBookmarksOnly,
      bookmarks,
      sortBy,
      includeExpired: showExpired,
    });
  }, [
    mergedOpportunities,
    bookmarks,
    showBookmarksOnly,
    selectedTab,
    selectedBranch,
    workMode,
    experience,
    showOnlyVerified,
    showExpired,
    cityFilter,
    searchQuery,
    sortBy,
  ]);

  useEffect(() => {
    setVisibleCount(PORTAL_PAGE_SIZE);
  }, [
    selectedTab,
    selectedBranch,
    workMode,
    experience,
    showOnlyVerified,
    showBookmarksOnly,
    showExpired,
    cityFilter,
    searchQuery,
    sortBy,
  ]);

  const displayedOpportunities = useMemo(
    () => filteredOpportunities.slice(0, visibleCount),
    [filteredOpportunities, visibleCount]
  );

  const expiredCount = useMemo(() => {
    return mergedOpportunities.filter(
      (o) =>
        o.isApproved &&
        (o.status === 'expired' ||
          o.status === 'Expired' ||
          o.verificationStatus === 'Expired' ||
          isOpportunityExpired(o.deadline || o.applicationDeadline))
    ).length;
  }, [mergedOpportunities]);

  // Counts by tab (reflect active non-expired approved records unless showExpired is enabled)
  const counts = useMemo(() => {
    const pool = mergedOpportunities.filter((o) => {
      if (!o.isApproved) return false;
      if (o.verificationStatus === 'Rejected' || String(o.status || '').toLowerCase() === 'rejected') {
        return false;
      }
      if (!showExpired) {
        const exp =
          o.status === 'expired' ||
          o.status === 'Expired' ||
          o.verificationStatus === 'Expired' ||
          isOpportunityExpired(o.deadline || o.applicationDeadline);
        if (exp) return false;
      }
      return true;
    });
    const activeLive = mergedOpportunities.filter((o) => {
      if (!o.isApproved) return false;
      if (o.verificationStatus === 'Rejected' || String(o.status || '').toLowerCase() === 'rejected') {
        return false;
      }
      const exp =
        o.status === 'expired' ||
        o.status === 'Expired' ||
        o.status === 'closed' ||
        o.status === 'Closed' ||
        o.verificationStatus === 'Expired' ||
        isOpportunityExpired(o.deadline || o.applicationDeadline);
      return !exp;
    }).length;
    return {
      activeLive,
      all: pool.length,
      job: pool.filter((o) => o.type === 'job' || o.type === 'biotech_job').length,
      biotech_jobs: pool.filter(
        (o) =>
          (o.type === 'job' || o.type === 'biotech_job') &&
          o.branches.some((b) => b === 'biotechnology' || b === 'biotech')
      ).length,
      internship: pool.filter((o) => o.type === 'internship').length,
      workshop: pool.filter((o) => o.type === 'workshop').length,
      course: pool.filter((o) => o.type === 'course').length,
      saved: bookmarks.length,
    };
  }, [mergedOpportunities, bookmarks, showExpired]);

  // External search URLs for fallback
  const externalUrls = useMemo(() => {
    const branchName = selectedBranch === 'all' 
      ? 'Biotechnology & Life Sciences' 
      : EDUCATIONAL_BRANCHES.find(b => b.id === selectedBranch)?.name || 'Biotechnology';
    return generateExternalSearchUrls(branchName, cityFilter || undefined);
  }, [selectedBranch, cityFilter]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedTab('all');
    setSelectedBranch('all');
    setWorkMode('all');
    setExperience('all');
    setCityFilter('');
    setShowOnlyVerified(false);
    setShowBookmarksOnly(false);
    setShowExpired(false);
    setSortBy('recent');
    setVisibleCount(PORTAL_PAGE_SIZE);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-sky-900 via-teal-900 to-slate-900 text-white p-8 md:p-12 shadow-2xl border border-sky-800/40">
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold uppercase tracking-wider text-sky-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Automated Opportunities & Biotechnology Career Engine
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
              Connecting Science. <br />
              <span className="bg-linear-to-r from-sky-300 via-teal-200 to-emerald-300 bg-clip-text text-transparent">
                Creating Careers.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
              Explore authentic biotechnology vacancies, research fellowships, industrial internships, and hands-on laboratory workshops across 13 life science branches. 100% free access for students & researchers.
            </p>

            {/* Quick Metrics Bar */}
            <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-medium">
              <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
                <div className="text-2xl font-black text-white">{counts.activeLive}</div>
                <div className="text-sky-200 text-[11px] uppercase tracking-wider">Active Listings</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
                <div className="text-2xl font-black text-white">13</div>
                <div className="text-teal-200 text-[11px] uppercase tracking-wider">Disciplines Covered</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
                <div className="text-2xl font-black text-white">₹0</div>
                <div className="text-emerald-200 text-[11px] uppercase tracking-wider">Student Cost</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
                <div className="text-2xl font-black text-white">6 hrs</div>
                <div className="text-amber-200 text-[11px] uppercase tracking-wider">Auto Sync Cycle</div>
              </div>
            </div>

            {/* CTA action buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setIsSubmitModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 text-sky-600" />
                <span>Post Opportunity / Workshop (Free)</span>
              </button>

              <button
                onClick={() => {
                  setShowBookmarksOnly(!showBookmarksOnly);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold backdrop-blur-xs transition-all cursor-pointer ${
                  showBookmarksOnly 
                    ? 'bg-amber-400 text-slate-900 border-amber-400 font-bold'
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                }`}
              >
                <span>Saved Listings ({counts.saved})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Tabs (Part 2: 5 Top Categories) */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
          {[
            { id: 'all', label: 'All Opportunities', count: counts.all, icon: Layers },
            { id: 'job', label: 'Jobs', count: counts.job, icon: Briefcase },
            { id: 'biotech_jobs', label: 'Biotechnology Jobs', count: counts.biotech_jobs, icon: Sparkles },
            { id: 'internship', label: 'Internships', count: counts.internship, icon: GraduationCap },
            { id: 'workshop', label: 'Workshops', count: counts.workshop, icon: Award },
            { id: 'course', label: 'Courses', count: counts.course, icon: BookOpen },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setSelectedTab(tab.id);
                  setShowBookmarksOnly(false);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-md'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 13 Educational Branches Filter Chips (Horizontal Scrollable) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Filter by Life Science Branch ({EDUCATIONAL_BRANCHES.length} Specializations)
            </span>
            {selectedBranch !== 'all' && (
              <button
                onClick={() => setSelectedBranch('all')}
                className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Reset Branch
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setSelectedBranch('all')}
              className={`shrink-0 text-xs px-3.5 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                selectedBranch === 'all'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-slate-400'
              }`}
            >
              All Branches (13)
            </button>
            {EDUCATIONAL_BRANCHES.map(b => (
              <button
                key={b.id}
                onClick={() => setSelectedBranch(b.id)}
                className={`shrink-0 text-xs px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                  selectedBranch === b.id
                    ? 'bg-sky-600 text-white font-bold shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-sky-400'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Fine Controls Bar */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by job title, organization, skill, or role..."
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-sky-500"
              />
            </div>

            {/* Location / City */}
            <div className="md:col-span-2 relative">
              <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                placeholder="City (e.g. Pune)"
                className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-sky-500"
              />
            </div>

            {/* Work Mode */}
            <div className="md:col-span-2">
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as any)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-sky-500"
              >
                <option value="all">All Work Modes</option>
                <option value="onsite">On-Site (Lab / Plant)</option>
                <option value="remote">Remote (WFH)</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            {/* Experience */}
            <div className="md:col-span-2">
              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-sky-500"
              >
                <option value="all">All Experience Levels</option>
                <option value="freshers">Freshers / Entry Level</option>
                <option value="experienced">Experienced (2+ yrs)</option>
              </select>
            </div>

            {/* Sort */}
            <div className="md:col-span-1">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full px-2 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-sky-500"
              >
                <option value="recent">Recent</option>
                <option value="deadline">Deadline</option>
                <option value="title">A-Z</option>
              </select>
            </div>
          </div>

          {/* Secondary filter flags */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1.5 cursor-pointer text-slate-600 dark:text-slate-400">
                <input
                  type="checkbox"
                  checked={showOnlyVerified}
                  onChange={(e) => setShowOnlyVerified(e.target.checked)}
                  className="rounded text-sky-600"
                />
                <span>Verified Sources Only</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer text-slate-600 dark:text-slate-400">
                <input
                  type="checkbox"
                  checked={showBookmarksOnly}
                  onChange={(e) => setShowBookmarksOnly(e.target.checked)}
                  className="rounded text-sky-600"
                />
                <span>Bookmarked Listings ({bookmarks.length})</span>
              </label>

              {expiredCount > 0 && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={showExpired}
                    onChange={(e) => setShowExpired(e.target.checked)}
                    className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                  <span>Include Expired ({expiredCount})</span>
                </label>
              )}
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        </div>

        {/* External Search Legal Fallbacks Bar (Part 6 & Part 17) */}
        <div className="p-4 bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/60 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-sky-900 dark:text-sky-200 uppercase tracking-wider">
                Looking for more vacancies?
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold">
                Direct External Search
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Launch pre-filtered searches for <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedBranch === 'all' ? 'Life Sciences' : EDUCATIONAL_BRANCHES.find(b => b.id === selectedBranch)?.name}</span> across official external job portals without violating terms of service.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={externalUrls.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 transition-colors inline-flex items-center gap-1.5"
            >
              <span>LinkedIn</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>

            <a
              href={externalUrls.naukri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 transition-colors inline-flex items-center gap-1.5"
            >
              <span>Naukri</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>

            <a
              href={externalUrls.workindia}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 transition-colors inline-flex items-center gap-1.5"
            >
              <span>WorkIndia</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>

            <a
              href={externalUrls.googleJobs}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 transition-colors inline-flex items-center gap-1.5"
            >
              <span>Google Jobs</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </div>
        </div>

        {/* Opportunity Listings Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Showing {displayedOpportunities.length} of {filteredOpportunities.length}{' '}
              {filteredOpportunities.length === 1 ? 'Opportunity' : 'Opportunities'}
            </h2>
            <div className="text-xs text-slate-500">
              Updated from verified gazettes &amp; organizers
            </div>
          </div>

          {portalLoading && mergedOpportunities.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div key={idx} className="h-64 rounded-2xl bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : portalError && mergedOpportunities.length === 0 ? (
            <div className="p-10 text-center bg-white dark:bg-slate-900 rounded-3xl border border-rose-200 dark:border-rose-800 space-y-3">
              <AlertCircle className="w-9 h-9 mx-auto text-rose-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Unable to load opportunities right now
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">{portalError}</p>
              <button
                type="button"
                onClick={loadPortalData}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#0B2A5B] hover:bg-blue-900 rounded-xl cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredOpportunities.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-sky-50 dark:bg-sky-950/50 flex items-center justify-center text-sky-600">
                <Briefcase className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Matching Opportunities Found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No listings currently match all applied filters. Try resetting filters, widening your search terms, or checking pre-filtered external job search portals.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 rounded-xl cursor-pointer"
                >
                  Reset All Filters
                </button>
                <a
                  href={externalUrls.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl inline-flex items-center gap-1"
                >
                  <span>Search on LinkedIn</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedOpportunities.map((opportunity) => {
                  if (opportunity.type === 'workshop') {
                    const matchedWs = dbWorkshops.find((w) => w.id === opportunity.id);
                    if (matchedWs) {
                      return (
                        <WorkshopCard
                          key={matchedWs.id}
                          workshop={matchedWs}
                          onSelectDetails={(ws) => setSelectedWorkshop(ws)}
                          isBookmarked={bookmarks.includes(matchedWs.id)}
                          onToggleBookmark={(id) => toggleBookmark(id)}
                        />
                      );
                    }
                  }
                  return (
                    <OpportunityCard
                      key={opportunity.id}
                      opportunity={opportunity}
                      onSelect={(opp) => {
                        if (opp.type === 'job' || opp.type === 'biotech_job') {
                          navigate(`/jobs/${opp.id}`);
                        } else if (opp.type === 'course') {
                          const matchedCourse = dbCourses.find((c) => c.id === opp.id);
                          if (matchedCourse) {
                            setSelectedCourse(matchedCourse);
                          } else {
                            setSelectedOpportunity(opp);
                          }
                        } else {
                          setSelectedOpportunity(opp);
                        }
                      }}
                      isBookmarked={bookmarks.includes(opportunity.id)}
                      onToggleBookmark={toggleBookmark}
                    />
                  );
                })}
              </div>

              {filteredOpportunities.length > visibleCount && (
                <div className="pt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PORTAL_PAGE_SIZE)}
                    className="px-5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#0B2A5B] text-xs font-bold text-slate-800 dark:text-slate-100 shadow-xs transition-colors cursor-pointer"
                  >
                    Load More Opportunities ({filteredOpportunities.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Detailed Modal */}
        <OpportunityDetailModal
          opportunity={selectedOpportunity}
          onClose={() => setSelectedOpportunity(null)}
          isBookmarked={selectedOpportunity ? bookmarks.includes(selectedOpportunity.id) : false}
          onBookmarkToggle={selectedOpportunity ? () => toggleBookmark(selectedOpportunity.id) : undefined}
        />

        {/* Detailed Workshop Modal */}
        <WorkshopDetailModal
          workshop={selectedWorkshop}
          onClose={() => setSelectedWorkshop(null)}
        />

        {/* Detailed Course Modal */}
        <CourseDetailModal
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
        />

        {/* Submit Opportunity Modal */}
        <SubmitOpportunityModal
          isOpen={isSubmitModalOpen}
          onClose={() => setIsSubmitModalOpen(false)}
        />
      </div>
    </div>
  );
};
