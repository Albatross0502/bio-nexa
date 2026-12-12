import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Calendar,
  CheckCircle2,
  FileCheck,
  Globe,
  GraduationCap,
  AlertTriangle,
  BookOpen,
  ClipboardList,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  MASTERS_COURSES_ITEMS,
  SCHOLARSHIP_DISCLAIMER_TEXT,
  SCHOLARSHIP_FUNDING_TERMS_NOTE,
  UNAVAILABLE_INFO_TEXT,
} from '../../data/scholarshipDirectoryData';
import { getScholarshipBySlugOrId } from '../../services/scholarships/scholarshipDirectoryEngine';

interface ScholarshipDetailViewProps {
  slugOrId: string;
}

export const ScholarshipDetailView: React.FC<ScholarshipDetailViewProps> = ({ slugOrId }) => {
  const { navigate, isItemSaved, toggleSaveItem } = useApp();
  const scholarship = getScholarshipBySlugOrId(slugOrId);

  if (!scholarship) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0B2A5B] dark:text-white">
          Scholarship Record Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          We could not find a scholarship matching &ldquo;{slugOrId}&rdquo; in the BIO-INEXA Scholarship Directory.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => navigate('/scholarships')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B2A5B] hover:bg-blue-900 text-white text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Scholarship Directory</span>
          </button>
        </div>
      </div>
    );
  }

  const saved = isItemSaved(scholarship.id);
  const relatedCourses = MASTERS_COURSES_ITEMS.filter((c) =>
    scholarship.relatedCourseSlugs.includes(c.slug)
  );

  const statusColorClass =
    scholarship.applicationStatus === 'Open (Check Entry Rules)' ||
    scholarship.applicationStatus === 'Calls Appearing'
      ? 'text-emerald-700 dark:text-emerald-300'
      : scholarship.applicationStatus === 'Closed (Monitor Next Cycle)'
      ? 'text-rose-700 dark:text-rose-300'
      : 'text-amber-700 dark:text-amber-300';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-8">
      {/* Top Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/scholarships')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A5B] dark:text-sky-300 hover:text-[#14A3A0] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Scholarship Directory</span>
        </button>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={() => navigate('/scholarships/masters-courses')}
            className="font-semibold text-[#1F6FB2] dark:text-sky-400 hover:underline cursor-pointer"
          >
            Master&apos;s Courses Directory
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => navigate('/scholarships/guidance')}
            className="font-semibold text-[#14A3A0] hover:underline cursor-pointer"
          >
            Document Checklist &amp; 2028 Calendar
          </button>
        </div>
      </div>

      {/* Main Header Card */}
      <header className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-[#14A3A0]">{scholarship.category}</span>
              <span aria-hidden="true">·</span>
              <span>{scholarship.country}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#0B2A5B] dark:text-sky-300">
                {scholarship.fundingTier === 'fully_funded' ? 'Fully Funded' : 'Partially Funded'}
              </span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${statusColorClass}`}>
                {scholarship.applicationStatus}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2A5B] dark:text-white tracking-tight leading-snug">
              {scholarship.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#14A3A0]" aria-hidden="true" />
                <span>
                  Information checked:{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {scholarship.lastVerifiedDate}
                  </strong>
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>Cycles: {scholarship.applicationYears.join(', ')}</span>
              {scholarship.priorityTag && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Priority Route: {scholarship.priorityTag}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                toggleSaveItem(scholarship.id, scholarship.name, {
                  itemType: 'opportunity',
                  organization: scholarship.country,
                  url: `/scholarships/${scholarship.slug}`,
                })
              }
              aria-label={saved ? `Remove ${scholarship.name} from saved` : `Save ${scholarship.name}`}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer min-h-[42px] ${
                saved
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>

            {scholarship.officialWebsite ? (
              <a
                href={scholarship.officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B2A5B] hover:bg-blue-900 text-white text-xs sm:text-sm font-semibold transition-colors min-h-[42px]"
              >
                <span>Official Website</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300">
                <Info className="w-4 h-4 shrink-0 text-slate-400" />
                <span>{UNAVAILABLE_INFO_TEXT}</span>
              </span>
            )}
          </div>
        </div>

        {/* Key Snapshot Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-100 dark:border-slate-800">
          <div className="p-4 rounded-xl bg-[#F4F8FB] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Funding Coverage &amp; Amount
            </div>
            <div className="text-sm font-bold text-[#0B2A5B] dark:text-sky-200 leading-snug">
              {scholarship.fundingAmount}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {scholarship.fundingType}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F4F8FB] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Eligible Degree Levels
            </div>
            <div className="text-sm font-bold text-[#0B2A5B] dark:text-sky-200 leading-snug">
              {scholarship.eligibleDegreeLevels.join(' · ')}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Country / Scope: {scholarship.country}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F4F8FB] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Application Period &amp; Status
            </div>
            <div className={`text-sm font-bold leading-snug ${statusColorClass}`}>
              {scholarship.applicationStatus}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {scholarship.applicationPeriod}
            </div>
          </div>
        </div>
      </header>

      {/* Main 14-Section Structured Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Content (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Overview & 2. Country */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0B2A5B] dark:text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#14A3A0]" aria-hidden="true" />
              <span>1. Scholarship Overview &amp; Country</span>
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {scholarship.overview}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400 block">Country / Region</span>
                <strong className="text-slate-900 dark:text-slate-100 text-sm">
                  {scholarship.country} ({scholarship.region})
                </strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400 block">Scholarship Category</span>
                <strong className="text-slate-900 dark:text-slate-100 text-sm">
                  {scholarship.category}
                </strong>
              </div>
            </div>
          </section>

          {/* 3. Funding Details */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#0B2A5B] dark:text-white">
              2. Funding Details
            </h2>
            <div className="p-4 rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200/80 dark:border-teal-800/80 space-y-1.5">
              <div className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                {scholarship.fundingTier === 'fully_funded' ? 'Fully Funded Route' : 'Partially Funded Route'} · {scholarship.fundingType}
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {scholarship.fundingAmount}
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {scholarship.fundingDetails}
              </p>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {SCHOLARSHIP_FUNDING_TERMS_NOTE}
            </p>
          </section>

          {/* 4. Eligibility Requirements, 5. Eligible Courses, 6. Degree, 7. Academic, 8. English */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#0B2A5B] dark:text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#14A3A0]" aria-hidden="true" />
              <span>3. Eligibility, Courses &amp; Academic Requirements</span>
            </h2>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Eligibility Requirements
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {scholarship.eligibilityRequirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[#14A3A0] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-1">
                <h3 className="text-xs font-bold text-[#0B2A5B] dark:text-sky-300">
                  Eligible Courses
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {scholarship.eligibleCourses || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-1">
                <h3 className="text-xs font-bold text-[#0B2A5B] dark:text-sky-300">
                  Degree Requirements
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {scholarship.degreeRequirements || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-1">
                <h3 className="text-xs font-bold text-[#0B2A5B] dark:text-sky-300">
                  Academic Requirements
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {scholarship.academicRequirements || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-1">
                <h3 className="text-xs font-bold text-[#0B2A5B] dark:text-sky-300">
                  English-Language Requirements
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {scholarship.englishRequirements || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>
            </div>
          </section>

          {/* 9. Required Documents */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#0B2A5B] dark:text-white flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#14A3A0]" aria-hidden="true" />
                <span>4. Required Documents</span>
              </h2>
              <button
                type="button"
                onClick={() => navigate('/scholarships/guidance')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14A3A0] hover:underline cursor-pointer"
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Open Interactive Document Checklist</span>
              </button>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              {scholarship.requiredDocuments.map((doc, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 text-xs sm:text-sm"
                >
                  <FileCheck className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 10. Application Procedure, 11. Deadlines, 12. Renewal Conditions */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0B2A5B] dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#14A3A0]" aria-hidden="true" />
              <span>5. Application Procedure, Deadlines &amp; Renewal</span>
            </h2>

            <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
              <div>
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Application Procedure
                </h3>
                <p className="leading-relaxed">
                  {scholarship.applicationProcedure || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Application Deadlines &amp; Cycle Status
                </h3>
                <p className="leading-relaxed">
                  {scholarship.applicationDeadlines || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Renewal Conditions
                </h3>
                <p className="leading-relaxed">
                  {scholarship.renewalConditions || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>
            </div>
          </section>

          {/* Related Master's Courses (with explicit funding verification notice) */}
          {relatedCourses.length > 0 && (
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#0B2A5B] dark:text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#14A3A0]" aria-hidden="true" />
                  <span>Related Biotechnology Master&apos;s Course Examples</span>
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/scholarships/masters-courses')}
                  className="text-xs font-semibold text-[#14A3A0] hover:underline cursor-pointer"
                >
                  View all 10 Master&apos;s courses &rarr;
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                These university programmes are listed in the BIO-INEXA reference guide for this destination. Not every scholarship automatically covers every listed university or course — always verify exact course eligibility on the official scholarship call.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedCourses.map((course) => (
                  <div
                    key={course.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 space-y-1.5"
                  >
                    <div className="text-xs font-semibold text-[#14A3A0]">
                      {course.university} · {course.country}
                    </div>
                    <div className="text-sm font-bold text-[#0B2A5B] dark:text-white">
                      {course.courseName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {course.duration} · {course.teachingLanguage}
                    </div>
                    {course.officialWebsite ? (
                      <a
                        href={course.officialWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F6FB2] dark:text-sky-400 hover:underline pt-1"
                      >
                        <span>Official Course Page</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <div className="text-xs text-slate-500 pt-1">{UNAVAILABLE_INFO_TEXT}</div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Sidebar (4 cols) */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          {/* 13. Official Application Portal Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#0B2A5B] dark:text-white">
              Official Application Link
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Always verify current deadlines, benefits, and eligible courses directly on the official portal. No legitimate scholarship requires payment to guarantee selection.
            </p>
            {scholarship.officialWebsite ? (
              <a
                href={scholarship.officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#14A3A0] hover:bg-teal-700 text-white text-xs font-semibold transition-colors min-h-[42px]"
              >
                <span>{scholarship.officialPortalLabel}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            ) : (
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                {UNAVAILABLE_INFO_TEXT}
              </div>
            )}
          </div>

          {/* 14. Important Notes */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#0B2A5B] dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
              <span>Important Notes</span>
            </h2>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {scholarship.importantNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#14A3A0] font-bold" aria-hidden="true">
                    &bull;
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Verification & Disclaimer */}
          <div className="bg-[#F4F8FB] dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <div className="font-bold text-slate-800 dark:text-slate-200">
              Data Verification Notice
            </div>
            <p>
              Information checked on <strong>{scholarship.lastVerifiedDate}</strong>.{' '}
              {SCHOLARSHIP_DISCLAIMER_TEXT}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
