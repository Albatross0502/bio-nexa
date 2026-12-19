import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveCountryFlag,
  formatCountryWithFlag,
  extractUniqueCountries,
} from './countryFlags';

test('resolves all core requested biotechnology destination countries to exact flags', () => {
  const expected: Array<[string, string, string]> = [
    ['India', 'India', '🇮🇳'],
    ['USA', 'USA', '🇺🇸'],
    ['United States', 'USA', '🇺🇸'],
    ['UK', 'UK', '🇬🇧'],
    ['United Kingdom', 'UK', '🇬🇧'],
    ['Germany', 'Germany', '🇩🇪'],
    ['Canada', 'Canada', '🇨🇦'],
    ['Australia', 'Australia', '🇦🇺'],
    ['Japan', 'Japan', '🇯🇵'],
    ['Singapore', 'Singapore', '🇸🇬'],
    ['France', 'France', '🇫🇷'],
    ['Switzerland', 'Switzerland', '🇨🇭'],
    ['Poland', 'Poland', '🇵🇱'],
  ];

  for (const [input, country, flag] of expected) {
    const res = resolveCountryFlag(input);
    assert.equal(res.country, country);
    assert.equal(res.flag, flag);
    assert.equal(res.isWorldwide, false);
  }
});

test('infers countries accurately from city and institute locations', () => {
  assert.equal(resolveCountryFlag('', 'Bengaluru, Karnataka (India)').country, 'India');
  assert.equal(resolveCountryFlag('', 'Kolkata, West Bengal').flag, '🇮🇳');
  assert.equal(resolveCountryFlag('', 'Heidelberg, Germany').flag, '🇩🇪');
  assert.equal(resolveCountryFlag('', 'ETH Zurich, Lausanne').country, 'Switzerland');
  assert.equal(resolveCountryFlag('', 'OIST, Okinawa, Japan').flag, '🇯🇵');
  assert.equal(resolveCountryFlag('', 'Wellcome Sanger Institute, Cambridge, UK').country, 'UK');
  assert.equal(resolveCountryFlag('', '1-5 February 2027, Krakow').flag, '🇵🇱');
});

test('marks multi-country global or unspecified locations explicitly as Worldwide', () => {
  const multi = resolveCountryFlag('', 'IIIT Hyderabad / Kyoto / NUS Singapore / UTokyo / Tsinghua');
  assert.equal(multi.isWorldwide, true);
  assert.equal(multi.country, 'Worldwide');
  assert.equal(formatCountryWithFlag('', 'Worldwide / Online'), 'Worldwide');
  assert.equal(formatCountryWithFlag('Global'), 'Worldwide');
});

test('extracts unique countries sorted with India first and Worldwide last', () => {
  const list = extractUniqueCountries(
    [
      { country: 'Germany', location: 'Berlin' },
      { country: 'Worldwide', location: 'Global' },
      { country: 'India', location: 'Pune' },
      { country: 'Australia', location: 'Sydney' },
    ],
    (item) => item
  );
  assert.deepEqual(list, ['India', 'Australia', 'Germany', 'Worldwide']);
});
