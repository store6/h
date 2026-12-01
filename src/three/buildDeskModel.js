import * as THREE from 'three';
import { createNotchedDrawerFront } from './drawerNotch.js';
import { DESK_MODEL, getDrawerSlot } from './layout.js';

const CABINET_NAMES = ['Left_Cabinet', 'Right_Cabinet'];

/**
 * Clone the cached GLB so per-render material edits never leak into the
 * shared Three.js cache. Colours come from the existing ARAK catalogue.
 */
export function buildDeskModel(gltfScene, config, transform, surfaceTexture, drawerColor) {
  const root = gltfScene.clone(true);
  const disposables = [];

  function makeMaterial(options) {
    const material = new THREE.MeshStandardMaterial(options);
    disposables.push(material);
    return material;
  }

  const surfaceMaterial = makeMaterial({
    map: surfaceTexture,
    color: '#ffffff',
    roughness: 0.52,
    metalness: 0.04,
  });
  const cabinetMaterial = makeMaterial({
    color: drawerColor.color,
    roughness: 0.58,
    metalness: drawerColor.id === '593-3' ? 0.12 : 0.04,
  });
  const recessMaterial = makeMaterial({
    color: new THREE.Color(drawerColor.color).multiplyScalar(0.72),
    roughness: 0.9,
    metalness: 0,
  });

  root.scale.copy(transform.scale);

  const tabletop = root.getObjectByName('Tabletop');
  if (tabletop) {
    tabletop.material = surfaceMaterial;
    tabletop.scale.y = transform.tabletop.scaleY;
    tabletop.position.y = transform.tabletop.y;
  }

  const drawers = [];

  for (const cabinetName of CABINET_NAMES) {
    const cabinet = root.getObjectByName(cabinetName);
    if (!cabinet) continue;

    const groups = cabinet.children
      .filter((child) => !child.isMesh && child.children.length >= 2)
      .sort((a, b) => a.position.y - b.position.y);

    if (groups.length === 0) continue;

    cabinet.traverse((child) => {
      if (!child.isMesh) return;
      child.material = cabinetMaterial;
    });

    let visibleIndex = 0;
    groups.forEach((group, index) => {
      const slot = getDrawerSlot(index, config.drawerCount);
      group.visible = slot.visible;
      group.position.y = slot.y;
      group.scale.y = slot.scaleY;

      if (!slot.visible) return;

      drawers.push({
        group,
        closedZ: DESK_MODEL.drawerClosedZ,
        openZ: slot.openZ,
      });

      const frontGroup = group.children[0];
      if (!frontGroup) return;

      if (config.handles === 'dresser') {
        const source = frontGroup.children.find((child) => child.isMesh);
        if (!source?.geometry) return;
        source.geometry.computeBoundingBox();
        const size = source.geometry.boundingBox
          .getSize(new THREE.Vector3())
          .multiply(source.scale);

        const side = visibleIndex % 2 === 0 ? 'left' : 'right';
        const { panel, recess } = createNotchedDrawerFront({
          width: size.x,
          height: size.y,
          thickness: size.z,
          side,
        });

        const front = new THREE.Mesh(panel.geometry, cabinetMaterial);
        front.name = 'Notched_Drawer_Front';
        front.position.copy(source.position);
        front.rotation.copy(source.rotation);
        front.castShadow = true;
        front.receiveShadow = true;

        const recessMesh = new THREE.Mesh(recess.geometry, recessMaterial);
        recessMesh.name = 'Drawer_Notch_Recess';
        recessMesh.position.copy(recess.position);
        front.add(recessMesh);

        for (const child of [...frontGroup.children]) {
          frontGroup.remove(child);
        }
        frontGroup.add(front);

        disposables.push(panel.geometry, recess.geometry);
        visibleIndex += 1;
      } else {
        // 'hidden' (مخفية): keep the original GLB front, but add a very
        // light shadow inside the built-in handle slot so it reads as a
        // recess rather than a flat painted stripe.
        const source = frontGroup.children.find((child) => child.isMesh);
        if (source?.geometry) {
          source.geometry.computeBoundingBox();
          const size = source.geometry.boundingBox
            .getSize(new THREE.Vector3())
            .multiply(source.scale);
          const slotShadow = new THREE.Mesh(
            new THREE.PlaneGeometry(size.x * 0.38, size.y * 0.16),
            new THREE.MeshBasicMaterial({
              color: 0x000000,
              transparent: true,
              opacity: 0.2,
              depthWrite: false,
            }),
          );
          slotShadow.name = 'Hidden_Handle_Shadow';
          slotShadow.position.set(0, size.y * 0.4, -0.004);
          slotShadow.renderOrder = 1;
          frontGroup.add(slotShadow);
          disposables.push(slotShadow.geometry, slotShadow.material);
        }
      }
    });
  }

  return { root, drawers, disposables };
}

/** Damped drawer movement that snaps to the target once it is visually there. */
export function stepDrawerPosition(current, target, alpha) {
  const next = current + (target - current) * alpha;
  return Math.abs(target - next) < 0.01 ? target : next;
}
