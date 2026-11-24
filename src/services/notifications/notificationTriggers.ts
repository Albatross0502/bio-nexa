/**
 * BIO-INEXA Phase 18 — Shared Notification Trigger Orchestrator
 *
 * Bridges legitimate business events (registration, verification, password reset,
 * opportunity submissions, moderation approvals/rejections, workshops, courses,
 * portal application updates, compliance/grievance alerts, and newsletter signups)
 * to BOTH persistent in-app notifications (`user_notifications`) and server-side
 * transactional emails (`email_notification_logs`), with deduplication and
 * honest delivery reporting.
 */

import type {
  NotificationCategory,
  NotificationUserRole,
  SavedItemType,
  UserNotificationRecord,
} from '../dashboard/dashboardHelpers.js';
import {
  type EmailDeliverySummary,
  type EmailPersistenceAdapter,
  type FetchLike,
  buildDedupeKey,
  buildUnsubscribeUrl,
  dispatchTransactionalEmail,
  getEmailProviderConfig,
  renderAdminAlertTemplate,
  renderApplicationStatusUpdateTemplate,
  renderApprovalOrRejectionTemplate,
  renderCourseNotificationTemplate,
  renderEmailVerificationTemplate,
  renderNewsletterConfirmationTemplate,
  renderOpportunitySubmissionTemplate,
  renderPasswordResetTemplate,
  renderRegistrationConfirmationTemplate,
  renderWorkshopNotificationTemplate,
} from './emailNotificationService.js';

export interface NotificationOrchestratorStore extends EmailPersistenceAdapter {
  createUserNotification(input: {
    userRole: NotificationUserRole;
    userId: string;
    category: NotificationCategory;
    title: string;
    message: string;
    link?: string;
    dedupeKey?: string | null;
  }): Promise<UserNotificationRecord> | UserNotificationRecord;
  getStudentsWhoSavedItem(
    itemType: SavedItemType,
    itemId: string
  ): Promise<Array<{ studentId: string; email: string; fullName: string }>> | Array<{ studentId: string; email: string; fullName: string }>;
}

export interface TriggerRuntimeOptions {
  env?: Record<string, string | undefined>;
  fetchImpl?: FetchLike;
}

export async function triggerEmailVerificationNotification(
  store: NotificationOrchestratorStore,
  params: {
    accountType: 'student' | 'company';
    userId: string;
    email: string;
    recipientName: string;
    rawToken: string;
    tokenHashPrefix: string;
    isResend?: boolean;
  },
  opts?: TriggerRuntimeOptions
): Promise<EmailDeliverySummary> {
  const cfg = getEmailProviderConfig(opts?.env);
  const path = params.accountType === 'company' ? '/company/verify-email' : '/student/verify-email';
  const verificationUrl = `${cfg.appBaseUrl}${path}?token=${encodeURIComponent(params.rawToken)}`;

  const template = renderEmailVerificationTemplate({
    recipientName: params.recipientName,
    accountType: params.accountType,
    verificationUrl,
    rawToken: params.rawToken,
  });

  const dedupeKey = buildDedupeKey([
    params.isResend ? 'resend_verify' : 'verify',
    params.accountType,
    params.userId,
    params.tokenHashPrefix.slice(0, 16),
  ]);

  return dispatchTransactionalEmail(store, {
    recipientEmail: params.email,
    recipientRole: params.accountType,
    recipientUserId: params.userId,
    dedupeKey,
    template,
    metadata: { accountType: params.accountType, isResend: Boolean(params.isResend) },
    env: opts?.env,
    fetchImpl: opts?.fetchImpl,
  });
}

