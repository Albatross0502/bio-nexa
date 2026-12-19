import React, { useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  CheckCircle2,
  Clock,
  Building2,
  AlertCircle,
  ChevronRight,
  Archive,
} from 'lucide-react';
import { CSV_IMPORTED_JOBS_2026 } from '../../data/csvImportedJobs2026';
import { CSV_IMPORT_REFERENCE_DATE, isSafeHttpUrl } from '../../services/jobs/csvJobImport';
import { CountryFlagBadge } from '../ui';
import { useApp } from '../../context/AppContext';

type ImportedFilterTab = 'open' | 'all' | 'archived';

const INITIAL_VISIBLE = 12;

export const ImportedLiveVacanciesSection: React.FC = () => {
  const { navigate, recordExternalApplicationRedirect } = useApp();
  const [statusTab, setStatusTab] = useState<ImportedFilterTab>('open');
  const [employerFilter, setEmployerFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE);

  const counts = useMemo(() => {
    const open = CSV_IMPORTED_JOBS_2026.filter((j) => !j.isExpired && j.isActive !== false).length;
    const archived = CSV_IMPORTED_JOBS_2026.length - open;
    return { open, archived, total: CSV_IMPORTED_JOBS_2026.length };
  }, []);

  const employers = useMemo(
    () => Array.from(new Set(CSV_IMPORTED_JOBS_2026.map((j) => j.company))).sort(),
    []
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CSV_IMPORTED_JOBS_2026.filter((job) => {
      const isOpen = !job.isExpired && job.isActive !== false;
      if (statusTab === 'open' && !isOpen) return false;
      if (statusTab === 'archived' && isOpen) return false;
      if (employerFilter !== 'all' && job.company !== employerFilter) return false;
      if (q) {
        const hay = [
          job.title,
          job.company,
          job.location,
          job.qualification,
          job.sector,
          ...(job.skills || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      const aOpen = !a.isExpired && a.isActive !== false ? 0 : 1;
      const bOpen = !b.isExpired && b.isActive !== false ? 0 : 1;
      if (aOpen !== bOpen) return aOpen - bOpen;
      return (b.deadline || '').localeCompare(a.deadline || '');
    });
  }, [statusTab, employerFilter, searchQuery]);

  const displayed = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  return (
    <section
      aria-labelledby="imported-vacancies-heading"
      className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800 bg-[#F7FAFD] dark:bg-[#0B192C] space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Imported Official Recruitment Notices · Reference {CSV_IMPORT_REFERENCE_DATE}</span>
          </div>
          <h3
            id="imported-vacancies-heading"
            className="text-lg sm:text-xl font-bold text-[#071D38] dark:text-white tracking-tight"
          >
            BRIC-RGCB, BRIC-ILS &amp; JNU Biotechnology Notices ({counts.total})
          </h3>
          <p className="text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
            <strong>{counts.open} currently open</strong> by listed deadline with direct official application links, plus{' '}
            <strong>{counts.archived} closed / archive records</strong> linked to their official advertisement archives. Always verify current status on the employer portal before applying.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/jobs')}
          className="min-h-[42px] px-4 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#12243B] text-sm md:text-xs font-semibold text-[#071D38] dark:text-white hover:border-[#0F7A6E] transition-colors inline-flex items-center justify-center gap-1.5 self-start lg:self-auto shrink-0 cursor-pointer"
        >
          <span>Open Full Managed Job Board</span>
          <ChevronRight className="w-4 h-4 md:w-3.5 md:h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div
          role="tablist"
          aria-label="Filter imported official vacancies by deadline status"
          className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] self-start"
        >
          {(
            [
              ['open', `Open Now (${counts.open})`],
              ['all', `All 50 (${counts.total})`],
              ['archived', `Closed Archive (${counts.archived})`],
            ] as const
          ).map(([value, label]) => {
            const active = statusTab === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatusTab(value);
                  setVisibleCount(INITIAL_VISIBLE);
                }}
                className={`min-h-[40px] md:min-h-[34px] px-3.5 py-1.5 rounded-lg text-sm md:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? value === 'open'
                      ? 'bg-[#0F7A6E] text-white'
                      : 'bg-[#071D38] text-white'
                    : 'text-[#47586E] dark:text-slate-300 hover:bg-[#F0F6FA] dark:hover:bg-[#12243B]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 flex-1 md:max-w-xl">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(INITIAL_VISIBLE);
              }}
              placeholder="Search title, skill, or city..."
              aria-label="Search imported official biotechnology notices"
              className="w-full min-h-[42px] md:min-h-[38px] pl-9 pr-3 py-2 text-base md:text-xs rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#0D1B2E] text-[#071D38] dark:text-white focus:outline-none focus:border-[#0F7A6E]"
            />
          </div>
          <select
            value={employerFilter}
            onChange={(e) => {
              setEmployerFilter(e.target.value);
              setVisibleCount(INITIAL_VISIBLE);
            }}
            aria-label="Filter imported notices by institution"
            className="min-h-[42px] md:min-h-[38px] px-3 py-2 text-base md:text-xs rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#0D1B2E] text-[#071D38] dark:text-white focus:outline-none focus:border-[#0F7A6E] cursor-pointer"
          >
            <option value="all">All Institutions</option>
            {employers.map((emp) => (
              <option key={emp} value={emp}>
                {emp}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] text-center space-y-2">
          <p className="text-sm font-semibold text-[#071D38] dark:text-white">
            No imported notices match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setEmployerFilter('all');
              setStatusTab('all');
            }}
            className="text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline cursor-pointer"
          >
            Reset filters and view all {counts.total} notices
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayed.map((job) => {
              const isOpen = !job.isExpired && job.isActive !== false;
              const safeUrl = isSafeHttpUrl(job.applicationUrl) ? job.applicationUrl! : '';
              const hasRealSalary = Boolean(job.salary && !/not disclosed/i.test(job.salary));

              return (
                <article
                  key={job.id}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] flex flex-col justify-between gap-4 hover:border-[#26B7A5]/70 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#47586E] dark:text-slate-300 inline-flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#0F7A6E] shrink-0" aria-hidden="true" />
                        <span>{job.company}</span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold ${
                          isOpen
                            ? 'text-[#0F7A6E] dark:text-[#66DCCB]'
                            : 'text-[#BE123C] dark:text-rose-400'
                        }`}
                      >
                        {isOpen ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Archive className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>{isOpen ? 'Open · Recheck Portal' : 'Closed / Archive'}</span>
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-[#071D38] dark:text-white leading-snug">
                      {job.title}
                    </h4>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm md:text-xs text-[#5A6B82] dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <CountryFlagBadge location={job.location} />
                        <span>{job.location}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{job.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.experienceLevel}</span>
                    </div>

                    <p className="text-sm md:text-xs text-[#47586E] dark:text-slate-300 line-clamp-2">
                      <strong>Qualification:</strong> {job.qualification}
                    </p>

                    {hasRealSalary && (
                      <div className="text-sm md:text-xs bio-mono font-bold text-[#0F7A6E] dark:text-[#66DCCB]">
                        {job.salary}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          Deadline:{' '}
                          <strong className={isOpen ? 'text-[#071D38] dark:text-white' : 'text-[#BE123C] dark:text-rose-400'}>
                            {job.deadline}
                          </strong>
                        </span>
                      </span>
                      <span>Posted: {job.postedDate}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                    <button
                      type="button"
                      onClick={() => navigate(`/jobs/${job.id}`)}
                      className="min-h-[42px] md:min-h-[34px] px-3.5 py-2 md:py-1.5 rounded-lg border border-[#CBD8E4] dark:border-[#2B4566] text-sm md:text-xs font-semibold text-[#071D38] dark:text-slate-100 hover:border-[#0F7A6E] transition-colors cursor-pointer"
                    >
                      Details
                    </button>

                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          recordExternalApplicationRedirect({
                            opportunityId: job.id,
                            opportunityType: 'job',
                            title: job.title,
                            organization: job.company,
                            externalUrl: safeUrl,
                          })
                        }
                        aria-label={`${isOpen ? 'Apply on official portal for' : 'View official archive notice for'} ${job.title}`}
                        className={`min-h-[42px] md:min-h-[34px] px-4 py-2 md:py-1.5 rounded-lg text-sm md:text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                          isOpen
                            ? 'bg-[#0F7A6E] hover:bg-[#0C655B] text-white'
                            : 'border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] hover:border-[#071D38] text-[#071D38] dark:text-slate-100'
                        }`}
                      >
                        <span>{isOpen ? 'Apply on Official Portal' : 'Official Notice Archive'}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Notice URL Unavailable</span>
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {filtered.length > visibleCount && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + INITIAL_VISIBLE)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#0D1B2E] text-sm md:text-xs font-semibold text-[#071D38] dark:text-white hover:border-[#0F7A6E] transition-colors cursor-pointer"
              >
                Show more ({filtered.length - visibleCount} remaining)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filtered.length)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#071D38] hover:bg-[#0D2E54] text-white text-sm md:text-xs font-semibold transition-colors cursor-pointer"
              >
                View all {filtered.length}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};
