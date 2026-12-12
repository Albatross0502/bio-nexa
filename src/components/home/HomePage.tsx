import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  ArrowRight,
  Compass,
  Download,
  Building2,
  MapPin,
  Briefcase,
  GraduationCap,
  Calendar,
  BookOpen,
  Award,
  Layers,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { careerDirectoryApi } from '../../services/careerDirectory/careerDirectoryApiClient';
import {
  STATIC_EMPLOYERS,
  STATIC_QUALIFICATIONS,
  STATIC_SECTORS,
  STATIC_SUMMARY,
} from '../../services/careerDirectory/careerDirectoryEngine';
import type { CareerDirectorySummary, EmployerRecord, SectorRecord } from '../../types/careerDirectory';

const FEATURED_SECTOR_IDS = [
  'sec-biopharma-biologics',
  'sec-vaccines-immunology',
  'sec-cro-cdmo',
  'sec-diagnostics-genomics',
  'sec-bioinformatics-compbio',
  'sec-public-research',
];

const CURATED_EMPLOYER_SLUGS = [
  'biocon-limited',
  'serum-institute-of-india-sii',
  'syngene-international',
  'bharat-biotech-international-limited',
  'csir-centre-for-cellular-and-molecular-biology-csir-ccmb',
  'medgenome-labs',
];

const WORK_TYPES_PREVIEW = [
  {
    family: 'Research & R&D',
    title: 'Wet Laboratory & Discovery R&D',
    summary: 'Molecular cloning, cell culture, assay development, strain engineering, and CSIR/DBT funded research.',
  },
  {
    family: 'Bioprocess & Manufacturing',
    title: 'Bioprocess, Upstream & Downstream',
    summary: 'Bioreactor scale-up, fermentation, chromatography purification, and GMP biologics production.',
  },
  {
    family: 'Quality, Analytical & Regulatory',
    title: 'Quality Control, QA & Regulatory Affairs',
    summary: 'HPLC/LC-MS analytical testing, cGMP compliance, microbiology QC, and CDSCO/USFDA dossiers.',
  },
  {
    family: 'Diagnostics & Genomics',
    title: 'Molecular Diagnostics & Genomics',
    summary: 'RT-PCR, NGS library preparation, clinical genetics assays, and NABL-accredited diagnostic labs.',
  },
  {
    family: 'Bioinformatics & Data Science',
    title: 'Bioinformatics & Computational Biology',
    summary: 'Genomic pipelines, Python/R biostatistics, structural biology, and computational drug discovery.',
  },
  {
    family: 'Clinical Research & Pharmacovigilance',
    title: 'Clinical Trials & Pharmacovigilance',
    summary: 'Clinical data management, CRA site monitoring, drug safety case processing, and medical writing.',
  },
  {
    family: 'Agriculture, Food & Environment',
    title: 'Agri-Biotech, Food & Environmental',
    summary: 'Marker-assisted breeding, biopesticides, probiotics, food safety microbiology, and bioremediation.',
  },
  {
    family: 'Technical, Commercial & Scientific Support',
    title: 'Field Applications, IP & Technical Support',
    summary: 'Instrument field application specialists, biotech patent analysis, and scientific product management.',
  },
];

