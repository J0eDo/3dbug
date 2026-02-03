import { useRef } from 'react';
import type { Group } from 'three';
import { useFrame } from '@react-three/fiber';
import { CONTAINER_WIDTH, CONTAINER_DEPTH, CONTAINER_HEIGHT } from '../constants';
import type { ContainerDimensions } from '../parsing/types';

interface ContainerProps {
  progressRef: React.MutableRefObject<number>;
  container?: ContainerDimensions | null;
}

export function Container({ progressRef, container }: ContainerProps) {
  const groupRef = useRef<Group>(null);
  const w = container?.width ?? CONTAINER_WIDTH;
  const d = container?.depth ?? CONTAINER_DEPTH;
  const h = container?.height ?? CONTAINER_HEIGHT;

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.visible = progressRef.current > 0.01;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[w / 2, h / 2, d / 2]}
      visible={progressRef.current > 0.01}
    >
      <mesh>
        <boxGeometry args={[w, h, d]} />
        <meshBasicMaterial color="#444" wireframe transparent opacity={0.8} />
      </mesh>
    </group>
  );
}
