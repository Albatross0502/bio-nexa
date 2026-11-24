import React, { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Mail,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  RotateCcw,
  Filter,
  Inbox,
  Ban,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AdminNotificationsOverview,
  ClientEmailLogItem,
  notificationApi,
} from '../../services/notifications/notificationApiClient';

const EVENT_TYPE_OPTIONS = [
  { value: 'all', label: 'All Event Types' },
  { value: 'email_verification', label: 'Email Verification' },
  { value: 'password_reset', label: 'Password Reset' },
  { value: 'registration_confirmation', label: 'Registration Confirmation' },
  { value: 'opportunity_submission', label: 'Opportunity Submission' },
  { value: 'admin_alert', label: 'Administrator Alert' },
  { value: 'approval_notice', label: 'Approval Notice' },
  { value: 'rejection_notice', label: 'Rejection Notice' },
  { value: 'application_update', label: 'Application Status Update' },
  { value: 'workshop_notification', label: 'Workshop Notification' },
  { value: 'course_notification', label: 'Course Notification' },
  { value: 'newsletter_confirmation', label: 'Newsletter Confirmation' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Delivery Statuses' },
  { value: 'sent', label: 'Sent (Provider Accepted)' },
  { value: 'failed', label: 'Failed (Delivery Error)' },
  { value: 'not_configured', label: 'Not Configured (No Server Key)' },
  { value: 'suppressed_unsubscribed', label: 'Suppressed (Unsubscribed)' },
];

export const AdminNotificationsPanel: React.FC = () => {
  const { addToast, navigate } = useApp();

  const [overview, setOverview] = useState<AdminNotificationsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [eventFilter, setEventFilter] = useState<string>('all');
  const [retryingLogId, setRetryingLogId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const loadOverview = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setErrorMsg(null);
      try {
        const data = await notificationApi.getAdminNotificationsOverview({
          status: statusFilter,
          eventType: eventFilter,
        });
        setOverview(data);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Unable to load administrator notifications & email delivery history.');
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, eventFilter]
  );

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleMarkRead = async (id: string) => {
    try {
      await notificationApi.markAdminNotificationRead(id);
      await loadOverview(true);
    } catch (err: any) {
      addToast(err?.message || 'Could not mark notification as read.', 'error');
    }
  };

  const handleMarkAllRead = async () => {
    setBusyAction(true);
    try {
      const res = await notificationApi.markAllAdminNotificationsRead();
      addToast(`Marked ${res.markedRead} administrator notification(s) as read.`, 'success');
      await loadOverview(true);
    } catch (err: any) {
      addToast(err?.message || 'Could not mark all notifications as read.', 'error');
    } finally {
      setBusyAction(false);
    }
  };

  const handleRetryEmail = async (log: ClientEmailLogItem) => {
    setRetryingLogId(log.id);
    try {
      const res = await notificationApi.retryAdminEmailLog(log.id);
      if (res.delivery.delivered) {
        addToast(`Email delivered via ${res.delivery.provider}.`, 'success');
      } else {
        addToast(res.delivery.userFacingMessage || 'Retry recorded; delivery not completed.', 'info');
      }
      await loadOverview(true);
    } catch (err: any) {
      addToast(err?.message || 'Unable to retry email delivery.', 'error');
    } finally {
      setRetryingLogId(null);
    }
  };

  const renderStatusBadge = (status: ClientEmailLogItem['status']) => {
    switch (status) {
      case 'sent':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold text-[10px]">
            <CheckCircle2 className="w-3 h-3" />
            Sent
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 font-bold text-[10px]">
            <XCircle className="w-3 h-3" />
            Failed
          </span>
        );
      case 'not_configured':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold text-[10px]">
            <AlertTriangle className="w-3 h-3" />
            Not Configured
          </span>
        );
      case 'suppressed_unsubscribed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[10px]">
            <Ban className="w-3 h-3" />
            Suppressed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 font-bold text-[10px]">
            {status}
          </span>
        );
    }
  };

  if (loading && !overview) {
    return (
      <div className="p-10 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 text-xs flex items-center justify-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin" />
        <span>Loading administrator notification center &amp; email delivery logs...</span>
      </div>
    );
  }

  const provider = overview?.providerStatus;
  const summary = overview?.summary;

  return (
    <div className="space-y-6 text-xs">
      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => loadOverview()}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. Transactional Email Provider Configuration Status (Honest — Zero Secrets Exposed) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Mail className="w-4 h-4 text-[#0B2A5B] dark:text-sky-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Transactional Email Provider &amp; Delivery Status
              </h2>
              {provider?.configured ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Live Provider: {provider.provider.toUpperCase()}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[11px] font-bold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Server Key Not Configured
                </span>
              )}
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
              {provider?.honestNotice ||
                'Email credentials are strictly stored in server-side environment variables (RESEND_API_KEY or POSTMARK_SERVER_TOKEN) and are never exposed to the browser.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadOverview(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Logs</span>
          </button>
        </div>

        {/* Provider Metadata Row (Non-secret settings only) */}
        {provider && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Active Provider
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {provider.configured ? provider.provider.toUpperCase() : 'None (Audit-Only Mode)'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Sender Address
              </div>
              <div className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 mt-1 truncate">
                {provider.fromAddress}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Admin Alert Email
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {provider.adminNotificationConfigured ? 'Configured (Server-Side)' : 'Not Set'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Delivery Summary
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] font-bold">
                <span className="text-emerald-700 dark:text-emerald-400">
                  {summary?.sent ?? 0} Sent
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-rose-700 dark:text-rose-400">
                  {summary?.failed ?? 0} Failed
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-amber-700 dark:text-amber-400">
                  {summary?.notConfigured ?? 0} Unconfigured
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Administrator Alerts Inbox */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#0B2A5B] dark:text-sky-400" />
              <span>Administrator Alerts Inbox</span>
              {(overview?.unreadAdminCount ?? 0) > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                  {overview?.unreadAdminCount} Unread
                </span>
              )}
            </h3>
            <p className="text-slate-500 mt-0.5">
              Real-time operational notifications for new opportunity submissions, employer verifications, workshops, reported listings, compliance tickets, and contact messages.
            </p>
          </div>
          {(overview?.unreadAdminCount ?? 0) > 0 && (
            <button
              type="button"
              disabled={busyAction}
              onClick={handleMarkAllRead}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
            >
              Mark All Read
            </button>
          )}
        </div>

        {!overview?.adminNotifications?.length ? (
          <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-500 flex flex-col items-center gap-2">
            <Inbox className="w-5 h-5 text-slate-400" />
            <span>No administrator alert notifications recorded yet.</span>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-96 overflow-y-auto">
            {overview.adminNotifications.map((ntf) => (
              <div
                key={ntf.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  ntf.isRead ? '' : 'bg-sky-50/60 dark:bg-sky-950/20'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!ntf.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#0B2A5B] dark:bg-sky-400" />
                    )}
                    <span className="font-bold text-slate-900 dark:text-slate-100">{ntf.title}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold uppercase">
                      {ntf.category}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">{ntf.message}</p>
                  <div className="text-[11px] text-slate-400">
                    {new Date(ntf.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!ntf.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(ntf.id)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                  {ntf.link && ntf.link !== '/admin' && (
                    <button
                      type="button"
                      onClick={() => navigate(ntf.link)}
                      className="px-3 py-1.5 rounded-lg bg-[#0B2A5B] hover:bg-blue-900 text-white font-bold cursor-pointer"
                    >
                      Inspect
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Transactional Email Delivery History & Failure Retry */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Email Delivery History &amp; Audit Log ({overview?.emailLogs?.length ?? 0})
            </h3>
            <p className="text-slate-500 mt-0.5">
              Every triggered transactional and optional email attempt is logged with deduplication keys, provider outcomes, and retry controls.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-slate-500">
              <Filter className="w-3.5 h-3.5" />
            </div>
            <select
              aria-label="Filter email logs by delivery status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter email logs by event type"
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold"
            >
              {EVENT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!overview?.emailLogs?.length ? (
          <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-500">
            No email delivery logs match the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2.5 px-3 font-bold">Time</th>
                  <th className="py-2.5 px-3 font-bold">Event &amp; Category</th>
                  <th className="py-2.5 px-3 font-bold">Recipient</th>
                  <th className="py-2.5 px-3 font-bold">Subject &amp; Outcome</th>
                  <th className="py-2.5 px-3 font-bold">Status</th>
                  <th className="py-2.5 px-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {overview.emailLogs.map((log) => {
                  const canRetry = log.status === 'failed' || log.status === 'not_configured';
                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 align-top"
                    >
                      <td className="py-3 px-3 whitespace-nowrap text-[11px] text-slate-500">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-slate-100 font-mono text-[11px]">
                          {log.eventType}
                        </div>
                        <div className="text-[10px] text-slate-500 uppercase">{log.category}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {log.recipientEmail}
                        </div>
                        <div className="text-[10px] text-slate-500 uppercase">
                          {log.recipientRole}
                        </div>
                      </td>
                      <td className="py-3 px-3 max-w-sm">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {log.subject}
                        </div>
                        {log.errorMessage && (
                          <div className="text-[11px] text-rose-600 dark:text-rose-400 mt-0.5 break-words">
                            {log.errorMessage}
                          </div>
                        )}
                        {log.providerMessageId && (
                          <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                            Provider ID: {log.providerMessageId}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="space-y-1">
                          {renderStatusBadge(log.status)}
                          <div className="text-[10px] text-slate-400">
                            {log.provider} · {log.attemptCount} attempt
                            {log.attemptCount === 1 ? '' : 's'}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        {canRetry ? (
                          <button
                            type="button"
                            disabled={retryingLogId === log.id}
                            onClick={() => handleRetryEmail(log)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 font-bold disabled:opacity-50 cursor-pointer"
                          >
                            <RotateCcw
                              className={`w-3 h-3 ${retryingLogId === log.id ? 'animate-spin' : ''}`}
                            />
                            <span>{retryingLogId === log.id ? 'Retrying...' : 'Retry'}</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
