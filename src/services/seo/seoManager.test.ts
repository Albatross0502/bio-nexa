import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BRAND_NAME,
  CANONICAL_SITE_URL,
  PUBLIC_SITEMAP_ROUTES,
  buildCareerDirectoryDetailSeoMetadata,
  buildJobDetailSeoMetadata,
  buildJobPostingJsonLd,
  buildOrganizationAndWebsiteJsonLd,
  buildScholarshipDetailSeoMetadata,
  buildSitemapXml,
  getRouteSeoMetadata,
  isJobEligibleForStructuredData,
  optimizeRemoteImageUrl,
  resolveCanonicalUrl
} from './seoManager';
import { parseRoute } from '../../utils/routeMatcher';
import { SCHOLARSHIP_DIRECTORY_ITEMS } from '../../data/scholarshipDirectoryData';

test('All public sitemap routes resolve cleanly, carry branded BIO-INEXA titles/descriptions, and normalize aliases to canonical URLs', () => {
  assert.ok(PUBLIC_SITEMAP_ROUTES.length >= 20);

  for (const entry of PUBLIC_SITEMAP_ROUTES) {
    const parsed = parseRoute(entry.path);
    assert.notEqual(parsed.route, 'not-found', `Sitemap path ${entry.path} must resolve`);

    const meta = getRouteSeoMetadata(entry.path);
    assert.equal(meta.robots, 'index, follow');
    assert.ok(meta.title.includes(BRAND_NAME), `Title for ${entry.path} should include ${BRAND_NAME}`);
    assert.ok(meta.title.length >= 25 && meta.title.length <= 72, `Title length check failed for ${entry.path}: ${meta.title}`);
    assert.ok(
      meta.description.length >= 90 && meta.description.length <= 170,
      `Description length check failed for ${entry.path}: ${meta.description.length}`
    );
    assert.equal(meta.canonicalUrl, resolveCanonicalUrl(entry.path));
    assert.ok(meta.ogImage.startsWith('https://'), 'og:image must be an absolute HTTPS URL');
  }

  // Route aliases must resolve to a single canonical URL
  assert.equal(getRouteSeoMetadata('/job').canonicalUrl, `${CANONICAL_SITE_URL}/jobs`);
  assert.equal(getRouteSeoMetadata('/privacy-policy').canonicalUrl, `${CANONICAL_SITE_URL}/privacy`);
  assert.equal(getRouteSeoMetadata('/cookie-policy').canonicalUrl, `${CANONICAL_SITE_URL}/cookies`);
  assert.equal(getRouteSeoMetadata('/terms-of-service').canonicalUrl, `${CANONICAL_SITE_URL}/terms`);
  assert.equal(getRouteSeoMetadata('/guidance').canonicalUrl, `${CANONICAL_SITE_URL}/career-guidance`);
  assert.equal(getRouteSeoMetadata('/career-guide').canonicalUrl, `${CANONICAL_SITE_URL}/career-guidance`);
  assert.equal(getRouteSeoMetadata('/companies').canonicalUrl, `${CANONICAL_SITE_URL}/career-directory/employers`);
  assert.equal(getRouteSeoMetadata('/salary-guide').canonicalUrl, `${CANONICAL_SITE_URL}/career-directory/salary-guide`);
  assert.equal(getRouteSeoMetadata('/skills-preparation').canonicalUrl, `${CANONICAL_SITE_URL}/career-directory/skills`);
  assert.equal(getRouteSeoMetadata('/events').canonicalUrl, `${CANONICAL_SITE_URL}/workshops`);
  assert.equal(getRouteSeoMetadata('/resources').canonicalUrl, `${CANONICAL_SITE_URL}/resources`);
  assert.equal(getRouteSeoMetadata('/jobs?utm_source=test').canonicalUrl, `${CANONICAL_SITE_URL}/jobs`);
});

test('Private portals, auth flows, admin console, and 404 routes are marked noindex, nofollow', () => {
  const privatePaths = [
    '/admin',
    '/dashboard-student',
    '/dashboard-company',
    '/student/login',
    '/student/register',
    '/company/login',
    '/company/register',
    '/unsubscribe',
    '/email-preferences',
    '/non-existent-route-xyz'
  ];

  for (const p of privatePaths) {
    const meta = getRouteSeoMetadata(p);
    assert.equal(meta.robots, 'noindex, nofollow', `${p} must be noindex, nofollow`);
  }

  const unsubMeta = getRouteSeoMetadata('/unsubscribe');
  assert.equal(unsubMeta.routeKey, 'unsubscribe');
  assert.equal(unsubMeta.canonicalUrl, `${CANONICAL_SITE_URL}/unsubscribe`);
  assert.ok(unsubMeta.title.includes('Unsubscribe'));

  const prefsAliasMeta = getRouteSeoMetadata('/email-preferences?token=abc');
  assert.equal(prefsAliasMeta.routeKey, 'unsubscribe');
  assert.equal(prefsAliasMeta.canonicalUrl, `${CANONICAL_SITE_URL}/unsubscribe`);
});

