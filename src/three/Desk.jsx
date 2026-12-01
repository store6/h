import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  COLUMN_COLOR_OPTIONS,
  DRAWER_COLOR_OPTIONS,
  SURFACE_OPTIONS,
  findById,
} from '../config.js';
import { buildDeskModel, stepDrawerPosition } from './buildDeskModel.js';
import { getDeskLayout, getDeskModelTransform } from './layout.js';
import { getSurfaceTexture } from './materials.js';

const MODEL_URL = `${import.meta.env.BASE_URL}models/modern-office-desk.glb`;

export default function Desk({ config, drawersOpen = false }) {
  const { scene } = useGLTF(MODEL_URL);
  const { tabletop } = getDeskLayout(config);

  const surface = findById(SURFACE_OPTIONS, config.surface) ?? SURFACE_OPTIONS[0];
  const drawerColor =
    findById(DRAWER_COLOR_OPTIONS, config.drawerColor) ?? DRAWER_COLOR_OPTIONS[0];
  const columnColor =
    findById(COLUMN_COLOR_OPTIONS, config.columnColor) ?? COLUMN_COLOR_OPTIONS[0];

  const surfaceTexture = useMemo(
    () => getSurfaceTexture(surface.color, surface.finish),
    [surface.color, surface.finish],
  );

  const transform = useMemo(
    () => getDeskModelTransform(config),
    [config.length, config.depth, config.height, config.thickness],
  );

  const model = useMemo(
    () => buildDeskModel(scene, config, transform, surfaceTexture, drawerColor),
    [scene, config.drawerCount, config.handles, transform, surfaceTexture, drawerColor],
  );

  useEffect(
    () => () => {
      for (const disposable of model.disposables) disposable.dispose();
    },
    [model],
  );

  useFrame((_, delta) => {
    const alpha = 1 - Math.exp(-6.5 * Math.min(delta, 0.1));
    for (const drawer of model.drawers) {
      const target = drawersOpen ? drawer.openZ : drawer.closedZ;
      drawer.group.position.z = stepDrawerPosition(
        drawer.group.position.z,
        target,
        alpha,
      );
    }
  });

  const hasColumn = config.addons.includes('column');
  const hasBridge = config.addons.includes('cable-bridge');

  return (
    <group>
      <primitive object={model.root} />

      {hasColumn && (
        <group>
          <mesh
            castShadow
            position={[0, tabletop.bottom / 2, -tabletop.depth / 2 + 0.11]}
          >
            <cylinderGeometry args={[0.03, 0.03, tabletop.bottom, 32]} />
            <meshStandardMaterial
              color={columnColor.color}
              roughness={0.38}
              metalness={0.35}
            />
          </mesh>
        </group>
      )}

      {hasBridge && (
        <group>
          <mesh castShadow position={[0, tabletop.bottom - 0.11, -tabletop.depth / 2 + 0.1]}>
            <boxGeometry args={[Math.max(0.5, tabletop.width - 0.55), 0.035, 0.13]} />
            <meshStandardMaterial
              color={drawerColor.color}
              roughness={0.5}
              metalness={0.25}
            />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              castShadow
              position={[
                side * (tabletop.width / 2 - 0.36),
                tabletop.bottom - 0.055,
                -tabletop.depth / 2 + 0.1,
              ]}
            >
              <boxGeometry args={[0.03, 0.11, 0.13]} />
              <meshStandardMaterial
                color={drawerColor.color}
                roughness={0.5}
                metalness={0.25}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

useGLTF.preload(MODEL_URL);
