import { disposeTextureCache } from '../../src/three/materials.js';

/**
 * Swap in a canvas recorder so pure texture builders can run under Node.
 * Every 2D call is captured per canvas for assertions.
 */
export function withFakeCanvas(run) {
  const originalDocument = globalThis.document;
  const canvases = [];
  globalThis.document = {
    createElement() {
      const calls = [];
      const context = new Proxy(
        {},
        {
          get(target, property) {
            if (property === 'createLinearGradient') {
              return () => ({ addColorStop() {} });
            }
            if (property in target) return target[property];
            return (...args) => calls.push({ name: property, args });
          },
          set(target, property, value) {
            target[property] = value;
            return true;
          },
        },
      );
      const canvas = {
        width: 0,
        height: 0,
        getContext: () => context,
        calls,
      };
      canvases.push(canvas);
      return canvas;
    },
  };
  try {
    return run(canvases);
  } finally {
    globalThis.document = originalDocument;
    disposeTextureCache();
  }
}