test('index.html contains standardized BIO-INEXA metadata, absolute OG image, and valid Organization + WebSite JSON-LD', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.equal(html.includes('BIO-NEXA'), false, 'index.html should use standardized BIO-INEXA branding');
  assert.ok(html.includes('rel="canonical" href="https://bio-inexa-0.netlify.app/"'));
  assert.ok(html.includes('property="og:image" content="https://bio-inexa-0.netlify.app/'));
  assert.ok(html.includes('property="og:image:alt"'));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));

  const ldMatch = html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'index.html must include JSON-LD script');
  const parsed = JSON.parse(ldMatch[1]);
  assert.ok(Array.isArray(parsed['@graph']));
  assert.ok(parsed['@graph'].some((node: any) => node['@type'] === 'Organization' && node.name === 'BIO-INEXA'));
  assert.ok(parsed['@graph'].some((node: any) => node['@type'] === 'WebSite' && node.name === 'BIO-INEXA'));

  // Helper output matches valid graph structure without fabricated street address
  const helperGraph = buildOrganizationAndWebsiteJsonLd();
  assert.equal(JSON.stringify(helperGraph).includes('streetAddress'), false);
});

test('JobPosting structured data emits ONLY for verified, active, non-expired, genuine vacancies', () => {
  const fixedNow = new Date('2026-11-19T10:00:00Z');

  const validVerifiedJob = {
    id: 'job-csir-igib-2026',
    title: 'Project Associate-I (Molecular Biology)',
    employer: 'CSIR-IGIB',
    location: 'New Delhi, India',
    type: 'Contract',
    description:
      'Execute CRISPR screening, RT-qPCR validation, and mammalian cell culture protocols in the functional genomics laboratory.',
    qualification: 'M.Sc Biotechnology',
    publicationDate: '2026-11-01',
    expiryDate: '2026-12-30',
    verificationStatus: 'Verified',
    applicationUrl: 'https://www.igib.res.in/careers/pa-1-2026',
    originalJobUrl: 'https://www.igib.res.in/careers/pa-1-2026'
  };

  assert.equal(isJobEligibleForStructuredData(validVerifiedJob, fixedNow), true);
  const ld = buildJobPostingJsonLd(validVerifiedJob, undefined, fixedNow);
  assert.ok(ld);
  assert.equal(ld['@type'], 'JobPosting');
  assert.equal(ld.title, validVerifiedJob.title);
  assert.equal(ld.employmentType, 'CONTRACTOR');
  assert.equal(ld.directApply, false);
  assert.equal((ld.hiringOrganization as any).name, 'CSIR-IGIB');
  assert.equal((ld.jobLocation as any).address.addressCountry, 'IN');
  assert.ok(String(ld.validThrough).startsWith('2026-12-30'));

  // Remote vacancy emits TELECOMMUTE
  const remoteJob = { ...validVerifiedJob, id: 'job-remote-bioinfo', location: 'Remote, India' };
  const remoteLd = buildJobPostingJsonLd(remoteJob, undefined, fixedNow);
  assert.ok(remoteLd);
  assert.equal(remoteLd.jobLocationType, 'TELECOMMUTE');

  // Unverified, Pending, Rejected, Expired, Search Fallback, or Placeholder URLs MUST be rejected
  assert.equal(
    buildJobPostingJsonLd({ ...validVerifiedJob, verificationStatus: 'Pending Verification' }, undefined, fixedNow),
    null
  );
  assert.equal(
    buildJobPostingJsonLd({ ...validVerifiedJob, verificationStatus: 'Unverified' }, undefined, fixedNow),
    null
  );
  assert.equal(
    buildJobPostingJsonLd({ ...validVerifiedJob, verificationStatus: 'Rejected' }, undefined, fixedNow),
    null
  );
  assert.equal(
    buildJobPostingJsonLd({ ...validVerifiedJob, expiryDate: '2026-11-01' }, undefined, fixedNow),
    null
  );
  assert.equal(
    buildJobPostingJsonLd({ ...validVerifiedJob, isExpired: true }, undefined, fixedNow),
    null
  );
  assert.equal(
    buildJobPostingJsonLd({ ...validVerifiedJob, isSearchFallback: true }, undefined, fixedNow),
    null
  );
  assert.equal(
    buildJobPostingJsonLd(
      { ...validVerifiedJob, applicationUrl: 'https://bit.ly/fake', originalJobUrl: '' },
      undefined,
      fixedNow
    ),
    null
  );
  assert.equal(
    buildJobPostingJsonLd(
      { ...validVerifiedJob, applicationUrl: 'https://example.com/job', originalJobUrl: '' },
      undefined,
      fixedNow
    ),
    null
  );

  // Job detail SEO metadata marks Rejected/Flagged listings noindex
  const rejectedMeta = buildJobDetailSeoMetadata({ ...validVerifiedJob, verificationStatus: 'Rejected' });
  assert.equal(rejectedMeta.robots, 'noindex, nofollow');
});

