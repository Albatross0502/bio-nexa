import fs from 'node:fs';
import path from 'node:path';
import type {
  EmployerRecord,
  LocationRecord,
  QualificationRecord,
  RoleRecord,
  SalaryRangeRecord,
  SectorRecord,
  SkillRecord,
  SourceRecord,
  StatisticRecord,
} from '../../src/types/careerDirectory';

export interface MasterPdfPayload {
  dataDate: string;
  limitations: string[];
  sectors: SectorRecord[];
  employers: EmployerRecord[];
  roles: RoleRecord[];
  locations: LocationRecord[];
  statistics: StatisticRecord[];
  skills: SkillRecord[];
  qualifications: QualificationRecord[];
  salaryRanges: SalaryRangeRecord[];
  sources: SourceRecord[];
}

/**
 * Pure TypeScript PDF 1.4 Generator (Zero external dependencies)
 * Produces a clean, readable, well-paginated A4 research master document
 * using standard built-in Helvetica / Helvetica-Bold / Helvetica-Oblique Type1 fonts.
 */
const PAGE_W = 595.28; // A4 width in pt
const PAGE_H = 841.89; // A4 height in pt
const MARGIN_L = 46;
const MARGIN_R = 46;
const CONTENT_W = PAGE_W - MARGIN_L - MARGIN_R;
const MARGIN_TOP = 64;
const MARGIN_BOTTOM = 54;

