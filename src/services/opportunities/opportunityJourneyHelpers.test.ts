import test from 'node:test';
import assert from 'node:assert/strict';
import {
  describeDeadlineStatus,
  describeVerificationTrust,
  extractDisplayDomain,
  formatUserFriendlyError,
  getOpportunityNextSteps,
  hasMeaningfulValue,
} from './opportunityJourneyHelpers';

test('hasMeaningfulValue filters empty and generic placeholder strings', () => {
  assert.equal(hasMeaningfulValue('₹65,000 / month'), true);
  assert.equal(hasMeaningfulValue('M.Sc / M.Tech'), true);
  assert.equal(hasMeaningfulValue('Not Disclosed'), false);
  assert.equal(hasMeaningfulValue('not specified'), false);
  assert.equal(hasMeaningfulValue('N/A'), false);
  assert.equal(hasMeaningfulValue('  '), false);
  assert.equal(hasMeaningfulValue(null), false);
  assert.equal(hasMeaningfulValue(undefined), false);
});

test('extractDisplayDomain strips www and rejects non-http links', () => {
  assert.equal(extractDisplayDomain('https://www.biocon.com/careers/role-123'), 'biocon.com');
  assert.equal(extractDisplayDomain('https://scholarships.gov.in/All-Scholarships'), 'scholarships.gov.in');
  assert.equal(extractDisplayDomain('javascript:alert(1)'), null);
  assert.equal(extractDisplayDomain('not-a-url'), null);
  assert.equal(extractDisplayDomain(''), null);
});

test('formatUserFriendlyError hides raw SQL, HTTP, stack, and fetch internals while keeping validation copy', () => {
  const networkMsg = formatUserFriendlyError(new TypeError('Failed to fetch'));
  assert.match(networkMsg, /could not connect/i);

  const sqlMsg = formatUserFriendlyError(
    new Error('SQLITE_CONSTRAINT: UNIQUE constraint failed: student_users.email'),
    'Could not create your account.'
  );
  assert.equal(sqlMsg, 'Could not create your account.');

  const httpMsg = formatUserFriendlyError(
    new Error('HTTP 502 Bad Gateway'),
    'Service temporarily unavailable.'
  );
  assert.equal(httpMsg, 'Service temporarily unavailable.');

  const stackMsg = formatUserFriendlyError(
    new Error('TypeError: Cannot read properties of undefined (reading "id")\n    at Object.run (/app/server.ts:12:4)'),
    'Unable to load opportunity.'
  );
  assert.equal(stackMsg, 'Unable to load opportunity.');

  const friendlyApiMsg = formatUserFriendlyError(
    new Error('Invalid email or password. Please check your credentials.'),
    'Fallback'
  );
  assert.equal(friendlyApiMsg, 'Invalid email or password. Please check your credentials.');
});

test('describeDeadlineStatus reports expired, closed, closing soon, open, and unspecified honestly', () => {
  const expired = describeDeadlineStatus({ deadline: '2026-01-10', isExpired: true });
  assert.equal(expired.label, 'Deadline Passed');
  assert.equal(expired.badgeVariant, 'expired');
  assert.equal(expired.isClosedOrExpired, true);

  const closed = describeDeadlineStatus({ deadline: 'Oct 2026', isClosed: true });
  assert.equal(closed.label, 'Applications Closed');
  assert.equal(closed.isClosedOrExpired, true);

  const closingSoon = describeDeadlineStatus({ deadline: '2026-12-18', daysLeft: 4 });
  assert.equal(closingSoon.label, 'Closing Soon');
  assert.equal(closingSoon.badgeVariant, 'pending');
  assert.equal(closingSoon.isClosedOrExpired, false);

  const open = describeDeadlineStatus({ deadline: '2027-02-15', daysLeft: 45 });
  assert.equal(open.label, 'Open');
  assert.equal(open.badgeVariant, 'verified');

  const rolling = describeDeadlineStatus({ deadline: 'Not Specified' });
  assert.equal(rolling.label, 'Check Official Portal');
  assert.equal(rolling.badgeVariant, 'neutral');
});

test('describeVerificationTrust distinguishes Verified, Third-Party, Pending, Unavailable, and Expired', () => {
  assert.equal(describeVerificationTrust({ status: 'Verified' }).category, 'verified');
  assert.equal(
    describeVerificationTrust({ status: 'Pending Verification' }).category,
    'pending'
  );
  assert.equal(
    describeVerificationTrust({ status: 'Link Unavailable' }).category,
    'unavailable'
  );
  assert.equal(
    describeVerificationTrust({ status: 'Verified', isExpired: true }).category,
    'expired'
  );
  const thirdParty = describeVerificationTrust({
    status: 'Verified',
    isThirdParty: true,
    providerName: 'NPTEL',
  });
  assert.equal(thirdParty.category, 'third_party');
  assert.match(thirdParty.explanation, /NPTEL/);
});

test('getOpportunityNextSteps adapts steps to opportunity type and closed state', () => {
  const jobSteps = getOpportunityNextSteps({
    type: 'job',
    isActionable: true,
    destinationDomain: 'biocon.com',
    isAuthenticated: true,
  });
  assert.equal(jobSteps.length, 3);
  assert.match(jobSteps[1].title, /biocon\.com/);
  assert.match(jobSteps[2].title, /Student Dashboard/);

  const scholarshipSteps = getOpportunityNextSteps({
    type: 'scholarship',
    isActionable: true,
    destinationDomain: 'scholarships.gov.in',
  });
  assert.equal(scholarshipSteps.length, 3);
  assert.match(scholarshipSteps[2].title, /scholarships\.gov\.in/);

  const closedSteps = getOpportunityNextSteps({
    type: 'workshop',
    isActionable: false,
    isExpired: true,
    destinationDomain: 'ibab.ac.in',
  });
  assert.equal(closedSteps.length, 3);
  assert.match(closedSteps[0].title, /reference/i);
  assert.match(closedSteps[1].detail, /ibab\.ac\.in/);
});
