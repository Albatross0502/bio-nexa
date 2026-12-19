import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Check,
  Compass,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  Globe2,
  GraduationCap,
  Home,
  Info,
  Layers,
  Search,
  ShieldCheck,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PLATFORM_SECTIONS, type PlatformSection } from '../../utils/navigationStructure';
import { INTERNATIONAL_COUNTRY_PROFILES } from '../../data/internationalCountryDirectory';
import {
  CATEGORIZED_APPLICATION_PORTALS,
  PORTAL_FILTER_CATEGORIES,
  RESOURCE_DATASETS,
  RESOURCE_DOCUMENTS,
  SEARCH_BUILDER_QUALIFICATIONS,
  SOURCES_AND_LIMITATIONS_SUMMARY,
  buildStructuredBiotechSearchQuery,
  filterPortalsByCategoryAndQuery,
  filterResourceDocuments,
  type PortalCategoryId,
} from '../../data/resourcesHubData';
import { Card, CountryFlagBadge, SearchField, SectionHeader } from '../ui';

const SECTION_ICON_MAP: Record<PlatformSection['id'], React.ReactNode> = {
  home: <Home className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />,
  jobs: <Briefcase className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />,
  internships: <GraduationCap className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />,
  workshops: <Calendar className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />,
  companies: <Building2 className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />,
  'career-guide': <Compass className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />,
  'salary-guide': <TrendingUp className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />,
  'skills-preparation': <Wrench className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />,
  resources: <BookOpen className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />,
};

