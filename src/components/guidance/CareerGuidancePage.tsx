import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  CheckSquare,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  HelpCircle,
  Info,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ACADEMIC_PHD_CAREER_STAGES,
  JOB_DIRECTORY_SOURCE_META,
  QUALIFICATION_CAREER_MAP,
  SPECIALIST_RESEARCH_JOB_BOARDS,
} from '../../data/biotechJobDirectoryPdf';
import {
  APPLICATION_PORTALS_DIRECTORY,
  DOCUMENTS_TO_PREPARE,
  INDIA_APPLICATION_STRATEGIES,
  TECHNICAL_REVIEW_CONCEPTS,
  computeChecklistProgress,
  matchCandidateToDirectoryRoles,
  matchCandidateToJobs,
} from '../../data/careerGuidancePdf';
import { STATIC_ROLES } from '../../services/careerDirectory/careerDirectoryEngine';
import { Button, Card, CountryFlagBadge, SearchField } from '../ui';

type GuideTab = 'strategy' | 'roadmap' | 'cv' | 'matcher' | 'interview';

const DOCS_STORAGE_KEY = 'bioinexa_career_docs_checklist_v1';

const GUIDE_TABS: ReadonlyArray<{
  id: GuideTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'strategy', label: 'Application Strategy & Portals', icon: Compass },
  { id: 'roadmap', label: 'Roadmaps & Ph.D. Track', icon: GraduationCap },
  { id: 'cv', label: 'Scientific CV Builder', icon: FileText },
  { id: 'matcher', label: 'Eligibility & Role Matcher', icon: Sparkles },
  { id: 'interview', label: 'Technical Concept Review', icon: HelpCircle },
];

const SUGGESTED_TECH_SKILLS: readonly string[] = [
  'PCR',
  'Cell culture',
  'Fermentation',
  'HPLC',
  'GMP',
  'Bioinformatics',
  'NGS',
  'Python',
  'ICH-GCP',
  'Regulatory',
];

const WET_LAB_CHIPS = [
  'PCR / qPCR',
  'Molecular cloning',
  'DNA / RNA extraction',
  'ELISA',
  'Western blot',
  'Mammalian cell culture',
  'Aseptic technique',
  'Fermentation / bioreactors',
  'HPLC / chromatography',
];

const DRY_LAB_CHIPS = [
  'Python / Biopython',
  'R / Bioconductor',
  'Linux & Bash',
  'NGS / RNA-seq pipelines',
  'NCBI BLAST / alignment',
  'SQL & data analysis',
  'ICH-GCP / clinical data tools',
];

