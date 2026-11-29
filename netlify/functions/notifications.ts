/**
 * BIO-INEXA Phase 18 — Netlify Serverless Function for Notification Preferences,
 * Public Unsubscribe Controls & Admin Notification Center
 *
 * Routed via netlify.toml:
 *   - /api/notifications/*        -> /.netlify/functions/notifications/:splat
 *   - /api/admin/notifications    -> /.netlify/functions/notifications/admin
 *   - /api/admin/notifications/*  -> /.netlify/functions/notifications/admin/:splat
 */

import { getSupabaseRepository } from './_shared/supabaseDb';
import { requireServerlessAdminAuthAsync } from './_shared/serverlessAuth';
import {
  type EmailDeliveryStatus,
  type EmailEventType,
  getDefaultEmailPreferences,
  getPublicEmailProviderStatus,
  isValidNotificationEmail,
  retryEmailNotificationLog,
  verifyUnsubscribeToken,
} from '../../src/services/notifications/emailNotificationService';
import {
  errorResponse,
  handleCorsPreflight,
  jsonResponse,
  type NetlifyEvent,
  type NetlifyResponse,
  parseJsonBody,
} from './_shared/http';

const ALLOWED_METHODS = ['GET', 'POST', 'PATCH', 'OPTIONS'];

function extractSubPath(rawPath: string): string {
  return rawPath
    .replace(/^\/\.netlify\/functions\/notifications\/?/, '')
    .replace(/^\/api\/notifications\/?/, '')
    .replace(/^\/api\/admin\/notifications\/?/, 'admin/')
    .replace(/\/+$/, '');
}

