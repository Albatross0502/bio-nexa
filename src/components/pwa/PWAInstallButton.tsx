import React, { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, PlusSquare, Smartphone, X, ExternalLink } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useApp } from '../../context/AppContext';

export type PWAInstallButtonVariant = 'navbar' | 'drawer' | 'footer';

interface PWAInstallButtonProps {
  variant?: PWAInstallButtonVariant;
  onActionStart?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'navbar',
  onActionStart,
}) => {
  const { experienceMode, install } = usePWAInstall();
  const { addToast } = useApp();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isPrompting, setIsPrompting] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowIOSGuide(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showIOSGuide]);

  // Hide completely when already installed/standalone or when browser does not support install
  if (experienceMode === 'installed' || experienceMode === 'unsupported') {
    return null;
  }

  const isIOSGuide =
    experienceMode === 'ios-safari-guide' || experienceMode === 'ios-open-in-safari';

  const handleClick = async () => {
    if (isIOSGuide) {
      setShowIOSGuide(true);
      return;
    }

    if (isPrompting) return;
    setIsPrompting(true);
    try {
      const outcome = await install();
      if (outcome === 'accepted') {
        onActionStart?.();
        addToast('BIO-INEXA is being installed on your device.', 'success');
      }
    } finally {
      setIsPrompting(false);
    }
  };

  const renderButton = () => {
    if (variant === 'footer') {
      return (
        <button
          type="button"
          onClick={handleClick}
          disabled={isPrompting}
          aria-label="Install BIO-INEXA app"
          className="inline-flex items-center gap-1.5 text-[#66DCCB] hover:text-white transition-colors font-semibold cursor-pointer disabled:opacity-60"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Install BIO-INEXA</span>
        </button>
      );
    }

    if (variant === 'drawer') {
      return (
        <button
          type="button"
          onClick={handleClick}
          disabled={isPrompting}
          aria-label="Install BIO-INEXA app"
          className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#EBF9F5] dark:bg-[#0C292A] border border-[#C5ECE2] dark:border-[#18494A] text-left transition-colors hover:bg-[#daf4ec] dark:hover:bg-[#123c3d] cursor-pointer disabled:opacity-60"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#071D38] text-[#66DCCB]">
              <Smartphone className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#071D38] dark:text-white truncate">
                Install BIO-INEXA
              </p>
              <p className="text-[11px] text-[#5A6B82] dark:text-slate-300 truncate">
                {isIOSGuide
                  ? 'Add to iPhone or iPad Home Screen'
                  : 'Quick home-screen app access'}
              </p>
            </div>
          </div>
          <Download
            className="w-4 h-4 shrink-0 text-[#0F7A6E] dark:text-[#66DCCB]"
            aria-hidden="true"
          />
        </button>
      );
    }

    // Compact non-intrusive navbar variant
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isPrompting}
        title="Install BIO-INEXA app on your device"
        aria-label="Install BIO-INEXA"
        className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 py-1.5 text-xs font-semibold text-[#071D38] dark:text-[#66DCCB] bg-[#EBF9F5] dark:bg-[#0C292A] hover:bg-[#daf4ec] dark:hover:bg-[#123c3d] border border-[#C5ECE2] dark:border-[#18494A] rounded-xl transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
      >
        <Download className="w-3.5 h-3.5 text-[#0F7A6E] dark:text-[#66DCCB] shrink-0" aria-hidden="true" />
        <span>
          Install<span className="hidden 2xl:inline"> BIO-INEXA</span>
        </span>
      </button>
    );
  };

  const iosModal =
    showIOSGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#071D38]/60 backdrop-blur-xs p-4"
            role="presentation"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowIOSGuide(false);
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#0D1B2E] border border-[#E3EAF1] dark:border-[#1E334D] p-5 shadow-2xl text-[#13243B] dark:text-slate-100"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/pwa-192x192.png"
                    alt="BIO-INEXA icon"
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-xl border border-[#E3EAF1] dark:border-[#1E334D] bg-white p-0.5 shrink-0"
                  />
                  <div>
                    <h2 id={titleId} className="text-sm font-extrabold text-[#071D38] dark:text-white">
                      Install BIO-INEXA on iOS
                    </h2>
                    <p className="text-xs text-[#5A6B82] dark:text-slate-400">
                      Add to your iPhone or iPad Home Screen
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close installation instructions"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5A6B82] hover:text-[#071D38] dark:text-slate-400 dark:hover:text-white hover:bg-[#F7FAFD] dark:hover:bg-[#12243B] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {experienceMode === 'ios-open-in-safari' ? (
                <div className="mt-4 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] p-3.5 text-xs space-y-2 leading-relaxed text-[#13243B] dark:text-slate-200">
                  <p className="font-semibold flex items-center gap-1.5 text-[#071D38] dark:text-white">
                    <ExternalLink className="w-3.5 h-3.5 text-[#0F7A6E] dark:text-[#66DCCB]" aria-hidden="true" />
                    Open in Safari to Install
                  </p>
                  <p className="text-[#5A6B82] dark:text-slate-300">
                    On iPhone and iPad, installing web apps to your Home Screen is supported through{' '}
                    <strong className="text-[#071D38] dark:text-white">Safari</strong>. Open this
                    page in Safari, tap <strong className="text-[#071D38] dark:text-white">Share</strong>,
                    and choose{' '}
                    <strong className="text-[#071D38] dark:text-white">Add to Home Screen</strong>.
                  </p>
                </div>
              ) : (
                <ol className="mt-4 space-y-2.5 text-xs text-[#13243B] dark:text-slate-200">
                  <li className="flex items-start gap-2.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] p-3">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EBF9F5] dark:bg-[#0C292A] text-[#0F7A6E] dark:text-[#66DCCB]">
                      <Share className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>
                      <strong className="block font-semibold text-[#071D38] dark:text-white">
                        1. Tap the Share button
                      </strong>
                      Locate the Share icon in Safari&apos;s bottom or top toolbar.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] p-3">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EBF9F5] dark:bg-[#0C292A] text-[#0F7A6E] dark:text-[#66DCCB]">
                      <PlusSquare className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>
                      <strong className="block font-semibold text-[#071D38] dark:text-white">
                        2. Tap &ldquo;Add to Home Screen&rdquo;
                      </strong>
                      Scroll down in the share sheet and select Add to Home Screen.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-xl bg-[#F7FAFD] dark:bg-[#12243B] border border-[#E3EAF1] dark:border-[#1E334D] p-3">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#071D38] text-[#66DCCB] text-[11px] font-bold">
                      3
                    </span>
                    <span>
                      <strong className="block font-semibold text-[#071D38] dark:text-white">
                        3. Tap &ldquo;Add&rdquo;
                      </strong>
                      BIO-INEXA will appear on your Home Screen and open in app view.
                    </span>
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full min-h-[40px] rounded-xl bg-[#071D38] hover:bg-[#12385A] dark:bg-[#0F7A6E] dark:hover:bg-[#0C655B] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {renderButton()}
      {iosModal}
    </>
  );
};
