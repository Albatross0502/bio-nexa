import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  const handleRetry = () => {
    if (typeof window !== 'undefined' && navigator.onLine) {
      window.location.reload();
    }
  };

  return (
    <div
      role="status"
      aria-live="assertive"
      className="sticky top-15 sm:top-16 z-30 w-full bg-[#071D38] text-white border-b border-[#26B7A5]/40 shadow-sm"
    >
      <div className="bio-container py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-start sm:items-center gap-2.5">
          <span className="mt-0.5 sm:mt-0 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#26B7A5]/20 text-[#66DCCB]">
            <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <p className="leading-snug text-slate-100">
            <strong className="font-semibold text-white">You&apos;re offline.</strong>{' '}
            An internet connection is required for live opportunities, account access, and updated
            information.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex items-center justify-center gap-1.5 self-start sm:self-auto shrink-0 rounded-md bg-[#26B7A5] hover:bg-[#1F9E8E] px-3 py-1.5 text-xs font-semibold text-[#071D38] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Try Again
        </button>
      </div>
    </div>
  );
};
