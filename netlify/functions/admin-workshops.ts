/**
 * Netlify Function: admin-workshops
 * Routes:
 * - POST   /api/admin/workshops/upload-image
 * - POST   /api/admin/workshops/expire-scan
 * - POST   /api/admin/workshops
 * - PUT    /api/admin/workshops/:id
 * - PATCH  /api/admin/workshops/:id/status
 * - PATCH  /api/admin/workshops/:id/quick
 * - DELETE /api/admin/workshops/:id
 */

import {
  errorResponse,
  extractSubPath,
  handleCorsPreflight,
  isValidHttpUrl,
  jsonResponse,
  methodNotAllowedResponse,
  NetlifyEvent,
  NetlifyResponse,
  parseJsonBody,
  sanitizeString,
  serviceUnavailableResponse,
} from './_shared/http';
import { requireServerlessAdminAuthAsync } from './_shared/serverlessAuth';
import { SERVERLESS_WORKSHOPS } from './_shared/serverlessCatalog';
import { getSupabaseRepository } from './_shared/supabaseDb';
import {
  isValidWorkshopImageUrl,
  normalizeWorkshopApprovalStatus,
  validateWorkshopRegistrationUrl,
} from '../../src/services/workshops/workshopHelpers';
import {
  parseAndValidateImageDataUrl,
  storeUploadedImage,
} from '../../src/services/storage/mediaStorage';

const ALLOWED_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];
const BASE_PREFIXES = ['/.netlify/functions/admin-workshops', '/api/admin/workshops'];

