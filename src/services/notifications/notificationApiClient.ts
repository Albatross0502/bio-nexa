/**
 * BIO-INEXA Phase 18 — Client API for Notification Preferences, Email History & Admin Center
 *
 * Never handles or receives email provider API keys — only communicates with
 * server-side endpoints using HttpOnly session cookies or signed unsubscribe tokens.
 */

import type { UserNotificationRecord } from '../dashboard/dashboardHelpers';

export interface ClientEmailDeliverySummary {
  delivered: boolean;
  status: 'sent' | 'failed' | 'not_configured' | 'suppressed_unsubscribed' | 'deduplicated';
  provider: 'resend' | 'postmark' | 'none';
  logId: string;
  providerMessageId?: string;
  errorMessage?: string;
  userFacingMessage: string;
}

export interface ClientEmailPreferences {
  email: string;
  userRole: 'student' | 'company' | 'admin' | 'public';
  userId: string;
  optionalOpportunityAlerts: boolean;
  optionalWorkshopUpdates: boolean;
  optionalCourseUpdates: boolean;
  optionalNewsletter: boolean;
  unsubscribedAllOptional: boolean;
  updatedAt: string;
}

export interface ClientEmailLogItem {
  id: string;
  eventType: string;
  category: 'transactional' | 'optional';
  recipientEmail: string;
  recipientRole: string;
  subject: string;
  provider: 'resend' | 'postmark' | 'none';
  status: 'sent' | 'failed' | 'not_configured' | 'suppressed_unsubscribed' | 'deduplicated';
  providerMessageId: string;
  errorMessage: string;
  attemptCount: number;
  createdAt: string;
  sentAt: string | null;
}

export interface ClientEmailProviderStatus {
  provider: 'resend' | 'postmark' | 'none';
  configured: boolean;
  fromAddress: string;
  replyTo: string;
  adminNotificationConfigured: boolean;
  appBaseUrl: string;
  honestNotice: string;
}

export interface AdminNotificationsOverview {
  providerStatus: ClientEmailProviderStatus;
  adminNotifications: UserNotificationRecord[];
  unreadAdminCount: number;
  emailLogs: ClientEmailLogItem[];
  summary: {
    totalLogs: number;
    sent: number;
    failed: number;
    notConfigured: number;
    suppressed: number;
  };
}

async function parseNotificationJson<T>(res: Response, fallbackMsg: string): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || data?.error || fallbackMsg);
  }
  return data as T;
}

export const notificationApi = {
  // Public signed-token or email unsubscribe controls
  async getPublicPreferencesByToken(token: string): Promise<{
    email: string;
    scope: string;
    preferences: ClientEmailPreferences;
  }> {
    const res = await fetch(
      `/api/notifications/preferences?token=${encodeURIComponent(token)}`,
      { method: 'GET', credentials: 'same-origin' }
    );
    return parseNotificationJson(res, 'Unable to load email communication preferences.');
  },

  async updatePublicUnsubscribe(payload: {
    token?: string;
    email?: string;
    scope?: 'all_optional' | 'opportunities' | 'workshops' | 'courses' | 'newsletter';
    preferences?: Partial<{
      optionalOpportunityAlerts: boolean;
      optionalWorkshopUpdates: boolean;
      optionalCourseUpdates: boolean;
      optionalNewsletter: boolean;
      unsubscribedAllOptional: boolean;
    }>;
  }): Promise<{
    success: boolean;
    message: string;
    preferences: ClientEmailPreferences;
  }> {
    const res = await fetch('/api/notifications/unsubscribe', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return parseNotificationJson(res, 'Unable to update unsubscribe preferences.');
  },

  // Student dashboard preferences & email delivery history
  async getStudentNotificationPreferences(): Promise<{
    preferences: ClientEmailPreferences;
    emailHistory: ClientEmailLogItem[];
    providerConfigured: boolean;
  }> {
    const res = await fetch('/api/student/notification-preferences', {
      method: 'GET',
      credentials: 'include',
    });
    return parseNotificationJson(res, 'Unable to load student notification preferences.');
  },

  async updateStudentNotificationPreferences(
    patch: Partial<{
      optionalOpportunityAlerts: boolean;
      optionalWorkshopUpdates: boolean;
      optionalCourseUpdates: boolean;
      optionalNewsletter: boolean;
      unsubscribedAllOptional: boolean;
    }>
  ): Promise<{ success: boolean; preferences: ClientEmailPreferences }> {
    const res = await fetch('/api/student/notification-preferences', {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    return parseNotificationJson(res, 'Unable to save student notification preferences.');
  },

  // Company dashboard preferences & email delivery history
  async getCompanyNotificationPreferences(): Promise<{
    preferences: ClientEmailPreferences;
    emailHistory: ClientEmailLogItem[];
    providerConfigured: boolean;
  }> {
    const res = await fetch('/api/company/notification-preferences', {
      method: 'GET',
      credentials: 'include',
    });
    return parseNotificationJson(res, 'Unable to load employer notification preferences.');
  },

  async updateCompanyNotificationPreferences(
    patch: Partial<{
      optionalOpportunityAlerts: boolean;
      optionalWorkshopUpdates: boolean;
      optionalCourseUpdates: boolean;
      optionalNewsletter: boolean;
      unsubscribedAllOptional: boolean;
    }>
  ): Promise<{ success: boolean; preferences: ClientEmailPreferences }> {
    const res = await fetch('/api/company/notification-preferences', {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    return parseNotificationJson(res, 'Unable to save employer notification preferences.');
  },

  // Admin notification center & delivery history
  async getAdminNotificationsOverview(filters?: {
    status?: string;
    eventType?: string;
  }): Promise<AdminNotificationsOverview> {
    const params = new URLSearchParams();
    if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
    if (filters?.eventType && filters.eventType !== 'all') params.set('eventType', filters.eventType);
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`/api/admin/notifications${qs}`, {
      method: 'GET',
      credentials: 'include',
    });
    return parseNotificationJson(res, 'Unable to load administrator notifications & email logs.');
  },

  async markAdminNotificationRead(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`/api/admin/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
      credentials: 'include',
    });
    return parseNotificationJson(res, 'Unable to mark notification as read.');
  },

  async markAllAdminNotificationsRead(): Promise<{ success: boolean; markedRead: number }> {
    const res = await fetch('/api/admin/notifications/read-all', {
      method: 'POST',
      credentials: 'include',
    });
    return parseNotificationJson(res, 'Unable to mark all admin notifications as read.');
  },

  async retryAdminEmailLog(id: string): Promise<{
    success: boolean;
    delivery: ClientEmailDeliverySummary;
  }> {
    const res = await fetch(`/api/admin/notifications/email-logs/${encodeURIComponent(id)}/retry`, {
      method: 'POST',
      credentials: 'include',
    });
    return parseNotificationJson(res, 'Unable to retry email delivery.');
  },
};
