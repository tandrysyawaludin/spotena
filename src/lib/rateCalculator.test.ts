import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  FORMATS,
  IDR_PER_USD,
  calculateRateRange,
  clamp,
  engagementMultiplier,
  formatMoney,
  roundIdr,
  roundUsd,
} from './rateCalculator';

/**
 * Second test target in the repo (see docs/ROADMAP.md, Phase 4): the
 * calculator pricing math in ./rateCalculator — pure logic, no DOM, so it
 * runs on Node's built-in runner via tsx (`npm test`), same as the
 * moderation tests. These numbers are what creators see on
 * /rate-calculator, so a wrong constant or a rounding slip is a
 * user-facing bug, not a cosmetic one.
 */

describe('engagementMultiplier', () => {
  it('discounts under 1% engagement', () => {
    assert.equal(engagementMultiplier(0), 0.7);
    assert.equal(engagementMultiplier(0.9), 0.7);
  });

  it('is neutral for 1–3% engagement', () => {
    assert.equal(engagementMultiplier(1), 1);
    assert.equal(engagementMultiplier(2.99), 1);
  });

  it('pays a premium for 3–6% engagement', () => {
    assert.equal(engagementMultiplier(3), 1.3);
    assert.equal(engagementMultiplier(5.99), 1.3);
  });

  it('pays the top premium at 6% and above', () => {
    assert.equal(engagementMultiplier(6), 1.6);
    assert.equal(engagementMultiplier(30), 1.6);
  });
});

describe('roundUsd', () => {
  it('rounds small values to the nearest $5 with a $5 floor', () => {
    assert.equal(roundUsd(4), 5);
    assert.equal(roundUsd(7), 5);
    assert.equal(roundUsd(12), 10);
    assert.equal(roundUsd(97), 95);
    assert.equal(roundUsd(99), 100);
  });

  it('rounds mid values to the nearest $10', () => {
    assert.equal(roundUsd(150), 150);
    assert.equal(roundUsd(155), 160);
    assert.equal(roundUsd(999), 1000);
  });

  it('rounds large values to the nearest $50', () => {
    assert.equal(roundUsd(1000), 1000);
    assert.equal(roundUsd(1234), 1250);
    assert.equal(roundUsd(2600), 2600);
  });
});

describe('roundIdr', () => {
  it('rounds small values to the nearest Rp10,000 with a Rp10,000 floor', () => {
    assert.equal(roundIdr(5000), 10000);
    assert.equal(roundIdr(12345), 10000);
    assert.equal(roundIdr(500000), 500000);
    assert.equal(roundIdr(999999), 1000000);
  });

  it('rounds large values to the nearest Rp50,000', () => {
    assert.equal(roundIdr(1234567), 1250000);
    assert.equal(roundIdr(3217500), 3200000);
  });
});

describe('formatMoney', () => {
  it('formats USD with rounding applied', () => {
    assert.equal(formatMoney(195, 'usd'), '$200');
    assert.equal(formatMoney(52, 'usd'), '$50');
    assert.equal(formatMoney(150, 'usd'), '$150');
  });

  it('converts to IDR at the disclosed approximate rate', () => {
    // 195 USD × 16,500 = Rp3,217,500 → rounded to Rp3,200,000.
    assert.equal(formatMoney(195, 'idr'), 'Rp3.200.000');
    // 100 USD × 16,500 = Rp1,650,000 exactly.
    assert.equal(formatMoney(100, 'idr'), 'Rp1.650.000');
  });

  it('pins the disclosed USD→IDR rate', () => {
    assert.equal(IDR_PER_USD, 16500);
  });
});

describe('calculateRateRange', () => {
  const reel = FORMATS.instagram.find((f) => f.id === 'reel')!;

  it('matches the published 50k-follower benchmark at 1% engagement', () => {
    // Same $150–$400 Reel range the /how-much-to-charge guide quotes at
    // ~50k followers: 3–8 per 1k × 50k × 1.0.
    assert.deepEqual(calculateRateRange(reel, 50000, 1), { low: 150, high: 400 });
  });

  it('applies the engagement multiplier at 3% engagement', () => {
    assert.deepEqual(calculateRateRange(reel, 50000, 3), { low: 195, high: 520 });
  });

  it('scales with followers: 10k at 8% engagement', () => {
    const video = FORMATS.tiktok.find((f) => f.id === 'video')!;
    assert.deepEqual(calculateRateRange(video, 10000, 8), { low: 48, high: 160 });
  });

  it('prices YouTube dedicated video highest per 1k', () => {
    const dedicated = FORMATS.youtube.find((f) => f.id === 'dedicated')!;
    assert.deepEqual(calculateRateRange(dedicated, 50000, 3), { low: 650, high: 2600 });
  });

  it('returns raw values — rounding happens at display time', () => {
    assert.deepEqual(calculateRateRange(reel, 12345, 2.5), {
      low: 3 * 12.345 * 1,
      high: 8 * 12.345 * 1,
    });
  });
});

describe('FORMATS', () => {
  it('covers all three platforms with at least one format each', () => {
    assert.deepEqual(Object.keys(FORMATS).sort(), ['instagram', 'tiktok', 'youtube']);
    for (const formats of Object.values(FORMATS)) {
      assert.ok(formats.length >= 1);
    }
  });

  it('has a positive low < high per-1k rate and unique ids per platform', () => {
    for (const formats of Object.values(FORMATS)) {
      const ids = formats.map((f) => f.id);
      assert.equal(new Set(ids).size, ids.length);
      for (const f of formats) {
        assert.ok(f.lowPerK > 0 && f.highPerK > f.lowPerK);
        assert.ok(f.labelEN.length > 0 && f.labelID.length > 0);
      }
    }
  });
});

describe('clamp', () => {
  it('clamps to the bounds and returns NaN input as the minimum', () => {
    assert.equal(clamp(-5, 100, 10000000), 100);
    assert.equal(clamp(99999999, 100, 10000000), 10000000);
    assert.equal(clamp(500, 100, 10000000), 500);
    assert.equal(clamp(Number.NaN, 100, 10000000), 100);
  });
});
