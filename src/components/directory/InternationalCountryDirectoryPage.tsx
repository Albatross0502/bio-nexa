import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckSquare,
  Compass,
  Download,
  Globe2,
  GraduationCap,
  Info,
  RotateCcw,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DIRECTORY_CONSULTED_SOURCES,
  INDIA_EARLY_CAREER_SALARIES,
  INDIA_SECTOR_TABLE,
  INDIA_WHERE_TO_SEARCH,
  INTERNATIONAL_COUNTRY_PROFILES,
  INTERNATIONAL_DIRECTORY_OVERVIEW,
  OVERSEAS_OFFER_CHECKS,
  buildCountryPortalSearchPath,
  filterInternationalCountries,
  type CountryDegreeFilter,
  type CountryRegionFilter,
} from '../../data/internationalCountryDirectory';
import { Button, Card, EmptyState, SearchField } from '../ui';

const REGION_OPTIONS: ReadonlyArray<{ value: CountryRegionFilter; label: string; count: number }> = [
  { value: 'all', label: 'All Countries', count: INTERNATIONAL_COUNTRY_PROFILES.length },
  {
    value: 'India & Asia-Pacific',
    label: 'India & Asia-Pacific',
    count: INTERNATIONAL_COUNTRY_PROFILES.filter((c) => c.region === 'India & Asia-Pacific').length,
  },
  {
    value: 'Europe & UK',
    label: 'Europe & UK',
    count: INTERNATIONAL_COUNTRY_PROFILES.filter((c) => c.region === 'Europe & UK').length,
  },
  {
    value: 'North America',
    label: 'North America',
    count: INTERNATIONAL_COUNTRY_PROFILES.filter((c) => c.region === 'North America').length,
  },
];

const DEGREE_OPTIONS: ReadonlyArray<{ value: CountryDegreeFilter; label: string }> = [
  { value: 'all', label: 'All Degrees (B.Tech / M.Sc. / Ph.D.)' },
  { value: 'btech', label: 'B.Tech / B.Sc. Pathways' },
  { value: 'msc', label: 'M.Sc. / M.Tech Pathways' },
  { value: 'phd', label: 'Ph.D. / Postdoc Pathways' },
];

