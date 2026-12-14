import React, { useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  Info,
  RefreshCw,
  X
} from 'lucide-react';
import { Button } from './Button';

export interface LoadingStateProps {
  label?: string;
  compact?: boolean;
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  label = 'Loading BIO-INEXA content...',
  compact = false,
  className = ''
}) => (
  <div
    role="status"
    aria-live="polite"
    className={`w-full flex flex-col items-center justify-center text-center ${
      compact ? 'py-8' : 'py-16 min-h-[40vh]'
    } ${className}`.trim()}
  >
    <div
      className="w-8 h-8 rounded-full border-2 border-[#E3EAF1] dark:border-[#1E334D] border-t-[#0F7A6E] dark:border-t-[#26B7A5] animate-spin"
      aria-hidden="true"
    />
    <p className="mt-3 text-sm font-medium text-[#5A6B82] dark:text-slate-400">{label}</p>
  </div>
);

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  className = ''
}) => (
  <div
    className={`rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] bg-[#F7FAFD] dark:bg-[#0D1B2E] px-6 py-10 text-center flex flex-col items-center ${className}`.trim()}
  >
    <div
      className="w-12 h-12 rounded-xl bg-white dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] flex items-center justify-center text-[#0F7A6E] dark:text-[#26B7A5] mb-4"
      aria-hidden="true"
    >
      {icon || <Inbox className="w-5 h-5" />}
    </div>
    <h3 className="text-base font-bold text-[#13243B] dark:text-slate-100">{title}</h3>
    <p className="mt-1.5 text-sm text-[#5A6B82] dark:text-slate-400 max-w-md leading-relaxed">
      {description}
    </p>
    {actionLabel && onAction && (
      <div className="mt-5">
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      </div>
    )}
  </div>
);

export interface ErrorStateProps {
  title?: string;
  description?: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to load this section right now',
  description = 'Please check your connection and try again. Existing BIO-INEXA resources remain unaffected.',
  retryLabel = 'Try Again',
  onRetry,
  className = ''
}) => (
  <div
    role="alert"
    className={`rounded-2xl border border-[#FECDD3] dark:border-rose-900/60 bg-[#FFF1F2] dark:bg-rose-950/30 px-6 py-8 text-center flex flex-col items-center ${className}`.trim()}
  >
    <div
      className="w-11 h-11 rounded-xl bg-white dark:bg-[#1E1420] border border-[#FECDD3] dark:border-rose-900/60 flex items-center justify-center text-[#BE123C] dark:text-rose-400 mb-3.5"
      aria-hidden="true"
    >
      <AlertCircle className="w-5 h-5" />
    </div>
    <h3 className="text-base font-bold text-[#881337] dark:text-rose-200">{title}</h3>
    <p className="mt-1.5 text-sm text-[#9F1239] dark:text-rose-300/90 max-w-md leading-relaxed">
      {description}
    </p>
    {onRetry && (
      <div className="mt-5">
        <Button
          variant="navy"
          size="sm"
          onClick={onRetry}
          leadingIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          {retryLabel}
        </Button>
      </div>
    )}
  </div>
);

export interface NoticeBannerProps {
  tone?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const NOTICE_STYLES: Record<
  NonNullable<NoticeBannerProps['tone']>,
  { container: string; icon: React.ReactNode }
> = {
  info: {
    container:
      'bg-[#EDF6FF] border-[#CFE5FC] text-[#0C4A6E] dark:bg-[#0F233D] dark:border-[#1D3E66] dark:text-sky-200',
    icon: <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#0369A1] dark:text-sky-300" aria-hidden="true" />
  },
  success: {
    container:
      'bg-[#EBF9F5] border-[#C5ECE2] text-[#0F524A] dark:bg-[#0C292A] dark:border-[#18494A] dark:text-teal-200',
    icon: (
      <CheckCircle2
        className="w-4 h-4 shrink-0 mt-0.5 text-[#0F7A6E] dark:text-[#66DCCB]"
        aria-hidden="true"
      />
    )
  },
  warning: {
    container:
      'bg-[#FFFBEB] border-[#FDE68A] text-[#78350F] dark:bg-amber-950/40 dark:border-amber-800/60 dark:text-amber-200',
    icon: (
      <AlertCircle
        className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309] dark:text-amber-300"
        aria-hidden="true"
      />
    )
  },
  error: {
    container:
      'bg-[#FFF1F2] border-[#FECDD3] text-[#881337] dark:bg-rose-950/40 dark:border-rose-800/60 dark:text-rose-200',
    icon: (
      <AlertCircle
        className="w-4 h-4 shrink-0 mt-0.5 text-[#BE123C] dark:text-rose-300"
        aria-hidden="true"
      />
    )
  }
};

export const NoticeBanner: React.FC<NoticeBannerProps> = ({
  tone = 'info',
  title,
  children,
  className = ''
}) => {
  const style = NOTICE_STYLES[tone];

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3.5 flex items-start gap-3 text-sm leading-relaxed ${style.container} ${className}`.trim()}
    >
      {style.icon}
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
};

export interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  onClose,
  title,
  description,
  maxWidthClass = 'max-w-lg',
  children,
  footer
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071D38]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-2xl border border-[#E3EAF1] dark:border-[#1E334D] bg-white dark:bg-[#0D1B2E] text-[#13243B] dark:text-slate-100 shadow-2xl overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[#E3EAF1] dark:border-[#1E334D]">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#13243B] dark:text-slate-100 leading-snug">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-xs sm:text-sm text-[#5A6B82] dark:text-slate-400">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-[#5A6B82] hover:text-[#13243B] hover:bg-[#F0F6FA] dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#12243B] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div className="px-5 sm:px-6 py-5 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-5 sm:px-6 py-4 border-t border-[#E3EAF1] dark:border-[#1E334D] bg-[#F7FAFD] dark:bg-[#0A1626] flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
