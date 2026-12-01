import test from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_CONFIG } from '../src/config.js';
import { getDeskDimensions, getMonitorLayout } from '../src/three/layout.js';
import { getScreenArt, getScreenTexture } from '../src/three/materials.js';
import { withFakeCanvas } from './helpers/fake-canvas.js';

const near = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance;

test('the main monitor is landscape gaming while extra monitors are portrait', () => {
  const monitors = getMonitorLayout({ ...DEFAULT_CONFIG, monitors: 3 });

  assert.equal(monitors.length, 3);
  assert.equal(monitors.filter((monitor) => monitor.primary).length, 1);
  assert.equal(monitors.filter((monitor) => monitor.portrait).length, 2);

  assert.ok(monitors[0].width > monitors[0].height, 'main monitor must be landscape');
  for (const monitor of monitors.slice(1)) {
    assert.ok(monitor.height > monitor.width, 'extra monitor must be portrait');
  }
});

test('every monitor fits the desk and rests on it at 1, 2 and 3 monitors', () => {
  for (const length of [140, 200, 240]) {
    for (const monitors of [1, 2, 3]) {
      const config = { ...DEFAULT_CONFIG, length, monitors };
      const dims = getDeskDimensions(config);
      const layout = getMonitorLayout(config);

      assert.equal(layout.length, monitors);

      const left = Math.min(...layout.map((item) => item.x - item.width / 2));
      const right = Math.max(...layout.map((item) => item.x + item.width / 2));
      assert.ok(left >= -dims.width / 2, `left monitor overflows at ${length}/${monitors}`);
      assert.ok(right <= dims.width / 2, `right monitor overflows at ${length}/${monitors}`);

      for (const item of layout) {
        assert.ok(near(item.bottom, dims.height + 0.21), 'stand must land on the desk');
      }
    }
  }
});

test('gaming screen art matches each orientation and keeps a night variant', () => {
  const landscape = getScreenArt(true, false);
  const portrait = getScreenArt(false, false);

  assert.ok(near(landscape.width / landscape.height, 16 / 9));
  assert.ok(near(portrait.width / portrait.height, 9 / 16));
  assert.notEqual(landscape.key, portrait.key);
  assert.notEqual(getScreenArt(true, true).key, landscape.key);
  assert.notEqual(getScreenArt(false, true).key, portrait.key);
});

test('gaming textures paint a landscape HUD and a vertical HUD', () => {
  withFakeCanvas((canvases) => {
    const landscape = getScreenTexture(false, true);
    const portrait = getScreenTexture(false, false);

    assert.equal(landscape.image.width, 1024);
    assert.equal(landscape.image.height, 576);
    assert.equal(portrait.image.width, 576);
    assert.equal(portrait.image.height, 1024);

    const paintedText = (canvas) =>
      canvas.calls.filter((call) => call.name === 'fillText').map((call) => call.args[0]);
    const landscapeText = paintedText(canvases[0]);
    const portraitText = paintedText(canvases[1]);

    assert.ok(landscapeText.includes('144 FPS'), 'main screen shows an FPS counter');
    assert.ok(landscapeText.includes('صحة'), 'main screen shows a health HUD');
    assert.ok(
      portraitText.includes('شاشة عمودية • 144 FPS'),
      'extra screen shows the vertical HUD',
    );
  });
});
