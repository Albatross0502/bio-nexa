import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  Info,
  Microscope,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  ACADEMIC_PHD_CAREER_STAGES,
  BIOTECH_JOB_FAMILIES_GUIDE,
  JOB_DIRECTORY_SOURCE_META,
  QUALIFICATION_CAREER_MAP,
  SPECIALIST_RESEARCH_JOB_BOARDS,
  filterJobFamiliesGuide,
  filterQualificationTracks,
  type QualificationTrackFilter,
  type QualificationTrackId,
} from '../../data/biotechJobDirectoryPdf';
import type { GoogleJobsDiscipline } from '../../services/jobs/googleJobsSearch';
import { useApp } from '../../context/AppContext';
import { SearchField } from '../ui';

interface JobFamilyDirectorySectionProps {
  verifiedListingCount: number;
  onSearchVerified: (query: string) => void;
  onSearchLivePortal: (query: string, discipline?: GoogleJobsDiscipline) => void;
  onViewVerifiedBoard: () => void;
}

const QUALIFICATION_FILTER_TABS: ReadonlyArray<{
  id: QualificationTrackFilter;
  label: string;
}> = [
  { id: 'all', label: 'All Qualifications (4)' },
  { id: 'btech-bsc', label: 'B.Tech / B.Sc.' },
  { id: 'msc-mtech', label: 'M.Sc. / M.Tech' },
  { id: 'phd', label: 'Ph.D.' },
  { id: 'postdoc', label: 'Postdoctoral' },
];

const TRACK_LABELS: Record<QualificationTrackId, string> = {
  'btech-bsc': 'B.Tech / B.Sc.',
  'msc-mtech': 'M.Sc. / M.Tech',
  phd: 'Ph.D.',
  postdoc: 'Postdoc',
};

