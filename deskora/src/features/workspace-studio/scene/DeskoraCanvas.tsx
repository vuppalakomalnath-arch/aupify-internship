'use client';

import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Grid, OrbitControls, TransformControls } from '@react-three/drei';
import type * as THREE from 'three';
import { getProductById } from '@/data/products/catalog';
import { useStudioStore } from '@/features/workspace-studio/state/studioStore';
import { ProceduralAsset } from '@/features/workspace-studio/objects/ProceduralAsset';
import type { SerializedWorkspaceItem, ThemeKey } from '@/types/domain';

interface ThemeSceneConfig {
  bg: string;
  wall: string;
  floor: string;
  ambient: number;
  dirColor: string;
  dirIntensity: number;
  gridColor: string;
}

const THEME_CONFIG: Record<ThemeKey, ThemeSceneConfig> = {
  minimal: {
    bg: '#F3F0EA',
    wall: '#EFECE5',
    floor: '#DDD4C5',
    ambient: 0.72,
    dirColor: '#FFFDF8',
    dirIntensity: 1.35,
    gridColor: '#CFC7B9',
  },
  modern: {
    bg: '#E8E7E3',
    wall: '#E2E1DC',
    floor: '#C9C6BE',
    ambient: 0.65,
    dirColor: '#F5F7FA',
    dirIntensity: 1.45,
    gridColor: '#B8B4AC',
  },
  'warm-wood': {
    bg: '#EDE1CE',
    wall: '#E8DAC2',
    floor: '#C4A278',
    ambient: 0.62,
    dirColor: '#FFE5BD',
    dirIntensity: 1.35,
    gridColor: '#B3936B',
  },
  'dark-studio': {
    bg: '#232422',
    wall: '#2C2D2B',
    floor: '#1E1D1B',
    ambient: 0.42,
    dirColor: '#F2E5CE',
    dirIntensity: 1.25,
    gridColor: '#41403D',
  },
};

function SceneObject({
  item,
  selected,
  mode,
  onSelect,
  onTransformEnd,
  orbitRef,
}: {
  item: SerializedWorkspaceItem;
  selected: boolean;
  mode: 'translate' | 'rotate';
  onSelect: () => void;
  onTransformEnd: (pos: [number, number, number], rot: [number, number, number]) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  orbitRef: React.RefObject<any>;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const [objReady, setObjReady] = useState<THREE.Object3D | null>(null);
  const product = getProductById(item.productId);
  const variant = product?.variants.find((v) => v.id === item.variantId) ?? product?.variants[0];

  useEffect(() => {
    setObjReady(groupRef.current);
  }, [selected]);

  if (!product || !variant) return null;

  return (
    <>
      <group
        ref={groupRef}
        position={item.position}
        rotation={item.rotation}
        scale={item.scale ?? 1}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <ProceduralAsset product={product} variant={variant} selected={selected} />
      </group>

      {selected && objReady && (
        <TransformControls
          object={objReady}
          mode={mode}
          size={0.65}
          showY={mode === 'translate' ? product.asset.placementZone !== 'floor' : true}
          onMouseDown={() => {
            if (orbitRef.current) orbitRef.current.enabled = false;
          }}
          onMouseUp={() => {
            if (orbitRef.current) orbitRef.current.enabled = true;
            if (!groupRef.current) return;
            const p = groupRef.current.position;
            const r = groupRef.current.rotation;
            onTransformEnd([p.x, p.y, p.z], [r.x, r.y, r.z]);
          }}
        />
      )}
    </>
  );
}

export function DeskoraCanvas({
  cameraPreset,
  onContextLost,
}: {
  cameraPreset: 'iso' | 'front' | 'top';
  onContextLost: () => void;
}) {
  const themeKey = useStudioStore((s) => s.themeKey);
  const items = useStudioStore((s) => s.items);
  const selectedKey = useStudioStore((s) => s.selectedKey);
  const transformMode = useStudioStore((s) => s.transformMode);
  const selectItem = useStudioStore((s) => s.selectItem);
  const updateItemTransform = useStudioStore((s) => s.updateItemTransform);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const orbitRef = useRef<any>(null);
  const cfg = THEME_CONFIG[themeKey];

  useEffect(() => {
    const orbit = orbitRef.current;
    if (!orbit) return;
    if (cameraPreset === 'front') {
      orbit.object.position.set(0, 1.3, 2.3);
      orbit.target.set(0, 0.72, -0.7);
    } else if (cameraPreset === 'top') {
      orbit.object.position.set(0, 3.6, 0.15);
      orbit.target.set(0, 0.65, -0.7);
    } else {
      orbit.object.position.set(2.1, 1.65, 2.15);
      orbit.target.set(0, 0.72, -0.68);
    }
    orbit.update();
  }, [cameraPreset]);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [2.1, 1.65, 2.15], fov: 42, near: 0.05, far: 40 }}
      onPointerMissed={() => selectItem(null)}
      onCreated={({ gl }) => {
        const dom = gl.domElement;
        const handler = (e: Event) => {
          e.preventDefault();
          onContextLost();
        };
        dom.addEventListener('webglcontextlost', handler, false);
      }}
      className="h-full w-full"
    >
      <color attach="background" args={[cfg.bg]} />
      <ambientLight intensity={cfg.ambient} />
      <directionalLight
        position={[3, 4.5, 2.8]}
        intensity={cfg.dirIntensity}
        color={cfg.dirColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-2.5, 2.5, -1]} intensity={0.45} color={cfg.dirColor} />

      {/* Room floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[4.2, 3.4]} />
        <meshStandardMaterial color={cfg.floor} roughness={0.86} />
      </mesh>
      {/* Back wall */}
      <mesh position={[0, 1.3, -1.42]} receiveShadow>
        <planeGeometry args={[4.2, 2.65]} />
        <meshStandardMaterial color={cfg.wall} roughness={0.92} />
      </mesh>
      {/* Left accent wall */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-2.1, 1.3, 0.25]} receiveShadow>
        <planeGeometry args={[3.4, 2.65]} />
        <meshStandardMaterial color={cfg.wall} roughness={0.94} />
      </mesh>

      <Grid
        position={[0, 0.001, 0]}
        args={[3.6, 2.8]}
        cellSize={0.2}
        sectionSize={1}
        cellColor={cfg.gridColor}
        sectionColor={cfg.gridColor}
        fadeDistance={7}
      />

      <ContactShadows
        position={[0, 0.003, -0.3]}
        opacity={0.32}
        scale={5}
        blur={2.2}
        far={2.5}
      />

      {items.map((item) => (
        <SceneObject
          key={item.instanceKey}
          item={item}
          selected={selectedKey === item.instanceKey}
          mode={transformMode}
          orbitRef={orbitRef}
          onSelect={() => selectItem(item.instanceKey)}
          onTransformEnd={(pos, rot) =>
            updateItemTransform(item.instanceKey, pos, rot, true)
          }
        />
      ))}

      <OrbitControls
        ref={orbitRef}
        makeDefault
        target={[0, 0.72, -0.68]}
        minDistance={0.9}
        maxDistance={6.5}
        maxPolarAngle={Math.PI / 2 - 0.04}
      />
    </Canvas>
  );
}
