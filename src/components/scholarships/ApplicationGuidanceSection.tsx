import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Calendar,
  BookOpen,
  RotateCcw,
  AlertCircle,
  Download,
  Compass,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  APPLICATION_CALENDAR_2028,
  DOCUMENT_CHECKLIST_ITEMS,
  ELIGIBILITY_GUIDE_SECTIONS,
  PRACTICAL_APPLICATION_STRATEGY,
  PRIORITY_SHORTLIST_ITEMS,
  SCHOLARSHIP_DIRECTORY_ITEMS,
  SCHOLARSHIP_DISCLAIMER_TEXT,
  SCHOLARSHIP_DIRECTORY_LAST_VERIFIED,
  SCHOLARSHIP_GUIDE_PDF_URL,
  SCHOLARSHIP_PLANNING_NOTE,
} from '../../data/scholarshipDirectoryData';
import {
  calculateChecklistProgress,
  loadChecklistStateFromStorage,
  resolvePriorityShortlistCountry,
  saveChecklistStateToStorage,
} from '../../services/scholarships/scholarshipDirectoryEngine';
import { CountryFlagBadge } from '../ui';

export const ApplicationGuidanceSection: React.FC = () => {
  const { navigate } = useApp();
  const [completedDocIds, setCompletedDocIds] = useState<string[]>(() =>
    loadChecklistStateFromStorage()
  );

  useEffect(() => {
    saveChecklistStateToStorage(completedDocIds);
  }, [completedDocIds]);

  const toggleDocument = (id: string) => {
    setCompletedDocIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetChecklist = () => {
    setCompletedDocIds([]);
  };

  const progress = calculateChecklistProgress(completedDocIds);

  return (
    <div className="space-y-10" data-testid="scholarship-application-guidance">
      {/* Intro & PDF Reference Banner */}
      <div className="bg-[#F4F8FB] dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="text-xs font-semibold text-[#14A3A0]">
            Information checked: {SCHOLARSHIP_DIRECTORY_LAST_VERIFIED}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0B2A5B] dark:text-white tracking-tight">
            Application Guidance, Document Checklist &amp; 2028 Planning Calendar
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {SCHOLARSHIP_PLANNING_NOTE}
          </p>
        </div>

        <a
          href={SCHOLARSHIP_GUIDE_PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B2A5B] hover:bg-blue-900 text-white text-xs font-semibold transition-colors shrink-0 min-h-[42px]"
        >
          <Download className="w-4 h-4 text-teal-300" />
          <span>Download Reference PDF Guide</span>
        </a>
      </div>

      {/* ================================================================== */}
      {/* 4.1 ELIGIBILITY GUIDE                                              */}
      {/* ================================================================== */}
      <section aria-labelledby="eligibility-guide-heading" className="space-y-4">
        <div>
          <h3
            id="eligibility-guide-heading"
            className="text-lg sm:text-xl font-bold text-[#0B2A5B] dark:text-white flex items-center gap-2"
          >
            <BookOpen className="w-5 h-5 text-[#14A3A0]" aria-hidden="true" />
            <span>1. General Eligibility Guide</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Core requirements across Indian and international biotechnology Master&apos;s and fellowship applications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ELIGIBILITY_GUIDE_SECTIONS.map((section) => (
            <article
              key={section.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
            >
              <h4 className="bio-card-title text-[#0B2A5B] dark:text-white">
                {section.title}
              </h4>
              <p className="text-sm md:text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {section.summary}
              </p>
              <ul className="space-y-2 text-sm md:text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {section.points.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2
                      className="w-4 h-4 md:w-3.5 md:h-3.5 text-[#14A3A0] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* 4.2 INTERACTIVE DOCUMENT CHECKLIST                                 */}
      {/* ================================================================== */}
      <section
        aria-labelledby="document-checklist-heading"
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1">
            <h3
              id="document-checklist-heading"
              className="text-lg sm:text-xl font-bold text-[#0B2A5B] dark:text-white flex items-center gap-2"
            >
              <ClipboardCheck className="w-5 h-5 text-[#14A3A0]" aria-hidden="true" />
              <span>2. Interactive Application Document Checklist</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Mark documents as completed as you prepare your applications. Progress is saved automatically in your browser.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 font-mono tabular-nums"
              data-testid="checklist-progress-label"
            >
              {progress.completedCount} / {progress.totalCount} completed ({progress.percentage}%)
            </div>
            {progress.completedCount > 0 && (
              <button
                type="button"
                onClick={resetChecklist}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-[#14A3A0] transition-all duration-200"
            style={{ width: `${progress.percentage}%` }}
            role="progressbar"
            aria-valuenow={progress.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Document checklist completion progress"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {DOCUMENT_CHECKLIST_ITEMS.map((item) => {
            const checked = completedDocIds.includes(item.id);
            return (
              <label
                key={item.id}
                className={`flex items-start gap-3 p-4 rounded-xl border transition-colors cursor-pointer min-h-[44px] ${
                  checked
                    ? 'bg-teal-50/60 dark:bg-teal-950/25 border-teal-300 dark:border-teal-800'
                    : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleDocument(item.id)}
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#14A3A0] focus:ring-[#14A3A0] shrink-0 cursor-pointer"
                />
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span
                      className={`text-base md:text-sm font-bold ${
                        checked
                          ? 'line-through text-slate-500 dark:text-slate-400'
                          : 'text-[#0B2A5B] dark:text-white'
                      }`}
                    >
                      {item.document}
                    </span>
                    <span className="text-sm md:text-xs text-slate-500 dark:text-slate-400">
                      · {item.mandatoryNote}
                    </span>
                  </div>
                  <p className="text-sm md:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.preparationNotes}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* ================================================================== */}
      {/* 4.3 SUGGESTED 2028 MASTER'S INTAKE APPLICATION CALENDAR            */}
      {/* ================================================================== */}
      <section aria-labelledby="application-calendar-heading" className="space-y-4">
        <div className="space-y-1">
          <h3
            id="application-calendar-heading"
            className="text-lg sm:text-xl font-bold text-[#0B2A5B] dark:text-white flex items-center gap-2"
          >
            <Calendar className="w-5 h-5 text-[#14A3A0]" aria-hidden="true" />
            <span>3. Suggested Application Calendar for a 2028 Master&apos;s Intake</span>
          </h3>
          <div className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 rounded-xl p-3.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Planning Reference Only:</strong> These timelines are <strong>suggested planning periods, not guaranteed application deadlines</strong>. Confirm exact opening and closing dates on each official university and scholarship portal.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {APPLICATION_CALENDAR_2028.map((entry, idx) => (
            <article
              key={entry.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 text-sm md:text-xs">
                <span className="font-mono font-bold text-[#14A3A0] tabular-nums">
                  {entry.period}
                </span>
                <span className="text-slate-400 font-mono tabular-nums">
                  0{idx + 1}
                </span>
              </div>
              <h4 className="bio-card-title text-[#0B2A5B] dark:text-white">
                {entry.headline}
              </h4>
              <p className="text-sm md:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {entry.actionPlan}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* PRACTICAL STRATEGY & PRIORITY SHORTLIST (PDF SECTIONS 8 & 9)       */}
      {/* ================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-[#0B2A5B] dark:text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#14A3A0]" aria-hidden="true" />
            <span>4. Practical Application Strategy</span>
          </h3>
          <ol className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {PRACTICAL_APPLICATION_STRATEGY.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono font-bold text-[#0B2A5B] dark:text-sky-300 shrink-0 tabular-nums">
                  {idx + 1}.
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-[#0B2A5B] dark:text-white">
            5. Priority Shortlist Overview
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {PRIORITY_SHORTLIST_ITEMS.map((item) => {
              const targetCountry = resolvePriorityShortlistCountry(
                item.relatedScholarshipSlugs,
                SCHOLARSHIP_DIRECTORY_ITEMS
              );
              return (
                <div
                  key={item.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <CountryFlagBadge country={targetCountry} compact />
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">|</span>
                      <span className="text-sm md:text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                        {item.priority}
                      </span>
                    </div>
                    <div className="text-base md:text-sm font-bold text-[#0B2A5B] dark:text-white">
                      {item.route}
                    </div>
                    <p className="text-sm md:text-xs text-slate-600 dark:text-slate-400">
                      {item.reason}
                    </p>
                  </div>
                  {item.relatedScholarshipSlugs[0] && (
                    <button
                      type="button"
                      onClick={() => navigate(`/scholarships/${item.relatedScholarshipSlugs[0]}`)}
                      className="min-h-[44px] md:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm md:text-xs font-semibold text-[#1F6FB2] dark:text-sky-400 hover:border-[#14A3A0] hover:underline shrink-0 cursor-pointer self-start sm:self-center"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Global Verification Footer */}
      <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3 text-sm md:text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#14A3A0] shrink-0 mt-0.5" aria-hidden="true" />
        <p>{SCHOLARSHIP_DISCLAIMER_TEXT}</p>
      </div>
    </div>
  );
};
