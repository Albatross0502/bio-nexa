/**
 * Pure filtering, sorting, and truthful status helpers for the unified
 * Opportunities Portal (/opportunities).
 */

import type { Opportunity } from '../../types/opportunity';
import { getDaysUntilDeadline, isOpportunityExpired } from './expiryManager';
import { validateApplicationUrl } from '../jobs/jobVerification';

export type PortalStatusFilter = 'all' | 'active' | 'closing_soon' | 'expired';

export interface PortalOpportunityFilterCriteria {
  selectedTab: string;
  selectedBranch: string;
  searchQuery: string;
  selectedCity: string;
  workMode: string;
  experience: string;
  salaryTier?: string;
  statusFilter?: PortalStatusFilter;
  showOnlyVerified?: boolean;
  showBookmarksOnly?: boolean;
  bookmarks?: string[];
  sortBy: 'newest' | 'closing_soon' | 'salary_high' | 'recent' | 'deadline' | 'title';
  includeExpired?: boolean;
}

export function isOpportunityTruthfullyActionable(opp: Opportunity): {
  actionable: boolean;
  statusLabel: string;
  tone: 'emerald' | 'amber' | 'rose' | 'slate';
} {
  const verStatus = (opp.verificationStatus || '').trim();
  const expired =
    opp.status === 'expired' ||
    opp.status === 'Expired' ||
    verStatus === 'Expired' ||
    isOpportunityExpired(opp.deadline || opp.applicationDeadline);
  if (expired) {
    return { actionable: false, statusLabel: 'Expired', tone: 'rose' };
  }

  const normalizedStatus = String(opp.status || '').toLowerCase();
  if (verStatus === 'Rejected' || normalizedStatus === 'rejected') {
    return { actionable: false, statusLabel: 'Rejected', tone: 'rose' };
  }

  if (
    verStatus === 'Link Unavailable' ||
    opp.status === 'source_unavailable' ||
    opp.status === 'Source Unavailable'
  ) {
    return { actionable: false, statusLabel: 'Link Unavailable', tone: 'rose' };
  }

  const wsAvail = String((opp.workshopDetails as any)?.availability || '').toLowerCase();
  const closed =
    opp.status === 'closed' ||
    opp.status === 'Closed' ||
    wsAvail === 'closed';
  if (closed) {
    return { actionable: false, statusLabel: 'Closed', tone: 'slate' };
  }

  const actionUrl = (
    opp.applicationUrl ||
    opp.registrationUrl ||
    opp.workshopDetails?.registrationUrl ||
    opp.courseDetails?.enrollmentUrl ||
    opp.sourceUrl ||
    ''
  ).trim();
  if (!actionUrl || actionUrl === '#' || actionUrl.startsWith('javascript:')) {
    return { actionable: false, statusLabel: 'Link Unavailable', tone: 'rose' };
  }
  if (/^https?:\/\//i.test(actionUrl)) {
    const urlCheck = validateApplicationUrl(actionUrl);
    if (!urlCheck.valid) {
      return { actionable: false, statusLabel: 'Link Unavailable', tone: 'rose' };
    }
  }
  try {
    const parsed = new URL(actionUrl);
    const host = parsed.hostname.toLowerCase();
    if (
      (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
      host === 'example.com' ||
      host.endsWith('.example.com') ||
      host === 'example.org' ||
      host.endsWith('.example.org') ||
      host === 'localhost' ||
      host === '127.0.0.1'
    ) {
      return { actionable: false, statusLabel: 'Link Unavailable', tone: 'rose' };
    }
  } catch {
    return { actionable: false, statusLabel: 'Link Unavailable', tone: 'rose' };
  }

  if (verStatus === 'Pending Verification') {
    return { actionable: false, statusLabel: 'Pending Verification', tone: 'amber' };
  }

  return { actionable: true, statusLabel: verStatus === 'Verified' ? 'Verified' : 'Open', tone: 'emerald' };
}

function normalizeWorkModeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z]/g, '');
}