export const CareerGuidancePage: React.FC = () => {
  const { jobs, navigate, currentPath, studentUser, addToast } = useApp();

  const [activeTab, setActiveTab] = useState<GuideTab>('strategy');
  const [copiedPhrase, setCopiedPhrase] = useState<string | null>(null);

  // Interactive 6-item Document Preparation Checklist (PDF p. 10)
  const [checkedDocs, setCheckedDocs] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(DOCS_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(checkedDocs));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedDocs]);

  // Sync ?tab= query param
  useEffect(() => {
    const qIndex = currentPath.indexOf('?');
    if (qIndex === -1) return;
    const sp = new URLSearchParams(currentPath.slice(qIndex + 1));
    const tabParam = sp.get('tab');
    if (
      tabParam === 'strategy' ||
      tabParam === 'roadmap' ||
      tabParam === 'cv' ||
      tabParam === 'matcher' ||
      tabParam === 'interview'
    ) {
      setActiveTab(tabParam);
    }
  }, [currentPath]);

  // Clean Scientific CV Builder State (zero fabricated defaults)
  const [cvName, setCvName] = useState(() => studentUser?.fullName || '');
  const [cvEmail, setCvEmail] = useState(() => studentUser?.email || '');
  const [cvPhone, setCvPhone] = useState('');
  const [cvLocation, setCvLocation] = useState(() => studentUser?.location || '');
  const [cvDegree, setCvDegree] = useState(() => studentUser?.degreeTitle || '');
  const [cvInstitute, setCvInstitute] = useState(() => studentUser?.institution || '');
  const [cvPeriod, setCvPeriod] = useState('');
  const [cvGpa, setCvGpa] = useState('');
  const [cvWetLab, setCvWetLab] = useState('');
  const [cvDryLab, setCvDryLab] = useState('');
  const [cvPublications, setCvPublications] = useState('');

  // Transparent Deterministic Eligibility & Role Matcher State
  const [matcherDegree, setMatcherDegree] = useState<'btech' | 'msc' | 'phd'>('msc');
  const [matcherSkill, setMatcherSkill] = useState('Fermentation');

  const docProgress = useMemo(
    () => computeChecklistProgress(checkedDocs, DOCUMENTS_TO_PREPARE.length),
    [checkedDocs]
  );

  const matchedLiveJobs = useMemo(
    () => matchCandidateToJobs(jobs, { degreeTier: matcherDegree, skillKeyword: matcherSkill }),
    [jobs, matcherDegree, matcherSkill]
  );

  const matchedDirectoryRoles = useMemo(
    () =>
      matchCandidateToDirectoryRoles(STATIC_ROLES, {
        degreeTier: matcherDegree,
        skillKeyword: matcherSkill,
        limit: 9,
      }),
    [matcherDegree, matcherSkill]
  );

  const toggleDocCheck = (docId: string) => {
    setCheckedDocs((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const handleCopyPhrase = async (phrase: string) => {
    try {
      await navigator.clipboard.writeText(phrase);
      setCopiedPhrase(phrase);
      addToast(`Copied search phrase: "${phrase}"`, 'success');
      window.setTimeout(() => setCopiedPhrase((curr) => (curr === phrase ? null : curr)), 1800);
    } catch {
      addToast(`Search phrase: "${phrase}"`, 'info');
    }
  };

  const appendChipToField = (
    current: string,
    chip: string,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const clean = current.trim();
    if (!clean) {
      setter(chip);
      return;
    }
    if (clean.toLowerCase().includes(chip.toLowerCase())) return;
    setter(`${clean}, ${chip}`);
  };

  const clearCvFields = () => {
    setCvName('');
    setCvEmail('');
    setCvPhone('');
    setCvLocation('');
    setCvDegree('');
    setCvInstitute('');
    setCvPeriod('');
    setCvGpa('');
    setCvWetLab('');
    setCvDryLab('');
    setCvPublications('');
  };

  return (
    <div className="min-h-screen bg-[#F7FAFD] dark:bg-[#07111F] transition-colors">
      {/* Header Banner */}
      <section className="bg-[#071D38] text-white border-b border-[#12385A]">
        <div className="bio-container py-10 sm:py-12 space-y-5">
          <div className="max-w-3xl space-y-2.5">
            <p className="text-sm sm:text-xs font-bold uppercase tracking-widest text-[#66DCCB]">
              BIO-INEXA Career Guide · India &amp; Global Pathways
            </p>
            <h1 className="bio-h1-page text-white">
              Biotechnology Career Guide, Application Strategy &amp; CV Tools
            </h1>
            <p className="bio-body text-slate-300">
              Degree-wise application strategy for candidates from India, document checklists, verified research job boards, role matching, and a print-ready Scientific CV builder.
            </p>
          </div>

          {/* Connected Platform Guides */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/salary-guide')}
              className="text-left min-h-[56px] p-3.5 rounded-xl bg-[#0D284B] hover:bg-[#12385A] border border-[#244E78] transition-colors flex items-center justify-between gap-2 cursor-pointer"
            >
              <div>
                <div className="text-sm font-bold text-white flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#66DCCB]" aria-hidden="true" />
                  <span>India &amp; Global Salary Guide</span>
                </div>
                <div className="text-sm sm:text-xs text-slate-300 mt-0.5">15-country bands &amp; visa checks</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#66DCCB] shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/skills-preparation')}
              className="text-left min-h-[56px] p-3.5 rounded-xl bg-[#0D284B] hover:bg-[#12385A] border border-[#244E78] transition-colors flex items-center justify-between gap-2 cursor-pointer"
            >
              <div>
                <div className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-[#66DCCB]" aria-hidden="true" />
                  <span>Skills &amp; Exam Prep</span>
                </div>
                <div className="text-sm sm:text-xs text-slate-300 mt-0.5">6 employability tracks &amp; tests</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#66DCCB] shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/international-directory')}
              className="text-left min-h-[56px] p-3.5 rounded-xl bg-[#0D284B] hover:bg-[#12385A] border border-[#244E78] transition-colors flex items-center justify-between gap-2 cursor-pointer"
            >
              <div>
                <div className="text-sm font-bold text-white">15-Country Directory</div>
                <div className="text-sm sm:text-xs text-slate-300 mt-0.5">India, US, UK, Germany +11 hubs</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#66DCCB] shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/scholarships/guidance')}
              className="text-left min-h-[56px] p-3.5 rounded-xl bg-[#0D284B] hover:bg-[#12385A] border border-[#244E78] transition-colors flex items-center justify-between gap-2 cursor-pointer"
            >
              <div>
                <div className="text-sm font-bold text-white">2028 Scholarship Checklist</div>
                <div className="text-sm sm:text-xs text-slate-300 mt-0.5">Higher education &amp; fellowships</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#66DCCB] shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="bio-container py-8 space-y-8">
        {/* Section Tabs */}
        <nav
          aria-label="Career Guide sections"
          className="flex flex-wrap gap-2 pb-2 border-b border-[#E3EAF1] dark:border-[#1E334D]"
        >
          {GUIDE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-[15px] sm:text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#071D38] text-white dark:bg-[#0F7A6E] shadow-xs'
                    : 'bg-white dark:bg-[#0D1B2E] text-[#13243B] dark:text-slate-200 border border-[#CBD8E4] dark:border-[#1E334D] hover:border-[#26B7A5]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* ================================================================ */}
        {/* TAB 1: APPLICATION STRATEGY, DOCUMENTS, SEARCH PHRASES & PORTALS */}
        {/* ================================================================ */}
        {activeTab === 'strategy' && (
          <div className="space-y-10">
            {/* Reference Source Notice */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F0F6FA] dark:bg-[#0D1B2E] border border-[#CFE5FC] dark:border-[#1D3E66] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <div className="text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB] flex items-center gap-1.5">
                  <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Application Strategy for Candidates from India · PDF Reference (Pages 9–10)</span>
                </div>
                <p className="bio-body-sm text-[#47586E] dark:text-slate-300">
                  Target roles aligned to your exact degree and documented instruments, then verify live vacancies on official employer career pages.
                </p>
              </div>
              <a
                href={JOB_DIRECTORY_SOURCE_META.pdfAssetPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#12243B] border border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#26B7A5] text-sm font-semibold text-[#071D38] dark:text-white shrink-0"
              >
                <Download className="w-4 h-4 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
                <span>Open 15-Page Directory PDF</span>
              </a>
            </div>

            {/* 1A. Qualification Application Strategy & Copyable Search Phrases */}
            <section className="space-y-4">
              <div>
                <h2 className="bio-h2 text-[#071D38] dark:text-white">
                  Application Strategy &amp; Search Phrases by Qualification
                </h2>
                <p className="bio-body-sm text-[#5A6B82] dark:text-slate-400 mt-1">
                  Copy any role-specific query or launch a live employer search directly inside BIO-INEXA.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {INDIA_APPLICATION_STRATEGIES.map((track) => (
                  <Card key={track.id} padding="default" className="flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <h3 className="bio-card-title text-[#071D38] dark:text-white">
                        {track.qualificationLabel}
                      </h3>
                      <p className="bio-card-desc text-[#47586E] dark:text-slate-300 leading-relaxed">
                        {track.strategySummary}
                      </p>

                      <div className="pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D] space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
                          Recommended Search Phrases ({track.searchPhrases.length})
                        </div>
                        <div className="space-y-2">
                          {track.searchPhrases.map((phrase) => {
                            const isCopied = copiedPhrase === phrase;
                            return (
                              <div
                                key={phrase}
                                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D]"
                              >
                                <span className="text-sm font-medium text-[#071D38] dark:text-slate-100">
                                  {phrase}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleCopyPhrase(phrase)}
                                    aria-label={`Copy ${phrase}`}
                                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#0D1B2E] text-[#5A6B82] dark:text-slate-300 hover:border-[#26B7A5] cursor-pointer"
                                    title="Copy search phrase"
                                  >
                                    {isCopied ? (
                                      <Check className="w-3.5 h-3.5 text-[#0F7A6E]" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      navigate(`/live-job-portal?q=${encodeURIComponent(phrase)}`)
                                    }
                                    aria-label={`Search ${phrase} in Live Job Portal`}
                                    className="min-h-[36px] px-2.5 rounded-lg bg-[#071D38] hover:bg-[#12385A] dark:bg-[#0F7A6E] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Search className="w-3 h-3" aria-hidden="true" />
                                    <span>Find</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            {/* 1B. Documents to Prepare (Interactive 6-Item Checklist) */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="bio-h2 text-[#071D38] dark:text-white">
                    Documents to Prepare Before Applying
                  </h2>
                  <p className="bio-body-sm text-[#5A6B82] dark:text-slate-400 mt-1">
                    Track your application readiness across domestic and international submissions (saved in your browser).
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono tabular-nums text-sm font-bold text-[#0F7A6E] dark:text-[#66DCCB]">
                    {docProgress.completed} / {docProgress.total} ready ({docProgress.percentage}%)
                  </span>
                  {checkedDocs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCheckedDocs([])}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] text-sm font-semibold text-[#5A6B82] dark:text-slate-300 hover:border-[#26B7A5] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2.5 rounded-full bg-[#E3EAF1] dark:bg-[#12243B] overflow-hidden">
                <div
                  className="h-full bg-[#0F7A6E] dark:bg-[#26B7A5] transition-all duration-300"
                  style={{ width: `${docProgress.percentage}%` }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DOCUMENTS_TO_PREPARE.map((item) => {
                  const checked = checkedDocs.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleDocCheck(item.id)}
                      aria-pressed={checked}
                      className={`text-left p-4 sm:p-5 rounded-2xl border transition-colors flex items-start gap-3.5 cursor-pointer ${
                        checked
                          ? 'bg-[#EBF9F5] dark:bg-[#0C292A] border-[#96DFD0] dark:border-[#18494A]'
                          : 'bg-white dark:bg-[#0D1B2E] border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5]'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare
                          className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="w-5 h-5 text-[#5A6B82] dark:text-slate-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div className="space-y-1">
                        <div className="bio-card-title text-[#071D38] dark:text-white">
                          {item.document}
                        </div>
                        <p className="bio-card-desc text-[#47586E] dark:text-slate-300">
                          {item.whatToInclude}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 1C. Application Portals & Employer Career Pages (9 Portals) */}
            <section className="space-y-4">
              <div>
                <h2 className="bio-h2 text-[#071D38] dark:text-white">
                  Official Application Portals &amp; Employer Career Pages
                </h2>
                <p className="bio-body-sm text-[#5A6B82] dark:text-slate-400 mt-1">
                  Use general job boards for discovery, then verify closing date, location, salary, and visa/work-permit terms on the employer or institute careers page.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {APPLICATION_PORTALS_DIRECTORY.map((portal) => (
                  <Card key={portal.id} padding="compact" className="flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <h3 className="bio-card-title text-[#071D38] dark:text-white">{portal.portal}</h3>
                      <p className="bio-card-desc text-[#47586E] dark:text-slate-300">{portal.bestUse}</p>
                    </div>
                    <div className="pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                      {portal.url ? (
                        <a
                          href={portal.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline"
                        >
                          <span>{portal.urlLabel}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate('/companies')}
                          className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-semibold text-[#071D38] dark:text-sky-300 hover:underline cursor-pointer"
                        >
                          <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Browse 331 Companies &amp; Institutes</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2: CAREER ROADMAPS & PH.D. / POSTDOC RESEARCH TRACK          */}
        {/* ================================================================ */}
        {activeTab === 'roadmap' && (
          <div className="space-y-10">
            {/* Degree-to-Career Progression Tracks */}
            <section className="space-y-4">
              <div>
                <h2 className="bio-h2 text-[#071D38] dark:text-white">
                  Qualification-to-Career Progression Pathways
                </h2>
                <p className="bio-body-sm text-[#5A6B82] dark:text-slate-400 mt-1">
                  Typical entry roles and career progression paths from the BIO-INEXA Biotechnology Career Directory. Degrees reflect common hiring patterns rather than universal legal limits.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {QUALIFICATION_CAREER_MAP.map((track) => (
                  <Card key={track.id} padding="default" className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
                        Qualification Track
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('/jobs?tab=directory')}
                        className="text-sm font-semibold text-[#071D38] dark:text-sky-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>View Job Families</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <h3 className="bio-h3 text-[#071D38] dark:text-white">{track.qualification}</h3>
                    <div className="space-y-3 text-sm sm:text-[15px]">
                      <div>
                        <div className="font-bold text-[#071D38] dark:text-slate-100 mb-1">
                          Common Entry Roles
                        </div>
                        <p className="text-[#47586E] dark:text-slate-300 leading-relaxed">
                          {track.commonEntryRoles.join(' · ')}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D]">
                        <div className="font-bold text-[#071D38] dark:text-slate-100 mb-1">
                          Typical Progression
                        </div>
                        <p className="text-[#47586E] dark:text-slate-300 leading-relaxed">
                          {track.typicalProgression.join(' → ')}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            {/* Ph.D., Postdoctoral & Academic Research Careers (PDF Page 9) */}
            <section className="space-y-4">
              <div>
                <h2 className="bio-h2 text-[#071D38] dark:text-white">
                  Ph.D., Postdoctoral &amp; Academic Research Careers
                </h2>
                <p className="bio-body-sm text-[#5A6B82] dark:text-slate-400 mt-1">
                  Independent academic leadership and discovery platforms typically require doctoral and postdoctoral training, alongside specialist global research boards.
                </p>
              </div>

              <div className="bio-table-wrap border border-[#E3EAF1] dark:border-[#1E334D] rounded-2xl bg-white dark:bg-[#0D1B2E]">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E3EAF1] dark:border-[#1E334D] bg-[#F7FAFD] dark:bg-[#12243B] text-[#47586E] dark:text-slate-300">
                      <th className="py-3 px-4 font-bold">Career Stage</th>
                      <th className="py-3 px-4 font-bold">Common Titles</th>
                      <th className="py-3 px-4 font-bold">Where to Look</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAF1] dark:divide-[#1E334D]">
                    {ACADEMIC_PHD_CAREER_STAGES.map((stage) => (
                      <tr key={stage.id} className="align-top">
                        <td className="py-3 px-4 font-bold text-[#071D38] dark:text-white sm:whitespace-nowrap">
                          {stage.careerStage}
                        </td>
                        <td className="py-3 px-4 text-[#13243B] dark:text-slate-200">
                          {stage.commonTitles}
                        </td>
                        <td className="py-3 px-4 text-[#47586E] dark:text-slate-300">
                          {stage.whereToLook}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Country Hubs Quick Flag Strip for Research Destinations */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  <CountryFlagBadge country="India" compact />
                  <CountryFlagBadge country="USA" compact />
                  <CountryFlagBadge country="UK" compact />
                  <CountryFlagBadge country="Germany" compact />
                  <CountryFlagBadge country="Switzerland" compact />
                  <CountryFlagBadge country="Singapore" compact />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/international-directory')}
                >
                  Explore All 15 Country Profiles
                </Button>
              </div>

              {/* 6 Specialist Research Job Boards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {SPECIALIST_RESEARCH_JOB_BOARDS.map((board) => (
                  <a
                    key={board.id}
                    href={board.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="bio-card-title text-[#071D38] dark:text-white">{board.name}</span>
                      <ExternalLink className="w-4 h-4 text-[#5A6B82] shrink-0 mt-1" aria-hidden="true" />
                    </div>
                    <p className="bio-card-desc text-[#47586E] dark:text-slate-300">{board.bestUse}</p>
                    <span className="text-xs font-mono text-[#0F7A6E] dark:text-[#66DCCB]">
                      {board.displayUrl}
                    </span>
                  </a>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: SCIENTIFIC CV BUILDER (ZERO DUMMY DATA)                   */}
        {/* ================================================================ */}
        {activeTab === 'cv' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Editor (5 cols) */}
            <Card padding="default" className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#E3EAF1] dark:border-[#1E334D] pb-3">
                <div>
                  <h2 className="bio-card-title text-[#071D38] dark:text-white">
                    Scientific CV Details
                  </h2>
                  <p className="text-sm text-[#5A6B82] dark:text-slate-400">
                    Keep entry industry CVs to 1–2 pages highlighting instruments, methods, and project outcomes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearCvFields}
                  className="min-h-[38px] px-2.5 py-1 rounded-lg border border-[#CBD8E4] dark:border-[#2B4566] text-xs font-semibold text-[#5A6B82] dark:text-slate-300 hover:border-[#26B7A5] shrink-0 cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-3.5 text-sm">
                <div>
                  <label htmlFor="cv-name" className="block font-semibold text-[#13243B] dark:text-slate-200 mb-1">
                    Full Name
                  </label>
                  <input
                    id="cv-name"
                    type="text"
                    value={cvName}
                    onChange={(e) => setCvName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cv-email" className="block font-semibold text-[#13243B] dark:text-slate-200 mb-1">
                      Email
                    </label>
                    <input
                      id="cv-email"
                      type="email"
                      value={cvEmail}
                      onChange={(e) => setCvEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="cv-phone" className="block font-semibold text-[#13243B] dark:text-slate-200 mb-1">
                      Phone / ORCID (Optional)
                    </label>
                    <input
                      id="cv-phone"
                      type="text"
                      value={cvPhone}
                      onChange={(e) => setCvPhone(e.target.value)}
                      placeholder="Optional contact or ORCID"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cv-location" className="block font-semibold text-[#13243B] dark:text-slate-200 mb-1">
                    City &amp; Country
                  </label>
                  <input
                    id="cv-location"
                    type="text"
                    value={cvLocation}
                    onChange={(e) => setCvLocation(e.target.value)}
                    placeholder="e.g., Bengaluru, India"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cv-degree" className="block font-semibold text-[#13243B] dark:text-slate-200 mb-1">
                      Academic Degree
                    </label>
                    <input
                      id="cv-degree"
                      type="text"
                      value={cvDegree}
                      onChange={(e) => setCvDegree(e.target.value)}
                      placeholder="e.g., M.Sc. Biotechnology"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="cv-period" className="block font-semibold text-[#13243B] dark:text-slate-200 mb-1">
                      Years
                    </label>
                    <input
                      id="cv-period"
                      type="text"
                      value={cvPeriod}
                      onChange={(e) => setCvPeriod(e.target.value)}
                      placeholder="e.g., 2024 – 2026"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cv-institute" className="block font-semibold text-[#13243B] dark:text-slate-200 mb-1">
                    University / Institute &amp; Grade
                  </label>
                  <input
                    id="cv-institute"
                    type="text"
                    value={cvInstitute}
                    onChange={(e) => setCvInstitute(e.target.value)}
                    placeholder="Department and university name"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white mb-2"
                  />
                  <input
                    id="cv-gpa"
                    type="text"
                    aria-label="Academic score or CGPA"
                    value={cvGpa}
                    onChange={(e) => setCvGpa(e.target.value)}
                    placeholder="Grade / CGPA / classification (optional)"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white"
                  />
                </div>

                <div>
                  <label htmlFor="cv-wetlab" className="block font-semibold text-[#13243B] dark:text-slate-200 mb-1">
                    Wet-Lab &amp; Analytical Methods
                  </label>
                  <textarea
                    id="cv-wetlab"
                    rows={3}
                    value={cvWetLab}
                    onChange={(e) => setCvWetLab(e.target.value)}
                    placeholder="Add instruments, assays, GMP/GLP, or bioprocess techniques you performed..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {WET_LAB_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => appendChipToField(cvWetLab, chip, setCvWetLab)}
                        className="px-2.5 py-1 rounded-lg bg-[#F0F6FA] dark:bg-[#12243B] hover:bg-[#E3EAF1] text-xs font-medium text-[#071D38] dark:text-slate-200 border border-[#CBD8E4] dark:border-[#2B4566] cursor-pointer"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="cv-drylab" className="block font-semibold text-[#13243B] dark:text-slate-200 mb-1">
                    Bioinformatics, Software &amp; Compliance Tools
                  </label>
                  <textarea
                    id="cv-drylab"
                    rows={3}
                    value={cvDryLab}
                    onChange={(e) => setCvDryLab(e.target.value)}
                    placeholder="Add Python/R, Linux, NGS workflows, GitHub portfolio links, or ICH-GCP skills..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {DRY_LAB_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => appendChipToField(cvDryLab, chip, setCvDryLab)}
                        className="px-2.5 py-1 rounded-lg bg-[#F0F6FA] dark:bg-[#12243B] hover:bg-[#E3EAF1] text-xs font-medium text-[#071D38] dark:text-slate-200 border border-[#CBD8E4] dark:border-[#2B4566] cursor-pointer"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="cv-pubs" className="block font-semibold text-[#13243B] dark:text-slate-200 mb-1">
                    Research Projects, Thesis &amp; Posters
                  </label>
                  <textarea
                    id="cv-pubs"
                    rows={3}
                    value={cvPublications}
                    onChange={(e) => setCvPublications(e.target.value)}
                    placeholder="Include short non-confidential project outcomes, dissertation topic, or conference posters..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-[#071D38] dark:text-white"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="button"
                  variant="navy"
                  size="md"
                  onClick={() => window.print()}
                  leadingIcon={<Printer className="w-4 h-4" />}
                  className="w-full min-h-[46px]"
                >
                  Print or Save as PDF (A4 Format)
                </Button>
              </div>
            </Card>

            {/* Live A4 CV Preview (7 cols) */}
            <div className="lg:col-span-7 bg-white dark:bg-[#0D1B2E] p-6 sm:p-8 rounded-2xl border border-[#CBD8E4] dark:border-[#1E334D] shadow-sm space-y-6 text-[#071D38] dark:text-slate-100">
              <div className="border-b-2 border-[#071D38] dark:border-slate-300 pb-4 text-center space-y-1.5">
                <h3 className="text-2xl font-bold tracking-tight uppercase text-[#071D38] dark:text-white">
                  {cvName.trim() || 'Your Full Name'}
                </h3>
                <div className="text-sm text-[#5A6B82] dark:text-slate-300 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                  <span>{cvEmail.trim() || 'email@example.com'}</span>
                  {cvPhone.trim() && (
                    <>
                      <span>·</span>
                      <span>{cvPhone.trim()}</span>
                    </>
                  )}
                  {cvLocation.trim() && (
                    <>
                      <span>·</span>
                      <span>{cvLocation.trim()}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB] border-b border-[#E3EAF1] dark:border-[#1E334D] pb-1">
                  Academic Background
                </h4>
                <div className="text-sm space-y-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 font-bold text-[#071D38] dark:text-white">
                    <span>{cvDegree.trim() || 'Degree & Biotechnology Specialisation'}</span>
                    {cvPeriod.trim() && (
                      <span className="font-mono tabular-nums text-xs text-[#5A6B82] dark:text-slate-400">
                        {cvPeriod.trim()}
                      </span>
                    )}
                  </div>
                  <div className="text-[#47586E] dark:text-slate-300">
                    {cvInstitute.trim() || 'University / Research Institute'}
                  </div>
                  {cvGpa.trim() && (
                    <div className="font-mono tabular-nums text-xs text-[#5A6B82] dark:text-slate-400 pt-0.5">
                      {cvGpa.trim()}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB] border-b border-[#E3EAF1] dark:border-[#1E334D] pb-1">
                  Wet-Lab Techniques &amp; Instrumentation
                </h4>
                <p className="text-sm text-[#13243B] dark:text-slate-200 leading-relaxed">
                  {cvWetLab.trim() ||
                    'Select quick chips on the left or type your verified laboratory methods, instruments, and aseptic practices.'}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB] border-b border-[#E3EAF1] dark:border-[#1E334D] pb-1">
                  Computational Biology, Data &amp; Regulatory Tools
                </h4>
                <p className="text-sm text-[#13243B] dark:text-slate-200 leading-relaxed">
                  {cvDryLab.trim() ||
                    'Include Python/R scripts, NGS workflows, GitHub repository links, statistical analysis, or GMP/ICH-GCP documentation skills.'}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB] border-b border-[#E3EAF1] dark:border-[#1E334D] pb-1">
                  Projects, Dissertation &amp; Scientific Outputs
                </h4>
                <p className="text-sm text-[#13243B] dark:text-slate-200 leading-relaxed">
                  {cvPublications.trim() ||
                    'Summarise dissertation findings, quantified project contributions, posters, or peer-reviewed articles without confidential data.'}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E3EAF1] dark:border-[#1E334D] text-xs text-[#5A6B82] dark:text-slate-400 text-center font-mono">
                Scientific CV Draft · Formatted with BIO-INEXA Career Guide
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 4: DETERMINISTIC ELIGIBILITY & ROLE MATCHER                  */}
        {/* ================================================================ */}
        {activeTab === 'matcher' && (
          <div className="space-y-8">
            <Card padding="default" className="space-y-5">
              <div>
                <h2 className="bio-h2 text-[#071D38] dark:text-white">
                  Transparent Degree &amp; Skill Opportunity Matcher
                </h2>
                <p className="bio-body-sm text-[#5A6B82] dark:text-slate-400 mt-1">
                  Matches your degree level and laboratory technique directly against verified live BIO-INEXA vacancies and 204 documented Career Directory roles—showing exact matched criteria rather than artificial scores.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="matcher-degree"
                    className="block text-sm font-semibold text-[#13243B] dark:text-slate-200 mb-1.5"
                  >
                    Your Qualification Level
                  </label>
                  <select
                    id="matcher-degree"
                    value={matcherDegree}
                    onChange={(e) => setMatcherDegree(e.target.value as 'btech' | 'msc' | 'phd')}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-[#F7FAFD] dark:bg-[#12243B] text-base sm:text-sm font-medium text-[#071D38] dark:text-white"
                  >
                    <option value="btech">B.Tech / B.Sc. Biotechnology &amp; Life Sciences</option>
                    <option value="msc">M.Sc. / M.Tech Biotechnology</option>
                    <option value="phd">Ph.D. / Postdoctoral Researcher</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="matcher-skill"
                    className="block text-sm font-semibold text-[#13243B] dark:text-slate-200 mb-1.5"
                  >
                    Technical Method / Domain Keyword
                  </label>
                  <SearchField
                    id="matcher-skill"
                    value={matcherSkill}
                    onChange={setMatcherSkill}
                    placeholder="e.g., Fermentation, PCR, HPLC, Bioinformatics, GMP..."
                    ariaLabel="Filter matched roles by skill or technique"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5A6B82] dark:text-slate-400 mr-1">
                  Quick Skill Filters:
                </span>
                {SUGGESTED_TECH_SKILLS.map((sk) => {
                  const active = matcherSkill.trim().toLowerCase() === sk.toLowerCase();
                  return (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => setMatcherSkill(sk)}
                      className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#071D38] text-white border-[#071D38] dark:bg-[#0F7A6E] dark:border-[#0F7A6E]'
                          : 'bg-[#F7FAFD] dark:bg-[#12243B] text-[#13243B] dark:text-slate-200 border-[#CBD8E4] dark:border-[#2B4566] hover:border-[#26B7A5]'
                      }`}
                    >
                      {sk}
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Matched Live Listings */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="bio-h3 text-[#071D38] dark:text-white">
                  Verified BIO-INEXA Listings Matching Criteria ({matchedLiveJobs.length})
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('/jobs')}
                  className="text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Open Full Jobs Board</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {matchedLiveJobs.length === 0 ? (
                <Card padding="default">
                  <p className="bio-body-sm text-[#5A6B82] dark:text-slate-300">
                    No active listings on the internal board matched both criteria right now. Check matching Career Directory role profiles below or run a live query on the{' '}
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/live-job-portal?q=${encodeURIComponent(matcherSkill || 'Biotechnology')}`)
                      }
                      className="font-semibold text-[#0F7A6E] dark:text-[#66DCCB] underline cursor-pointer"
                    >
                      Live Job Portal
                    </button>
                    .
                  </p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {matchedLiveJobs.map(({ job, matchedCriteria }) => (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => navigate(`/jobs/${job.id}`)}
                      className="w-full text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="space-y-1">
                        <div className="bio-card-title text-[#071D38] dark:text-white flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-[#0F7A6E] shrink-0" aria-hidden="true" />
                          <span>{job.title}</span>
                        </div>
                        <div className="text-sm text-[#5A6B82] dark:text-slate-300">
                          {job.company} · {job.location}
                          {job.salary ? (
                            <>
                              {' '}
                              · <span className="font-mono font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">{job.salary}</span>
                            </>
                          ) : null}
                        </div>
                        <div className="text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB] pt-0.5">
                          Matched: {matchedCriteria.join(' · ')}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#071D38] dark:text-sky-300 shrink-0">
                        <span>View Details</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Matched Reference Roles */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="bio-h3 text-[#071D38] dark:text-white">
                  Career Directory Role Profiles ({matchedDirectoryRoles.length})
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('/career-explorer')}
                  className="text-sm font-semibold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Full Career Explorer</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {matchedDirectoryRoles.map(({ role, matchedCriteria }) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => navigate(`/career-directory/roles/${role.slug}`)}
                    className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#26B7A5] transition-colors flex flex-col justify-between gap-3 cursor-pointer"
                  >
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#0F7A6E] dark:text-[#66DCCB]">
                        {role.jobFamily} · {role.workType}
                      </div>
                      <h4 className="bio-card-title text-[#071D38] dark:text-white">{role.title}</h4>
                      <p className="bio-card-desc text-[#47586E] dark:text-slate-300 line-clamp-2">
                        {role.workDescription}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[#E3EAF1] dark:border-[#1E334D] text-xs font-semibold text-[#071D38] dark:text-sky-300">
                      {matchedCriteria.join(' · ')}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 5: TECHNICAL CONCEPT REVIEW (INTERVIEW PREP)                 */}
        {/* ================================================================ */}
        {activeTab === 'interview' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="bio-h2 text-[#071D38] dark:text-white">
                  Technical Biotechnology Interview Concepts
                </h2>
                <p className="bio-body-sm text-[#5A6B82] dark:text-slate-400 mt-1">
                  Core principles frequently tested across wet-lab R&amp;D, downstream bioprocessing, molecular biology, and QC/QA compliance interviews.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => navigate('/exams')}
              >
                <BookOpen className="w-4 h-4 mr-1.5" aria-hidden="true" />
                CSIR NET &amp; GATE Mock Tests
              </Button>
            </div>

            <div className="space-y-4">
              {TECHNICAL_REVIEW_CONCEPTS.map((concept, idx) => (
                <Card key={concept.id} padding="default" className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
                    Topic {idx + 1} · {concept.domain}
                  </div>
                  <h3 className="bio-card-title text-[#071D38] dark:text-white">
                    {concept.question}
                  </h3>
                  <p className="bio-body-sm text-[#47586E] dark:text-slate-300 leading-relaxed">
                    <strong className="text-[#071D38] dark:text-white">Technical Principle: </strong>
                    {concept.technicalSummary}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
