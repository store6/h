import test from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_CONFIG } from '../src/config.js';
import {
  DESK_MODEL,
  getDeskLayout,
  getDeskModelTransform,
  getDrawerSlot,
  getPcLayout,
} from '../src/three/layout.js';

const near = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance;

test('tabletop renders at the official 3.6 cm thickness', () => {
  const layout = getDeskLayout(DEFAULT_CONFIG);
  assert.ok(near(layout.thickness, 0.036));
  assert.ok(near(layout.tabletop.thickness, 0.036));
});

test('pedestal units stand on the floor', () => {
  const layout = getDeskLayout(DEFAULT_CONFIG);
  assert.equal(layout.pedestal.bottom, 0);
  assert.ok(layout.pedestal.height > 0);
});

test('the tabletop rests directly on the pedestals for every size', () => {
  for (const height of [70, 73, 75]) {
    for (const length of [140, 200, 240]) {
      const config = { ...DEFAULT_CONFIG, height, length };
      const layout = getDeskLayout(config);
      assert.equal(
        layout.pedestal.top,
        layout.tabletop.bottom,
        `gap at length ${length}, height ${height}`,
      );
    }
  }
});

test('the PC tower rests on the floor in every placement', () => {
  for (const pc of ['right', 'left', 'under']) {
    const layout = getPcLayout({ ...DEFAULT_CONFIG, pc });
    assert.equal(layout.bottom, 0, `PC floats when placed ${pc}`);
  }
});

test('the under-desk PC fits below the tabletop without intersecting it', () => {
  const desk = getDeskLayout(DEFAULT_CONFIG);
  const pc = getPcLayout({ ...DEFAULT_CONFIG, pc: 'under' });
  assert.ok(
    pc.top <= desk.tabletop.bottom,
    `PC top ${pc.top} intersects tabletop underside ${desk.tabletop.bottom}`,
  );
});

test('side-mounted PCs sit beside the tabletop edge, not inside it', () => {
  const desk = getDeskLayout(DEFAULT_CONFIG);
  for (const [pc, sign] of [['right', 1], ['left', -1]]) {
    const layout = getPcLayout({ ...DEFAULT_CONFIG, pc });
    assert.equal(Math.sign(layout.x), sign);
    assert.ok(Math.abs(layout.x) > desk.tabletop.width / 2);
  }
});

test('the GLB desk scales to the selected outer dimensions', () => {
  const transform = getDeskModelTransform(DEFAULT_CONFIG);

  assert.ok(near(transform.scale.x, 1.4 / DESK_MODEL.width));
  assert.ok(near(transform.scale.y, 0.73 / DESK_MODEL.height));
  assert.ok(near(transform.scale.z, 0.6 / DESK_MODEL.depth));
});

test('the scaled tabletop keeps the official 3.6 cm thickness at every height', () => {
  for (const height of [70, 73, 75]) {
    const transform = getDeskModelTransform({ ...DEFAULT_CONFIG, height });
    const worldThickness =
      DESK_MODEL.tabletopThickness * transform.tabletop.scaleY * transform.scale.y;
    const worldTop =
      (transform.tabletop.y +
        (DESK_MODEL.tabletopThickness * transform.tabletop.scaleY) / 2) *
      transform.scale.y;

    assert.ok(near(worldThickness, 0.036), `thickness at ${height} cm`);
    assert.ok(near(worldTop, height / 100), `top surface at ${height} cm`);
  }
});

test('visible drawers fill the cabinet evenly for 5, 4 and 3 drawers', () => {
  for (const count of [5, 4, 3]) {
    const slots = Array.from({ length: DESK_MODEL.drawerSlots }, (_, index) =>
      getDrawerSlot(index, count),
    );
    const visible = slots.filter((slot) => slot.visible);

    assert.equal(visible.length, count, `visible drawers for ${count}`);

    const first = slots[0];
    const last = slots[count - 1];
    assert.ok(
      first.y - (DESK_MODEL.drawerHeight * first.scaleY) / 2 >=
        DESK_MODEL.drawerBottom - 1e-9,
      `bottom drawer overflows for ${count}`,
    );
    assert.ok(
      last.y + (DESK_MODEL.drawerHeight * last.scaleY) / 2 <=
        DESK_MODEL.drawerTop + 1e-9,
      `top drawer overflows for ${count}`,
    );

    for (let index = 1; index < count; index += 1) {
      const previous = slots[index - 1];
      const current = slots[index];
      assert.ok(
        current.y - (DESK_MODEL.drawerHeight * current.scaleY) / 2 >
          previous.y + (DESK_MODEL.drawerHeight * previous.scaleY) / 2 - 1e-9,
        `drawers overlap for ${count}`,
      );
    }

    assert.ok(slots[0].openZ > DESK_MODEL.drawerClosedZ);
    assert.ok(slots[0].openZ > slots[count - 1].openZ);
  }
});

test('drawers beyond the selected count are hidden', () => {
  for (const count of [4, 3]) {
    const hidden = Array.from({ length: DESK_MODEL.drawerSlots }, (_, index) =>
      getDrawerSlot(index, count),
    ).filter((slot) => !slot.visible);

    assert.equal(hidden.length, DESK_MODEL.drawerSlots - count);
  }
});