export function filterPortalOpportunities(
  opportunities: Opportunity[],
  criteria: PortalOpportunityFilterCriteria
): Opportunity[] {
  const statusFilter: PortalStatusFilter = criteria.statusFilter || (criteria.includeExpired ? 'all' : 'active');
  const tab = (criteria.selectedTab || 'all').trim().toLowerCase();
  const branch = (criteria.selectedBranch || 'all').trim().toLowerCase();
  const query = (criteria.searchQuery || '').trim().toLowerCase();
  const city = (criteria.selectedCity || '').trim().toLowerCase();
  const workMode = (criteria.workMode || 'all').trim().toLowerCase();
  const experience = (criteria.experience || 'all').trim().toLowerCase();
  const salaryTier = (criteria.salaryTier || 'all').trim().toLowerCase();
  const bookmarks = criteria.bookmarks || [];

  let list = opportunities.filter((opp) => {
    if (!opp.isApproved) return false;
    const verStatus = (opp.verificationStatus || '').trim();
    if (verStatus === 'Rejected' || String(opp.status || '').toLowerCase() === 'rejected') {
      return false;
    }

    if (criteria.showBookmarksOnly && !bookmarks.includes(opp.id)) {
      return false;
    }

    if (criteria.showOnlyVerified) {
      const isVerified = opp.isVerified === true || verStatus === 'Verified';
      if (!isVerified) return false;
    }

    const daysLeft = getDaysUntilDeadline(opp.deadline || opp.applicationDeadline);
    const expired =
      opp.status === 'expired' ||
      opp.status === 'Expired' ||
      verStatus === 'Expired' ||
      isOpportunityExpired(opp.deadline || opp.applicationDeadline);
    const closed =
      opp.status === 'closed' ||
      opp.status === 'Closed' ||
      String((opp.workshopDetails as any)?.availability || '').toLowerCase() === 'closed';
    const closingSoon =
      !expired &&
      !closed &&
      (opp.status === 'closing_soon' ||
        opp.status === 'Closing Soon' ||
        (daysLeft !== null && daysLeft >= 0 && daysLeft <= 7));

    if (statusFilter === 'active') {
      if (expired || closed) return false;
    } else if (statusFilter === 'closing_soon') {
      if (!closingSoon) return false;
    } else if (statusFilter === 'expired') {
      if (!expired && !closed) return false;
    }

    if (tab !== 'all') {
      const oppType = String(opp.type || '').toLowerCase();
      if (tab === 'job') {
        if (oppType !== 'job' && oppType !== 'biotech_job') return false;
      } else if (tab === 'biotech_jobs') {
        const isJob = oppType === 'job' || oppType === 'biotech_job';
        const isBiotech = (opp.branches || []).some((b) => {
          const lb = String(b).toLowerCase();
          return lb === 'biotechnology' || lb === 'biotech';
        });
        if (!isJob || !isBiotech) return false;
      } else if (oppType !== tab) {
        return false;
      }
    }

    if (branch !== 'all') {
      const branches = (opp.branches || []).map((b) => String(b).toLowerCase());
      if (!branches.includes(branch)) return false;
    }

    if (workMode !== 'all') {
      const oppModeNorm = normalizeWorkModeToken(String(opp.workMode || opp.mode || ''));
      const filterNorm = normalizeWorkModeToken(workMode);
      if (!oppModeNorm || (oppModeNorm !== filterNorm && !oppModeNorm.includes(filterNorm))) {
        return false;
      }
    }

    if (experience !== 'all') {
      const exp = String(opp.experience || (opp as any).experienceLevel || '').trim().toLowerCase();
      if (!exp || exp === 'not specified' || exp === 'n/a') {
        return false;
      }
      if (experience === 'fresher' || experience === 'freshers') {
        const isFresher =
          exp.includes('fresh') ||
          exp.includes('entry') ||
          exp.includes('0-1') ||
          exp.includes('0–1') ||
          exp.includes('0 - 1') ||
          exp.includes('student') ||
          exp.includes('intern') ||
          exp.includes('graduate');
        if (!isFresher) return false;
      } else if (experience === 'experienced') {
        const isFresherOnly =
          (exp.includes('fresh') || exp.includes('entry') || exp.includes('student')) &&
          !exp.includes('2+') &&
          !exp.includes('3+') &&
          !exp.includes('senior') &&
          !exp.includes('mid');
        if (isFresherOnly) return false;
      } else if (!exp.includes(experience)) {
        return false;
      }
    }

    if (salaryTier !== 'all') {
      const tier = String(opp.salaryTier || '').toLowerCase();
      if (tier !== salaryTier) return false;
    }

    if (city && city !== 'all') {
      const loc = `${opp.location || ''} ${opp.locationState || ''}`.toLowerCase();
      if (!loc.includes(city)) return false;
    }

    if (query) {
      const haystack = [
        opp.title,
        opp.organization,
        opp.location,
        opp.locationState,
        opp.description,
        opp.qualification,
        opp.eligibility,
        opp.sector,
        opp.subCategory,
        opp.category,
        ...(opp.skills || []),
        ...(opp.requirements || []),
        ...(opp.branches || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  // Sort: keep active listings above expired/closed listings
  list = [...list].sort((a, b) => {
    const aExp =
      a.status === 'expired' ||
      a.status === 'Expired' ||
      a.status === 'closed' ||
      a.status === 'Closed' ||
      isOpportunityExpired(a.deadline || a.applicationDeadline)
        ? 1
        : 0;
    const bExp =
      b.status === 'expired' ||
      b.status === 'Expired' ||
      b.status === 'closed' ||
      b.status === 'Closed' ||
      isOpportunityExpired(b.deadline || b.applicationDeadline)
        ? 1
        : 0;
    if (aExp !== bExp) return aExp - bExp;

    if (criteria.sortBy === 'closing_soon' || criteria.sortBy === 'deadline') {
      const dA = a.deadline ? new Date(a.deadline).getTime() : Number.POSITIVE_INFINITY;
      const dB = b.deadline ? new Date(b.deadline).getTime() : Number.POSITIVE_INFINITY;
      const safeA = Number.isNaN(dA) ? Number.POSITIVE_INFINITY : dA;
      const safeB = Number.isNaN(dB) ? Number.POSITIVE_INFINITY : dB;
      return safeA - safeB;
    }

    if (criteria.sortBy === 'title') {
      return a.title.localeCompare(b.title);
    }

    if (criteria.sortBy === 'salary_high') {
      const score = (tier?: string) =>
        tier === 'high' ? 3 : tier === 'medium' ? 2 : tier === 'entry' ? 1 : 0;
      return score(b.salaryTier) - score(a.salaryTier);
    }

    const pA = new Date(a.createdAt || a.postedDate || 0).getTime();
    const pB = new Date(b.createdAt || b.postedDate || 0).getTime();
    return (Number.isNaN(pB) ? 0 : pB) - (Number.isNaN(pA) ? 0 : pA);
  });

  return list;
}
