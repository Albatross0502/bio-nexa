import React, { useEffect, useRef } from 'react';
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
import { parseRoute } from '../../utils/routeMatcher';

const NAV_ICON_MAP: Record<OpportunityNavId, LucideIcon> = {
  'career-explorer': Compass,
  jobs: Briefcase,
  internships: GraduationCap,
  scholarships: Award,
  workshops: Calendar,
  courses: BookOpen,
  opportunities: Layers,
  'live-job-portal': Briefcase,
};

export const UniversalOpportunityNav: React.FC = () => {
  const { currentPath, navigate } = useApp();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const activeLinkRef = useRef<HTMLAnchorElement | null>(null);

  const parsed = parseRoute(currentPath || '/');
  const isHome = parsed.route === 'home';
  const isVisible = !isHome && shouldShowUniversalOpportunityNav(currentPath);
  const activeId = getActiveOpportunityNavId(currentPath);

  useEffect(() => {
    if (!isVisible) return;
    const container = scrollContainerRef.current;
    const activeEl = activeLinkRef.current;
    if (!container || !activeEl) return;
    const targetLeft = Math.max(
      0,
      activeEl.offsetLeft - (container.clientWidth - activeEl.clientWidth) / 2
    );
    container.scrollLeft = targetLeft;
  }, [activeId, isVisible]);

  // Avoid duplicating the primary navigation bar on the redesigned Homepage
  if (!isVisible) return null;

  return (
    <div
      data-testid="universal-opportunity-nav"
      className="w-full bg-[#F7FAFD] dark:bg-[#0A1626] border-b border-[#E3EAF1] dark:border-[#1E334D] transition-colors"
    >
      <div className="bio-container py-2 sm:py-2.5">
        <div
          ref={scrollContainerRef}
          className="p-1 bg-white dark:bg-[#0D1B2E] rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] overflow-x-auto"
        >
          <nav
            aria-label="Universal opportunity navigation"
            className="flex flex-nowrap items-center gap-1 sm:gap-1.5 min-w-max"
          >
            {UNIVERSAL_OPPORTUNITY_NAV_ITEMS.map((item) => {
              const Icon = NAV_ICON_MAP[item.id];
              const isActive = activeId === item.id;

              return (
                <a
                  key={item.id}
                  ref={isActive ? activeLinkRef : undefined}
                  href={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                      return;
                    }
                    e.preventDefault();
                    navigate(item.path);
                  }}
                  className={`whitespace-nowrap shrink-0 inline-flex items-center gap-2 min-h-[42px] md:min-h-[38px] px-3.5 py-2 md:py-1.5 rounded-lg text-[15px] md:text-[13.5px] font-semibold transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#071D38] dark:bg-[#0F7A6E] text-white'
                      : 'text-[#13243B] dark:text-slate-300 hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] hover:text-[#0F7A6E] dark:hover:text-[#66DCCB]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 md:w-3.5 md:h-3.5 shrink-0 ${
                      isActive ? 'text-[#66DCCB] dark:text-white' : 'text-[#5A6B82] dark:text-slate-400'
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
