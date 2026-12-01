import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PC_COLOR_OPTIONS, findById } from '../config.js';
import { getDeskDimensions, getMonitorLayout, getPcLayout } from './layout.js';
import { getScreenTexture } from './materials.js';

function Monitor({ x, y, z, width, height, texture, night, primary }) {
  const bezel = primary ? 0.018 : 0.022;
  const baseWidth = Math.min(0.32, width * 0.6);
  return (
    <group position={[x, y, z]}>
      <mesh castShadow>
        <boxGeometry args={[width + bezel * 2, height + bezel * 2, 0.045]} />
        <meshStandardMaterial color="#2f2a25" roughness={0.42} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.024]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, -height / 2 - bezel / 2, 0.026]}>
        <boxGeometry args={[width * 0.94, 0.006, 0.01]} />
        <meshBasicMaterial
          color={night ? '#c87e4a' : '#b6a18a'}
          toneMapped={false}
        />
      </mesh>
      <mesh castShadow position={[0, -height / 2 - 0.1, -0.01]}>
        <boxGeometry args={[0.035, 0.2, 0.035]} />
        <meshStandardMaterial color="#4b443d" roughness={0.35} metalness={0.55} />
      </mesh>
      <mesh castShadow position={[0, -height / 2 - 0.21, 0.01]}>
        <boxGeometry args={[baseWidth, 0.016, 0.14]} />
        <meshStandardMaterial color="#4b443d" roughness={0.35} metalness={0.55} />
      </mesh>
      <pointLight
        position={[0, 0, 0.4]}
        intensity={night ? 0.5 : 0.16}
        distance={1.2}
        decay={2}
        color={night ? '#c48756' : '#d8c9b4'}
      />
    </group>
  );
}

function GamingPC({ layout, night, caseColor, panelColor }) {
  const group = useRef(null);
  const target = useMemo(
    () => new THREE.Vector3(layout.x, layout.groupY, layout.z),
    [layout.x, layout.groupY, layout.z],
  );

  useEffect(() => {
    group.current?.position.copy(target);
    // Snap on mount; placement changes then animate in useFrame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, delta) => {
    if (!group.current) return;
    const alpha = 1 - Math.exp(-4.5 * Math.min(delta, 0.1));
    group.current.position.lerp(target, alpha);
  });

  const glow = night ? 1.5 : 0.55;
  const center = layout.caseCenterY;

  return (
    <group ref={group}>
      {[-0.085, 0.085].flatMap((fx) =>
        [-0.15, 0.15].map((fz) => (
          <mesh key={`${fx}-${fz}`} castShadow position={[fx, layout.feetHeight / 2, fz]}>
            <boxGeometry args={[0.045, layout.feetHeight, 0.055]} />
            <meshStandardMaterial color={caseColor} roughness={0.7} metalness={0.25} />
          </mesh>
        )),
      )}
      <mesh castShadow receiveShadow position={[0, center, 0]}>
        <boxGeometry args={[0.24, layout.caseHeight, 0.4]} />
        <meshStandardMaterial color={caseColor} roughness={0.36} metalness={0.55} />
      </mesh>
      <mesh position={[0, center, 0.201]}>
        <planeGeometry args={[0.2, 0.4]} />
        <meshStandardMaterial
          color={panelColor}
          roughness={0.2}
          metalness={0.1}
          transparent
          opacity={0.72}
        />
      </mesh>
      {[center - 0.1, center, center + 0.1].map((y) => (
        <mesh key={y} position={[0, y, 0.207]}>
          <ringGeometry args={[0.045, 0.062, 24]} />
          <meshBasicMaterial color={night ? '#d18a55' : '#b6a18a'} toneMapped={false} />
          <pointLight
            position={[0, 0, 0.02]}
            intensity={glow}
            distance={0.42}
            decay={2}
            color={night ? '#c77b49' : '#d8c9b4'}
          />
        </mesh>
      ))}
      <mesh position={[0.121, center, 0]}>
        <boxGeometry args={[0.004, 0.34, 0.28]} />
        <meshStandardMaterial
          color={caseColor}
          emissive={night ? '#b8793f' : caseColor}
          emissiveIntensity={night ? 1.1 : 0.12}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

function Peripherals({ dims }) {
  const { width, depth, height } = dims;
  return (
    <group position={[0, height + 0.012, depth * 0.22]}>
      <mesh receiveShadow>
        <boxGeometry args={[Math.min(0.78, width * 0.55), 0.008, 0.32]} />
        <meshStandardMaterial color="#3a332d" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.02, -0.04]}>
        <boxGeometry args={[0.44, 0.026, 0.15]} />
        <meshStandardMaterial color="#2c2723" roughness={0.55} />
      </mesh>
      {Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 12 }, (_, column) => (
          <mesh key={`${row}-${column}`} position={[-0.19 + column * 0.035, 0.037, -0.085 + row * 0.03]}>
            <boxGeometry args={[0.026, 0.006, 0.02]} />
            <meshStandardMaterial color="#5b5249" roughness={0.65} />
          </mesh>
        )),
      )}
      <mesh position={[0.3, 0.025, 0.04]}>
        <sphereGeometry args={[0.045, 16, 12]} />
        <meshStandardMaterial color="#4b443d" roughness={0.35} metalness={0.3} />
      </mesh>
    </group>
  );
}

export default function Setup({ config }) {
  const dims = getDeskDimensions(config);
  const night = config.lighting === 'night-rgb';
  const pcFinish =
    findById(PC_COLOR_OPTIONS, config.pcColor) ?? PC_COLOR_OPTIONS[0];
  const primaryTexture = useMemo(() => getScreenTexture(night, true), [night]);
  const portraitTexture = useMemo(() => getScreenTexture(night, false), [night]);
  const pcLayout = useMemo(() => getPcLayout(config), [config]);
  const monitorLayout = useMemo(() => getMonitorLayout(config), [config]);

  return (
    <group>
      {monitorLayout.map((monitor, index) => (
        <Monitor
          key={index}
          x={monitor.x}
          y={monitor.y}
          z={monitor.z}
          width={monitor.width}
          height={monitor.height}
          texture={monitor.primary ? primaryTexture : portraitTexture}
          night={night}
          primary={monitor.primary}
        />
      ))}
      <Peripherals dims={dims} />
      <GamingPC
        layout={pcLayout}
        night={night}
        caseColor={pcFinish.color}
        panelColor={pcFinish.panel}
      />
    </group>
  );
}
