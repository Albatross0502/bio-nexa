import React, { useState, useEffect, useCallback } from 'react';
import {
  Compass,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Briefcase,
  Building2,
  GraduationCap,
  BookOpen,
  FlaskConical,
  Layers,
  ShieldCheck,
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
import {
  CAREER_DOMAIN_PATHWAYS,
  CAREER_PATHWAYS_DISCLAIMER,
} from '../../data/careerPathwaysData';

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

  const [activePathwayId, setActivePathwayId] = useState<string>(CAREER_DOMAIN_PATHWAYS[0].id);
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<CareerExplorerMatch[]>([]);
  const [matchedQual, setMatchedQual] = useState<QualificationRecord | null>(null);
  const [totalEvaluated, setTotalEvaluated] = useState<number>(204);
  const selectedPathway =
    CAREER_DOMAIN_PATHWAYS.find((p) => p.id === activePathwayId) || CAREER_DOMAIN_PATHWAYS[0];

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
          <span>Interactive Career Explorer · 10 Biotechnology Domains &amp; Role Matcher</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2A5B] dark:text-white tracking-tight">
          Biotechnology Career Explorer
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Explore 10 core biotechnology career domains — from R&amp;D, Pharma, and Diagnostics to Bioinformatics, Agriculture, Government Labs, and Clinical Research — or use the interactive matcher below to map your qualification and skills to 204 documented roles.
        </p>
      </header>

      {/* Phase 7: 10 Biotechnology Career Domain Pathways */}
      <section aria-label="10 Biotechnology Career Domains" className="space-y-5" data-testid="career-domain-pathways">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0B2A5B] dark:text-white tracking-tight">
              10 Core Biotechnology Career Pathways
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Select any domain to inspect required qualifications, essential skills, recommended courses, live job searches, higher education routes, and research pathways.
            </p>
          </div>
        </div>

        {/* 10 Domain Selector Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {CAREER_DOMAIN_PATHWAYS.map((pathway, idx) => {
            const isActive = pathway.id === selectedPathway.id;
            return (
              <button
                key={pathway.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActivePathwayId(pathway.id)}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer space-y-1 ${
                  isActive
                    ? 'bg-[#071D38] text-white border-[#071D38] shadow-sm dark:bg-[#12385A] dark:border-[#26B7A5]'
                    : 'bg-white dark:bg-[#0D1B2E] text-[#071D38] dark:text-slate-100 border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5]'
                }`}
              >
                <div className={`text-[10px] font-mono font-bold ${isActive ? 'text-[#66DCCB]' : 'text-[#0F7A6E] dark:text-[#66DCCB]'}`}>
                  {String(idx + 1).padStart(2, '0')} · PATHWAY
                </div>
                <div className="text-xs sm:text-sm font-bold leading-snug">{pathway.domain}</div>
              </button>
            );
          })}
        </div>

        {/* Active Pathway Detail Card */}
        <article className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-6 sm:p-7 shadow-[0_1px_2px_rgba(7,29,56,0.04)] space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-[#E3EAF1] dark:border-[#1E334D] pb-5">
            <div className="space-y-1.5 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Career Domain Guide</span>
              </span>
              <h3 className="text-2xl font-extrabold text-[#071D38] dark:text-white tracking-tight">
                {selectedPathway.domain}
              </h3>
              <p className="text-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
                {selectedPathway.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate(`/jobs?q=${encodeURIComponent(selectedPathway.relevantJobTitles[0])}`)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Browse Related Jobs</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(`/courses?subject=${encodeURIComponent(selectedPathway.recommendedCourses[0])}`)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-slate-100 hover:border-[#0F7A6E] text-xs font-bold transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#0F7A6E]" />
                <span>Start Recommended Course</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {/* Qualifications */}
            <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-2">
              <div className="font-bold text-[#071D38] dark:text-white flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
                <span>Required Qualifications</span>
              </div>
              <ul className="space-y-1.5 text-[#47586E] dark:text-slate-300">
                {selectedPathway.requiredQualifications.map((q) => (
                  <li key={q} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0F7A6E] shrink-0 mt-0.5" />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Essential Skills */}
            <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-2">
              <div className="font-bold text-[#071D38] dark:text-white flex items-center gap-1.5">
                <FlaskConical className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
                <span>Essential Skills</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedPathway.essentialSkills.map((sk) => (
                  <span
                    key={sk}
                    className="px-2.5 py-1 rounded-md bg-white dark:bg-[#0D1B2E] border border-[#CBD8E4] dark:border-[#2B4566] text-[#13243B] dark:text-slate-200 font-medium"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            {/* Relevant Job Titles (Deep-linked to Jobs) */}
            <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-2">
              <div className="font-bold text-[#071D38] dark:text-white flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
                <span>Relevant Job Titles</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedPathway.relevantJobTitles.map((title) => (
                  <button
                    key={title}
                    type="button"
                    onClick={() => navigate(`/jobs?q=${encodeURIComponent(title)}`)}
                    className="px-2.5 py-1 rounded-md bg-[#E6F6F3] dark:bg-teal-950/60 border border-[#BDE7DF] dark:border-teal-800 text-[#0F514A] dark:text-[#66DCCB] font-semibold hover:bg-[#0F7A6E] hover:text-white transition-colors cursor-pointer"
                  >
                    {title} &rarr;
                  </button>
                ))}
              </div>
            </div>

            {/* Recommended Courses (Deep-linked to 15-course library) */}
            <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-2">
              <div className="font-bold text-[#071D38] dark:text-white flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#0F7A6E]" aria-hidden="true" />
                <span>Recommended Video Courses</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedPathway.recommendedCourses.map((courseName) => (
                  <button
                    key={courseName}
                    type="button"
                    onClick={() => navigate(`/courses?subject=${encodeURIComponent(courseName)}`)}
                    className="px-2.5 py-1 rounded-md bg-[#EDF6FF] dark:bg-sky-950/60 border border-[#CFE5FC] dark:border-sky-800 text-[#071D38] dark:text-sky-200 font-semibold hover:bg-[#071D38] hover:text-white transition-colors cursor-pointer"
                  >
                    {courseName} &rarr;
                  </button>
                ))}
              </div>
            </div>

            {/* Higher Education & Research Pathways */}
            <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-2">
              <div className="font-bold text-[#071D38] dark:text-white">
                Higher Education &amp; Research Pathways
              </div>
              <ul className="space-y-1 text-[#47586E] dark:text-slate-300 list-disc pl-4">
                {selectedPathway.higherEducationOptions.map((opt) => (
                  <li key={opt}>{opt}</li>
                ))}
                {selectedPathway.researchPathways.slice(0, 2).map((rp) => (
                  <li key={rp}>{rp}</li>
                ))}
              </ul>
            </div>

            {/* Industry Applications */}
            <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] space-y-2">
              <div className="font-bold text-[#071D38] dark:text-white">
                Industry &amp; Real-World Applications
              </div>
              <ul className="space-y-1 text-[#47586E] dark:text-slate-300 list-disc pl-4">
                {selectedPathway.industryApplications.map((app) => (
                  <li key={app}>{app}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E3EAF1] dark:border-[#1E334D] flex items-start gap-2 text-[11px] text-[#5A6B82] dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#0F7A6E] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{CAREER_PATHWAYS_DISCLAIMER}</span>
          </div>
        </article>
      </section>

      <div className="pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D]">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0B2A5B] dark:text-white tracking-tight mb-1">
          Interactive Qualification &amp; Skill Role Matcher (204 Roles)
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6">
          Combine your degree, preferred work style, and technical skills to inspect specific biotechnology roles and example employers.
        </p>
      </div>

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