export const HomePage: React.FC = () => {
  const { navigate } = useApp();

  const [heroQuery, setHeroQuery] = useState('');
  const [quickQual, setQuickQual] = useState('qual-msc-biotech');
  const [summary, setSummary] = useState<CareerDirectorySummary>(STATIC_SUMMARY);
  const [sectorsWithCounts, setSectorsWithCounts] = useState<
    Array<SectorRecord & { employerCount: number; roleCount: number }>
  >(() =>
    STATIC_SECTORS.map((s) => ({
      ...s,
      employerCount: STATIC_EMPLOYERS.filter((e) => e.sectorId === s.id).length,
      roleCount: s.commonRoleIds.length,
    })),
  );

  useEffect(() => {
    let mounted = true;
    careerDirectoryApi
      .getSummary()
      .then((res) => {
        if (mounted) setSummary(res);
      })
      .catch(() => {});
    careerDirectoryApi
      .listSectors()
      .then((res) => {
        if (mounted && Array.isArray(res.items) && res.items.length > 0) {
          setSectorsWithCounts(res.items);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const previewSectors = useMemo(() => {
    const picked = FEATURED_SECTOR_IDS.map((id) =>
      sectorsWithCounts.find((s) => s.id === id),
    ).filter((s): s is SectorRecord & { employerCount: number; roleCount: number } => Boolean(s));
    return picked.length === 6 ? picked : sectorsWithCounts.slice(0, 6);
  }, [sectorsWithCounts]);

  const curatedEmployers: EmployerRecord[] = useMemo(() => {
    const picked = CURATED_EMPLOYER_SLUGS.map((slug) =>
      STATIC_EMPLOYERS.find((e) => e.slug === slug),
    ).filter((e): e is EmployerRecord => Boolean(e));
    const unique: EmployerRecord[] = [];
    const seen = new Set<string>();
    for (const item of [...picked, ...STATIC_EMPLOYERS]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        unique.push(item);
      }
      if (unique.length === 6) break;
    }
    return unique;
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/career-directory?q=${encodeURIComponent(q)}` : '/career-directory');
  };

  return (
    <div className="pb-28 sm:pb-24">
      {/* ==================================================================== */}
      {/* 1. HERO SECTION                                                      */}
      {/* ==================================================================== */}
      <section className="bg-gradient-to-b from-[#F4F8FB] to-white dark:from-slate-900 dark:to-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 sm:py-16 lg:py-20">
          <div className="max-w-3xl space-y-4 sm:space-y-6">
            <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#14A3A0] leading-snug">
              India Biotechnology Industry &amp; Employment Portal
            </div>

            <h1
              className="text-[28px] sm:text-5xl font-extrabold text-[#0B2A5B] dark:text-white tracking-tight leading-[1.15]"
              style={{ textWrap: 'balance' }}
            >
              Explore Biotechnology Careers Across India
            </h1>

            <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Research verified Indian biotech employers, public research institutes, 16 industry sectors, and 200+ real job roles — then connect directly to live openings, scholarships, workshops, and CSIR/GATE preparation.
            </p>

            {/* Working Search Bar -> /career-directory?q=... */}
            <form onSubmit={handleHeroSearch} className="max-w-2xl pt-0.5">
              <div className="flex flex-col sm:flex-row items-stretch gap-2 p-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl shadow-sm">
                <div className="flex-1 flex items-center gap-2.5 px-3 py-2 min-h-[44px] min-w-0">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Search employers, roles, or cities..."
                    aria-label="Search India Biotechnology Career Directory"
                    className="w-full min-w-0 bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 sm:px-6 py-2.5 bg-[#0B2A5B] hover:bg-blue-900 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <span>Search Directory</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Primary & Secondary CTAs — cleanly spaced on mobile with min 44px touch targets */}
            <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 max-w-xl">
              <button
                type="button"
                onClick={() => navigate('/career-directory')}
                className="min-h-[44px] px-4 py-2.5 text-sm font-semibold bg-[#14A3A0] hover:bg-teal-700 text-white rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>Explore Career Directory</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/career-explorer')}
                className="min-h-[44px] px-4 py-2.5 text-sm font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0B2A5B] dark:text-sky-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#14A3A0] shrink-0" />
                <span>Try Career Explorer</span>
              </button>

              <a
                href={summary.masterPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-3.5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-[#0B2A5B] dark:hover:text-white border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors bg-white/90 dark:bg-slate-900/60"
              >
                <Download className="w-4 h-4 text-[#1F6FB2] dark:text-sky-400 shrink-0" />
                <span>Download Master Research PDF</span>
              </a>

              <button
                type="button"
                onClick={() => navigate('/live-job-portal')}
                data-testid="homepage-live-job-portal-cta"
                className="min-h-[44px] px-4 py-2.5 text-sm font-semibold bg-[#0B2A5B] hover:bg-blue-900 text-white rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Briefcase className="w-4 h-4 text-[#14A3A0] shrink-0" />
                <span>Check Live Job Portal</span>
                <ArrowRight className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              </button>
            </div>
          </div>

          {/* Factual Counts Strip (Honest, Exact Dataset Counts) */}
          <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">
                {summary.counts.employers}
              </div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1">
                Verified Employers &amp; Institutes
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Industry, CROs, CSIR, DBT, ICMR &amp; BioNEST
              </div>
            </div>

            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">
                {summary.counts.roles}
              </div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1">
                Documented Career Roles
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Distinct roles across 8 job families
              </div>
            </div>

            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">
                {summary.counts.sectors}
              </div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1">
                Biotech &amp; Life-Science Sectors
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Core bioeconomy &amp; adjacent tracks
              </div>
            </div>

            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">
                {summary.counts.locations}
              </div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1">
                Indian Hubs &amp; Research Sites
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Clusters, HQs, R&amp;D labs &amp; plants
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 pt-16">
        {/* ================================================================== */}
        {/* 2. SIX-SECTOR PREVIEW GRID                                         */}
        {/* ================================================================== */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2A5B] dark:text-white tracking-tight">
                Explore Biotechnology Sectors in India
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Understand where core biotechnology organizations operate, what products they develop, and which Indian clusters host them.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/career-directory/sectors')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#14A3A0] hover:underline shrink-0 cursor-pointer"
            >
              <span>View all {summary.counts.sectors} sectors</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {previewSectors.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => navigate(`/career-directory/sectors/${sec.slug}`)}
                className="text-left p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#14A3A0]">{sec.ecosystemScope}</span> ·{' '}
                    <span className="font-mono tabular-nums">{sec.employerCount} organizations</span>
                  </div>
                  <h3 className="text-base font-bold text-[#0B2A5B] dark:text-white">{sec.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {sec.overview}
                  </p>
                </div>
                <div className="text-xs font-semibold text-[#0B2A5B] dark:text-sky-300 inline-flex items-center gap-1">
                  <span>Sector guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ================================================================== */}
        {/* 3. CAREER EXPLORER CALLOUT                                         */}
        {/* ================================================================== */}
        <section className="rounded-2xl bg-[#0B2A5B] text-white p-8 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-teal-300 flex items-center gap-1.5">
                <Compass className="w-4 h-4" />
                <span>Interactive Career Explorer</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Not sure what you can do after biotechnology?
              </h2>
              <p className="text-sm text-sky-100 leading-relaxed max-w-2xl">
                Choose your degree, preferred work style (wet lab, bioprocess, quality, computational, clinical, field, or client-facing), and skills to see realistic Indian roles with typical responsibilities, example employers, and indicative salary bands.
              </p>
            </div>

            <div className="lg:col-span-5 bg-white/10 border border-white/15 rounded-xl p-5 space-y-3">
              <label htmlFor="home-quick-qual" className="block text-xs font-semibold text-teal-200">
                Quick-Start: Select Your Qualification
              </label>
              <select
                id="home-quick-qual"
                value={quickQual}
                onChange={(e) => setQuickQual(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-900/80 border border-white/20 text-white focus:outline-none focus:border-teal-300"
              >
                {STATIC_QUALIFICATIONS.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => navigate(`/career-explorer?qual=${encodeURIComponent(quickQual)}`)}
                className="w-full py-2.5 px-4 bg-[#14A3A0] hover:bg-teal-600 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>See Matching Career Roles</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* ================================================================== */}
        {/* 4. CURATED 6-EMPLOYER PREVIEW (NO "CURRENTLY HIRING" CLAIMS)       */}
        {/* ================================================================== */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2A5B] dark:text-white tracking-tight">
                Verified Indian Biotech Employers &amp; Research Institutes
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Evergreen directory profiles with official websites, headquarters, and verified Indian clusters. Check each organization’s official careers page or our live Jobs board for current openings.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/career-directory/employers')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#14A3A0] hover:underline shrink-0 cursor-pointer"
            >
              <span>Browse all {summary.counts.employers} organizations</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {curatedEmployers.map((emp) => (
              <article
                key={emp.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#14A3A0]">{emp.sectorName}</span> · {emp.category}
                  </div>
                  <h3 className="text-base font-bold text-[#0B2A5B] dark:text-white">
                    <button
                      type="button"
                      onClick={() => navigate(`/career-directory/employers/${emp.slug}`)}
                      className="text-left hover:text-[#14A3A0] transition-colors cursor-pointer"
                    >
                      {emp.name}
                    </button>
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {emp.headquarters}, {emp.headquartersState}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {emp.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => navigate(`/career-directory/employers/${emp.slug}`)}
                    className="font-semibold text-[#0B2A5B] dark:text-sky-300 hover:underline cursor-pointer"
                  >
                    Organization Profile &rarr;
                  </button>
                  <a
                    href={emp.officialCareersUrl || emp.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-500 hover:text-[#14A3A0]"
                  >
                    <span>Official Site</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ================================================================== */}
        {/* 5. TYPES OF WORK PREVIEW                                           */}
        {/* ================================================================== */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2A5B] dark:text-white tracking-tight">
                Types of Work in Biotechnology
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Biotechnology careers span far beyond academic benchwork. Inspect all 8 functional families and their day-to-day responsibilities.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/career-directory/roles')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#14A3A0] hover:underline shrink-0 cursor-pointer"
            >
              <span>Explore all {summary.counts.roles} roles</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORK_TYPES_PREVIEW.map((wt) => (
              <button
                key={wt.family}
                type="button"
                onClick={() => navigate(`/career-directory/roles?family=${encodeURIComponent(wt.family)}`)}
                className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors space-y-1.5 cursor-pointer"
              >
                <h3 className="text-sm font-bold text-[#0B2A5B] dark:text-white">{wt.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{wt.summary}</p>
              </button>
            ))}
          </div>
        </section>

        {/* ================================================================== */}
        {/* 6. OPPORTUNITY SHORTCUTS & LIVE BIO-INEXA PORTALS                  */}
        {/* ================================================================== */}
        <section
          aria-labelledby="homepage-opportunity-shortcuts-heading"
          className="space-y-6 pt-6 border-t border-slate-200 dark:border-slate-800"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <h2
                id="homepage-opportunity-shortcuts-heading"
                className="text-2xl sm:text-3xl font-bold text-[#0B2A5B] dark:text-white tracking-tight"
              >
                Opportunities &amp; Live Job Portal
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Direct access to BIO-INEXA&apos;s curated biotech jobs, research internships, hands-on workshops, courses, and live external job discovery portal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/opportunities')}
              className="text-xs sm:text-sm font-semibold text-[#1F6FB2] dark:text-sky-400 hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>All Opportunities (13 Branches)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 6 Prominent Homepage Opportunity Shortcuts */}
          <div
            data-testid="homepage-opportunity-shortcuts"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {[
              {
                icon: Briefcase,
                title: 'Jobs',
                desc: 'Verified biotech R&D, bioprocess, QC/QA & institute vacancies.',
                path: '/jobs',
                accent: 'text-[#0B2A5B] dark:text-sky-300',
                ctaLabel: 'Browse jobs',
              },
              {
                icon: GraduationCap,
                title: 'Internships',
                desc: 'Summer research fellowships, dissertations & lab internships.',
                path: '/internships',
                accent: 'text-[#1F6FB2] dark:text-sky-300',
                ctaLabel: 'View internships',
              },
              {
                icon: Award,
                title: 'Scholarships',
                desc: '27 Indian & International biotech scholarships, Master’s courses & 2028 planner.',
                path: '/scholarships',
                accent: 'text-[#14A3A0] dark:text-teal-300',
                ctaLabel: 'Explore scholarships',
              },
              {
                icon: Calendar,
                title: 'Workshops',
                desc: 'Wet-lab, CRISPR, bioinformatics & Indian institute trainings.',
                path: '/workshops',
                accent: 'text-[#14A3A0] dark:text-teal-300',
                ctaLabel: 'Explore workshops',
              },
              {
                icon: BookOpen,
                title: 'Courses',
                desc: 'Curated online biotechnology courses & structured study guides.',
                path: '/courses',
                accent: 'text-[#2E9D57] dark:text-emerald-300',
                ctaLabel: 'Open courses',
              },
              {
                icon: Compass,
                title: 'Live Job Portal',
                desc: 'Live Google Search discovery & official employer career portals.',
                path: '/live-job-portal',
                accent: 'text-white',
                highlight: true,
                ctaLabel: 'Open live portal',
              },
            ].map((portal) => {
              const Icon = portal.icon;
              return (
                <button
                  key={portal.path}
                  type="button"
                  onClick={() => navigate(portal.path)}
                  className={`text-left p-5 rounded-xl border transition-all flex flex-col justify-between gap-4 cursor-pointer group ${
                    portal.highlight
                      ? 'bg-[#0B2A5B] hover:bg-blue-950 border-[#0B2A5B] text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-[#14A3A0] hover:shadow-xs'
                  }`}
                >
                  <div className="space-y-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        portal.highlight
                          ? 'bg-white/15 text-[#14A3A0] border border-white/20'
                          : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 ' + portal.accent
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div
                        className={`text-base font-bold ${
                          portal.highlight ? 'text-white' : 'text-[#0B2A5B] dark:text-white'
                        }`}
                      >
                        {portal.title}
                      </div>
                      <p
                        className={`text-xs leading-relaxed ${
                          portal.highlight ? 'text-sky-100/90' : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {portal.desc}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`text-xs font-semibold inline-flex items-center gap-1 ${
                      portal.highlight
                        ? 'text-teal-300 group-hover:text-teal-200'
                        : 'text-[#1F6FB2] dark:text-sky-400 group-hover:text-[#0B2A5B] dark:group-hover:text-sky-300'
                    }`}
                  >
                    <span>{portal.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Secondary Preparation & Higher Education Reference Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <button
              type="button"
              onClick={() => navigate('/scholarships/masters-courses')}
              className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 hover:border-[#14A3A0] transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#14A3A0] shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0B2A5B] dark:text-white">Biotech Master&apos;s Abroad</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">10 university programmes across Italy, Germany, Ireland &amp; Taiwan.</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/exams')}
              className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 hover:border-[#14A3A0] transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0B2A5B] dark:text-sky-300 shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0B2A5B] dark:text-white">CSIR NET, GATE BT &amp; DBT-BET Prep</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Exam syllabi, schedules, previous papers &amp; timed practice.</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/scholarships/guidance')}
              className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 hover:border-[#14A3A0] transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#1F6FB2] dark:text-sky-300 shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0B2A5B] dark:text-white">2028 Intake Checklist &amp; Guide</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Interactive 12-item document checklist, eligibility &amp; suggested calendar.</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          </div>

          {/* Quiet Footer Strip for Reference Tools */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={() => navigate('/career-directory/salary-guide')}
                className="font-semibold text-[#0B2A5B] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Indicative Salary Guide
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => navigate('/career-directory/qualifications')}
                className="font-semibold text-[#0B2A5B] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Degree Pathways
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => navigate('/career-directory/locations')}
                className="font-semibold text-[#0B2A5B] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Indian Biotech Hubs
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => navigate('/career-directory/sources')}
                className="font-semibold text-[#0B2A5B] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Research Methodology &amp; CSV/PDF Downloads
              </button>
            </div>
            <div className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Building2 className="w-3.5 h-3.5" />
              <span>Data verified as of {summary.dataDate}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
