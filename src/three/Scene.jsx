import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { WALL_COLOR_OPTIONS, findById } from '../config.js';
import Desk from './Desk.jsx';
import Setup from './Setup.jsx';
import { getDeskDimensions } from './layout.js';
import { getPlasterTexture, getWallSignTexture } from './materials.js';

const CAMERA_PRESETS = {
  perspective: [1.95, 1.6, 3.6],
  front: [0, 1.42, 4.25],
  side: [3.45, 2.05, 3.25],
  top: [0.001, 3.9, 1.15],
};

function CameraRig({ view }) {
  const { camera, controls } = useThree();
  const animating = useRef(true);
  const presets = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(CAMERA_PRESETS).map(([key, position]) => [
          key,
          new THREE.Vector3(...position),
        ]),
      ),
    [],
  );
  const lookAt = useMemo(() => new THREE.Vector3(0, 0.82, 0), []);
  const goalPosition = presets[view] ?? presets.perspective;

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    animating.current = true;
    if (!reducedMotion) return;
    camera.position.copy(goalPosition);
    if (controls?.target) {
      controls.target.copy(lookAt);
      controls.update();
    }
    animating.current = false;
  }, [view, camera, controls, goalPosition, lookAt, reducedMotion]);

  useFrame((_, delta) => {
    if (!animating.current || reducedMotion) return;
    const alpha = 1 - Math.exp(-4.2 * Math.min(delta, 0.1));
    camera.position.lerp(goalPosition, alpha);

    if (controls?.target) {
      controls.target.lerp(lookAt, alpha);
      controls.update();
    }

    if (camera.position.distanceTo(goalPosition) < 0.012) {
      camera.position.copy(goalPosition);
      animating.current = false;
    }
  });

  return null;
}

function Lighting({ night }) {
  return (
    <>
      <ambientLight intensity={night ? 0.5 : 0.72} color={night ? '#c8ac94' : '#fff9f0'} />
      <hemisphereLight
        args={[
          night ? '#8d7766' : '#fffaf3',
          night ? '#3d312a' : '#c9c0b3',
          night ? 0.55 : 0.8,
        ]}
      />
      <directionalLight
        position={[-3.2, 4.4, 3.4]}
        intensity={night ? 0.95 : 1.75}
        color={night ? '#e0b184' : '#fff3e3'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-2}
        shadow-bias={-0.0005}
        shadow-normalBias={0.018}
      />
      <directionalLight
        position={[3.4, 2.2, 2.6]}
        intensity={night ? 0.42 : 0.62}
        color={night ? '#9db4c5' : '#eee4d6'}
      />
      <pointLight
        position={[0, 2.4, -0.6]}
        intensity={night ? 2.4 : 0.7}
        distance={5}
        decay={2}
        color={night ? '#c98956' : '#f5ead9'}
      />
    </>
  );
}

function Room({ config }) {
  const wall = findById(WALL_COLOR_OPTIONS, config.wallColor) ?? WALL_COLOR_OPTIONS[0];
  const wallTexture = useMemo(
    () => getPlasterTexture(wall.color, wall.id),
    [wall.color, wall.id],
  );
  const floorTexture = useMemo(
    () => getPlasterTexture('#d8cfc0', 'floor'),
    [],
  );

  const signColor =
    new THREE.Color(wall.color).getHSL({}).l > 0.5 ? '#4b3a2b' : '#dcc9b0';
  const signTexture = useMemo(
    () => getWallSignTexture(signColor),
    [signColor],
  );

  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.008, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial map={floorTexture} color="#ffffff" roughness={0.92} />
      </mesh>

      <mesh receiveShadow position={[0, 2, -1.18]}>
        <planeGeometry args={[8, 4]} />
        <meshStandardMaterial map={wallTexture} color="#ffffff" roughness={0.95} />
      </mesh>

      <mesh position={[0, 2.25, config.wallSlats ? -1.05 : -1.17]}>
        <planeGeometry args={[1.35, 0.675]} />
        <meshBasicMaterial
          map={signTexture}
          transparent
          opacity={0.92}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>

      <mesh receiveShadow position={[-3.1, 2, 0.4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[4, 4]} />
        <meshStandardMaterial map={wallTexture} color="#ffffff" roughness={0.95} />
      </mesh>

      {config.wallSlats && (
        <group>
          {Array.from({ length: 15 }, (_, index) => (
            <mesh
              key={index}
              castShadow
              receiveShadow
              position={[-1.75 + index * 0.25, 1.7, -1.1]}
            >
              <boxGeometry args={[0.13, 3.35, 0.075]} />
              <meshStandardMaterial color="#6b5744" roughness={0.72} />
            </mesh>
          ))}
        </group>
      )}

      <mesh receiveShadow position={[0, 0.055, -1.14]}>
        <boxGeometry args={[8, 0.11, 0.09]} />
        <meshStandardMaterial color="#c3b8a8" roughness={0.8} />
      </mesh>
    </group>
  );
}

function SceneContents({ config, cameraView, drawersOpen, autoRotate }) {
  const dims = getDeskDimensions(config);
  return (
    <>
      <color attach="background" args={['#E4DFD5']} />
      <fog attach="fog" args={['#E4DFD5', 6, 12]} />
      <Lighting night={config.lighting === 'night-rgb'} />
      <Room config={config} />
      <Suspense fallback={null}>
        <Desk config={config} drawersOpen={drawersOpen} />
      </Suspense>
      <Setup config={config} />
      <ContactShadows
        position={[0, 0.004, 0]}
        scale={Math.max(5, dims.width + 3)}
        opacity={0.24}
        blur={2.6}
        far={2}
        resolution={512}
        color="#756a5d"
      />
      <CameraRig view={cameraView} />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        autoRotate={autoRotate}
        autoRotateSpeed={1.8}
        minDistance={2.2}
        maxDistance={6.5}
        maxPolarAngle={Math.PI / 2.05}
        target={[0, 0.82, 0]}
      />
    </>
  );
}

/** R3F Canvas with a DOM fallback when WebGL is unavailable. */
export default function SceneCanvas({
  config,
  cameraView,
  drawersOpen = false,
  autoRotate = false,
}) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      style={{ touchAction: 'none' }}
      camera={{ position: [1.95, 1.6, 3.6], fov: 38, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: false }}
      fallback={
        <div className="scene-fallback" role="status">
          المعاينة ثلاثية الأبعاد غير متاحة على هذا الجهاز. يمكنك متابعة التخصيص والطلب من المتجر.
        </div>
      }
    >
      <SceneContents
        config={config}
        cameraView={cameraView}
        drawersOpen={drawersOpen}
        autoRotate={autoRotate}
      />
    </Canvas>
  );
}
