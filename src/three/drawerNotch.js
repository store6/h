import * as THREE from 'three';

/**
 * Drawer front with a recessed handle notch carved into its top edge, matching
 * the supplied dresser GLB (white-dresser-3d.glb). The notch sits on one side
 * of the top edge so consecutive drawers alternate (left, right, left, ...).
 */
export function createNotchedDrawerFront({ width, height, thickness, side }) {
  const halfW = width / 2;
  const halfH = height / 2;
  // Dip depth scaled from the dresser (2.6 cm on a 28 cm tall front).
  const dipDepth = Math.min(height * 0.12, 0.026 * (height / 0.28));
  const topY = halfH;
  const lowY = halfH - dipDepth;
  const bevel = Math.min(0.0012, width / 20, height / 20, thickness / 6);

  const shape = new THREE.Shape();
  shape.moveTo(-halfW, -halfH);
  shape.lineTo(halfW, -halfH);

  if (side === 'left') {
    shape.lineTo(halfW, topY);
    shape.lineTo(-halfW * 0.14, topY);
    shape.bezierCurveTo(-halfW * 0.24, topY, -halfW * 0.28, lowY, -halfW * 0.4, lowY);
    shape.lineTo(-halfW, lowY);
  } else {
    shape.lineTo(halfW, lowY);
    shape.lineTo(halfW * 0.4, lowY);
    shape.bezierCurveTo(halfW * 0.28, lowY, halfW * 0.24, topY, halfW * 0.14, topY);
    shape.lineTo(-halfW, topY);
  }
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 12,
    steps: 1,
  });
  geometry.translate(0, 0, -(thickness - bevel * 2) / 2);
  geometry.computeVertexNormals();

  // Recessed strip behind the notch to give the interior shadow depth.
  const recessWidth = width * 0.42;
  const recessHeight = dipDepth + 0.012;
  const recessGeometry = new THREE.BoxGeometry(recessWidth, recessHeight, 0.0012);
  const recessX = side === 'left' ? -halfW * 0.62 : halfW * 0.62;
  const recessY = halfH - dipDepth / 2 - 0.006;
  const recessPosition = new THREE.Vector3(recessX, recessY, thickness / 2 - 0.006);

  // Dark shadow plane sitting inside the notch so the recess reads as a real
  // cavity rather than a flat cut.
  const shadowWidth = width * 0.46;
  const shadowHeight = dipDepth + 0.018;
  const shadowGeometry = new THREE.PlaneGeometry(shadowWidth, shadowHeight);
  const shadowX = side === 'left' ? -halfW * 0.6 : halfW * 0.6;
  const shadowY = halfH - dipDepth / 2 - 0.004;
  const shadowPosition = new THREE.Vector3(shadowX, shadowY, thickness / 2 - 0.002);

  return {
    panel: { geometry },
    recess: { geometry: recessGeometry, position: recessPosition },
    shadow: { geometry: shadowGeometry, position: shadowPosition },
  };
}
