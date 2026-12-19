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
  Info,
  LayoutGrid,
  MapPin,
  RotateCcw,
  Table as TableIcon,
} from 'lucide-react';
import {
  COMBINED_WORKSHOPS_PDF_2027_URL,
  WORKSHOPS_2027_SNAPSHOT_ENTRIES,
  WORKSHOPS_2027_SNAPSHOT_META,
  buildOfficialCommunityWatchUrl,
  buildOfficialWorkshopLookupUrl,
  extractSnapshotWorkshopCountries,
  filterSnapshotWorkshops,
  getSnapshotWorkshopCounts,
  type SnapshotWorkshopCostFilter,
  type SnapshotWorkshopEntry,
  type SnapshotWorkshopRegistrationState,
} from '../../data/workshops2027Snapshot';
import { Button, EmptyState, SearchField } from '../ui';

interface Workshops2027SnapshotSectionProps {
  onOpenProvidersTab: () => void;
  onSearchVerifiedRegistry: (query: string) => void;
}

export const Workshops2027SnapshotSection: React.FC<Workshops2027SnapshotSectionProps> = ({
  onOpenProvidersTab,
  onSearchVerifiedRegistry,
}) => {
  const [registrationFilter, setRegistrationFilter] = useState<'all' | SnapshotWorkshopRegistrationState>('all');
  const [countryFilter, setCountryFilter] = useState<string>('all');
  const [costFilter, setCostFilter] = useState<SnapshotWorkshopCostFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const counts = useMemo(
    () => getSnapshotWorkshopCounts(WORKSHOPS_2027_SNAPSHOT_ENTRIES),
    []
  );

  const countryOptions = useMemo(
    () => extractSnapshotWorkshopCountries(WORKSHOPS_2027_SNAPSHOT_ENTRIES),
    []
  );

  const filteredEntries = useMemo(
    () =>
      filterSnapshotWorkshops(WORKSHOPS_2027_SNAPSHOT_ENTRIES, {
        registrationState: registrationFilter,
        country: countryFilter,
        cost: costFilter,
        query: searchQuery,
      }),
    [registrationFilter, countryFilter, costFilter, searchQuery]
  );

  const hasActiveFilters =
    registrationFilter !== 'all' ||
    countryFilter !== 'all' ||
    costFilter !== 'all' ||
    Boolean(searchQuery.trim());

  const resetFilters = () => {
    setRegistrationFilter('all');
    setCountryFilter('all');
    setCostFilter('all');
    setSearchQuery('');
  };

  const renderStatusLabel = (entry: SnapshotWorkshopEntry) => {
    if (entry.registrationState === 'open-now') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm md:text-xs font-bold text-[#0F766E] dark:text-[#5EEAD4]">
          <CheckCircle2 className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
          <span>{entry.registrationLabel}</span>
        </span>
      );
    }
    if (entry.registrationState === 'opening-soon') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm md:text-xs font-bold text-[#0369A1] dark:text-[#7DD3FC]">
          <Calendar className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
          <span>{entry.registrationLabel}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-sm md:text-xs font-bold text-[#B45309] dark:text-[#FCD34D]">
        <Clock className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
        <span>{entry.registrationLabel}</span>
      </span>
    );
  };

  const renderProminentCountry = (entry: SnapshotWorkshopEntry) => (
    <div className="inline-flex items-center gap-2.5">
      {entry.isGlobal ? (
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
    <section
      className="space-y-6"
      aria-label="Biotechnology and Life Sciences Workshops 2027 Directory"
    >
      {/* Snapshot Header Card */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F7A6E] dark:text-[#66DCCB]">
              Compiled <span className="tabular-nums">{WORKSHOPS_2027_SNAPSHOT_META.compiledDate}</span> ·{' '}
              {WORKSHOPS_2027_SNAPSHOT_META.targetAudience}
            </p>
            <h2 className="bio-h2 text-[#071D38] dark:text-white">
              {WORKSHOPS_2027_SNAPSHOT_META.title}
            </h2>
            <p className="text-[15px] md:text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
              Curated 2027 biotechnology conferences, hands-on training programmes, symposia, and global conventions mapped with registration windows, eligibility advisories, and official verification links.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={COMBINED_WORKSHOPS_PDF_2027_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] md:min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#071D38] hover:bg-[#0D2E57] text-white text-[15px] md:text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Source PDF (p. 14)</span>
            </a>
            <Button
              variant="secondary"
              size="sm"
              onClick={onOpenProvidersTab}
              trailingIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              18 Indian Institutes &amp; Skills
            </Button>
          </div>
        </div>

        {/* KPI Overview Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
          <div className="p-4 rounded-xl bg-[#F0FAF8] dark:bg-teal-950/30 border border-[#BDE7DF] dark:border-teal-800/70">
            <div className="text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
              Open or Opening Soon
            </div>
            <div className="text-2xl font-extrabold text-[#071D38] dark:text-white bio-mono tabular-nums mt-1">
              {counts.total}
            </div>
            <div className="text-xs text-[#47586E] dark:text-slate-300 mt-0.5">
              2027 programmes &amp; conventions
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#EDF6FF] dark:bg-[#0F233D] border border-[#CFE5FC] dark:border-[#1D3E66]">
            <div className="text-xs font-semibold text-[#0369A1] dark:text-[#7DD3FC]">
              Registration Open Now
            </div>
            <div className="text-2xl font-extrabold text-[#071D38] dark:text-white bio-mono tabular-nums mt-1">
              {counts.openNow}
            </div>
            <div className="text-xs text-[#47586E] dark:text-slate-300 mt-0.5">
              EFB Krakow &amp; IIT Madras
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FFFBEB] dark:bg-amber-950/25 border border-[#FDE68A] dark:border-amber-800/60">
            <div className="text-xs font-semibold text-[#B45309] dark:text-[#FCD34D]">
              Opening Early 2027
            </div>
            <div className="text-2xl font-extrabold text-[#071D38] dark:text-white bio-mono tabular-nums mt-1">
              {counts.openingSoon}
            </div>
            <div className="text-xs text-[#47586E] dark:text-slate-300 mt-0.5">
              Jan–Feb 2027 calls + open calls
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D]">
            <div className="text-xs font-semibold text-[#5A6B82] dark:text-slate-400">
              Destinations Covered
            </div>
            <div className="text-2xl font-extrabold text-[#071D38] dark:text-white bio-mono tabular-nums mt-1">
              {counts.distinctDestinations}
            </div>
            <div className="text-xs text-[#47586E] dark:text-slate-300 mt-0.5">
              India, Poland, UK, USA &amp; Global
            </div>
          </div>
        </div>

        {/* Distinction Advisory */}
        <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] flex items-start gap-3">
          <Info className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm md:text-xs text-[#47586E] dark:text-slate-300 leading-relaxed">
            <strong className="text-[#071D38] dark:text-white">Reference Snapshot Notice:</strong>{' '}
            These entries reflect BIO-INEXA research compiled on 17 December 2026 rather than live organizer ticketing feeds.{' '}
            {WORKSHOPS_2027_SNAPSHOT_META.officialConfirmReminder}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <SearchField
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search 2027 workshops (e.g. Krakow, IIT Madras, ICTS, Norwich, Philadelphia, EMBL)..."
            ariaLabel="Search 2027 workshops snapshot"
            className="flex-1"
          />

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <select
              aria-label="Filter 2027 workshops by country"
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
              aria-label="Filter 2027 workshops by fee"
              value={costFilter}
              onChange={(e) => setCostFilter(e.target.value as SnapshotWorkshopCostFilter)}
              className="min-h-[44px] md:min-h-[40px] w-full sm:w-auto px-3 py-2 text-base md:text-xs font-semibold bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-100 border border-[#CBD8E4] dark:border-[#2B4566] rounded-xl focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
            >
              <option value="all">All Fees / Passes</option>
              <option value="free">Free ({counts.freeCount})</option>
              <option value="paid">Paid Pass Listed ($600)</option>
              <option value="unspecified">Confirm Fee on Official Site</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Registration State Buttons */}
          <div
            role="group"
            aria-label="Filter 2027 workshops by registration timing"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                ['all', `All Events (${counts.total})`],
                ['open-now', `Open Now (${counts.openNow})`],
                ['opening-soon', `Opening Early 2027 (${counts.openingSoon})`],
                ['check-or-open-call', `Check / Open Call (${counts.checkOrOpenCall})`],
              ] as const
            ).map(([val, label]) => {
              const active = registrationFilter === val;
              return (
                <button
                  key={val}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRegistrationFilter(val)}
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

          {/* Count + View Toggle + Reset */}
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
              aria-label="Choose workshop snapshot layout view"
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
          title="No 2027 workshops or events match these filters"
          description="Try clearing your search keyword, selecting another country, or viewing all registration windows."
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
                  <th className="py-3 px-4 font-semibold">Dates &amp; Status</th>
                  <th className="py-3 px-4 font-semibold">Details and Deadline</th>
                  <th className="py-3 px-4 font-semibold text-right">Official Page</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAF1] dark:divide-[#1E334D]">
                {filteredEntries.map((entry) => {
                  const lookup = buildOfficialWorkshopLookupUrl(entry);
                  return (
                    <tr key={entry.id} className="hover:bg-[#F7FAFD]/60 dark:hover:bg-[#12243B]/40">
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-[#071D38] dark:text-white">{entry.program}</div>
                        <div className="text-xs text-[#5A6B82] dark:text-slate-400 mt-0.5">
                          {entry.focusDomain}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        {renderProminentCountry(entry)}
                      </td>
                      <td className="py-3.5 px-4 align-top space-y-1">
                        <div className="bio-mono font-bold text-[#071D38] dark:text-white tabular-nums">
                          {entry.eventDates}
                        </div>
                        <div>{renderStatusLabel(entry)}</div>
                      </td>
                      <td className="py-3.5 px-4 text-[#47586E] dark:text-slate-300 align-top max-w-md leading-relaxed">
                        {entry.detailsAndDeadline}
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          {entry.verifiedInstituteUrl && (
                            <a
                              href={entry.verifiedInstituteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 rounded-lg border border-[#CBD8E4] dark:border-[#2B4566] text-[#071D38] dark:text-slate-200 hover:border-[#0F7A6E] font-semibold inline-flex items-center gap-1"
                            >
                              <span>{entry.verifiedInstituteLabel || 'Institute'}</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
                          <a
                            href={lookup.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F7A6E] hover:bg-[#0C655B] text-white font-semibold transition-colors"
                          >
                            <span>{lookup.label}</span>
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
            const lookup = buildOfficialWorkshopLookupUrl(entry);
            return (
              <article
                key={entry.id}
                className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 flex flex-col justify-between gap-4 hover:border-[#26B7A5]/60 transition-colors"
              >
                <div className="space-y-3">
                  {/* Top row: Enlarged Country Flag + Non-Hue-Only Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E3EAF1] dark:border-[#1E334D]">
                    {renderProminentCountry(entry)}
                    {renderStatusLabel(entry)}
                  </div>

                  {/* Title & Clean Unboxed Metadata */}
                  <div>
                    <h3 className="bio-card-title text-[#071D38] dark:text-white leading-snug">
                      {entry.program}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
                      <span className="font-semibold text-[#13243B] dark:text-slate-200">
                        {entry.focusDomain}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 bio-mono text-[#0F7A6E] dark:text-[#66DCCB] font-semibold tabular-nums">
                        <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{entry.eventDates}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" aria-hidden="true" />
                        <span>{entry.locationNote}</span>
                      </span>
                    </div>
                  </div>

                  {/* Verbatim PDF Details & Audience/Cost Line */}
                  <p className="bio-card-desc text-[#47586E] dark:text-slate-300 leading-relaxed">
                    {entry.detailsAndDeadline}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
                    <span>
                      Audience: <strong className="text-[#13243B] dark:text-slate-200">{entry.audienceLabel}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="bio-mono tabular-nums font-semibold text-[#071D38] dark:text-slate-200">
                      {entry.costLabel}
                    </span>
                  </div>

                  {entry.cautionNote && (
                    <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200">
                      <AlertTriangle
                        className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{entry.cautionNote}</span>
                    </div>
                  )}
                </div>

                {/* Action Footer */}
                <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D] flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {entry.verifiedInstituteUrl && (
                      <a
                        href={entry.verifiedInstituteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] md:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#0F7A6E] text-[#071D38] dark:text-slate-200 text-sm md:text-xs font-semibold transition-colors"
                      >
                        <span>{entry.verifiedInstituteLabel || 'Institute Portal'}</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <a
                    href={lookup.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] md:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-sm md:text-xs font-semibold transition-colors"
                  >
                    <span>{lookup.label}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Dedicated "For Indian students" Section (Combined PDF p. 14) */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex items-center gap-2.5">
              <span
                role="img"
                aria-label="India flag"
                className="text-[1.6rem] leading-none select-none shrink-0"
              >
                🇮🇳
              </span>
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F7A6E] dark:text-[#66DCCB]">
                {WORKSHOPS_2027_SNAPSHOT_META.indianStudentsTitle}
              </span>
            </div>

            <h3 className="bio-h3 text-[#071D38] dark:text-white">
              Monitoring Unannounced 2027 Indian Hands-on Workshops &amp; Hybrid Calls
            </h3>

            <p className="text-[15px] md:text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
              {WORKSHOPS_2027_SNAPSHOT_META.indianStudentsNoDatesNote}
            </p>

            <p className="text-[15px] md:text-sm text-[#13243B] dark:text-slate-200 font-medium leading-relaxed">
              {WORKSHOPS_2027_SNAPSHOT_META.indianStudentsPortalsNote}
            </p>

            <p className="text-xs text-[#5A6B82] dark:text-slate-400">
              {WORKSHOPS_2027_SNAPSHOT_META.officialConfirmReminder}
            </p>
          </div>

          <div className="flex flex-col gap-2 shrink-0 w-full lg:w-auto">
            <a
              href={buildOfficialCommunityWatchUrl('IndiaBioscience events')}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] md:min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#071D38] hover:bg-[#0D2E57] text-white text-sm md:text-xs font-semibold transition-colors"
            >
              <span>IndiaBioscience Events</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={buildOfficialCommunityWatchUrl('BioClues workshops')}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] md:min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#0F7A6E] text-[#071D38] dark:text-white text-sm md:text-xs font-semibold transition-colors"
            >
              <span>BioClues Announcements</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={WORKSHOPS_2027_SNAPSHOT_META.iiserPuneOfficialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] md:min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#0F7A6E] text-[#071D38] dark:text-white text-sm md:text-xs font-semibold transition-colors"
            >
              <span>IISER Pune Official Portal</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onSearchVerifiedRegistry('IISER')}
              leadingIcon={<Building2 className="w-3.5 h-3.5" />}
            >
              Search Saved Registry
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