export const JobFamilyDirectorySection: React.FC<JobFamilyDirectorySectionProps> = ({
  verifiedListingCount,
  onSearchVerified,
  onSearchLivePortal,
  onViewVerifiedBoard,
}) => {
  const { navigate } = useApp();
  const [selectedTrack, setSelectedTrack] = useState<QualificationTrackFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTracks = useMemo(
    () => filterQualificationTracks(QUALIFICATION_CAREER_MAP, selectedTrack),
    [selectedTrack]
  );

  const filteredFamilies = useMemo(
    () =>
      filterJobFamiliesGuide(BIOTECH_JOB_FAMILIES_GUIDE, {
        query: searchTerm,
        qualificationTrack: selectedTrack,
      }),
    [searchTerm, selectedTrack]
  );

  const hasFilters = selectedTrack !== 'all' || Boolean(searchTerm.trim());

  const handleResetFilters = () => {
    setSelectedTrack('all');
    setSearchTerm('');
  };

  return (
    <div className="space-y-8" data-testid="job-family-directory">
      {/* Explicit Career-Planning vs Live-Vacancy Distinction Banner */}
      <section
        aria-label="Directory scope and verification notice"
        className="p-5 sm:p-6 rounded-2xl bg-[#F0F6FA] dark:bg-[#0D1B2E] border border-[#CFE5FC] dark:border-[#1D3E66] space-y-3"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-bold uppercase tracking-[0.06em] text-[#0F7A6E] dark:text-[#66DCCB] flex items-center gap-1.5">
              <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Career Planning Guide · Not a Live Vacancy List</span>
            </div>
            <h2 className="bio-h3 text-[#071D38] dark:text-white">
              Degree-Wise Biotechnology Career Directory &amp; 11 Job Families
            </h2>
            <p className="bio-body-sm text-[#47586E] dark:text-slate-300">
              Prepared {JOB_DIRECTORY_SOURCE_META.preparedDate} from the BIO-INEXA Biotechnology Jobs Directory. Use this guide to identify target job titles, technical preparation, and qualification pathways — then search open vacancies in{' '}
              <button
                type="button"
                onClick={onViewVerifiedBoard}
                className="font-semibold text-[#071D38] dark:text-sky-300 underline underline-offset-4 hover:text-[#0F7A6E] cursor-pointer"
              >
                BIO-INEXA Verified Listings ({verifiedListingCount})
              </button>{' '}
              or the{' '}
              <button
                type="button"
                onClick={() => onSearchLivePortal('', 'Biotechnology')}
                className="font-semibold text-[#071D38] dark:text-sky-300 underline underline-offset-4 hover:text-[#0F7A6E] cursor-pointer"
              >
                Live Job Portal
              </button>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={JOB_DIRECTORY_SOURCE_META.pdfAssetPath}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] md:min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#12243B] text-[#071D38] dark:text-slate-100 text-sm md:text-xs font-semibold hover:border-[#0F7A6E] transition-colors whitespace-nowrap"
            >
              <FileText className="w-4 h-4 md:w-3.5 md:h-3.5 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
              <span>Source PDF (15 Pages)</span>
              <ExternalLink className="w-3.5 h-3.5 md:w-3 md:h-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => navigate('/career-directory/roles')}
              className="min-h-[44px] md:min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#071D38] hover:bg-[#0D2D52] text-white text-sm md:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Explore India Roles Index</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="text-xs text-[#5A6B82] dark:text-slate-400 pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D] leading-relaxed">
          <strong className="text-[#13243B] dark:text-slate-200">Note on eligibility:</strong>{' '}
          {JOB_DIRECTORY_SOURCE_META.importantNote}
        </p>
      </section>

      {/* Filter Toolbar: Qualification Selector + Keyword Filter */}
      <section
        aria-label="Filter career tracks and job families"
        className="bg-white dark:bg-[#0D1B2E] p-4 sm:p-5 rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] space-y-4"
      >
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <SearchField
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Filter job families by title, skill, or instrument (e.g. HPLC, qPCR, NGS, Regulatory)..."
            ariaLabel="Filter biotechnology job families"
            className="flex-1"
          />
          {hasFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="min-h-[44px] md:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#F0F6FA] dark:bg-[#12243B] hover:bg-[#E3EAF1] dark:hover:bg-[#1A3150] text-[#071D38] dark:text-slate-100 text-sm md:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#5A6B82] dark:text-slate-400">
            Filter by qualification level:
          </div>
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter by degree qualification"
          >
            {QUALIFICATION_FILTER_TABS.map((tab) => {
              const active = selectedTrack === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedTrack(tab.id)}
                  className={`min-h-[42px] md:min-h-[34px] px-3.5 py-1.5 rounded-lg border text-sm md:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#071D38] dark:bg-[#0F7A6E] text-white border-[#071D38] dark:border-[#0F7A6E]'
                      : 'bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-300 border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#0F7A6E]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 1: Qualification-to-Career Map Table + India Application Strategy & Search Phrases */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="bio-eyebrow text-xs uppercase tracking-[0.06em] text-[#0F7A6E] dark:text-[#66DCCB] flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Section 2 &amp; 8 of PDF Directory</span>
            </p>
            <h3 className="bio-h2 text-[#071D38] dark:text-white mt-0.5">
              Qualification-to-Career Map &amp; Target Search Phrases
            </h3>
          </div>
          <span className="text-xs text-[#5A6B82] dark:text-slate-400 tabular-nums">
            Showing {filteredTracks.length} of {QUALIFICATION_CAREER_MAP.length} degree pathways
          </span>
        </div>

        <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] overflow-hidden">
          <div className="bio-table-wrap">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#071D38] text-white text-xs uppercase tracking-wider">
                  <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
                    Qualification
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Common Entry Roles
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Typical Progression
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAF1] dark:divide-[#1E334D] text-sm text-[#13243B] dark:text-slate-200">
                {filteredTracks.map((track) => (
                  <tr
                    key={track.id}
                    className="hover:bg-[#F7FAFD] dark:hover:bg-[#12243B]/60 transition-colors align-top"
                  >
                    <td className="px-4 py-3.5 font-bold text-[#071D38] dark:text-white whitespace-nowrap">
                      {track.qualification}
                    </td>
                    <td className="px-4 py-3.5 text-[#47586E] dark:text-slate-300 leading-relaxed">
                      {track.commonEntryRoles.join('; ')}
                    </td>
                    <td className="px-4 py-3.5 text-[#47586E] dark:text-slate-300 leading-relaxed">
                      {track.typicalProgression.join('; ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Application Strategy & Interactive Search Phrases per Qualification */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTracks.map((track) => (
            <article
              key={`strategy-${track.id}`}
              className="p-5 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                  Application strategy · {track.shortLabel}
                </div>
                <h4 className="bio-card-title text-[#071D38] dark:text-white">
                  {track.qualification}
                </h4>
                <p className="bio-card-desc text-[#47586E] dark:text-slate-300">
                  {track.applicationStrategyIndia}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D] space-y-2">
                <div className="text-xs font-semibold text-[#5A6B82] dark:text-slate-400">
                  Click any search phrase to launch in Live Job Portal:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {track.searchPhrases.map((phrase) => (
                    <button
                      key={phrase}
                      type="button"
                      onClick={() => onSearchLivePortal(phrase, 'Biotechnology')}
                      className="min-h-[36px] md:min-h-0 px-2.5 py-1 rounded-lg border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] hover:border-[#0F7A6E] text-[#071D38] dark:text-slate-200 hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Search className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{phrase}</span>
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 2: 11 Major Job Families & What They Do */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="bio-eyebrow text-xs uppercase tracking-[0.06em] text-[#0F7A6E] dark:text-[#66DCCB] flex items-center gap-1.5">
              <Microscope className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Section 3 of PDF Directory</span>
            </p>
            <h3 className="bio-h2 text-[#071D38] dark:text-white mt-0.5">
              Major Biotechnology Job Families &amp; What They Do
            </h3>
          </div>
          <span className="text-xs text-[#5A6B82] dark:text-slate-400 tabular-nums">
            Showing <strong className="text-[#071D38] dark:text-white">{filteredFamilies.length}</strong> of{' '}
            <strong className="text-[#071D38] dark:text-white">{BIOTECH_JOB_FAMILIES_GUIDE.length}</strong> job families
          </span>
        </div>

        {filteredFamilies.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] text-center space-y-3">
            <p className="text-sm text-[#47586E] dark:text-slate-300">
              No job families match your current keyword or degree filter.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#071D38] text-white text-xs font-semibold cursor-pointer"
            >
              Show all 11 job families
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFamilies.map((item, idx) => (
              <article
                key={item.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="text-xs font-medium text-[#5A6B82] dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="bio-mono font-semibold text-[#0F7A6E] dark:text-[#66DCCB] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.eligibleTracks.map((t) => TRACK_LABELS[t]).join(' / ')}
                    </span>
                  </div>

                  <h4 className="bio-card-title text-[#071D38] dark:text-white">
                    {item.family}
                  </h4>

                  <p className="text-xs font-semibold text-[#12385A] dark:text-sky-300">
                    Sample titles: {item.sampleTitles.join(' · ')}
                  </p>

                  <div className="space-y-1.5 text-sm md:text-[13px] text-[#47586E] dark:text-slate-300 leading-relaxed">
                    <p>
                      <strong className="text-[#13243B] dark:text-slate-100 font-semibold">Typical work:</strong>{' '}
                      {item.typicalWork}
                    </p>
                    <p>
                      <strong className="text-[#13243B] dark:text-slate-100 font-semibold">Common preparation:</strong>{' '}
                      {item.commonPreparation}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSearchVerified(item.sampleTitles[0] || item.family)}
                    className="min-h-[42px] md:min-h-[34px] px-3.5 py-1.5 rounded-lg border border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#0F7A6E] text-[#071D38] dark:text-slate-200 text-sm md:text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Search Verified</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSearchLivePortal(item.primarySearchQuery, item.disciplineHint)}
                    className="min-h-[42px] md:min-h-[34px] px-3.5 py-1.5 rounded-lg bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-sm md:text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Live Portal Search</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Ph.D., Postdoctoral & Academic Research Track + Specialist Boards */}
      <section className="space-y-4">
        <div>
          <p className="bio-eyebrow text-xs uppercase tracking-[0.06em] text-[#0F7A6E] dark:text-[#66DCCB] flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Section 6 of PDF Directory</span>
          </p>
          <h3 className="bio-h2 text-[#071D38] dark:text-white mt-0.5">
            Ph.D., Postdoctoral &amp; Academic Research Careers
          </h3>
          <p className="bio-body-sm text-[#47586E] dark:text-slate-300 mt-1 max-w-3xl">
            A Ph.D. is commonly required for independent academic research, principal-investigator-track roles, and advanced discovery-science positions. In industry, some scientist roles accept an M.Sc. plus substantial relevant experience.
          </p>
        </div>

        <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] overflow-hidden">
          <div className="bio-table-wrap">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#071D38] text-white text-xs uppercase tracking-wider">
                  <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
                    Career Stage
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Common Titles
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Where to Look
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAF1] dark:divide-[#1E334D] text-sm text-[#13243B] dark:text-slate-200">
                {ACADEMIC_PHD_CAREER_STAGES.map((stage) => (
                  <tr
                    key={stage.id}
                    className="hover:bg-[#F7FAFD] dark:hover:bg-[#12243B]/60 transition-colors align-top"
                  >
                    <td className="px-4 py-3.5 font-bold text-[#071D38] dark:text-white whitespace-nowrap">
                      {stage.careerStage}
                    </td>
                    <td className="px-4 py-3.5 text-[#47586E] dark:text-slate-300 leading-relaxed">
                      {stage.commonTitles}
                    </td>
                    <td className="px-4 py-3.5 text-[#47586E] dark:text-slate-300 leading-relaxed">
                      {stage.whereToLook}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Useful Specialist Job Boards */}
        <div className="space-y-3 pt-2">
          <h4 className="bio-h4 text-[#071D38] dark:text-white">
            Specialist Research &amp; Academic Job Boards
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SPECIALIST_RESEARCH_JOB_BOARDS.map((board) => (
              <a
                key={board.id}
                href={board.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#0F7A6E] transition-colors flex flex-col justify-between gap-2 group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#071D38] dark:text-white group-hover:text-[#0F7A6E] dark:group-hover:text-[#66DCCB] transition-colors">
                      {board.name}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#5A6B82] group-hover:text-[#0F7A6E] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="text-xs text-[#47586E] dark:text-slate-300 mt-1">
                    {board.bestUse}
                  </p>
                </div>
                <span className="text-xs font-mono text-[#0F7A6E] dark:text-[#66DCCB] truncate">
                  {board.displayUrl}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
