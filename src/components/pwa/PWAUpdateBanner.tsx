import React from 'react';
import { RefreshCw, Sparkles, X } from 'lucide-react';
import { usePWAUpdate } from '../../hooks/usePWAUpdate';

export const PWAUpdateBanner: React.FC = () => {
  const { needRefresh, isUpdating, updateNow, dismiss } = usePWAUpdate();

  if (!needRefresh) {
    return null;
  }

  return (
    <aside
      role="status"
      aria-live="polite"
      aria-label="Application update available"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[23rem] z-[75] rounded-2xl bg-[#071D38] text-white border border-[#26B7A5]/45 shadow-2xl p-4"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#26B7A5]/20 text-[#66DCCB]">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-bold text-white leading-snug">
              New version available!
            </p>
            <button
              type="button"
              onClick={dismiss}
              disabled={isUpdating}
              aria-label="Dismiss update notification"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-300 leading-relaxed">
            An updated version of BIO-INEXA is ready. Refresh when convenient to load the latest
            improvements.
          </p>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void updateNow();
              }}
              disabled={isUpdating}
              className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#26B7A5] hover:bg-[#38C9B7] text-[#071D38] text-xs font-bold transition-colors cursor-pointer disabled:opacity-70"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isUpdating ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isUpdating ? 'Updating...' : 'Update Now'}</span>
            </button>
            <button
              type="button"
              onClick={dismiss}
              disabled={isUpdating}
              className="inline-flex items-center justify-center min-h-[36px] px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/10 text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