export async function triggerPasswordResetNotification(
  store: NotificationOrchestratorStore,
  params: {
    accountType: 'student' | 'company' | 'admin';
    userId: string;
    email: string;
    recipientName: string;
    rawToken: string;
    tokenHashPrefix: string;
  },
  opts?: TriggerRuntimeOptions
): Promise<EmailDeliverySummary> {
  const cfg = getEmailProviderConfig(opts?.env);
  const path =
    params.accountType === 'company'
      ? '/company/reset-password'
      : params.accountType === 'admin'
      ? '/admin'
      : '/student/reset-password';
  const resetUrl = `${cfg.appBaseUrl}${path}?token=${encodeURIComponent(params.rawToken)}`;

  const template = renderPasswordResetTemplate({
    recipientName: params.recipientName,
    accountType: params.accountType,
    resetUrl,
  });

  const dedupeKey = buildDedupeKey([
    'pwd_reset',
    params.accountType,
    params.userId,
    params.tokenHashPrefix.slice(0, 16),
  ]);

  return dispatchTransactionalEmail(store, {
    recipientEmail: params.email,
    recipientRole: params.accountType,
    recipientUserId: params.userId,
    dedupeKey,
    template,
    metadata: { accountType: params.accountType },
    env: opts?.env,
    fetchImpl: opts?.fetchImpl,
  });
}

export async function triggerRegistrationConfirmationNotification(
  store: NotificationOrchestratorStore,
  params: {
    accountType: 'student' | 'company';
    userId: string;
    email: string;
    recipientName: string;
    organizationName?: string;
  },
  opts?: TriggerRuntimeOptions
): Promise<EmailDeliverySummary> {
  const cfg = getEmailProviderConfig(opts?.env);
  const dashboardUrl =
    params.accountType === 'company'
      ? `${cfg.appBaseUrl}/dashboard-company`
      : `${cfg.appBaseUrl}/dashboard-student`;

  const dedupeKey = buildDedupeKey(['reg_confirmed', params.accountType, params.userId]);

  await store.createUserNotification({
    userRole: params.accountType,
    userId: params.userId,
    category: 'account',
    title:
      params.accountType === 'company'
        ? 'Organization email verified'
        : 'Student email verified',
    message:
      params.accountType === 'company'
        ? 'Your work email is confirmed. Submit your employer verification credentials to publish verified openings.'
        : 'Your student email is confirmed. Your profile stays private by default.',
    link: params.accountType === 'company' ? '/dashboard-company' : '/dashboard-student',
    dedupeKey,
  });

  const template = renderRegistrationConfirmationTemplate({
    recipientName: params.recipientName,
    accountType: params.accountType,
    dashboardUrl,
    organizationName: params.organizationName,
  });

  return dispatchTransactionalEmail(store, {
    recipientEmail: params.email,
    recipientRole: params.accountType,
    recipientUserId: params.userId,
    dedupeKey,
    template,
    metadata: { organizationName: params.organizationName || '' },
    env: opts?.env,
    fetchImpl: opts?.fetchImpl,
  });
}

export async function triggerAdminAlertNotification(
  store: NotificationOrchestratorStore,
  params: {
    category: NotificationCategory;
    categoryLabel: string;
    title: string;
    summary: string;
    link?: string;
    dedupeKey: string;
    metadata?: Record<string, unknown>;
  },
  opts?: TriggerRuntimeOptions
): Promise<{ inApp: UserNotificationRecord; email: EmailDeliverySummary | null }> {
  const inApp = await store.createUserNotification({
    userRole: 'admin',
    userId: 'admin',
    category: params.category,
    title: params.title,
    message: params.summary,
    link: params.link || '/admin',
    dedupeKey: params.dedupeKey,
  });

  const cfg = getEmailProviderConfig(opts?.env);
  if (!cfg.adminNotificationEmail) {
    return { inApp, email: null };
  }

  const template = renderAdminAlertTemplate({
    alertTitle: params.title,
    categoryLabel: params.categoryLabel,
    summary: params.summary,
    adminUrl: `${cfg.appBaseUrl}${params.link || '/admin'}`,
  });

  const email = await dispatchTransactionalEmail(store, {
    recipientEmail: cfg.adminNotificationEmail,
    recipientRole: 'admin',
    recipientUserId: 'admin',
    dedupeKey: params.dedupeKey,
    template,
    metadata: params.metadata || {},
    env: opts?.env,
    fetchImpl: opts?.fetchImpl,
  });

  return { inApp, email };
}

