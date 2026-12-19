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
  Globe2,
  ExternalLink,
  ChevronRight,
  Clock,
  CheckCircle2,
  ClipboardCheck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { careerDirectoryApi } from '../../services/careerDirectory/careerDirectoryApiClient';
import summaryJson from '../../data/careerDirectory/summary.json';
import sectorsJson from '../../data/careerDirectory/sectors.json';
import qualificationsJson from '../../data/careerDirectory/qualifications.json';
import {
  HOME_FEATURED_EMPLOYERS,
  INITIAL_SECTOR_EMPLOYER_COUNTS,
  type HomeFeaturedEmployer,
} from './homeFeaturedData';
import {
  MASTERS_COURSES_ITEMS,
  SCHOLARSHIP_DIRECTORY_ITEMS,
} from '../../data/scholarshipDirectoryData';
import { bionexaApi, type PublicWorkshop } from '../../services/api/bionexaApiClient';
import type {
  CareerDirectorySummary,
  QualificationRecord,
  SectorRecord,
} from '../../types/careerDirectory';
import { Badge, Button, Card, CountryFlagBadge, EmptyState, SectionHeader, type CardTint } from '../ui';
import {
  aggregateHomeOpportunities,
  buildHeroSearchRoute,
  selectHomeOpportunities,
  type HeroSearchScope,
  type HomeOpportunityCategory,
} from './homeOpportunityAggregator';

const STATIC_SUMMARY = summaryJson as CareerDirectorySummary;
const STATIC_SECTORS = sectorsJson as SectorRecord[];
const STATIC_QUALIFICATIONS = qualificationsJson as QualificationRecord[];

const HERO_IMAGE_WEBP = '/assets/img/biotech-hero-dna.webp';
const HERO_IMAGE_FALLBACK = '/assets/img/biotech-hero-dna.jpg';

const FEATURED_SECTOR_IDS = [
  'sec-biopharma-biologics',
  'sec-vaccines-immunology',
  'sec-cro-cdmo',
  'sec-diagnostics-genomics',
  'sec-bioinformatics-compbio',
  'sec-public-research',
];

const FEATURED_INTERNATIONAL_SLUGS = [
  'italy-regional-dsu-edisu-ergo-laziodisco',
  'erasmus-mundus-joint-masters-europe',
  'germany-daad-masters-scholarships',
  'japan-mext-research-students',
  'taiwan-moe-taiwan-scholarship',
  'ireland-government-of-ireland-ies',
];

