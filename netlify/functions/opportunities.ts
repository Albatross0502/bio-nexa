/**
 * Netlify Serverless Function: opportunities
 * Routes:
 * - GET  /api/opportunities (or /.netlify/functions/opportunities)
 * - POST /api/opportunities
 */

import { SEED_OPPORTUNITIES } from '../../src/services/opportunities/seedOpportunities';
import { matchBranchesForOpportunity } from '../../src/config/branches';
import {
  errorResponse,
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
import { getSupabaseRepository } from './_shared/supabaseDb';
import { paginateArray, parsePaginationParams } from '../../src/utils/apiPagination';

const ALLOWED_METHODS = ['GET', 'POST'];

function normalizeOpportunityWorkMode(raw?: string | null): 'Remote' | 'Hybrid' | 'On-site' {
  const lower = String(raw || '').toLowerCase();
  if (lower.includes('remote') || lower.includes('online') || lower.includes('dry')) {
    return 'Remote';
  }
  if (lower.includes('hybrid')) {
    return 'Hybrid';
  }
  return 'On-site';
}

function normalizeOpportunityStatus(raw?: string | null): 'Active' | 'Closed' | 'Expired' {
  const lower = String(raw || '').toLowerCase();
  if (lower === 'expired') return 'Expired';
  if (lower === 'closed' || lower === 'completed') return 'Closed';
  return 'Active';
}

export const handler = async (event: NetlifyEvent): Promise<NetlifyResponse> => {
  const preflight = handleCorsPreflight(event, ALLOWED_METHODS);
  if (preflight) return preflight;

  const method = (event.httpMethod || '').toUpperCase();
  const repo = getSupabaseRepository();

  if (method === 'GET') {
    const params = event.queryStringParameters || {};
    const branch = (params.branch || '').trim().toLowerCase();
    const type = (params.type || '').trim().toLowerCase();
    const workMode = (params.workMode || '').trim().toLowerCase();
    const status = (params.status || '').trim().toLowerCase();
    const search = (params.search || '').trim().toLowerCase();

    let allOpportunities: any[] = [];
    if (repo) {
      const [dbJobs, dbInternships, dbWorkshops, dbCourses, approvedSubmissions] = await Promise.all([
        repo.getJobs({ onlyActive: true, onlyApproved: true }),
        repo.getInternships({ onlyActive: true, onlyApproved: true }),
        repo.getWorkshops({ onlyApproved: true }),
        repo.getCourses({ onlyApproved: true, onlyAvailable: false }),
        repo.getSubmittedOpportunities({ onlyApproved: true }),
      ]);

      const todayStr = new Date().toISOString().split('T')[0];
      const mappedJobs = dbJobs
        .filter((j) => {
          if (!j.isApproved || !j.isActive) return false;
          if (j.verificationStatus === 'Expired' || j.verificationStatus === 'Rejected') return false;
          if (j.expiryDate && /^\d{4}-\d{2}-\d{2}$/.test(j.expiryDate) && j.expiryDate < todayStr) return false;
          return true;
        })
        .map((j) => {
          const matchedBranches = matchBranchesForOpportunity(
            j.title,
            j.description,
            j.qualification ? [j.qualification] : [],
            j.skills || []
          );
          return {
            id: j.id,
            title: j.title,
            organization: j.employer,
            type: 'biotech_job' as any,
            subCategory: j.sector || 'Biotechnology Jobs',
            description: j.description,
            location: j.location,
            workMode: normalizeOpportunityWorkMode(j.location),
            experience: 'Mid-level (2-5 yrs)',
            qualification: j.qualification || 'M.Sc / B.Tech',
            branches: matchedBranches.length > 0 ? matchedBranches : ['biotechnology'],
            skills: j.skills || [],
            salaryOrStipend: j.salary || 'Not Disclosed',
            salaryTier: 'paid' as any,
            deadline: j.expiryDate || undefined,
            postedDate: j.publicationDate,
            sourceName: j.source || 'BIO-INEXA Verified',
            sourceUrl: j.originalJobUrl || j.applicationUrl,
            sourcePortal: 'BIO-INEXA Database' as any,
            applicationUrl: j.applicationUrl,
            isVerified: j.verificationStatus === 'Verified',
            isApproved: j.isApproved,
            featured: j.featured,
            status: 'Active' as const,
            createdAt: j.createdAt,
          };
        });

      const mappedWorkshops = dbWorkshops.map((w) => {
        const isClosed =
          Boolean(w.isExpired) ||
          (w.status || '').toLowerCase() === 'completed' ||
          (w.availability || '').toLowerCase() === 'closed';
        const hostName = w.organizer || w.instructor || '';
        const matchedBranches = matchBranchesForOpportunity(
          w.name,
          w.description,
          [],
          w.skillsCovered || []
        );
        return {
          id: w.id,
          title: w.name,
          organization: hostName,
          type: 'workshop' as any,
          subCategory: w.category || 'Biotechnology Workshops',
          description: w.description,
          location: w.venue,
          workMode: normalizeOpportunityWorkMode(w.format),
          experience: 'Open to All',
          qualification: 'Life Sciences Students & Researchers',
          branches: matchedBranches.length > 0 ? matchedBranches : ['biotechnology'],
          skills: w.skillsCovered || [],
          salaryOrStipend: w.fees || '',
          salaryTier: 'not_disclosed' as any,
          deadline: w.registrationDeadline || w.date,
          postedDate: (w.createdAt || '').split('T')[0],
          sourceName: hostName || 'Official Workshop Portal',
          sourceUrl: w.registrationLink,
          sourcePortal: 'Official Workshop Portal' as any,
          applicationUrl: w.registrationLink,
          isVerified: Boolean(w.isApproved),
          isApproved: Boolean(w.isApproved),
          featured: w.featured,
          status: (isClosed ? 'Closed' : 'Active') as 'Active' | 'Closed' | 'Expired',
          createdAt: w.createdAt,
        };
      });

      const mappedCourses = dbCourses.map((c) => {
        const matchedBranches = matchBranchesForOpportunity(
          c.name,
          c.description,
          c.eligibility ? [c.eligibility] : [],
          c.curriculum || []
        );
        return {
          id: c.id,
          title: c.name,
          organization: c.provider || '',
          type: 'course' as any,
          subCategory: c.category || 'Biotechnology',
          description: c.description,
          location: c.deliveryMode || 'Online (Self-Paced)',
          workMode: normalizeOpportunityWorkMode(c.deliveryMode || 'Online'),
          experience: c.level || '',
          qualification: c.eligibility || '',
          branches: matchedBranches.length > 0 ? matchedBranches : ['biotechnology'],
          skills: c.curriculum || [],
          salaryOrStipend: c.fees || '',
          salaryTier: (c.pricingType === 'free' ? 'free' : 'paid') as any,
          deadline: c.registrationDeadline || '',
          postedDate: (c.createdAt || '').split('T')[0],
          sourceName: c.providerType === 'bionexa' ? (c.provider || 'BIO-INEXA') : (c.provider || 'Third-Party Course Provider'),
          sourceUrl: c.registrationLink,
          sourcePortal: (c.providerType === 'bionexa' ? 'BIO-INEXA Course Portal' : 'Official Course Portal') as any,
          applicationUrl: c.registrationLink,
          isVerified: c.isApproved,
          isApproved: c.isApproved,
          featured: c.featured,
          status: (c.isExpired ? 'Expired' : c.status === 'closed' ? 'Closed' : 'Active') as 'Active' | 'Closed' | 'Expired',
          createdAt: c.createdAt,
          courseDetails: {
            provider: c.provider,
            providerType: c.providerType,
            pricingType: c.pricingType,
            duration: c.duration,
            deliveryMode: c.deliveryMode,
            fees: c.fees,
            eligibility: c.eligibility,
            registrationDeadline: c.registrationDeadline,
            certificateAvailable: Boolean(c.certificateInfo),
            certificateInfo: c.certificateInfo,
            syllabus: c.curriculum,
          },
        };
      });

      const mappedSubmissions = approvedSubmissions.map((sub) => {
        const rawBranches = Array.isArray(sub.branches) && sub.branches.length > 0
          ? sub.branches.map((b: string) => String(b).toLowerCase())
          : matchBranchesForOpportunity(sub.title, sub.description, sub.qualification ? [sub.qualification] : [], sub.skills || []);
        return {
          id: sub.id,
          title: sub.title,
          organization: sub.organization,
          type: (sub.type || 'job') as any,
          subCategory: sub.subCategory,
          description: sub.description,
          location: sub.location,
          workMode: normalizeOpportunityWorkMode(sub.workMode),
          experience: sub.experience,
          qualification: sub.qualification,
          branches: rawBranches.length > 0 ? rawBranches : ['biotechnology'],
          skills: sub.skills,
          salaryOrStipend: sub.salaryOrStipend,
          salaryTier: (sub.salaryTier || 'not_disclosed') as any,
          deadline: sub.deadline,
          postedDate: sub.postedDate,
          sourceName: sub.sourceName,
          sourceUrl: sub.sourceUrl,
          sourcePortal: 'Approved Direct Submission' as any,
          applicationUrl: sub.applicationUrl,
          isVerified: Boolean((sub as any).isVerified ?? sub.isApproved),
          isApproved: true,
          status: normalizeOpportunityStatus((sub as any).status),
        };
      });

      const mappedInternships = dbInternships.map((intern) => {
        const matchedBranches = matchBranchesForOpportunity(
          intern.title,
          intern.description,
          intern.eligibility ? [intern.eligibility] : [],
          intern.skillsRequired || []
        );
        return {
          id: intern.id,
          title: intern.title,
          organization: intern.organization,
          type: 'internship' as any,
          subCategory: intern.category || 'Biotech Internships',
          description: intern.description,
          location: intern.location,
          workMode: normalizeOpportunityWorkMode(intern.workMode),
          experience: 'Students / Freshers',
          qualification: intern.eligibility,
          branches: matchedBranches.length > 0 ? matchedBranches : ['biotechnology'],
          skills: intern.skillsRequired,
          salaryOrStipend: intern.stipend,
          salaryTier: 'paid' as any,
          deadline: intern.deadline,
          postedDate: (intern.createdAt || '').split('T')[0],
          sourceName: intern.sourceName,
          sourceUrl: intern.sourceUrl,
          sourcePortal: 'Verified Host Portal' as any,
          applicationUrl: intern.applicationUrl,
          isVerified: intern.verificationStatus === 'Verified',
          isApproved: intern.isApproved,
          status: (intern.isActive ? 'Active' : 'Closed') as 'Active' | 'Closed' | 'Expired',
        };
      });

      // Production safety: when Supabase is connected, serve authoritative DB records only (never mix static seed records)
      allOpportunities = [
        ...mappedJobs,
        ...mappedInternships,
        ...mappedWorkshops,
        ...mappedCourses,
        ...mappedSubmissions,
      ];
    } else {
      // Unconfigured fallback mode: transparently label sample catalog records
      allOpportunities = SEED_OPPORTUNITIES.map((item) => ({
        ...item,
        isSampleData: true,
      }));
    }

    const filtered = allOpportunities
      .filter((opp) => {
        if (!opp.isApproved) return false;
        if (branch && branch !== 'all') {
          const hasBranch = Array.isArray(opp.branches) && opp.branches.some((b: string) => b.toLowerCase() === branch);
          if (!hasBranch) return false;
        }
        if (type && type !== 'all') {
          const oppType = String(opp.type || '').toLowerCase();
          if (type === 'job') {
            if (oppType !== 'job' && oppType !== 'biotech_job') return false;
          } else if (oppType !== type) {
            return false;
          }
        }
        if (workMode && workMode !== 'all') {
          const normOpp = String(opp.workMode || '').toLowerCase().replace(/[^a-z]/g, '');
          const normReq = workMode.replace(/[^a-z]/g, '');
          if (normOpp !== normReq) return false;
        }
        if (status && status !== 'all' && String(opp.status || '').toLowerCase() !== status) {
          return false;
        }
        if (search) {
          const hay = [
            opp.title,
            opp.organization,
            opp.description,
            opp.location,
            ...(opp.skills || []),
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      })
      .sort((a: any, b: any) => {
        const tB = new Date(b.postedDate || b.createdAt || 0).getTime();
        const tA = new Date(a.postedDate || a.createdAt || 0).getTime();
        return tB - tA;
      });

    const { page, limit } = parsePaginationParams(params, { defaultLimit: 100, maxLimit: 100 });
    const { items: paginatedOpportunities, pagination } = paginateArray(filtered, page, limit);

    return jsonResponse(
      event,
      200,
      {
        success: true,
        status: 'success',
        count: filtered.length,
        total: pagination.total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: pagination.totalPages,
        pagination,
        persistentDbConfigured: Boolean(repo),
        isSampleData: !repo,
        dataSource: repo ? 'supabase' : 'sample_catalog',
        query: {
          branch: params.branch,
          type: params.type,
          workMode: params.workMode,
          status: params.status,
          search: params.search,
        },
        opportunities: paginatedOpportunities,
      },
      ALLOWED_METHODS
    );
  }

  if (method === 'POST') {
    const parsed = parseJsonBody(event);
    if (!parsed.ok) {
      return errorResponse(event, 400, 'Validation Error', parsed.message, {
        code: 'INVALID_JSON',
        allowedMethods: ALLOWED_METHODS,
      });
    }

    const payload = parsed.data;
    const title = sanitizeString(payload.title);
    const organization = sanitizeString(payload.organization);
    const applicationUrl = sanitizeString(payload.applicationUrl);

    if (!title || !organization || !applicationUrl) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'Missing required fields: title, organization, applicationUrl',
        { code: 'MISSING_REQUIRED_FIELDS', allowedMethods: ALLOWED_METHODS }
      );
    }

    if (!isValidHttpUrl(applicationUrl)) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'applicationUrl must be a valid URL starting with http:// or https://',
        { code: 'INVALID_URL', allowedMethods: ALLOWED_METHODS }
      );
    }

    const rawSourceUrl = sanitizeString(payload.sourceUrl || payload.source?.originalUrl);
    if (rawSourceUrl && !isValidHttpUrl(rawSourceUrl)) {
      return errorResponse(
        event,
        400,
        'Validation Error',
        'sourceUrl must be a valid URL starting with http:// or https://',
        { code: 'INVALID_URL', allowedMethods: ALLOWED_METHODS }
      );
    }

    if (!repo) {
      return serviceUnavailableResponse(
        event,
        'Opportunity submission queue persistence is not yet connected in serverless production. Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before accepting live submissions.',
        'PERSISTENT_DB_NOT_CONFIGURED',
        ALLOWED_METHODS
      );
    }

    const created = await repo.createSubmittedOpportunity({
      title,
      organization,
      type: sanitizeString(payload.type) || 'job',
      subCategory: sanitizeString(payload.subCategory),
      description: sanitizeString(payload.description) || `${title} at ${organization}`,
      location: sanitizeString(payload.location) || 'India',
      workMode: sanitizeString(payload.workMode) || 'On-site',
      experience: sanitizeString(payload.experience) || 'Not Specified',
      qualification: sanitizeString(payload.qualification),
      branches: Array.isArray(payload.branches) && payload.branches.length > 0 ? payload.branches : ['biotechnology'],
      skills: Array.isArray(payload.skills) ? payload.skills : [],
      salaryOrStipend: sanitizeString(payload.salaryOrStipend) || 'Not Disclosed',
      salaryTier: sanitizeString(payload.salaryTier) || 'not_disclosed',
      deadline: sanitizeString(payload.deadline),
      sourceName: sanitizeString(payload.sourceName) || 'Direct Employer / Organizer Submission',
      sourceUrl: rawSourceUrl || applicationUrl,
      applicationUrl,
      contactEmail: sanitizeString(payload.contactEmail),
      workshopDetails: payload.workshopDetails || null,
    });

    return jsonResponse(
      event,
      201,
      {
        success: true,
        id: created.id,
        opportunity: created,
        message: 'Opportunity submitted for moderation review. It will appear publicly once approved by an administrator.',
      },
      ALLOWED_METHODS
    );
  }

  return methodNotAllowedResponse(event, ALLOWED_METHODS);
};
