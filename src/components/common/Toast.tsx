import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-md w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        let icon = (
          <CheckCircle2
            className="w-5 h-5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0 mt-0.5"
            aria-hidden="true"
          />
        );
        let borderClass =
          'border-[#C5ECE2] dark:border-[#18494A] bg-white dark:bg-[#0D1B2E]';

        if (toast.type === 'error') {
          icon = (
            <AlertCircle
              className="w-5 h-5 text-[#BE123C] dark:text-rose-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
          );
          borderClass =
            'border-[#FECDD3] dark:border-rose-900/70 bg-white dark:bg-[#0D1B2E]';
        } else if (toast.type === 'info') {
          icon = (
            <Info
              className="w-5 h-5 text-[#0369A1] dark:text-sky-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
          );
          borderClass =
            'border-[#CFE5FC] dark:border-[#1D3E66] bg-white dark:bg-[#0D1B2E]';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-[0_8px_24px_rgba(7,29,56,0.12)] ${borderClass} transition-all duration-200`}
            role={toast.type === 'error' ? 'alert' : 'status'}
          >
            {icon}
            <div className="flex-1 text-sm text-[#13243B] dark:text-slate-100 leading-snug">
              {toast.text}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="min-h-[32px] min-w-[32px] -mr-1 -mt-1 rounded-lg flex items-center justify-center text-[#5A6B82] hover:text-[#13243B] hover:bg-[#F0F6FA] dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#12243B] transition-colors cursor-pointer shrink-0"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
