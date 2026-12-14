import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIO_COLOR_TOKENS,
  computeContrastRatio,
  getBadgeVariantClasses,
  getButtonClasses,
  getCardTintClasses,
  mapDeadlineStatusToBadgeVariant,
  mapVerificationToBadgeVariant,
  type BadgeVariant,
  type ButtonVariant,
  type CardTint
} from './tokens';

test('BIO-INEXA colour tokens meet WCAG AA contrast requirements (>= 4.5:1)', () => {
  // Primary body text on white & light blue surfaces
  assert.ok(
    computeContrastRatio(BIO_COLOR_TOKENS.text, BIO_COLOR_TOKENS.surface) >= 4.5,
    'Primary text on white surface must meet WCAG AA'
  );
  assert.ok(
    computeContrastRatio(BIO_COLOR_TOKENS.text, BIO_COLOR_TOKENS.background) >= 4.5,
    'Primary text on light-blue background must meet WCAG AA'
  );

  // Muted text on white & light blue surfaces
  assert.ok(
    computeContrastRatio(BIO_COLOR_TOKENS.muted, BIO_COLOR_TOKENS.surface) >= 4.5,
    'Muted text on white surface must meet WCAG AA'
  );
  assert.ok(
    computeContrastRatio(BIO_COLOR_TOKENS.muted, BIO_COLOR_TOKENS.background) >= 4.5,
    'Muted text on light-blue background must meet WCAG AA'
  );

  // Primary teal button (white text on secondaryStrong)
  assert.ok(
    computeContrastRatio('#FFFFFF', BIO_COLOR_TOKENS.secondaryStrong) >= 4.5,
    'White text on primary teal button must meet WCAG AA'
  );

  // Accent teal button (deep navy text on secondary teal)
  assert.ok(
    computeContrastRatio(BIO_COLOR_TOKENS.primary, BIO_COLOR_TOKENS.secondary) >= 4.5,
    'Deep navy text on accent teal button must meet WCAG AA'
  );

  // Navy secondary button (white text on deep navy)
  assert.ok(
    computeContrastRatio('#FFFFFF', BIO_COLOR_TOKENS.primary) >= 7.0,
    'White text on deep navy button must meet WCAG AAA'
  );

  // Text readability on every pastel category card tint
  for (const [name, hex] of Object.entries(BIO_COLOR_TOKENS.cards)) {
    const ratio = computeContrastRatio(BIO_COLOR_TOKENS.text, hex);
    assert.ok(
      ratio >= 7.0,
      `Primary text on pastel card tint "${name}" (${hex}) should have strong readability (got ${ratio}:1)`
    );
  }
});

test('getCardTintClasses returns valid light & dark classes for every tint', () => {
  const tints: CardTint[] = [
    'default',
    'subtle',
    'blue',
    'mint',
    'lavender',
    'peach',
    'pink',
    'aqua',
    'navy'
  ];

  for (const tint of tints) {
    const staticClasses = getCardTintClasses(tint, false);
    assert.ok(staticClasses.includes('rounded-2xl'));
    assert.ok(staticClasses.includes('border'));
    assert.ok(!staticClasses.includes('hover:-translate-y-0.5'));

    const interactiveClasses = getCardTintClasses(tint, true);
    assert.ok(interactiveClasses.includes('hover:-translate-y-0.5'));
  }
});

test('getButtonClasses enforces single-line labels and tap-target sizing', () => {
  const variants: ButtonVariant[] = [
    'primary',
    'accent',
    'navy',
    'secondary',
    'ghost',
    'danger'
  ];

  for (const variant of variants) {
    const classes = getButtonClasses(variant, 'md', false);
    assert.ok(classes.includes('whitespace-nowrap'));
    assert.ok(classes.includes('min-h-[42px]'));
    assert.ok(classes.includes('focus-visible:outline-2'));
  }

  assert.ok(getButtonClasses('primary', 'lg', true).includes('w-full'));
  assert.ok(getButtonClasses('primary', 'lg', true).includes('min-h-[48px]'));
});

test('getBadgeVariantClasses supports all semantic badge variants', () => {
  const variants: BadgeVariant[] = [
    'verified',
    'external',
    'pending',
    'expired',
    'open',
    'funded',
    'partial',
    'info',
    'neutral'
  ];

  for (const variant of variants) {
    const classes = getBadgeVariantClasses(variant);
    assert.ok(classes.includes('inline-flex'));
    assert.ok(classes.includes('text-xs'));
  }
});

test('mapVerificationToBadgeVariant maps known verification states accurately', () => {
  assert.deepEqual(mapVerificationToBadgeVariant('verified'), {
    variant: 'verified',
    label: 'Verified'
  });
  assert.deepEqual(mapVerificationToBadgeVariant('pending'), {
    variant: 'pending',
    label: 'Awaiting Verification'
  });
  assert.deepEqual(mapVerificationToBadgeVariant('external'), {
    variant: 'external',
    label: 'External Listing'
  });
  assert.deepEqual(mapVerificationToBadgeVariant('expired'), {
    variant: 'expired',
    label: 'Expired'
  });
});

test('mapDeadlineStatusToBadgeVariant distinguishes open, closing soon, rolling, and expired deadlines', () => {
  const ref = new Date('2026-12-14T12:00:00Z');

  const expired = mapDeadlineStatusToBadgeVariant('2026-12-01', ref);
  assert.equal(expired.variant, 'expired');
  assert.equal(expired.isExpired, true);

  const soon = mapDeadlineStatusToBadgeVariant('2026-12-18', ref);
  assert.equal(soon.variant, 'pending');
  assert.equal(soon.isExpired, false);

  const open = mapDeadlineStatusToBadgeVariant('2027-02-15', ref);
  assert.equal(open.variant, 'open');
  assert.equal(open.isExpired, false);

  const rolling = mapDeadlineStatusToBadgeVariant('Rolling admissions', ref);
  assert.equal(rolling.variant, 'open');
  assert.equal(rolling.isExpired, false);

  const missing = mapDeadlineStatusToBadgeVariant(null, ref);
  assert.equal(missing.variant, 'info');
  assert.equal(missing.isExpired, false);
});
