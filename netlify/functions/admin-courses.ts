/**
 * Netlify Function: admin-courses
 * Routes:
 * - GET    /api/admin/courses/categories
 * - POST   /api/admin/courses/categories
 * - DELETE /api/admin/courses/categories/:name
 * - POST   /api/admin/courses/expire-scan
 * - POST   /api/admin/courses/upload-image
 * - POST   /api/admin/courses
 * - PUT    /api/admin/courses/:id
 * - PATCH  /api/admin/courses/:id/status
 * - PATCH  /api/admin/courses/:id/quick
 * - DELETE /api/admin/courses/:id
 */

import {
  COURSE_CATEGORIES,
  classifyCoursePricing,
  isValidCourseImageUrl,
  normalizeCourseApprovalStatus,
  normalizeCourseProviderType,
  normalizeCourseStatus,
  normalizeDeliveryMode,
  validateCourseRegistrationUrl,
} from '../../src/services/courses/courseHelpers';
import {
  parseAndValidateImageDataUrl,
  storeUploadedImage,
} from '../../src/services/storage/mediaStorage';
import {
  errorResponse,
  extractSubPath,
  handleCorsPreflight,
  jsonResponse,
  methodNotAllowedResponse,
  NetlifyEvent,
  NetlifyResponse,
  parseJsonBody,
  sanitizeString,
  serviceUnavailableResponse,
} from './_shared/http';
import { requireServerlessAdminAuthAsync } from './_shared/serverlessAuth';
import { SERVERLESS_COURSES } from './_shared/serverlessCatalog';
import { getSupabaseRepository } from './_shared/supabaseDb';

const ALLOWED_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const BASE_PREFIXES = ['/.netlify/functions/admin-courses', '/api/admin/courses'];