export const InternationalCountryDirectoryPage: React.FC = () => {
  const { navigate } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<CountryRegionFilter>('all');
  const [degreeFilter, setDegreeFilter] = useState<CountryDegreeFilter>('all');
  const [checkedOfferItems, setCheckedOfferItems] = useState<string[]>([]);
  const [showIndiaTables, setShowIndiaTables] = useState(false);

  const filteredCountries = useMemo(
    () =>
      filterInternationalCountries(INTERNATIONAL_COUNTRY_PROFILES, {
        query: searchQuery,
        region: regionFilter,
        degreeFocus: degreeFilter,
      }),
    [searchQuery, regionFilter, degreeFilter]
  );

  const hasFilters =
    Boolean(searchQuery.trim()) || regionFilter !== 'all' || degreeFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setRegionFilter('all');
    setDegreeFilter('all');
  };

  const handleJumpToCountry = (countryId: string) => {
    const isVisible = filteredCountries.some((c) => c.id === countryId);
    if (!isVisible) {
      setSearchQuery('');
      setRegionFilter('all');
      setDegreeFilter('all');
    }
    window.requestAnimationFrame(() => {
      const target = document.getElementById(`country-profile-${countryId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const toggleOfferCheck = (id: string) => {
    setCheckedOfferItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-[#F7FAFD] dark:bg-[#07111F] transition-colors">
      {/* Page Hero */}
      <section className="bg-[#071D38] text-white border-b border-[#12385A]">
        <div className="bio-container py-9 sm:py-12 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-[#66DCCB]">
                International Country Directory · 15 Destinations
              </p>
              <h1 className="bio-h1-page text-white">
                Biotechnology Careers Across India &amp; 14 Global Hubs
              </h1>
              <p className="text-base text-slate-300 leading-relaxed">
                Compare market focus, organisations to monitor, searchable roles, degree fit from B.Tech to Ph.D., and indicative early-career pay bands across 15 countries.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href="/assets/aistudio/bio-inexa-combined00000000000000000_4385dad5.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#26B7A5] hover:bg-[#38C9B7] text-[#071D38] text-sm font-bold transition-colors"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Reference PDF (pp. 4–8)</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('/jobs')}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#12385A] hover:bg-[#1A4B75] border border-[#25547E] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Verified Jobs Board</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Country Quick-Jump Strip with Prominent Flags (PDF p. 15) */}
          <div className="pt-2">
            <div className="text-xs font-semibold text-slate-300 mb-2.5">
              Jump directly to any of the <span className="tabular-nums font-bold text-[#66DCCB]">15</span> profiled biotech countries:
            </div>
            <div className="flex flex-wrap gap-2">
              {INTERNATIONAL_COUNTRY_PROFILES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleJumpToCountry(item.id)}
                  className="inline-flex items-center gap-2 min-h-[42px] sm:min-h-[38px] px-3 py-1.5 rounded-xl bg-[#0D2847] hover:bg-[#143963] border border-[#1E446E] hover:border-[#66DCCB] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span
                    role="img"
                    aria-label={`${item.country} flag`}
                    className="bio-flag-emoji text-[1.45em] leading-none select-none"
                  >
                    {item.flag}
                  </span>
                  <span>{item.country}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="bio-container py-8 sm:py-10 space-y-8">
        {/* Career Planning vs Live Vacancies Scope Notice */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#EDF6FF] dark:bg-[#0F233D] border border-[#CFE5FC] dark:border-[#1D3E66] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <div className="text-sm font-bold text-[#071D38] dark:text-white">
                {INTERNATIONAL_DIRECTORY_OVERVIEW.usageNote}
              </div>
              <p className="text-sm md:text-xs text-[#47586E] dark:text-slate-300 leading-relaxed">
                {INTERNATIONAL_DIRECTORY_OVERVIEW.employerDisclaimer}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/jobs?tab=directory')}
            >
              11 Job Families Guide
            </Button>
            <Button
              variant="navy"
              size="sm"
              onClick={() => navigate('/live-job-portal')}
              trailingIcon={<Compass className="w-3.5 h-3.5" />}
            >
              Live Job Portal
            </Button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white dark:bg-[#0D1B2E] p-4 sm:p-5 rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <SearchField
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Filter by country, employer (e.g. Novo Nordisk, BioNTech, CSL, Biocon), role, or language note..."
              ariaLabel="Filter international biotechnology countries"
              className="flex-1"
            />
            <select
              aria-label="Filter by degree level"
              value={degreeFilter}
              onChange={(e) => setDegreeFilter(e.target.value as CountryDegreeFilter)}
              className="min-h-[44px] md:min-h-[42px] px-3.5 py-2 text-base md:text-xs font-semibold bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
            >
              {DEGREE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter countries by region"
              className="flex flex-wrap items-center gap-1.5"
            >
              {REGION_OPTIONS.map((opt) => {
                const active = regionFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRegionFilter(opt.value)}
                    className={`min-h-[42px] md:min-h-[36px] px-3.5 py-1.5 rounded-xl text-[15px] md:text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#071D38] dark:bg-[#0F7A6E] text-white border-[#071D38] dark:border-[#0F7A6E]'
                        : 'bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-200 border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5]'
                    }`}
                  >
                    {opt.label} (<span className="tabular-nums">{opt.count}</span>)
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
              <span>
                Showing{' '}
                <strong className="text-[#071D38] dark:text-white tabular-nums">
                  {filteredCountries.length}
                </strong>{' '}
                of <span className="tabular-nums">{INTERNATIONAL_COUNTRY_PROFILES.length}</span> countries
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-[#0F7A6E] dark:text-[#66DCCB] font-semibold hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Country Cards Grid */}
        {filteredCountries.length === 0 ? (
          <EmptyState
            title="No countries match your current search"
            description="Try searching another employer, degree level, or reset the region filter to inspect all 15 biotech countries."
            actionLabel="Show all 15 countries"
            onAction={handleResetFilters}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredCountries.map((profile) => (
              <Card
                key={profile.id}
                id={`country-profile-${profile.id}`}
                padding="default"
                className="flex flex-col justify-between gap-5 scroll-mt-24"
              >
                <div className="space-y-4">
                  {/* Prominent Flag + Enlarged Country Heading (PDF p. 15) */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E3EAF1] dark:border-[#1E334D]">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        role="img"
                        aria-label={`${profile.country} flag`}
                        className="text-[2.25rem] sm:text-[2.5rem] leading-none select-none shrink-0"
                      >
                        {profile.flag}
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-[1.375rem] sm:text-[1.625rem] font-extrabold text-[#071D38] dark:text-white tracking-tight leading-tight">
                          {profile.country}
                        </h2>
                        <p className="text-sm md:text-xs font-semibold text-[#5A6B82] dark:text-slate-400 mt-0.5">
                          {profile.region} · Directory Guide p. <span className="tabular-nums">{profile.pdfPage}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <div className="text-xs font-semibold text-[#5A6B82] dark:text-slate-400">
                        Indicative early-career pay
                      </div>
                      <div className="text-sm font-bold text-[#0F7A6E] dark:text-[#66DCCB] bio-mono tabular-nums mt-0.5 whitespace-nowrap">
                        {profile.salaryBand.split(/\s+(?:for|across)\s+/)[0]}
                      </div>
                    </div>
                  </div>

                  {/* Market Focus */}
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400">
                      Market Focus
                    </h3>
                    <p className="text-[15px] md:text-sm text-[#13243B] dark:text-slate-200 leading-relaxed">
                      {profile.marketFocus}
                    </p>
                  </div>

                  {/* Employers / Research Organisations to Monitor */}
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
                      <span>Organisations &amp; Research Institutes to Monitor</span>
                    </h3>
                    <p className="text-[15px] md:text-sm text-[#13243B] dark:text-slate-300 leading-relaxed">
                      {profile.employers.join(', ')}.
                    </p>
                  </div>

                  {/* Degree Fit */}
                  <div className="space-y-2 p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D]">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#071D38] dark:text-white flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
                      <span>Degree Fit</span>
                    </h3>
                    <dl className="space-y-1.5 text-sm md:text-xs">
                      <div
                        className={
                          degreeFilter === 'btech'
                            ? 'text-[#071D38] dark:text-white font-semibold'
                            : 'text-[#47586E] dark:text-slate-300'
                        }
                      >
                        <dt className="inline font-bold text-[#071D38] dark:text-slate-100">B.Tech / B.Sc.: </dt>
                        <dd className="inline">{profile.degreeFit.btech}</dd>
                      </div>
                      <div
                        className={
                          degreeFilter === 'msc'
                            ? 'text-[#071D38] dark:text-white font-semibold'
                            : 'text-[#47586E] dark:text-slate-300'
                        }
                      >
                        <dt className="inline font-bold text-[#071D38] dark:text-slate-100">M.Sc. / M.Tech: </dt>
                        <dd className="inline">{profile.degreeFit.mscMtech}</dd>
                      </div>
                      <div
                        className={
                          degreeFilter === 'phd'
                            ? 'text-[#071D38] dark:text-white font-semibold'
                            : 'text-[#47586E] dark:text-slate-300'
                        }
                      >
                        <dt className="inline font-bold text-[#071D38] dark:text-slate-100">Ph.D.: </dt>
                        <dd className="inline">{profile.degreeFit.phd}</dd>
                      </div>
                    </dl>
                  </div>

                  {/* Roles to Search (Interactive Live Portal Launchers) */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400">
                      Click a role to search in Live Job Portal
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.rolesToSearch.map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() =>
                            navigate(buildCountryPortalSearchPath(profile.canonicalCountry, role))
                          }
                          className="min-h-[38px] md:min-h-[32px] px-2.5 py-1 rounded-lg bg-[#F0F6FA] dark:bg-[#12243B] hover:bg-[#EBF9F5] dark:hover:bg-[#0C292A] border border-[#E3EAF1] dark:border-[#243B57] hover:border-[#26B7A5] text-sm md:text-xs font-medium text-[#13243B] dark:text-slate-200 transition-colors cursor-pointer"
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Salary Detail & Local Note */}
                  <div className="text-sm md:text-xs text-[#47586E] dark:text-slate-300 leading-relaxed space-y-1">
                    <div>
                      <strong className="text-[#071D38] dark:text-slate-100">Planning pay context:</strong>{' '}
                      <span className="tabular-nums">{profile.salaryBand}</span>.
                    </div>
                    <div>
                      <strong className="text-[#071D38] dark:text-slate-100">Local note:</strong>{' '}
                      {profile.localNote}
                    </div>
                  </div>

                  {/* Expandable India Sector & Salary Breakdown Table (PDF p. 4) */}
                  {profile.id === 'india' && (
                    <div className="pt-1">
                      <button
                        type="button"
                        aria-expanded={showIndiaTables}
                        onClick={() => setShowIndiaTables((prev) => !prev)}
                        className="min-h-[42px] md:min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#EBF9F5] dark:bg-[#0C292A] border border-[#C5ECE2] dark:border-[#18494A] text-sm md:text-xs font-bold text-[#0F7A6E] dark:text-[#66DCCB] hover:bg-[#ddf4ed] dark:hover:bg-[#113839] transition-colors cursor-pointer"
                      >
                        {showIndiaTables
                          ? 'Hide India Sector & Salary Breakdown (p. 4)'
                          : 'View India 6-Sector & LPA Salary Tables (p. 4)'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="pt-4 border-t border-[#E3EAF1] dark:border-[#1E334D] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-xs text-[#5A6B82] dark:text-slate-400">
                    Portals: {profile.recommendedPortals.slice(0, 3).join(' · ')}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {profile.id === 'india' ? (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => navigate('/companies')}
                        >
                          301 India Employers
                        </Button>
                        <Button
                          variant="navy"
                          size="sm"
                          onClick={() => navigate('/jobs')}
                          trailingIcon={<ArrowRight className="w-3.5 h-3.5" />}
                        >
                          Verified India Jobs
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="navy"
                        size="sm"
                        onClick={() =>
                          navigate(
                            buildCountryPortalSearchPath(profile.canonicalCountry, 'Biotechnology')
                          )
                        }
                        trailingIcon={<Globe2 className="w-3.5 h-3.5" />}
                      >
                        Search {profile.canonicalCountry} Live Jobs
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* India Detailed Sector & Early-Career LPA Reference (PDF Page 4) */}
        {showIndiaTables && (
          <section
            aria-label="India biotechnology sectors and early career pay tables"
            className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E3EAF1] dark:border-[#1E334D] pb-4">
              <div>
                <h2 className="bio-h2 text-[#071D38] dark:text-white flex items-center gap-2.5">
                  <span role="img" aria-label="India flag" className="text-[1.4em] leading-none">
                    🇮🇳
                  </span>
                  <span>India: Employers, Role Targets &amp; Indicative LPA Guide (Page 4)</span>
                </h2>
                <p className="bio-body-sm mt-1">
                  Structured reference from Section 4 of the BIO-INEXA Career Directory PDF.
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setShowIndiaTables(false)}>
                Collapse Tables
              </Button>
            </div>

            <div className="bio-table-wrap">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#071D38] text-white text-xs uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-xl">Sector</th>
                    <th className="py-3 px-4">Examples of Employers / Institutes</th>
                    <th className="py-3 px-4 rounded-tr-xl">Target Role Families</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3EAF1] dark:divide-[#1E334D] text-sm text-[#13243B] dark:text-slate-200">
                  {INDIA_SECTOR_TABLE.map((row) => (
                    <tr key={row.sector}>
                      <td className="py-3 px-4 font-bold text-[#071D38] dark:text-white align-top">
                        {row.sector}
                      </td>
                      <td className="py-3 px-4 align-top">{row.employersToInvestigate}</td>
                      <td className="py-3 px-4 align-top text-[#47586E] dark:text-slate-300">
                        {row.roleFamilies}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="text-sm text-[#47586E] dark:text-slate-300">
              <strong className="text-[#071D38] dark:text-white">Where to search in India:</strong>{' '}
              {INDIA_WHERE_TO_SEARCH}
            </div>

            <div className="bio-table-wrap">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#12385A] text-white text-xs uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-xl">Role Cluster</th>
                    <th className="py-3 px-4">Early-Career Indicative Range</th>
                    <th className="py-3 px-4 rounded-tr-xl">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3EAF1] dark:divide-[#1E334D] text-sm text-[#13243B] dark:text-slate-200">
                  {INDIA_EARLY_CAREER_SALARIES.map((row) => (
                    <tr key={row.roleCluster}>
                      <td className="py-3 px-4 font-semibold text-[#071D38] dark:text-white align-top">
                        {row.roleCluster}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#0F7A6E] dark:text-[#66DCCB] bio-mono tabular-nums align-top whitespace-nowrap">
                        {row.indicativeRangeLpa}
                      </td>
                      <td className="py-3 px-4 align-top text-[#47586E] dark:text-slate-300">
                        {row.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Section 10 & 11: Overseas Offer Verification Checklist + Sources (PDF Page 11) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                <h2 className="bio-h3 text-[#071D38] dark:text-white">
                  Before Accepting an Overseas Offer: 6 Checks
                </h2>
              </div>
              <span className="text-xs font-bold text-[#0F7A6E] dark:text-[#66DCCB] tabular-nums">
                {checkedOfferItems.length} / {OVERSEAS_OFFER_CHECKS.length} verified
              </span>
            </div>

            <p className="bio-body-sm">
              {INTERNATIONAL_DIRECTORY_OVERVIEW.salaryDisclaimer}
            </p>

            <div className="space-y-2.5">
              {OVERSEAS_OFFER_CHECKS.map((check) => {
                const isChecked = checkedOfferItems.includes(check.id);
                return (
                  <button
                    key={check.id}
                    type="button"
                    aria-pressed={isChecked}
                    onClick={() => toggleOfferCheck(check.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                      isChecked
                        ? 'bg-[#EBF9F5] dark:bg-[#0C292A] border-[#C5ECE2] dark:border-[#18494A]'
                        : 'bg-[#F7FAFD] dark:bg-[#12243B] border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5]'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare
                        className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="w-5 h-5 text-[#5A6B82] dark:text-slate-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-[#071D38] dark:text-white flex items-center gap-2">
                        <span>{check.question}</span>
                        {isChecked && (
                          <Check className="w-3.5 h-3.5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
                        )}
                      </div>
                      <p className="text-xs text-[#5A6B82] dark:text-slate-300 leading-relaxed">
                        {check.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            {/* Final Search Formula Card */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#071D38] text-white border border-[#12385A] space-y-3">
              <h2 className="bio-h3 text-white">
                {INTERNATIONAL_DIRECTORY_OVERVIEW.searchFormulaTitle}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {INTERNATIONAL_DIRECTORY_OVERVIEW.searchFormulaText}
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      buildCountryPortalSearchPath('Ireland', 'B.Tech QC microbiologist GMP')
                    )
                  }
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#26B7A5] hover:bg-[#38C9B7] text-[#071D38] text-xs font-bold transition-colors cursor-pointer"
                >
                  Try: Ireland QC GMP
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      buildCountryPortalSearchPath('Germany', 'PhD computational biology')
                    )
                  }
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#12385A] hover:bg-[#1A4B75] border border-[#25547E] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Try: Germany Bioinformatics
                </button>
              </div>
            </div>

            {/* Sources & Limitations */}
            <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 space-y-3">
              <h2 className="bio-h4 text-[#071D38] dark:text-white">
                Sources &amp; Limitations
              </h2>
              <ul className="space-y-2 text-sm md:text-xs text-[#47586E] dark:text-slate-300 list-disc pl-4">
                {DIRECTORY_CONSULTED_SOURCES.map((source) => (
                  <li key={source}>{source}</li>
                ))}
              </ul>
              <div className="pt-2 flex flex-wrap gap-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => navigate('/resources')}
                  className="text-[#0F7A6E] dark:text-[#66DCCB] hover:underline cursor-pointer"
                >
                  Open All Official Portals &amp; PDFs
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/salary-guide')}
                  className="text-[#0F7A6E] dark:text-[#66DCCB] hover:underline cursor-pointer"
                >
                  India Salary Guide
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
