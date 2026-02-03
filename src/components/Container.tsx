import { useRef } from 'react';
import type { Group } from 'three';
import { useFrame } from '@react-three/fiber';
import { CONTAINER_WIDTH, CONTAINER_DEPTH, CONTAINER_HEIGHT } from '../constants';

interface ContainerProps {
  progressRef: React.MutableRefObject<number>;
}

export function Container({ progressRef }: ContainerProps) {
  const groupRef = useRef<Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.visible = progressRef.current > 0.01;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[CONTAINER_WIDTH / 2, CONTAINER_HEIGHT / 2, CONTAINER_DEPTH / 2]}
      visible={progressRef.current > 0.01}
    >
      <mesh>
        <boxGeometry args={[CONTAINER_WIDTH, CONTAINER_HEIGHT, CONTAINER_DEPTH]} />
        <meshBasicMaterial color="#444" wireframe transparent opacity={0.8} />
      </mesh>
    </group>
  );
}
