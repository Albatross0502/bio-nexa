import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckSquare,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  Globe2,
  MapPin,
  CheckCircle2,
  RotateCcw,
  Square,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  LocationRecord,
  QualificationRecord,
  SalaryRangeRecord,
  SkillRecord,
  SourceRecord,
  StatisticRecord,
} from '../../types/careerDirectory';
import {
  INDUSTRY_DIRECTORY_PDF_2026_URL,
  PDF_2026_CAREER_PREP_CHECKLIST,
  PDF_2026_CSIR_REMUNERATION,
  PDF_2026_CTC_NOTE,
  PDF_2026_GEOGRAPHIC_HUBS,
  PDF_2026_QUALIFICATION_PATHWAYS,
  PDF_2026_SALARY_TABLE,
  PDF_2026_STATE_STARTUP_ACTIVITY,
  PDF_2026_VALUED_SKILLS,
} from '../../data/careerDirectory/industryDirectoryPdf2026';
import {
  INDIA_EARLY_CAREER_SALARIES,
  INTERNATIONAL_COUNTRY_PROFILES,
  INTERNATIONAL_DIRECTORY_OVERVIEW,
  OVERSEAS_OFFER_CHECKS,
  type CountryRegionFilter,
} from '../../data/internationalCountryDirectory';
import {
  EMPLOYABILITY_SKILLS_DIRECTIONS,
  computeChecklistProgress,
  filterEmployabilitySkills,
} from '../../data/careerGuidancePdf';
import { SOURCES_AND_LIMITATIONS_SUMMARY } from '../../data/resourcesHubData';
import { CountryFlagBadge, SearchField } from '../ui';

interface LocationsViewProps {
  locations: LocationRecord[];
  total: number;
  page: number;
  totalPages: number;
  search: string;
  stateFilter: string;
  typeFilter: string;
  states: string[];
  locationTypes: string[];
  onSearchChange: (v: string) => void;
  onStateChange: (v: string) => void;
  onTypeChange: (v: string) => void;
  onPageChange: (p: number) => void;
  onSelectEmployer: (empId: string) => void;
}

