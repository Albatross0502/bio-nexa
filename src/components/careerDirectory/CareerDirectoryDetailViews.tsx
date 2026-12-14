import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  Building2,
  Briefcase,
  CheckCircle2,
  AlertTriangle,
  Compass,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { careerDirectoryApi } from '../../services/careerDirectory/careerDirectoryApiClient';
import {
  applyDocumentSeo,
  buildCareerDirectoryDetailSeoMetadata,
} from '../../services/seo/seoManager';
import type {
  EmployerRecord,
  QualificationRecord,
  RoleRecord,
  SalaryRangeRecord,
  SectorRecord,
  SkillRecord,
  SourceRecord,
} from '../../types/careerDirectory';

/* ============================================================================
 * 1. EMPLOYER DETAIL VIEW (/career-directory/employers/:id)
 * ========================================================================== */
export const EmployerDetailView: React.FC<{ employerId: string }> = ({ employerId }) => {
  const { navigate } = useApp();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    employer: EmployerRecord;
    sector: SectorRecord | null;
    relatedRoles: RoleRecord[];
    sources: SourceRecord[];
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    careerDirectoryApi
      .getEmployerById(employerId)
      .then((res) => {
        if (mounted) setData(res);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [employerId]);

  useEffect(() => {
    if (!data?.employer) return;
    applyDocumentSeo(
      buildCareerDirectoryDetailSeoMetadata('employer', {
        slug: data.employer.slug,
        name: data.employer.name,
        subtitle: `${data.employer.headquarters}, ${data.employer.headquartersState}`,
        summary: data.employer.description,
      })
    );
  }, [data]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sm text-slate-500 dark:text-slate-400">
        Loading organization profile...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
        <h1 className="text-2xl font-bold text-[#0B2A5B] dark:text-white">Organization Not Found</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          The requested directory profile could not be found in the India Biotechnology Career Directory.
        </p>
        <button
          type="button"
          onClick={() => navigate('/career-directory/employers')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14A3A0] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Employers Directory</span>
        </button>
      </div>
    );
  }

  const { employer, sector, relatedRoles, sources } = data;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <button
        type="button"
        onClick={() => navigate('/career-directory/employers')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-[#0B2A5B] dark:hover:text-sky-300 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Employers Directory</span>
      </button>

      {/* Header */}
      <header className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-[#14A3A0]">{employer.category}</span>
          <span>·</span>
          {sector ? (
            <button
              type="button"
              onClick={() => navigate(`/career-directory/sectors/${sector.slug}`)}
              className="hover:text-[#0B2A5B] dark:hover:text-sky-300 underline decoration-slate-300 dark:decoration-slate-700 underline-offset-2 cursor-pointer"
            >
              {employer.sectorName}
            </button>
          ) : (
            <span>{employer.sectorName}</span>
          )}
          <span>·</span>
          <span className="text-emerald-700 dark:text-emerald-400 font-medium">{employer.verificationStatus}</span>
          <span>·</span>
          <span className="font-mono tabular-nums">Checked {employer.lastCheckedDate}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2A5B] dark:text-white tracking-tight">
          {employer.name}
        </h1>

        {employer.alternateNames.length > 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Also referenced as: {employer.alternateNames.join(' · ')}
          </p>
        )}

        <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          {employer.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={employer.officialWebsite}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B2A5B] hover:bg-blue-900 text-white rounded-lg transition-colors"
          >
            <span>Official Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          {employer.officialCareersUrl && (
            <a
              href={employer.officialCareersUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#14A3A0] text-[#0B2A5B] dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 rounded-lg transition-colors"
            >
              <span>Official Careers / Recruitment Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={() => navigate(`/jobs?q=${encodeURIComponent(employer.name)}`)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Check Live Jobs Portal</span>
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-3">
          <strong>Evergreen Directory Reference:</strong> This profile documents an established biotechnology or life-sciences organization in India. Listing in the Career Directory does not imply active vacancies — always confirm current openings on the official careers portal or the BIO-INEXA Live Jobs board.
        </p>
      </header>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Biotechnology Activities &amp; Focus
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {employer.biotechActivities.map((act, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#14A3A0] shrink-0 mt-0.5" />
                <span>{act}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Verified Indian Locations
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Headquarters: <strong className="text-slate-900 dark:text-white">{employer.headquarters}, {employer.headquartersState}</strong>
          </p>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
            {employer.verifiedLocations.map((loc, idx) => (
              <div key={idx} className="px-4 py-2.5 flex items-center justify-between gap-4 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                  <MapPin className="w-3.5 h-3.5 text-[#14A3A0] shrink-0" />
                  <span>{loc.city}, {loc.state}</span>
                </span>
                <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                  {loc.presenceType}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Common Job Families &amp; Qualifications
          </h2>
          <div className="text-sm text-slate-700 dark:text-slate-300 space-y-2">
            <p>
              <span className="font-semibold text-slate-900 dark:text-white">Job Families: </span>
              {employer.commonJobFamilies.join(' · ')}
            </p>
            <p>
              <span className="font-semibold text-slate-900 dark:text-white">Common Qualifications: </span>
              {employer.commonQualifications.join(' · ')}
            </p>
            <p>
              <span className="font-semibold text-slate-900 dark:text-white">Useful Skills: </span>
              {employer.usefulSkills.join(' · ')}
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Verification &amp; Source Attribution
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {employer.confidenceNotes}
          </p>
          <ul className="space-y-1.5 text-xs">
            <li>
              <a
                href={employer.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1F6FB2] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Primary Reference URL</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </li>
            {sources.map((src) => (
              <li key={src.id} className="text-slate-600 dark:text-slate-400">
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0B2A5B] dark:hover:text-sky-300 underline decoration-slate-300 dark:decoration-slate-700 underline-offset-2"
                >
                  {src.publisher}: {src.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Related Roles */}
      {relatedRoles.length > 0 && (
        <section className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#0B2A5B] dark:text-white">
              Representative Roles in {employer.sectorName}
            </h2>
            <button
              type="button"
              onClick={() => navigate(`/career-directory/roles?sector=${encodeURIComponent(employer.sectorId)}`)}
              className="text-xs font-semibold text-[#14A3A0] hover:underline cursor-pointer"
            >
              Browse all sector roles
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedRoles.map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => navigate(`/career-directory/roles/${role.slug}`)}
                className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors space-y-1.5 cursor-pointer"
              >
                <div className="text-sm font-bold text-[#0B2A5B] dark:text-white">{role.title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {role.jobFamily} · {role.workType} · {role.typicalExperienceLevel}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {role.workDescription}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. SECTOR DETAIL VIEW (/career-directory/sectors/:id)
 * ========================================================================== */
export const SectorDetailView: React.FC<{ sectorId: string }> = ({ sectorId }) => {
  const { navigate } = useApp();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    sector: SectorRecord;
    employers: EmployerRecord[];
    roles: RoleRecord[];
    skills: SkillRecord[];
    qualifications: QualificationRecord[];
    sources: SourceRecord[];
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    careerDirectoryApi
      .getSectorById(sectorId)
      .then((res) => {
        if (mounted) setData(res);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [sectorId]);

  useEffect(() => {
    if (!data?.sector) return;
    applyDocumentSeo(
      buildCareerDirectoryDetailSeoMetadata('sector', {
        slug: data.sector.slug,
        name: data.sector.name,
        subtitle: data.sector.ecosystemScope,
        summary: data.sector.overview,
      })
    );
  }, [data]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sm text-slate-500 dark:text-slate-400">
        Loading sector profile...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
        <h1 className="text-2xl font-bold text-[#0B2A5B] dark:text-white">Sector Not Found</h1>
        <button
          type="button"
          onClick={() => navigate('/career-directory/sectors')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14A3A0] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All 16 Sectors</span>
        </button>
      </div>
    );
  }

  const { sector, employers, roles, skills, qualifications } = data;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <button
        type="button"
        onClick={() => navigate('/career-directory/sectors')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-[#0B2A5B] dark:hover:text-sky-300 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Sectors Directory</span>
      </button>

      <header className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2">
          <span className="font-semibold text-[#14A3A0]">{sector.ecosystemScope}</span>
          <span>·</span>
          <span className="font-mono tabular-nums">{employers.length} Directory Organizations</span>
          <span>·</span>
          <span className="font-mono tabular-nums">{roles.length} Career Roles</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2A5B] dark:text-white tracking-tight">
          {sector.name}
        </h1>
        <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-4xl">
          {sector.overview}
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-4xl">
          <strong className="text-slate-900 dark:text-white">What this sector does: </strong>
          {sector.whatItDoes}
        </p>
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/career-explorer?sector=${encodeURIComponent(sector.id)}`)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B2A5B] hover:bg-blue-900 text-white rounded-lg cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Match Roles in This Sector</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(`/career-directory/employers?sector=${encodeURIComponent(sector.id)}`)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Filter All {employers.length} Employers</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Products &amp; Services
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {sector.productsAndServices.join(' · ')}
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Supported Indian Hubs
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {sector.supportedLocations.join(' · ')}
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Indicative Compensation Context
          </h2>
          <p className="text-sm font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">
            {sector.indicativeSalarySummary}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Indicative salary range — not a guaranteed offer.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-slate-200 dark:border-slate-800">
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#0B2A5B] dark:text-white">Typical Work &amp; Preparation</h2>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {sector.typicalResponsibilities.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#14A3A0] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Practical Preparation Steps
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 dark:text-slate-400">
              {sector.preparationGuidance.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#0B2A5B] dark:text-white">Common Qualifications &amp; Key Skills</h2>
          <div className="text-sm text-slate-700 dark:text-slate-300 space-y-2">
            <p>
              <strong className="text-slate-900 dark:text-white">Qualifications: </strong>
              {qualifications.map((q) => q.name).join(' · ') || 'B.Sc., B.Tech., M.Sc., Ph.D. in Life Sciences / Biotech'}
            </p>
            <p>
              <strong className="text-slate-900 dark:text-white">Key Skills: </strong>
              {skills.map((s) => s.name).join(' · ')}
            </p>
          </div>
        </section>
      </div>

      {/* Directory Employers in Sector */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#0B2A5B] dark:text-white">
            Verified Directory Organizations ({employers.length})
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Evergreen reference directory — verify active openings via official links
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employers.slice(0, 12).map((emp) => (
            <button
              key={emp.id}
              type="button"
              onClick={() => navigate(`/career-directory/employers/${emp.slug}`)}
              className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors space-y-1.5 cursor-pointer"
            >
              <div className="text-sm font-bold text-[#0B2A5B] dark:text-white">{emp.name}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {emp.headquarters}, {emp.headquartersState} · {emp.category}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{emp.description}</p>
            </button>
          ))}
        </div>
        {employers.length > 12 && (
          <button
            type="button"
            onClick={() => navigate(`/career-directory/employers?sector=${encodeURIComponent(sector.id)}`)}
            className="text-xs font-semibold text-[#14A3A0] hover:underline cursor-pointer"
          >
            View all {employers.length} organizations in {sector.shortName} &rarr;
          </button>
        )}
      </section>

      {/* Roles in Sector */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-bold text-[#0B2A5B] dark:text-white">
          Career Roles in This Sector ({roles.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.slice(0, 12).map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => navigate(`/career-directory/roles/${role.slug}`)}
              className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors space-y-1 cursor-pointer"
            >
              <div className="text-sm font-bold text-[#0B2A5B] dark:text-white">{role.title}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {role.jobFamily} · {role.workType} · {role.typicalExperienceLevel}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{role.workDescription}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
 * 3. ROLE DETAIL VIEW (/career-directory/roles/:id)
 * ========================================================================== */
export const RoleDetailView: React.FC<{ roleId: string }> = ({ roleId }) => {
  const { navigate } = useApp();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    role: RoleRecord;
    salaryBand: SalaryRangeRecord | null;
    sectors: SectorRecord[];
    exampleEmployers: EmployerRecord[];
    sources: SourceRecord[];
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    careerDirectoryApi
      .getRoleById(roleId)
      .then((res) => {
        if (mounted) setData(res);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [roleId]);

  useEffect(() => {
    if (!data?.role) return;
    applyDocumentSeo(
      buildCareerDirectoryDetailSeoMetadata('role', {
        slug: data.role.slug,
        name: data.role.title,
        subtitle: `${data.role.jobFamily} · ${data.role.workType}`,
        summary: data.role.workDescription,
      })
    );
  }, [data]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sm text-slate-500 dark:text-slate-400">
        Loading role profile...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
        <h1 className="text-2xl font-bold text-[#0B2A5B] dark:text-white">Role Not Found</h1>
        <button
          type="button"
          onClick={() => navigate('/career-directory/roles')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14A3A0] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Career Roles</span>
        </button>
      </div>
    );
  }

  const { role, salaryBand, sectors, exampleEmployers } = data;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <button
        type="button"
        onClick={() => navigate('/career-directory/roles')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-[#0B2A5B] dark:hover:text-sky-300 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Career Roles</span>
      </button>

      <header className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2">
          <span className="font-semibold text-[#14A3A0]">{role.jobFamily}</span>
          <span>·</span>
          <span>{role.workType}</span>
          <span>·</span>
          <span>{role.typicalExperienceLevel}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2A5B] dark:text-white tracking-tight">
          {role.title}
        </h1>
        <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          {role.workDescription}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          <strong className="text-slate-900 dark:text-white">Work Environment: </strong>
          {role.workEnvironment}
        </p>
      </header>

      {/* Indicative Salary Strip */}
      {salaryBand && (
        <section className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Indicative Annual CTC Band ({salaryBand.experienceTier})
              </span>
              <span className="text-2xl font-bold font-mono tabular-nums text-[#0B2A5B] dark:text-sky-300">
                {salaryBand.indicativeAnnualCtcInrLpa}
              </span>
            </div>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              {salaryBand.roleBandTitle}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">{salaryBand.ctcVsInHandNote}</p>
          <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
            {salaryBand.disclaimer}
          </p>
        </section>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            What You Actually Do (Typical Responsibilities)
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {role.typicalResponsibilities.map((resp, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#14A3A0] shrink-0 mt-0.5" />
                <span>{resp}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Common Qualifications &amp; Skills
            </h2>
            <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <p>
                <strong className="text-slate-900 dark:text-white">Qualifications: </strong>
                {role.commonQualifications.join(' · ')}
              </p>
              <p>
                <strong className="text-slate-900 dark:text-white">Technical Skills: </strong>
                {role.technicalSkills.join(' · ')}
              </p>
              <p>
                <strong className="text-slate-900 dark:text-white">Professional Skills: </strong>
                {role.professionalSkills.join(' · ')}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong>Eligibility Caution:</strong> {role.eligibilityCaution}
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Career Progression Pathway
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            {role.careerProgression.join('  →  ')}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Practical Preparation Tips
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            {role.preparationTips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* Sectors & Example Employers */}
      <section className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-5">
        {sectors.length > 0 && (
          <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Relevant Sectors:
            </span>
            {sectors.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => navigate(`/career-directory/sectors/${sec.slug}`)}
                className="font-semibold text-[#1F6FB2] dark:text-sky-400 hover:underline cursor-pointer"
              >
                {sec.shortName}
              </button>
            ))}
          </div>
        )}

        {exampleEmployers.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0B2A5B] dark:text-white">
                Example Directory Organizations Employing This Function
              </h2>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Reference profiles (not live vacancy claims)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {exampleEmployers.map((emp) => (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => navigate(`/career-directory/employers/${emp.slug}`)}
                  className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#14A3A0] transition-colors space-y-1 cursor-pointer"
                >
                  <div className="text-sm font-bold text-[#0B2A5B] dark:text-white">{emp.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {emp.headquarters}, {emp.headquartersState} · {emp.sectorName}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/jobs?q=${encodeURIComponent(role.title)}`)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B2A5B] hover:bg-blue-900 text-white rounded-lg cursor-pointer"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Search Live Jobs for Similar Roles</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/career-explorer')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Explore More Roles in Career Explorer</span>
          </button>
        </div>
      </section>
    </div>
  );
};
