import React, { useState, useEffect, useCallback } from 'react';
import {
  Compass,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Briefcase,
  Building2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { careerDirectoryApi } from '../../services/careerDirectory/careerDirectoryApiClient';
import {
  STATIC_QUALIFICATIONS,
  STATIC_SECTORS,
  STATIC_SKILLS,
  type CareerExplorerMatch,
} from '../../services/careerDirectory/careerDirectoryEngine';
import type { QualificationRecord, WorkType } from '../../types/careerDirectory';

const WORK_INTEREST_OPTIONS: Array<{ value: WorkType; label: string; hint: string }> = [
  { value: 'Wet Laboratory', label: 'Wet Laboratory', hint: 'Bench assays, cell culture, molecular biology' },
  { value: 'Bioprocess / Plant', label: 'Bioprocess / Plant', hint: 'Bioreactors, upstream/downstream manufacturing' },
  { value: 'Quality / Compliance', label: 'Quality / Compliance', hint: 'GMP, QA/QC, HPLC/GC analytics, regulatory dossiers' },
  { value: 'Computational / Dry Lab', label: 'Computational / Dry Lab', hint: 'Bioinformatics, NGS pipelines, Python/R, AI drug discovery' },
  { value: 'Clinical / Desk-Based', label: 'Clinical / Desk-Based', hint: 'Clinical trials, pharmacovigilance, medical writing' },
  { value: 'Field / Agricultural', label: 'Field / Agricultural', hint: 'Plant biotech, seed breeding, biofertilizers, environment' },
  { value: 'Technical / Client-Facing', label: 'Technical / Client-Facing', hint: 'Field applications, instrumentation, business development' },
];

const QUICK_SKILLS = STATIC_SKILLS.slice(0, 20).map((s) => s.name);

export const CareerExplorerPage: React.FC = () => {
  const { currentPath, navigate } = useApp();

  const [qualificationId, setQualificationId] = useState<string>('qual-msc-biotech');
  const [workInterests, setWorkInterests] = useState<string[]>(['Wet Laboratory']);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [preferredSectorId, setPreferredSectorId] = useState<string>('all');
  const [experienceLevel, setExperienceLevel] = useState<string>('all');

  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<CareerExplorerMatch[]>([]);
  const [matchedQual, setMatchedQual] = useState<QualificationRecord | null>(null);
  const [totalEvaluated, setTotalEvaluated] = useState<number>(204);

  // Sync URL query params (?qual=..., ?sector=..., ?interest=...)
  useEffect(() => {
    const qIdx = currentPath.indexOf('?');
    if (qIdx === -1) return;
    const sp = new URLSearchParams(currentPath.slice(qIdx + 1));
    const qParam = sp.get('qual');
    const secParam = sp.get('sector');
    const intParam = sp.get('interest');
    if (qParam && STATIC_QUALIFICATIONS.some((q) => q.id === qParam)) {
      setQualificationId(qParam);
    }
    if (secParam && STATIC_SECTORS.some((s) => s.id === secParam)) {
      setPreferredSectorId(secParam);
    }
    if (intParam) {
      setWorkInterests([intParam]);
    }
  }, [currentPath]);

  const runMatcher = useCallback(async () => {
    setLoading(true);
    try {
      const res = await careerDirectoryApi.matchCareerExplorer({
        qualificationId: qualificationId || undefined,
        workInterests,
        skills: selectedSkills,
        preferredSectorId: preferredSectorId !== 'all' ? preferredSectorId : undefined,
        experienceLevel: experienceLevel !== 'all' ? experienceLevel : undefined,
        limit: 18,
      });
      setMatches(res.matches);
      setMatchedQual(res.qualification);
      setTotalEvaluated(res.totalEvaluated);
    } finally {
      setLoading(false);
    }
  }, [qualificationId, workInterests, selectedSkills, preferredSectorId, experienceLevel]);

  useEffect(() => {
    runMatcher();
  }, [runMatcher]);

  const toggleInterest = (val: string) => {
    setWorkInterests((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val],
    );
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((item) => item !== skill) : [...prev, skill],
    );
  };

  const handleReset = () => {
    setQualificationId('qual-msc-biotech');
    setWorkInterests([]);
    setSelectedSkills([]);
    setPreferredSectorId('all');
    setExperienceLevel('all');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <header className="max-w-3xl space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#14A3A0] flex items-center gap-1.5">
          <Compass className="w-4 h-4" />
          <span>Interactive Role Matcher · India Biotechnology Ecosystem</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2A5B] dark:text-white tracking-tight">
          What Work Can I Do After Biotechnology?
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Select your qualification, preferred type of work, and skills to inspect realistic career roles across India’s biopharma, CRO, diagnostics, bioinformatics, agri-biotech, food, and public research sectors.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column */}
        <aside className="lg:col-span-4 space-y-6 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0B2A5B] dark:text-white">Your Profile Inputs</h2>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#0B2A5B] dark:hover:text-sky-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Qualification */}
          <div className="space-y-1.5">
            <label
              htmlFor="explorer-qualification"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              1. Qualification / Degree
            </label>
            <select
              id="explorer-qualification"
              value={qualificationId}
              onChange={(e) => setQualificationId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
            >
              <option value="">Any Life-Science Qualification</option>
              {STATIC_QUALIFICATIONS.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.name} ({q.level})
                </option>
              ))}
            </select>
          </div>

          {/* Work Interests */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              2. Type of Work You Enjoy (Multi-select)
            </span>
            <div className="space-y-1.5">
              {WORK_INTEREST_OPTIONS.map((opt) => {
                const active = workInterests.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleInterest(opt.value)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B2A5B] text-white border-[#0B2A5B]'
                        : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#14A3A0]'
                    }`}
                  >
                    <div className="font-semibold">{opt.label}</div>
                    <div className={`text-[11px] mt-0.5 ${active ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'}`}>
                      {opt.hint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferred Sector */}
          <div className="space-y-1.5">
            <label
              htmlFor="explorer-sector"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              3. Preferred Sector (Optional)
            </label>
            <select
              id="explorer-sector"
              value={preferredSectorId}
              onChange={(e) => setPreferredSectorId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
            >
              <option value="all">All 16 Biotechnology &amp; Life-Science Sectors</option>
              {STATIC_SECTORS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Experience Level */}
          <div className="space-y-1.5">
            <label
              htmlFor="explorer-exp"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              4. Career Stage
            </label>
            <select
              id="explorer-exp"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#14A3A0]"
            >
              <option value="all">All Career Stages</option>
              <option value="Entry-Level (0–2 yrs)">Entry-Level (0–2 yrs)</option>
              <option value="Early-Career (2–5 yrs)">Early-Career (2–5 yrs)</option>
              <option value="Mid-Career (5–10 yrs)">Mid-Career (5–10 yrs)</option>
              <option value="Senior / Lead (10+ yrs)">Senior / Lead (10+ yrs)</option>
            </select>
          </div>

          {/* Skills selector */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              5. Current or Target Skills ({selectedSkills.length} selected)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SKILLS.map((sk) => {
                const active = selectedSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleSkill(sk)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#14A3A0] text-white border-[#14A3A0]'
                        : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#14A3A0]'
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Results Column */}
        <section className="lg:col-span-8 space-y-6" aria-live="polite">
          {/* Qualification Context Banner */}
          {matchedQual && (
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
              <div className="text-xs font-semibold text-[#14A3A0]">
                {matchedQual.level} · {matchedQual.typicalDuration} · {matchedQual.discipline}
              </div>
              <h2 className="text-lg font-bold text-[#0B2A5B] dark:text-white">{matchedQual.name}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {matchedQual.eligibilityNote}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <strong className="text-slate-800 dark:text-slate-200">Higher Study / Exams: </strong>
                {matchedQual.higherStudyAndExams.join(' · ')}
              </p>
            </div>
          )}

          {/* Result Count Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {loading ? (
                <span>Matching roles across India’s biotechnology directory...</span>
              ) : (
                <span>
                  Showing <span className="font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">{matches.length}</span> ranked role matches (evaluated across{' '}
                  <span className="font-mono tabular-nums">{totalEvaluated}</span> documented roles)
                </span>
              )}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Indicative salary range — not a guaranteed offer.
            </span>
          </div>

          {matches.length === 0 && !loading ? (
            <div className="p-10 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No roles matched that exact combination of constraints.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try broadening the preferred sector or clearing one of the work-type filters.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 text-xs font-semibold bg-[#0B2A5B] text-white rounded-lg cursor-pointer"
              >
                Reset Explorer Inputs
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {matches.map((item) => (
                <article
                  key={item.role.id}
                  className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2">
                        <span className="font-semibold text-[#14A3A0]">{item.matchTier}</span>
                        <span>·</span>
                        <span>{item.role.jobFamily}</span>
                        <span>·</span>
                        <span>{item.role.workType}</span>
                        <span>·</span>
                        <span>{item.role.typicalExperienceLevel}</span>
                      </div>
                      <h3 className="text-xl font-bold text-[#0B2A5B] dark:text-white">
                        <button
                          type="button"
                          onClick={() => navigate(`/career-directory/roles/${item.role.slug}`)}
                          className="text-left hover:text-[#14A3A0] transition-colors cursor-pointer"
                        >
                          {item.role.title}
                        </button>
                      </h3>
                    </div>

                    {item.salaryBand && (
                      <div className="sm:text-right shrink-0">
                        <div className="text-sm font-bold font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">
                          {item.salaryBand.indicativeAnnualCtcInrLpa}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Indicative CTC · not guaranteed
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.role.workDescription}
                  </p>

                  {/* Why matched */}
                  <div className="text-xs text-emerald-800 dark:text-emerald-300 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.matchedReasons.join(' · ')}</span>
                  </div>

                  {/* Responsibilities & Qualifications */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <div className="space-y-1">
                      <div className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-[11px]">
                        Typical Responsibilities
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                        {item.role.typicalResponsibilities.slice(0, 3).map((r, idx) => (
                          <li key={idx}>{r}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2 text-slate-600 dark:text-slate-300">
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">Common Qualifications: </span>
                        {item.role.commonQualifications.join(' · ')}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">Preparation Tip: </span>
                        {item.role.preparationTips[0]}
                      </div>
                    </div>
                  </div>

                  {/* Example Directory Employers */}
                  {item.exampleEmployers.length > 0 && (
                    <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">Example Employers:</span>
                      {item.exampleEmployers.map((emp, idx) => (
                        <React.Fragment key={emp.id}>
                          <button
                            type="button"
                            onClick={() => navigate(`/career-directory/employers/${emp.id}`)}
                            className="text-[#1F6FB2] dark:text-sky-400 hover:underline cursor-pointer"
                          >
                            {emp.name}
                          </button>
                          {idx < item.exampleEmployers.length - 1 && <span>·</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  {/* Eligibility Caution + Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{item.role.eligibilityCaution}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/career-directory/roles/${item.role.slug}`)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B2A5B] dark:text-sky-300 hover:underline cursor-pointer"
                      >
                        <span>Full Role Guide</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/jobs?q=${encodeURIComponent(item.role.title)}`)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#14A3A0] hover:underline cursor-pointer"
                      >
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>Live Jobs</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