export const LocationsDirectoryView: React.FC<LocationsViewProps> = ({
  locations,
  total,
  page,
  totalPages,
  search,
  stateFilter,
  typeFilter,
  states,
  locationTypes,
  onSearchChange,
  onStateChange,
  onTypeChange,
  onPageChange,
  onSelectEmployer,
}) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
      <input
        type="text"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search city, cluster, industrial estate, or institute..."
        aria-label="Search locations"
        className="md:col-span-2 min-h-[44px] md:min-h-[40px] px-3.5 py-2 text-base md:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
      />
      <select
        value={stateFilter}
        onChange={(e) => onStateChange(e.target.value)}
        aria-label="Filter locations by state"
        className="min-h-[44px] md:min-h-[40px] px-3 py-2 text-base md:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
      >
        <option value="all">All States &amp; UTs</option>
        {states.map((st) => (
          <option key={st} value={st}>
            {st}
          </option>
        ))}
      </select>
      <select
        value={typeFilter}
        onChange={(e) => onTypeChange(e.target.value)}
        aria-label="Filter locations by presence type"
        className="min-h-[44px] md:min-h-[40px] px-3 py-2 text-base md:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
      >
        <option value="all">All Presence Types</option>
        {locationTypes.map((lt) => (
          <option key={lt} value={lt}>
            {lt}
          </option>
        ))}
      </select>
    </div>

    <div className="text-sm md:text-xs text-slate-600 dark:text-slate-400">
      Showing <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{locations.length}</span> of{' '}
      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{total}</span> documented Indian clusters, headquarters, research centres, and manufacturing facilities.
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {locations.map((loc) => (
        <article
          key={loc.id}
          className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
        >
          <div className="text-sm md:text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-[#14A3A0]">{loc.locationType}</span> · {loc.tierLabel}
          </div>
          <h3 className="bio-card-title text-[#0B2A5B] dark:text-white flex items-start gap-1.5">
            <MapPin className="w-4 h-4 text-[#14A3A0] shrink-0 mt-1" />
            <span>{loc.name}</span>
          </h3>
          <div className="text-sm md:text-xs text-slate-500 dark:text-slate-400">
            {loc.city}, {loc.state}
          </div>
          <p className="bio-card-desc text-slate-600 dark:text-slate-300">{loc.supportedActivity}</p>
          {loc.associatedEmployerIds.length > 0 && (
            <div className="pt-1 text-sm md:text-[11px] text-slate-500 dark:text-slate-400">
              Associated:{' '}
              {loc.associatedEmployerIds.slice(0, 3).map((eid, idx) => (
                <React.Fragment key={eid}>
                  <button
                    type="button"
                    onClick={() => onSelectEmployer(eid)}
                    className="text-[#1F6FB2] dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    {loc.associatedEmployerNames[idx] || eid}
                  </button>
                  {idx < Math.min(3, loc.associatedEmployerIds.length) - 1 && ' · '}
                </React.Fragment>
              ))}
            </div>
          )}
        </article>
      ))}
    </div>

    {totalPages > 1 && (
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
          Page {page} of {totalPages}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    )}
    {/* Regional Activity Clusters & 2025 State Startup Activity (Nov 2026 Directory PDF) */}
    <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
      <div>
        <h3 className="text-base font-bold text-[#0B2A5B] dark:text-white">
          Where Biotechnology &amp; Life-Sciences Work Is Concentrated (12 Hubs)
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Established ecosystem and employment hubs from the November 2026 Industry &amp; Employment Directory—not a ranking and not a guarantee of vacancies.
        </p>
      </div>
      <div className="bio-table-wrap border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
        <table className="w-full text-left border-collapse text-sm md:text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <th className="py-2.5 px-4 font-semibold">City / Region</th>
              <th className="py-2.5 px-4 font-semibold">Major Activity Clusters &amp; Examples</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {PDF_2026_GEOGRAPHIC_HUBS.map((hub) => (
              <tr key={hub.region} className="align-top">
                <td className="py-2.5 px-4 font-bold text-[#0B2A5B] dark:text-white sm:whitespace-nowrap">
                  {hub.region}
                </td>
                <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">{hub.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-2 text-sm md:text-xs">
        <h4 className="font-bold text-[#0B2A5B] dark:text-white">
          State-Level New Biotech Startup Registrations (2025, IBER 2026)
        </h4>
        <div className="flex flex-wrap gap-2">
          {PDF_2026_STATE_STARTUP_ACTIVITY.map((row) => (
            <span
              key={row.state}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              <strong>{row.state}:</strong>{' '}
              <span className="font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">{row.newStartups2025}</span>
            </span>
          ))}
        </div>
        <p className="text-sm md:text-[11px] text-slate-500 dark:text-slate-400">
          These are new biotech startup registrations reported during 2025, not counts of all employers or all biotech establishments in those states.
        </p>
      </div>
    </section>
  </div>
);

const OFFER_CHECKS_STORAGE_KEY = 'bioinexa_salary_offer_checks_v1';
const SKILLS_READINESS_STORAGE_KEY = 'bioinexa_skills_readiness_v1';

const SALARY_REGIONS: ReadonlyArray<CountryRegionFilter> = [
  'all',
  'India & Asia-Pacific',
  'Europe & UK',
  'North America',
];

export const SalaryGuideView: React.FC<{ salaryRanges: SalaryRangeRecord[] }> = ({
  salaryRanges,
}) => {
  const { navigate } = useApp();
  const [regionFilter, setRegionFilter] = useState<CountryRegionFilter>('all');
  const [checkedOfferIds, setCheckedOfferIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(OFFER_CHECKS_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(OFFER_CHECKS_STORAGE_KEY, JSON.stringify(checkedOfferIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [checkedOfferIds]);

  const filteredCountrySalaries = useMemo(() => {
    if (regionFilter === 'all') return INTERNATIONAL_COUNTRY_PROFILES;
    return INTERNATIONAL_COUNTRY_PROFILES.filter((c) => c.region === regionFilter);
  }, [regionFilter]);

  const offerProgress = useMemo(
    () => computeChecklistProgress(checkedOfferIds, OVERSEAS_OFFER_CHECKS.length),
    [checkedOfferIds]
  );

  const toggleOfferCheck = (id: string) => {
    setCheckedOfferIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-8">
      <div className="p-4 sm:p-5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-sm text-amber-950 dark:text-amber-200 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Indicative salary planning ranges — not a guaranteed offer or official pay scale.</p>
          <p className="leading-relaxed">
            {INTERNATIONAL_DIRECTORY_OVERVIEW.salaryDisclaimer}
          </p>
        </div>
      </div>

      {/* 15-Country International Salary Comparison (PDF Pages 4–8) */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h2 className="bio-h2 text-[#071D38] dark:text-white">
              India &amp; 14 International Biotech Salary Guide (Early Career)
            </h2>
            <p className="bio-body-sm text-slate-600 dark:text-slate-400 mt-1">
              Broad gross annual planning estimates compiled from the BIO-INEXA Biotechnology Career Directory across 15 countries.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/international-directory')}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#0D1B2E] hover:border-[#26B7A5] text-sm font-semibold text-[#071D38] dark:text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Globe2 className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
            <span>Open Full 15-Country Profiles</span>
          </button>
        </div>

        {/* Region Filter Strip */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter countries by region">
          {SALARY_REGIONS.map((reg) => {
            const active = regionFilter === reg;
            return (
              <button
                key={reg}
                type="button"
                onClick={() => setRegionFilter(reg)}
                aria-pressed={active}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#071D38] text-white border-[#071D38] dark:bg-[#0F7A6E] dark:border-[#0F7A6E]'
                    : 'bg-white dark:bg-[#0D1B2E] text-[#13243B] dark:text-slate-200 border-[#CBD8E4] dark:border-[#1E334D] hover:border-[#26B7A5]'
                }`}
              >
                {reg === 'all' ? 'All 15 Countries' : reg}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCountrySalaries.map((country) => (
            <article
              key={country.id}
              className="p-4 sm:p-5 rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] bg-white dark:bg-[#0D1B2E] flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <CountryFlagBadge country={country.canonicalCountry} />
                  <span className="text-sm sm:text-xs font-semibold text-[#5A6B82] dark:text-slate-400">
                    {country.region}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#F0F6FA] dark:bg-[#12243B] border border-[#CFE5FC] dark:border-[#1D3E66]">
                  <div className="text-sm sm:text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
                    Indicative Early-Career Band
                  </div>
                  <div className="text-base font-bold font-mono tabular-nums text-[#071D38] dark:text-white mt-0.5">
                    {country.salaryBand}
                  </div>
                </div>

                <p className="text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
                  {country.localNote}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D] flex items-center justify-between gap-2 text-sm">
                <span className="text-sm sm:text-xs text-[#5A6B82] dark:text-slate-400">
                  Roles: {country.rolesToSearch.slice(0, 2).join(', ')}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/international-directory')}
                  className="min-h-[38px] inline-flex items-center font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline shrink-0 cursor-pointer"
                >
                  Details &rarr;
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* India Role-Cluster Benchmarks (PDF Page 4) */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="bio-h3 text-[#0B2A5B] dark:text-white flex items-center gap-2.5 flex-wrap">
            <CountryFlagBadge country="India" compact />
            <span>Early-Career Role Clusters (India Directory PDF, Page 4)</span>
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Public-sector fellowships, private employers, and metro-city CTC packages can differ substantially.
          </p>
        </div>

        <div className="bio-table-wrap border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4 font-semibold">Role Cluster</th>
                <th className="py-3 px-4 font-semibold">Early Career Indicative Range</th>
                <th className="py-3 px-4 font-semibold">Planning Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {INDIA_EARLY_CAREER_SALARIES.map((row) => (
                <tr key={row.roleCluster} className="align-top">
                  <td className="py-3 px-4 font-bold text-[#0B2A5B] dark:text-white">
                    {row.roleCluster}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums font-bold text-[#0F7A6E] dark:text-[#66DCCB] sm:whitespace-nowrap">
                    {row.indicativeRangeLpa}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Detailed India Job-Family CTC Matrix */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="bio-h3 text-[#0B2A5B] dark:text-white">
            India Job-Family &amp; Experience Tier CTC Reference
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Indicative annual Cost-to-Company (CTC) ranges across Indian biotech sectors.
          </p>
        </div>
        <div className="bio-table-wrap border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4 font-semibold">Job Family &amp; Role Band</th>
                <th className="py-3 px-4 font-semibold">Experience Tier</th>
                <th className="py-3 px-4 font-semibold">Indicative Annual CTC (INR)</th>
                <th className="py-3 px-4 font-semibold">Typical Employer Context</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {salaryRanges.map((band) => (
                <tr key={band.id} className="align-top">
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#0B2A5B] dark:text-white">{band.roleBandTitle}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{band.jobFamily}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300 sm:whitespace-nowrap">
                    {band.experienceTier}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-mono tabular-nums font-bold text-[#0B2A5B] dark:text-sky-300 sm:whitespace-nowrap">
                      {band.indicativeAnnualCtcInrLpa}
                    </div>
                    <div className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">{band.disclaimer}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-sm">
                    <div>{band.typicalEmployerTypes}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{band.ctcVsInHandNote}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Nov 2026 Industry Directory PDF — Private-Sector Role Bands & CSIR Research Remuneration */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="bio-h3 text-[#0B2A5B] dark:text-white">
            Private-Sector Entry &amp; 5–8 Year Indicative Role Bands (Nov 2026 Directory)
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Broad planning estimates in annual CTC (not monthly take-home pay). Actual offers vary by city, employer size, degree, shift, experience, technical skill, and interview performance.
          </p>
        </div>
        <div className="bio-table-wrap border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <th className="py-2.5 px-4 font-semibold">Job Family / Role</th>
                <th className="py-2.5 px-4 font-semibold">Indicative Fresher CTC</th>
                <th className="py-2.5 px-4 font-semibold">Around 5–8 Years (Broad Estimate)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {PDF_2026_SALARY_TABLE.map((row) => (
                <tr key={row.role}>
                  <td className="py-2.5 px-4 font-bold text-[#0B2A5B] dark:text-white">{row.role}</td>
                  <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200 sm:whitespace-nowrap">
                    {row.indicativeFresherCtc}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-[#0B2A5B] dark:text-sky-300 sm:whitespace-nowrap">
                    {row.aroundFiveToEightYears}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-2 text-sm">
            <h4 className="font-bold text-[#0B2A5B] dark:text-white">How to Read CTC</h4>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{PDF_2026_CTC_NOTE}</p>
          </div>
          <div className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-2.5 text-sm">
            <h4 className="font-bold text-[#0B2A5B] dark:text-white">
              Government &amp; Academic Research Remuneration (CSIR Examples)
            </h4>
            <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
              {PDF_2026_CSIR_REMUNERATION.map((item) => (
                <li key={item.role} className="flex items-center justify-between gap-2">
                  <span>{item.role}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#0B2A5B] dark:text-sky-300">
                    {item.amount}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-sm sm:text-xs text-slate-500 dark:text-slate-400">
              Scheme examples governed by funding scheme and advertisement; rates and eligibility can change.
            </p>
          </div>
        </div>
      </section>

      {/* PDF Section 10: Interactive Before Accepting an Overseas Offer Checklist */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="bio-h3 text-[#0B2A5B] dark:text-white">
              Before Accepting an Overseas Offer: 6 Verification Checks
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Always compare gross pay against rent, tax, healthcare, visa sponsorship, and relocation costs (PDF Page 11).
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono tabular-nums text-sm font-bold text-[#0F7A6E] dark:text-[#66DCCB]">
              {offerProgress.completed} / {offerProgress.total} checked ({offerProgress.percentage}%)
            </span>
            {checkedOfferIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCheckedOfferIds([])}
                className="min-h-[38px] px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#26B7A5] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {OVERSEAS_OFFER_CHECKS.map((item) => {
            const checked = checkedOfferIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleOfferCheck(item.id)}
                aria-pressed={checked}
                className={`text-left p-4 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                  checked
                    ? 'bg-[#EBF9F5] dark:bg-[#0C292A] border-[#96DFD0] dark:border-[#18494A]'
                    : 'bg-white dark:bg-[#0D1B2E] border-slate-200 dark:border-[#1E334D] hover:border-[#26B7A5]'
                }`}
              >
                {checked ? (
                  <CheckSquare className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="space-y-1">
                  <div className="text-sm font-bold text-[#071D38] dark:text-white">
                    {item.question}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const QualificationsView: React.FC<{
  qualifications: QualificationRecord[];
  onExploreQualification: (qualId: string) => void;
}> = ({ qualifications, onExploreQualification }) => (
  <div className="space-y-8">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {qualifications.map((q) => (
        <article
          key={q.id}
          className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-[#14A3A0]">{q.level}</span> · {q.typicalDuration} · {q.discipline}
          </div>
          <h3 className="text-base font-bold text-[#0B2A5B] dark:text-white">{q.name}</h3>
          <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
            <p>
              <strong className="text-slate-900 dark:text-white">Common Entry Roles: </strong>
              {q.commonEntryRoles.join(' · ')}
            </p>
            <p>
              <strong className="text-slate-900 dark:text-white">Aligned Job Families: </strong>
              {q.alignedJobFamilies.join(' · ')}
            </p>
            <p>
              <strong className="text-slate-900 dark:text-white">Higher Study / National Exams: </strong>
              {q.higherStudyAndExams.join(' · ')}
            </p>
            <p className="text-slate-500 dark:text-slate-400">{q.eligibilityNote}</p>
          </div>
          <button
            type="button"
            onClick={() => onExploreQualification(q.id)}
            className="text-xs font-semibold text-[#14A3A0] hover:underline cursor-pointer"
          >
            Match roles for {q.name} in Career Explorer &rarr;
          </button>
        </article>
      ))}
    </div>

    {/* Nov 2026 Industry Directory PDF — Degree Pathway Summary, Skills & Preparation Checklist */}
    <section className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-800">
      <h3 className="text-base font-bold text-[#0B2A5B] dark:text-white">
        Qualification Guide: Which Degrees Fit Which Pathways? (Nov 2026 Directory)
      </h3>
      <div className="bio-table-wrap border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
        <table className="w-full text-left border-collapse text-sm md:text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <th className="py-2.5 px-4 font-semibold">Qualification</th>
              <th className="py-2.5 px-4 font-semibold">Potential Entry Pathways</th>
              <th className="py-2.5 px-4 font-semibold">Important Caution</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {PDF_2026_QUALIFICATION_PATHWAYS.map((row) => (
              <tr key={row.qualification} className="align-top">
                <td className="py-2.5 px-4 font-bold text-[#0B2A5B] dark:text-white">{row.qualification}</td>
                <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{row.pathways}</td>
                <td className="py-2.5 px-4 text-amber-900 dark:text-amber-300">{row.caution}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 text-sm md:text-xs">
          <h4 className="font-bold text-[#0B2A5B] dark:text-white">Skills Employers Commonly Value</h4>
          <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
            {PDF_2026_VALUED_SKILLS.map((sk) => (
              <li key={sk.group}>
                <strong className="text-slate-900 dark:text-white">{sk.group}:</strong> {sk.items}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 text-sm md:text-xs">
          <h4 className="font-bold text-[#0B2A5B] dark:text-white">Career Preparation Checklist</h4>
          <ul className="space-y-2 text-slate-600 dark:text-slate-300">
            {PDF_2026_CAREER_PREP_CHECKLIST.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#14A3A0] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  </div>
);

export const SkillsMatrixView: React.FC<{
  skills: SkillRecord[];
  onSelectSkillRoleSearch: (skillName: string) => void;
}> = ({ skills, onSelectSkillRoleSearch }) => {
  const { navigate } = useApp();
  const [directionFilter, setDirectionFilter] = useState<string>('all');
  const [skillQuery, setSkillQuery] = useState<string>('');
  const [readyDirections, setReadyDirections] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(SKILLS_READINESS_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(SKILLS_READINESS_STORAGE_KEY, JSON.stringify(readyDirections));
    } catch {
      // Ignore quota errors
    }
  }, [readyDirections]);

  const filteredDirections = useMemo(
    () =>
      filterEmployabilitySkills(EMPLOYABILITY_SKILLS_DIRECTIONS, {
        directionId: directionFilter,
        query: skillQuery,
      }),
    [directionFilter, skillQuery]
  );

  const readinessProgress = useMemo(
    () => computeChecklistProgress(readyDirections, EMPLOYABILITY_SKILLS_DIRECTIONS.length),
    [readyDirections]
  );

  const toggleReadyDirection = (dirId: string) => {
    setReadyDirections((prev) =>
      prev.includes(dirId) ? prev.filter((id) => id !== dirId) : [...prev, dirId]
    );
  };

  const domains = Array.from(new Set(skills.map((s) => s.domain)));

  return (
    <div className="space-y-10">
      {/* Preparation Tools Callout: Exams, Courses & Career Guide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => navigate('/exams')}
          className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-start gap-3">
            <FlaskConical className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-base font-bold text-[#071D38] dark:text-white">
                CSIR NET, GATE &amp; DBT-BET
              </div>
              <div className="text-sm text-[#5A6B82] dark:text-slate-400">
                National exam syllabi &amp; timed mock diagnostics
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/courses')}
          className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-base font-bold text-[#071D38] dark:text-white">
                Biotech Courses &amp; Video Library
              </div>
              <div className="text-sm text-[#5A6B82] dark:text-slate-400">
                15-subject structured learning modules
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/career-guide')}
          className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-base font-bold text-[#071D38] dark:text-white">
                Career Guide &amp; CV Builder
              </div>
              <div className="text-sm text-[#5A6B82] dark:text-slate-400">
                Application strategy, documents &amp; search queries
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#5A6B82] shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* PDF Section 7: Skills That Improve Employability Across 6 Career Directions */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="bio-h2 text-[#071D38] dark:text-white">
              Skills That Improve Employability (6 Career Directions)
            </h2>
            <p className="bio-body-sm text-slate-600 dark:text-slate-400 mt-1">
              High-value laboratory, bioprocess, bioinformatics, quality, and clinical competencies from the BIO-INEXA Biotechnology Directory (Page 9).
            </p>
          </div>
          <span className="font-mono tabular-nums text-sm font-bold text-[#0F7A6E] dark:text-[#66DCCB] shrink-0">
            Track readiness: {readinessProgress.completed} / {readinessProgress.total} tracks practiced
          </span>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <SearchField
            id="employability-skills-search"
            value={skillQuery}
            onChange={setSkillQuery}
            placeholder="Search PCR, GMP, Python, HPLC, ICH-GCP, fermentation..."
            ariaLabel="Search employability skills"
            className="flex-1"
          />
          <select
            aria-label="Filter skills by career direction"
            value={directionFilter}
            onChange={(e) => setDirectionFilter(e.target.value)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#0D1B2E] text-base sm:text-sm font-medium text-[#071D38] dark:text-white"
          >
            <option value="all">All 6 Career Directions</option>
            {EMPLOYABILITY_SKILLS_DIRECTIONS.map((dir) => (
              <option key={dir.id} value={dir.id}>
                {dir.careerDirection}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDirections.map((dir) => {
            const checked = readyDirections.includes(dir.id);
            return (
              <article
                key={dir.id}
                className="p-5 rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] bg-white dark:bg-[#0D1B2E] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="bio-card-title text-[#071D38] dark:text-white">
                      {dir.careerDirection}
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleReadyDirection(dir.id)}
                      aria-pressed={checked}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-sm sm:text-xs font-semibold border inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        checked
                          ? 'bg-[#EBF9F5] dark:bg-[#0C292A] border-[#96DFD0] dark:border-[#18494A] text-[#0F7A6E] dark:text-[#66DCCB]'
                          : 'bg-[#F7FAFD] dark:bg-[#12243B] border-[#CBD8E4] dark:border-[#2B4566] text-[#5A6B82] dark:text-slate-300'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <Square className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{checked ? 'Practiced' : 'Mark Practiced'}</span>
                    </button>
                  </div>

                  <p className="text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
                    {dir.skillsList.join(' · ')}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                  <button
                    type="button"
                    onClick={() => navigate(dir.recommendedRoute)}
                    className="min-h-[38px] text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{dir.routeLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Detailed Career Directory Skill Index */}
      <section className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="bio-h2 text-[#071D38] dark:text-white">
            Detailed Skill Index &amp; Role Cross-Reference ({skills.length} Skills)
          </h2>
          <p className="bio-body-sm text-slate-600 dark:text-slate-400 mt-1">
            Select any skill card to inspect documented Indian biotechnology roles requiring that competency.
          </p>
        </div>

        {domains.map((domain) => (
          <div key={domain} className="space-y-3">
            <h3 className="bio-h3 text-[#0B2A5B] dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
              {domain}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {skills
                .filter((s) => s.domain === domain)
                .map((sk) => (
                  <article
                    key={sk.id}
                    className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                  >
                    <h4 className="bio-card-title text-slate-900 dark:text-white">{sk.name}</h4>
                    <p className="bio-card-desc text-slate-600 dark:text-slate-300 leading-relaxed">{sk.description}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      <strong>How to build:</strong> {sk.howToBuild}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectSkillRoleSearch(sk.name)}
                      className="min-h-[40px] text-sm font-semibold text-[#1F6FB2] dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      See roles using this skill &rarr;
                    </button>
                  </article>
                ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};

export const SourcesAndDownloadsView: React.FC<{
  statistics: StatisticRecord[];
  sources: SourceRecord[];
  limitations: string[];
  masterPdfUrl: string;
}> = ({ statistics, sources, limitations, masterPdfUrl }) => (
  <div className="space-y-10">
    {/* Downloads Strip */}
    <section className="p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-4">
      <h3 className="bio-h3 text-[#0B2A5B] dark:text-white">
        Download Master Research Report &amp; Open Datasets
      </h3>
      <p className="bio-body text-slate-600 dark:text-slate-400 max-w-3xl">
        All datasets below power the BIO-INEXA India Biotechnology Career Directory and are available in PDF, RFC-4180 CSV, JSON, and Markdown data-dictionary formats.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={masterPdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] md:min-h-0 inline-flex items-center gap-2 px-4 py-2.5 text-[15px] md:text-xs font-semibold bg-[#0B2A5B] hover:bg-blue-900 text-white rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Master Research Directory PDF</span>
        </a>
        <a
          href={INDUSTRY_DIRECTORY_PDF_2026_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] md:min-h-0 inline-flex items-center gap-2 px-4 py-2.5 text-[15px] md:text-xs font-semibold bg-[#14A3A0] hover:bg-teal-700 text-white rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>India Biotech Directory PDF (Nov 2026)</span>
        </a>
        <a
          href="/research/csv/employers.csv"
          download
          className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-[15px] md:text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Employers CSV</span>
        </a>
        <a
          href="/research/csv/roles.csv"
          download
          className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-[15px] md:text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Roles CSV</span>
        </a>
        <a
          href="/research/csv/locations.csv"
          download
          className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-[15px] md:text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Locations CSV</span>
        </a>
        <a
          href="/research/data_dictionary.md"
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-[15px] md:text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
        >
          <span>Data Dictionary</span>
        </a>
      </div>
    </section>

    {/* Macro Statistics (Core BioEconomy vs. Adjacent Pharmaceuticals) */}
    <section className="space-y-4">
      <div>
        <h3 className="bio-h3 text-[#0B2A5B] dark:text-white">
          India Biotechnology &amp; Adjacent Life-Sciences Benchmarks ({statistics.length})
        </h3>
        <p className="bio-body text-slate-600 dark:text-slate-400 mt-1">
          Core BioEconomy metrics (DBT / BIRAC) are explicitly separated from adjacent Pharmaceutical &amp; Healthcare sector figures.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statistics.map((stat) => (
          <article
            key={stat.id}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5"
          >
            <div className="text-sm md:text-[11px] font-semibold text-[#14A3A0]">
              {stat.scopeClassification} · {stat.reportingPeriod}
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">
              {stat.value} <span className="text-sm md:text-xs font-normal text-slate-500">{stat.unit}</span>
            </div>
            <h4 className="bio-card-title text-slate-900 dark:text-white">{stat.name}</h4>
            <p className="bio-card-desc text-slate-600 dark:text-slate-400">{stat.definition}</p>
            <div className="text-sm md:text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              Source: {stat.sourceOrganization} ({stat.publicationDate})
            </div>
          </article>
        ))}
      </div>
    </section>

    {/* Research Limitations */}
    <section className="space-y-4">
      <h3 className="bio-h3 text-[#0B2A5B] dark:text-white">
        Scope Definitions &amp; Honest Research Limitations
      </h3>
      <ul className="space-y-2 text-[15px] md:text-sm text-slate-700 dark:text-slate-300">
        {limitations.map((lim, i) => (
          <li key={i} className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#14A3A0] shrink-0 mt-0.5" />
            <span>{lim}</span>
          </li>
        ))}
      </ul>

      <div className="p-4 sm:p-5 rounded-xl border border-[#CFE5FC] dark:border-[#1D3E66] bg-[#F0F6FA] dark:bg-[#0D1B2E] space-y-2.5">
        <h4 className="text-[15px] font-bold text-[#071D38] dark:text-white">
          December 2026 International Directory Consulted Sources (PDF Page 11)
        </h4>
        <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
          {SOURCES_AND_LIMITATIONS_SUMMARY.consultedSources.map((src) => (
            <li key={src}>{src}</li>
          ))}
        </ul>
        <p className="text-sm text-slate-600 dark:text-slate-400 pt-1">
          {SOURCES_AND_LIMITATIONS_SUMMARY.finalReminderText}
        </p>
      </div>
    </section>

    {/* Source Ledger */}
    <section className="space-y-3">
      <h3 className="bio-h3 text-[#0B2A5B] dark:text-white">
        Primary &amp; Institutional Source Ledger ({sources.length})
      </h3>
      <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
        {sources.map((src) => (
          <div key={src.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[15px] md:text-xs">
            <div className="space-y-0.5">
              <div className="font-semibold text-slate-900 dark:text-white">
                {src.publisher} — {src.title}
              </div>
              <div className="text-sm md:text-[11px] text-slate-500 dark:text-slate-400">
                {src.sourceTier} · Published {src.publicationDate} · {src.supportedInformation}
              </div>
            </div>
            <a
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] md:min-h-0 inline-flex items-center gap-1 text-[#1F6FB2] dark:text-sky-400 hover:underline shrink-0"
            >
              <span>Visit Source</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        ))}
      </div>
    </section>
  </div>
);
