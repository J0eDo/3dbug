import type { ThreeEvent } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import type { Box } from '../data/mockBoxes';

interface BoxMeshProps {
  box: Box;
  groupRef: (el: Group | null) => void;
  meshRef: (el: Mesh | null) => void;
  onHover?: (name: string, e: ThreeEvent<PointerEvent>) => void;
  onHoverEnd?: () => void;
}

export function BoxMesh({ box, groupRef, meshRef, onHover, onHoverEnd }: BoxMeshProps) {
  const { width, depth, height, color } = box;

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover?.(box.name, e);
        }}
        onPointerMove={(e) => onHover?.(box.name, e)}
        onPointerOut={() => onHoverEnd?.()}
      >
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}
