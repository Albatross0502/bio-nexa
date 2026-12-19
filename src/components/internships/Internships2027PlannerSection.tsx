import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  CheckSquare,
  Download,
  ExternalLink,
  Square,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  INTERNSHIP_DIRECTORY_PDF_2027_URL,
  PDF_2027_APPLICATION_STRATEGY,
  PDF_2027_DOCUMENTS_CHECKLIST,
  PDF_2027_ELIGIBILITY_CAUTIONS,
  PDF_2027_INDIA_INSTITUTE_ROUTES,
  PDF_2027_INDIAN_PORTALS,
  PDF_2027_INTERNSHIPS,
  PDF_2027_OFFICIAL_SOURCE_LINKS,
  PDF_2027_RESEARCH_INTEREST_TRACKS,
  PDF_2027_SUMMER_CALENDAR,
} from '../../data/internshipsDirectoryPdf2027';
import { COMBINED_PDF_2027_URL } from '../../data/internships2027Snapshot';
import { Button } from '../ui';

const CHECKLIST_STORAGE_KEY = 'bionexa_internships_2027_doc_checklist_v1';

interface Internships2027PlannerSectionProps {
  onSearchVerifiedRegistry: (query: string) => void;
}

export const Internships2027PlannerSection: React.FC<Internships2027PlannerSectionProps> = ({
  onSearchVerifiedRegistry,
}) => {
  const { navigate } = useApp();

  const [checkedDocs, setCheckedDocs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedDocs));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedDocs]);

  const toggleDocCheck = (doc: string) => {
    setCheckedDocs((prev) =>
      prev.includes(doc) ? prev.filter((item) => item !== doc) : [...prev, doc]
    );
  };

  const industryRoutes = PDF_2027_INTERNSHIPS.filter((item) =>
    item.id.startsWith('intern-2027-ind-')
  );

  return (
    <section className="space-y-6" aria-label="Institutes, Industry Routes, and Summer 2027 Planner">
      {/* Section Header */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F7A6E] dark:text-[#66DCCB]">
            Biotechnology Internship Directory · 2027 Planning Edition (Checked 14 Dec 2026)
          </p>
          <h2 className="bio-h2 text-[#071D38] dark:text-white">
            Institute Routes, Industry Pathways &amp; Summer 2027 Calendar
          </h2>
          <p className="text-[15px] md:text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
            Consolidated planning guide covering Indian research institutes, corporate biopharma/CRO career routes, research-interest matching, interactive document readiness, and the Summer 2027 timeline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={INTERNSHIP_DIRECTORY_PDF_2027_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] md:min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 bg-[#071D38] hover:bg-[#0D2E57] text-white text-[15px] md:text-xs font-semibold rounded-xl transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>2027 Internships Guide PDF</span>
          </a>
          <a
            href={COMBINED_PDF_2027_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] md:min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 bg-[#F7FAFD] dark:bg-[#12243B] hover:border-[#0F7A6E] border border-[#CBD8E4] dark:border-[#2B4566] text-[#071D38] dark:text-white text-[15px] md:text-xs font-semibold rounded-xl transition-colors"
          >
            <Download className="w-4 h-4 shrink-0 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
            <span>Combined PDF (pp. 12–13)</span>
          </a>
        </div>
      </div>

      {/* India Research Institute Routes to Monitor */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span role="img" aria-label="India flag" className="text-[1.6rem] leading-none select-none">
              🇮🇳
            </span>
            <h3 className="text-base sm:text-sm font-bold text-[#071D38] dark:text-white">
              India — Research Institute Routes to Monitor
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {PDF_2027_INDIAN_PORTALS.map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline"
              >
                <span>{portal.label}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {PDF_2027_INDIA_INSTITUTE_ROUTES.map((route) => (
            <div
              key={route.name}
              className="p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1.5 text-sm md:text-xs"
            >
              <div className="font-bold text-[#071D38] dark:text-white">{route.name}</div>
              <p className="text-[#47586E] dark:text-slate-300 leading-relaxed">{route.details}</p>
              {route.url && (
                <a
                  href={route.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline pt-0.5"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Industry & Applied Biotechnology Internship Routes (11 Companies) */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-base sm:text-sm font-bold text-[#071D38] dark:text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
              <span>Industry &amp; Applied Biotechnology Internship Routes (<span className="tabular-nums">{industryRoutes.length}</span>)</span>
            </h3>
            <p className="text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
              Official career portals for biopharma, CRO/CDMO, diagnostics, and instrumentation employers across India (especially relevant for B.Tech / M.Tech / Ph.D. industry tracks).
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/career-directory/employers')}
            trailingIcon={<ArrowRight className="w-3.5 h-3.5" />}
          >
            Full Employers Directory
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {industryRoutes.map((route) => (
            <div
              key={route.id}
              className="p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] flex flex-col justify-between gap-2.5 text-sm md:text-xs"
            >
              <div className="space-y-1">
                <div className="font-bold text-[#071D38] dark:text-white">{route.organization}</div>
                <div className="text-[#5A6B82] dark:text-slate-400">{route.location}</div>
                <p className="text-[#47586E] dark:text-slate-300 leading-relaxed line-clamp-3">
                  {route.description}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                <button
                  type="button"
                  onClick={() => onSearchVerifiedRegistry(route.organization)}
                  className="font-semibold text-[#071D38] dark:text-slate-200 hover:text-[#0F7A6E] hover:underline cursor-pointer"
                >
                  Open in Registry
                </button>
                <a
                  href={route.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline"
                >
                  <span>Careers Portal</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Match Opportunities to Research Interests */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-3">
        <h3 className="text-base sm:text-sm font-bold text-[#071D38] dark:text-white">
          Match Opportunities to Research Interests
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm md:text-xs">
          {PDF_2027_RESEARCH_INTEREST_TRACKS.map((item) => (
            <div
              key={item.track}
              className="p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-1"
            >
              <div className="font-bold text-[#0F7A6E] dark:text-[#66DCCB]">{item.track}</div>
              <div className="text-[#13243B] dark:text-slate-200">{item.targets}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Documents Checklist & Application Strategy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-3 text-sm md:text-xs">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base sm:text-sm font-bold text-[#071D38] dark:text-white">
              Interactive Documents Checklist
            </h3>
            <span className="font-bold text-[#0F7A6E] dark:text-[#66DCCB] bio-mono tabular-nums">
              {checkedDocs.length} / {PDF_2027_DOCUMENTS_CHECKLIST.length} ready
            </span>
          </div>
          <ul className="space-y-2 text-[#47586E] dark:text-slate-300">
            {PDF_2027_DOCUMENTS_CHECKLIST.map((doc) => {
              const checked = checkedDocs.includes(doc);
              return (
                <li key={doc}>
                  <button
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleDocCheck(doc)}
                    className={`w-full text-left flex items-start gap-2.5 p-2 rounded-lg transition-colors cursor-pointer ${
                      checked
                        ? 'bg-[#F0FAF8] dark:bg-teal-950/30 text-[#071D38] dark:text-white'
                        : 'hover:bg-[#F7FAFD] dark:hover:bg-[#12243B]'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare
                        className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="w-4 h-4 text-[#94A3B8] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <span className={checked ? 'line-through opacity-80' : ''}>{doc}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 space-y-3 text-sm md:text-xs">
          <h3 className="text-base sm:text-sm font-bold text-[#071D38] dark:text-white">
            Application Strategy
          </h3>
          <ul className="space-y-2.5 text-[#47586E] dark:text-slate-300">
            {PDF_2027_APPLICATION_STRATEGY.map((tip) => (
              <li key={tip} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0F7A6E] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Suggested Calendar for Summer 2027 */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-4 sm:p-5 space-y-3">
        <h3 className="bio-h3 text-[#071D38] dark:text-white">Suggested Calendar for Summer 2027</h3>
        <div className="bio-table-wrap border border-[#E3EAF1] dark:border-[#1E334D] rounded-xl">
          <table className="w-full text-left border-collapse text-sm md:text-xs">
            <thead>
              <tr className="border-b border-[#E3EAF1] dark:border-[#1E334D] bg-[#F7FAFD] dark:bg-[#12243B] text-[#5A6B82] dark:text-slate-400">
                <th className="py-2.5 px-4 font-semibold">Period</th>
                <th className="py-2.5 px-4 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAF1] dark:divide-[#1E334D]">
              {PDF_2027_SUMMER_CALENDAR.map((row) => (
                <tr key={row.period}>
                  <td className="py-2.5 px-4 font-mono font-bold text-[#071D38] dark:text-white tabular-nums sm:whitespace-nowrap">
                    {row.period}
                  </td>
                  <td className="py-2.5 px-4 text-[#47586E] dark:text-slate-300">{row.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Eligibility Cautions & Official Source Links */}
      <div className="bg-amber-50/70 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-900/60 p-5 space-y-3 text-sm md:text-xs text-amber-950 dark:text-amber-200">
        <div className="flex items-center gap-2 font-bold">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
          <span>Eligibility Cautions &amp; Official Source Links</span>
        </div>
        <ul className="list-disc pl-5 space-y-1">
          {PDF_2027_ELIGIBILITY_CAUTIONS.map((caution) => (
            <li key={caution}>{caution}</li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2 pt-2">
          {PDF_2027_OFFICIAL_SOURCE_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D1B2E] border border-amber-200 dark:border-amber-800 text-[#071D38] dark:text-slate-200 hover:border-[#0F7A6E] font-medium"
            >
              <span>{link.label}</span>
              <ExternalLink className="w-3 h-3 text-[#0F7A6E]" aria-hidden="true" />
            </a>
          ))}
        </div>
        <p className="text-xs pt-1">
          <strong>Final reminder:</strong> This is a consolidated directory, not a guarantee that every listed organisation has a vacancy open now. Contact programme offices when eligibility or funding is unclear.
        </p>
      </div>
    </section>
  );
};
