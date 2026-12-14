import React from 'react';
import { Download, ExternalLink, FileText, MapPin, CheckCircle2, AlertTriangle } from 'lucide-react';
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
        className="md:col-span-2 px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
      />
      <select
        value={stateFilter}
        onChange={(e) => onStateChange(e.target.value)}
        aria-label="Filter locations by state"
        className="px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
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
        className="px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
      >
        <option value="all">All Presence Types</option>
        {locationTypes.map((lt) => (
          <option key={lt} value={lt}>
            {lt}
          </option>
        ))}
      </select>
    </div>

    <div className="text-xs text-slate-600 dark:text-slate-400">
      Showing <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{locations.length}</span> of{' '}
      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{total}</span> documented Indian clusters, headquarters, research centres, and manufacturing facilities.
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {locations.map((loc) => (
        <article
          key={loc.id}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
        >
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-[#14A3A0]">{loc.locationType}</span> · {loc.tierLabel}
          </div>
          <h3 className="text-sm font-bold text-[#0B2A5B] dark:text-white flex items-start gap-1.5">
            <MapPin className="w-4 h-4 text-[#14A3A0] shrink-0 mt-0.5" />
            <span>{loc.name}</span>
          </h3>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {loc.city}, {loc.state}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{loc.supportedActivity}</p>
          {loc.associatedEmployerIds.length > 0 && (
            <div className="pt-1 text-[11px] text-slate-500 dark:text-slate-400">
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
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <th className="py-2.5 px-4 font-semibold">City / Region</th>
              <th className="py-2.5 px-4 font-semibold">Major Activity Clusters &amp; Examples</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {PDF_2026_GEOGRAPHIC_HUBS.map((hub) => (
              <tr key={hub.region} className="align-top">
                <td className="py-2.5 px-4 font-bold text-[#0B2A5B] dark:text-white whitespace-nowrap">
                  {hub.region}
                </td>
                <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">{hub.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-2 text-xs">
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
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          These are new biotech startup registrations reported during 2025, not counts of all employers or all biotech establishments in those states.
        </p>
      </div>
    </section>
  </div>
);

export const SalaryGuideView: React.FC<{ salaryRanges: SalaryRangeRecord[] }> = ({ salaryRanges }) => (
  <div className="space-y-6">
    <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
      <div className="space-y-1">
        <p className="font-bold">Indicative salary range — not a guaranteed offer.</p>
        <p>
          Indian biotechnology compensation varies widely across public research fellowships (CSIR/DBT/ICMR JRF/SRF norms), early-stage startups, mid-sized domestic biopharma/CROs, and multinational R&amp;D centres. Figures below represent indicative annual CTC in INR Lakhs Per Annum (LPA) — take-home pay is lower after PF, tax, and variable bonus components.
        </p>
      </div>
    </div>

    <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
      <table className="w-full text-left border-collapse text-xs">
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
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{band.jobFamily}</div>
              </td>
              <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                {band.experienceTier}
              </td>
              <td className="py-3 px-4">
                <div className="font-mono tabular-nums font-bold text-[#0B2A5B] dark:text-sky-300 whitespace-nowrap">
                  {band.indicativeAnnualCtcInrLpa}
                </div>
                <div className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">{band.disclaimer}</div>
              </td>
              <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-sm">
                <div>{band.typicalEmployerTypes}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{band.ctcVsInHandNote}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {/* Nov 2026 Industry Directory PDF — Private-Sector Role Bands & CSIR Research Remuneration */}
    <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
      <div>
        <h3 className="text-base font-bold text-[#0B2A5B] dark:text-white">
          Private-Sector Entry &amp; 5–8 Year Indicative Role Bands (Nov 2026 Directory)
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Broad planning estimates in annual CTC (not monthly take-home pay). Actual offers vary by city, employer size, degree, shift, experience, technical skill, and interview performance.
        </p>
      </div>
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
        <table className="w-full text-left border-collapse text-xs">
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
                <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  {row.indicativeFresherCtc}
                </td>
                <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-[#0B2A5B] dark:text-sky-300 whitespace-nowrap">
                  {row.aroundFiveToEightYears}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-1.5 text-xs">
          <h4 className="font-bold text-[#0B2A5B] dark:text-white">How to Read CTC</h4>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{PDF_2026_CTC_NOTE}</p>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-2 text-xs">
          <h4 className="font-bold text-[#0B2A5B] dark:text-white">
            Government &amp; Academic Research Remuneration (CSIR Examples)
          </h4>
          <ul className="space-y-1 text-slate-700 dark:text-slate-300">
            {PDF_2026_CSIR_REMUNERATION.map((item) => (
              <li key={item.role} className="flex items-center justify-between gap-2">
                <span>{item.role}</span>
                <span className="font-mono tabular-nums font-semibold text-[#0B2A5B] dark:text-sky-300">
                  {item.amount}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Scheme examples governed by funding scheme and advertisement; rates and eligibility can change.
          </p>
        </div>
      </div>
    </section>
  </div>
);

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
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
        <table className="w-full text-left border-collapse text-xs">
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
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 text-xs">
          <h4 className="font-bold text-[#0B2A5B] dark:text-white">Skills Employers Commonly Value</h4>
          <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
            {PDF_2026_VALUED_SKILLS.map((sk) => (
              <li key={sk.group}>
                <strong className="text-slate-900 dark:text-white">{sk.group}:</strong> {sk.items}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 text-xs">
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
  const domains = Array.from(new Set(skills.map((s) => s.domain)));
  return (
    <div className="space-y-8">
      {domains.map((domain) => (
        <section key={domain} className="space-y-3">
          <h3 className="text-base font-bold text-[#0B2A5B] dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
            {domain}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {skills
              .filter((s) => s.domain === domain)
              .map((sk) => (
                <article
                  key={sk.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                >
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{sk.name}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{sk.description}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    <strong>How to build:</strong> {sk.howToBuild}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectSkillRoleSearch(sk.name)}
                    className="text-xs font-semibold text-[#1F6FB2] dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    See roles using this skill &rarr;
                  </button>
                </article>
              ))}
          </div>
        </section>
      ))}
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
    <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-4">
      <h3 className="text-lg font-bold text-[#0B2A5B] dark:text-white">
        Download Master Research Report &amp; Open Datasets
      </h3>
      <p className="text-xs text-slate-600 dark:text-slate-400 max-w-3xl">
        All datasets below power the BIO-INEXA India Biotechnology Career Directory and are available in PDF, RFC-4180 CSV, JSON, and Markdown data-dictionary formats.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={masterPdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#0B2A5B] hover:bg-blue-900 text-white rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Master Research Directory PDF</span>
        </a>
        <a
          href={INDUSTRY_DIRECTORY_PDF_2026_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#14A3A0] hover:bg-teal-700 text-white rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>India Biotech Directory PDF (Nov 2026)</span>
        </a>
        <a
          href="/research/csv/employers.csv"
          download
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Employers CSV</span>
        </a>
        <a
          href="/research/csv/roles.csv"
          download
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Roles CSV</span>
        </a>
        <a
          href="/research/csv/locations.csv"
          download
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Locations CSV</span>
        </a>
        <a
          href="/research/data_dictionary.md"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
        >
          <span>Data Dictionary</span>
        </a>
      </div>
    </section>

    {/* Macro Statistics (Core BioEconomy vs. Adjacent Pharmaceuticals) */}
    <section className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-[#0B2A5B] dark:text-white">
          India Biotechnology &amp; Adjacent Life-Sciences Benchmarks ({statistics.length})
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Core BioEconomy metrics (DBT / BIRAC) are explicitly separated from adjacent Pharmaceutical &amp; Healthcare sector figures.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statistics.map((stat) => (
          <article
            key={stat.id}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5"
          >
            <div className="text-[11px] font-semibold text-[#14A3A0]">
              {stat.scopeClassification} · {stat.reportingPeriod}
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">
              {stat.value} <span className="text-xs font-normal text-slate-500">{stat.unit}</span>
            </div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">{stat.name}</h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">{stat.definition}</p>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              Source: {stat.sourceOrganization} ({stat.publicationDate})
            </div>
          </article>
        ))}
      </div>
    </section>

    {/* Research Limitations */}
    <section className="space-y-3">
      <h3 className="text-base font-bold text-[#0B2A5B] dark:text-white">
        Scope Definitions &amp; Honest Research Limitations
      </h3>
      <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
        {limitations.map((lim, i) => (
          <li key={i} className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#14A3A0] shrink-0 mt-0.5" />
            <span>{lim}</span>
          </li>
        ))}
      </ul>
    </section>

    {/* Source Ledger */}
    <section className="space-y-3">
      <h3 className="text-base font-bold text-[#0B2A5B] dark:text-white">
        Primary &amp; Institutional Source Ledger ({sources.length})
      </h3>
      <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
        {sources.map((src) => (
          <div key={src.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="space-y-0.5">
              <div className="font-semibold text-slate-900 dark:text-white">
                {src.publisher} — {src.title}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {src.sourceTier} · Published {src.publicationDate} · {src.supportedInformation}
              </div>
            </div>
            <a
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#1F6FB2] dark:text-sky-400 hover:underline shrink-0"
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
