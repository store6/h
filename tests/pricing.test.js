import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePrice } from '../src/commerce/pricing.js';
import { BASE_DESK_PRICE, DEFAULT_CONFIG, LENGTH_OPTIONS } from '../src/config.js';

test('default configuration has zero deltas and an 848 SAR total', () => {
  const result = calculatePrice(DEFAULT_CONFIG);

  assert.equal(result.base, BASE_DESK_PRICE);
  assert.equal(result.dimensionDelta, 0);
  assert.equal(result.addOnsDelta, 0);
  assert.equal(result.unitPrice, 848);
  assert.equal(result.total, 848);
});

test('PC case color does not change the price', () => {
  assert.equal(
    calculatePrice({ ...DEFAULT_CONFIG, pcColor: 'white' }).total,
    calculatePrice(DEFAULT_CONFIG).total,
  );
});

test('length 200, depth 65 and a column multiplied by quantity 2 totals 2030', () => {
  const config = {
    ...DEFAULT_CONFIG,
    length: 200,
    depth: 65,
    addons: ['column'],
    quantity: 2,
  };

  const result = calculatePrice(config);

  assert.equal(result.dimensionDelta, 68);
  assert.equal(result.addOnsDelta, 99);
  assert.equal(result.unitPrice, 1015);
  assert.equal(result.total, 2030);
});

test('both add-ons and maximum dimension deltas are summed before quantity', () => {
  const config = {
    ...DEFAULT_CONFIG,
    length: 240,
    depth: 80,
    addons: ['column', 'cable-bridge'],
    quantity: 3,
  };

  const result = calculatePrice(config);

  assert.equal(result.dimensionDelta, 148);
  assert.equal(result.addOnsDelta, 168);
  assert.equal(result.unitPrice, 1164);
  assert.equal(result.total, 3492);
});

test('long lengths expose the column recommendation note', () => {
  for (const value of [200, 220, 240]) {
    const option = LENGTH_OPTIONS.find((item) => item.value === value);
    assert.equal(option.note, 'ينصح بإضافة عمود');
  }
});