export const HomePage: React.FC = () => {
  const { navigate, jobs, internships, courses } = useApp();

  const [heroQuery, setHeroQuery] = useState('');
  const [heroScope, setHeroScope] = useState<HeroSearchScope>('opportunities');
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [quickQual, setQuickQual] = useState('qual-msc-biotech');
  const [latestFilter, setLatestFilter] = useState<'all' | HomeOpportunityCategory>('all');
  const [workshops, setWorkshops] = useState<PublicWorkshop[]>([]);
  const [summary, setSummary] = useState<CareerDirectorySummary>(STATIC_SUMMARY);
  const [sectorsWithCounts, setSectorsWithCounts] = useState<
    Array<SectorRecord & { employerCount: number; roleCount: number }>
  >(() =>
    STATIC_SECTORS.map((s) => ({
      ...s,
      employerCount: INITIAL_SECTOR_EMPLOYER_COUNTS[s.id] ?? 0,
      roleCount: s.commonRoleIds.length,
    }))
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

    bionexaApi
      .getWorkshops()
      .then((res) => {
        if (mounted && Array.isArray(res)) {
          setWorkshops(res);
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  const allHomeOpportunities = useMemo(
    () =>
      aggregateHomeOpportunities({
        jobs,
        internships,
        workshops,
        scholarships: SCHOLARSHIP_DIRECTORY_ITEMS,
      }),
    [jobs, internships, workshops]
  );

  const visibleLatestOpportunities = useMemo(
    () => selectHomeOpportunities(allHomeOpportunities, latestFilter, 6),
    [allHomeOpportunities, latestFilter]
  );

  const previewSectors = useMemo(() => {
    const picked = FEATURED_SECTOR_IDS.map((id) =>
      sectorsWithCounts.find((s) => s.id === id)
    ).filter((s): s is SectorRecord & { employerCount: number; roleCount: number } => Boolean(s));
    return picked.length === 6 ? picked : sectorsWithCounts.slice(0, 6);
  }, [sectorsWithCounts]);

  const curatedEmployers: HomeFeaturedEmployer[] = HOME_FEATURED_EMPLOYERS;

  const scholarshipCounts = useMemo(() => {
    const indian = SCHOLARSHIP_DIRECTORY_ITEMS.filter(
      (s) => s.category === 'Indian Scholarships'
    ).length;
    const international = SCHOLARSHIP_DIRECTORY_ITEMS.filter(
      (s) => s.category === 'International Scholarships'
    ).length;
    const countries = new Set(
      SCHOLARSHIP_DIRECTORY_ITEMS.filter((s) => s.country !== 'India').map((s) => s.country)
    ).size;
    return { indian, international, total: SCHOLARSHIP_DIRECTORY_ITEMS.length, countries };
  }, []);

  const featuredInternationalSchemes = useMemo(
    () =>
      FEATURED_INTERNATIONAL_SLUGS.map((slug) =>
        SCHOLARSHIP_DIRECTORY_ITEMS.find((s) => s.slug === slug)
      ).filter((s): s is (typeof SCHOLARSHIP_DIRECTORY_ITEMS)[number] => Boolean(s)),
    []
  );

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(buildHeroSearchRoute(heroQuery, heroScope));
  };

  // Canonical 6-Section BIO-INEXA Order with Page 1 PDF Photographic Icon Designs
  const categoryCards: Array<{
    title: string;
    description: string;
    ctaLabel: string;
    path: string;
    tint: CardTint;
    icon: React.ComponentType<{ className?: string }>;
    iconWebp: string;
    iconPng: string;
    iconAlt: string;
    meta: string;
  }> = [
    {
      title: 'Career Explorer',
      description:
        'Match your biotechnology degree, lab preference, and skills to realistic research, industry, and academia pathways.',
      ctaLabel: 'Launch Explorer',
      path: '/career-explorer',
      tint: 'aqua',
      icon: Compass,
      iconWebp: '/assets/icons/career-explorer.webp',
      iconPng: '/assets/icons/career-explorer.png',
      iconAlt: 'Career Explorer — Research, Industry, Academia and Innovation signpost',
      meta: `${summary.counts.roles} documented biotech roles`,
    },
    {
      title: 'Biotechnology Jobs',
      description:
        'Verified R&D, bioprocess, QC/QA, clinical research, bioinformatics, and national institute vacancies.',
      ctaLabel: 'Browse Jobs',
      path: '/jobs',
      tint: 'blue',
      icon: Briefcase,
      iconWebp: '/assets/icons/biotech-jobs.webp',
      iconPng: '/assets/icons/biotech-jobs.png',
      iconAlt: 'Biotechnology Jobs — DNA helix and professional laboratory tablet',
      meta: `${jobs.length} ${jobs.length === 1 ? 'listed vacancy' : 'listed vacancies'} + Live Job Portal`,
    },
    {
      title: 'Internships',
      description:
        'Government, private, international, summer/winter research fellowships, and industrial training tracks.',
      ctaLabel: 'Explore Internships',
      path: '/internships',
      tint: 'mint',
      icon: GraduationCap,
      iconWebp: '/assets/icons/internships.webp',
      iconPng: '/assets/icons/internships.png',
      iconAlt: 'Internships — Laboratory micropipette, tubes and scientific equipment',
      meta: `${internships.length} ${internships.length === 1 ? 'curated fellowship & lab role' : 'curated fellowships & lab roles'}`,
    },
    {
      title: 'Scholarships',
      description:
        'Indian government fellowships and international biotechnology funding with country flags, eligibility & official portals.',
      ctaLabel: 'View Scholarships',
      path: '/scholarships',
      tint: 'lavender',
      icon: Award,
      iconWebp: '/assets/icons/scholarships.webp',
      iconPng: '/assets/icons/scholarships.png',
      iconAlt: 'Scholarships — Graduation cap, academic books and ribbon diploma',
      meta: `${scholarshipCounts.total} Indian & international schemes`,
    },
    {
      title: 'Workshops',
      description:
        'Hands-on wet-lab training, CRISPR, flow cytometry, conferences, seminars, and bioinformatics workshops.',
      ctaLabel: 'Browse Workshops',
      path: '/workshops',
      tint: 'peach',
      icon: Calendar,
      iconWebp: '/assets/icons/workshops.webp',
      iconPng: '/assets/icons/workshops.png',
      iconAlt: 'Workshops — Biotechnology seminar classroom and students',
      meta: workshops.length > 0 ? `${workshops.length}+ scheduled trainings` : 'Online & on-site lab training',
    },
    {
      title: 'Courses',
      description:
        '15-subject structured YouTube biotechnology learning library plus certified courses and study modules.',
      ctaLabel: 'Open Courses',
      path: '/courses',
      tint: 'pink',
      icon: BookOpen,
      iconWebp: '/assets/icons/courses.webp',
      iconPng: '/assets/icons/courses.png',
      iconAlt: 'Courses — Laptop displaying Biotechnology Course and DNA education content',
      meta: '15 core subjects + verified catalog',
    },
  ];

  const getTypeBadgeVariant = (type: HomeOpportunityCategory) => {
    switch (type) {
      case 'Job':
        return 'funded' as const;
      case 'Internship':
        return 'verified' as const;
      case 'Scholarship':
        return 'partial' as const;
      case 'Workshop':
        return 'info' as const;
    }
  };

  return (
    <div className="bg-white dark:bg-[#07111F]">
      {/* ==================================================================== */}
      {/* 1. HERO SECTION — DEEP NAVY BIOTECHNOLOGY GATEWAY                    */}
      {/* ==================================================================== */}
      <section className="relative overflow-hidden bg-[#071D38] text-white border-b border-[#12385A]">
        {/* Scientific DNA & Molecular Backdrop with Measured Scrim */}
        {!heroImageFailed ? (
          <picture aria-hidden="true">
            <source srcSet={HERO_IMAGE_WEBP} type="image/webp" />
            <img
              src={HERO_IMAGE_FALLBACK}
              alt=""
              aria-hidden="true"
              width={1376}
              height={768}
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-right opacity-55 pointer-events-none select-none"
            />
          </picture>
        ) : null}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#071D38] via-[#071D38]/90 to-[#12385A]/55 pointer-events-none"
        />

        <div className="relative bio-container pt-10 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20">
          <div className="max-w-3xl space-y-5 sm:space-y-6">
            <p className="text-sm font-bold tracking-[0.14em] text-[#66DCCB]">
              BIO-INEXA
            </p>

            <h1 className="bio-h1 text-white">
              Discover. Learn. Research. Grow.
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              Your gateway to biotechnology careers, research opportunities and scientific advancement.
            </p>

            {/* Primary Search Bar */}
            <form onSubmit={handleHeroSearch} className="max-w-2xl pt-1" role="search" aria-label="Search BIO-INEXA">
              <div className="flex flex-col sm:flex-row items-stretch gap-2 p-2 bg-white dark:bg-[#0D1B2E] rounded-2xl shadow-xl border border-white/15">
                <div className="flex items-center border-b sm:border-b-0 sm:border-r border-[#E3EAF1] dark:border-[#1E334D] pb-2 sm:pb-0 sm:pr-2">
                  <label htmlFor="hero-search-scope" className="sr-only">
                    Search destination
                  </label>
                  <select
                    id="hero-search-scope"
                    value={heroScope}
                    onChange={(e) => setHeroScope(e.target.value as HeroSearchScope)}
                    className="w-full sm:w-auto min-h-[44px] md:min-h-[42px] px-3 text-base md:text-xs font-semibold text-[#071D38] dark:text-slate-100 bg-[#F7FAFD] dark:bg-[#12243B] rounded-xl border border-[#E3EAF1] dark:border-[#243B57] focus:outline-none focus:border-[#26B7A5] cursor-pointer"
                  >
                    <option value="opportunities">Opportunities</option>
                    <option value="directory">Career Directory</option>
                  </select>
                </div>

                <div className="flex-1 flex items-center gap-2.5 px-2.5 min-h-[44px] min-w-0">
                  <Search className="w-4 h-4 text-[#5A6B82] dark:text-slate-400 shrink-0" aria-hidden="true" />
                  <input
                    id="hero-search-query"
                    name="q"
                    type="search"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder={
                      heroScope === 'directory'
                        ? 'Search employers (Biocon, CCMB), roles, cities...'
                        : 'Search jobs, internships, workshops, skills...'
                    }
                    aria-label="Search BIO-INEXA biotechnology opportunities and directory"
                    className="w-full min-w-0 bg-transparent text-base md:text-sm text-[#13243B] dark:text-white placeholder:text-[#5A6B82] dark:placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  trailingIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Search
                </Button>
              </div>
            </form>

            {/* Clean Secondary Utility Links */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-1 text-[15px] sm:text-sm">
              <button
                type="button"
                onClick={() => navigate('/career-directory')}
                className="inline-flex items-center gap-1.5 min-h-[36px] md:min-h-0 font-semibold text-[#66DCCB] hover:text-white transition-colors cursor-pointer"
              >
                <span>Explore Career Directory</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="hidden sm:inline text-slate-500" aria-hidden="true">·</span>
              <button
                type="button"
                data-testid="homepage-live-job-portal-cta"
                onClick={() => navigate('/live-job-portal')}
                className="inline-flex items-center gap-1.5 min-h-[36px] md:min-h-0 font-semibold text-slate-200 hover:text-[#66DCCB] transition-colors cursor-pointer"
              >
                <Briefcase className="w-3.5 h-3.5 text-[#66DCCB]" aria-hidden="true" />
                <span>Live Job Portal</span>
              </button>
              <span className="hidden sm:inline text-slate-500" aria-hidden="true">·</span>
              <a
                href={summary.masterPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[36px] md:min-h-0 font-semibold text-slate-200 hover:text-[#66DCCB] transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#66DCCB]" aria-hidden="true" />
                <span>Master Research PDF</span>
              </a>
            </div>
          </div>

          {/* Factual Trust Strip — Strictly Real Dataset Counts */}
          <div className="mt-10 sm:mt-12 pt-7 border-t border-white/15 grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold bio-mono text-white">
                {summary.counts.employers}
              </div>
              <div className="text-sm font-semibold text-slate-100 mt-1">
                Verified Employers &amp; Institutes
              </div>
              <div className="text-sm md:text-xs text-slate-300 mt-0.5">
                Industry, CROs, CSIR, DBT &amp; ICMR
              </div>
            </div>

            <div>
              <div className="text-2xl sm:text-3xl font-extrabold bio-mono text-white">
                {summary.counts.roles}
              </div>
              <div className="text-sm font-semibold text-slate-100 mt-1">
                Documented Career Roles
              </div>
              <div className="text-sm md:text-xs text-slate-300 mt-0.5">
                Across 8 biotechnology job families
              </div>
            </div>

            <div>
              <div className="text-2xl sm:text-3xl font-extrabold bio-mono text-white">
                {summary.counts.sectors}
              </div>
              <div className="text-sm font-semibold text-slate-100 mt-1">
                Biotech Industry Sectors
              </div>
              <div className="text-sm md:text-xs text-slate-300 mt-0.5">
                Core bioeconomy &amp; allied tracks
              </div>
            </div>

            <div>
              <div className="text-2xl sm:text-3xl font-extrabold bio-mono text-[#66DCCB]">
                {scholarshipCounts.total}
              </div>
              <div className="text-sm font-semibold text-slate-100 mt-1">
                India &amp; Abroad Scholarships
              </div>
              <div className="text-sm md:text-xs text-slate-300 mt-0.5">
                Plus {MASTERS_COURSES_ITEMS.length} international Master&apos;s tracks
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 2. MAIN CATEGORY CARDS (6 PASTEL-TINTED DISCOVERY DESTINATIONS)      */}
      {/* ==================================================================== */}
      <section
        aria-labelledby="homepage-opportunity-shortcuts-heading"
        className="bio-section bg-[#F7FAFD] dark:bg-[#0A1626] border-b border-[#E3EAF1] dark:border-[#1E334D]"
      >
        <div className="bio-container">
          <SectionHeader
            eyebrow="Explore BIO-INEXA"
            title="Start Where You Need to Go"
            description="Choose a dedicated pathway to browse verified biotech openings, fellowships, structured learning, or career mapping."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/opportunities')}
                trailingIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                All Opportunities (13 Branches)
              </Button>
            }
          />

          <div
            id="homepage-opportunity-shortcuts-heading"
            data-testid="homepage-opportunity-shortcuts"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          >
            {categoryCards.map((card) => (
              <Card
                key={card.path}
                tint={card.tint}
                interactive
                padding="none"
                className="overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => navigate(card.path)}
                  className="w-full h-full text-left p-4 sm:p-5 flex flex-col justify-between gap-4 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#26B7A5]"
                >
                  <div className="space-y-3.5">
                    {/* Official BIO-INEXA Photographic Section Icon (Page 1 PDF Design) */}
                    <div className="relative w-full aspect-[474/454] rounded-xl overflow-hidden bg-[#071D38] shadow-xs">
                      <picture>
                        <source srcSet={card.iconWebp} type="image/webp" />
                        <img
                          src={card.iconPng}
                          alt={card.iconAlt}
                          width={474}
                          height={454}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover scale-[1.01] transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </picture>
                    </div>

                    <div className="space-y-1.5 px-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="bio-card-title text-[#071D38] dark:text-white group-hover:text-[#0F7A6E] dark:group-hover:text-[#66DCCB] transition-colors">
                          {card.title}
                        </h3>
                      </div>
                      <p className="text-sm md:text-xs font-medium text-[#5A6B82] dark:text-slate-300 tabular-nums">
                        {card.meta}
                      </p>
                      <p className="bio-card-desc pt-0.5 text-[#47586E] dark:text-slate-300">
                        {card.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-0.5 pt-2 border-t border-black/5 dark:border-white/10 inline-flex items-center justify-between text-[15px] md:text-sm font-semibold text-[#071D38] dark:text-[#66DCCB]">
                    <span>{card.ctaLabel}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 3. LATEST OPPORTUNITIES (REAL AGGREGATED DATA)                       */}
      {/* ==================================================================== */}
      <section className="bio-section bg-white dark:bg-[#07111F] border-b border-[#E3EAF1] dark:border-[#1E334D]">
        <div className="bio-container">
          <SectionHeader
            eyebrow="Live Listings"
            title="Latest Biotechnology Opportunities"
            description="Real jobs, internships, scholarships, and workshops sourced directly from BIO-INEXA listings. Check deadlines and open any card for full eligibility details."
            action={
              <div
                role="tablist"
                aria-label="Filter latest opportunities by category"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F7FAFD] dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] max-w-full"
              >
                {(['all', 'Job', 'Internship', 'Scholarship', 'Workshop'] as const).map((tab) => {
                  const isSelected = latestFilter === tab;
                  const label = tab === 'all' ? 'All' : `${tab}s`;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setLatestFilter(tab)}
                      className={`min-h-[40px] md:min-h-[34px] px-3 py-1.5 rounded-lg text-[15px] md:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#071D38] dark:bg-[#0F7A6E] text-white shadow-2xs'
                          : 'text-[#5A6B82] dark:text-slate-300 hover:text-[#071D38] dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            }
          />

          {visibleLatestOpportunities.length === 0 ? (
            <EmptyState
              title="No listings available in this category yet"
              description="Try switching to All opportunities or visit the full Jobs, Internships, or Scholarships pages to explore more."
              actionLabel="Show All Categories"
              onAction={() => setLatestFilter('all')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {visibleLatestOpportunities.map((item) => (
                <Card
                  key={item.id}
                  as="article"
                  interactive
                  className="flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <Badge variant={getTypeBadgeVariant(item.type)}>{item.type}</Badge>
                      {item.isExpired ? (
                        <Badge variant="expired">
                          {item.deadlineBadgeLabel || 'Expired'}
                        </Badge>
                      ) : item.isVerified ? (
                        <span className="inline-flex items-center gap-1 text-sm sm:text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Verified</span>
                        </span>
                      ) : null}
                    </div>

                    <div>
                      <p className="text-sm md:text-xs font-semibold text-[#5A6B82] dark:text-slate-400">
                        {item.organization}
                      </p>
                      <h3 className="mt-1 bio-card-title text-[#071D38] dark:text-white line-clamp-2">
                        {item.title}
                      </h3>
                    </div>

                    <dl className="space-y-2 text-[15px] md:text-xs text-[#47586E] dark:text-slate-300 pt-1">
                      {item.location && (
                        <div className="flex items-center gap-2 min-w-0">
                          <CountryFlagBadge
                            location={item.location}
                            showName={false}
                          />
                          <dt className="sr-only">Location</dt>
                          <dd className="truncate font-medium text-[#13243B] dark:text-slate-200">{item.location}</dd>
                        </div>
                      )}
                      {item.compensation && (
                        <div className="flex items-center gap-2 min-w-0">
                          <Wallet className="w-4 h-4 md:w-3.5 md:h-3.5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                          <dt className="sr-only">Salary or Stipend</dt>
                          <dd className="truncate font-medium tabular-nums">{item.compensation}</dd>
                        </div>
                      )}
                      {item.deadline && (
                        <div className="flex items-center gap-2 min-w-0">
                          <Clock className="w-4 h-4 md:w-3.5 md:h-3.5 text-[#5A6B82] dark:text-slate-400 shrink-0" aria-hidden="true" />
                          <dt className="sr-only">Deadline</dt>
                          <dd className={`truncate tabular-nums ${item.isExpired ? 'text-[#BE123C] dark:text-rose-400 font-semibold' : ''}`}>
                            Deadline: {item.deadline}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  <div className="pt-3.5 border-t border-[#E3EAF1] dark:border-[#1E334D] flex items-center justify-between gap-3">
                    <Button
                      variant={item.isExpired ? 'secondary' : 'primary'}
                      size="sm"
                      fullWidth
                      onClick={() => navigate(item.detailPath)}
                      trailingIcon={<ArrowRight className="w-3.5 h-3.5" />}
                    >
                      View Details
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="navy"
              size="md"
              onClick={() => navigate('/opportunities')}
              trailingIcon={<ArrowRight className="w-4 h-4" />}
            >
              Browse All Opportunities
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => navigate('/live-job-portal')}
            >
              Open Live Job Portal
            </Button>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 4. BIOTECHNOLOGY CAREER EXPLORATION (REAL CAREER DIRECTORY DATA)     */}
      {/* ==================================================================== */}
      <section className="bio-section bg-[#F7FAFD] dark:bg-[#0A1626] border-b border-[#E3EAF1] dark:border-[#1E334D]">
        <div className="bio-container space-y-12">
          {/* Interactive Qualification Matcher Banner */}
          <Card tint="navy" padding="spacious" className="overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-3">
                <p className="bio-eyebrow text-[#66DCCB]">
                  INTERACTIVE CAREER EXPLORER
                </p>
                <h2 className="bio-h2 text-white">
                  Not sure which biotechnology career path fits your degree?
                </h2>
                <p className="text-base text-slate-200 leading-relaxed max-w-2xl">
                  Match your qualification and work preference — wet lab, bioprocess, quality, computational biology, or clinical trials — to {summary.counts.roles} documented Indian roles with real employer examples and indicative salary bands.
                </p>
              </div>

              <div className="lg:col-span-5 bg-white/8 border border-white/15 rounded-2xl p-5 space-y-3.5">
                <label
                  htmlFor="home-quick-qual"
                  className="block text-sm md:text-xs font-semibold text-[#66DCCB]"
                >
                  Quick-Start: Select Your Qualification
                </label>
                <select
                  id="home-quick-qual"
                  value={quickQual}
                  onChange={(e) => setQuickQual(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-base md:text-sm rounded-xl bg-[#0B2340] border border-white/20 text-white focus:outline-none focus:border-[#66DCCB]"
                >
                  {STATIC_QUALIFICATIONS.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.name}
                    </option>
                  ))}
                </select>
                <Button
                  variant="accent"
                  size="md"
                  fullWidth
                  onClick={() => navigate(`/career-explorer?qual=${encodeURIComponent(quickQual)}`)}
                  trailingIcon={<ArrowRight className="w-4 h-4" />}
                >
                  See Matching Career Roles
                </Button>
              </div>
            </div>
          </Card>

          {/* 6 Core Biotechnology Sectors */}
          <div>
            <SectionHeader
              eyebrow="India Biotech Ecosystem"
              title="Explore Biotechnology Sectors & Career Tracks"
              description="Understand where Indian biotechnology organizations operate, what they develop, and which hubs hire life-science graduates."
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/career-directory/sectors')}
                  trailingIcon={<ChevronRight className="w-4 h-4" />}
                >
                  View all {summary.counts.sectors} sectors
                </Button>
              }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {previewSectors.map((sec) => (
                <Card key={sec.id} interactive padding="none">
                  <button
                    type="button"
                    onClick={() => navigate(`/career-directory/sectors/${sec.slug}`)}
                    className="w-full h-full text-left p-5 flex flex-col justify-between gap-4 cursor-pointer group"
                  >
                    <div className="space-y-2">
                      <div className="text-sm md:text-xs font-medium text-[#5A6B82] dark:text-slate-400">
                        <span className="font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                          {sec.ecosystemScope}
                        </span>{' '}
                        · <span className="tabular-nums">{sec.employerCount} organizations</span>
                      </div>
                      <h3 className="bio-card-title text-[#071D38] dark:text-white group-hover:text-[#0F7A6E] dark:group-hover:text-[#66DCCB] transition-colors">
                        {sec.name}
                      </h3>
                      <p className="bio-card-desc text-[#5A6B82] dark:text-slate-300 line-clamp-3">
                        {sec.overview}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[15px] md:text-xs font-semibold text-[#071D38] dark:text-sky-300">
                      <span>Explore sector guide</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </button>
                </Card>
              ))}
            </div>
          </div>

          {/* Curated Verified Indian Employers & Research Institutes */}
          <div>
            <SectionHeader
              eyebrow="Evergreen Employer Directory"
              title="Verified Indian Biotech Employers & Research Institutes"
              description="Inspect official profiles, headquarters, and career portals across India's leading biopharma companies, CROs, and public research institutes."
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/career-directory/employers')}
                  trailingIcon={<ChevronRight className="w-4 h-4" />}
                >
                  Browse all {summary.counts.employers} organizations
                </Button>
              }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {curatedEmployers.map((emp) => (
                <Card key={emp.id} as="article" interactive className="flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-sm md:text-xs font-medium text-[#5A6B82] dark:text-slate-400">
                      <span className="font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                        {emp.sectorName}
                      </span>{' '}
                      · {emp.category}
                    </div>
                    <h3 className="bio-card-title text-[#071D38] dark:text-white">
                      <button
                        type="button"
                        onClick={() => navigate(`/career-directory/employers/${emp.slug}`)}
                        className="text-left hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] transition-colors cursor-pointer"
                      >
                        {emp.name}
                      </button>
                    </h3>
                    <div className="text-sm md:text-xs text-[#5A6B82] dark:text-slate-400 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {emp.headquarters}, {emp.headquartersState}
                      </span>
                    </div>
                    <p className="bio-card-desc text-[#47586E] dark:text-slate-300 line-clamp-2">
                      {emp.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D] flex items-center justify-between gap-2 text-[15px] md:text-xs">
                    <button
                      type="button"
                      onClick={() => navigate(`/career-directory/employers/${emp.slug}`)}
                      className="min-h-[36px] md:min-h-0 inline-flex items-center font-semibold text-[#071D38] dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      Organization Profile &rarr;
                    </button>
                    <a
                      href={emp.officialCareersUrl || emp.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] md:min-h-0 inline-flex items-center gap-1 text-[#5A6B82] dark:text-slate-400 hover:text-[#0F7A6E] dark:hover:text-[#66DCCB]"
                    >
                      <span>Official Site</span>
                      <ExternalLink className="w-3.5 h-3.5 md:w-3 md:h-3" aria-hidden="true" />
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 5. SCHOLARSHIPS & INTERNATIONAL OPPORTUNITIES                        */}
      {/* ==================================================================== */}
      <section className="bio-section bg-white dark:bg-[#07111F]">
        <div className="bio-container space-y-8">
          <SectionHeader
            eyebrow="Higher Education & Global Funding"
            title="Scholarships & International Biotechnology Opportunities"
            description="Explore verified Indian fellowships, international government scholarships, English-taught Master's courses abroad, and a step-by-step 2028 intake preparation checklist."
            action={
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/scholarships')}
                trailingIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Open Scholarship Directory
              </Button>
            }
          />

          {/* 4 Organised Scholarship & Abroad Destination Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card tint="mint" interactive padding="none">
              <button
                type="button"
                onClick={() => navigate('/scholarships')}
                className="w-full h-full text-left p-5 flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#12243B] border border-[#C5ECE2] dark:border-[#18494A] flex items-center justify-center text-[#0F7A6E] dark:text-[#66DCCB]">
                    <Award className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="bio-card-title text-[#071D38] dark:text-white">Indian Scholarships</h3>
                  <p className="bio-card-desc text-[#47586E] dark:text-slate-300">
                    {scholarshipCounts.indian} national schemes including DBT GAT-B, DBT-JRF, GATE MTech, PM-USP, AICTE Pragati, and PMRF.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[15px] md:text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                  <span>View Indian schemes</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            </Card>

            <Card tint="blue" interactive padding="none">
              <button
                type="button"
                onClick={() => navigate('/scholarships')}
                className="w-full h-full text-left p-5 flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#12243B] border border-[#CFE5FC] dark:border-[#1D3E66] flex items-center justify-center text-[#071D38] dark:text-sky-300">
                    <Globe2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="bio-card-title text-[#071D38] dark:text-white">International Funding</h3>
                  <p className="bio-card-desc text-[#47586E] dark:text-slate-300">
                    {scholarshipCounts.international} awards across {scholarshipCounts.countries} countries &amp; regions: Europe, Italy, Germany, Japan, Taiwan, UK, and more.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[15px] md:text-xs font-semibold text-[#071D38] dark:text-sky-300">
                  <span>Explore global awards</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            </Card>

            <Card tint="lavender" interactive padding="none">
              <button
                type="button"
                onClick={() => navigate('/scholarships/masters-courses')}
                className="w-full h-full text-left p-5 flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#12243B] border border-[#DDD5FE] dark:border-[#332F61] flex items-center justify-center text-[#4C1D95] dark:text-violet-300">
                    <GraduationCap className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="bio-card-title text-[#071D38] dark:text-white">Biotech Master&apos;s Abroad</h3>
                  <p className="bio-card-desc text-[#47586E] dark:text-slate-300">
                    {MASTERS_COURSES_ITEMS.length} real English-taught MSc courses in Italy, Germany, Ireland, and Taiwan with curriculum guides.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[15px] md:text-xs font-semibold text-[#4C1D95] dark:text-violet-300">
                  <span>Browse MSc courses</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            </Card>

            <Card tint="aqua" interactive padding="none">
              <button
                type="button"
                onClick={() => navigate('/scholarships/guidance')}
                className="w-full h-full text-left p-5 flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#12243B] border border-[#C6ECF2] dark:border-[#1A485C] flex items-center justify-center text-[#0E5A6D] dark:text-cyan-300">
                    <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="bio-card-title text-[#071D38] dark:text-white">2028 Intake Planner</h3>
                  <p className="bio-card-desc text-[#47586E] dark:text-slate-300">
                    Interactive 12-item document checklist, general eligibility rules, and timeline for 2028 Master&apos;s applicants.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[15px] md:text-xs font-semibold text-[#0E5A6D] dark:text-cyan-300">
                  <span>Open checklist &amp; calendar</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            </Card>
          </div>

          {/* Direct Links to High-Priority International Schemes */}
          <Card tint="subtle" padding="default">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <h3 className="bio-h4 text-[#071D38] dark:text-white">
                High-Priority International Biotechnology Funding Routes
              </h3>
              <span className="text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
                Select any scheme for eligibility, funding coverage &amp; official portal
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {featuredInternationalSchemes.map((scheme) => (
                <button
                  key={scheme.slug}
                  type="button"
                  onClick={() => navigate(`/scholarships/${scheme.slug}`)}
                  className="text-left p-3.5 rounded-xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <CountryFlagBadge country={scheme.country} compact />
                      <span aria-hidden="true" className="text-[#5A6B82] dark:text-slate-500">·</span>
                      <span className="text-sm md:text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                        {scheme.fundingType}
                      </span>
                    </div>
                    <p className="text-base md:text-sm font-bold text-[#071D38] dark:text-white truncate mt-1.5">
                      {scheme.name}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </Card>

          {/* Quiet Reference Footer Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E3EAF1] dark:border-[#1E334D] text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={() => navigate('/exams')}
                className="min-h-[36px] md:min-h-0 inline-flex items-center font-semibold text-[#071D38] dark:text-sky-300 hover:underline cursor-pointer"
              >
                CSIR NET &amp; GATE BT Prep
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => navigate('/career-directory/salary-guide')}
                className="min-h-[36px] md:min-h-0 inline-flex items-center font-semibold text-[#071D38] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Indicative Salary Guide
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => navigate('/career-directory/qualifications')}
                className="min-h-[36px] md:min-h-0 inline-flex items-center font-semibold text-[#071D38] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Degree Pathways
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => navigate('/career-directory/locations')}
                className="min-h-[36px] md:min-h-0 inline-flex items-center font-semibold text-[#071D38] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Indian Biotech Hubs
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => navigate('/career-directory/sources')}
                className="min-h-[36px] md:min-h-0 inline-flex items-center font-semibold text-[#071D38] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Research Methodology &amp; CSV/PDF Downloads
              </button>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Directory verified as of {summary.dataDate}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