export const handler = async (event: NetlifyEvent): Promise<NetlifyResponse> => {
  const preflight = handleCorsPreflight(event, ALLOWED_METHODS);
  if (preflight) return preflight;

  const repo = getSupabaseRepository();
  if (!repo) {
    return errorResponse(
      event,
      503,
      'Database Not Configured',
      'Supabase server credentials are required in serverless production.',
      { code: 'SUPABASE_NOT_CONFIGURED', allowedMethods: ALLOWED_METHODS }
    );
  }

  const subPath = extractSubPath(event.path || '');
  const method = (event.httpMethod || 'GET').toUpperCase();

  try {
    // Public signed-token lookup: GET /api/notifications/preferences?token=...
    if (subPath === 'preferences' && method === 'GET') {
      const token = String(event.queryStringParameters?.token || '').trim();
      if (!token) {
        return errorResponse(
          event,
          400,
          'Validation Error',
          'A signed unsubscribe token is required.',
          { code: 'MISSING_TOKEN', allowedMethods: ['GET'] }
        );
      }
      const verified = verifyUnsubscribeToken(token);
      if (!verified.valid || !verified.email) {
        return errorResponse(
          event,
          400,
          'Invalid Token',
          verified.error || 'Invalid unsubscribe link.',
          { code: 'INVALID_UNSUBSCRIBE_TOKEN', allowedMethods: ['GET'] }
        );
      }
      const prefs =
        (await repo.getEmailPreferences(verified.email)) ||
        getDefaultEmailPreferences(verified.email);
      return jsonResponse(
        event,
        200,
        {
          success: true,
          email: verified.email,
          scope: verified.scope || 'all_optional',
          preferences: prefs,
        },
        ['GET']
      );
    }

    // Public unsubscribe: POST /api/notifications/unsubscribe
    if (subPath === 'unsubscribe' && method === 'POST') {
      const parsedBody = parseJsonBody(event);
      if (!parsedBody.ok) {
        return errorResponse(event, 400, 'Invalid JSON', parsedBody.message, {
          code: 'INVALID_JSON',
          allowedMethods: ['POST'],
        });
      }
      const body = parsedBody.data;
      const token = typeof body.token === 'string' ? body.token.trim() : '';
      let targetEmail = '';
      let scope = typeof body.scope === 'string' ? body.scope.trim() : 'all_optional';

      if (token) {
        const verified = verifyUnsubscribeToken(token);
        if (!verified.valid || !verified.email) {
          return errorResponse(
            event,
            400,
            'Invalid Token',
            verified.error || 'Invalid unsubscribe token.',
            { code: 'INVALID_UNSUBSCRIBE_TOKEN', allowedMethods: ['POST'] }
          );
        }
        targetEmail = verified.email;
        if (!body.scope && verified.scope) scope = verified.scope;
      } else if (typeof body.email === 'string' && isValidNotificationEmail(body.email)) {
        targetEmail = body.email.trim().toLowerCase();
      } else {
        return errorResponse(
          event,
          400,
          'Validation Error',
          'Provide a valid email address or signed unsubscribe token.',
          { code: 'INVALID_EMAIL_OR_TOKEN', allowedMethods: ['POST'] }
        );
      }

      const explicitPrefs =
        body.preferences && typeof body.preferences === 'object'
          ? (body.preferences as Record<string, unknown>)
          : null;
      const patch: Record<string, boolean> = {};
      if (explicitPrefs) {
        if (typeof explicitPrefs.optionalOpportunityAlerts === 'boolean') {
          patch.optionalOpportunityAlerts = explicitPrefs.optionalOpportunityAlerts;
        }
        if (typeof explicitPrefs.optionalWorkshopUpdates === 'boolean') {
          patch.optionalWorkshopUpdates = explicitPrefs.optionalWorkshopUpdates;
        }
        if (typeof explicitPrefs.optionalCourseUpdates === 'boolean') {
          patch.optionalCourseUpdates = explicitPrefs.optionalCourseUpdates;
        }
        if (typeof explicitPrefs.optionalNewsletter === 'boolean') {
          patch.optionalNewsletter = explicitPrefs.optionalNewsletter;
        }
        if (typeof explicitPrefs.unsubscribedAllOptional === 'boolean') {
          patch.unsubscribedAllOptional = explicitPrefs.unsubscribedAllOptional;
        }
      } else {
        if (scope === 'workshops') patch.optionalWorkshopUpdates = false;
        else if (scope === 'courses') patch.optionalCourseUpdates = false;
        else if (scope === 'newsletter') patch.optionalNewsletter = false;
        else if (scope === 'opportunities') patch.optionalOpportunityAlerts = false;
        else patch.unsubscribedAllOptional = true;
      }

      const updated = await repo.upsertEmailPreferences(targetEmail, patch);
      return jsonResponse(
        event,
        200,
        {
          success: true,
          preferences: updated,
          message: updated.unsubscribedAllOptional
            ? 'You have been unsubscribed from all optional BIO-INEXA communications.'
            : 'Your optional email preferences have been updated.',
        },
        ['POST']
      );
    }

    // Admin Notification Center routes
    if (subPath === 'admin' || subPath.startsWith('admin/')) {
      const auth = await requireServerlessAdminAuthAsync(event, ALLOWED_METHODS, {
        requiredPermission: 'dashboard:read',
      });
      if (auth.authorized === false) {
        return auth.response;
      }

      if ((subPath === 'admin' || subPath === 'admin/') && method === 'GET') {
        const statusParam = event.queryStringParameters?.status;
        const eventParam = event.queryStringParameters?.eventType;
        const statusFilter =
          statusParam && statusParam !== 'all'
            ? (statusParam.trim() as EmailDeliveryStatus)
            : undefined;
        const eventFilter =
          eventParam && eventParam !== 'all'
            ? (eventParam.trim() as EmailEventType)
            : undefined;

        const adminNotifications = await repo.getUserNotifications('admin', 'admin', 60);
        const allLogs = await repo.getEmailNotificationLogs({ limit: 250 });
        const filteredLogs = (
          await repo.getEmailNotificationLogs({
            status: statusFilter,
            eventType: eventFilter,
            limit: 100,
          })
        ).map(({ metadata: _meta, ...safe }) => safe);

        return jsonResponse(
          event,
          200,
          {
            success: true,
            providerStatus: getPublicEmailProviderStatus(),
            adminNotifications,
            unreadAdminCount: adminNotifications.filter((n) => !n.isRead).length,
            emailLogs: filteredLogs,
            summary: {
              totalLogs: allLogs.length,
              sent: allLogs.filter((l) => l.status === 'sent').length,
              failed: allLogs.filter((l) => l.status === 'failed').length,
              notConfigured: allLogs.filter((l) => l.status === 'not_configured').length,
              suppressed: allLogs.filter((l) => l.status === 'suppressed_unsubscribed').length,
            },
          },
          ['GET']
        );
      }

      if (subPath === 'admin/read-all' && method === 'POST') {
        const markedRead = await repo.markAllUserNotificationsRead('admin', 'admin');
        return jsonResponse(event, 200, { success: true, markedRead }, ['POST']);
      }

      const readMatch = subPath.match(/^admin\/([^/]+)\/read$/);
      if (readMatch && method === 'PATCH') {
        const updated = await repo.markUserNotificationRead('admin', 'admin', readMatch[1]);
        return jsonResponse(event, 200, { success: true, updated }, ['PATCH']);
      }

      const retryMatch = subPath.match(/^admin\/email-logs\/([^/]+)\/retry$/);
      if (retryMatch && method === 'POST') {
        const log = await repo.getEmailNotificationLogById(retryMatch[1]);
        if (!log) {
          return errorResponse(
            event,
            404,
            'Not Found',
            'Email log record not found.',
            { code: 'EMAIL_LOG_NOT_FOUND', allowedMethods: ['POST'] }
          );
        }
        const delivery = await retryEmailNotificationLog(repo, log);
        return jsonResponse(event, 200, { success: delivery.delivered, delivery }, ['POST']);
      }
    }

    return errorResponse(
      event,
      404,
      'Not Found',
      `Route '${subPath}' not found.`,
      { code: 'NOTIFICATION_ROUTE_NOT_FOUND', allowedMethods: ALLOWED_METHODS }
    );
  } catch (err: any) {
    console.error('[notifications] Unexpected handler error:', err);
    return errorResponse(
      event,
      500,
      'Internal Server Error',
      'Unable to process notification request right now.',
      { code: 'NOTIFICATIONS_FUNCTION_FAILED', allowedMethods: ALLOWED_METHODS }
    );
  }
};
