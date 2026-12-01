import * as THREE from 'three';

/**
 * Integrated finger-grip proportions taken from the supplied reference photo:
 * a thin horizontal recess routed near the top edge of every drawer front,
 * spanning most of its width, with no separate metal bar.
 */
export const DRAWER_GRIP = Object.freeze({
  /** Opening width as a share of the drawer-front width. */
  widthRatio: 0.86,
  /** Visible opening height, metres. */
  openingHeight: 0.007,
  /** Distance from the drawer-front top edge to the opening, metres. */
  topOffset: 0.007,
  /** How far behind the front face the shadow floor sits, metres. */
  shadowDepth: 0.01,
  /** Corner radius of the routed opening, metres. */
  endRadius: 0.0015,
  /** Edge bevel, matching the soft GLB drawer-front edges, metres. */
  edgeBevel: 0.0012,
  /** Contact shadow under the routed lip, as a share of black. */
  contactShadow: 0.3,
});

/**
 * Soft ambient shadow just under the grip, the depth cue the reference photo
 * shows where the routed lip overhangs the drawer face. Pure shader so it
 * works without canvas textures and stays colour-neutral on every finish.
 */
export function createGripContactShadowMaterial(alpha = DRAWER_GRIP.contactShadow) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uAlpha: { value: alpha } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uAlpha;
      varying vec2 vUv;
      void main() {
        float falloff = pow(1.0 - vUv.y, 1.7);
        gl_FragColor = vec4(0.0, 0.0, 0.0, falloff * uAlpha);
      }
    `,
  });
}

function traceRoundedRect(target, width, height, radius, centerX = 0, centerY = 0) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const left = centerX - width / 2;
  const right = centerX + width / 2;
  const bottom = centerY - height / 2;
  const top = centerY + height / 2;

  target.moveTo(left + r, bottom);
  target.lineTo(right - r, bottom);
  if (r > 0) target.quadraticCurveTo(right, bottom, right, bottom + r);
  target.lineTo(right, top - r);
  if (r > 0) target.quadraticCurveTo(right, top, right - r, top);
  target.lineTo(left + r, top);
  if (r > 0) target.quadraticCurveTo(left, top, left, top - r);
  target.lineTo(left, bottom + r);
  if (r > 0) target.quadraticCurveTo(left, bottom, left + r, bottom);
  target.closePath();
  return target;
}

function createFrontShape({ width, height, thickness }) {
  const bevel = Math.min(
    DRAWER_GRIP.edgeBevel,
    width / 20,
    height / 20,
    thickness / 6,
  );

  const shape = traceRoundedRect(
    new THREE.Shape(),
    width - bevel * 2,
    height - bevel * 2,
    Math.min(DRAWER_GRIP.endRadius, height / 8),
  );

  return { shape, bevel };
}

function extrudeFront(shape, thickness, bevel) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6,
    steps: 1,
  });
  geometry.translate(0, 0, -(thickness - bevel * 2) / 2);
  geometry.computeVertexNormals();
  return geometry;
}

export function createPlainDrawerFront({ width, height, thickness }) {
  const { shape, bevel } = createFrontShape({ width, height, thickness });
  return { panel: { geometry: extrudeFront(shape, thickness, bevel) } };
}

export function createIntegratedDrawerFront({ width, height, thickness }) {
  const openingWidth = width * DRAWER_GRIP.widthRatio;
  const openingHeight = Math.min(
    DRAWER_GRIP.openingHeight,
    Math.max(0.002, height * 0.12),
  );
  const topOffset = Math.min(
    DRAWER_GRIP.topOffset,
    Math.max(0.002, height * 0.1),
  );
  const centerY = height / 2 - topOffset - openingHeight / 2;
  const { shape, bevel } = createFrontShape({ width, height, thickness });

  const hole = traceRoundedRect(
    new THREE.Path(),
    openingWidth + bevel * 2,
    openingHeight + bevel * 2,
    Math.min(DRAWER_GRIP.endRadius, openingHeight / 2),
    0,
    centerY,
  );
  shape.holes.push(hole);

  const geometry = extrudeFront(shape, thickness, bevel);

  const shadowDepth = Math.min(DRAWER_GRIP.shadowDepth, thickness * 0.8);
  const shadowGeometry = new THREE.BoxGeometry(
    openingWidth + 0.024,
    openingHeight + 0.014,
    0.0012,
  );

  const contactHeight = openingHeight * 1.25;
  const contactGeometry = new THREE.PlaneGeometry(openingWidth + 0.008, contactHeight);

  return {
    panel: { geometry, openingWidth, openingHeight, centerY },
    shadow: {
      geometry: shadowGeometry,
      position: new THREE.Vector3(0, centerY, thickness / 2 - shadowDepth),
    },
    contact: {
      geometry: contactGeometry,
      position: new THREE.Vector3(
        0,
        centerY - openingHeight / 2 - contactHeight / 2 + 0.0012,
        thickness / 2 + 0.0004,
      ),
    },
  };
}
