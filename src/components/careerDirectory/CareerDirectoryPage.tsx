import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Download,
  Plus,
  Compass,
  ExternalLink,
  ArrowRight,
  Building2,
  MapPin,
  Briefcase,
  Globe2,
} from 'lucide-react';
import { CountryFlagBadge } from '../ui';
import { useApp } from '../../context/AppContext';
import { careerDirectoryApi } from '../../services/careerDirectory/careerDirectoryApiClient';
import {
  STATIC_SUMMARY,
  STATIC_SECTORS,
  STATIC_SALARY_RANGES,
  STATIC_QUALIFICATIONS,
  STATIC_SKILLS,
  STATIC_STATISTICS,
  STATIC_SOURCES,
  type UnifiedSearchResult,
} from '../../services/careerDirectory/careerDirectoryEngine';
import type {
  CareerDirectorySummary,
  EmployerRecord,
  LocationRecord,
  QualificationRecord,
  RoleRecord,
  SalaryRangeRecord,
  SectorRecord,
  SkillRecord,
  SourceRecord,
  StatisticRecord,
} from '../../types/careerDirectory';
import { SuggestEmployerModal } from './SuggestEmployerModal';
import {
  LocationsDirectoryView,
  QualificationsView,
  SalaryGuideView,
  SkillsMatrixView,
  SourcesAndDownloadsView,
} from './CareerDirectoryReferenceViews';
import {
  PDF_2026_ELIGIBILITY_CAUTIONS,
  PDF_2026_JOB_FAMILY_MAP,
} from '../../data/careerDirectory/industryDirectoryPdf2026';

export type CareerDirectorySection =
  | 'overview'
  | 'employers'
  | 'sectors'
  | 'roles'
  | 'locations'
  | 'salary-guide'
  | 'qualifications'
  | 'skills'
  | 'sources';

const SECTION_TABS: Array<{ id: CareerDirectorySection; label: string; path: string }> = [
  { id: 'overview', label: 'Overview', path: '/career-directory' },
  { id: 'employers', label: 'Employers', path: '/career-directory/employers' },
  { id: 'sectors', label: 'Sectors', path: '/career-directory/sectors' },
  { id: 'roles', label: 'Roles', path: '/career-directory/roles' },
  { id: 'locations', label: 'Locations', path: '/career-directory/locations' },
  { id: 'salary-guide', label: 'Salary Guide', path: '/career-directory/salary-guide' },
  { id: 'qualifications', label: 'Qualifications', path: '/career-directory/qualifications' },
  { id: 'skills', label: 'Skills', path: '/career-directory/skills' },
  { id: 'sources', label: 'Sources & PDF', path: '/career-directory/sources' },
];