export async function triggerOpportunitySubmissionNotification(
  store: NotificationOrchestratorStore,
  params: {
    submissionId: string;
    title: string;
    organization: string;
    opportunityType: string;
    recipientEmail?: string;
    recipientName?: string;
    recipientRole?: 'company' | 'public';
    recipientUserId?: string;
  },
  opts?: TriggerRuntimeOptions
): Promise<{ submitterEmail: EmailDeliverySummary | null; adminAlert: EmailDeliverySummary | null }> {
  const cfg = getEmailProviderConfig(opts?.env);
  let submitterEmail: EmailDeliverySummary | null = null;

  if (params.recipientEmail) {
    const template = renderOpportunitySubmissionTemplate({
      recipientName: params.recipientName || params.organization || 'Submitter',
      opportunityTitle: params.title,
      organization: params.organization,
      opportunityType: params.opportunityType,
      dashboardUrl:
        params.recipientRole === 'company' ? `${cfg.appBaseUrl}/dashboard-company` : undefined,
    });
    submitterEmail = await dispatchTransactionalEmail(store, {
      recipientEmail: params.recipientEmail,
      recipientRole: params.recipientRole || 'public',
      recipientUserId: params.recipientUserId || '',
      dedupeKey: buildDedupeKey(['opp_submit', params.submissionId, params.recipientEmail]),
      template,
      metadata: { submissionId: params.submissionId, opportunityType: params.opportunityType },
      env: opts?.env,
      fetchImpl: opts?.fetchImpl,
    });
  }

  const adminOutcome = await triggerAdminAlertNotification(
    store,
    {
      category: 'opportunity',
      categoryLabel: 'Opportunity Submission',
      title: `New ${params.opportunityType} submission: ${params.title}`,
      summary: `${params.organization} submitted "${params.title}" for moderation review.`,
      link: '/admin',
      dedupeKey: buildDedupeKey(['admin_opp_submit', params.submissionId]),
      metadata: { submissionId: params.submissionId },
    },
    opts
  );

  return { submitterEmail, adminAlert: adminOutcome.email };
}

export async function triggerModerationDecisionNotification(
  store: NotificationOrchestratorStore,
  params: {
    decision: 'approved' | 'rejected' | 'suspended' | 'reinstated';
    targetId: string;
    itemLabel: string;
    recipientEmail?: string;
    recipientName: string;
    recipientRole: 'company' | 'student' | 'public';
    recipientUserId?: string;
    notes?: string;
    actionPath?: string;
    inAppCategory?: NotificationCategory;
  },
  opts?: TriggerRuntimeOptions
): Promise<EmailDeliverySummary | null> {
  const cfg = getEmailProviderConfig(opts?.env);
  const dedupeKey = buildDedupeKey([
    'mod_decision',
    params.targetId,
    params.decision,
    (params.notes || '').slice(0, 32),
  ]);

  if (params.recipientUserId && (params.recipientRole === 'company' || params.recipientRole === 'student')) {
    const labelVerb =
      params.decision === 'approved'
        ? 'Approved'
        : params.decision === 'rejected'
        ? 'Not Approved'
        : params.decision === 'suspended'
        ? 'Suspended'
        : 'Reinstated';

    await store.createUserNotification({
      userRole: params.recipientRole,
      userId: params.recipientUserId,
      category: params.inAppCategory || 'verification',
      title: `${params.itemLabel} — ${labelVerb}`,
      message: params.notes
        ? `Status updated to ${labelVerb}. Notes: ${params.notes}`
        : `Status updated to ${labelVerb}.`,
      link: params.actionPath || (params.recipientRole === 'company' ? '/dashboard-company' : '/dashboard-student'),
      dedupeKey,
    });
  }

  if (!params.recipientEmail) return null;

  const template = renderApprovalOrRejectionTemplate({
    decision: params.decision,
    recipientName: params.recipientName,
    itemLabel: params.itemLabel,
    notes: params.notes,
    actionUrl: params.actionPath ? `${cfg.appBaseUrl}${params.actionPath}` : undefined,
  });

  return dispatchTransactionalEmail(store, {
    recipientEmail: params.recipientEmail,
    recipientRole: params.recipientRole,
    recipientUserId: params.recipientUserId || '',
    dedupeKey,
    template,
    metadata: { targetId: params.targetId, decision: params.decision },
    env: opts?.env,
    fetchImpl: opts?.fetchImpl,
  });
}

