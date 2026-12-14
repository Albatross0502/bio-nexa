import { Router, type Request, type Response, type RequestHandler } from 'express';
import { careerDirectoryDb } from '../db/careerDirectoryDb.js';
import {
  ALLOWED_EMPLOYER_CATEGORIES,
  buildDirectorySummary,
  filterEmployers,
  filterLocations,
  filterRoles,
  matchCareerExplorer,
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
} from '../services/careerDirectory/careerDirectoryEngine.js';
import type { AdminPermission } from '../services/admin/adminAuthService.js';

interface CareerDirectoryRouterDeps {
  requireAdminPermission: (permission?: AdminPermission) => RequestHandler;
  logAuditEvent?: (
    actor: string,
    action: string,
    entityType: string,
    entityId: string,
    details: string,
    ipAddress?: string,
  ) => void;
}

export function createCareerDirectoryRouter(deps: CareerDirectoryRouterDeps): Router {
  const router = Router();

  // =========================================================================
  // PUBLIC READ-ONLY CAREER DIRECTORY & CAREER EXPLORER ENDPOINTS
  // =========================================================================

  router.get('/career-directory', (_req: Request, res: Response) => {
    const employers = careerDirectoryDb.getAllEmployers();
    res.json(buildDirectorySummary(employers));
  });

  router.get('/career-directory/summary', (_req: Request, res: Response) => {
    const employers = careerDirectoryDb.getAllEmployers();
    res.json(buildDirectorySummary(employers));
  });

  router.get('/career-directory/search', (req: Request, res: Response) => {
    const q = String(req.query.q || '').trim();
    const employers = careerDirectoryDb.getAllEmployers();
    res.json(unifiedSearch(q, employers));
  });

  router.get('/career-directory/employers', (req: Request, res: Response) => {
    const employers = careerDirectoryDb.getAllEmployers();
    const result = filterEmployers(employers, {
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      sectorId: typeof req.query.sectorId === 'string' ? req.query.sectorId : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      state: typeof req.query.state === 'string' ? req.query.state : undefined,
      city: typeof req.query.city === 'string' ? req.query.city : undefined,
      jobFamily: typeof req.query.jobFamily === 'string' ? req.query.jobFamily : undefined,
      verificationStatus: typeof req.query.verificationStatus === 'string' ? req.query.verificationStatus : undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 24,
    });

    res.json({
      ...result,
      facets: {
        states: Array.from(
          new Set(employers.flatMap((e) => [e.headquartersState, ...e.verifiedLocations.map((l) => l.state)])),
        ).sort(),
        categories: Array.from(new Set(employers.map((e) => e.category))).sort(),
        jobFamilies: Array.from(new Set(employers.flatMap((e) => e.commonJobFamilies))).sort(),
      },
    });
  });

  router.get('/career-directory/employers/:id', (req: Request, res: Response) => {
    const employer = careerDirectoryDb.getEmployerByIdOrSlug(String(req.params.id || ''));
    if (!employer) {
      res.status(404).json({ error: 'Employer not found in Career Directory.' });
      return;
    }
    const sector = STATIC_SECTORS.find((s) => s.id === employer.sectorId) || null;
    const relatedRoles = STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(employer.sectorId)).slice(0, 10);
    const sources = STATIC_SOURCES.filter((s) => employer.sourceIds.includes(s.id));
    res.json({ employer, sector, relatedRoles, sources });
  });

  router.get('/career-directory/sectors', (_req: Request, res: Response) => {
    const employers = careerDirectoryDb.getAllEmployers();
    const items = STATIC_SECTORS.map((s) => ({
      ...s,
      employerCount: employers.filter((e) => e.sectorId === s.id).length,
      roleCount: STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(s.id)).length,
    }));
    res.json({ items });
  });

  router.get('/career-directory/sectors/:id', (req: Request, res: Response) => {
    const key = String(req.params.id || '').trim().toLowerCase();
    const sector = STATIC_SECTORS.find((s) => s.id.toLowerCase() === key || s.slug.toLowerCase() === key);
    if (!sector) {
      res.status(404).json({ error: 'Sector not found.' });
      return;
    }
    const employers = careerDirectoryDb.getAllEmployers().filter((e) => e.sectorId === sector.id);
    const roles = STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(sector.id));
    const skills = STATIC_SKILLS.filter((sk) => sector.keySkillIds.includes(sk.id));
    const qualifications = STATIC_QUALIFICATIONS.filter((q) => sector.commonQualificationIds.includes(q.id));
    const sources = STATIC_SOURCES.filter((s) => sector.sourceIds.includes(s.id));
    res.json({ sector, employers, roles, skills, qualifications, sources });
  });

  router.get('/career-directory/roles', (req: Request, res: Response) => {
    const result = filterRoles(STATIC_ROLES, {
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      jobFamily: typeof req.query.jobFamily === 'string' ? req.query.jobFamily : undefined,
      workType: typeof req.query.workType === 'string' ? req.query.workType : undefined,
      sectorId: typeof req.query.sectorId === 'string' ? req.query.sectorId : undefined,
      qualificationId: typeof req.query.qualificationId === 'string' ? req.query.qualificationId : undefined,
      skill: typeof req.query.skill === 'string' ? req.query.skill : undefined,
      experienceLevel: typeof req.query.experienceLevel === 'string' ? req.query.experienceLevel : undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 24,
    });
    res.json({
      ...result,
      facets: {
        jobFamilies: Array.from(new Set(STATIC_ROLES.map((r) => r.jobFamily))).sort(),
        workTypes: Array.from(new Set(STATIC_ROLES.map((r) => r.workType))).sort(),
        experienceLevels: Array.from(new Set(STATIC_ROLES.map((r) => r.typicalExperienceLevel))),
      },
    });
  });

  router.get('/career-directory/roles/:id', (req: Request, res: Response) => {
    const key = String(req.params.id || '').trim().toLowerCase();
    const role = STATIC_ROLES.find((r) => r.id.toLowerCase() === key || r.slug.toLowerCase() === key);
    if (!role) {
      res.status(404).json({ error: 'Career role not found.' });
      return;
    }
    const employers = careerDirectoryDb.getAllEmployers();
    const salaryBand = STATIC_SALARY_RANGES.find((s) => s.id === role.indicativeSalaryBandId) || null;
    const sectors = STATIC_SECTORS.filter((s) => role.relevantSectorIds.includes(s.id));
    const exampleEmployers = employers.filter((e) => role.exampleEmployerIds.includes(e.id));
    const sources = STATIC_SOURCES.filter((s) => role.sourceIds.includes(s.id));
    res.json({ role, salaryBand, sectors, exampleEmployers, sources });
  });

  router.get('/career-directory/locations', (req: Request, res: Response) => {
    const result = filterLocations(STATIC_LOCATIONS, {
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      state: typeof req.query.state === 'string' ? req.query.state : undefined,
      locationType: typeof req.query.locationType === 'string' ? req.query.locationType : undefined,
      tierLabel: typeof req.query.tierLabel === 'string' ? req.query.tierLabel : undefined,
      sectorId: typeof req.query.sectorId === 'string' ? req.query.sectorId : undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 24,
    });
    res.json({
      ...result,
      facets: {
        states: Array.from(new Set(STATIC_LOCATIONS.map((l) => l.state))).sort(),
        locationTypes: Array.from(new Set(STATIC_LOCATIONS.map((l) => l.locationType))).sort(),
        tierLabels: Array.from(new Set(STATIC_LOCATIONS.map((l) => l.tierLabel))),
      },
    });
  });

  router.get('/career-directory/salary-guide', (_req: Request, res: Response) => {
    const summary = buildDirectorySummary(careerDirectoryDb.getAllEmployers());
    res.json({
      salaryRanges: STATIC_SALARY_RANGES,
      qualifications: STATIC_QUALIFICATIONS,
      skills: STATIC_SKILLS,
      statistics: STATIC_STATISTICS,
      sources: STATIC_SOURCES,
      limitations: summary.limitations,
      masterPdfUrl: summary.masterPdfUrl,
    });
  });

  // Career Explorer interactive matcher
  router.post('/career-explorer/match', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const employers = careerDirectoryDb.getAllEmployers();
    const matched = matchCareerExplorer(
      {
        qualificationId: typeof body.qualificationId === 'string' ? body.qualificationId : undefined,
        workInterests: Array.isArray(body.workInterests) ? body.workInterests.map(String) : [],
        skills: Array.isArray(body.skills) ? body.skills.map(String) : [],
        preferredSectorId: typeof body.preferredSectorId === 'string' ? body.preferredSectorId : undefined,
        experienceLevel: typeof body.experienceLevel === 'string' ? body.experienceLevel : undefined,
        limit: body.limit ? Number(body.limit) : 18,
      },
      employers,
    );
    res.json(matched);
  });

  // Public Employer Suggestion submission — ALWAYS enters status='pending' for admin verification
  router.post('/career-directory/suggestions', (req: Request, res: Response) => {
    const check = validateEmployerSuggestionInput(req.body || {});
    if (!check.valid || !check.sanitized) {
      res.status(400).json({ error: check.errors[0] || 'Invalid suggestion data.', errors: check.errors });
      return;
    }
    const created = careerDirectoryDb.createSuggestion(check.sanitized);
    res.status(201).json({
      id: created.id,
      status: created.status,
      message: 'Thank you. Your employer suggestion has been queued for BIO-INEXA editorial verification.',
    });
  });

  // =========================================================================
  // ADMIN MODERATION & DIRECTORY MANAGEMENT (Reusing existing Admin RBAC)
  // =========================================================================

  router.get(
    '/admin/career-directory/suggestions',
    deps.requireAdminPermission('content:write'),
    (req: Request, res: Response) => {
      const status = typeof req.query.status === 'string' ? req.query.status : 'all';
      const suggestions = careerDirectoryDb.listSuggestions(status);
      const all = careerDirectoryDb.listSuggestions('all');
      res.json({
        success: true,
        suggestions,
        counts: {
          total: all.length,
          pending: all.filter((s) => s.status === 'pending').length,
          approved: all.filter((s) => s.status === 'approved').length,
          rejected: all.filter((s) => s.status === 'rejected').length,
        },
      });
    },
  );

  router.patch(
    '/admin/career-directory/suggestions/:id',
    deps.requireAdminPermission('content:write'),
    (req: Request, res: Response) => {
      const id = String(req.params.id || '');
      const decision = String(req.body?.decision || '').toLowerCase();
      if (decision !== 'approved' && decision !== 'rejected') {
        res.status(400).json({ error: 'Decision must be "approved" or "rejected".' });
        return;
      }
      const adminNotes = String(req.body?.adminNotes || '').slice(0, 600);
      const promoteToDirectory = req.body?.promoteToDirectory !== false;
      const actor = (req as Request & { adminUser?: { username?: string } }).adminUser?.username || 'admin';

      const result = careerDirectoryDb.reviewSuggestion(id, decision, actor, adminNotes, promoteToDirectory);
      if (!result) {
        res.status(404).json({ error: 'Suggestion not found.' });
        return;
      }

      deps.logAuditEvent?.(
        actor,
        `career_directory_suggestion_${decision}`,
        'career_directory_suggestion',
        id,
        `${decision} suggestion "${result.suggestion.organizationName}"${result.promotedEmployer ? ` (promoted as ${result.promotedEmployer.id})` : ''}`,
        req.ip,
      );

      res.json({
        success: true,
        suggestion: result.suggestion,
        promotedEmployer: result.promotedEmployer,
        message:
          decision === 'approved'
            ? 'Suggestion approved and added to Career Directory.'
            : 'Suggestion marked as rejected.',
      });
    },
  );

  router.post(
    '/admin/career-directory/employers',
    deps.requireAdminPermission('content:write'),
    (req: Request, res: Response) => {
      const body = req.body || {};
      const name = String(body.name || '').trim();
      const sectorId = String(body.sectorId || '').trim();
      const headquarters = String(body.headquarters || '').trim();
      const headquartersState = String(body.headquartersState || '').trim();
      const officialWebsite = String(body.officialWebsite || '').trim();
      const category = String(body.category || 'Core Biotechnology').trim();

      if (!name || !sectorId || !headquarters || !headquartersState || !/^https?:\/\//i.test(officialWebsite)) {
        res.status(400).json({ error: 'Name, sectorId, headquarters, state, and valid officialWebsite URL are required.' });
        return;
      }
      if (!ALLOWED_EMPLOYER_CATEGORIES.includes(category as typeof ALLOWED_EMPLOYER_CATEGORIES[number])) {
        res.status(400).json({ error: 'Invalid employer category.' });
        return;
      }
      const actor = (req as Request & { adminUser?: { username?: string } }).adminUser?.username || 'admin';
      const saved = careerDirectoryDb.upsertEmployer({
        ...body,
        name,
        category: category as typeof ALLOWED_EMPLOYER_CATEGORIES[number],
        sectorId,
        headquarters,
        headquartersState,
        officialWebsite,
      });

      deps.logAuditEvent?.(actor, 'career_directory_employer_upserted', 'career_directory_employer', saved.id, `Saved employer "${saved.name}"`, req.ip);
      res.status(201).json({ success: true, employer: saved });
    },
  );

  router.delete(
    '/admin/career-directory/employers/:id',
    deps.requireAdminPermission('content:write'),
    (req: Request, res: Response) => {
      const id = String(req.params.id || '');
      const deleted = careerDirectoryDb.deleteEmployer(id);
      if (!deleted) {
        res.status(404).json({ error: 'Employer not found.' });
        return;
      }
      const actor = (req as Request & { adminUser?: { username?: string } }).adminUser?.username || 'admin';
      deps.logAuditEvent?.(actor, 'career_directory_employer_deleted', 'career_directory_employer', id, `Removed employer ${id}`, req.ip);
      res.json({ success: true, deletedId: id });
    },
  );

  return router;
}
