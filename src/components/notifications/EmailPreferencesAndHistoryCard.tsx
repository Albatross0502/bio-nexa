import React, { useCallback, useEffect, useState } from 'react';
import {
  Mail,
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Ban,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ClientEmailLogItem,
  ClientEmailPreferences,
  notificationApi,
} from '../../services/notifications/notificationApiClient';

interface EmailPreferencesAndHistoryCardProps {
  role: 'student' | 'company';
}

export const EmailPreferencesAndHistoryCard: React.FC<EmailPreferencesAndHistoryCardProps> = ({
  role,
}) => {
  const { addToast, navigate } = useApp();

  const [preferences, setPreferences] = useState<ClientEmailPreferences | null>(null);
  const [emailHistory, setEmailHistory] = useState<ClientEmailLogItem[]>([]);
  const [providerConfigured, setProviderConfigured] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data =
        role === 'student'
          ? await notificationApi.getStudentNotificationPreferences()
          : await notificationApi.getCompanyNotificationPreferences();
      setPreferences(data.preferences);
      setEmailHistory(data.emailHistory || []);
      setProviderConfigured(Boolean(data.providerConfigured));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load email communication preferences and history.');
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleField = (
    field:
      | 'optionalOpportunityAlerts'
      | 'optionalWorkshopUpdates'
      | 'optionalCourseUpdates'
      | 'optionalNewsletter'
      | 'unsubscribedAllOptional'
  ) => {
    if (!preferences) return;
    setSavedNotice(null);
    if (field === 'unsubscribedAllOptional') {
      const nextAll = !preferences.unsubscribedAllOptional;
      setPreferences({
        ...preferences,
        unsubscribedAllOptional: nextAll,
        optionalOpportunityAlerts: nextAll ? false : preferences.optionalOpportunityAlerts,
        optionalWorkshopUpdates: nextAll ? false : preferences.optionalWorkshopUpdates,
        optionalCourseUpdates: nextAll ? false : preferences.optionalCourseUpdates,
        optionalNewsletter: nextAll ? false : preferences.optionalNewsletter,
      });
      return;
    }
    const nextVal = !preferences[field];
    setPreferences({
      ...preferences,
      [field]: nextVal,
      unsubscribedAllOptional: nextVal ? false : preferences.unsubscribedAllOptional,
    });
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preferences) return;
    setSaving(true);
    setErrorMsg(null);
    setSavedNotice(null);
    try {
      const payload = {
        optionalOpportunityAlerts: preferences.optionalOpportunityAlerts,
        optionalWorkshopUpdates: preferences.optionalWorkshopUpdates,
        optionalCourseUpdates: preferences.optionalCourseUpdates,
        optionalNewsletter: preferences.optionalNewsletter,
        unsubscribedAllOptional: preferences.unsubscribedAllOptional,
      };
      const res =
        role === 'student'
          ? await notificationApi.updateStudentNotificationPreferences(payload)
          : await notificationApi.updateCompanyNotificationPreferences(payload);
      setPreferences(res.preferences);
      setSavedNotice('Optional email communication preferences saved.');
      addToast('Email notification preferences saved.', 'success');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to save email communication preferences.');
    } finally {
      setSaving(false);
    }
  };

  const renderStatusBadge = (status: ClientEmailLogItem['status']) => {
    switch (status) {
      case 'sent':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold text-[10px]">
            <CheckCircle2 className="w-3 h-3" />
            Sent
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 font-bold text-[10px]">
            <XCircle className="w-3 h-3" />
            Failed
          </span>
        );
      case 'not_configured':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold text-[10px]">
            <AlertTriangle className="w-3 h-3" />
            Not Configured
          </span>
        );
      case 'suppressed_unsubscribed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[10px]">
            <Ban className="w-3 h-3" />
            Suppressed (Unsubscribed)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 font-bold text-[10px]">
            {status}
          </span>
        );
    }
  };

  if (loading && !preferences) {
    return (
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 text-xs flex items-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin" />
        <span>Loading email communication preferences &amp; history...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 font-semibold"
        >
          {errorMsg}
        </div>
      )}

      {/* Card 1: Optional Email Communication Preferences & Unsubscribe Controls */}
      {preferences && (
        <form
          onSubmit={handleSavePreferences}
          className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#0B2A5B] dark:text-sky-400" />
                <span>Optional Email Communication Preferences</span>
              </h3>
              <p className="text-slate-500 mt-0.5">
                Choose which optional email updates BIO-INEXA may send to{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {preferences.email}
                </span>
                . Essential security emails (verification, password resets, account moderation) stay active.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/unsubscribe')}
              className="text-[11px] font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
            >
              Public Unsubscribe Page &rarr;
            </button>
          </div>

          {savedNotice && (
            <div
              role="status"
              className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <input
                type="checkbox"
                checked={preferences.optionalOpportunityAlerts}
                onChange={() => toggleField('optionalOpportunityAlerts')}
                className="mt-0.5 rounded border-slate-300 text-[#0B2A5B] focus:ring-[#0B2A5B]"
              />
              <div>
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  {role === 'student'
                    ? 'Opportunity & Application Status Emails'
                    : 'Employer Opportunity & Portal Activity Alerts'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {role === 'student'
                    ? 'Receive email alerts when portal application statuses change.'
                    : 'Optional updates on opportunity activity and employer digests.'}
                </div>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <input
                type="checkbox"
                checked={preferences.optionalWorkshopUpdates}
                onChange={() => toggleField('optionalWorkshopUpdates')}
                className="mt-0.5 rounded border-slate-300 text-[#0B2A5B] focus:ring-[#0B2A5B]"
              />
              <div>
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  Workshop Updates
                </div>
                <div className="text-[11px] text-slate-500">
                  Receive updates when saved or submitted biotech workshops change status.
                </div>
              </div>
            </label>

            {role === 'student' && (
              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <input
                  type="checkbox"
                  checked={preferences.optionalCourseUpdates}
                  onChange={() => toggleField('optionalCourseUpdates')}
                  className="mt-0.5 rounded border-slate-300 text-[#0B2A5B] focus:ring-[#0B2A5B]"
                />
                <div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    Saved Course Updates
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Receive updates when a course you saved is approved or updated.
                  </div>
                </div>
              </label>
            )}

            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <input
                type="checkbox"
                checked={preferences.optionalNewsletter}
                onChange={() => toggleField('optionalNewsletter')}
                className="mt-0.5 rounded border-slate-300 text-[#0B2A5B] focus:ring-[#0B2A5B]"
              />
              <div>
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  Biotech Career &amp; Research Newsletter
                </div>
                <div className="text-[11px] text-slate-500">
                  Optional curated digest of verified life sciences openings and research news.
                </div>
              </div>
            </label>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences.unsubscribedAllOptional}
              onChange={() => toggleField('unsubscribedAllOptional')}
              className="mt-0.5 rounded border-rose-300 text-rose-600 focus:ring-rose-600"
            />
            <div>
              <div className="font-bold text-rose-900 dark:text-rose-200">
                Unsubscribe from All Optional Communications
              </div>
              <div className="text-[11px] text-rose-700/80 dark:text-rose-300/80">
                Turns off all non-essential emails immediately without affecting account security notices.
              </div>
            </div>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
              <span>Persisted server-side in BIO-INEXA database</span>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#0B2A5B] hover:bg-blue-900 disabled:opacity-60 text-white font-bold cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Email Preferences'}
            </button>
          </div>
        </form>
      )}

      {/* Card 2: Email Delivery History (Honest Server Audit Log) */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#0B2A5B] dark:text-sky-400" />
              <span>Email Notification History ({emailHistory.length})</span>
            </h3>
            <p className="text-slate-500 mt-0.5">
              Truthful server-side log of every transactional or optional email triggered for your address.
            </p>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {!providerConfigured && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/70 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Outbound Email Not Configured on Server:</strong> No transactional email provider API key is active in this environment. Triggered email events are logged truthfully below as <strong>Not Configured</strong> instead of displaying fake delivery confirmations.
            </span>
          </div>
        )}

        {emailHistory.length === 0 ? (
          <div className="p-5 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-500">
            No email delivery records logged for your account yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden">
            {emailHistory.map((item) => (
              <div
                key={item.id}
                className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {item.subject}
                    </span>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {item.eventType}
                    </span>
                  </div>
                  {item.errorMessage && (
                    <div className="text-[11px] text-rose-600 dark:text-rose-400">
                      {item.errorMessage}
                    </div>
                  )}
                  <div className="text-[11px] text-slate-400">
                    {new Date(item.createdAt).toLocaleString()} · Provider: {item.provider}
                  </div>
                </div>
                <div className="shrink-0">{renderStatusBadge(item.status)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
