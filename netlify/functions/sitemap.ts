import { NetlifyEvent, NetlifyResponse } from './_shared/http';
import { SERVERLESS_JOBS } from './_shared/serverlessCatalog';
import { getSupabaseRepository } from './_shared/supabaseDb';
import { buildSitemapXml, isJobEligibleForStructuredData } from '../../src/services/seo/seoManager';

/**
 * Dynamic XML Sitemap Netlify Function (/sitemap.xml)
 * Combines all canonical public BIO-INEXA routes with active, verified, non-expired jobs.
 * Safely falls back to verified serverless catalog entries or static canonical routes if Supabase is not configured.
 */
export const handler = async (_event: NetlifyEvent): Promise<NetlifyResponse> => {
  const dynamicJobs: Array<{ id: string; updatedAt?: string; publicationDate?: string }> = [];

  try {
    const repo = getSupabaseRepository();
    const jobs = repo
      ? await repo.getJobs({
          verificationStatus: 'Verified',
          onlyApproved: true,
          onlyActive: true,
        })
      : SERVERLESS_JOBS.filter((j) => j.isActive && j.isApproved && j.verificationStatus === 'Verified');

    for (const job of jobs) {
      if (
        isJobEligibleForStructuredData({
          id: job.id,
          title: job.title,
          employer: job.employer,
          location: job.location,
          description: job.description,
          verificationStatus: job.verificationStatus,
          expiryDate: job.expiryDate,
          applicationUrl: job.applicationUrl,
          originalJobUrl: job.originalJobUrl,
          source: { name: job.source },
        })
      ) {
        dynamicJobs.push({
          id: job.id,
          updatedAt: job.updatedAt,
          publicationDate: job.publicationDate,
        });
      }
    }
  } catch (err) {
    console.warn('[sitemap] Falling back to static canonical routes:', err);
  }

  const xml = buildSitemapXml(dynamicJobs);
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=900, stale-while-revalidate=3600',
    },
    body: xml,
  };
};