export const CareerDirectoryPage: React.FC<{ initialSection?: CareerDirectorySection }> = ({
  initialSection = 'overview',
}) => {
  const { currentPath, navigate } = useApp();

  const [section, setSection] = useState<CareerDirectorySection>(initialSection);
  const [summary, setSummary] = useState<CareerDirectorySummary>(STATIC_SUMMARY);
  const [suggestOpen, setSuggestOpen] = useState(false);

  // Unified search (used on Overview)
  const [globalQuery, setGlobalQuery] = useState('');
  const [unifiedResult, setUnifiedResult] = useState<UnifiedSearchResult | null>(null);

  // Employers state
  const [empSearch, setEmpSearch] = useState('');
  const [empSector, setEmpSector] = useState('all');
  const [empState, setEmpState] = useState('all');
  const [empCategory, setEmpCategory] = useState('all');
  const [empPage, setEmpPage] = useState(1);
  const [employersData, setEmployersData] = useState<{
    items: EmployerRecord[];
    total: number;
    totalPages: number;
    facets: { states: string[]; categories: string[]; jobFamilies: string[] };
  }>({ items: [], total: 0, totalPages: 1, facets: { states: [], categories: [], jobFamilies: [] } });

  // Sectors state
  const [sectorsList, setSectorsList] = useState<Array<SectorRecord & { employerCount: number; roleCount: number }>>([]);
  const [sectorScopeFilter, setSectorScopeFilter] = useState<string>('all');

  // Roles state
  const [roleSearch, setRoleSearch] = useState('');
  const [roleFamily, setRoleFamily] = useState('all');
  const [roleWorkType, setRoleWorkType] = useState('all');
  const [roleSector, setRoleSector] = useState('all');
  const [roleExp, setRoleExp] = useState('all');
  const [rolePage, setRolePage] = useState(1);
  const [rolesData, setRolesData] = useState<{
    items: RoleRecord[];
    total: number;
    totalPages: number;
    facets: { jobFamilies: string[]; workTypes: string[]; experienceLevels: string[] };
  }>({ items: [], total: 0, totalPages: 1, facets: { jobFamilies: [], workTypes: [], experienceLevels: [] } });

  // Locations state
  const [locSearch, setLocSearch] = useState('');
  const [locState, setLocState] = useState('all');
  const [locType, setLocType] = useState('all');
  const [locPage, setLocPage] = useState(1);
  const [locationsData, setLocationsData] = useState<{
    items: LocationRecord[];
    total: number;
    totalPages: number;
    facets: { states: string[]; locationTypes: string[]; tierLabels: string[] };
  }>({ items: [], total: 0, totalPages: 1, facets: { states: [], locationTypes: [], tierLabels: [] } });

  // Reference datasets
  const [refGuide, setRefGuide] = useState<{
    salaryRanges: SalaryRangeRecord[];
    qualifications: QualificationRecord[];
    skills: SkillRecord[];
    statistics: StatisticRecord[];
    sources: SourceRecord[];
    limitations: string[];
    masterPdfUrl: string;
  }>({
    salaryRanges: STATIC_SALARY_RANGES,
    qualifications: STATIC_QUALIFICATIONS,
    skills: STATIC_SKILLS,
    statistics: STATIC_STATISTICS,
    sources: STATIC_SOURCES,
    limitations: STATIC_SUMMARY.limitations,
    masterPdfUrl: STATIC_SUMMARY.masterPdfUrl,
  });

  // Sync section & query params from route
  useEffect(() => {
    setSection(initialSection);
    const qIdx = currentPath.indexOf('?');
    if (qIdx === -1) return;
    const sp = new URLSearchParams(currentPath.slice(qIdx + 1));
    const qParam = sp.get('q') || '';
    const secParam = sp.get('sector') || '';
    const famParam = sp.get('family') || '';
    const stateParam = sp.get('state') || '';
    const skillParam = sp.get('skill') || '';

    if (qParam) {
      setGlobalQuery(qParam);
      if (initialSection === 'employers') setEmpSearch(qParam);
      if (initialSection === 'roles') setRoleSearch(qParam);
      if (initialSection === 'locations') setLocSearch(qParam);
    }
    if (secParam) {
      setEmpSector(secParam);
      setRoleSector(secParam);
    }
    if (famParam) setRoleFamily(famParam);
    if (stateParam) {
      setEmpState(stateParam);
      setLocState(stateParam);
    }
    if (skillParam) setRoleSearch(skillParam);
  }, [initialSection, currentPath]);

  // Load summary + sectors + reference guide once
  useEffect(() => {
    careerDirectoryApi.getSummary().then(setSummary).catch(() => {});
    careerDirectoryApi
      .listSectors()
      .then((res) => setSectorsList(res.items))
      .catch(() => {});
    careerDirectoryApi.getSalaryAndReferenceGuide().then(setRefGuide).catch(() => {});
  }, []);

  // Load unified search when on overview
  useEffect(() => {
    if (section !== 'overview') return;
    careerDirectoryApi.searchUnified(globalQuery).then(setUnifiedResult).catch(() => {});
  }, [section, globalQuery]);

  // Load employers when on employers tab
  const loadEmployers = useCallback(() => {
    careerDirectoryApi
      .listEmployers({
        q: empSearch || undefined,
        sectorId: empSector !== 'all' ? empSector : undefined,
        state: empState !== 'all' ? empState : undefined,
        category: empCategory !== 'all' ? empCategory : undefined,
        page: empPage,
        limit: 18,
      })
      .then((res) => setEmployersData(res))
      .catch(() => {});
  }, [empSearch, empSector, empState, empCategory, empPage]);

  useEffect(() => {
    if (section === 'employers') loadEmployers();
  }, [section, loadEmployers]);

  // Load roles when on roles tab
  const loadRoles = useCallback(() => {
    careerDirectoryApi
      .listRoles({
        q: roleSearch || undefined,
        jobFamily: roleFamily !== 'all' ? roleFamily : undefined,
        workType: roleWorkType !== 'all' ? roleWorkType : undefined,
        sectorId: roleSector !== 'all' ? roleSector : undefined,
        experienceLevel: roleExp !== 'all' ? roleExp : undefined,
        page: rolePage,
        limit: 18,
      })
      .then((res) => setRolesData(res))
      .catch(() => {});
  }, [roleSearch, roleFamily, roleWorkType, roleSector, roleExp, rolePage]);

  useEffect(() => {
    if (section === 'roles') loadRoles();
  }, [section, loadRoles]);

  // Load locations when on locations tab
  useEffect(() => {
    if (section !== 'locations') return;
    careerDirectoryApi
      .listLocations({
        q: locSearch || undefined,
        state: locState !== 'all' ? locState : undefined,
        locationType: locType !== 'all' ? locType : undefined,
        page: locPage,
        limit: 18,
      })
      .then((res) => setLocationsData(res))
      .catch(() => {});
  }, [section, locSearch, locState, locType, locPage]);

  const handleOverviewSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(
      globalQuery.trim()
        ? `/career-directory?q=${encodeURIComponent(globalQuery.trim())}`
        : '/career-directory',
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <SuggestEmployerModal isOpen={suggestOpen} onClose={() => setSuggestOpen(false)} />

      {/* Top Header */}
      <header className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="bio-eyebrow text-xs font-semibold uppercase tracking-wider text-[#14A3A0]">
              India Biotechnology Industry &amp; Employment Research Reference · Updated {summary.dataDate}
            </div>
            <h1 className="bio-h1-page font-bold text-[#0B2A5B] dark:text-white tracking-tight">
              India Biotechnology Career Directory
            </h1>
            <p className="bio-body text-slate-600 dark:text-slate-300 leading-relaxed">
              Verified reference map of{' '}
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {summary.counts.employers}
              </span>{' '}
              employers &amp; public research institutes,{' '}
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {summary.counts.roles}
              </span>{' '}
              distinct career roles,{' '}
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {summary.counts.sectors}
              </span>{' '}
              sectors, and{' '}
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {summary.counts.locations}
              </span>{' '}
              Indian clusters &amp; facilities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/career-explorer')}
              className="min-h-[44px] md:min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-[15px] md:text-xs font-semibold bg-[#14A3A0] hover:bg-teal-700 text-white rounded-lg transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Career Explorer</span>
            </button>
            <button
              type="button"
              onClick={() => setSuggestOpen(true)}
              className="min-h-[44px] md:min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-[15px] md:text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Suggest an Employer</span>
            </button>
            <a
              href={summary.masterPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] md:min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-[15px] md:text-xs font-semibold bg-[#0B2A5B] hover:bg-blue-900 text-white rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Master PDF</span>
            </a>
          </div>
        </div>

        {/* Clean Underline Sub-Navigation */}
        <nav
          aria-label="Career Directory sections"
          className="flex items-center gap-5 overflow-x-auto border-b border-slate-200 dark:border-slate-800 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {SECTION_TABS.map((tab) => {
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => navigate(tab.path)}
                className={`relative min-h-[44px] py-3 text-[15px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0B2A5B] dark:text-sky-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#0B2A5B] dark:hover:text-white'
                }`}
              >
                {tab.label}
                {active && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#14A3A0]" />}
              </button>
            );
          })}
        </nav>
      </header>

      {/* ==================================================================== */}
      {/* OVERVIEW SECTION                                                     */}
      {/* ==================================================================== */}
      {section === 'overview' && (
        <div className="space-y-10">
          {/* Unified Search Bar */}
          <form onSubmit={handleOverviewSearchSubmit} className="max-w-3xl">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl shadow-xs">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 ml-2.5 shrink-0" />
                <input
                  type="text"
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder="Search biotech company, institute, role, or city..."
                  aria-label="Search Career Directory"
                  className="flex-1 min-w-0 bg-transparent text-base md:text-sm py-2 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                />
              </div>
              {globalQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setGlobalQuery('');
                    navigate('/career-directory');
                  }}
                  className="min-h-[40px] md:min-h-0 text-[15px] md:text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="min-h-[44px] md:min-h-[38px] w-full sm:w-auto px-4 py-2 text-[15px] md:text-xs font-semibold bg-[#0B2A5B] hover:bg-blue-900 text-white rounded-lg cursor-pointer shrink-0"
              >
                Search
              </button>
            </div>
          </form>

          {/* Summary Metrics Strip */}
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Verified Organizations', value: summary.counts.employers, sub: 'Industry, CRO & Public Labs', path: '/career-directory/employers' },
              { label: 'Distinct Career Roles', value: summary.counts.roles, sub: 'Across 8 job families', path: '/career-directory/roles' },
              { label: 'Biotech Sectors', value: summary.counts.sectors, sub: 'Core & adjacent life sciences', path: '/career-directory/sectors' },
              { label: 'Clusters & Locations', value: summary.counts.locations, sub: 'Pan-India hubs & sites', path: '/career-directory/locations' },
            ].map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => navigate(m.path)}
                className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors cursor-pointer"
              >
                <div className="text-sm md:text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {m.label}
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300 mt-1">
                  {m.value}
                </div>
                <div className="text-sm md:text-xs text-slate-500 dark:text-slate-400 mt-0.5">{m.sub}</div>
              </button>
            ))}
          </div>

          {unifiedResult && (
            <div className="space-y-10">
              {/* Matched Employers */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="bio-h2 text-[#0B2A5B] dark:text-white">
                    {globalQuery.trim()
                      ? `Matching Organizations (${unifiedResult.counts.employers})`
                      : 'Representative Indian Organizations'}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        globalQuery.trim()
                          ? `/career-directory/employers?q=${encodeURIComponent(globalQuery.trim())}`
                          : '/career-directory/employers',
                      )
                    }
                    className="inline-flex items-center gap-1 text-[15px] md:text-xs font-semibold text-[#14A3A0] hover:underline cursor-pointer"
                  >
                    <span>Browse all employers</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                {unifiedResult.employers.length === 0 ? (
                  <p className="bio-body text-slate-500 dark:text-slate-400">No organizations matched "{globalQuery}".</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {unifiedResult.employers.slice(0, 6).map((emp) => (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => navigate(`/career-directory/employers/${emp.slug}`)}
                        className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors space-y-1.5 cursor-pointer"
                      >
                        <div className="text-sm md:text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-[#14A3A0]">{emp.sectorName}</span> · {emp.headquarters}, {emp.headquartersState}
                        </div>
                        <div className="bio-card-title text-[#0B2A5B] dark:text-white">{emp.name}</div>
                        <p className="bio-card-desc text-slate-600 dark:text-slate-300 line-clamp-2">{emp.description}</p>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Matched Roles */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="bio-h2 text-[#0B2A5B] dark:text-white">
                    {globalQuery.trim()
                      ? `Matching Career Roles (${unifiedResult.counts.roles})`
                      : 'Representative Biotechnology Roles'}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        globalQuery.trim()
                          ? `/career-directory/roles?q=${encodeURIComponent(globalQuery.trim())}`
                          : '/career-directory/roles',
                      )
                    }
                    className="inline-flex items-center gap-1 text-[15px] md:text-xs font-semibold text-[#14A3A0] hover:underline cursor-pointer"
                  >
                    <span>Browse all roles</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                {unifiedResult.roles.length === 0 ? (
                  <p className="bio-body text-slate-500 dark:text-slate-400">No roles matched "{globalQuery}".</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {unifiedResult.roles.slice(0, 6).map((role) => (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => navigate(`/career-directory/roles/${role.slug}`)}
                        className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors space-y-1.5 cursor-pointer"
                      >
                        <div className="text-sm md:text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-[#14A3A0]">{role.jobFamily}</span> · {role.workType}
                        </div>
                        <div className="bio-card-title text-[#0B2A5B] dark:text-white">{role.title}</div>
                        <p className="bio-card-desc text-slate-600 dark:text-slate-300 line-clamp-2">{role.workDescription}</p>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* EMPLOYERS SECTION                                                    */}
      {/* ==================================================================== */}
      {section === 'employers' && (
        <div className="space-y-6">
          <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              <strong>Directory Reference Notice:</strong> Every listing below represents a verified Indian biotechnology or life-sciences organization — not a claim of active recruitment. Check official careers links or the BIO-INEXA Live Jobs board for open vacancies.
            </span>
            <button
              type="button"
              onClick={() => navigate('/jobs')}
              className="min-h-[40px] inline-flex items-center gap-1.5 font-semibold text-[#0B2A5B] dark:text-sky-300 hover:underline shrink-0 cursor-pointer"
            >
              <Briefcase className="w-4 h-4" />
              <span>Live Jobs Board</span>
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#F0F6FA] dark:bg-[#0D1B2E] border border-[#CFE5FC] dark:border-[#1D3E66] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="text-sm font-bold text-[#071D38] dark:text-white flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
                <span>Looking for International Biotech Employers &amp; Research Institutes?</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <CountryFlagBadge country="USA" compact />
                <CountryFlagBadge country="UK" compact />
                <CountryFlagBadge country="Germany" compact />
                <CountryFlagBadge country="Singapore" compact />
                <CountryFlagBadge country="Switzerland" compact />
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/international-directory')}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#071D38] hover:bg-[#12385A] dark:bg-[#0F7A6E] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>View 15-Country Employer Directory</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              type="text"
              value={empSearch}
              onChange={(e) => {
                setEmpSearch(e.target.value);
                setEmpPage(1);
              }}
              placeholder="Search organization, activity, skill, or city..."
              aria-label="Search employers"
              className="md:col-span-2 min-h-[44px] md:min-h-[40px] px-3.5 py-2 text-base md:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
            />
            <select
              value={empSector}
              onChange={(e) => {
                setEmpSector(e.target.value);
                setEmpPage(1);
              }}
              aria-label="Filter employers by sector"
              className="min-h-[44px] md:min-h-[40px] px-3 py-2 text-base md:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            >
              <option value="all">All 16 Sectors</option>
              {STATIC_SECTORS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortName}
                </option>
              ))}
            </select>
            <select
              value={empState}
              onChange={(e) => {
                setEmpState(e.target.value);
                setEmpPage(1);
              }}
              aria-label="Filter employers by state"
              className="min-h-[44px] md:min-h-[40px] px-3 py-2 text-base md:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            >
              <option value="all">All States &amp; UTs</option>
              {employersData.facets.states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <select
              value={empCategory}
              onChange={(e) => {
                setEmpCategory(e.target.value);
                setEmpPage(1);
              }}
              aria-label="Filter employers by category"
              className="min-h-[44px] md:min-h-[40px] px-3 py-2 text-base md:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            >
              <option value="all">All Categories</option>
              {employersData.facets.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm md:text-xs text-slate-600 dark:text-slate-400">
            <span>
              Showing <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{employersData.items.length}</span> of{' '}
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{employersData.total}</span> verified organizations
            </span>
            {(empSearch || empSector !== 'all' || empState !== 'all' || empCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setEmpSearch('');
                  setEmpSector('all');
                  setEmpState('all');
                  setEmpCategory('all');
                  setEmpPage(1);
                }}
                className="min-h-[38px] md:min-h-0 text-[#14A3A0] font-semibold hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {employersData.items.map((emp) => (
              <article
                key={emp.id}
                className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="text-sm md:text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#14A3A0]">{emp.sectorName}</span> · {emp.category}
                  </div>
                  <h3 className="bio-card-title text-[#0B2A5B] dark:text-white">
                    <button
                      type="button"
                      onClick={() => navigate(`/career-directory/employers/${emp.slug}`)}
                      className="bio-card-title text-left hover:text-[#14A3A0] transition-colors cursor-pointer"
                    >
                      {emp.name}
                    </button>
                  </h3>
                  <div className="text-sm md:text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {emp.headquarters}, {emp.headquartersState}
                    </span>
                  </div>
                  <p className="bio-card-desc text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {emp.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[15px] md:text-xs">
                  <button
                    type="button"
                    onClick={() => navigate(`/career-directory/employers/${emp.slug}`)}
                    className="min-h-[40px] md:min-h-0 font-semibold text-[#0B2A5B] dark:text-sky-300 hover:underline cursor-pointer"
                  >
                    View Profile &rarr;
                  </button>
                  <a
                    href={emp.officialCareersUrl || emp.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] md:min-h-0 inline-flex items-center gap-1 text-slate-500 hover:text-[#14A3A0]"
                  >
                    <span>{emp.officialCareersUrl ? 'Careers' : 'Website'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {employersData.totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800 text-sm">
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                Page {empPage} of {employersData.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={empPage <= 1}
                  onClick={() => setEmpPage((p) => p - 1)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={empPage >= employersData.totalPages}
                  onClick={() => setEmpPage((p) => p + 1)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* SECTORS SECTION                                                      */}
      {/* ==================================================================== */}
      {section === 'sectors' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {['all', 'Core Biotechnology', 'Adjacent Life Sciences', 'Public & Academic Ecosystem'].map((scope) => (
              <button
                key={scope}
                type="button"
                onClick={() => setSectorScopeFilter(scope)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  sectorScopeFilter === scope
                    ? 'bg-[#0B2A5B] text-white border-[#0B2A5B]'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-[#14A3A0]'
                }`}
              >
                {scope === 'all' ? 'All 16 Sectors' : scope}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {sectorsList
              .filter((s) => sectorScopeFilter === 'all' || s.ecosystemScope === sectorScopeFilter)
              .map((sec) => (
                <article
                  key={sec.id}
                  className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#14A3A0]">{sec.ecosystemScope}</span> ·{' '}
                      <span className="font-mono tabular-nums">{sec.employerCount} employers</span> ·{' '}
                      <span className="font-mono tabular-nums">{sec.roleCount} roles</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0B2A5B] dark:text-white">
                      <button
                        type="button"
                        onClick={() => navigate(`/career-directory/sectors/${sec.slug}`)}
                        className="text-left hover:text-[#14A3A0] cursor-pointer"
                      >
                        {sec.name}
                      </button>
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{sec.overview}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      <strong>Key Hubs:</strong> {sec.supportedLocations.slice(0, 4).join(' · ')}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <button
                      type="button"
                      onClick={() => navigate(`/career-directory/sectors/${sec.slug}`)}
                      className="font-semibold text-[#0B2A5B] dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      Explore Sector Guide &rarr;
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/career-directory/employers?sector=${encodeURIComponent(sec.id)}`)}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-[#14A3A0] cursor-pointer"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Employers</span>
                    </button>
                  </div>
                </article>
              ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ROLES SECTION                                                        */}
      {/* ==================================================================== */}
      {section === 'roles' && (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              type="text"
              value={roleSearch}
              onChange={(e) => {
                setRoleSearch(e.target.value);
                setRolePage(1);
              }}
              placeholder="Search role title, skill (HPLC, NGS, GMP), or task..."
              aria-label="Search career roles"
              className="md:col-span-2 min-h-[44px] md:min-h-[40px] px-3.5 py-2 text-base md:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
            />
            <select
              value={roleFamily}
              onChange={(e) => {
                setRoleFamily(e.target.value);
                setRolePage(1);
              }}
              aria-label="Filter roles by job family"
              className="min-h-[44px] md:min-h-[40px] px-3 py-2 text-base md:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            >
              <option value="all">All 8 Job Families</option>
              {rolesData.facets.jobFamilies.map((jf) => (
                <option key={jf} value={jf}>
                  {jf}
                </option>
              ))}
            </select>
            <select
              value={roleWorkType}
              onChange={(e) => {
                setRoleWorkType(e.target.value);
                setRolePage(1);
              }}
              aria-label="Filter roles by work type"
              className="min-h-[44px] md:min-h-[40px] px-3 py-2 text-base md:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            >
              <option value="all">All Work Types</option>
              {rolesData.facets.workTypes.map((wt) => (
                <option key={wt} value={wt}>
                  {wt}
                </option>
              ))}
            </select>
            <select
              value={roleExp}
              onChange={(e) => {
                setRoleExp(e.target.value);
                setRolePage(1);
              }}
              aria-label="Filter roles by experience level"
              className="min-h-[44px] md:min-h-[40px] px-3 py-2 text-base md:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            >
              <option value="all">All Career Stages</option>
              {rolesData.facets.experienceLevels.map((el) => (
                <option key={el} value={el}>
                  {el}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm md:text-xs text-slate-600 dark:text-slate-400">
            <span>
              Showing <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{rolesData.items.length}</span> of{' '}
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{rolesData.total}</span> distinct career roles
            </span>
            {(roleSearch || roleFamily !== 'all' || roleWorkType !== 'all' || roleSector !== 'all' || roleExp !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setRoleSearch('');
                  setRoleFamily('all');
                  setRoleWorkType('all');
                  setRoleSector('all');
                  setRoleExp('all');
                  setRolePage(1);
                }}
                className="min-h-[38px] md:min-h-0 text-[#14A3A0] font-semibold hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rolesData.items.map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => navigate(`/career-directory/roles/${role.slug}`)}
                className="text-left p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-1.5">
                  <div className="text-sm md:text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#14A3A0]">{role.jobFamily}</span> · {role.workType}
                  </div>
                  <h3 className="bio-card-title text-[#0B2A5B] dark:text-white">{role.title}</h3>
                  <p className="bio-card-desc text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {role.workDescription}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-sm md:text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                  <span>{role.typicalExperienceLevel}</span>
                  <span className="font-semibold text-[#0B2A5B] dark:text-sky-300">Role Guide &rarr;</span>
                </div>
              </button>
            ))}
          </div>

          {rolesData.totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800 text-sm md:text-xs">
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                Page {rolePage} of {rolesData.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={rolePage <= 1}
                  onClick={() => setRolePage((p) => p - 1)}
                  className="min-h-[40px] md:min-h-0 px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={rolePage >= rolesData.totalPages}
                  onClick={() => setRolePage((p) => p + 1)}
                  className="min-h-[40px] md:min-h-0 px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
          {/* Nov 2026 Directory PDF — Job Family Map & Important Eligibility Cautions */}
          <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
            <h3 className="bio-h3 text-[#0B2A5B] dark:text-white">
              Job Family Map: Where a Biotechnology Degree Can Be Applied
            </h3>
            <div className="bio-table-wrap border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
              <table className="w-full text-left border-collapse text-sm md:text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                    <th className="py-2.5 px-4 font-semibold">Work Area</th>
                    <th className="py-2.5 px-4 font-semibold">Typical Tasks</th>
                    <th className="py-2.5 px-4 font-semibold">Useful Skills / Tools</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {PDF_2026_JOB_FAMILY_MAP.map((row) => (
                    <tr key={row.workArea} className="align-top">
                      <td className="py-2.5 px-4 font-bold text-[#0B2A5B] dark:text-white sm:whitespace-nowrap">
                        {row.workArea}
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{row.typicalTasks}</td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">{row.usefulSkills}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-2 text-sm md:text-xs text-amber-950 dark:text-amber-200">
              <h4 className="font-bold">Important Eligibility Cautions</h4>
              <ul className="list-disc pl-5 space-y-1">
                {PDF_2026_ELIGIBILITY_CAUTIONS.map((caution) => (
                  <li key={caution}>{caution}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}

      {/* ==================================================================== */}
      {/* LOCATIONS / SALARY / QUALIFICATIONS / SKILLS / SOURCES               */}
      {/* ==================================================================== */}
      {section === 'locations' && (
        <LocationsDirectoryView
          locations={locationsData.items}
          total={locationsData.total}
          page={locPage}
          totalPages={locationsData.totalPages}
          search={locSearch}
          stateFilter={locState}
          typeFilter={locType}
          states={locationsData.facets.states}
          locationTypes={locationsData.facets.locationTypes}
          onSearchChange={(v) => {
            setLocSearch(v);
            setLocPage(1);
          }}
          onStateChange={(v) => {
            setLocState(v);
            setLocPage(1);
          }}
          onTypeChange={(v) => {
            setLocType(v);
            setLocPage(1);
          }}
          onPageChange={setLocPage}
          onSelectEmployer={(eid) => navigate(`/career-directory/employers/${eid}`)}
        />
      )}

      {section === 'salary-guide' && <SalaryGuideView salaryRanges={refGuide.salaryRanges} />}

      {section === 'qualifications' && (
        <QualificationsView
          qualifications={refGuide.qualifications}
          onExploreQualification={(qid) => navigate(`/career-explorer?qual=${encodeURIComponent(qid)}`)}
        />
      )}

      {section === 'skills' && (
        <SkillsMatrixView
          skills={refGuide.skills}
          onSelectSkillRoleSearch={(skillName) =>
            navigate(`/career-directory/roles?skill=${encodeURIComponent(skillName)}`)
          }
        />
      )}

      {section === 'sources' && (
        <SourcesAndDownloadsView
          statistics={refGuide.statistics}
          sources={refGuide.sources}
          limitations={refGuide.limitations}
          masterPdfUrl={refGuide.masterPdfUrl}
        />
      )}
    </div>
  );
};
