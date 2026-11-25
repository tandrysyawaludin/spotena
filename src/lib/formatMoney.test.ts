import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { formatMoney } from './formatMoney';

/**
 * Fifth test target in the repo (see docs/ROADMAP.md, Phase 5): the money
 * formatter in ./formatMoney — every price a creator or brand sees on a
 * rate card (RateCardEditor, RateCardSnapshotDisplay) goes through it.
 *
 * Notes on the behaviour pinned here, verified against Intl on 2026-11-25:
 * - The id-ID locale puts a non-breaking space (U+00A0) between the symbol
 *   and the digits for IDR ("Rp\u00A02.500.000") and XXX ("XXX\u00A0100"), but
 *   none for USD ("US$150"), EUR ("€100") or JPY ("JP¥2.500.000") — the
 *   spacing is per-currency, so each expectation pins it explicitly.
 * - maximumFractionDigits is 0, so amounts round to whole units (150.5 USD
 *   becomes "US$151", 999.99 IDR becomes "Rp\u00A01.000").
 * - An unknown currency code (e.g. "INVALID") makes the Intl constructor
 *   throw, so the catch branch returns "INVALID 100". "XXX" is a valid ISO
 *   code, so it formats as "XXX\u00A0100" with no symbol.
 * - NaN formats as "RpNaN" (Intl formats NaN with no NBSP). Callers guard
 *   with `?? 0`, so NaN should not reach here in practice — this test pins
 *   the quirk so any future change to it is deliberate, not accidental.
 */

const NBSP = ' ';

describe('formatMoney', () => {
  it('defaults to IDR and formats the template example prices', () => {
    assert.equal(formatMoney(2500000), `Rp${NBSP}2.500.000`);
    assert.equal(formatMoney(8000000), `Rp${NBSP}8.000.000`);
  });

  it('formats zero as Rp 0', () => {
    assert.equal(formatMoney(0), `Rp${NBSP}0`);
    assert.equal(formatMoney(0, 'IDR'), `Rp${NBSP}0`);
  });

  it('groups thousands with dots for large IDR amounts', () => {
    assert.equal(formatMoney(123456789, 'IDR'), `Rp${NBSP}123.456.789`);
  });

  it('rounds to whole units — no decimals ever shown', () => {
    assert.equal(formatMoney(999.99, 'IDR'), `Rp${NBSP}1.000`);
    assert.equal(formatMoney(150.5, 'USD'), 'US$151');
    assert.equal(formatMoney(150.4, 'USD'), 'US$150');
  });

  it('formats USD without a space after the symbol', () => {
    assert.equal(formatMoney(150, 'USD'), 'US$150');
    assert.equal(formatMoney(400, 'USD'), 'US$400');
  });

  it('formats other currencies with the id-ID locale', () => {
    assert.equal(formatMoney(2500000, 'JPY'), 'JP¥2.500.000');
    assert.equal(formatMoney(100, 'EUR'), '€100');
  });

  it('keeps the minus sign in front of the symbol for negatives', () => {
    assert.equal(formatMoney(-5000, 'IDR'), `-Rp${NBSP}5.000`);
  });

  it('falls back to "CODE amount" for an invalid currency code', () => {
    assert.equal(formatMoney(100, 'INVALID'), 'INVALID 100');
  });

  it('formats the valid-but-symbol-less code XXX with the code as prefix', () => {
    assert.equal(formatMoney(100, 'XXX'), `XXX${NBSP}100`);
  });

  it('formats NaN as RpNaN (pinned quirk — see header note)', () => {
    assert.equal(formatMoney(NaN), 'RpNaN');
  });
});
