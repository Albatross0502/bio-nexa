import React from 'react';
import {
  Layers,
  Briefcase,
  GraduationCap,
  Award,
  Calendar,
  BookOpen,
  Compass,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  UNIVERSAL_OPPORTUNITY_NAV_ITEMS,
  getActiveOpportunityNavId,
  shouldShowUniversalOpportunityNav,
  type OpportunityNavId,
} from '../../utils/opportunityNav';

const NAV_ICON_MAP: Record<OpportunityNavId, LucideIcon> = {
  opportunities: Layers,
  jobs: Briefcase,
  internships: GraduationCap,
  scholarships: Award,
  workshops: Calendar,
  courses: BookOpen,
  'live-job-portal': Compass,
};

export const UniversalOpportunityNav: React.FC = () => {
  const { currentPath, navigate } = useApp();

  const isVisible = shouldShowUniversalOpportunityNav(currentPath);
  const activeId = getActiveOpportunityNavId(currentPath);

  if (!isVisible) return null;

  return (
    <div
      data-testid="universal-opportunity-nav"
      className="w-full bg-[#F4F8FB]/95 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5">
        <div className="p-1.5 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <nav
            aria-label="Universal opportunity navigation"
            className="flex flex-wrap lg:flex-nowrap items-center gap-1 sm:gap-1.5 lg:gap-2"
          >
            {UNIVERSAL_OPPORTUNITY_NAV_ITEMS.map((item) => {
              const Icon = NAV_ICON_MAP[item.id];
              const isActive = activeId === item.id;

              return (
                <a
                  key={item.id}
                  href={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                      return;
                    }
                    e.preventDefault();
                    navigate(item.path);
                  }}
                  className={`whitespace-nowrap inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-full text-[11px] sm:text-[13px] font-semibold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#0B2A5B] text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0B2A5B] dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
};
