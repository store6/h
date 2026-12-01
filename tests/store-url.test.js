import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStoreUrl } from '../src/commerce/storeUrl.js';
import { DEFAULT_CONFIG, STORE_URL } from '../src/config.js';

const EXPECTED_KEYS = [
  'length',
  'depth',
  'height',
  'thickness',
  'surface',
  'drawer_color',
  'drawer_count',
  'handles',
  'wall_color',
  'wall_slats',
  'addons',
  'column_color',
  'pc',
  'pc_color',
  'monitors',
  'lighting',
  'quantity',
  'unit_price',
  'total',
];

test('store URL carries all selected options and calculated prices', () => {
  const url = new URL(buildStoreUrl(DEFAULT_CONFIG));

  for (const key of EXPECTED_KEYS) {
    assert.equal(url.searchParams.has(key), true, `missing ${key}`);
  }
  assert.equal(url.origin + decodeURIComponent(url.pathname), STORE_URL);
  assert.equal(url.searchParams.get('length'), '140');
  assert.equal(url.searchParams.get('surface'), '934-10');
  assert.equal(url.searchParams.get('drawer_color'), '934-10');
  assert.equal(url.searchParams.get('addons'), '');
  assert.equal(url.searchParams.get('column_color'), 'black');
  assert.equal(url.searchParams.get('quantity'), '1');
  assert.equal(url.searchParams.get('total'), '848');
});

test('store URL carries an ARAK drawer code selected from the shared catalog', () => {
  const url = new URL(buildStoreUrl({ ...DEFAULT_CONFIG, drawerColor: '593-3' }));

  assert.equal(url.searchParams.get('drawer_color'), '593-3');
});

test('store URL carries the selected PC case color', () => {
  assert.equal(
    new URL(buildStoreUrl(DEFAULT_CONFIG)).searchParams.get('pc_color'),
    'black',
  );
  assert.equal(
    new URL(buildStoreUrl({ ...DEFAULT_CONFIG, pcColor: 'white' })).searchParams.get(
      'pc_color',
    ),
    'white',
  );
});

test('store URL carries the selected column color', () => {
  assert.equal(
    new URL(buildStoreUrl({ ...DEFAULT_CONFIG, columnColor: 'white' })).searchParams.get(
      'column_color',
    ),
    'white',
  );
});

test('store URL preserves existing store query params', () => {
  const url = new URL(
    buildStoreUrl(
      { ...DEFAULT_CONFIG, addons: ['column', 'cable-bridge'], quantity: 2 },
      'https://shop.example.test/desk?ref=home&utm_source=qa',
    ),
  );

  assert.equal(url.searchParams.get('ref'), 'home');
  assert.equal(url.searchParams.get('utm_source'), 'qa');
  assert.equal(url.searchParams.get('addons'), 'column,cable-bridge');
  assert.equal(url.searchParams.get('total'), '2032');
});