export const handler = async (event: NetlifyEvent): Promise<NetlifyResponse> => {
  const preflight = handleCorsPreflight(event, ALLOWED_METHODS);
  if (preflight) return preflight;

  const method = (event.httpMethod || '').toUpperCase();
  if (!ALLOWED_METHODS.includes(method)) {
    return methodNotAllowedResponse(event, ALLOWED_METHODS);
  }

  const subPath = extractSubPath(event, BASE_PREFIXES);
  const auth = await requireServerlessAdminAuthAsync(event, ALLOWED_METHODS, {
    requiredPermission:
      method === 'GET'
        ? 'dashboard:read'
        : method === 'DELETE' && !subPath.startsWith('categories/')
        ? 'courses:delete'
        : 'courses:write',
  });
  if (auth.authorized === false) return auth.response;

  const repo = getSupabaseRepository();

  if (subPath === 'categories') {
    const coreSet = new Set(COURSE_CATEGORIES.map((c) => c.toLowerCase()));
    const formatCats = (cats: string[]) => ({
      categories: cats,
      coreCategories: [...COURSE_CATEGORIES],
      customCategories: cats.filter((c) => !coreSet.has(c.toLowerCase())),
    });

    if (method === 'GET') {
      const categories = repo ? await repo.getCourseCategories() : [...COURSE_CATEGORIES];
      return jsonResponse(event, 200, { success: true, ...formatCats(categories) }, ['GET', 'POST']);
    }
    if (method === 'POST') {
      const parsed = parseJsonBody(event);
      if (!parsed.ok) {
        return errorResponse(event, 400, 'Validation Error', parsed.message, {
          code: 'INVALID_JSON',
          allowedMethods: ['GET', 'POST'],
        });
      }
      const name = sanitizeString(parsed.data.name || parsed.data.category);
      if (name.length < 2 || name.length > 64) {
        return errorResponse(
          event,
          400,
          'Validation Error',
          'Category name must be between 2 and 64 characters.',
          { code: 'INVALID_CATEGORY_NAME', allowedMethods: ['GET', 'POST'] }
        );
      }
      if (!repo) {
        return serviceUnavailableResponse(
          event,
          'Persistent course category updates require Supabase PostgreSQL configuration.',
          'PERSISTENT_DB_NOT_CONFIGURED',
          ['GET', 'POST']
        );
      }
      const categories = await repo.addCourseCategory(name, auth.user.username);
      return jsonResponse(
        event,
        201,
        { success: true, ...formatCats(categories), message: `Added course category "${name}".` },
        ['GET', 'POST']
      );
    }
    return methodNotAllowedResponse(event, ['GET', 'POST']);
  }

  if (subPath.startsWith('categories/')) {
    if (method !== 'DELETE') {
      return methodNotAllowedResponse(event, ['DELETE']);
    }
    const name = decodeURIComponent(subPath.slice('categories/'.length));
    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Persistent course category updates require Supabase PostgreSQL configuration.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ['DELETE']
      );
    }
    const result = await repo.removeCourseCategory(name, auth.user.username);
    if (!result.removed) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'Core default course categories cannot be removed, or the category was not found.',
        { code: 'CATEGORY_DELETE_FAILED', allowedMethods: ['DELETE'] }
      );
    }
    const coreSet = new Set(COURSE_CATEGORIES.map((c) => c.toLowerCase()));
    return jsonResponse(
      event,
      200,
      {
        success: true,
        categories: result.categories,
        coreCategories: [...COURSE_CATEGORIES],
        customCategories: result.categories.filter((c) => !coreSet.has(c.toLowerCase())),
        message: `Removed course category "${name}".`,
      },
      ['DELETE']
    );
  }

  if (subPath === 'expire-scan') {
    if (method !== 'POST') {
      return methodNotAllowedResponse(event, ['POST']);
    }
    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Persistent course expiry scans require Supabase PostgreSQL configuration.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ['POST']
      );
    }
    const result = await repo.expirePastCourses();
    return jsonResponse(
      event,
      200,
      {
        success: true,
        expiredCount: result.expiredCount,
        expiredIds: result.expiredIds,
        message:
          result.expiredCount > 0
            ? `Marked ${result.expiredCount} expired course${result.expiredCount === 1 ? '' : 's'} as closed.`
            : 'All open courses have valid or rolling deadlines.',
      },
      ['POST']
    );
  }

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
    const validated = parseAndValidateImageDataUrl(dataUrl, filename, 'course');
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
          folder: 'courses',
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
        console.error('[admin-courses upload-image] Storage failed:', err);
        return errorResponse(event, 502, 'Upload Error', 'Failed to store course banner image.', {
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
    const provider = sanitizeString(body.provider);
    const description = sanitizeString(body.description);
    const duration = sanitizeString(body.duration);
    const fees = sanitizeString(body.fees ?? body.price);
    const registrationLink = sanitizeString(body.registrationUrl || body.registrationLink);

    if (!name || !provider || !description || !duration || !fees || !registrationLink) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'Course title, provider/institution, description, duration, fees, and official enrollment URL are required.',
        { code: 'MISSING_REQUIRED_FIELDS', allowedMethods: ['POST'] }
      );
    }

    const urlCheck = validateCourseRegistrationUrl(registrationLink);
    if (!urlCheck.valid) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        urlCheck.reason || 'Official registration URL must start with http:// or https://',
        { code: 'INVALID_URL', allowedMethods: ['POST'] }
      );
    }

    const imageUrl = sanitizeString(body.imageUrl || '');
    if (imageUrl && !isValidCourseImageUrl(imageUrl)) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'Course image URL must be a valid https:// or uploaded image path.',
        { code: 'INVALID_IMAGE_URL', allowedMethods: ['POST'] }
      );
    }

    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Persistent course creation requires Supabase PostgreSQL configuration.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ['POST']
      );
    }

    const approvalStatus = normalizeCourseApprovalStatus(body.approvalStatus || 'approved', body.isApproved);
    const course = await repo.createCourse({
      title: name,
      name,
      provider,
      providerType: normalizeCourseProviderType(body.providerType),
      instructor: sanitizeString(body.instructor || ''),
      category: sanitizeString(body.category || 'Biotechnology'),
      description,
      duration,
      level: sanitizeString(body.level || 'Intermediate'),
      deliveryMode: normalizeDeliveryMode(body.deliveryMode || body.mode),
      fees,
      price: fees,
      pricingType: classifyCoursePricing(fees, body.pricingType),
      eligibility: sanitizeString(body.eligibility || ''),
      certificateInfo: sanitizeString(body.certificateInfo || ''),
      registrationDeadline: sanitizeString(body.registrationDeadline || ''),
      registrationUrl: urlCheck.normalizedUrl,
      registrationLink: urlCheck.normalizedUrl,
      availability: sanitizeString(body.availability || 'Available'),
      status: normalizeCourseStatus(body.status, body.availability),
      imageUrl,
      featured: approvalStatus === 'approved' ? Boolean(body.featured) : false,
      curriculum: Array.isArray(body.curriculum)
        ? body.curriculum.map((s: unknown) => sanitizeString(s)).filter(Boolean)
        : Array.isArray(body.syllabus)
        ? body.syllabus.map((s: unknown) => sanitizeString(s)).filter(Boolean)
        : [],
      approvalStatus,
      isApproved: approvalStatus === 'approved',
    });
    await repo
      .recordAdminAuditLog({
        adminUserId: auth.user.id,
        actorUsername: auth.user.username,
        action: 'ADMIN_COURSE_CREATED',
        entityType: 'course',
        entityId: course.id,
        details: { name: course.name, providerType: course.providerType, pricingType: course.pricingType },
      })
      .catch(() => {});
    return jsonResponse(event, 201, { success: true, course }, ['POST']);
  }

  const segments = subPath.split('/').filter(Boolean);
  const courseId = decodeURIComponent(segments[0] || '');
  const action = segments[1] || '';

  if (segments.length > 2) {
    return errorResponse(event, 404, 'Not Found', 'Admin course route not found.', {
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
      return errorResponse(event, 400, 'Validation Error', parsed.message, {
        code: 'INVALID_JSON',
        allowedMethods: ['PATCH'],
      });
    }
    const rawStatus = sanitizeString(parsed.data.approvalStatus || parsed.data.status).toLowerCase();
    if (!['approved', 'rejected', 'pending'].includes(rawStatus)) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'approvalStatus must be one of: approved, rejected, pending.',
        { code: 'INVALID_APPROVAL_STATUS', allowedMethods: ['PATCH'] }
      );
    }
    const existing = repo
      ? await repo.getCourseById(courseId)
      : SERVERLESS_COURSES.find((c) => c.id === courseId) || null;
    if (!existing) {
      return errorResponse(event, 404, 'Not Found', 'Course not found.', {
        code: 'COURSE_NOT_FOUND',
        allowedMethods: ['PATCH'],
      });
    }
    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Persistent course approval updates require Supabase PostgreSQL configuration.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ['PATCH']
      );
    }
    const nextApproval = normalizeCourseApprovalStatus(rawStatus);
    const course = await repo.updateCourse(courseId, {
      approvalStatus: nextApproval,
      isApproved: nextApproval === 'approved',
      ...(nextApproval !== 'approved' ? { featured: false } : {}),
    });
    return jsonResponse(event, 200, { success: true, course }, ['PATCH']);
  }

  if (action === 'quick') {
    if (method !== 'PATCH') {
      return methodNotAllowedResponse(event, ['PATCH']);
    }
    const existing = repo
      ? await repo.getCourseById(courseId)
      : SERVERLESS_COURSES.find((c) => c.id === courseId) || null;
    if (!existing) {
      return errorResponse(event, 404, 'Not Found', 'Course not found.', {
        code: 'COURSE_NOT_FOUND',
        allowedMethods: ['PATCH'],
      });
    }
    const parsed = parseJsonBody(event);
    if (!parsed.ok) {
      return errorResponse(event, 400, 'Validation Error', parsed.message, {
        code: 'INVALID_JSON',
        allowedMethods: ['PATCH'],
      });
    }
    const quickUpdates: Record<string, unknown> = {};
    if (parsed.data.status !== undefined) quickUpdates.status = normalizeCourseStatus(parsed.data.status);
    if (parsed.data.availability !== undefined) quickUpdates.availability = sanitizeString(parsed.data.availability);
    if (parsed.data.featured !== undefined) quickUpdates.featured = Boolean(parsed.data.featured);
    const regUrl = sanitizeString(parsed.data.registrationUrl || parsed.data.registrationLink);
    if (regUrl) {
      const urlCheck = validateCourseRegistrationUrl(regUrl);
      if (!urlCheck.valid) {
        return errorResponse(
          event,
          400,
          'Validation Error',
          urlCheck.reason || 'Registration URL must start with http:// or https://',
          { code: 'INVALID_URL', allowedMethods: ['PATCH'] }
        );
      }
      quickUpdates.registrationUrl = urlCheck.normalizedUrl;
      quickUpdates.registrationLink = urlCheck.normalizedUrl;
    }
    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Persistent course quick updates require Supabase PostgreSQL configuration.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ['PATCH']
      );
    }
    const course = await repo.updateCourse(courseId, quickUpdates);
    return jsonResponse(event, 200, { success: true, course }, ['PATCH']);
  }

  if (action) {
    return errorResponse(event, 404, 'Not Found', 'Admin course route not found.', {
      code: 'API_ROUTE_NOT_FOUND',
      allowedMethods: ALLOWED_METHODS,
    });
  }

  if (method !== 'PUT' && method !== 'DELETE') {
    return methodNotAllowedResponse(event, ['PUT', 'DELETE']);
  }

  const existing = repo
    ? await repo.getCourseById(courseId)
    : SERVERLESS_COURSES.find((c) => c.id === courseId) || null;
  if (!existing) {
    return errorResponse(event, 404, 'Not Found', 'Course not found.', {
      code: 'COURSE_NOT_FOUND',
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
    if (body.provider !== undefined) allowedUpdates.provider = sanitizeString(body.provider);
    if (body.providerType !== undefined) allowedUpdates.providerType = normalizeCourseProviderType(body.providerType);
    if (body.instructor !== undefined) allowedUpdates.instructor = sanitizeString(body.instructor);
    if (body.category !== undefined) allowedUpdates.category = sanitizeString(body.category);
    if (body.description !== undefined) allowedUpdates.description = sanitizeString(body.description);
    if (body.duration !== undefined) allowedUpdates.duration = sanitizeString(body.duration);
    if (body.level !== undefined) allowedUpdates.level = sanitizeString(body.level);
    if (body.deliveryMode !== undefined || body.mode !== undefined) {
      allowedUpdates.deliveryMode = normalizeDeliveryMode(body.deliveryMode ?? body.mode);
    }
    if (body.fees !== undefined || body.price !== undefined) {
      const feesVal = sanitizeString(body.fees ?? body.price);
      allowedUpdates.fees = feesVal;
      allowedUpdates.pricingType = classifyCoursePricing(feesVal, body.pricingType);
    } else if (body.pricingType !== undefined) {
      allowedUpdates.pricingType = classifyCoursePricing(existing.fees, body.pricingType);
    }
    if (body.eligibility !== undefined) allowedUpdates.eligibility = sanitizeString(body.eligibility);
    if (body.certificateInfo !== undefined) allowedUpdates.certificateInfo = sanitizeString(body.certificateInfo);
    if (body.registrationDeadline !== undefined) allowedUpdates.registrationDeadline = sanitizeString(body.registrationDeadline);
    if (body.availability !== undefined) allowedUpdates.availability = sanitizeString(body.availability);
    if (body.status !== undefined) allowedUpdates.status = normalizeCourseStatus(body.status);
    if (body.featured !== undefined) allowedUpdates.featured = Boolean(body.featured);
    if (Array.isArray(body.curriculum) || Array.isArray(body.syllabus)) {
      const items = Array.isArray(body.curriculum) ? body.curriculum : body.syllabus;
      allowedUpdates.curriculum = items.map((s: unknown) => sanitizeString(s)).filter(Boolean);
    }
    if (body.approvalStatus !== undefined) {
      const nextApproval = normalizeCourseApprovalStatus(body.approvalStatus);
      allowedUpdates.approvalStatus = nextApproval;
      allowedUpdates.isApproved = nextApproval === 'approved';
      if (nextApproval !== 'approved') allowedUpdates.featured = false;
    }

    const regUrl = sanitizeString(body.registrationUrl ?? body.registrationLink);
    if (body.registrationUrl !== undefined || body.registrationLink !== undefined) {
      const urlCheck = validateCourseRegistrationUrl(regUrl);
      if (!urlCheck.valid) {
        return errorResponse(
          event,
          400,
          'Validation Error',
          urlCheck.reason || 'Official registration URL must start with http:// or https://',
          { code: 'INVALID_URL', allowedMethods: ['PUT', 'DELETE'] }
        );
      }
      allowedUpdates.registrationUrl = urlCheck.normalizedUrl;
      allowedUpdates.registrationLink = urlCheck.normalizedUrl;
    }

    if (body.imageUrl !== undefined) {
      const nextImg = sanitizeString(body.imageUrl);
      if (nextImg && !isValidCourseImageUrl(nextImg)) {
        return errorResponse(
          event,
          400,
          'Validation Error',
          'Course image URL must be a valid https:// or uploaded image path.',
          { code: 'INVALID_IMAGE_URL', allowedMethods: ['PUT', 'DELETE'] }
        );
      }
      allowedUpdates.imageUrl = nextImg;
    }

    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Persistent course modifications require Supabase PostgreSQL configuration.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ['PUT', 'DELETE']
      );
    }
    const course = await repo.updateCourse(courseId, allowedUpdates);
    await repo
      .recordAdminAuditLog({
        adminUserId: auth.user.id,
        actorUsername: auth.user.username,
        action: 'ADMIN_COURSE_UPDATED',
        entityType: 'course',
        entityId: courseId,
      })
      .catch(() => {});
    return jsonResponse(event, 200, { success: true, course }, ['PUT', 'DELETE']);
  }

  if (!repo) {
    return serviceUnavailableResponse(
      event,
      'Persistent course deletions require Supabase PostgreSQL configuration.',
      'PERSISTENT_DB_NOT_CONFIGURED',
      ['PUT', 'DELETE']
    );
  }
  await repo.deleteCourse(courseId);
  await repo
    .recordAdminAuditLog({
      adminUserId: auth.user.id,
      actorUsername: auth.user.username,
      action: 'ADMIN_COURSE_DELETED',
      entityType: 'course',
      entityId: courseId,
    })
    .catch(() => {});
  return jsonResponse(event, 200, { success: true, message: 'Course deleted.' }, ['PUT', 'DELETE']);
};
