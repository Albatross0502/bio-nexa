import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIRECTORY_CONSULTED_SOURCES,
  INDIA_EARLY_CAREER_SALARIES,
  INDIA_SECTOR_TABLE,
  INTERNATIONAL_COUNTRY_PROFILES,
  OVERSEAS_OFFER_CHECKS,
  buildCountryPortalSearchPath,
  filterInternationalCountries,
} from './internationalCountryDirectory';
import { resolveCountryFlag } from '../utils/countryFlags';

test('includes India plus all 14 international biotech countries from the reference PDF with verified flags', () => {
  assert.equal(INTERNATIONAL_COUNTRY_PROFILES.length, 15);

  const expectedCountries = [
    'India',
    'United States',
    'United Kingdom',
    'Germany',
    'Ireland',
    'Singapore',
    'Canada',
    'Australia',
    'Switzerland',
    'Netherlands',
    'Denmark',
    'Japan',
    'South Korea',
    'Taiwan',
    'France',
  ];

  assert.deepEqual(
    INTERNATIONAL_COUNTRY_PROFILES.map((p) => p.country),
    expectedCountries
  );

  for (const profile of INTERNATIONAL_COUNTRY_PROFILES) {
    assert.ok(profile.employers.length >= 8, `Expected employers for ${profile.country}`);
    assert.ok(profile.rolesToSearch.length >= 5, `Expected search roles for ${profile.country}`);
    assert.ok(profile.marketFocus.length > 20, `Expected market focus for ${profile.country}`);
    assert.ok(profile.salaryBand.length > 10, `Expected indicative salary band for ${profile.country}`);
    assert.ok(profile.degreeFit.btech && profile.degreeFit.mscMtech && profile.degreeFit.phd);

    const resolved = resolveCountryFlag(profile.canonicalCountry);
    assert.equal(resolved.isWorldwide, false, `${profile.country} must resolve to a country flag`);
    assert.equal(resolved.flag, profile.flag, `Flag mismatch for ${profile.country}`);
  }
});

test('preserves India sector/salary reference tables, 6 overseas offer checks, and consulted sources', () => {
  assert.equal(INDIA_SECTOR_TABLE.length, 6);
  assert.equal(INDIA_EARLY_CAREER_SALARIES.length, 6);
  assert.equal(OVERSEAS_OFFER_CHECKS.length, 6);
  assert.ok(DIRECTORY_CONSULTED_SOURCES.length >= 5);
});

test('filters international country directory accurately by region, degree, and keyword', () => {
  const europe = filterInternationalCountries(INTERNATIONAL_COUNTRY_PROFILES, {
    region: 'Europe & UK',
  });
  assert.deepEqual(
    europe.map((c) => c.country),
    ['United Kingdom', 'Germany', 'Ireland', 'Switzerland', 'Netherlands', 'Denmark', 'France']
  );

  const apac = filterInternationalCountries(INTERNATIONAL_COUNTRY_PROFILES, {
    region: 'India & Asia-Pacific',
  });
  assert.deepEqual(
    apac.map((c) => c.country),
    ['India', 'Singapore', 'Australia', 'Japan', 'South Korea', 'Taiwan']
  );

  const northAmerica = filterInternationalCountries(INTERNATIONAL_COUNTRY_PROFILES, {
    region: 'North America',
  });
  assert.deepEqual(
    northAmerica.map((c) => c.country),
    ['United States', 'Canada']
  );

  const novoMatches = filterInternationalCountries(INTERNATIONAL_COUNTRY_PROFILES, {
    query: 'Novo Nordisk',
  });
  assert.deepEqual(
    novoMatches.map((c) => c.country),
    ['Denmark']
  );

  const germanLanguageMatches = filterInternationalCountries(INTERNATIONAL_COUNTRY_PROFILES, {
    query: 'German language',
  });
  assert.equal(germanLanguageMatches[0]?.country, 'Germany');
});

test('builds pre-filled Live Job Portal URLs with country and role parameters', () => {
  assert.equal(
    buildCountryPortalSearchPath('Ireland', 'QC analyst'),
    '/live-job-portal?q=QC+analyst&location=Ireland'
  );
  assert.equal(
    buildCountryPortalSearchPath('Germany'),
    '/live-job-portal?q=Biotechnology&location=Germany'
  );
});
