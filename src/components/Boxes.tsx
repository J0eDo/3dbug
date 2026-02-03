import { useRef, useLayoutEffect } from 'react';
import type { Group } from 'three';
import type { Mesh } from 'three';
import { useFrame } from '@react-three/fiber';
import type { Box } from '../data/mockBoxes';
import { getBoxTransformAtProgress } from '../hooks/useBoxTransition';
import { BoxMesh } from './BoxMesh';

interface BoxesProps {
  boxes: Box[];
  progressRef: React.MutableRefObject<number>;
  onHover?: (name: string, x: number, y: number) => void;
  onHoverEnd?: () => void;
}

export function Boxes({ boxes, progressRef, onHover, onHoverEnd }: BoxesProps) {
  const groupRefs = useRef<(Group | null)[]>([]);
  const meshRefs = useRef<(Mesh | null)[]>([]);

  useLayoutEffect(() => {
    groupRefs.current = groupRefs.current.slice(0, boxes.length);
    meshRefs.current = meshRefs.current.slice(0, boxes.length);
  }, [boxes.length]);

  useFrame(() => {
    const p = progressRef.current;
    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];
      const group = groupRefs.current[i];
      const mesh = meshRefs.current[i];
      if (!group || !mesh) continue;
      const t = getBoxTransformAtProgress(box, p);
      group.position.set(t.x, t.y, t.z);
      group.rotation.y = (t.rotation * Math.PI) / 180;
      mesh.scale.y = Math.max(0.001, t.heightScale);
    }
  });

  return (
    <>
      {boxes.map((box, i) => (
        <BoxMesh
          key={box.id}
          box={box}
          groupRef={(el) => {
            groupRefs.current[i] = el;
          }}
          meshRef={(el) => {
            meshRefs.current[i] = el;
          }}
          onHover={
            onHover
              ? (name, e) => onHover(name, e.nativeEvent.clientX, e.nativeEvent.clientY)
              : undefined
          }
          onHoverEnd={onHoverEnd}
        />
      ))}
    </>
  );
}
