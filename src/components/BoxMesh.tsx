import { useRef } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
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
  onHover,
  onHoverEnd,
  onBoxClick,
}: BoxMeshProps) {
  const { width, depth, height, color } = box;
  const localMeshRef = useRef<Mesh | null>(null);
  const isHovered = hoveredBoxId === box.id;
  const isSelected = selectedBoxId === box.id;

  useFrame(() => {
    if (!localMeshRef.current?.material) return;
    const mat = localMeshRef.current.material as MeshStandardMaterial;
    const in3D = progressRef.current > 0.5;
    const highlighted = isHovered || isSelected;
    const useTransparency = in3D && !highlighted;
    mat.transparent = true;
    mat.opacity = useTransparency ? 0.5 : 1;
    mat.depthWrite = !useTransparency;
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
        <Edges threshold={5} color={isSelected ? '#f0c020' : '#333'} />
      </mesh>
    </group>
  );
}