test('robots.txt and sitemap.xml are properly configured and dynamic sitemap escapes and deduplicates URLs', () => {
  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public', 'robots.txt'), 'utf8');
  assert.ok(robotsTxt.includes('User-agent: *'));
  assert.ok(robotsTxt.includes('Disallow: /admin'));
  assert.ok(robotsTxt.includes('Disallow: /api/'));
  assert.ok(robotsTxt.includes('Disallow: /dashboard-student'));
  assert.ok(robotsTxt.includes('Disallow: /dashboard-company'));
  assert.ok(robotsTxt.includes(`Sitemap: ${CANONICAL_SITE_URL}/sitemap.xml`));

  const staticSitemap = fs.readFileSync(path.resolve(process.cwd(), 'public', 'sitemap.xml'), 'utf8');
  assert.ok(staticSitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(staticSitemap.includes('<loc>https://bio-inexa-0.netlify.app/</loc>'));
  assert.ok(staticSitemap.includes('<loc>https://bio-inexa-0.netlify.app/jobs</loc>'));
  assert.ok(staticSitemap.includes('<loc>https://bio-inexa-0.netlify.app/privacy</loc>'));
  assert.equal(staticSitemap.includes('/admin'), false);
  assert.equal(staticSitemap.includes('/dashboard-student'), false);

  const dynamicXml = buildSitemapXml(
    [
      { id: 'job-1', updatedAt: '2026-11-18T12:00:00Z' },
      { id: 'job-1', updatedAt: '2026-11-18T12:00:00Z' },
      { id: 'job-2', publicationDate: '2026-11-15' }
    ],
    '2026-11-19'
  );
  const job1Matches = dynamicXml.match(/\/jobs\/job-1<\/loc>/g) || [];
  assert.equal(job1Matches.length, 1, 'Duplicate job IDs must be deduplicated in sitemap XML');
  assert.ok(dynamicXml.includes('<loc>https://bio-inexa-0.netlify.app/jobs/job-2</loc>'));
});

test('Image optimization helper and local WebP assets reduce transfer sizes while preserving originals', () => {
  assert.equal(
    optimizeRemoteImageUrl('https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&q=80', 640),
    'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=640&q=75'
  );
  // Does not upscale already small thumbnails
  assert.equal(
    optimizeRemoteImageUrl('https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=120&h=120&q=80', 640),
    'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=120&h=120&q=75'
  );
  assert.equal(optimizeRemoteImageUrl('/assets/img/logo-brand.webp', 640), '/assets/img/logo-brand.webp');

  const pngSize = fs.statSync(path.resolve(process.cwd(), 'public/assets/img/bionexa-robot-bust.png')).size;
  const webpSize = fs.statSync(path.resolve(process.cwd(), 'public/assets/img/bionexa-robot-bust.webp')).size;
  assert.ok(webpSize < pngSize * 0.25, `Expected WebP robot (${webpSize}B) to be <25% of PNG (${pngSize}B)`);

  const logoJpegSize = fs.statSync(path.resolve(process.cwd(), 'public/assets/aistudio/LOGO_2306a641.jpeg')).size;
  const logoWebpSize = fs.statSync(path.resolve(process.cwd(), 'public/assets/img/logo-brand.webp')).size;
  assert.ok(logoWebpSize < logoJpegSize * 0.5, `Expected WebP logo (${logoWebpSize}B) to be <50% of JPEG (${logoJpegSize}B)`);
});

test('All static internal navigation paths across src/components resolve cleanly without broken links', () => {
  const componentsRoot = path.resolve(process.cwd(), 'src', 'components');
  const tsxFiles: string[] = [];

  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.tsx')) tsxFiles.push(full);
    }
  }
  walk(componentsRoot);

  const internalRouteRegex = /(?:navigate\(['"]|href=['"])(\/[^'"${}\s]*)/g;
  const brokenLinks: string[] = [];

  for (const file of tsxFiles) {
    const content = fs.readFileSync(file, 'utf8');
    let match: RegExpExecArray | null;
    while ((match = internalRouteRegex.exec(content)) !== null) {
      const target = match[1];
      if (
        target.startsWith('/assets/') ||
        target.startsWith('/api/') ||
        target.startsWith('/uploads/') ||
        target.startsWith('/#')
      ) {
        continue;
      }
      if (target.startsWith('/research/')) {
        const assetPath = path.resolve(process.cwd(), 'public', target.replace(/^\/+/, ''));
        if (!fs.existsSync(assetPath)) {
          brokenLinks.push(`${path.relative(process.cwd(), file)} -> ${target} (missing static file)`);
        }
        continue;
      }
      const parsed = parseRoute(target);
      if (parsed.route === 'not-found') {
        brokenLinks.push(`${path.relative(process.cwd(), file)} -> ${target}`);
      }
    }
  }

  assert.deepEqual(brokenLinks, [], `Found broken internal routes: ${brokenLinks.join(', ')}`);
});