export async function triggerApplicationStatusNotification(
  store: NotificationOrchestratorStore,
  params: {
    applicationId: string;
    studentId?: string;
    studentEmail: string;
    studentName: string;
    jobTitle: string;
    organization: string;
    newStatus: string;
  },
  opts?: TriggerRuntimeOptions
): Promise<EmailDeliverySummary> {
  const cfg = getEmailProviderConfig(opts?.env);
  const dedupeKey = buildDedupeKey(['app_status', params.applicationId, params.newStatus]);

  if (params.studentId) {
    await store.createUserNotification({
      userRole: 'student',
      userId: params.studentId,
      category: 'application',
      title: `Portal application updated: ${params.newStatus}`,
      message: `${params.organization} updated your BIO-INEXA portal application for "${params.jobTitle}" to ${params.newStatus}.`,
      link: '/dashboard-student',
      dedupeKey,
    });
  }

  const unsubscribeUrl = buildUnsubscribeUrl(params.studentEmail, 'opportunities', cfg);
  const template = renderApplicationStatusUpdateTemplate({
    recipientName: params.studentName,
    jobTitle: params.jobTitle,
    organization: params.organization,
    newStatus: params.newStatus,
    dashboardUrl: `${cfg.appBaseUrl}/dashboard-student`,
    unsubscribeUrl,
  });

  return dispatchTransactionalEmail(store, {
    recipientEmail: params.studentEmail,
    recipientRole: params.studentId ? 'student' : 'public',
    recipientUserId: params.studentId || '',
    dedupeKey,
    template,
    unsubscribeUrl,
    metadata: { applicationId: params.applicationId, newStatus: params.newStatus },
    env: opts?.env,
    fetchImpl: opts?.fetchImpl,
  });
}

export async function triggerWorkshopNotifications(
  store: NotificationOrchestratorStore,
  params: {
    workshopId: string;
    workshopTitle: string;
    organizer: string;
    eventKind: 'submitted' | 'approved' | 'status_changed';
    summary: string;
    organizerEmail?: string;
    organizerName?: string;
    notifySavedStudents?: boolean;
  },
  opts?: TriggerRuntimeOptions
): Promise<{
  organizerEmailResult: EmailDeliverySummary | null;
  studentNotificationsSent: number;
}> {
  const cfg = getEmailProviderConfig(opts?.env);
  const workshopUrl = `${cfg.appBaseUrl}/workshops`;
  let organizerEmailResult: EmailDeliverySummary | null = null;

  if (params.organizerEmail) {
    const template = renderWorkshopNotificationTemplate({
      recipientName: params.organizerName || params.organizer,
      workshopTitle: params.workshopTitle,
      organizer: params.organizer,
      summary: params.summary,
      workshopUrl,
      isOptional: false,
    });
    organizerEmailResult = await dispatchTransactionalEmail(store, {
      recipientEmail: params.organizerEmail,
      recipientRole: 'public',
      dedupeKey: buildDedupeKey(['workshop_org', params.workshopId, params.eventKind, params.organizerEmail]),
      template,
      metadata: { workshopId: params.workshopId, eventKind: params.eventKind },
      env: opts?.env,
      fetchImpl: opts?.fetchImpl,
    });
  }

  if (params.eventKind === 'submitted') {
    await triggerAdminAlertNotification(
      store,
      {
        category: 'workshop',
        categoryLabel: 'Workshop Submission',
        title: `New workshop submitted: ${params.workshopTitle}`,
        summary: `${params.organizer} submitted "${params.workshopTitle}" for admin approval.`,
        link: '/admin',
        dedupeKey: buildDedupeKey(['admin_workshop_submit', params.workshopId]),
        metadata: { workshopId: params.workshopId },
      },
      opts
    );
  }

  let studentNotificationsSent = 0;
  if (params.notifySavedStudents) {
    const savedStudents = await store.getStudentsWhoSavedItem('workshop', params.workshopId);
    for (const st of savedStudents) {
      const dedupeKey = buildDedupeKey(['workshop_student', params.workshopId, params.eventKind, st.studentId]);
      await store.createUserNotification({
        userRole: 'student',
        userId: st.studentId,
        category: 'workshop',
        title: `Saved Workshop Update: ${params.workshopTitle}`,
        message: params.summary,
        link: '/workshops',
        dedupeKey,
      });

      const unsubscribeUrl = buildUnsubscribeUrl(st.email, 'workshops', cfg);
      const template = renderWorkshopNotificationTemplate({
        recipientName: st.fullName,
        workshopTitle: params.workshopTitle,
        organizer: params.organizer,
        summary: params.summary,
        workshopUrl,
        isOptional: true,
        unsubscribeUrl,
      });
      await dispatchTransactionalEmail(store, {
        recipientEmail: st.email,
        recipientRole: 'student',
        recipientUserId: st.studentId,
        dedupeKey,
        template,
        unsubscribeUrl,
        metadata: { workshopId: params.workshopId, eventKind: params.eventKind },
        env: opts?.env,
        fetchImpl: opts?.fetchImpl,
      });
      studentNotificationsSent += 1;
    }
  }

  return { organizerEmailResult, studentNotificationsSent };
}

