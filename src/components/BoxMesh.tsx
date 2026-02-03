import { useRef } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { useFrame } from '@react-three/fiber';
import { Edges, type EdgesRef } from '@react-three/drei';
import type { Group, Mesh } from 'three';
import type { MeshStandardMaterial } from 'three';
import type { Box } from '../data/mockBoxes';

interface BoxMeshProps {
  box: Box;
  groupRef: (el: Group | null) => void;
  meshRef: (el: Mesh | null) => void;
  progressRef: React.MutableRefObject<number>;
  hoveredBoxId: string | null;
  selectedBoxId: string | null;
  showCollisionGlow?: boolean;
  onHover?: (box: Box, e: ThreeEvent<PointerEvent>) => void;
  onHoverEnd?: () => void;
  onBoxClick?: (boxId: string) => void;
}

export function BoxMesh({
  box,
  groupRef,
  meshRef,
  progressRef,
  hoveredBoxId,
  selectedBoxId,
  showCollisionGlow = false,
  onHover,
  onHoverEnd,
  onBoxClick,
}: BoxMeshProps) {
  const { width, depth, height, color } = box;
  const localMeshRef = useRef<Mesh | null>(null);
  const edgesRef = useRef<EdgesRef | null>(null);
  const isHovered = hoveredBoxId === box.id;
  const isSelected = selectedBoxId === box.id;

  useFrame((state) => {
    const mesh = localMeshRef.current;
    if (!mesh?.material) return;
    const mat = mesh.material as MeshStandardMaterial;
    const in3D = progressRef.current > 0.5;
    const highlighted = isHovered || isSelected;
    const useTransparency = in3D && !highlighted;
    mat.transparent = true;
    mat.opacity = useTransparency ? 0.5 : 1;
    mat.depthWrite = !useTransparency;

    if (showCollisionGlow) {
      mat.emissive?.setHex(0xcc2200);
      mat.emissiveIntensity = 0.6;
    } else if (isSelected) {
      mat.emissive?.setHex(0xffcc00);
      const blink = Math.sin(state.clock.elapsedTime * 4) > 0;
      mat.emissiveIntensity = blink ? 0.45 : 0;
    } else {
      mat.emissive?.setHex(0x000000);
      mat.emissiveIntensity = 0;
    }

    const edges = edgesRef.current;
    const edgeMat = edges?.material as { color?: { setRGB: (r: number, g: number, b: number) => void } } | undefined;
    if (edgeMat?.color && isSelected && !showCollisionGlow) {
      const blink = Math.sin(state.clock.elapsedTime * 4) > 0;
      if (blink) {
        edgeMat.color.setRGB(1, 0.85, 0);
      } else {
        edgeMat.color.setRGB(0.4, 0.35, 0);
      }
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        ref={(el) => {
          localMeshRef.current = el;
          meshRef(el);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover?.(box, e);
        }}
        onPointerMove={(e) => onHover?.(box, e)}
        onPointerOut={() => onHoverEnd?.()}
        onClick={(e) => {
          e.stopPropagation();
          onBoxClick?.(box.id);
        }}
      >
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={1}
        />
        <Edges
          ref={edgesRef}
          threshold={5}
          color={showCollisionGlow ? '#ff4422' : isSelected ? '#f0c020' : '#333'}
        />
      </mesh>
    </group>
  );
}
