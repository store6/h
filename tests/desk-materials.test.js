import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { DEFAULT_CONFIG, DRAWER_COLOR_OPTIONS, findById } from '../src/config.js';
import { buildDeskModel, stepDrawerPosition } from '../src/three/buildDeskModel.js';
import { getDeskModelTransform } from '../src/three/layout.js';

function makeSourceScene() {
  const root = new THREE.Group();
  root.name = 'Modern_Office_Desk';
  // The GLB reuses one material across repeated drawer parts, so the fake
  // scene must do the same for cutout identity detection to be meaningful.
  const sharedFrontMaterial = new THREE.MeshStandardMaterial();
  const sharedCutoutMaterial = new THREE.MeshStandardMaterial();

  const tabletop = new THREE.Mesh(
    new THREE.BoxGeometry(),
    new THREE.MeshStandardMaterial(),
  );
  tabletop.name = 'Tabletop';
  root.add(tabletop);

  for (const cabinetName of ['Left_Cabinet', 'Right_Cabinet']) {
    const cabinet = new THREE.Group();
    cabinet.name = cabinetName;
    root.add(cabinet);

    cabinet.add(
      new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()),
    );

    for (let index = 0; index < 5; index += 1) {
      const drawer = new THREE.Group();
      drawer.position.y = 0.1 + index * 0.12;

      const front = new THREE.Group();
      front.add(new THREE.Mesh(new THREE.BoxGeometry(), sharedFrontMaterial));
      front.add(new THREE.Mesh(new THREE.BoxGeometry(), sharedCutoutMaterial));

      const interior = new THREE.Mesh(
        new THREE.BoxGeometry(),
        new THREE.MeshStandardMaterial(),
      );
      interior.name = `Drawer_Interior_${index}`;

      drawer.add(front, interior);
      cabinet.add(drawer);
    }
  }

  return root;
}

test('drawer interiors and handle inserts use the selected ARAK colour, with no black accent', () => {
  const drawerColor = findById(DRAWER_COLOR_OPTIONS, '2500-10');
  const config = {
    ...DEFAULT_CONFIG,
    drawerColor: '2500-10',
    drawerCount: 5,
    handles: 'hidden',
  };
  const transform = getDeskModelTransform(config);

  const { root } = buildDeskModel(
    makeSourceScene(),
    config,
    transform,
    new THREE.Texture(),
    drawerColor,
  );

  const expected = new THREE.Color(drawerColor.color).getHexString();
  const interiors = [];
  root.traverse((child) => {
    if (child.name.startsWith('Drawer_Interior_')) interiors.push(child);
  });

  assert.equal(interiors.length, 10, 'expected five interiors in each cabinet');

  for (const interior of interiors) {
    assert.equal(
      interior.material.color.getHexString(),
      expected,
      'interior must follow the selected ARAK drawer colour',
    );
  }

  const cutout = root.getObjectByName('Left_Cabinet').children.at(-1).children[0].children[1];
  assert.equal(
    cutout.material.color.getHexString(),
    expected,
    'the dark handle insert must not appear as a black accent',
  );
});

test('drawer motion snaps to its target so closing restores the exact frame', () => {
  assert.equal(stepDrawerPosition(0.3190004, 0.319, 0.5), 0.319);
  assert.equal(stepDrawerPosition(0.45, 0.319, 1), 0.319);
  assert.ok(stepDrawerPosition(0.45, 0.319, 0.1) < 0.45);
});
