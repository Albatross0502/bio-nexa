/**
 * Route Matcher Utility for BIO-NEXA Single Page Application
 * Parses window.location paths into structured route definitions and parameters.
 */

export interface ParsedRoute {
  route: string;
  pathname: string;
  params: Record<string, string>;
  queryParams: Record<string, string>;
}

export function parseRoute(rawPath: string): ParsedRoute {
  let pathOnly = rawPath || '/';
  let queryString = '';

  const qIndex = pathOnly.indexOf('?');
  if (qIndex !== -1) {
    queryString = pathOnly.slice(qIndex + 1);
    pathOnly = pathOnly.slice(0, qIndex);
  }

  // Parse query parameters
  const queryParams: Record<string, string> = {};
  if (queryString) {
    const searchParams = new URLSearchParams(queryString);
    searchParams.forEach((val, key) => {
      queryParams[key] = val;
    });
  }

  // Clean and normalize pathname
  let pathname = pathOnly.trim();
  if (!pathname.startsWith('/')) {
    pathname = '/' + pathname;
  }
  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.replace(/\/+$/, '');
  }

  const params: Record<string, string> = {};

  // If query parameter specifies ?id=... on listing routes
  if (queryParams.id && (pathname === '/jobs' || pathname === '/job' || pathname === '/biotech-jobs' || pathname === '/opportunity' || pathname === '/opportunities')) {
    params.id = queryParams.id;
    return {
      route: 'job-detail',
      pathname,
      params,
      queryParams
    };
  }

  // Root home page
  if (pathname === '/' || pathname === '') {
    return {
      route: 'home',
      pathname: '/',
      params,
      queryParams
    };
  }

  const segments = pathname.split('/').filter(Boolean);

  // Three-segment detail routes (Career Directory entity details)
  if (segments.length === 3 && segments[0] === 'career-directory') {
    const [, section, entityId] = segments;
    if (section === 'employers') {
      params.id = decodeURIComponent(entityId);
      return { route: 'career-directory-employer-detail', pathname, params, queryParams };
    }
    if (section === 'sectors') {
      params.id = decodeURIComponent(entityId);
      return { route: 'career-directory-sector-detail', pathname, params, queryParams };
    }
    if (section === 'roles') {
      params.id = decodeURIComponent(entityId);
      return { route: 'career-directory-role-detail', pathname, params, queryParams };
    }
  }

  // Direct detail pages & Student/Employer/Career Directory two-segment routes
  if (segments.length === 2) {
    const [prefix, sub] = segments;
    if (prefix === 'career-directory') {
      switch (sub) {
        case 'employers':
          return { route: 'career-directory-employers', pathname, params, queryParams };
        case 'sectors':
          return { route: 'career-directory-sectors', pathname, params, queryParams };
        case 'roles':
          return { route: 'career-directory-roles', pathname, params, queryParams };
        case 'locations':
          return { route: 'career-directory-locations', pathname, params, queryParams };
        case 'salary-guide':
          return { route: 'career-directory-salary-guide', pathname, params, queryParams };
        case 'qualifications':
          return { route: 'career-directory-qualifications', pathname, params, queryParams };
        case 'skills':
          return { route: 'career-directory-skills', pathname, params, queryParams };
        case 'sources':
          return { route: 'career-directory-sources', pathname, params, queryParams };
        default:
          break;
      }
    }
    if (prefix === 'scholarships' || prefix === 'scholarship') {
      if (sub === 'masters-courses' || sub === 'courses') {
        return { route: 'scholarships-masters-courses', pathname, params, queryParams };
      }
      if (sub === 'guidance' || sub === 'checklist' || sub === 'calendar') {
        return { route: 'scholarships-guidance', pathname, params, queryParams };
      }
      params.id = decodeURIComponent(sub);
      return {
        route: 'scholarship-detail',
        pathname,
        params,
        queryParams
      };
    }
    if (prefix === 'jobs' || prefix === 'job' || prefix === 'biotech-jobs' || prefix === 'opportunities' || prefix === 'opportunity') {
      params.id = sub;
      return {
        route: 'job-detail',
        pathname,
        params,
        queryParams
      };
    }
    if (prefix === 'student') {
      switch (sub) {
        case 'login':
        case 'signin':
          return { route: 'student-login', pathname, params, queryParams };
        case 'register':
        case 'signup':
          return { route: 'student-register', pathname, params, queryParams };
        case 'verify-email':
          return { route: 'student-verify-email', pathname, params, queryParams };
        case 'reset-password':
          return { route: 'student-reset-password', pathname, params, queryParams };
        case 'dashboard':
          return { route: 'dashboard-student', pathname, params, queryParams };
        default:
          break;
      }
    }
    if (prefix === 'company' || prefix === 'employer') {
      switch (sub) {
        case 'login':
        case 'signin':
          return { route: 'company-login', pathname, params, queryParams };
        case 'register':
        case 'signup':
          return { route: 'company-register', pathname, params, queryParams };
        case 'verify-email':
          return { route: 'company-verify-email', pathname, params, queryParams };
        case 'reset-password':
          return { route: 'company-reset-password', pathname, params, queryParams };
        case 'dashboard':
          return { route: 'dashboard-company', pathname, params, queryParams };
        default:
          break;
      }
    }
  }

  // Single segment top-level routes
  if (segments.length === 1) {
    const segment = segments[0];

    switch (segment) {
      case 'home':
        return { route: 'home', pathname, params, queryParams };
      case 'career-directory':
      case 'directory':
        return { route: 'career-directory', pathname, params, queryParams };
      case 'career-explorer':
      case 'explorer':
        return { route: 'career-explorer', pathname, params, queryParams };
      case 'sectors':
        return { route: 'career-directory-sectors', pathname, params, queryParams };
      case 'employers':
      case 'companies':
        return { route: 'career-directory-employers', pathname, params, queryParams };
      case 'salary-guide':
        return { route: 'career-directory-salary-guide', pathname, params, queryParams };
      case 'skills':
      case 'skills-preparation':
        return { route: 'career-directory-skills', pathname, params, queryParams };
      case 'login':
      case 'signin':
        return { route: 'student-login', pathname, params, queryParams };
      case 'register':
      case 'signup':
        return { route: 'student-register', pathname, params, queryParams };
      case 'verify-email':
        return { route: 'student-verify-email', pathname, params, queryParams };
      case 'reset-password':
        return { route: 'student-reset-password', pathname, params, queryParams };
      case 'job':
      case 'jobs':
        return { route: 'jobs', pathname, params, queryParams };
      case 'live-job-portal':
      case 'live-jobs':
        return { route: 'live-job-portal', pathname, params, queryParams };
      case 'international-directory':
      case 'countries':
        return { route: 'international-directory', pathname, params, queryParams };
      case 'biotech-jobs':
        return { route: 'biotech-jobs', pathname, params, queryParams };
      case 'opportunity':
      case 'opportunities':
        return { route: 'opportunities', pathname, params, queryParams };
      case 'workshops':
      case 'workshop':
      case 'events':
        return { route: 'workshops', pathname, params, queryParams };
      case 'internships':
      case 'internship':
        return { route: 'internships', pathname, params, queryParams };
      case 'courses':
      case 'course':
        return { route: 'courses', pathname, params, queryParams };
      case 'exams':
      case 'exam':
        return { route: 'exams', pathname, params, queryParams };
      case 'scholarships':
      case 'scholarship':
        return { route: 'scholarships', pathname, params, queryParams };
      case 'research':
        return { route: 'research', pathname, params, queryParams };
      case 'resources':
        return { route: 'resources', pathname, params, queryParams };
      case 'career-guidance':
      case 'career-guide':
      case 'guidance':
        return { route: 'career-guidance', pathname, params, queryParams };
      case 'community':
        return { route: 'community', pathname, params, queryParams };
      case 'news':
        return { route: 'news', pathname, params, queryParams };
      case 'dashboard-student':
        return { route: 'dashboard-student', pathname, params, queryParams };
      case 'dashboard-company':
        return { route: 'dashboard-company', pathname, params, queryParams };
      case 'admin':
        return { route: 'admin', pathname, params, queryParams };
      case 'verify-certificate':
        return { route: 'verify-certificate', pathname, params, queryParams };
      case 'about':
        return { route: 'about', pathname, params, queryParams };
      case 'contact':
        return { route: 'contact', pathname, params, queryParams };
      case 'privacy':
      case 'privacy-policy':
      case 'legal':
        return { route: 'privacy', pathname, params, queryParams };
      case 'terms':
      case 'terms-of-service':
        return { route: 'terms', pathname, params, queryParams };
      case 'job-disclaimer':
      case 'disclaimers':
        return { route: 'job-disclaimer', pathname, params, queryParams };
      case 'external-links':
        return { route: 'external-links', pathname, params, queryParams };
      case 'cookies':
      case 'cookie-policy':
        return { route: 'cookies', pathname, params, queryParams };
      case 'grievance':
        return { route: 'grievance', pathname, params, queryParams };
      case 'report-job':
        return { route: 'report-job', pathname, params, queryParams };
      case 'content-removal':
        return { route: 'content-removal', pathname, params, queryParams };
      case 'unsubscribe':
      case 'email-preferences':
        return { route: 'unsubscribe', pathname, params, queryParams };
      default:
        return { route: 'not-found', pathname, params, queryParams };
    }
  }

  return {
    route: 'not-found',
    pathname,
    params,
    queryParams
  };
}
