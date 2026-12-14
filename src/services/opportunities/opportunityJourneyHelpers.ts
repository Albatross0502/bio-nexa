import type { BadgeVariant } from '../../components/ui/tokens';

export type OpportunityJourneyType =
  | 'job'
  | 'internship'
  | 'scholarship'
  | 'workshop'
  | 'course';

export interface DeadlineStatusDescription {
  label: string;
  badgeVariant: BadgeVariant;
  detail: string;
  isClosedOrExpired: boolean;
}

export interface VerificationTrustDescription {
  category: 'verified' | 'third_party' | 'pending' | 'expired' | 'unavailable';
  label: string;
  badgeVariant: BadgeVariant;
  explanation: string;
}

export interface OpportunityNextStep {
  step: number;
  title: string;
  detail: string;
}

const PLACEHOLDER_VALUE_PATTERNS = new Set([
  'not disclosed',
  'not specified',
  'not available',
  'unavailable',
  'n/a',
  'na',
  'none',
  'null',
  'undefined',
  'tbd',
  'unknown',
  '-',
  '—',
]);

/**
 * Returns true only when a metadata field carries real displayable data
 * rather than an empty string or generic placeholder like "Not Disclosed".
 */
export function hasMeaningfulValue(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !PLACEHOLDER_VALUE_PATTERNS.has(trimmed.toLowerCase());
}

/**
 * Safely extracts a clean hostname (without leading www.) from an HTTP(S) URL.
 */
export function extractDisplayDomain(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./i, '').trim();
    return host || null;
  } catch {
    return null;
  }
}

const NETWORK_ERROR_REGEX =
  /(failed to fetch|networkerror|network request failed|load failed|err_connection|econnrefused|enotfound|etimedout|aborted|aborterror)/i;