export const handler = async (event: NetlifyEvent): Promise<NetlifyResponse> => {
  const preflight = handleCorsPreflight(event, ALLOWED_METHODS);
  if (preflight) return preflight;

  const method = (event.httpMethod || '').toUpperCase();
  if (!ALLOWED_METHODS.includes(method)) {
    return methodNotAllowedResponse(event, ALLOWED_METHODS);
  }

  const auth = await requireServerlessAdminAuthAsync(event, ALLOWED_METHODS, {
    requiredPermission: method === 'DELETE' ? 'workshops:delete' : 'workshops:write',
  });
  if (auth.authorized === false) return auth.response;

  const subPath = extractSubPath(event, BASE_PREFIXES);
  const repo = getSupabaseRepository();

  if (subPath === 'upload-image') {
    if (method !== 'POST') {
      return methodNotAllowedResponse(event, ['POST']);
    }

    const parsed = parseJsonBody(event);
    if (!parsed.ok) {
      return errorResponse(event, 400, 'Validation Error', parsed.message, {
        code: 'INVALID_JSON',
        allowedMethods: ['POST'],
      });
    }

    const { dataUrl, filename } = parsed.data;
    const validated = parseAndValidateImageDataUrl(dataUrl, filename, 'workshop');
    if (validated.valid === false) {
      return errorResponse(event, 400, 'Validation Error', validated.error, {
        code: 'INVALID_IMAGE_UPLOAD',
        allowedMethods: ['POST'],
      });
    }

    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const stored = await storeUploadedImage({
          dataUrl,
          filename,
          folder: 'workshops',
        });
        return jsonResponse(
          event,
          201,
          {
            success: true,
            imageUrl: stored.imageUrl,
            storage: stored.storage,
            sizeBytes: stored.sizeBytes,
          },
          ['POST']
        );
      } catch (err) {
        console.error('[admin-workshops upload-image] Storage failed:', err);
        return errorResponse(event, 502, 'Upload Error', 'Failed to store workshop banner image.', {
          code: 'IMAGE_STORAGE_FAILED',
          allowedMethods: ['POST'],
        });
      }
    }

    return serviceUnavailableResponse(
      event,
      'Local disk uploads are unavailable in Netlify serverless functions. Configure Supabase Storage or provide a verified HTTPS image URL.',
      'PERSISTENT_STORAGE_NOT_CONFIGURED',
      ['POST']
    );
  }

  if (subPath === 'expire-scan') {
    if (method !== 'POST') {
      return methodNotAllowedResponse(event, ['POST']);
    }
    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Persistent workshop expiry scans require Supabase PostgreSQL configuration.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ['POST']
      );
    }
    const result = await repo.expirePastWorkshops();
    await repo.recordAdminAuditLog({
      adminUserId: auth.user.id,
      actorUsername: auth.user.username,
      action: 'ADMIN_WORKSHOPS_EXPIRE_SCAN',
      entityType: 'workshop',
      entityId: 'batch',
      details: result,
    }).catch(() => {});
    return jsonResponse(
      event,
      200,
      {
        success: true,
        expiredCount: result.expiredCount,
        expiredIds: result.expiredIds,
        message:
          result.expiredCount > 0
            ? `Marked ${result.expiredCount} past-date or past-deadline workshop(s) as expired/completed.`
            : 'All workshops are up to date.',
      },
      ['POST']
    );
  }

  if (!subPath) {
    if (method !== 'POST') {
      return methodNotAllowedResponse(event, ['POST']);
    }

    const parsed = parseJsonBody(event);
    if (!parsed.ok) {
      return errorResponse(event, 400, 'Validation Error', parsed.message, {
        code: 'INVALID_JSON',
        allowedMethods: ['POST'],
      });
    }

    const body = parsed.data;
    const name = sanitizeString(body.title || body.name);
    const organizer = sanitizeString(body.organizer || '');
    const instructor = sanitizeString(body.instructor || '');
    const registrationLink = sanitizeString(body.registrationUrl || body.registrationLink);

    if (!name || !registrationLink) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'Workshop title and registrationUrl are required.',
        { code: 'MISSING_REQUIRED_FIELDS', allowedMethods: ['POST'] }
      );
    }

    if (!organizer && !instructor) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'Organizer or instructor information is required.',
        { code: 'MISSING_ORGANIZER', allowedMethods: ['POST'] }
      );
    }

    const urlCheck = validateWorkshopRegistrationUrl(registrationLink);
    if (!urlCheck.valid) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        urlCheck.reason || 'Invalid registration URL.',
        { code: 'INVALID_URL', allowedMethods: ['POST'] }
      );
    }

    const imageUrl = sanitizeString(body.imageUrl || '');
    if (imageUrl && !isValidWorkshopImageUrl(imageUrl)) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'Banner image URL must be a valid https:// or uploaded image path.',
        { code: 'INVALID_IMAGE_URL', allowedMethods: ['POST'] }
      );
    }

    const officialSource = sanitizeString(body.officialSource || '');
    if (officialSource && !isValidHttpUrl(officialSource)) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'Official source URL must start with http:// or https://.',
        { code: 'INVALID_URL', allowedMethods: ['POST'] }
      );
    }

    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Persistent workshop creation requires Supabase PostgreSQL configuration.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ['POST']
      );
    }

    const approvalStatus = body.approvalStatus !== undefined
      ? normalizeWorkshopApprovalStatus(body.approvalStatus, body.isApproved)
      : 'approved';
    const format: 'Online' | 'Offline' | 'Hybrid' =
      body.format === 'Offline' || body.workMode === 'Offline' || body.workMode === 'In-Person'
        ? 'Offline'
        : body.format === 'Hybrid' || body.workMode === 'Hybrid'
        ? 'Hybrid'
        : 'Online';
    const status =
      body.status === 'ongoing' || body.status === 'completed' || body.status === 'upcoming'
        ? body.status
        : 'upcoming';

    const todayIso = new Date().toISOString().split('T')[0];
    const workshop = await repo.createWorkshop({
      title: name,
      name,
      description: sanitizeString(body.description || ''),
      organizer,
      instructor,
      category: sanitizeString(body.category || ''),
      date: sanitizeString(body.startDate || body.date || ''),
      time: sanitizeString(body.time || ''),
      duration: sanitizeString(body.duration || ''),
      format,
      venue: sanitizeString(body.venue || body.location || ''),
      registrationDeadline: sanitizeString(body.registrationDeadline || body.deadline || ''),
      registrationUrl: urlCheck.normalizedUrl || registrationLink,
      availability: sanitizeString(body.availability || 'Open'),
      status,
      fees: sanitizeString(body.fees || ''),
      capacity: body.capacity !== undefined && body.capacity !== null && body.capacity !== '' ? Number(body.capacity) : 0,
      imageUrl,
      featured: approvalStatus === 'approved' ? Boolean(body.featured) : false,
      skillsCovered: Array.isArray(body.skillsCovered) ? body.skillsCovered.map((s: unknown) => sanitizeString(s)).filter(Boolean) : [],
      approvalStatus,
      isApproved: approvalStatus === 'approved',
      eligibility: sanitizeString(body.eligibility || ''),
      certificateInfo: sanitizeString(body.certificateInfo || ''),
      officialSource: officialSource || urlCheck.normalizedUrl || registrationLink,
      verificationStatus: sanitizeString(body.verificationStatus || '') || (approvalStatus === 'approved' ? 'Verified' : 'Pending Verification'),
      verifiedBy: approvalStatus === 'approved' ? (sanitizeString(body.verifiedBy || '') || auth.user.username) : '',
      lastCheckedDate: sanitizeString(body.lastCheckedDate || '') || (approvalStatus === 'approved' ? todayIso : ''),
    });
    await repo.recordAdminAuditLog({
      adminUserId: auth.user.id,
      actorUsername: auth.user.username,
      action: 'ADMIN_WORKSHOP_CREATED',
      entityType: 'workshop',
      entityId: workshop.id,
      details: { name: workshop.name },
    }).catch(() => {});
    return jsonResponse(event, 201, { success: true, workshop }, ['POST']);
  }

  const segments = subPath.split('/').filter(Boolean);
  const workshopId = decodeURIComponent(segments[0] || '');
  const action = segments[1] || '';

  if (segments.length > 2) {
    return errorResponse(event, 404, 'Not Found', 'Admin workshop route not found.', {
      code: 'API_ROUTE_NOT_FOUND',
      allowedMethods: ALLOWED_METHODS,
    });
  }

  if (action === 'status') {
    if (method !== 'PATCH') {
      return methodNotAllowedResponse(event, ['PATCH']);
    }
    const parsed = parseJsonBody(event);
    if (!parsed.ok) {
      return errorResponse(event, 400, 'Validation Error', parsed.message, { code: 'INVALID_JSON' });
    }
    const rawStatus = sanitizeString(parsed.data.approvalStatus || parsed.data.status).toLowerCase();
    if (rawStatus !== 'approved' && rawStatus !== 'rejected' && rawStatus !== 'pending') {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'approvalStatus must be one of: approved, rejected, pending.',
        { code: 'INVALID_APPROVAL_STATUS', allowedMethods: ['PATCH'] }
      );
    }
    const existing = repo
      ? await repo.getWorkshopById(workshopId)
      : SERVERLESS_WORKSHOPS.find((w) => w.id === workshopId) || null;
    if (!existing) {
      return errorResponse(event, 404, 'Not Found', 'Workshop not found.', {
        code: 'WORKSHOP_NOT_FOUND',
        allowedMethods: ['PATCH'],
      });
    }
    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Persistent workshop approval updates require Supabase PostgreSQL configuration.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ['PATCH']
      );
    }
    const workshop = await repo.updateWorkshop(workshopId, {
      approvalStatus: rawStatus,
      verificationStatus: rawStatus === 'approved' ? 'Verified' : 'Pending Verification',
      ...(rawStatus === 'approved'
        ? {
            verifiedBy: auth.user.username,
            lastCheckedDate: new Date().toISOString().split('T')[0],
          }
        : {}),
    });
    await repo.recordAdminAuditLog({
      adminUserId: auth.user.id,
      actorUsername: auth.user.username,
      action: 'ADMIN_WORKSHOP_APPROVAL_UPDATED',
      entityType: 'workshop',
      entityId: workshopId,
      details: { approvalStatus: rawStatus },
    }).catch(() => {});
    return jsonResponse(event, 200, { success: true, workshop }, ['PATCH']);
  }

  if (action === 'quick') {
    if (method !== 'PATCH') {
      return methodNotAllowedResponse(event, ['PATCH']);
    }
    const existing = repo
      ? await repo.getWorkshopById(workshopId)
      : SERVERLESS_WORKSHOPS.find((w) => w.id === workshopId) || null;
    if (!existing) {
      return errorResponse(event, 404, 'Not Found', 'Workshop not found.', {
        code: 'WORKSHOP_NOT_FOUND',
        allowedMethods: ['PATCH'],
      });
    }
    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Persistent workshop quick updates require Supabase PostgreSQL configuration.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ['PATCH']
      );
    }
    const parsed = parseJsonBody(event);
    if (!parsed.ok) {
      return errorResponse(event, 400, 'Validation Error', parsed.message, { code: 'INVALID_JSON' });
    }
    const quickUpdates: Record<string, unknown> = {};
    if (parsed.data.status === 'upcoming' || parsed.data.status === 'ongoing' || parsed.data.status === 'completed') {
      quickUpdates.status = parsed.data.status;
    }
    if (parsed.data.availability !== undefined) {
      quickUpdates.availability = sanitizeString(parsed.data.availability);
    }
    if (parsed.data.featured !== undefined) {
      quickUpdates.featured = Boolean(parsed.data.featured);
    }
    const workshop = await repo.updateWorkshop(workshopId, quickUpdates);
    return jsonResponse(event, 200, { success: true, workshop }, ['PATCH']);
  }

  if (action) {
    return errorResponse(event, 404, 'Not Found', 'Admin workshop route not found.', {
      code: 'API_ROUTE_NOT_FOUND',
      allowedMethods: ALLOWED_METHODS,
    });
  }

  if (method !== 'PUT' && method !== 'DELETE') {
    return methodNotAllowedResponse(event, ['PUT', 'DELETE']);
  }

  const existing = repo
    ? await repo.getWorkshopById(workshopId)
    : SERVERLESS_WORKSHOPS.find((w) => w.id === workshopId) || null;
  if (!existing) {
    return errorResponse(event, 404, 'Not Found', 'Workshop not found.', {
      code: 'WORKSHOP_NOT_FOUND',
      allowedMethods: ['PUT', 'DELETE'],
    });
  }

  if (method === 'PUT') {
    const parsed = parseJsonBody(event);
    if (!parsed.ok) {
      return errorResponse(event, 400, 'Validation Error', parsed.message, {
        code: 'INVALID_JSON',
        allowedMethods: ['PUT', 'DELETE'],
      });
    }
    const body = parsed.data;
    const allowedUpdates: Record<string, unknown> = {};

    if (body.title !== undefined || body.name !== undefined) allowedUpdates.title = sanitizeString(body.title ?? body.name);
    if (body.description !== undefined) allowedUpdates.description = sanitizeString(body.description);
    if (body.organizer !== undefined) allowedUpdates.organizer = sanitizeString(body.organizer);
    if (body.instructor !== undefined) allowedUpdates.instructor = sanitizeString(body.instructor);
    if (body.category !== undefined) allowedUpdates.category = sanitizeString(body.category);
    if (body.date !== undefined || body.startDate !== undefined) allowedUpdates.date = sanitizeString(body.date ?? body.startDate);
    if (body.time !== undefined) allowedUpdates.time = sanitizeString(body.time);
    if (body.duration !== undefined) allowedUpdates.duration = sanitizeString(body.duration);
    if (body.format || body.workMode) {
      const mode = body.format || body.workMode;
      allowedUpdates.format = mode === 'Offline' || mode === 'In-Person' ? 'Offline' : mode === 'Hybrid' ? 'Hybrid' : 'Online';
    }
    if (body.venue !== undefined || body.location !== undefined) allowedUpdates.venue = sanitizeString(body.venue ?? body.location);
    if (body.registrationDeadline !== undefined) allowedUpdates.registrationDeadline = sanitizeString(body.registrationDeadline);
    if (body.fees !== undefined) allowedUpdates.fees = sanitizeString(body.fees);
    if (body.capacity !== undefined) allowedUpdates.capacity = body.capacity;
    if (body.availability !== undefined) allowedUpdates.availability = sanitizeString(body.availability);
    if (body.status === 'upcoming' || body.status === 'ongoing' || body.status === 'completed') {
      allowedUpdates.status = body.status;
    }
    if (Array.isArray(body.skillsCovered)) {
      allowedUpdates.skillsCovered = body.skillsCovered.map((s: unknown) => sanitizeString(s)).filter(Boolean);
    }
    if (body.eligibility !== undefined) allowedUpdates.eligibility = sanitizeString(body.eligibility);
    if (body.certificateInfo !== undefined) allowedUpdates.certificateInfo = sanitizeString(body.certificateInfo);
    if (body.officialSource !== undefined) {
      const nextSrc = sanitizeString(body.officialSource);
      if (nextSrc && !isValidHttpUrl(nextSrc)) {
        return errorResponse(
          event,
          400,
          'Validation Error',
          'Official source URL must start with http:// or https://.',
          { code: 'INVALID_URL', allowedMethods: ['PUT', 'DELETE'] }
        );
      }
      allowedUpdates.officialSource = nextSrc;
    }
    if (body.verificationStatus !== undefined) allowedUpdates.verificationStatus = sanitizeString(body.verificationStatus);
    if (body.verifiedBy !== undefined) allowedUpdates.verifiedBy = sanitizeString(body.verifiedBy);
    if (body.lastCheckedDate !== undefined) allowedUpdates.lastCheckedDate = sanitizeString(body.lastCheckedDate);
    if (body.featured !== undefined) allowedUpdates.featured = Boolean(body.featured);
    if (body.approvalStatus !== undefined) {
      const nextApproval = normalizeWorkshopApprovalStatus(body.approvalStatus);
      allowedUpdates.approvalStatus = nextApproval;
      if (nextApproval === 'approved') {
        allowedUpdates.verificationStatus = allowedUpdates.verificationStatus || 'Verified';
        allowedUpdates.verifiedBy = allowedUpdates.verifiedBy || auth.user.username;
        allowedUpdates.lastCheckedDate = allowedUpdates.lastCheckedDate || new Date().toISOString().split('T')[0];
      }
    }

    const regUrl = sanitizeString(body.registrationUrl || body.registrationLink);
    if (regUrl) {
      const urlCheck = validateWorkshopRegistrationUrl(regUrl);
      if (!urlCheck.valid) {
        return errorResponse(
          event,
          400,
          'Validation Error',
          urlCheck.reason || 'Invalid registration URL.',
          { code: 'INVALID_URL', allowedMethods: ['PUT', 'DELETE'] }
        );
      }
      allowedUpdates.registrationUrl = urlCheck.normalizedUrl || regUrl;
    }

    if (body.imageUrl !== undefined) {
      const nextImg = sanitizeString(body.imageUrl);
      if (nextImg && !isValidWorkshopImageUrl(nextImg)) {
        return errorResponse(
          event,
          400,
          'Validation Error',
          'Banner image URL must be a valid https:// or uploaded image path.',
          { code: 'INVALID_IMAGE_URL', allowedMethods: ['PUT', 'DELETE'] }
        );
      }
      allowedUpdates.imageUrl = nextImg;
    }

    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Persistent workshop modifications require Supabase PostgreSQL configuration.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ['PUT', 'DELETE']
      );
    }
    const workshop = await repo.updateWorkshop(workshopId, allowedUpdates);
    await repo.recordAdminAuditLog({
      adminUserId: auth.user.id,
      actorUsername: auth.user.username,
      action: 'ADMIN_WORKSHOP_UPDATED',
      entityType: 'workshop',
      entityId: workshopId,
    }).catch(() => {});
    return jsonResponse(event, 200, { success: true, workshop }, ['PUT', 'DELETE']);
  }

  if (!repo) {
    return serviceUnavailableResponse(
      event,
      'Persistent workshop deletions require Supabase PostgreSQL configuration.',
      'PERSISTENT_DB_NOT_CONFIGURED',
      ['PUT', 'DELETE']
    );
  }
  await repo.deleteWorkshop(workshopId);
  await repo.recordAdminAuditLog({
    adminUserId: auth.user.id,
    actorUsername: auth.user.username,
    action: 'ADMIN_WORKSHOP_DELETED',
    entityType: 'workshop',
    entityId: workshopId,
  }).catch(() => {});
  return jsonResponse(event, 200, { success: true, message: 'Workshop deleted.' }, ['PUT', 'DELETE']);
};
