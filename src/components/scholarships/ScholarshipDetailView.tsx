import React, { useEffect } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck,
  Globe,
  GraduationCap,
  AlertTriangle,
  AlertCircle,
  BookOpen,
  ClipboardList,
  Info,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  MASTERS_COURSES_ITEMS,
  SCHOLARSHIP_DISCLAIMER_TEXT,
  SCHOLARSHIP_FUNDING_TERMS_NOTE,
  UNAVAILABLE_INFO_TEXT,
} from '../../data/scholarshipDirectoryData';
import { getScholarshipBySlugOrId } from '../../services/scholarships/scholarshipDirectoryEngine';
import {
  extractDisplayDomain,
  getOpportunityNextSteps,
} from '../../services/opportunities/opportunityJourneyHelpers';
import { Button, CountryFlagBadge, NoticeBanner } from '../ui';
import { NotFoundPage } from '../pages/NotFoundPage';
import { applyDocumentSeo, buildScholarshipDetailSeoMetadata } from '../../services/seo/seoManager';

interface ScholarshipDetailViewProps {
  slugOrId: string;
}

export const ScholarshipDetailView: React.FC<ScholarshipDetailViewProps> = ({ slugOrId }) => {
  const { navigate, isItemSaved, toggleSaveItem, isStudentAuthenticated } = useApp();
  const scholarship = getScholarshipBySlugOrId(slugOrId);

  useEffect(() => {
    if (!scholarship) return;
    applyDocumentSeo(
      buildScholarshipDetailSeoMetadata({
        slug: scholarship.slug,
        name: scholarship.name,
        country: scholarship.country,
        fundingAmount: scholarship.fundingAmount,
        overview: scholarship.overview,
        applicationPeriod: scholarship.applicationPeriod,
      })
    );
  }, [scholarship]);

  if (!scholarship) {
    return (
      <NotFoundPage
        title="Scholarship Record Not Found"
        message={`We could not find a scholarship matching "${slugOrId}" in the BIO-INEXA Scholarship Directory. Browse all Indian and international funding schemes below.`}
        requestedResource={slugOrId}
      />
    );
  }

  const saved = isItemSaved(scholarship.id);
  const relatedCourses = MASTERS_COURSES_ITEMS.filter((c) =>
    scholarship.relatedCourseSlugs.includes(c.slug)
  );
  const portalDomain = extractDisplayDomain(scholarship.officialWebsite);
  const isClosedCycle = scholarship.applicationStatus === 'Closed (Monitor Next Cycle)';
  const isOpenOrAppearing =
    scholarship.applicationStatus === 'Open (Check Entry Rules)' ||
    scholarship.applicationStatus === 'Calls Appearing';
  const fundingTierLabel =
    scholarship.fundingTier === 'fully_funded' ? 'Fully Funded' : 'Partially Funded';

  const nextSteps = getOpportunityNextSteps({
    type: 'scholarship',
    isActionable: !isClosedCycle && Boolean(scholarship.officialWebsite),
    isExpired: isClosedCycle,
    destinationDomain: portalDomain,
    isAuthenticated: isStudentAuthenticated,
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-7 animate-fade-in">
      {/* Top Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3EAF1] dark:border-[#1E334D] text-sm md:text-xs">
        <button
          type="button"
          onClick={() => navigate('/scholarships')}
          className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 text-[15px] md:text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Scholarship Directory</span>
        </button>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
          <button
            type="button"
            onClick={() => navigate('/scholarships/masters-courses')}
            className="min-h-[36px] md:min-h-0 font-semibold text-[#071D38] dark:text-slate-200 hover:text-[#0F7A6E] hover:underline cursor-pointer"
          >
            Master&apos;s Courses Directory
          </button>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <button
            type="button"
            onClick={() => navigate('/scholarships/guidance')}
            className="min-h-[36px] md:min-h-0 font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline cursor-pointer"
          >
            Document Checklist &amp; 2028 Calendar
          </button>
        </div>
      </div>

      {/* Closed Cycle Transparent Notice */}
      {isClosedCycle && (
        <NoticeBanner tone="warning" title="Current Intake Closed — Monitor Next Cycle">
          This scholarship cycle has closed for the checked intake ({scholarship.applicationPeriod}). Use the eligibility rules, document list, and official portal link below to prepare early for the next call.
        </NoticeBanner>
      )}

      {/* Main Header Card */}
      <header className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-8 space-y-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pb-1">
              <CountryFlagBadge country={scholarship.country} />
              <span aria-hidden="true" className="text-[#CBD8E4] dark:text-slate-600">|</span>
              <span className="text-sm md:text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                {scholarship.category}
              </span>
              <span aria-hidden="true" className="text-[#5A6B82]">·</span>
              <span className="text-sm md:text-xs font-semibold text-[#071D38] dark:text-slate-200">
                {fundingTierLabel}
              </span>
              <span aria-hidden="true" className="text-[#5A6B82]">·</span>
              <span
                className={`inline-flex items-center gap-1.5 text-sm md:text-xs font-bold ${
                  isOpenOrAppearing
                    ? 'text-[#0F766E] dark:text-[#5EEAD4]'
                    : isClosedCycle
                      ? 'text-[#BE123C] dark:text-rose-400'
                      : 'text-[#B45309] dark:text-[#FCD34D]'
                }`}
              >
                {isOpenOrAppearing ? (
                  <CheckCircle2 className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
                ) : isClosedCycle ? (
                  <AlertCircle className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Clock className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{scholarship.applicationStatus}</span>
              </span>
            </div>

            <h1 className="bio-h1-page text-[#071D38] dark:text-white leading-snug">
              {scholarship.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm md:text-xs text-[#47586E] dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 md:w-3.5 md:h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                <span>
                  Verified reference checked:{' '}
                  <strong className="text-[#071D38] dark:text-white">
                    {scholarship.lastVerifiedDate}
                  </strong>
                </span>
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="tabular-nums">Cycles: {scholarship.applicationYears.join(', ')}</span>
              {scholarship.priorityTag && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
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
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-[15px] md:text-xs font-semibold transition-colors cursor-pointer min-h-[44px] md:min-h-[42px] ${
                saved
                  ? 'bg-[#FFFBEB] dark:bg-amber-950/40 border-[#FDE68A] dark:border-amber-700 text-[#92400E] dark:text-amber-300'
                  : 'bg-white dark:bg-[#12243B] border-[#CBD8E4] dark:border-[#2B4566] text-[#13243B] dark:text-slate-200 hover:bg-[#F7FAFD] dark:hover:bg-[#1A3350]'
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
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-[15px] md:text-sm font-semibold transition-colors min-h-[44px] md:min-h-[42px] shadow-xs"
              >
                <span>Visit Official Portal</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] bg-[#F7FAFD] dark:bg-[#12243B] text-sm md:text-xs text-[#47586E] dark:text-slate-300">
                <Info className="w-4 h-4 shrink-0 text-[#5A6B82]" aria-hidden="true" />
                <span>{UNAVAILABLE_INFO_TEXT}</span>
              </span>
            )}
          </div>
        </div>

        {/* Key Snapshot Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-[#E3EAF1] dark:border-[#1E334D]">
          <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1.5">
            <div className="text-sm md:text-xs font-medium text-[#5A6B82] dark:text-slate-400">
              Funding Coverage &amp; Amount
            </div>
            <div className="text-[15px] md:text-sm font-bold text-[#071D38] dark:text-white leading-snug">
              {scholarship.fundingAmount}
            </div>
            <div className="text-sm md:text-xs text-[#47586E] dark:text-slate-300">
              {scholarship.fundingType}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1.5">
            <div className="text-sm md:text-xs font-medium text-[#5A6B82] dark:text-slate-400">
              Eligible Degree Levels &amp; Scope
            </div>
            <div className="text-[15px] md:text-sm font-bold text-[#071D38] dark:text-white leading-snug">
              {scholarship.eligibleDegreeLevels.join(' · ')}
            </div>
            <div className="pt-0.5">
              <CountryFlagBadge country={scholarship.country} compact />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1.5">
            <div className="text-sm md:text-xs font-medium text-[#5A6B82] dark:text-slate-400">
              Application Period &amp; Status
            </div>
            <div
              className={`text-[15px] md:text-sm font-bold leading-snug ${
                isClosedCycle
                  ? 'text-[#BE123C] dark:text-rose-400'
                  : 'text-[#0F7A6E] dark:text-[#66DCCB]'
              }`}
            >
              {scholarship.applicationStatus}
            </div>
            <div className="text-sm md:text-xs text-[#47586E] dark:text-slate-300">
              {scholarship.applicationPeriod}
            </div>
          </div>
        </div>
      </header>

      {/* Main 14-Section Structured Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Content (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Overview & Country */}
          <section className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#071D38] dark:text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#0F7A6E]" aria-hidden="true" />
              <span>1. Scholarship Overview &amp; Country</span>
            </h2>
            <p className="bio-body text-[#47586E] dark:text-slate-300 leading-relaxed">
              {scholarship.overview}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1.5">
                <span className="text-sm md:text-xs text-[#5A6B82] dark:text-slate-400 block">
                  Country / Region
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <CountryFlagBadge country={scholarship.country} />
                  <span className="text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
                    ({scholarship.region})
                  </span>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1.5">
                <span className="text-sm md:text-xs text-[#5A6B82] dark:text-slate-400 block">
                  Scholarship Category
                </span>
                <strong className="text-[#071D38] dark:text-white text-base md:text-sm block">
                  {scholarship.category}
                </strong>
              </div>
            </div>
          </section>

          {/* 2. Funding Details */}
          <section className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#071D38] dark:text-white">
              2. Funding Details
            </h2>
            <div className="p-4 rounded-xl bg-[#F0FAF8] dark:bg-teal-950/30 border border-[#BDE7DF] dark:border-teal-800/80 space-y-1.5">
              <div className="text-xs font-semibold text-[#0F514A] dark:text-[#66DCCB]">
                {scholarship.fundingTier === 'fully_funded'
                  ? 'Fully Funded Route'
                  : 'Partially Funded Route'}{' '}
                · {scholarship.fundingType}
              </div>
              <p className="text-sm font-bold text-[#071D38] dark:text-white">
                {scholarship.fundingAmount}
              </p>
              <p className="text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
                {scholarship.fundingDetails}
              </p>
            </div>
            <p className="text-xs text-[#5A6B82] dark:text-slate-400 leading-relaxed">
              {SCHOLARSHIP_FUNDING_TERMS_NOTE}
            </p>
          </section>

          {/* 3. Eligibility, Courses & Academic Requirements */}
          <section className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#071D38] dark:text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#0F7A6E]" aria-hidden="true" />
              <span>3. Eligibility, Courses &amp; Academic Requirements</span>
            </h2>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#071D38] dark:text-white">
                Eligibility Requirements
              </h3>
              <ul className="space-y-2 text-sm text-[#47586E] dark:text-slate-300">
                {scholarship.eligibilityRequirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[#0F7A6E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1">
                <h3 className="text-xs font-bold text-[#071D38] dark:text-[#66DCCB]">
                  Eligible Courses
                </h3>
                <p className="text-xs sm:text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
                  {scholarship.eligibleCourses || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1">
                <h3 className="text-xs font-bold text-[#071D38] dark:text-[#66DCCB]">
                  Degree Requirements
                </h3>
                <p className="text-xs sm:text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
                  {scholarship.degreeRequirements || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1">
                <h3 className="text-xs font-bold text-[#071D38] dark:text-[#66DCCB]">
                  Academic Requirements
                </h3>
                <p className="text-xs sm:text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
                  {scholarship.academicRequirements || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1">
                <h3 className="text-xs font-bold text-[#071D38] dark:text-[#66DCCB]">
                  English-Language Requirements
                </h3>
                <p className="text-xs sm:text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
                  {scholarship.englishRequirements || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>
            </div>
          </section>

          {/* 4. Required Documents */}
          <section className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#071D38] dark:text-white flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#0F7A6E]" aria-hidden="true" />
                <span>4. Required Documents</span>
              </h2>
              <button
                type="button"
                onClick={() => navigate('/scholarships/guidance')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline cursor-pointer"
              >
                <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open Interactive Document Checklist</span>
              </button>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#47586E] dark:text-slate-300">
              {scholarship.requiredDocuments.map((doc, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 p-3 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] text-xs sm:text-sm"
                >
                  <FileCheck className="w-4 h-4 text-[#0F7A6E] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 5. Application Procedure, Deadlines & Renewal */}
          <section className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#071D38] dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#0F7A6E]" aria-hidden="true" />
              <span>5. Application Procedure, Deadlines &amp; Renewal</span>
            </h2>

            <div className="space-y-4 text-sm text-[#47586E] dark:text-slate-300">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400 mb-1">
                  Application Procedure
                </h3>
                <p className="leading-relaxed">
                  {scholarship.applicationProcedure || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400 mb-1">
                  Application Deadlines &amp; Cycle Status
                </h3>
                <p className="leading-relaxed">
                  {scholarship.applicationDeadlines || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400 mb-1">
                  Renewal Conditions
                </h3>
                <p className="leading-relaxed">
                  {scholarship.renewalConditions || UNAVAILABLE_INFO_TEXT}
                </p>
              </div>
            </div>
          </section>

          {/* Related Master's Courses */}
          {relatedCourses.length > 0 && (
            <section className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#071D38] dark:text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#0F7A6E]" aria-hidden="true" />
                  <span>Related Biotechnology Master&apos;s Course Examples</span>
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/scholarships/masters-courses')}
                  className="text-sm md:text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline cursor-pointer"
                >
                  View all 10 Master&apos;s courses &rarr;
                </button>
              </div>
              <p className="text-sm md:text-xs text-[#47586E] dark:text-slate-300">
                These university programmes are listed in the BIO-INEXA reference guide for this destination. Always verify exact course eligibility on the latest official scholarship call.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedCourses.map((course) => (
                  <div
                    key={course.id}
                    className="p-4 rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] bg-[#F7FAFD] dark:bg-[#12243B] space-y-2"
                  >
                    <CountryFlagBadge country={course.country} compact />
                    <div className="text-sm md:text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                      {course.university}
                    </div>
                    <div className="text-base md:text-sm font-bold text-[#071D38] dark:text-white leading-snug">
                      {course.courseName}
                    </div>
                    <div className="text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
                      {course.duration} · {course.teachingLanguage}
                    </div>
                    {course.officialWebsite ? (
                      <a
                        href={course.officialWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm md:text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline pt-1 min-h-[40px] md:min-h-0"
                      >
                        <span>Official Course Page</span>
                        <ExternalLink className="w-3.5 h-3.5 md:w-3 md:h-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <div className="text-sm md:text-xs text-[#5A6B82] pt-1">
                        {UNAVAILABLE_INFO_TEXT}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Sidebar (4 cols) */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          {/* Official Application Portal Card */}
          <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-4 shadow-xs">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB] block">
                Official Application Portal
              </span>
              <h2 className="text-base font-bold text-[#071D38] dark:text-white">
                {isClosedCycle ? 'Monitor Official Portal' : 'Apply Directly'}
              </h2>
              <p className="text-sm md:text-xs text-[#47586E] dark:text-slate-300 leading-relaxed">
                Always verify current deadlines, benefits, and eligible courses directly on the official portal. No legitimate scholarship requires payment to guarantee selection.
              </p>
            </div>

            {portalDomain && (
              <div className="p-3 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] text-sm md:text-xs space-y-0.5">
                <span className="text-[#5A6B82] dark:text-slate-400 block">Official Domain</span>
                <span className="bio-mono font-semibold text-[#071D38] dark:text-white break-all">
                  {portalDomain}
                </span>
              </div>
            )}

            {scholarship.officialWebsite ? (
              <a
                href={scholarship.officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-[15px] md:text-xs font-semibold transition-colors min-h-[44px] md:min-h-[42px] shadow-xs"
              >
                <span>{scholarship.officialPortalLabel}</span>
                <ExternalLink className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <div className="p-3 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] text-sm md:text-xs text-[#47586E] dark:text-slate-300">
                {UNAVAILABLE_INFO_TEXT}
              </div>
            )}

            {/* Next Steps Before Applying */}
            <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D] space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400">
                Next Steps Before Applying
              </h3>
              <ol className="space-y-2 text-sm md:text-xs text-[#47586E] dark:text-slate-300">
                {nextSteps.map((step) => (
                  <li key={step.step} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#E6F6F3] dark:bg-teal-950 text-[#0F7A6E] dark:text-[#66DCCB] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {step.step}
                    </span>
                    <span>
                      <strong className="text-[#071D38] dark:text-white">{step.title}:</strong> {step.detail}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {saved && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => navigate('/dashboard-student?tab=saved')}
              >
                <span>View Saved in Student Dashboard</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>

          {/* Important Notes */}
          <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-3">
            <h2 className="text-base md:text-sm font-bold text-[#071D38] dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
              <span>Important Notes</span>
            </h2>
            <ul className="space-y-2 text-sm md:text-xs text-[#47586E] dark:text-slate-300 leading-relaxed">
              {scholarship.importantNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#0F7A6E] font-bold" aria-hidden="true">
                    &bull;
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Verification & Disclaimer */}
          <div className="bg-[#F7FAFD] dark:bg-[#12243B] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-2 text-sm md:text-xs text-[#47586E] dark:text-slate-300 leading-relaxed">
            <div className="font-bold text-[#071D38] dark:text-white">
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