const RAW_TECHNICAL_ERROR_REGEX =
  /(sqlite_|sqlstate|syntax error at or near|relation "[^"]+"|column "[^"]+"|violates (foreign|unique|check|not-null) constraint|duplicate key value|unexpected token|json\.parse|typeerror:|referenceerror:|rangeerror:|cannot read propert|undefined is not|http\s*[45]\d\d|status\s*(code\s*)?[45]\d\d|internal server error|bad gateway|service unavailable|gateway timeout|\bat\s+[A-Za-z0-9_$.]+\s*\()/i;

/**
 * Converts caught errors into plain, helpful visitor-facing messages.
 * Preserves intentional human-readable validation/auth messages while hiding
 * raw stack traces, HTTP codes, fetch exceptions, and database internals.
 */
export function formatUserFriendlyError(
  err: unknown,
  fallback = 'Something went wrong while completing your request. Please try again in a moment.'
): string {
  const rawMessage =
    typeof err === 'string'
      ? err
      : err && typeof err === 'object' && 'message' in err && typeof (err as { message?: unknown }).message === 'string'
      ? (err as { message: string }).message
      : '';

  const trimmed = rawMessage.trim();
  if (!trimmed) return fallback;

  if (NETWORK_ERROR_REGEX.test(trimmed)) {
    return 'We could not connect to BIO-INEXA right now. Please check your internet connection and try again.';
  }

  if (
    RAW_TECHNICAL_ERROR_REGEX.test(trimmed) ||
    trimmed.includes('\n    at ') ||
    (trimmed.length > 260 && trimmed.includes('\n'))
  ) {
    return fallback;
  }

  return trimmed;
}

/**
 * Produces clear, honest deadline status copy without misleading countdowns.
 */
export function describeDeadlineStatus(params: {
  deadline?: string | null;
  isExpired?: boolean;
  isClosed?: boolean;
  daysLeft?: number | null;
}): DeadlineStatusDescription {
  const cleanDeadline = hasMeaningfulValue(params.deadline) ? String(params.deadline).trim() : null;

  if (params.isExpired) {
    return {
      label: 'Deadline Passed',
      badgeVariant: 'expired',
      detail: cleanDeadline
        ? `Applications closed on ${cleanDeadline}.`
        : 'This opportunity has passed its closing date.',
      isClosedOrExpired: true,
    };
  }

  if (params.isClosed) {
    return {
      label: 'Applications Closed',
      badgeVariant: 'expired',
      detail: cleanDeadline
        ? `Window closed (${cleanDeadline}). Check the official portal for the next cycle.`
        : 'This cycle is currently closed. Monitor the official portal for upcoming calls.',
      isClosedOrExpired: true,
    };
  }

  if (typeof params.daysLeft === 'number' && params.daysLeft >= 0 && params.daysLeft <= 7) {
    return {
      label: 'Closing Soon',
      badgeVariant: 'pending',
      detail: cleanDeadline
        ? `Closing on ${cleanDeadline}. Review eligibility and submit on the official portal.`
        : 'This listing closes soon. Confirm the exact cut-off time on the official portal.',
      isClosedOrExpired: false,
    };
  }

  if (cleanDeadline) {
    return {
      label: 'Open',
      badgeVariant: 'verified',
      detail: `Listed deadline: ${cleanDeadline}. Always verify the final cut-off on the official portal.`,
      isClosedOrExpired: false,
    };
  }

  return {
    label: 'Check Official Portal',
    badgeVariant: 'neutral',
    detail: 'No fixed closing date is listed. Confirm active dates directly on the official portal.',
    isClosedOrExpired: false,
  };
}

/**
 * Maps existing verification & provider states into transparent visitor guidance.
 */
export function describeVerificationTrust(params: {
  status?: string | null;
  isThirdParty?: boolean;
  isExpired?: boolean;
  providerName?: string | null;
}): VerificationTrustDescription {
  const normalized = (params.status || '').trim().toLowerCase();
  const provider = (params.providerName || '').trim() || 'the external host organization';

  if (params.isExpired || normalized === 'expired' || normalized === 'closed') {
    return {
      category: 'expired',
      label: 'Expired Opportunity',
      badgeVariant: 'expired',
      explanation:
        'This listing has passed its deadline or closed its intake. External application buttons are disabled so visitors are not sent to stale forms.',
    };
  }

  if (normalized === 'link unavailable' || normalized === 'rejected') {
    return {
      category: 'unavailable',
      label: normalized === 'rejected' ? 'Listing Inactive' : 'Link Unavailable',
      badgeVariant: 'expired',
      explanation:
        'The direct application destination is currently unavailable or inactive. Direct apply actions are paused to protect candidates.',
    };
  }

  if (normalized.includes('pending') || normalized.includes('unverified')) {
    return {
      category: 'pending',
      label: 'Awaiting Verification',
      badgeVariant: 'pending',
      explanation:
        'This listing was submitted or indexed and is awaiting full BIO-INEXA verification. Confirm all details directly on the official organization website before applying.',
    };
  }

  if (params.isThirdParty) {
    return {
      category: 'third_party',
      label: 'Third-Party Listing',
      badgeVariant: 'neutral',
      explanation: `Administered externally by ${provider}. BIO-INEXA links directly to the provider portal and does not conduct, host, or certify this program.`,
    };
  }

  if (normalized.includes('verified')) {
    return {
      category: 'verified',
      label: 'Verified Information',
      badgeVariant: 'verified',
      explanation:
        'Details and official destination link were checked against the published institutional source on the recorded verification date.',
    };
  }

  return {
    category: 'third_party',
    label: 'External Source',
    badgeVariant: 'neutral',
    explanation: `Listed from ${provider}. Always confirm current eligibility and deadlines on the official portal.`,
  };
}

/**
 * Generates concise, honest step-by-step next actions for any opportunity detail screen.
 */
export function getOpportunityNextSteps(params: {
  type: OpportunityJourneyType;
  isActionable: boolean;
  isExpired?: boolean;
  destinationDomain?: string | null;
  isThirdParty?: boolean;
  isAuthenticated?: boolean;
}): OpportunityNextStep[] {
  const domainLabel = params.destinationDomain || 'the official portal';

  if (!params.isActionable || params.isExpired) {
    return [
      {
        step: 1,
        title: 'Save as a reference',
        detail: 'Bookmark this listing to compare eligibility, stipend, or requirements for the next intake.',
      },
      {
        step: 2,
        title: 'Monitor the next cycle',
        detail: params.destinationDomain
          ? `Check ${domainLabel} directly for updated announcements or upcoming cohorts.`
          : 'Check the host organization’s official portal for future announcements.',
      },
      {
        step: 3,
        title: 'Explore active openings',
        detail: 'Return to the directory to view currently open biotechnology opportunities.',
      },
    ];
  }

  if (params.type === 'scholarship') {
    return [
      {
        step: 1,
        title: 'Confirm eligibility & entry year',
        detail: 'Check degree level, course coverage, and whether final-year or renewal rules apply to you.',
      },
      {
        step: 2,
        title: 'Prepare required documents',
        detail: 'Gather transcripts, CV, SOP, references, and language or income proofs from the checklist.',
      },
      {
        step: 3,
        title: `Apply directly on ${domainLabel}`,
        detail: 'Submit through the official scholarship portal. Never pay a fee to guarantee selection.',
      },
    ];
  }

  if (params.type === 'workshop' || params.type === 'course') {
    const actionVerb = params.type === 'workshop' ? 'Register' : 'Enroll';
    return [
      {
        step: 1,
        title: 'Review syllabus, mode & fees',
        detail: 'Confirm delivery format, schedule, eligibility, and whether certificate terms match your needs.',
      },
      {
        step: 2,
        title: `${actionVerb} on ${domainLabel}`,
        detail: params.isThirdParty
          ? `You will be redirected to ${domainLabel}, managed by the external host organizer.`
          : `Complete ${params.type === 'workshop' ? 'workshop registration' : 'course enrollment'} directly on the official portal.`,
      },
      {
        step: 3,
        title: 'Verify deadline & confirmation',
        detail: 'Save your registration receipt and check session dates directly with the organizer.',
      },
    ];
  }

  // Jobs & Internships
  return [
    {
      step: 1,
      title: 'Check eligibility & skills',
      detail: 'Confirm your degree, experience level, and core lab or computational prerequisites match the role.',
    },
    {
      step: 2,
      title: `Apply directly on ${domainLabel}`,
      detail: 'You will be guided to the official employer or institute portal—BIO-INEXA never charges candidates.',
    },
    {
      step: 3,
      title: params.isAuthenticated ? 'Track in your Student Dashboard' : 'Save & track your progress',
      detail: params.isAuthenticated
        ? 'Your saved listings and external redirects stay organized in your Student Dashboard.'
        : 'Bookmark this opening or sign in to the Student Portal to keep track of your applications.',
    },
  ];
}
