import React, { useMemo, useState } from 'react';
import { Building2, ExternalLink, FlaskConical } from 'lucide-react';
import {
  INDIAN_TRAINING_PROVIDERS,
  PDF_WORKSHOP_SUBJECT_CATEGORIES,
  WORKSHOP_TRAINING_TOPICS,
  type TrainingProviderGroup,
} from '../../services/workshops/workshopHelpers';
import { CountryFlagBadge } from '../ui';

interface WorkshopTrainingProvidersSectionProps {
  onSelectSubjectInRegistry: (subject: string) => void;
  onSearchInRegistry: (query: string) => void;
}

export const WorkshopTrainingProvidersSection: React.FC<WorkshopTrainingProvidersSectionProps> = ({
  onSelectSubjectInRegistry,
  onSearchInRegistry,
}) => {
  const [providerGroupFilter, setProviderGroupFilter] = useState<'All' | TrainingProviderGroup>('All');

  const filteredDirectoryProviders = useMemo(() => {
    if (providerGroupFilter === 'All') return INDIAN_TRAINING_PROVIDERS;
    return INDIAN_TRAINING_PROVIDERS.filter((p) => p.group === providerGroupFilter);
  }, [providerGroupFilter]);

  return (
    <section
      className="space-y-6"
      aria-label="10 Biotechnology Domains, 25 Lab Skills, and 18 Training Providers"
    >
      {/* 10 Canonical Subject Domains + 25 Core Lab & Computational Skills */}
      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 space-y-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#0F7A6E] dark:text-[#66DCCB]">
            <FlaskConical className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Subject Domains &amp; Lab Technique Matrix</span>
          </div>
          <h2 className="bio-h2 text-[#071D38] dark:text-white">
            10 Biotechnology Domains &amp; 25 Core Lab / Computational Skills
          </h2>
          <p className="text-[15px] md:text-sm text-[#47586E] dark:text-slate-300 leading-relaxed max-w-3xl">
            Click any subject domain or hands-on technique below to jump directly to matching workshop sessions in the verified BIO-INEXA registry.
          </p>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-[#071D38] dark:text-white">
            10 Biotechnology Training Subject Domains
          </h3>
          <div className="flex flex-wrap gap-2">
            {PDF_WORKSHOP_SUBJECT_CATEGORIES.map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => onSelectSubjectInRegistry(subject)}
                className="min-h-[44px] md:min-h-[34px] px-3 py-1.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] hover:border-[#0F7A6E] text-[#13243B] dark:text-slate-200 text-sm md:text-xs font-semibold transition-colors cursor-pointer"
              >
                {subject}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[#E3EAF1] dark:border-[#1E334D] space-y-2.5">
          <h3 className="text-sm font-bold text-[#071D38] dark:text-white">
            25 Core Wet-Lab &amp; Computational Techniques
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {WORKSHOP_TRAINING_TOPICS.map((topic) => (
              <button
                key={topic.skill}
                type="button"
                onClick={() => onSearchInRegistry(topic.searchHint)}
                title={`Domain: ${topic.subjectCategory}`}
                className="min-h-[40px] md:min-h-[32px] px-2.5 py-1 rounded-lg bg-[#F0FAF8] dark:bg-teal-950/30 border border-[#BDE7DF] dark:border-teal-800/60 hover:border-[#0F7A6E] text-[#0F514A] dark:text-[#66DCCB] text-sm md:text-xs font-medium transition-colors cursor-pointer"
              >
                {topic.skill}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recognized Indian & Online Biotechnology Training Providers */}
      <div
        aria-labelledby="training-providers-directory-heading"
        className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E3EAF1] dark:border-[#1E334D] pb-4">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F7A6E] dark:text-[#66DCCB]">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reference Directory · Official Organizer Portals</span>
            </div>
            <h2
              id="training-providers-directory-heading"
              className="bio-h2 text-[#071D38] dark:text-white tracking-tight"
            >
              Recognized Indian &amp; Online Biotechnology Training Providers (
              <span className="tabular-nums">{INDIAN_TRAINING_PROVIDERS.length}</span>)
            </h2>
            <p className="bio-body text-[#47586E] dark:text-slate-300 max-w-3xl leading-relaxed">
              Explore official training portals of national DBT/BRIC/CSIR/ICAR institutes, IITs, IISc, IISERs, specialized training providers, and MOOC platforms. Active workshop dates, seats, eligibility, and fees are managed independently by each organizer.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter training providers by category"
            className="flex flex-wrap gap-1.5 text-[15px] md:text-xs min-w-0"
          >
            {(
              [
                'All',
                'National Research Institute',
                'IIT / IISc / IISER',
                'Specialized Biotech Training',
                'Online MOOC Platform',
              ] as const
            ).map((group) => (
              <button
                key={group}
                type="button"
                aria-pressed={providerGroupFilter === group}
                onClick={() => setProviderGroupFilter(group)}
                className={`min-h-[44px] md:min-h-[34px] px-3 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${
                  providerGroupFilter === group
                    ? 'bg-[#071D38] dark:bg-[#0F7A6E] text-white'
                    : 'bg-[#F0F6FA] dark:bg-[#12243B] text-[#13243B] dark:text-slate-300 hover:bg-[#E3EAF1] dark:hover:bg-[#1A3352]'
                }`}
              >
                {group}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDirectoryProviders.map((provider) => (
            <article
              key={provider.id}
              className="p-4 rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] bg-[#F7FAFD] dark:bg-[#12243B] flex flex-col justify-between gap-3 hover:border-[#26B7A5]/60 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E3EAF1] dark:border-[#1E334D]">
                  <CountryFlagBadge location={provider.location} />
                  <span className="text-xs font-bold text-[#0F7A6E] dark:text-[#66DCCB]">
                    {provider.group}
                  </span>
                </div>

                <h3 className="bio-card-title text-[#071D38] dark:text-white leading-snug">
                  {provider.name}
                </h3>

                <p className="text-xs font-medium text-[#13243B] dark:text-slate-200">
                  Focus: {provider.focusAreas.join(' · ')}
                </p>

                <p className="bio-card-desc text-[#47586E] dark:text-slate-300 leading-relaxed">
                  {provider.verificationNote}
                </p>
              </div>

              <div className="pt-2.5 border-t border-[#E3EAF1] dark:border-[#1E334D] flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSearchInRegistry(provider.shortName.split(' ')[0])}
                  className="min-h-[44px] md:min-h-0 text-[15px] md:text-xs font-semibold text-[#13243B] dark:text-slate-200 hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] cursor-pointer"
                >
                  Filter listed sessions
                </button>
                <a
                  href={provider.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1 text-[15px] md:text-xs font-bold text-[#0F7A6E] dark:text-[#66DCCB] hover:underline"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