test('Phase 5 SEO: Every scholarship detail page and Career Directory detail view gets unique, length-safe metadata', () => {
  const seenTitles = new Set<string>();
  const seenCanonicals = new Set<string>();

  for (const s of SCHOLARSHIP_DIRECTORY_ITEMS) {
    const meta = buildScholarshipDetailSeoMetadata({
      slug: s.slug,
      name: s.name,
      country: s.country,
      fundingAmount: s.fundingAmount,
      overview: s.overview,
      applicationPeriod: s.applicationPeriod,
    });

    assert.equal(meta.robots, 'index, follow');
    assert.ok(meta.title.includes(BRAND_NAME), `Missing brand in title for ${s.slug}`);
    assert.ok(meta.title.length >= 20 && meta.title.length <= 72, `Title length out of bounds: ${meta.title}`);
    assert.ok(
      meta.description.length >= 85 && meta.description.length <= 165,
      `Description length out of bounds (${meta.description.length}) for ${s.slug}`
    );
    assert.equal(meta.canonicalUrl, `${CANONICAL_SITE_URL}/scholarships/${encodeURIComponent(s.slug)}`);
    assert.equal(seenTitles.has(meta.title), false, `Duplicate scholarship title: ${meta.title}`);
    assert.equal(seenCanonicals.has(meta.canonicalUrl), false, `Duplicate canonical URL: ${meta.canonicalUrl}`);
    seenTitles.add(meta.title);
    seenCanonicals.add(meta.canonicalUrl);
  }

  const empMeta = buildCareerDirectoryDetailSeoMetadata('employer', {
    slug: 'biocon-limited',
    name: 'Biocon Limited',
    subtitle: 'Bengaluru, Karnataka',
    summary: 'Integrated Indian biopharmaceutical company operating across generics, peptides, and biologics.',
  });
  assert.ok(empMeta.title.includes('Biocon Limited'));
  assert.equal(empMeta.canonicalUrl, `${CANONICAL_SITE_URL}/career-directory/employers/biocon-limited`);

  const sectorMeta = buildCareerDirectoryDetailSeoMetadata('sector', {
    slug: 'biopharmaceuticals-and-biologics',
    name: 'Biopharmaceuticals & Biologics',
    subtitle: 'Core Biotechnology',
    summary: 'Monoclonal antibodies, biosimilars, recombinant proteins, and therapeutic biologics.',
  });
  assert.ok(sectorMeta.title.includes('Biopharmaceuticals'));
  assert.equal(sectorMeta.canonicalUrl, `${CANONICAL_SITE_URL}/career-directory/sectors/biopharmaceuticals-and-biologics`);

  const roleMeta = buildCareerDirectoryDetailSeoMetadata('role', {
    slug: 'bioprocess-engineer',
    name: 'Bioprocess Engineer',
    subtitle: 'Bioprocess & Manufacturing · Wet Lab',
    summary: 'Designs and scales upstream bioreactor fermentation and downstream purification processes.',
  });
  assert.ok(roleMeta.title.includes('Bioprocess Engineer'));
  assert.equal(roleMeta.canonicalUrl, `${CANONICAL_SITE_URL}/career-directory/roles/bioprocess-engineer`);
});

test('Phase 5 Sitemap & Performance: static public/sitemap.xml covers all PUBLIC_SITEMAP_ROUTES and hero WebP asset is >80% smaller', () => {
  const staticSitemap = fs.readFileSync(path.resolve(process.cwd(), 'public', 'sitemap.xml'), 'utf8');
  for (const entry of PUBLIC_SITEMAP_ROUTES) {
    const expectedLoc = `<loc>${resolveCanonicalUrl(entry.path)}</loc>`;
    assert.ok(staticSitemap.includes(expectedLoc), `public/sitemap.xml is missing route: ${entry.path}`);
  }

  const origHeroSize = fs.statSync(
    path.resolve(process.cwd(), 'src/assets/images/biotech_hero_dna_1797222432022.jpg')
  ).size;
  const webpHeroSize = fs.statSync(
    path.resolve(process.cwd(), 'public/assets/img/biotech-hero-dna.webp')
  ).size;
  assert.ok(
    webpHeroSize < origHeroSize * 0.2,
    `Expected WebP hero (${webpHeroSize}B) to be <20% of original JPEG (${origHeroSize}B)`
  );
});

