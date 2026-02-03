import { useRef, useLayoutEffect } from 'react';
import type { Group } from 'three';
import type { Mesh } from 'three';
import { useFrame } from '@react-three/fiber';
import type { Box } from '../data/mockBoxes';
import { getFootprint } from '../data/mockBoxes';
import type { ViewMode } from '../hooks/useBoxTransition';
import type { Layout2DPoint } from '../utils/layout2D';
import { getBoxTransformAtProgress } from '../hooks/useBoxTransition';
import { BoxMesh } from './BoxMesh';

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

interface BoxesProps {
  boxes: Box[];
  progressRef: React.MutableRefObject<number>;
  layout2DRows: Layout2DPoint[];
  layout2DColumns: Layout2DPoint[];
  layoutBlendRef: React.MutableRefObject<number>;
  mode: ViewMode;
  last2DModeRef: React.MutableRefObject<ViewMode>;
  hoveredBoxId: string | null;
  selectedBoxId: string | null;
  showCollisions?: boolean;
  collidingBoxIds?: Set<string>;
  onHover?: (box: Box, x: number, y: number) => void;
  onHoverEnd?: () => void;
  onBoxClick?: (boxId: string) => void;
}

export function Boxes({
  boxes,
  progressRef,
  layout2DRows,
  layout2DColumns,
  layoutBlendRef,
  mode: _mode,
  last2DModeRef,
  hoveredBoxId,
  selectedBoxId,
  showCollisions = false,
  collidingBoxIds,
  onHover,
  onHoverEnd,
  onBoxClick,
}: BoxesProps) {
  const groupRefs = useRef<(Group | null)[]>([]);
  const meshRefs = useRef<(Mesh | null)[]>([]);

  useLayoutEffect(() => {
    groupRefs.current = groupRefs.current.slice(0, boxes.length);
    meshRefs.current = meshRefs.current.slice(0, boxes.length);
  }, [boxes.length]);

  useFrame(() => {
    const p = progressRef.current;
    const b = layoutBlendRef.current;
    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];
      const group = groupRefs.current[i];
      const mesh = meshRefs.current[i];
      if (!group || !mesh) continue;
      const layout2DPoint =
        p < 0.5
          ? {
              x: lerp(layout2DRows[i].x, layout2DColumns[i].x, b),
              z: lerp(layout2DRows[i].z, layout2DColumns[i].z, b),
            }
          : last2DModeRef.current === 'rows'
            ? layout2DRows[i]
            : layout2DColumns[i];
      const t = getBoxTransformAtProgress(box, p, layout2DPoint);
      group.position.set(t.x, t.y, t.z);
      group.rotation.y = (t.rotation * Math.PI) / 180;
      const in2D = p < 0.5;
      if (in2D) {
        const { w: fw, d: fd } = getFootprint(box);
        mesh.scale.set(fw / box.width, Math.max(0.001, t.heightScale), fd / box.depth);
      } else {
        mesh.scale.set(1, Math.max(0.001, t.heightScale), 1);
      }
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
          progressRef={progressRef}
          hoveredBoxId={hoveredBoxId}
          selectedBoxId={selectedBoxId}
          showCollisionGlow={showCollisions && (collidingBoxIds?.has(box.id) ?? false)}
          onHover={
            onHover
              ? (box, e) => onHover(box, e.nativeEvent.clientX, e.nativeEvent.clientY)
              : undefined
          }
          onHoverEnd={onHoverEnd}
          onBoxClick={onBoxClick}
        />
      ))}
    </>
  );
}
