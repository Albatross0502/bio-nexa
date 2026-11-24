import React, { useEffect, useState } from 'react';
import {
  Mail,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  BellOff,
  SlidersHorizontal,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ClientEmailPreferences,
  notificationApi,
} from '../../services/notifications/notificationApiClient';

interface UnsubscribePageProps {
  initialToken?: string;
}

type UnsubscribeScope =
  | 'all_optional'
  | 'newsletter'
  | 'opportunities'
  | 'workshops'
  | 'courses';

export const UnsubscribePage: React.FC<UnsubscribePageProps> = ({ initialToken = '' }) => {
  const { navigate, addToast } = useApp();

  const [token] = useState(initialToken.trim());
  const [loadingToken, setLoadingToken] = useState(Boolean(initialToken.trim()));
  const [tokenEmail, setTokenEmail] = useState<string>('');
  const [tokenScope, setTokenScope] = useState<string>('all_optional');
  const [tokenError, setTokenError] = useState<string | null>(null);

  // Manual email form (when visiting /unsubscribe directly)
  const [manualEmail, setManualEmail] = useState('');
  const [selectedScope, setSelectedScope] = useState<UnsubscribeScope>('all_optional');

  // Granular preference toggles (loaded when token is valid)
  const [prefs, setPrefs] = useState<ClientEmailPreferences | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const loadPreferences = async () => {
      setLoadingToken(true);
      setTokenError(null);
      try {
        const res = await notificationApi.getPublicPreferencesByToken(token);
        if (cancelled) return;
        setTokenEmail(res.email);
        setTokenScope(res.scope || 'all_optional');
        setPrefs(res.preferences);
      } catch (err: any) {
        if (!cancelled) {
          setTokenError(
            err?.message ||
              'This unsubscribe link is invalid or expired. You can still update your preferences below using your email address.'
          );
        }
      } finally {
        if (!cancelled) setLoadingToken(false);
      }
    };
    loadPreferences();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleTokenOneClickUnsubscribe = async (scope: UnsubscribeScope = 'all_optional') => {
    setSubmitting(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await notificationApi.updatePublicUnsubscribe({ token, scope });
      setPrefs(res.preferences);
      setStatusMessage(res.message);
      addToast('Email communication preferences updated.', 'success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to update your email preferences.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTokenSaveGranular = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prefs) return;
    setSubmitting(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await notificationApi.updatePublicUnsubscribe({
        token,
        preferences: {
          optionalOpportunityAlerts: prefs.optionalOpportunityAlerts,
          optionalWorkshopUpdates: prefs.optionalWorkshopUpdates,
          optionalCourseUpdates: prefs.optionalCourseUpdates,
          optionalNewsletter: prefs.optionalNewsletter,
          unsubscribedAllOptional: prefs.unsubscribedAllOptional,
        },
      });
      setPrefs(res.preferences);
      setStatusMessage(res.message);
      addToast('Communication preferences saved.', 'success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to save communication preferences.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleManualUnsubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const normalized = manualEmail.trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await notificationApi.updatePublicUnsubscribe({
        email: normalized,
        scope: selectedScope,
      });
      setPrefs(res.preferences);
      setStatusMessage(res.message);
      addToast('Optional email communication preferences updated.', 'success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to process unsubscribe request.');
    } finally {
      setSubmitting(false);
    }
  };

  const togglePrefField = (
    field:
      | 'optionalOpportunityAlerts'
      | 'optionalWorkshopUpdates'
      | 'optionalCourseUpdates'
      | 'optionalNewsletter'
      | 'unsubscribedAllOptional'
  ) => {
    if (!prefs) return;
    if (field === 'unsubscribedAllOptional') {
      const nextAll = !prefs.unsubscribedAllOptional;
      setPrefs({
        ...prefs,
        unsubscribedAllOptional: nextAll,
        optionalOpportunityAlerts: nextAll ? false : prefs.optionalOpportunityAlerts,
        optionalWorkshopUpdates: nextAll ? false : prefs.optionalWorkshopUpdates,
        optionalCourseUpdates: nextAll ? false : prefs.optionalCourseUpdates,
        optionalNewsletter: nextAll ? false : prefs.optionalNewsletter,
      });
      return;
    }
    const nextVal = !prefs[field];
    setPrefs({
      ...prefs,
      [field]: nextVal,
      unsubscribedAllOptional: nextVal ? false : prefs.unsubscribedAllOptional,
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0B2A5B] dark:hover:text-sky-400 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to BIO-INEXA</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/privacy')}
          className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
        >
          Privacy &amp; Data Policy
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0B2A5B] via-slate-900 to-[#0E6E6C] p-6 sm:p-8 text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <BellOff className="w-5 h-5 text-teal-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                Email Communication Preferences &amp; Unsubscribe
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Control optional BIO-INEXA newsletters, workshop alerts, course updates, and opportunity notifications.
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6 text-xs">
          {/* Transactional vs Optional Explanation */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#0B2A5B] dark:text-teal-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-slate-600 dark:text-slate-300 leading-relaxed">
              <div className="font-bold text-slate-900 dark:text-slate-100">
                Essential Security &amp; Transactional Messages Remain Active
              </div>
              <p>
                Unsubscribing stops all selected optional communications immediately. Strictly transactional messages required for account security—such as email verification, password resets, and direct submission or moderation confirmations—continue only when you trigger them.
              </p>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-medium">{errorMessage}</span>
            </div>
          )}

          {tokenError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-300 flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-medium">{tokenError}</span>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <div className="space-y-1">
                <div className="font-bold">Preferences Updated</div>
                <p>{statusMessage}</p>
              </div>
            </div>
          )}

          {/* Signed Token Flow */}
          {token && loadingToken ? (
            <div className="py-8 text-center text-slate-500 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Verifying unsubscribe link...</span>
            </div>
          ) : token && prefs && !tokenError ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
                <div>
                  <div className="text-[11px] uppercase font-bold tracking-wider text-slate-500">
                    Verified Email Address
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {tokenEmail}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() =>
                    handleTokenOneClickUnsubscribe(
                      (['all_optional', 'newsletter', 'opportunities', 'workshops', 'courses'].includes(
                        tokenScope
                      )
                        ? tokenScope
                        : 'all_optional') as UnsubscribeScope
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-bold cursor-pointer"
                >
                  {submitting ? 'Updating...' : 'Unsubscribe from All Optional Emails'}
                </button>
              </div>

              <form onSubmit={handleTokenSaveGranular} className="space-y-3">
                <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                  <SlidersHorizontal className="w-4 h-4 text-teal-600" />
                  <span>Granular Optional Communication Controls</span>
                </div>

                <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <input
                    type="checkbox"
                    checked={prefs.optionalOpportunityAlerts}
                    onChange={() => togglePrefField('optionalOpportunityAlerts')}
                    className="mt-0.5 rounded border-slate-300 text-[#0B2A5B] focus:ring-[#0B2A5B]"
                  />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      Opportunity &amp; Portal Application Updates
                    </div>
                    <div className="text-slate-500">
                      Optional updates when saved opportunities or employer application statuses change.
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <input
                    type="checkbox"
                    checked={prefs.optionalWorkshopUpdates}
                    onChange={() => togglePrefField('optionalWorkshopUpdates')}
                    className="mt-0.5 rounded border-slate-300 text-[#0B2A5B] focus:ring-[#0B2A5B]"
                  />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      Saved Workshop Updates
                    </div>
                    <div className="text-slate-500">
                      Notifications when a workshop you explicitly bookmarked is approved or updated.
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <input
                    type="checkbox"
                    checked={prefs.optionalCourseUpdates}
                    onChange={() => togglePrefField('optionalCourseUpdates')}
                    className="mt-0.5 rounded border-slate-300 text-[#0B2A5B] focus:ring-[#0B2A5B]"
                  />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      Saved Course Updates
                    </div>
                    <div className="text-slate-500">
                      Notifications when a course you explicitly saved changes approval or availability status.
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <input
                    type="checkbox"
                    checked={prefs.optionalNewsletter}
                    onChange={() => togglePrefField('optionalNewsletter')}
                    className="mt-0.5 rounded border-slate-300 text-[#0B2A5B] focus:ring-[#0B2A5B]"
                  />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      Biotech Career &amp; Research Newsletter
                    </div>
                    <div className="text-slate-500">
                      Periodic digest of verified biotech careers, fellowships, and academic dispatches.
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefs.unsubscribedAllOptional}
                    onChange={() => togglePrefField('unsubscribedAllOptional')}
                    className="mt-0.5 rounded border-rose-300 text-rose-600 focus:ring-rose-600"
                  />
                  <div>
                    <div className="font-bold text-rose-900 dark:text-rose-200">
                      Unsubscribe from All Optional Communications
                    </div>
                    <div className="text-rose-700/80 dark:text-rose-300/80">
                      Master opt-out for all non-essential emails and newsletter dispatches.
                    </div>
                  </div>
                </label>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-[#0B2A5B] hover:bg-blue-900 disabled:opacity-60 text-white font-bold cursor-pointer"
                  >
                    {submitting ? 'Saving Preferences...' : 'Save Preferences'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Direct Manual Unsubscribe Form */
            <form onSubmit={handleManualUnsubscribe} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label
                  htmlFor="unsubscribe-email-input"
                  className="block font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                >
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="unsubscribe-email-input"
                    type="email"
                    required
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:ring-2 focus:ring-[#0B2A5B]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="unsubscribe-scope-select"
                  className="block font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                >
                  Optional Communication Category to Opt Out Of
                </label>
                <select
                  id="unsubscribe-scope-select"
                  value={selectedScope}
                  onChange={(e) => setSelectedScope(e.target.value as UnsubscribeScope)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:ring-2 focus:ring-[#0B2A5B]"
                >
                  <option value="all_optional">
                    All Optional Communications (Newsletter, Workshops, Courses &amp; Alerts)
                  </option>
                  <option value="newsletter">Biotech Career &amp; Research Newsletter Only</option>
                  <option value="opportunities">Optional Opportunity &amp; Application Updates</option>
                  <option value="workshops">Saved Workshop Updates</option>
                  <option value="courses">Saved Course Updates</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0B2A5B] to-[#14A3A0] hover:from-blue-900 hover:to-teal-700 disabled:opacity-60 text-white font-bold cursor-pointer"
              >
                {submitting ? 'Updating Preferences...' : 'Confirm Unsubscribe'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