export const ResourcesPage: React.FC = () => {
  const { navigate } = useApp();

  // Interactive Search Query Builder (PDF Page 11 Final Search Reminder)
  const [builderQual, setBuilderQual] = useState<string>('B.Tech');
  const [builderRole, setBuilderRole] = useState<string>('QC microbiologist');
  const [builderCountry, setBuilderCountry] = useState<string>('Ireland');
  const [builderSkill, setBuilderSkill] = useState<string>('GMP');
  const [copiedQuery, setCopiedQuery] = useState(false);

  // Filterable Official Portals & Reference Documents
  const [portalCategory, setPortalCategory] = useState<PortalCategoryId>('all');
  const [portalSearch, setPortalSearch] = useState('');
  const [docSearch, setDocSearch] = useState('');

  const builtSearch = useMemo(
    () =>
      buildStructuredBiotechSearchQuery({
        qualification: builderQual,
        roleTitle: builderRole,
        country: builderCountry,
        skill: builderSkill,
      }),
    [builderQual, builderRole, builderCountry, builderSkill]
  );

  const filteredPortals = useMemo(
    () =>
      filterPortalsByCategoryAndQuery(CATEGORIZED_APPLICATION_PORTALS, {
        category: portalCategory,
        query: portalSearch,
      }),
    [portalCategory, portalSearch]
  );

  const filteredDocs = useMemo(
    () => filterResourceDocuments(RESOURCE_DOCUMENTS, docSearch),
    [docSearch]
  );

  const handleInternalClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  const handleCopySearchQuery = async () => {
    if (!builtSearch.queryString) return;
    try {
      await navigator.clipboard.writeText(builtSearch.queryString);
      setCopiedQuery(true);
      window.setTimeout(() => setCopiedQuery(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAFD] dark:bg-[#07111F] transition-colors">
      {/* Page Header */}
      <section className="bg-[#071D38] text-white border-b border-[#12385A]">
        <div className="bio-container py-10 sm:py-14">
          <div className="max-w-3xl space-y-3">
            <p className="text-sm sm:text-xs font-bold uppercase tracking-widest text-[#66DCCB]">
              BIO-INEXA Resources Hub
            </p>
            <h1 className="bio-h1-page text-white">
              Career Reference PDFs, Official Portals &amp; Platform Directory
            </h1>
            <p className="bio-body text-slate-300">
              Navigate every organised section of BIO-INEXA, download primary career planning documents and open research datasets, build targeted searches, or verify live openings directly through specialist life-science job boards.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="/assets/aistudio/bio-inexa-combined00000000000000000_4385dad5.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#26B7A5] hover:bg-[#38C9B7] text-[#071D38] text-[15px] sm:text-sm font-bold transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Open 15-Page Career Directory PDF</span>
            </a>
            <a
              href="/live-job-portal"
              onClick={(e) => handleInternalClick(e, '/live-job-portal')}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#12385A] hover:bg-[#194A75] text-white border border-[#24537D] text-[15px] sm:text-sm font-semibold transition-colors"
            >
              <Briefcase className="w-4 h-4 text-[#66DCCB] shrink-0" aria-hidden="true" />
              <span>Search Live Employer Portals</span>
            </a>
          </div>
        </div>
      </section>

      {/* Section 1: Interactive Search Formula Builder (PDF Page 11 Final Reminder) */}
      <section className="bio-section-tight bg-white dark:bg-[#0A1626] border-b border-[#E3EAF1] dark:border-[#1E334D]">
        <div className="bio-container space-y-5">
          <SectionHeader
            eyebrow="PDF Page 11 Search Formula"
            title="Targeted Biotechnology Job Search Builder"
            description={SOURCES_AND_LIMITATIONS_SUMMARY.finalReminderText}
          />

          <Card padding="default" className="bg-[#F7FAFD] dark:bg-[#0D1B2E] border-[#CFE5FC] dark:border-[#1D3E66] space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="search-builder-qual"
                  className="block text-sm font-semibold text-[#071D38] dark:text-slate-100"
                >
                  Qualification
                </label>
                <select
                  id="search-builder-qual"
                  value={builderQual}
                  onChange={(e) => setBuilderQual(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#12243B] text-base sm:text-sm text-[#071D38] dark:text-white"
                >
                  {SEARCH_BUILDER_QUALIFICATIONS.map((qual) => (
                    <option key={qual} value={qual}>
                      {qual}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="search-builder-role"
                  className="block text-sm font-semibold text-[#071D38] dark:text-slate-100"
                >
                  Job Title / Role
                </label>
                <input
                  id="search-builder-role"
                  type="text"
                  value={builderRole}
                  onChange={(e) => setBuilderRole(e.target.value)}
                  placeholder="e.g., Computational biologist"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#12243B] text-base sm:text-sm text-[#071D38] dark:text-white placeholder:text-[#5A6B82]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="search-builder-country"
                  className="block text-sm font-semibold text-[#071D38] dark:text-slate-100"
                >
                  Country
                </label>
                <select
                  id="search-builder-country"
                  value={builderCountry}
                  onChange={(e) => setBuilderCountry(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#12243B] text-base sm:text-sm text-[#071D38] dark:text-white"
                >
                  {INTERNATIONAL_COUNTRY_PROFILES.map((c) => (
                    <option key={c.id} value={c.canonicalCountry}>
                      {c.country}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="search-builder-skill"
                  className="block text-sm font-semibold text-[#071D38] dark:text-slate-100"
                >
                  Key Skill / Method
                </label>
                <input
                  id="search-builder-skill"
                  type="text"
                  value={builderSkill}
                  onChange={(e) => setBuilderSkill(e.target.value)}
                  placeholder="e.g., GMP, Python, PCR"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#12243B] text-base sm:text-sm text-[#071D38] dark:text-white placeholder:text-[#5A6B82]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E3EAF1] dark:border-[#1E334D] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                <CountryFlagBadge country={builderCountry} compact />
                <div className="min-w-0">
                  <div className="text-sm sm:text-xs font-semibold text-[#5A6B82] dark:text-slate-400">
                    Generated Search Phrase
                  </div>
                  <div
                    data-testid="resources-generated-query"
                    className="font-mono text-[15px] sm:text-sm font-bold text-[#071D38] dark:text-[#66DCCB] break-words"
                  >
                    {builtSearch.queryString || 'Select criteria above'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopySearchQuery}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#12243B] hover:border-[#26B7A5] text-[15px] sm:text-sm font-semibold text-[#071D38] dark:text-white inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  {copiedQuery ? (
                    <>
                      <Check className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
                      <span>Copied Phrase</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#5A6B82] dark:text-slate-300" aria-hidden="true" />
                      <span>Copy Search Phrase</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(builtSearch.portalPath)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#071D38] hover:bg-[#0D2E57] dark:bg-[#0F7A6E] dark:hover:bg-[#129183] text-white text-[15px] sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Search Live Job Portal</span>
                </button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Section 2: 9-Section Platform Map */}
      <section className="bio-section-tight border-b border-[#E3EAF1] dark:border-[#1E334D]">
        <div className="bio-container">
          <SectionHeader
            eyebrow="Platform Architecture"
            title="All 9 Core BIO-INEXA Sections"
            description="Every section has a dedicated purpose so you can quickly move between verified openings, employer research, pay benchmarks, skill preparation, and study resources."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {PLATFORM_SECTIONS.map((section) => (
              <Card
                key={section.id}
                interactive
                padding="compact"
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm sm:text-xs font-bold text-[#0F7A6E] dark:text-[#66DCCB]">
                      {SECTION_ICON_MAP[section.id]}
                      <span>{section.categoryLabel}</span>
                    </span>
                  </div>
                  <h3 className="bio-card-title text-[#071D38] dark:text-white">
                    {section.label}
                  </h3>
                  <p className="bio-card-desc text-[#5A6B82] dark:text-slate-300">
                    {section.shortPurpose}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                  <a
                    href={section.path}
                    onClick={(e) => handleInternalClick(e, section.path)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 text-[15px] sm:text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline"
                  >
                    <span>Open {section.label}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </Card>
            ))}
          </div>

          {/* Supporting Discovery Strip */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href="/career-explorer"
              onClick={(e) => handleInternalClick(e, '/career-explorer')}
              className="flex items-center justify-between gap-3 p-4 min-h-[68px] rounded-xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Compass className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[15px] sm:text-sm font-bold text-[#071D38] dark:text-white">Career Explorer</div>
                  <div className="text-sm sm:text-xs text-[#5A6B82] dark:text-slate-400">Match degree &amp; skills to roles</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
            </a>

            <a
              href="/international-directory"
              onClick={(e) => handleInternalClick(e, '/international-directory')}
              className="flex items-center justify-between gap-3 p-4 min-h-[68px] rounded-xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Globe2 className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[15px] sm:text-sm font-bold text-[#071D38] dark:text-white">15-Country Guide</div>
                  <div className="text-sm sm:text-xs text-[#5A6B82] dark:text-slate-400">Global biotech hubs &amp; pay ranges</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
            </a>

            <a
              href="/scholarships"
              onClick={(e) => handleInternalClick(e, '/scholarships')}
              className="flex items-center justify-between gap-3 p-4 min-h-[68px] rounded-xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Award className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[15px] sm:text-sm font-bold text-[#071D38] dark:text-white">Scholarships</div>
                  <div className="text-sm sm:text-xs text-[#5A6B82] dark:text-slate-400">India &amp; international fellowships</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
            </a>

            <a
              href="/courses"
              onClick={(e) => handleInternalClick(e, '/courses')}
              className="flex items-center justify-between gap-3 p-4 min-h-[68px] rounded-xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Layers className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[15px] sm:text-sm font-bold text-[#071D38] dark:text-white">Courses &amp; Study Guides</div>
                  <div className="text-sm sm:text-xs text-[#5A6B82] dark:text-slate-400">Curated training &amp; notes</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Section 3: Reference PDFs */}
      <section className="bio-section-tight bg-white dark:bg-[#0A1626] border-b border-[#E3EAF1] dark:border-[#1E334D]">
        <div className="bio-container space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <SectionHeader
              eyebrow="Primary Documents"
              title={`Verified Reference PDFs (${filteredDocs.length})`}
              description="Reference guides used across BIO-INEXA for career planning, employer discovery, 2027 internships, workshops, and scholarships."
            />
            <SearchField
              id="resources-doc-search"
              value={docSearch}
              onChange={setDocSearch}
              placeholder="Filter PDFs (e.g., internships, pay)..."
              ariaLabel="Filter reference PDFs"
              className="w-full md:w-80"
            />
          </div>

          {filteredDocs.length === 0 ? (
            <div className="p-6 rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] text-center space-y-2">
              <p className="bio-body-sm text-[#5A6B82] dark:text-slate-300">
                No reference PDFs matched &ldquo;{docSearch}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setDocSearch('')}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] cursor-pointer"
              >
                Clear Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredDocs.map((doc) => (
                <Card
                  key={doc.href}
                  padding="default"
                  className={`flex flex-col justify-between gap-4 ${
                    doc.id === 'combined-15p' && filteredDocs.length === 5 ? 'md:col-span-2' : ''
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm sm:text-xs font-semibold text-[#5A6B82] dark:text-slate-400">
                      <span>{doc.subtitle}</span>
                      <span className="font-mono text-[#0F7A6E] dark:text-[#66DCCB]">{doc.meta}</span>
                    </div>
                    <h3 className="bio-card-title text-[#071D38] dark:text-white flex items-start gap-2">
                      <FileText className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{doc.title}</span>
                    </h3>
                    <p className="bio-card-desc text-[#5A6B82] dark:text-slate-300">
                      {doc.description}
                    </p>
                  </div>

                  <div>
                    <a
                      href={doc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#26B7A5] text-[15px] sm:text-sm font-semibold text-[#071D38] dark:text-white transition-colors"
                    >
                      <Download className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
                      <span>View / Download PDF</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#5A6B82]" aria-hidden="true" />
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 4: Filterable Official Application Portals */}
      <section className="bio-section-tight border-b border-[#E3EAF1] dark:border-[#1E334D]">
        <div className="bio-container space-y-5">
          <SectionHeader
            eyebrow="Direct Discovery"
            title="Official Application &amp; Research Job Portals"
            description="General job boards are useful for discovery, while the official employer or institute careers page remains the final reference for closing dates, eligibility, and work-permit rules."
          />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter application portals by focus">
              {PORTAL_FILTER_CATEGORIES.map((cat) => {
                const active = portalCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPortalCategory(cat.id)}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl text-[15px] sm:text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#071D38] text-white border-[#071D38] dark:bg-[#0F7A6E] dark:border-[#0F7A6E]'
                        : 'bg-white dark:bg-[#0D1B2E] text-[#13243B] dark:text-slate-200 border-[#CBD8E4] dark:border-[#1E334D] hover:border-[#26B7A5]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <SearchField
              id="resources-portal-search"
              value={portalSearch}
              onChange={setPortalSearch}
              placeholder="Search portals (EURAXESS, NCS...)"
              ariaLabel="Search official job portals"
              className="w-full lg:w-72"
            />
          </div>

          {filteredPortals.length === 0 ? (
            <div className="p-6 rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] bg-white dark:bg-[#0D1B2E] text-center space-y-2">
              <p className="bio-body-sm text-[#5A6B82] dark:text-slate-300">
                No portals matched your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPortalCategory('all');
                  setPortalSearch('');
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] cursor-pointer"
              >
                Show All 10 Portals
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPortals.map((portal) => (
                <a
                  key={portal.url}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-4 sm:p-5 rounded-xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-base text-[#071D38] dark:text-white group-hover:text-[#0F7A6E] dark:group-hover:text-[#66DCCB] transition-colors">
                        {portal.name}
                      </span>
                      <ExternalLink className="w-4 h-4 text-[#5A6B82] group-hover:text-[#0F7A6E] shrink-0 mt-0.5" aria-hidden="true" />
                    </div>
                    <p className="text-[15px] sm:text-sm text-[#5A6B82] dark:text-slate-300 leading-relaxed">
                      {portal.focus}
                    </p>
                  </div>
                  <span className="text-sm sm:text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                    {portal.categoryLabel}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 5: Tools & Open Datasets */}
      <section className="bio-section-tight bg-white dark:bg-[#0A1626] border-b border-[#E3EAF1] dark:border-[#1E334D]">
        <div className="bio-container grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Platform Tools */}
          <div className="space-y-4">
            <h2 className="bio-h2 text-[#071D38] dark:text-white">
              Study, Research &amp; Verification Tools
            </h2>
            <p className="bio-body-sm">
              Dedicated BIO-INEXA utilities supporting academic research, national life-science exams, and credential verification.
            </p>
            <div className="space-y-2.5">
              <a
                href="/exams"
                onClick={(e) => handleInternalClick(e, '/exams')}
                className="flex items-center justify-between gap-3 p-4 min-h-[68px] rounded-xl bg-[#F7FAFD] dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FlaskConical className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-[15px] sm:text-sm font-bold text-[#071D38] dark:text-white">CSIR NET, GATE BT &amp; DBT-BET Exams</div>
                    <div className="text-sm sm:text-xs text-[#5A6B82] dark:text-slate-400">Syllabi, timelines, and preparation links</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
              </a>

              <a
                href="/research"
                onClick={(e) => handleInternalClick(e, '/research')}
                className="flex items-center justify-between gap-3 p-4 min-h-[68px] rounded-xl bg-[#F7FAFD] dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-[15px] sm:text-sm font-bold text-[#071D38] dark:text-white">PubMed &amp; Crossref Research Hub</div>
                    <div className="text-sm sm:text-xs text-[#5A6B82] dark:text-slate-400">Search peer-reviewed life-science papers and preprints</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
              </a>

              <a
                href="/verify-certificate"
                onClick={(e) => handleInternalClick(e, '/verify-certificate')}
                className="flex items-center justify-between gap-3 p-4 min-h-[68px] rounded-xl bg-[#F7FAFD] dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-[15px] sm:text-sm font-bold text-[#071D38] dark:text-white">Verify BIO-INEXA Certificate</div>
                    <div className="text-sm sm:text-xs text-[#5A6B82] dark:text-slate-400">Confirm authenticity with a certificate code</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
              </a>

              <a
                href="/career-directory/sources"
                onClick={(e) => handleInternalClick(e, '/career-directory/sources')}
                className="flex items-center justify-between gap-3 p-4 min-h-[68px] rounded-xl bg-[#F7FAFD] dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Database className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-[15px] sm:text-sm font-bold text-[#071D38] dark:text-white">Methodology &amp; Source Ledger</div>
                    <div className="text-sm sm:text-xs text-[#5A6B82] dark:text-slate-400">Review institutional references and dataset scope</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Open Datasets */}
          <div className="space-y-4">
            <h2 className="bio-h2 text-[#071D38] dark:text-white">
              Open Career Directory Datasets
            </h2>
            <p className="bio-body-sm">
              Structured CSV and JSON files backing BIO-INEXA&apos;s India Biotechnology Career Directory for academic and personal career analysis.
            </p>
            <div className="rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] overflow-hidden bg-[#F7FAFD] dark:bg-[#0D1B2E]">
              <div className="divide-y divide-[#E3EAF1] dark:divide-[#1E334D]">
                {RESOURCE_DATASETS.map((ds) => (
                  <div
                    key={ds.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] sm:text-sm font-semibold text-[#071D38] dark:text-white">
                        {ds.label}
                      </div>
                      <div className="text-sm sm:text-xs text-[#5A6B82] dark:text-slate-400">
                        {ds.description}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {ds.csvHref && (
                        <a
                          href={ds.csvHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] sm:min-h-[34px] px-3 py-1.5 inline-flex items-center rounded-lg text-sm sm:text-xs font-semibold bg-white dark:bg-[#12243B] border border-[#CBD8E4] dark:border-[#2B4566] text-[#071D38] dark:text-slate-200 hover:border-[#26B7A5] transition-colors"
                        >
                          CSV
                        </a>
                      )}
                      <a
                        href={ds.jsonHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] sm:min-h-[34px] px-3 py-1.5 inline-flex items-center rounded-lg text-sm sm:text-xs font-semibold bg-white dark:bg-[#12243B] border border-[#CBD8E4] dark:border-[#2B4566] text-[#071D38] dark:text-slate-200 hover:border-[#26B7A5] transition-colors"
                      >
                        JSON
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="/research/data_dictionary.md"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>Read Data Dictionary (MD)</span>
              </a>
              <a
                href="/research/source_ledger.md"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>Read Source Ledger (MD)</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: PDF Section 11 — Sources, Scope & Honest Limitations */}
      <section className="bio-section-tight">
        <div className="bio-container">
          <div className="p-5 sm:p-6 rounded-2xl bg-[#F0F6FA] dark:bg-[#0D1B2E] border border-[#CFE5FC] dark:border-[#1D3E66] space-y-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-sm sm:text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
                <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Sources &amp; Limitations · PDF Section 11 (Page 11)</span>
              </div>
              <h2 className="bio-h3 text-[#071D38] dark:text-white">
                {SOURCES_AND_LIMITATIONS_SUMMARY.disclaimerTitle}
              </h2>
              <p className="bio-body-sm text-[#47586E] dark:text-slate-300">
                {SOURCES_AND_LIMITATIONS_SUMMARY.disclaimerText}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-[15px] sm:text-sm font-bold text-[#071D38] dark:text-white">
                Sources consulted for sector and job-market context:
              </h3>
              <ul className="space-y-1.5 text-[15px] sm:text-sm text-[#47586E] dark:text-slate-300 list-disc pl-5">
                {SOURCES_AND_LIMITATIONS_SUMMARY.consultedSources.map((src) => (
                  <li key={src}>{src}</li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-[#CFE5FC] dark:border-[#1D3E66] flex flex-wrap gap-3">
              <a
                href="/career-directory/sources"
                onClick={(e) => handleInternalClick(e, '/career-directory/sources')}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-[#12243B] border border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#26B7A5] text-sm font-semibold text-[#071D38] dark:text-white"
              >
                <span>Open Full Institutional Source Ledger</span>
                <ArrowRight className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
              </a>
              <a
                href="/job-disclaimer"
                onClick={(e) => handleInternalClick(e, '/job-disclaimer')}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline"
              >
                <span>Read Job Listing Disclaimer</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
