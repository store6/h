import test from 'node:test';
import assert from 'node:assert/strict';
import { configFromParams } from '../src/state/hydration.js';
import { DEFAULT_CONFIG } from '../src/config.js';

test('valid query params hydrate the matching configuration', () => {
  const config = configFromParams(
    '?length=200&depth=65&height=73&thickness=3.6&surface=2500-10&drawer_color=6050-4&drawer_count=4&handles=hidden&wall_color=sandy&wall_slats=1&addons=column,cable-bridge&column_color=white&pc=under&pc_color=white&monitors=3&lighting=night-rgb&quantity=2',
  );

  assert.equal(config.length, 200);
  assert.equal(config.depth, 65);
  assert.equal(config.height, 73);
  assert.equal(config.surface, '2500-10');
  assert.equal(config.drawerColor, '6050-4');
  assert.equal(config.drawerCount, 4);
  assert.equal(config.handles, 'hidden');
  assert.equal(config.wallColor, 'sandy');
  assert.equal(config.wallSlats, true);
  assert.deepEqual(config.addons, ['column', 'cable-bridge']);
  assert.equal(config.columnColor, 'white');
  assert.equal(config.pc, 'under');
  assert.equal(config.pcColor, 'white');
  assert.equal(config.monitors, 3);
  assert.equal(config.lighting, 'night-rgb');
  assert.equal(config.quantity, 2);
});

test('invalid query params fall back to defaults instead of throwing', () => {
  const config = configFromParams(
    '?length=999&depth=-10&height=71&surface=nope&drawer_color=nope&drawer_count=9&handles=nope&wall_color=nope&wall_slats=maybe&addons=nope&column_color=silver&pc=nope&monitors=9&lighting=nope&quantity=0',
  );

  assert.deepEqual(config, DEFAULT_CONFIG);
});

test('retired surface and drawer ids fall back to the ARAK defaults', () => {
  const config = configFromParams('?surface=1125-10&drawer_color=wood');

  assert.equal(config.surface, DEFAULT_CONFIG.surface);
  assert.equal(config.drawerColor, DEFAULT_CONFIG.drawerColor);
});

test('an unknown PC case color falls back to black', () => {
  assert.equal(configFromParams('?pc_color=silver').pcColor, 'black');
});

test('an unknown column color falls back to black', () => {
  assert.equal(configFromParams('?column_color=silver').columnColor, 'black');
});

test('hydration accepts a URLSearchParams object', () => {
  const params = new URLSearchParams('length=240&pc=left&lighting=day');
  const config = configFromParams(params);

  assert.equal(config.length, 240);
  assert.equal(config.pc, 'left');
  assert.equal(config.lighting, 'day');
});
