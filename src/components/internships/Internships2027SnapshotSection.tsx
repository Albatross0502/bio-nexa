import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Globe2,
  GraduationCap,
  Info,
  LayoutGrid,
  RotateCcw,
  Table as TableIcon,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  COMBINED_PDF_2027_URL,
  INTERNSHIPS_2027_SNAPSHOT_ENTRIES,
  INTERNSHIPS_2027_SNAPSHOT_META,
  buildOfficialProgramLookupUrl,
  extractSnapshotCountries,
  filterSnapshotInternships,
  getSnapshotInternshipCounts,
  type SnapshotInternshipEntry,
  type SnapshotInternshipStatus,
} from '../../data/internships2027Snapshot';
import { Button, EmptyState, SearchField } from '../ui';

interface Internships2027SnapshotSectionProps {
  onOpenPlannerTab: () => void;
  onSearchVerifiedRegistry: (query: string) => void;
}

export const Internships2027SnapshotSection: React.FC<Internships2027SnapshotSectionProps> = ({
  onOpenPlannerTab,
  onSearchVerifiedRegistry,
}) => {
  const { navigate } = useApp();

  const [statusFilter, setStatusFilter] = useState<'all' | SnapshotInternshipStatus>('all');
  const [countryFilter, setCountryFilter] = useState<string>('all');
  const [degreeFilter, setDegreeFilter] = useState<'all' | 'btech' | 'mtech-phd'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const counts = useMemo(
    () => getSnapshotInternshipCounts(INTERNSHIPS_2027_SNAPSHOT_ENTRIES),
    []
  );

  const countryOptions = useMemo(
    () => extractSnapshotCountries(INTERNSHIPS_2027_SNAPSHOT_ENTRIES),
    []
  );

  const filteredEntries = useMemo(
    () =>
      filterSnapshotInternships(INTERNSHIPS_2027_SNAPSHOT_ENTRIES, {
        status: statusFilter,
        country: countryFilter,
        degree: degreeFilter,
        query: searchQuery,
      }),
    [statusFilter, countryFilter, degreeFilter, searchQuery]
  );

  const hasActiveFilters =
    statusFilter !== 'all' ||
    countryFilter !== 'all' ||
    degreeFilter !== 'all' ||
    Boolean(searchQuery.trim());

  const resetFilters = () => {
    setStatusFilter('all');
    setCountryFilter('all');
    setDegreeFilter('all');
    setSearchQuery('');
  };

  const renderStatusLabel = (entry: SnapshotInternshipEntry) => {
    if (entry.status === 'open') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm md:text-xs font-bold text-[#0F766E] dark:text-[#5EEAD4]">
          <CheckCircle2 className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
          <span>Still open (as of search)</span>
        </span>
      );
    }
    if (entry.status === 'closed-or-closing') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm md:text-xs font-bold text-[#B45309] dark:text-[#FCD34D]">
          <Clock className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
          <span>Probably closed or closing now</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-sm md:text-xs font-bold text-[#0369A1] dark:text-[#7DD3FC]">
        <GraduationCap className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
        <span>Ph.D. / Graduate Focus</span>
      </span>
    );
  };

  const renderProminentCountry = (entry: SnapshotInternshipEntry) => (
    <div className="inline-flex items-center gap-2.5">
      {entry.isVirtual ? (
        <Globe2
          className="w-7 h-7 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0"
          aria-hidden="true"
        />
      ) : (
        <span
          role="img"
          aria-label={`${entry.country} flag`}
          className="text-[1.75rem] leading-none select-none shrink-0"
        >
          {entry.flag}
        </span>
      )}
      <span className="text-base sm:text-[15px] font-bold text-[#071D38] dark:text-white tracking-tight">
        {entry.country}
      </span>
    </div>
  );

  return (
    <section className="space-y-6" aria-label="Biotechnology and Life Sciences Internships 2027 Directory">
      {/* Header & Source Reference Callout */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F7A6E] dark:text-[#66DCCB]">
              Compiled <span className="tabular-nums">{INTERNSHIPS_2027_SNAPSHOT_META.compiledDate}</span> · {INTERNSHIPS_2027_SNAPSHOT_META.targetAudience}
            </p>
            <h2 className="bio-h2 text-[#071D38] dark:text-white">
              {INTERNSHIPS_2027_SNAPSHOT_META.title}
            </h2>
            <p className="text-[15px] md:text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
              {INTERNSHIPS_2027_SNAPSHOT_META.btechFocusNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={COMBINED_PDF_2027_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] md:min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#071D38] hover:bg-[#0D2E57] text-white text-[15px] md:text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Source PDF (pp. 12–13)</span>
            </a>
            <Button
              variant="secondary"
              size="sm"
              onClick={onOpenPlannerTab}
              trailingIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Institutes &amp; 2027 Planner
            </Button>
          </div>
        </div>

        {/* KPI Overview Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
          <div className="p-4 rounded-xl bg-[#F0FAF8] dark:bg-teal-950/30 border border-[#BDE7DF] dark:border-teal-800/70">
            <div className="text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
              Still Open (17 Dec 2026)
            </div>
            <div className="text-2xl font-extrabold text-[#071D38] dark:text-white bio-mono tabular-nums mt-1">
              {counts.open}
            </div>
            <div className="text-xs text-[#47586E] dark:text-slate-300 mt-0.5">
              India, USA, Austria &amp; Virtual
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FFFBEB] dark:bg-amber-950/25 border border-[#FDE68A] dark:border-amber-800/60">
            <div className="text-xs font-semibold text-[#B45309] dark:text-[#FCD34D]">
              Probably Closed / Closing
            </div>
            <div className="text-2xl font-extrabold text-[#071D38] dark:text-white bio-mono tabular-nums mt-1">
              {counts.closedOrClosing}
            </div>
            <div className="text-xs text-[#47586E] dark:text-slate-300 mt-0.5">
              Germany, India &amp; Canada calls
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#EDF6FF] dark:bg-[#0F233D] border border-[#CFE5FC] dark:border-[#1D3E66]">
            <div className="text-xs font-semibold text-[#0369A1] dark:text-[#7DD3FC]">
              M.Tech / Ph.D. Noted
            </div>
            <div className="text-2xl font-extrabold text-[#071D38] dark:text-white bio-mono tabular-nums mt-1">
              {counts.mtechPhd}
            </div>
            <div className="text-xs text-[#47586E] dark:text-slate-300 mt-0.5">
              Plus direct industry/lab routes
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D]">
            <div className="text-xs font-semibold text-[#5A6B82] dark:text-slate-400">
              Destinations Covered
            </div>
            <div className="text-2xl font-extrabold text-[#071D38] dark:text-white bio-mono tabular-nums mt-1">
              {counts.distinctCountries}
            </div>
            <div className="text-xs text-[#47586E] dark:text-slate-300 mt-0.5">
              5 nations + 1 virtual track
            </div>
          </div>
        </div>

        {/* Distinction & Verification Advisory */}
        <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] flex items-start gap-3">
          <Info className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm md:text-xs text-[#47586E] dark:text-slate-300 leading-relaxed">
            <strong className="text-[#071D38] dark:text-white">Reference Snapshot Notice:</strong>{' '}
            These statuses reflect research compiled on 17 December 2026 rather than live ATS feeds.{' '}
            {INTERNSHIPS_2027_SNAPSHOT_META.officialVerifyReminder}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <SearchField
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search 2027 programmes (e.g. JNCASR, Harvard, Vienna BioCenter, DAAD, bioinformatics, $4,000)..."
            ariaLabel="Search 2027 internship snapshot"
            className="flex-1"
          />

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <select
              aria-label="Filter 2027 internships by country"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto px-3 py-2 text-base md:text-xs font-semibold bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
            >
              <option value="all">All Countries ({counts.total})</option>
              {countryOptions.map((opt) => (
                <option key={opt.country} value={opt.country}>
                  {opt.flag} {opt.country} ({opt.count})
                </option>
              ))}
            </select>

            <select
              aria-label="Filter 2027 internships by target degree"
              value={degreeFilter}
              onChange={(e) => setDegreeFilter(e.target.value as 'all' | 'btech' | 'mtech-phd')}
              className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto px-3 py-2 text-base md:text-xs font-semibold bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
            >
              <option value="all">All Degree Levels</option>
              <option value="btech">B.Tech / Undergraduate</option>
              <option value="mtech-phd">M.Tech / Ph.D. &amp; Graduate</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Status Filter Buttons */}
          <div
            role="group"
            aria-label="Filter 2027 internships by application status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                ['all', `All Programmes (${counts.total})`],
                ['open', `Still Open (${counts.open})`],
                ['closed-or-closing', `Probably Closed / Closing (${counts.closedOrClosing})`],
                ['mtech-phd', `M.Tech & Ph.D. (${counts.mtechPhd})`],
              ] as const
            ).map(([val, label]) => {
              const active = statusFilter === val;
              return (
                <button
                  key={val}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(val)}
                  className={`min-h-[44px] md:min-h-[36px] px-3.5 py-1.5 rounded-xl text-[15px] md:text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#071D38] dark:bg-[#0F7A6E] text-white border-[#071D38] dark:border-[#0F7A6E]'
                      : 'bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-200 border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Count + View Mode Toggle + Reset */}
          <div className="flex flex-wrap items-center gap-3 text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
            <span>
              Showing{' '}
              <strong className="text-[#071D38] dark:text-white tabular-nums">
                {filteredEntries.length}
              </strong>{' '}
              of <span className="tabular-nums">{counts.total}</span>
            </span>

            <div
              role="group"
              aria-label="Choose layout view"
              className="inline-flex items-center p-0.5 rounded-xl bg-[#F0F6FA] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D]"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'cards'}
                onClick={() => setViewMode('cards')}
                className={`min-h-[44px] md:min-h-[32px] px-3 md:px-2.5 py-1 rounded-lg text-sm md:text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white dark:bg-[#0D1B2E] text-[#071D38] dark:text-white shadow-2xs'
                    : 'text-[#5A6B82] dark:text-slate-400'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'table'}
                onClick={() => setViewMode('table')}
                className={`min-h-[44px] md:min-h-[32px] px-3 md:px-2.5 py-1 rounded-lg text-sm md:text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white dark:bg-[#0D1B2E] text-[#071D38] dark:text-white shadow-2xs'
                    : 'text-[#5A6B82] dark:text-slate-400'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Table</span>
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 text-[#0F7A6E] dark:text-[#66DCCB] font-semibold hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Area */}
      {filteredEntries.length === 0 ? (
        <EmptyState
          title="No 2027 programmes match these filters"
          description="Try clearing your search keyword, selecting another country, or switching back to all statuses."
          actionLabel="Reset 2027 Filters"
          onAction={resetFilters}
        />
      ) : viewMode === 'table' ? (
        <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] overflow-hidden">
          <div className="bio-table-wrap">
            <table className="w-full text-left border-collapse text-sm md:text-xs">
              <thead>
                <tr className="border-b border-[#E3EAF1] dark:border-[#1E334D] bg-[#F7FAFD] dark:bg-[#12243B] text-[#5A6B82] dark:text-slate-400">
                  <th className="py-3 px-4 font-semibold">Program</th>
                  <th className="py-3 px-4 font-semibold">Country</th>
                  <th className="py-3 px-4 font-semibold">Status &amp; Degree</th>
                  <th className="py-3 px-4 font-semibold">Details and Deadline</th>
                  <th className="py-3 px-4 font-semibold text-right">Verify</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAF1] dark:divide-[#1E334D]">
                {filteredEntries.map((entry) => {
                  const link = buildOfficialProgramLookupUrl(entry);
                  return (
                    <tr key={entry.id} className="hover:bg-[#F7FAFD]/60 dark:hover:bg-[#12243B]/40">
                      <td className="py-3.5 px-4 font-bold text-[#071D38] dark:text-white align-top">
                        {entry.program}
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        {renderProminentCountry(entry)}
                      </td>
                      <td className="py-3.5 px-4 align-top space-y-1">
                        <div>{renderStatusLabel(entry)}</div>
                        <div className="text-xs text-[#5A6B82] dark:text-slate-400">
                          {entry.degreeLabel}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#47586E] dark:text-slate-300 align-top max-w-md leading-relaxed">
                        {entry.detailsAndDeadline}
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          {entry.registrySearchQuery && (
                            <button
                              type="button"
                              onClick={() => onSearchVerifiedRegistry(entry.registrySearchQuery!)}
                              className="px-2.5 py-1.5 rounded-lg border border-[#CBD8E4] dark:border-[#2B4566] text-[#071D38] dark:text-slate-200 hover:border-[#0F7A6E] font-semibold cursor-pointer"
                            >
                              Registry
                            </button>
                          )}
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F7A6E] hover:bg-[#0C655B] text-white font-semibold transition-colors"
                          >
                            <span>{link.isDirectOfficial ? 'Official Site' : 'Verify Page'}</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEntries.map((entry) => {
            const link = buildOfficialProgramLookupUrl(entry);
            return (
              <article
                key={entry.id}
                className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 flex flex-col justify-between gap-4 hover:border-[#26B7A5]/60 transition-colors"
              >
                <div className="space-y-3">
                  {/* Top row: Enlarged Country Flag + Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E3EAF1] dark:border-[#1E334D]">
                    {renderProminentCountry(entry)}
                    {renderStatusLabel(entry)}
                  </div>

                  {/* Title & Unboxed Target Metadata */}
                  <div>
                    <h3 className="bio-card-title text-[#071D38] dark:text-white leading-snug">
                      {entry.program}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
                      <span className="font-semibold text-[#13243B] dark:text-slate-200">
                        {entry.degreeLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 bio-mono text-[#0F7A6E] dark:text-[#66DCCB] font-semibold">
                        <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="tabular-nums">{entry.deadlineDisplay}</span>
                      </span>
                    </div>
                  </div>

                  {/* Verbatim Details & Deadline */}
                  <p className="bio-card-desc text-[#47586E] dark:text-slate-300 leading-relaxed">
                    {entry.detailsAndDeadline}
                  </p>

                  {/* Caution if applicable */}
                  {entry.eligibilityCaution && (
                    <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200">
                      <AlertTriangle
                        className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{entry.eligibilityCaution}</span>
                    </div>
                  )}
                </div>

                {/* Action Footer */}
                <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D] flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {entry.registrySearchQuery && (
                      <button
                        type="button"
                        onClick={() => onSearchVerifiedRegistry(entry.registrySearchQuery!)}
                        className="min-h-[44px] md:min-h-[36px] px-3 py-1.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#0F7A6E] text-[#071D38] dark:text-slate-200 text-sm md:text-xs font-semibold transition-colors cursor-pointer"
                      >
                        View in Verified Registry
                      </button>
                    )}
                  </div>

                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] md:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-sm md:text-xs font-semibold transition-colors"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Dedicated M.Tech & Ph.D. Students Section (Combined PDF pp. 12–13) */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0369A1] dark:text-[#7DD3FC]">
              <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Guidance for M.Tech &amp; Ph.D. Students</span>
            </div>
            <h3 className="bio-h3 text-[#071D38] dark:text-white">
              Industry Internships, Lab Exchanges &amp; Research Visits
            </h3>
            <p className="text-[15px] md:text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
              {INTERNSHIPS_2027_SNAPSHOT_META.mtechPhdItemNote}
            </p>
            <p className="text-[15px] md:text-sm text-[#13243B] dark:text-slate-200 font-medium leading-relaxed">
              {INTERNSHIPS_2027_SNAPSHOT_META.mtechPhdRoutesNote}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0">
            <Button
              variant="primary"
              size="sm"
              onClick={onOpenPlannerTab}
              trailingIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              11 Industry &amp; Institute Routes
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/career-directory/employers')}
              leadingIcon={<Building2 className="w-3.5 h-3.5" />}
            >
              300+ Biotech Employers
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/international-directory')}
            >
              15-Country &amp; Postdoc Guide
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
