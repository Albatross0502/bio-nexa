import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  EmployerRecord,
  EmployerSuggestionInput,
  EmployerSuggestionRecord,
  VerificationStatus,
} from '../types/careerDirectory';
import {
  STATIC_EMPLOYERS,
  STATIC_SECTORS,
} from '../services/careerDirectory/careerDirectoryEngine';

function slugifyName(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export class CareerDirectoryDb {
  private db: DatabaseSync;
  private dbPath: string;

  constructor(dbPath?: string) {
    this.dbPath = dbPath || process.env.DATABASE_PATH || path.resolve(process.cwd(), 'db', 'bionexa.db');
    if (this.dbPath !== ':memory:') {
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
    this.db = new DatabaseSync(this.dbPath);
    if (this.dbPath !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL;');
      this.db.exec('PRAGMA busy_timeout = 5000;');
    }
    this.createTables();
    this.seedIfEmpty();
  }

  private createTables(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS career_directory_employers (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        alternate_names TEXT NOT NULL DEFAULT '[]',
        category TEXT NOT NULL,
        sector_id TEXT NOT NULL,
        sector_name TEXT NOT NULL,
        description TEXT NOT NULL,
        biotech_activities TEXT NOT NULL DEFAULT '[]',
        headquarters TEXT NOT NULL,
        headquarters_state TEXT NOT NULL,
        verified_locations TEXT NOT NULL DEFAULT '[]',
        common_job_families TEXT NOT NULL DEFAULT '[]',
        common_qualifications TEXT NOT NULL DEFAULT '[]',
        useful_skills TEXT NOT NULL DEFAULT '[]',
        official_website TEXT NOT NULL,
        official_careers_url TEXT,
        source_ids TEXT NOT NULL DEFAULT '[]',
        source_url TEXT NOT NULL,
        verification_status TEXT NOT NULL DEFAULT 'Verified',
        last_checked_date TEXT NOT NULL,
        confidence_notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_cd_emp_sector ON career_directory_employers(sector_id);
      CREATE INDEX IF NOT EXISTS idx_cd_emp_state ON career_directory_employers(headquarters_state);

      CREATE TABLE IF NOT EXISTS career_directory_suggestions (
        id TEXT PRIMARY KEY,
        organization_name TEXT NOT NULL,
        category TEXT NOT NULL,
        sector_id TEXT NOT NULL,
        headquarters TEXT NOT NULL,
        headquarters_state TEXT NOT NULL,
        official_website TEXT NOT NULL,
        official_careers_url TEXT DEFAULT '',
        description TEXT NOT NULL,
        biotech_activities TEXT DEFAULT '',
        submitter_name TEXT NOT NULL,
        submitter_email TEXT NOT NULL,
        source_reference_url TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        admin_notes TEXT NOT NULL DEFAULT '',
        reviewed_by TEXT NOT NULL DEFAULT '',
        reviewed_at TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_cd_sug_status ON career_directory_suggestions(status);
    `);
  }

  private seedIfEmpty(): void {
    const row = this.db
      .prepare('SELECT COUNT(*) as cnt FROM career_directory_employers')
      .get() as { cnt: number };
    if (row.cnt > 0) return;

    const now = new Date().toISOString();
    const stmt = this.db.prepare(`
      INSERT OR IGNORE INTO career_directory_employers (
        id, slug, name, alternate_names, category, sector_id, sector_name,
        description, biotech_activities, headquarters, headquarters_state,
        verified_locations, common_job_families, common_qualifications, useful_skills,
        official_website, official_careers_url, source_ids, source_url,
        verification_status, last_checked_date, confidence_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    this.db.exec('BEGIN TRANSACTION');
    try {
      for (const e of STATIC_EMPLOYERS) {
        stmt.run(
          e.id,
          e.slug,
          e.name,
          JSON.stringify(e.alternateNames),
          e.category,
          e.sectorId,
          e.sectorName,
          e.description,
          JSON.stringify(e.biotechActivities),
          e.headquarters,
          e.headquartersState,
          JSON.stringify(e.verifiedLocations),
          JSON.stringify(e.commonJobFamilies),
          JSON.stringify(e.commonQualifications),
          JSON.stringify(e.usefulSkills),
          e.officialWebsite,
          e.officialCareersUrl ?? null,
          JSON.stringify(e.sourceIds),
          e.sourceUrl,
          e.verificationStatus,
          e.lastCheckedDate,
          e.confidenceNotes,
          now,
          now,
        );
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  private mapEmployerRow(r: Record<string, unknown>): EmployerRecord {
    return {
      id: String(r.id),
      slug: String(r.slug),
      name: String(r.name),
      alternateNames: safeJsonParse(r.alternate_names, []),
      category: String(r.category) as EmployerRecord['category'],
      sectorId: String(r.sector_id),
      sectorName: String(r.sector_name),
      description: String(r.description),
      biotechActivities: safeJsonParse(r.biotech_activities, []),
      headquarters: String(r.headquarters),
      headquartersState: String(r.headquarters_state),
      verifiedLocations: safeJsonParse(r.verified_locations, []),
      commonJobFamilies: safeJsonParse(r.common_job_families, []),
      commonQualifications: safeJsonParse(r.common_qualifications, []),
      usefulSkills: safeJsonParse(r.useful_skills, []),
      officialWebsite: String(r.official_website),
      officialCareersUrl: r.official_careers_url ? String(r.official_careers_url) : null,
      sourceIds: safeJsonParse(r.source_ids, []),
      sourceUrl: String(r.source_url),
      verificationStatus: String(r.verification_status) as VerificationStatus,
      lastCheckedDate: String(r.last_checked_date),
      confidenceNotes: String(r.confidence_notes || ''),
    };
  }

  private mapSuggestionRow(r: Record<string, unknown>): EmployerSuggestionRecord {
    return {
      id: String(r.id),
      organizationName: String(r.organization_name),
      category: String(r.category) as EmployerSuggestionRecord['category'],
      sectorId: String(r.sector_id),
      headquarters: String(r.headquarters),
      headquartersState: String(r.headquarters_state),
      officialWebsite: String(r.official_website),
      officialCareersUrl: r.official_careers_url ? String(r.official_careers_url) : undefined,
      description: String(r.description),
      biotechActivities: r.biotech_activities ? String(r.biotech_activities) : undefined,
      submitterName: String(r.submitter_name),
      submitterEmail: String(r.submitter_email),
      sourceReferenceUrl: r.source_reference_url ? String(r.source_reference_url) : undefined,
      notes: r.notes ? String(r.notes) : undefined,
      status: String(r.status) as EmployerSuggestionRecord['status'],
      adminNotes: String(r.admin_notes || ''),
      reviewedBy: String(r.reviewed_by || ''),
      reviewedAt: String(r.reviewed_at || ''),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    };
  }

  public getAllEmployers(): EmployerRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM career_directory_employers ORDER BY id ASC')
      .all() as Record<string, unknown>[];
    return rows.map((r) => this.mapEmployerRow(r));
  }

  public getEmployerByIdOrSlug(idOrSlug: string): EmployerRecord | null {
    const clean = idOrSlug.trim();
    const row = this.db
      .prepare('SELECT * FROM career_directory_employers WHERE LOWER(id) = LOWER(?) OR LOWER(slug) = LOWER(?) LIMIT 1')
      .get(clean, clean) as Record<string, unknown> | undefined;
    return row ? this.mapEmployerRow(row) : null;
  }

  public upsertEmployer(emp: Partial<EmployerRecord> & { name: string; sectorId: string; headquarters: string; headquartersState: string; officialWebsite: string }): EmployerRecord {
    const now = new Date().toISOString();
    const today = now.slice(0, 10);
    const existing = emp.id ? this.getEmployerByIdOrSlug(emp.id) : null;
    const id = existing?.id || emp.id || `EMP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const baseSlug = slugifyName(emp.slug || emp.name);
    const slug = existing?.slug || `${baseSlug}-${id.slice(-4).toLowerCase()}`;
    const sector = STATIC_SECTORS.find((s) => s.id === emp.sectorId);

    const record: EmployerRecord = {
      id,
      slug: existing ? existing.slug : baseSlug,
      name: emp.name.trim(),
      alternateNames: emp.alternateNames || existing?.alternateNames || [],
      category: emp.category || existing?.category || 'Core Biotechnology',
      sectorId: emp.sectorId,
      sectorName: emp.sectorName || sector?.name || existing?.sectorName || 'Life Sciences',
      description: (emp.description || existing?.description || '').trim(),
      biotechActivities: emp.biotechActivities || existing?.biotechActivities || [],
      headquarters: emp.headquarters.trim(),
      headquartersState: emp.headquartersState.trim(),
      verifiedLocations:
        emp.verifiedLocations && emp.verifiedLocations.length > 0
          ? emp.verifiedLocations
          : existing?.verifiedLocations || [
              { city: emp.headquarters.trim(), state: emp.headquartersState.trim(), presenceType: 'Headquarters' },
            ],
      commonJobFamilies: emp.commonJobFamilies || existing?.commonJobFamilies || ['Research & R&D'],
      commonQualifications: emp.commonQualifications || existing?.commonQualifications || ['M.Sc. Biotechnology'],
      usefulSkills: emp.usefulSkills || existing?.usefulSkills || [],
      officialWebsite: emp.officialWebsite.trim(),
      officialCareersUrl: emp.officialCareersUrl !== undefined ? emp.officialCareersUrl : existing?.officialCareersUrl ?? null,
      sourceIds: emp.sourceIds || existing?.sourceIds || ['SRC-002'],
      sourceUrl: emp.sourceUrl || emp.officialWebsite.trim(),
      verificationStatus: emp.verificationStatus || existing?.verificationStatus || 'Verified',
      lastCheckedDate: emp.lastCheckedDate || today,
      confidenceNotes:
        emp.confidenceNotes ||
        existing?.confidenceNotes ||
        'Verified via BIO-INEXA Admin directory review. Inclusion does not indicate active hiring.',
    };

    // Ensure unique slug on insert
    const slugConflict = this.db
      .prepare('SELECT id FROM career_directory_employers WHERE slug = ? AND id != ? LIMIT 1')
      .get(record.slug, record.id) as { id: string } | undefined;
    if (slugConflict) {
      record.slug = slug;
    }

    this.db
      .prepare(`
        INSERT INTO career_directory_employers (
          id, slug, name, alternate_names, category, sector_id, sector_name,
          description, biotech_activities, headquarters, headquarters_state,
          verified_locations, common_job_families, common_qualifications, useful_skills,
          official_website, official_careers_url, source_ids, source_url,
          verification_status, last_checked_date, confidence_notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          alternate_names = excluded.alternate_names,
          category = excluded.category,
          sector_id = excluded.sector_id,
          sector_name = excluded.sector_name,
          description = excluded.description,
          biotech_activities = excluded.biotech_activities,
          headquarters = excluded.headquarters,
          headquarters_state = excluded.headquarters_state,
          verified_locations = excluded.verified_locations,
          common_job_families = excluded.common_job_families,
          common_qualifications = excluded.common_qualifications,
          useful_skills = excluded.useful_skills,
          official_website = excluded.official_website,
          official_careers_url = excluded.official_careers_url,
          source_ids = excluded.source_ids,
          source_url = excluded.source_url,
          verification_status = excluded.verification_status,
          last_checked_date = excluded.last_checked_date,
          confidence_notes = excluded.confidence_notes,
          updated_at = excluded.updated_at
      `)
      .run(
        record.id,
        record.slug,
        record.name,
        JSON.stringify(record.alternateNames),
        record.category,
        record.sectorId,
        record.sectorName,
        record.description,
        JSON.stringify(record.biotechActivities),
        record.headquarters,
        record.headquartersState,
        JSON.stringify(record.verifiedLocations),
        JSON.stringify(record.commonJobFamilies),
        JSON.stringify(record.commonQualifications),
        JSON.stringify(record.usefulSkills),
        record.officialWebsite,
        record.officialCareersUrl,
        JSON.stringify(record.sourceIds),
        record.sourceUrl,
        record.verificationStatus,
        record.lastCheckedDate,
        record.confidenceNotes,
        now,
        now,
      );

    return this.getEmployerByIdOrSlug(record.id)!;
  }

  public deleteEmployer(id: string): boolean {
    const res = this.db.prepare('DELETE FROM career_directory_employers WHERE id = ?').run(id) as { changes?: number };
    return (res.changes ?? 0) > 0;
  }

  public createSuggestion(input: EmployerSuggestionInput): EmployerSuggestionRecord {
    const now = new Date().toISOString();
    const id = `SUG-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    this.db
      .prepare(`
        INSERT INTO career_directory_suggestions (
          id, organization_name, category, sector_id, headquarters, headquarters_state,
          official_website, official_careers_url, description, biotech_activities,
          submitter_name, submitter_email, source_reference_url, notes,
          status, admin_notes, reviewed_by, reviewed_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', '', '', '', ?, ?)
      `)
      .run(
        id,
        input.organizationName,
        input.category,
        input.sectorId,
        input.headquarters,
        input.headquartersState,
        input.officialWebsite,
        input.officialCareersUrl || '',
        input.description,
        input.biotechActivities || '',
        input.submitterName,
        input.submitterEmail,
        input.sourceReferenceUrl || '',
        input.notes || '',
        now,
        now,
      );

    return this.getSuggestionById(id)!;
  }

  public getSuggestionById(id: string): EmployerSuggestionRecord | null {
    const row = this.db
      .prepare('SELECT * FROM career_directory_suggestions WHERE id = ?')
      .get(id) as Record<string, unknown> | undefined;
    return row ? this.mapSuggestionRow(row) : null;
  }

  public listSuggestions(status?: string): EmployerSuggestionRecord[] {
    const clean = (status || '').trim().toLowerCase();
    const rows =
      clean && clean !== 'all'
        ? (this.db
            .prepare('SELECT * FROM career_directory_suggestions WHERE status = ? ORDER BY created_at DESC')
            .all(clean) as Record<string, unknown>[])
        : (this.db
            .prepare('SELECT * FROM career_directory_suggestions ORDER BY created_at DESC')
            .all() as Record<string, unknown>[]);
    return rows.map((r) => this.mapSuggestionRow(r));
  }

  public reviewSuggestion(
    id: string,
    decision: 'approved' | 'rejected',
    reviewedBy: string,
    adminNotes = '',
    promoteToDirectory = true,
  ): { suggestion: EmployerSuggestionRecord; promotedEmployer: EmployerRecord | null } | null {
    const existing = this.getSuggestionById(id);
    if (!existing) return null;

    const now = new Date().toISOString();
    this.db
      .prepare(`
        UPDATE career_directory_suggestions
        SET status = ?, admin_notes = ?, reviewed_by = ?, reviewed_at = ?, updated_at = ?
        WHERE id = ?
      `)
      .run(decision, adminNotes.trim(), reviewedBy, now, now, id);

    let promotedEmployer: EmployerRecord | null = null;
    if (decision === 'approved' && promoteToDirectory) {
      const activities = (existing.biotechActivities || '')
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
      promotedEmployer = this.upsertEmployer({
        name: existing.organizationName,
        category: existing.category,
        sectorId: existing.sectorId,
        headquarters: existing.headquarters,
        headquartersState: existing.headquartersState,
        officialWebsite: existing.officialWebsite,
        officialCareersUrl: existing.officialCareersUrl || null,
        description: existing.description,
        biotechActivities: activities.length > 0 ? activities : ['Biotechnology & life sciences'],
        verificationStatus: 'Partially Verified',
        sourceUrl: existing.sourceReferenceUrl || existing.officialWebsite,
        confidenceNotes: `Community-suggested and approved by ${reviewedBy}. Inclusion does not indicate active hiring.`,
      });
    }

    return {
      suggestion: this.getSuggestionById(id)!,
      promotedEmployer,
    };
  }

  public close(): void {
    this.db.close();
  }
}

export const careerDirectoryDb = new CareerDirectoryDb();
