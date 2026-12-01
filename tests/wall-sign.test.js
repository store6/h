import test from 'node:test';
import assert from 'node:assert/strict';

import { withFakeCanvas } from './helpers/fake-canvas.js';
import { getWallSignTexture } from '../src/three/materials.js';

test('the wall sign paints the Harfa wordmark on a transparent canvas', () => {
  withFakeCanvas((canvases) => {
    const texture = getWallSignTexture('#4b3a2b');
    const canvas = canvases[0];

    assert.equal(canvas.width, 1024);
    assert.equal(canvas.height, 512);
    assert.equal(texture.image, canvas);

    const paintedText = canvas.calls
      .filter((call) => call.name === 'fillText')
      .map((call) => call.args[0]);

    assert.deepEqual(paintedText, ['حرفة']);
  });
});
