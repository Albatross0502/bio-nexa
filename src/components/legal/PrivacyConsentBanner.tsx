import React, { useEffect, useState } from 'react';
import { ShieldCheck, Cookie } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  PRIVACY_CONSENT_EVENT,
  readPrivacyConsent,
  savePrivacyConsent,
} from '../../services/legal/legalCompliance';

export const PrivacyConsentBanner: React.FC = () => {
  const { navigate, currentPath, addToast } = useApp();
  const [savedConsent, setSavedConsent] = useState(() => readPrivacyConsent());

  useEffect(() => {
    const sync = () => setSavedConsent(readPrivacyConsent());
    window.addEventListener(PRIVACY_CONSENT_EVENT, sync);
    return () => window.removeEventListener(PRIVACY_CONSENT_EVENT, sync);
  }, []);

  // Don't obstruct the Admin login portal or show once consent preference is stored
  if (savedConsent || currentPath.startsWith('/admin')) {
    return null;
  }

  const handleChoice = (allowOptional: boolean) => {
    const next = savePrivacyConsent(allowOptional, undefined, allowOptional);
    setSavedConsent(next);
    addToast(
      allowOptional
        ? 'Privacy preferences saved (Optional session entry count & YouTube embeds enabled).'
        : 'Saved: Essential Only mode active (optional telemetry & external video embeds blocked).',
      'info'
    );
  };

  return (
    <aside
      aria-label="Privacy and Cookie Notice"
      className="fixed bottom-2 left-2 right-2 sm:bottom-3 sm:left-4 sm:right-4 z-40 max-w-4xl mx-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-xl sm:rounded-2xl shadow-lg px-3.5 py-3 sm:px-4 sm:py-3 text-sm sm:text-xs text-slate-700 dark:text-slate-300"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="hidden sm:flex w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 items-center justify-center shrink-0 text-[#14A3A0]">
            <Cookie className="w-4 h-4" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="font-bold text-sm sm:text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
              <span>Privacy &amp; Cookie Notice (India DPDP Act)</span>
            </div>
            <p className="text-sm sm:text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Essential storage is used for bookmarks/theme; optional pings &amp; embeds stay <strong>off by default</strong>.{' '}
              <button
                type="button"
                onClick={() => navigate('/privacy')}
                className="font-semibold text-[#0B2A5B] dark:text-sky-300 underline cursor-pointer"
              >
                Privacy Policy
              </button>
              {' · '}
              <button
                type="button"
                onClick={() => navigate('/cookies')}
                className="font-semibold text-[#0B2A5B] dark:text-sky-300 underline cursor-pointer"
              >
                Cookie Controls
              </button>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleChoice(false)}
            className="flex-1 sm:flex-none min-h-[44px] sm:min-h-[36px] px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-[15px] sm:text-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => handleChoice(true)}
            className="flex-1 sm:flex-none min-h-[44px] sm:min-h-[36px] px-4 py-2 sm:py-1.5 rounded-xl sm:rounded-lg bg-[#0B2A5B] hover:bg-blue-900 text-white font-semibold text-[15px] sm:text-xs transition-colors shadow-xs cursor-pointer whitespace-nowrap"
          >
            Accept All
          </button>
        </div>
      </div>
    </aside>
  );
};
