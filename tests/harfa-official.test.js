import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ADDON_OPTIONS,
  BASE_DESK_PRICE,
  COLUMN_COLOR_OPTIONS,
  DEFAULT_CONFIG,
  DEPTH_OPTIONS,
  DRAWER_COLOR_OPTIONS,
  DRAWER_COUNT_OPTIONS,
  LENGTH_OPTIONS,
  PC_COLOR_OPTIONS,
  STORE_URL,
  SURFACE_OPTIONS,
  THICKNESS_OPTIONS,
  WALL_COLOR_OPTIONS,
} from '../src/config.js';
import { calculatePrice } from '../src/commerce/pricing.js';
import { buildStoreUrl } from '../src/commerce/storeUrl.js';
import { installmentText } from '../src/state/specText.js';

const OFFICIAL_STORE_URL =
  'https://harfa.store/طاولة-اليكس-للالعاب/p1790741059';

test('uses the official Harfa base price and product page', () => {
  assert.equal(BASE_DESK_PRICE, 848);
  assert.equal(STORE_URL, OFFICIAL_STORE_URL);
});

test('uses the exact ARAK surface codes and colors sampled from the supplied swatch photo', () => {
  assert.deepEqual(
    SURFACE_OPTIONS.map((option) => [option.id, option.color.toUpperCase()]),
    [
      ['934-10', '#3A1F17'],
      ['1105-10', '#65402A'],
      ['2500-10', '#F2D5AD'],
      ['4560-10', '#4C372B'],
      ['103-3', '#F3F0DB'],
      ['152-3', '#595B58'],
      ['525-3', '#F4F3EF'],
      ['2333-3', '#9A9A95'],
      ['2050-4', '#5D5455'],
      ['6050-4', '#EBECF1'],
      ['593-3', '#0C0C0A'],
    ],
  );
  assert.equal(DEFAULT_CONFIG.surface, '934-10');
});

test('uses the same exact ARAK catalog for drawers, plus the exact wall and add-on catalogs', () => {
  assert.deepEqual(
    DRAWER_COLOR_OPTIONS.map((option) => [
      option.id,
      option.label,
      option.color.toUpperCase(),
    ]),
    SURFACE_OPTIONS.map((option) => [
      option.id,
      `ARAK ${option.id}`,
      option.color.toUpperCase(),
    ]),
  );
  assert.equal(DEFAULT_CONFIG.drawerColor, '934-10');
  assert.deepEqual(
    WALL_COLOR_OPTIONS.map((option) => [option.label, option.color.toUpperCase()]),
    [
      ['مريح', '#A89F96'],
      ['أزرق', '#A5B5C2'],
      ['سمح', '#C7CFC4'],
      ['عاجي', '#EAE4D7'],
      ['فحمي', '#282B30'],
      ['غامق', '#676B75'],
      ['أخضر', '#7B877E'],
      ['رملي', '#CBB293'],
    ],
  );
  assert.deepEqual(
    ADDON_OPTIONS.map((option) => [option.id, option.priceDelta]),
    [
      ['none', 0],
      ['column', 99],
      ['cable-bridge', 69],
    ],
  );
  assert.deepEqual(
    DRAWER_COUNT_OPTIONS.map((option) => option.value),
    [5, 4, 3],
  );
});

test('PC case offers exactly black and white with a black default', () => {
  assert.deepEqual(
    PC_COLOR_OPTIONS.map((option) => [option.id, option.label, option.color.toUpperCase()]),
    [
      ['black', 'أسود', '#1D1B19'],
      ['white', 'أبيض', '#F4F3EF'],
    ],
  );
  assert.equal(DEFAULT_CONFIG.pcColor, 'black');
});

test('support column offers exactly black and white with a black default', () => {
  assert.deepEqual(
    COLUMN_COLOR_OPTIONS.map((option) => [
      option.id,
      option.label,
      option.color.toUpperCase(),
    ]),
    [
      ['black', 'أسود', '#1D1B19'],
      ['white', 'أبيض', '#F4F3EF'],
    ],
  );
  assert.equal(DEFAULT_CONFIG.columnColor, 'black');
});

test('PC case colors include a matching front-panel tint', () => {
  assert.deepEqual(
    PC_COLOR_OPTIONS.map((option) => [option.id, option.panel.toUpperCase()]),
    [
      ['black', '#100F0E'],
      ['white', '#E2DFD6'],
    ],
  );
});

test('thickness is fixed at the official 3.6 cm top', () => {
  assert.deepEqual(
    THICKNESS_OPTIONS.map((option) => option.value),
    [3.6],
  );
  assert.equal(DEFAULT_CONFIG.thickness, 3.6);
});

test('official price deltas produce the expected 2030 SAR example', () => {
  const result = calculatePrice({
    ...DEFAULT_CONFIG,
    length: 200,
    depth: 65,
    addons: ['column'],
    quantity: 2,
  });

  assert.equal(result.dimensionDelta, 68);
  assert.equal(result.addOnsDelta, 99);
  assert.equal(result.unitPrice, 1015);
  assert.equal(result.total, 2030);
});

test('long lengths carry the column recommendation note', () => {
  for (const value of [200, 220, 240]) {
    assert.equal(
      LENGTH_OPTIONS.find((option) => option.value === value).note,
      'ينصح بإضافة عمود',
    );
  }
  assert.equal(DEPTH_OPTIONS.at(-1).priceDelta, 99);
});

test('installment preview splits the live total into four payments', () => {
  assert.equal(
    installmentText(2030),
    'أو 4 دفعات شهرية بقيمة 507.50 ر.س بدون فوائد عبر تمارا / تابي',
  );
});

test('store redirect keeps the Arabic product path and carries the configuration', () => {
  const url = new URL(buildStoreUrl(DEFAULT_CONFIG));

  assert.equal(
    url.origin + decodeURIComponent(url.pathname),
    OFFICIAL_STORE_URL,
  );
  assert.equal(url.searchParams.get('surface'), '934-10');
  assert.equal(url.searchParams.get('total'), '848');
  assert.equal(url.searchParams.has('wall_slats'), true);
});
