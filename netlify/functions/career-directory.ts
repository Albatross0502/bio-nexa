import {
  errorResponse,
  extractSubPath,
  handleCorsPreflight,
  jsonResponse,
  methodNotAllowedResponse,
  parseJsonBody,
  type NetlifyEvent,
  type NetlifyResponse,
} from './_shared/http';
import {
  buildDirectorySummary,
  filterEmployers,
  filterLocations,
  filterRoles,
  matchCareerExplorer,
  STATIC_EMPLOYERS,
  STATIC_LOCATIONS,
  STATIC_QUALIFICATIONS,
  STATIC_ROLES,
  STATIC_SALARY_RANGES,
  STATIC_SECTORS,
  STATIC_SKILLS,
  STATIC_SOURCES,
  STATIC_STATISTICS,
  unifiedSearch,
  validateEmployerSuggestionInput,
} from '../../src/services/careerDirectory/careerDirectoryEngine';

const ALLOWED_METHODS = ['GET', 'POST'];
const BASE_PREFIXES = [
  '/.netlify/functions/career-directory',
  '/api/career-directory',
  '/api/career-explorer',
];

export const handler = async (event: NetlifyEvent): Promise<NetlifyResponse> => {
  const preflight = handleCorsPreflight(event, ALLOWED_METHODS);
  if (preflight) return preflight;

  const method = (event.httpMethod || '').toUpperCase();
  const subPath = extractSubPath(event, BASE_PREFIXES).replace(/^\/+|\/+$/g, '');
  const params = event.queryStringParameters || {};

  if (method === 'GET') {
    if (!subPath || subPath === 'summary') {
      return jsonResponse(event, 200, buildDirectorySummary(STATIC_EMPLOYERS));
    }
    if (subPath === 'search') {
      return jsonResponse(event, 200, unifiedSearch(params.q || '', STATIC_EMPLOYERS));
    }
    if (subPath === 'employers') {
      const result = filterEmployers(STATIC_EMPLOYERS, {
        q: params.q,
        sectorId: params.sectorId,
        category: params.category,
        state: params.state,
        city: params.city,
        jobFamily: params.jobFamily,
        verificationStatus: params.verificationStatus,
        page: params.page ? Number(params.page) : 1,
        limit: params.limit ? Number(params.limit) : 24,
      });
      return jsonResponse(event, 200, {
        ...result,
        facets: {
          states: Array.from(new Set(STATIC_EMPLOYERS.map((e) => e.headquartersState))).sort(),
          categories: Array.from(new Set(STATIC_EMPLOYERS.map((e) => e.category))).sort(),
          jobFamilies: Array.from(new Set(STATIC_EMPLOYERS.flatMap((e) => e.commonJobFamilies))).sort(),
        },
      });
    }
    if (subPath.startsWith('employers/')) {
      const id = decodeURIComponent(subPath.slice('employers/'.length));
      const employer = STATIC_EMPLOYERS.find(
        (e) => e.id.toLowerCase() === id.toLowerCase() || e.slug === id.toLowerCase(),
      );
      if (!employer) return errorResponse(event, 404, 'Not Found', 'Employer not found.');
      return jsonResponse(event, 200, {
        employer,
        sector: STATIC_SECTORS.find((s) => s.id === employer.sectorId) || null,
        relatedRoles: STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(employer.sectorId)).slice(0, 10),
        sources: STATIC_SOURCES.filter((s) => employer.sourceIds.includes(s.id)),
      });
    }
    if (subPath === 'sectors') {
      return jsonResponse(event, 200, {
        items: STATIC_SECTORS.map((s) => ({
          ...s,
          employerCount: STATIC_EMPLOYERS.filter((e) => e.sectorId === s.id).length,
          roleCount: STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(s.id)).length,
        })),
      });
    }
    if (subPath.startsWith('sectors/')) {
      const id = decodeURIComponent(subPath.slice('sectors/'.length)).toLowerCase();
      const sector = STATIC_SECTORS.find((s) => s.id.toLowerCase() === id || s.slug.toLowerCase() === id);
      if (!sector) return errorResponse(event, 404, 'Not Found', 'Sector not found.');
      return jsonResponse(event, 200, {
        sector,
        employers: STATIC_EMPLOYERS.filter((e) => e.sectorId === sector.id),
        roles: STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(sector.id)),
        skills: STATIC_SKILLS.filter((sk) => sector.keySkillIds.includes(sk.id)),
        qualifications: STATIC_QUALIFICATIONS.filter((q) => sector.commonQualificationIds.includes(q.id)),
        sources: STATIC_SOURCES.filter((s) => sector.sourceIds.includes(s.id)),
      });
    }
    if (subPath === 'roles') {
      const result = filterRoles(STATIC_ROLES, {
        q: params.q,
        jobFamily: params.jobFamily,
        workType: params.workType,
        sectorId: params.sectorId,
        qualificationId: params.qualificationId,
        skill: params.skill,
        experienceLevel: params.experienceLevel,
        page: params.page ? Number(params.page) : 1,
        limit: params.limit ? Number(params.limit) : 24,
      });
      return jsonResponse(event, 200, {
        ...result,
        facets: {
          jobFamilies: Array.from(new Set(STATIC_ROLES.map((r) => r.jobFamily))).sort(),
          workTypes: Array.from(new Set(STATIC_ROLES.map((r) => r.workType))).sort(),
          experienceLevels: Array.from(new Set(STATIC_ROLES.map((r) => r.typicalExperienceLevel))),
        },
      });
    }
    if (subPath.startsWith('roles/')) {
      const id = decodeURIComponent(subPath.slice('roles/'.length)).toLowerCase();
      const role = STATIC_ROLES.find((r) => r.id.toLowerCase() === id || r.slug.toLowerCase() === id);
      if (!role) return errorResponse(event, 404, 'Not Found', 'Career role not found.');
      return jsonResponse(event, 200, {
        role,
        salaryBand: STATIC_SALARY_RANGES.find((s) => s.id === role.indicativeSalaryBandId) || null,
        sectors: STATIC_SECTORS.filter((s) => role.relevantSectorIds.includes(s.id)),
        exampleEmployers: STATIC_EMPLOYERS.filter((e) => role.exampleEmployerIds.includes(e.id)),
        sources: STATIC_SOURCES.filter((s) => role.sourceIds.includes(s.id)),
      });
    }
    if (subPath === 'locations') {
      const result = filterLocations(STATIC_LOCATIONS, {
        q: params.q,
        state: params.state,
        locationType: params.locationType,
        tierLabel: params.tierLabel,
        sectorId: params.sectorId,
        page: params.page ? Number(params.page) : 1,
        limit: params.limit ? Number(params.limit) : 24,
      });
      return jsonResponse(event, 200, {
        ...result,
        facets: {
          states: Array.from(new Set(STATIC_LOCATIONS.map((l) => l.state))).sort(),
          locationTypes: Array.from(new Set(STATIC_LOCATIONS.map((l) => l.locationType))).sort(),
          tierLabels: Array.from(new Set(STATIC_LOCATIONS.map((l) => l.tierLabel))),
        },
      });
    }
    if (subPath === 'salary-guide') {
      const summary = buildDirectorySummary(STATIC_EMPLOYERS);
      return jsonResponse(event, 200, {
        salaryRanges: STATIC_SALARY_RANGES,
        qualifications: STATIC_QUALIFICATIONS,
        skills: STATIC_SKILLS,
        statistics: STATIC_STATISTICS,
        sources: STATIC_SOURCES,
        limitations: summary.limitations,
        masterPdfUrl: summary.masterPdfUrl,
      });
    }
    return errorResponse(event, 404, 'Not Found', 'Career Directory route not found.');
  }

  if (method === 'POST') {
    const parsed = parseJsonBody<Record<string, unknown>>(event);
    if (!parsed.ok) {
      return errorResponse(event, 400, 'Bad Request', parsed.message, { allowedMethods: ALLOWED_METHODS });
    }
    const body = parsed.data;
    if (subPath === 'match' || (event.path || '').includes('/career-explorer/match')) {
      return jsonResponse(
        event,
        200,
        matchCareerExplorer(
          {
            qualificationId: typeof body.qualificationId === 'string' ? body.qualificationId : undefined,
            workInterests: Array.isArray(body.workInterests) ? body.workInterests.map(String) : [],
            skills: Array.isArray(body.skills) ? body.skills.map(String) : [],
            preferredSectorId: typeof body.preferredSectorId === 'string' ? body.preferredSectorId : undefined,
            experienceLevel: typeof body.experienceLevel === 'string' ? body.experienceLevel : undefined,
            limit: body.limit ? Number(body.limit) : 18,
          },
          STATIC_EMPLOYERS,
        ),
        ALLOWED_METHODS,
      );
    }
    if (subPath === 'suggestions') {
      const check = validateEmployerSuggestionInput(body);
      if (!check.valid) {
        return errorResponse(event, 400, 'Validation Error', check.errors[0] || 'Invalid suggestion input.', {
          allowedMethods: ALLOWED_METHODS,
        });
      }
      return jsonResponse(
        event,
        201,
        {
          id: `SUG-${Date.now().toString(36).toUpperCase()}`,
          status: 'pending',
          message: 'Thank you. Your employer suggestion has been queued for BIO-INEXA editorial review.',
        },
        ALLOWED_METHODS,
      );
    }
    return errorResponse(event, 404, 'Not Found', 'Career Directory POST route not found.', {
      allowedMethods: ALLOWED_METHODS,
    });
  }

  return methodNotAllowedResponse(event, ALLOWED_METHODS);
};
