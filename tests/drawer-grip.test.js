import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { DEFAULT_CONFIG, DRAWER_COLOR_OPTIONS, findById } from '../src/config.js';
import { buildDeskModel } from '../src/three/buildDeskModel.js';
import {
  DRAWER_GRIP,
  createGripContactShadowMaterial,
  createIntegratedDrawerFront,
} from '../src/three/drawerGrip.js';
import { getDeskModelTransform } from '../src/three/layout.js';

const PANEL = { width: 0.3504, height: 0.1314, thickness: 0.0204 };

function makeSourceScene() {
  const root = new THREE.Group();
  root.name = 'Modern_Office_Desk';

  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
  tabletop.name = 'Tabletop';
  root.add(tabletop);

  for (const cabinetName of ['Left_Cabinet', 'Right_Cabinet']) {
    const cabinet = new THREE.Group();
    cabinet.name = cabinetName;
    root.add(cabinet);
    cabinet.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()));

    for (let index = 0; index < 5; index += 1) {
      const drawer = new THREE.Group();
      drawer.position.y = 0.1 + index * 0.12;

      const front = new THREE.Group();
      front.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()));

      drawer.add(front, new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()));
      cabinet.add(drawer);
    }
  }

  return root;
}

function buildWith(handles) {
  const config = { ...DEFAULT_CONFIG, handles };
  const { root } = buildDeskModel(
    makeSourceScene(),
    config,
    getDeskModelTransform(config),
    new THREE.Texture(),
    findById(DRAWER_COLOR_OPTIONS, config.drawerColor),
  );
  return root;
}

function drawerFronts(root) {
  const fronts = [];
  for (const cabinetName of ['Left_Cabinet', 'Right_Cabinet']) {
    for (const drawer of root.getObjectByName(cabinetName).children) {
      if (drawer.isMesh || drawer.children.length < 2) continue;
      fronts.push(drawer.children[0]);
    }
  }
  return fronts;
}

test('integrated grip is a real routed opening with photo proportions', () => {
  const { panel, shadow, contact } = createIntegratedDrawerFront(PANEL);
  panel.geometry.computeBoundingBox();
  const size = panel.geometry.boundingBox.getSize(new THREE.Vector3());

  assert.ok(Math.abs(size.x - PANEL.width) < 1e-6);
  assert.ok(Math.abs(size.y - PANEL.height) < 1e-6);
  assert.ok(Math.abs(size.z - PANEL.thickness) < 1e-6);

  assert.equal(panel.openingWidth, PANEL.width * DRAWER_GRIP.widthRatio);
  assert.equal(panel.openingHeight, DRAWER_GRIP.openingHeight);

  const mesh = new THREE.Mesh(panel.geometry);
  const forward = new THREE.Vector3(0, 0, -1);
  const throughGrip = new THREE.Raycaster(
    new THREE.Vector3(0, panel.centerY, PANEL.thickness),
    forward,
  );
  assert.equal(throughGrip.intersectObject(mesh).length, 0, 'the grip must be an open cut');

  const solidFace = new THREE.Raycaster(
    new THREE.Vector3(PANEL.width * 0.4, 0, PANEL.thickness),
    forward,
  );
  assert.ok(solidFace.intersectObject(mesh).length > 0, 'the rest of the front stays solid');

  assert.equal(shadow.position.x, 0);
  assert.equal(shadow.position.y, panel.centerY);

  assert.ok(contact, 'a soft contact shadow sits under the routed lip');
  const contactMaterial = createGripContactShadowMaterial();
  assert.equal(contactMaterial.transparent, true);
  assert.equal(contactMaterial.depthWrite, false);
  contactMaterial.dispose();
});

test('dresser handles replace the GLB front with the notched panel', () => {
  const root = buildWith('dresser');
  const fronts = drawerFronts(root);
  assert.equal(fronts.length, 10);

  for (const front of fronts) {
    const notched = front.children.find((child) => child.name === 'Notched_Drawer_Front');
    assert.ok(notched, 'each drawer front gets the notched panel');
    assert.equal(front.children.length, 1, 'the original front is replaced');
  }
});

test('hidden handles keep the original GLB drawer front', () => {
  const root = buildWith('hidden');
  const fronts = drawerFronts(root);
  assert.equal(fronts.length, 10);

  for (const front of fronts) {
    assert.equal(
      front.children.some((child) => child.name === 'Notched_Drawer_Front'),
      false,
    );
    assert.ok(front.children.length >= 1);
  }
});
