import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { resolveBreadcrumbs } from '../../utils/navigationStructure';

export const SiteBreadcrumb: React.FC = () => {
  const { currentPath, navigate } = useApp();
  const breadcrumbs = resolveBreadcrumbs(currentPath || '/');

  if (breadcrumbs.length <= 1) {
    return null;
  }

  return (
    <div
      data-testid="site-breadcrumb-bar"
      className="w-full bg-white dark:bg-[#07111F] border-b border-[#E3EAF1] dark:border-[#1E334D] transition-colors"
    >
      <div className="bio-container py-2 sm:py-2.5">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm md:text-[13px] text-[#5A6B82] dark:text-slate-400">
            {breadcrumbs.map((item, idx) => {
              const isFirst = idx === 0;
              const isLast = Boolean(item.isCurrent) || idx === breadcrumbs.length - 1;

              return (
                <li key={`${item.path}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
                  {idx > 0 && (
                    <ChevronRight
                      className="w-3.5 h-3.5 text-[#94A3B8] dark:text-slate-500 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {isLast ? (
                    <span
                      aria-current="page"
                      className="font-semibold text-[#071D38] dark:text-slate-100 break-words"
                    >
                      {item.label}
                    </span>
                  ) : (
                    <a
                      href={item.path}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                          return;
                        }
                        e.preventDefault();
                        navigate(item.path);
                      }}
                      className="inline-flex items-center gap-1.5 font-medium text-[#5A6B82] dark:text-slate-300 hover:text-[#0F7A6E] dark:hover:text-[#66DCCB] transition-colors py-0.5"
                    >
                      {isFirst && <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      <span>{item.label}</span>
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </div>
  );
};