export async function triggerCourseUpdateNotifications(
  store: NotificationOrchestratorStore,
  params: {
    courseId: string;
    courseTitle: string;
    providerName: string;
    statusLabel: string;
    summary: string;
  },
  opts?: TriggerRuntimeOptions
): Promise<{ notifiedStudents: number }> {
  const cfg = getEmailProviderConfig(opts?.env);
  const courseUrl = `${cfg.appBaseUrl}/courses`;
  const savedStudents = await store.getStudentsWhoSavedItem('course', params.courseId);

  let notifiedStudents = 0;
  for (const st of savedStudents) {
    const dedupeKey = buildDedupeKey(['course_student', params.courseId, params.statusLabel, st.studentId]);
    await store.createUserNotification({
      userRole: 'student',
      userId: st.studentId,
      category: 'course',
      title: `Saved Course Update: ${params.courseTitle}`,
      message: params.summary,
      link: '/courses',
      dedupeKey,
    });

    const unsubscribeUrl = buildUnsubscribeUrl(st.email, 'courses', cfg);
    const template = renderCourseNotificationTemplate({
      recipientName: st.fullName,
      courseTitle: params.courseTitle,
      providerName: params.providerName,
      summary: params.summary,
      courseUrl,
      unsubscribeUrl,
    });

    await dispatchTransactionalEmail(store, {
      recipientEmail: st.email,
      recipientRole: 'student',
      recipientUserId: st.studentId,
      dedupeKey,
      template,
      unsubscribeUrl,
      metadata: { courseId: params.courseId, statusLabel: params.statusLabel },
      env: opts?.env,
      fetchImpl: opts?.fetchImpl,
    });
    notifiedStudents += 1;
  }

  return { notifiedStudents };
}

export async function triggerNewsletterConfirmation(
  store: NotificationOrchestratorStore,
  email: string,
  opts?: TriggerRuntimeOptions
): Promise<EmailDeliverySummary> {
  const cfg = getEmailProviderConfig(opts?.env);
  const unsubscribeUrl = buildUnsubscribeUrl(email, 'newsletter', cfg);
  const template = renderNewsletterConfirmationTemplate({ email, unsubscribeUrl });
  return dispatchTransactionalEmail(store, {
    recipientEmail: email,
    recipientRole: 'public',
    dedupeKey: buildDedupeKey(['newsletter_confirm', email]),
    template,
    unsubscribeUrl,
    metadata: { source: 'newsletter_signup' },
    env: opts?.env,
    fetchImpl: opts?.fetchImpl,
  });
}