function sanitizeAscii(input: string): string {
  return String(input || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u00B7/g, '|')
    .replace(/\u20B9/g, 'INR ')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pdfEscape(text: string): string {
  return sanitizeAscii(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, fontSize: number, maxWidth: number): string[] {
  const clean = sanitizeAscii(text);
  if (!clean) return [];
  // Average Helvetica character width ~0.51 * fontSize
  const maxChars = Math.max(20, Math.floor(maxWidth / (fontSize * 0.51)));
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

class SimplePdfDoc {
  private pages: string[][] = [];
  private cursorY = PAGE_H - MARGIN_TOP;
  private isCover = false;

  constructor() {
    this.startNewPage(true);
  }

  public startNewPage(isCover = false): void {
    this.pages.push([]);
    this.isCover = isCover;
    this.cursorY = PAGE_H - MARGIN_TOP;
  }

  private stream(): string[] {
    return this.pages[this.pages.length - 1];
  }

  public ensureSpace(neededPt: number): void {
    if (this.cursorY - neededPt < MARGIN_BOTTOM) {
      this.startNewPage(false);
    }
  }

  public drawRect(x: number, y: number, w: number, h: number, r: number, g: number, b: number): void {
    this.stream().push(
      `q ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f Q`,
    );
  }

  public drawRule(y: number, r = 0.82, g = 0.86, b = 0.91): void {
    this.stream().push(
      `q ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG 0.6 w ${MARGIN_L.toFixed(2)} ${y.toFixed(2)} m ${(PAGE_W - MARGIN_R).toFixed(2)} ${y.toFixed(2)} l S Q`,
    );
  }

  public drawTextLine(
    text: string,
    x: number,
    y: number,
    size: number,
    font: 'F1' | 'F2' | 'F3' = 'F1',
    rgb: [number, number, number] = [0.1, 0.14, 0.2],
  ): void {
    const escaped = pdfEscape(text);
    this.stream().push(
      `BT /${font} ${size.toFixed(1)} Tf ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${escaped}) Tj ET`,
    );
  }

  public addSpacer(pt: number): void {
    this.cursorY -= pt;
    if (this.cursorY < MARGIN_BOTTOM) {
      this.startNewPage(false);
    }
  }

  public addSectionHeader(sectionNum: string, title: string): void {
    this.ensureSpace(48);
    this.cursorY -= 8;
    // Navy bar
    this.drawRect(MARGIN_L, this.cursorY - 4, CONTENT_W, 24, 0.043, 0.165, 0.357);
    this.drawTextLine(`${sectionNum}  ${title}`, MARGIN_L + 10, this.cursorY + 3, 12.5, 'F2', [1, 1, 1]);
    this.cursorY -= 22;
  }

  public addSubHeader(title: string): void {
    this.ensureSpace(28);
    this.cursorY -= 6;
    this.drawTextLine(title, MARGIN_L, this.cursorY, 11, 'F2', [0.043, 0.165, 0.357]);
    this.cursorY -= 6;
    this.drawRule(this.cursorY, 0.078, 0.639, 0.627);
    this.cursorY -= 12;
  }

  public addParagraph(
    text: string,
    size = 9.5,
    font: 'F1' | 'F2' | 'F3' = 'F1',
    rgb: [number, number, number] = [0.16, 0.21, 0.28],
    indent = 0,
  ): void {
    const lines = wrapText(text, size, CONTENT_W - indent);
    const lh = size * 1.42;
    for (const line of lines) {
      this.ensureSpace(lh + 2);
      this.drawTextLine(line, MARGIN_L + indent, this.cursorY, size, font, rgb);
      this.cursorY -= lh;
    }
    this.cursorY -= 3;
  }

  public addBullet(text: string, size = 9.2): void {
    const lines = wrapText(text, size, CONTENT_W - 14);
    const lh = size * 1.38;
    lines.forEach((line, idx) => {
      this.ensureSpace(lh + 2);
      if (idx === 0) {
        this.drawTextLine('-', MARGIN_L + 4, this.cursorY, size, 'F2', [0.078, 0.639, 0.627]);
      }
      this.drawTextLine(line, MARGIN_L + 14, this.cursorY, size, 'F1', [0.16, 0.21, 0.28]);
      this.cursorY -= lh;
    });
    this.cursorY -= 2;
  }

  public addKeyValueRow(label: string, value: string, size = 9.0): void {
    const full = `${label}: ${value}`;
    const lines = wrapText(full, size, CONTENT_W - 6);
    const lh = size * 1.38;
    lines.forEach((line, idx) => {
      this.ensureSpace(lh + 2);
      this.drawTextLine(line, MARGIN_L + (idx === 0 ? 0 : 10), this.cursorY, size, idx === 0 ? 'F1' : 'F1', [0.16, 0.21, 0.28]);
      this.cursorY -= lh;
    });
  }

  public renderBuffer(): Buffer {
    const totalPages = this.pages.length;

    // Add running header & footer on all non-cover pages
    for (let i = 1; i < totalPages; i++) {
      const pStream = this.pages[i];
      pStream.push(
        `BT /F2 8.0 Tf 0.043 0.165 0.357 rg 1 0 0 1 ${MARGIN_L.toFixed(2)} ${(PAGE_H - 34).toFixed(2)} Tm (${pdfEscape('BIO-INEXA | India Biotechnology Industry & Employment Research Master Directory')}) Tj ET`,
      );
      pStream.push(
        `q 0.850 0.880 0.920 RG 0.5 w ${MARGIN_L.toFixed(2)} ${(PAGE_H - 40).toFixed(2)} m ${(PAGE_W - MARGIN_R).toFixed(2)} ${(PAGE_H - 40).toFixed(2)} l S Q`,
      );
      pStream.push(
        `q 0.850 0.880 0.920 RG 0.5 w ${MARGIN_L.toFixed(2)} 38.00 m ${(PAGE_W - MARGIN_R).toFixed(2)} 38.00 l S Q`,
      );
      pStream.push(
        `BT /F1 8.0 Tf 0.38 0.44 0.52 rg 1 0 0 1 ${MARGIN_L.toFixed(2)} 24.00 Tm (${pdfEscape('Evergreen Industry Reference - Not an Active Hiring List - Salaries Indicative Only')}) Tj ET`,
      );
      const pageLabel = `Page ${i + 1} of ${totalPages}`;
      pStream.push(
        `BT /F2 8.0 Tf 0.043 0.165 0.357 rg 1 0 0 1 ${(PAGE_W - MARGIN_R - 58).toFixed(2)} 24.00 Tm (${pdfEscape(pageLabel)}) Tj ET`,
      );
    }

    // Build PDF objects:
    // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, 5: F3 Helvetica-Oblique
    // For each page i: (6 + 2*i) = Page object, (7 + 2*i) = Content stream
    const objects: string[] = [];
    const addObj = (body: string): number => {
      objects.push(body);
      return objects.length;
    };

    addObj('<< /Type /Catalog /Pages 2 0 R >>');
    const pageObjIds: number[] = [];
    for (let i = 0; i < totalPages; i++) {
      pageObjIds.push(6 + i * 2);
    }
    addObj(`<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${totalPages} >>`);
    addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>');

    for (let i = 0; i < totalPages; i++) {
      const contentStr = this.pages[i].join('\n');
      const contentBytes = Buffer.byteLength(contentStr, 'utf8');
      const contentObjId = 7 + i * 2;
      addObj(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentObjId} 0 R >>`,
      );
      addObj(`<< /Length ${contentBytes} >>\nstream\n${contentStr}\nendstream`);
    }

    let pdf = '%PDF-1.4\n';
    const offsets: number[] = [0];
    for (let idx = 0; idx < objects.length; idx++) {
      offsets.push(Buffer.byteLength(pdf, 'utf8'));
      pdf += `${idx + 1} 0 obj\n${objects[idx]}\nendobj\n`;
    }

    const xrefOffset = Buffer.byteLength(pdf, 'utf8');
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let idx = 1; idx < offsets.length; idx++) {
      pdf += `${String(offsets[idx]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    return Buffer.from(pdf, 'utf8');
  }
}

export function generateMasterResearchPdf(outputFile: string, data: MasterPdfPayload): { bytes: number; pages: number } {
  const doc = new SimplePdfDoc();

  // === COVER PAGE ===
  doc.drawRect(0, PAGE_H - 270, PAGE_W, 270, 0.043, 0.165, 0.357); // Deep Navy Banner
  doc.drawRect(0, PAGE_H - 278, PAGE_W, 8, 0.078, 0.639, 0.627); // Teal Accent Stripe

  doc.drawTextLine('BIO-INEXA RESEARCH & CAREER DIRECTORY', MARGIN_L, PAGE_H - 78, 11, 'F2', [0.55, 0.92, 0.90]);
  doc.drawTextLine('India Biotechnology Industry &', MARGIN_L, PAGE_H - 122, 26, 'F2', [1, 1, 1]);
  doc.drawTextLine('Employment Research Master Directory', MARGIN_L, PAGE_H - 154, 26, 'F2', [1, 1, 1]);
  doc.drawTextLine(
    'Verified Sectors, Employers, Public Research Institutions, Career Roles, Hubs & Indicative Compensation',
    MARGIN_L,
    PAGE_H - 190,
    10.5,
    'F1',
    [0.86, 0.92, 0.98],
  );
  doc.drawTextLine(`Edition Date: ${data.dataDate}  |  Geography: India`, MARGIN_L, PAGE_H - 236, 10, 'F2', [0.95, 0.98, 1]);

  // Cover Metrics Box
  const statesCount = new Set(data.locations.map((l) => l.state)).size;
  doc.drawRect(MARGIN_L, PAGE_H - 435, CONTENT_W, 115, 0.957, 0.973, 0.984);
  doc.drawTextLine('VERIFIED DATASET SNAPSHOT (HONEST ACTUAL COUNTS)', MARGIN_L + 16, PAGE_H - 344, 10, 'F2', [0.043, 0.165, 0.357]);
  doc.drawTextLine(
    `Sectors Covered: ${data.sectors.length}   |   Verified Employers & Institutions: ${data.employers.length}   |   Distinct Career Roles: ${data.roles.length}`,
    MARGIN_L + 16,
    PAGE_H - 370,
    10.5,
    'F2',
    [0.078, 0.435, 0.698],
  );
  doc.drawTextLine(
    `India Locations & Hubs: ${data.locations.length} across ${statesCount} States/UTs   |   Sourced Statistics: ${data.statistics.length}`,
    MARGIN_L + 16,
    PAGE_H - 392,
    10,
    'F1',
    [0.16, 0.21, 0.28],
  );
  doc.drawTextLine(
    `Qualifications: ${data.qualifications.length}   |   Core Skills: ${data.skills.length}   |   Indicative Salary Bands: ${data.salaryRanges.length}   |   Sources: ${data.sources.length}`,
    MARGIN_L + 16,
    PAGE_H - 414,
    10,
    'F1',
    [0.16, 0.21, 0.28],
  );

  // Scope & Integrity Notice on Cover
  doc.drawTextLine('EDITORIAL INTEGRITY & SCOPE NOTICE', MARGIN_L, PAGE_H - 472, 10.5, 'F2', [0.043, 0.165, 0.357]);
  let ny = PAGE_H - 492;
  for (const note of data.limitations) {
    const wrapped = wrapText(`- ${note}`, 9.2, CONTENT_W);
    for (const line of wrapped) {
      doc.drawTextLine(line, MARGIN_L, ny, 9.2, 'F1', [0.22, 0.27, 0.34]);
      ny -= 13;
    }
    ny -= 4;
  }

  // === SECTION 1: TABLE OF CONTENTS & EXECUTIVE OVERVIEW ===
  doc.startNewPage(false);
  doc.addSectionHeader('01.', 'Executive Overview & Contents');
  doc.addParagraph(
    'This Master Directory is a structured, evergreen career and industry reference built for biotechnology and life-sciences students, graduates, researchers, and career counselors in India. It separates core biotechnology (biologics, vaccines, genomics, bioinformatics, industrial enzymes, agri-biotech, public R&D) from adjacent pharmaceutical manufacturing and clinical operations while documenting real India-operating employers, functional career paths, regional clusters, qualifications, skills, and indicative compensation bands.',
  );
  doc.addSubHeader('Document Contents');
  doc.addBullet('01. Executive Overview, Methodology & Research Limitations');
  doc.addBullet(`02. India Biotechnology & Adjacent Life-Sciences Statistics (${data.statistics.length} Sourced Metrics)`);
  doc.addBullet(`03. Industry Sector Briefs (${data.sectors.length} Core, Adjacent & Public Ecosystem Sectors)`);
  doc.addBullet(`04. India Employers & Public Research Institutions Directory (${data.employers.length} Real Organizations)`);
  doc.addBullet(`05. Biotechnology Career Role Library (${data.roles.length} Distinct Roles Across 8 Job Families)`);
  doc.addBullet(`06. India Biotech Hubs, Parks & Verified Locations (${data.locations.length} Records Across ${statesCount} States/UTs)`);
  doc.addBullet(`07. Qualifications Roadmap (${data.qualifications.length}), Core Skills (${data.skills.length}) & Indicative Salary Guide (${data.salaryRanges.length} Bands)`);
  doc.addBullet(`08. Authoritative Source Ledger (${data.sources.length} Primary & Reputable Secondary Sources)`);

  doc.addSubHeader('Methodology & Data Separation Standards');
  for (const lim of data.limitations) {
    doc.addBullet(lim);
  }

  // === SECTION 2: SOURCED STATISTICS ===
  doc.startNewPage(false);
  doc.addSectionHeader('02.', 'India Biotechnology & Life-Sciences Statistics');
  doc.addParagraph(
    'Core Biotechnology / BioEconomy metrics (DBT, BIRAC, ABLE) are strictly distinguished from adjacent overall Pharmaceutical industry metrics (Dept. of Pharmaceuticals, Pharmexcil, IBEF).',
    9.2,
    'F3',
  );
  for (const st of data.statistics) {
    doc.ensureSpace(46);
    doc.addParagraph(`${st.name}: ${st.value} (${st.unit})  |  Period: ${st.reportingPeriod}  |  Scope: ${st.scopeClassification}`, 9.3, 'F2', [0.043, 0.165, 0.357]);
    doc.addParagraph(`Definition: ${st.definition} Source: ${st.sourceOrganization} (${st.publicationDate}). Note: ${st.limitations}`, 8.6, 'F1', [0.22, 0.27, 0.34], 8);
  }

  // === SECTION 3: 16 SECTOR BRIEFS ===
  doc.startNewPage(false);
  doc.addSectionHeader('03.', `Industry Sector Briefs (${data.sectors.length} Sectors)`);
  for (const sec of data.sectors) {
    doc.ensureSpace(95);
    doc.addSubHeader(`${sec.name}  [${sec.ecosystemScope}]`);
    doc.addParagraph(sec.overview, 9.2);
    doc.addKeyValueRow('What It Does', sec.whatItDoes, 8.8);
    doc.addKeyValueRow('Products & Services', sec.productsAndServices.join('; '), 8.8);
    doc.addKeyValueRow('Supported Hubs', sec.supportedLocations.join(', '), 8.8);
    doc.addKeyValueRow('Indicative Salary Context', sec.indicativeSalarySummary, 8.8);
    doc.addSpacer(4);
  }

  // === SECTION 4: EMPLOYERS & PUBLIC INSTITUTIONS DIRECTORY ===
  doc.startNewPage(false);
  doc.addSectionHeader('04.', `Verified India Employers & Institutions Directory (${data.employers.length} Entries)`);
  doc.addParagraph(
    'IMPORTANT NOTICE: Inclusion of any company, laboratory, hospital network, incubator, or public institute below represents industry presence in India and does NOT imply active hiring. Verify live openings on official career pages or BIO-INEXA’s separate Jobs module.',
    9.0,
    'F2',
    [0.55, 0.15, 0.15],
  );
  doc.addSpacer(4);

  const employersBySector = new Map<string, EmployerRecord[]>();
  for (const e of data.employers) {
    const arr = employersBySector.get(e.sectorName) || [];
    arr.push(e);
    employersBySector.set(e.sectorName, arr);
  }

  for (const [sectorName, list] of employersBySector.entries()) {
    doc.addSubHeader(`${sectorName} (${list.length} Organizations)`);
    for (const emp of list) {
      doc.ensureSpace(34);
      const otherCities = emp.verifiedLocations
        .filter((l) => l.presenceType !== 'Headquarters')
        .map((l) => `${l.city} (${l.presenceType})`)
        .join(', ');
      const locLine = otherCities ? `HQ: ${emp.headquarters}, ${emp.headquartersState} | Other Sites: ${otherCities}` : `HQ: ${emp.headquarters}, ${emp.headquartersState}`;
      doc.addParagraph(`${emp.id}  ${emp.name}  [${emp.category} | ${emp.verificationStatus}]`, 9.1, 'F2', [0.043, 0.165, 0.357]);
      doc.addParagraph(`${locLine} | Web: ${emp.officialWebsite}`, 8.3, 'F1', [0.08, 0.42, 0.42], 6);
      doc.addParagraph(emp.description, 8.5, 'F1', [0.2, 0.25, 0.32], 6);
    }
  }

  // === SECTION 5: CAREER ROLE LIBRARY ===
  doc.startNewPage(false);
  doc.addSectionHeader('05.', `Biotechnology Career Role Library (${data.roles.length} Distinct Roles)`);
  const rolesByFamily = new Map<string, RoleRecord[]>();
  for (const r of data.roles) {
    const arr = rolesByFamily.get(r.jobFamily) || [];
    arr.push(r);
    rolesByFamily.set(r.jobFamily, arr);
  }
  for (const [family, list] of rolesByFamily.entries()) {
    doc.addSubHeader(`${family} (${list.length} Roles)`);
    for (const role of list) {
      doc.ensureSpace(32);
      doc.addParagraph(`${role.id}  ${role.title}  |  ${role.workType}  |  ${role.typicalExperienceLevel}`, 9.0, 'F2', [0.043, 0.165, 0.357]);
      doc.addParagraph(`${role.workDescription} Common Qualifications: ${role.commonQualifications.slice(0, 4).join(', ')}. Skills: ${role.technicalSkills.slice(0, 4).join(', ')}.`, 8.4, 'F1', [0.2, 0.25, 0.32], 6);
    }
  }

  // === SECTION 6: INDIA LOCATIONS & CLUSTERS ===
  doc.startNewPage(false);
  doc.addSectionHeader('06.', `India Biotech Clusters & Locations (${data.locations.length} Records)`);
  doc.addParagraph(
    'Locations strictly distinguish Industry Clusters, Headquarters, Manufacturing Facilities, Research Centres, Laboratories, and Corporate Offices.',
    9.0,
    'F3',
  );
  const clustersOnly = data.locations.filter((l) => l.locationType === 'Industry Cluster');
  doc.addSubHeader(`Named Biotechnology Parks, Clusters & Industrial Estates (${clustersOnly.length})`);
  for (const loc of clustersOnly) {
    doc.ensureSpace(32);
    doc.addParagraph(`${loc.name} (${loc.city}, ${loc.state}) — ${loc.tierLabel}`, 9.0, 'F2', [0.043, 0.165, 0.357]);
    doc.addParagraph(`${loc.supportedActivity} Associated Directory Orgs: ${loc.associatedEmployerNames.slice(0, 5).join(', ') || 'Regional ecosystem'}.`, 8.4, 'F1', [0.2, 0.25, 0.32], 6);
  }

  const byStateCounts = new Map<string, number>();
  for (const l of data.locations) {
    byStateCounts.set(l.state, (byStateCounts.get(l.state) || 0) + 1);
  }
  doc.addSubHeader('State & Union Territory Coverage Summary');
  const stateSummary = Array.from(byStateCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([st, cnt]) => `${st} (${cnt})`)
    .join('  |  ');
  doc.addParagraph(stateSummary, 8.8);

  // === SECTION 7: QUALIFICATIONS, SKILLS & INDICATIVE SALARY GUIDE ===
  doc.startNewPage(false);
  doc.addSectionHeader('07.', 'Qualifications, Core Skills & Indicative Salary Guide');
  doc.addSubHeader(`Academic Qualifications Roadmap (${data.qualifications.length} Pathways)`);
  for (const q of data.qualifications) {
    doc.ensureSpace(34);
    doc.addParagraph(`${q.name} (${q.level}, ${q.typicalDuration})`, 9.2, 'F2', [0.043, 0.165, 0.357]);
    doc.addParagraph(`Common Entry Roles: ${q.commonEntryRoles.join(', ')}. Exams/Higher Study: ${q.higherStudyAndExams.join(', ')}. Note: ${q.eligibilityNote}`, 8.4, 'F1', [0.2, 0.25, 0.32], 6);
  }

  doc.addSubHeader(`Indicative Salary Ranges in India (${data.salaryRanges.length} Bands)`);
  doc.addParagraph(
    'DISCLAIMER: All salary bands below are indicative annual CTC ranges in INR (Lakhs Per Annum) compiled from public market surveys and statutory fellowship norms. Indicative salary range - not a guaranteed offer. In-hand monthly salary differs from CTC after PF, taxes, insurance, and variable bonus.',
    8.9,
    'F2',
    [0.55, 0.15, 0.15],
  );
  for (const sal of data.salaryRanges) {
    doc.ensureSpace(26);
    doc.addParagraph(`${sal.jobFamily} — ${sal.roleBandTitle} (${sal.experienceTier}): ${sal.indicativeAnnualCtcInrLpa}`, 8.9, 'F2', [0.043, 0.165, 0.357]);
    doc.addParagraph(`Typical Employers: ${sal.typicalEmployerTypes}. ${sal.disclaimer}`, 8.2, 'F1', [0.24, 0.28, 0.35], 6);
  }

  // === SECTION 8: SOURCE LEDGER ===
  doc.startNewPage(false);
  doc.addSectionHeader('08.', `Authoritative Source Ledger (${data.sources.length} Sources)`);
  for (const src of data.sources) {
    doc.ensureSpace(30);
    doc.addParagraph(`${src.id}  ${src.publisher} — ${src.title} [${src.sourceTier}]`, 8.9, 'F2', [0.043, 0.165, 0.357]);
    doc.addParagraph(`URL: ${src.url} | Published: ${src.publicationDate} | Checked: ${src.accessDate} | Scope: ${src.supportedInformation}`, 8.2, 'F1', [0.2, 0.25, 0.32], 6);
  }

  const buffer = doc.renderBuffer();
  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  fs.writeFileSync(outputFile, buffer);

  // Count pages from /Count token
  const match = buffer.toString('latin1').match(/\/Count\s+(\d+)/);
  const pages = match ? Number(match[1]) : 1;
  return { bytes: buffer.length, pages };
}
