import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Group } from 'three';
import { BufferGeometry, Float32BufferAttribute } from 'three';
import {
  CONTAINER_WIDTH,
  CONTAINER_DEPTH,
  CONTAINER_HEIGHT,
} from '../constants';
import type { ContainerDimensions } from '../parsing/types';

const TICK_HEIGHT = 0.5;
const TICK_STEP = 5;
const LABEL_OFFSET = 0.6;

function buildScaleGeometry(w: number, d: number, h: number) {
  const segments: number[] = [];
  const push = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
    segments.push(x1, y1, z1, x2, y2, z2);
  };
  push(0, 0, 0, w, 0, 0);
  push(0, 0, 0, 0, 0, d);
  push(0, 0, 0, 0, h, 0);
  for (let i = 0; i <= w; i += TICK_STEP) push(i, 0, 0, i, TICK_HEIGHT, 0);
  for (let i = 0; i <= d; i += TICK_STEP) push(0, 0, i, 0, TICK_HEIGHT, i);
  for (let i = 0; i <= h; i += TICK_STEP) push(0, i, 0, TICK_HEIGHT, i, 0);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(segments, 3));
  return geo;
}

interface ContainerScaleAndLabelsProps {
  progressRef: React.MutableRefObject<number>;
  container?: ContainerDimensions | null;
  /** Показывать цифры и подписи осей (X, Y, Z); засечки остаются всегда */
  showLabels?: boolean;
}

export function ContainerScaleAndLabels({ progressRef, container, showLabels = true }: ContainerScaleAndLabelsProps) {
  const groupRef = useRef<Group>(null);
  const w = container?.width ?? CONTAINER_WIDTH;
  const d = container?.depth ?? CONTAINER_DEPTH;
  const h = container?.height ?? CONTAINER_HEIGHT;
  const geometry = useMemo(() => buildScaleGeometry(w, d, h), [w, d, h]);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.visible = progressRef.current > 0.01;
    }
  });

  const xLabels = useMemo(() => {
    const list: number[] = [];
    for (let i = 0; i <= w; i += 10) list.push(i);
    return list;
  }, [w]);
  const zLabels = useMemo(() => {
    const list: number[] = [];
    for (let i = 0; i <= d; i += 10) list.push(i);
    return list;
  }, [d]);
  const yLabels = useMemo(() => {
    const list: number[] = [];
    for (let i = 0; i <= h; i += 10) list.push(i);
    return list;
  }, [h]);

  return (
    <group ref={groupRef} visible={progressRef.current > 0.01}>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color="#555" />
      </lineSegments>

      {showLabels && (
        <>
          {xLabels.map((i) => (
            <Html key={`x-${i}`} position={[i, -LABEL_OFFSET, -LABEL_OFFSET]} center style={{ fontSize: 20, color: '#333', pointerEvents: 'none' }}>
              {i}
            </Html>
          ))}
          {zLabels.map((i) => (
            <Html key={`z-${i}`} position={[LABEL_OFFSET, -LABEL_OFFSET, i]} center style={{ fontSize: 20, color: '#333', pointerEvents: 'none' }}>
              {i}
            </Html>
          ))}
          {yLabels.map((i) => (
            <Html key={`y-${i}`} position={[-LABEL_OFFSET, i, LABEL_OFFSET]} center style={{ fontSize: 20, color: '#333', pointerEvents: 'none' }}>
              {i}
            </Html>
          ))}

          <Html position={[w + 0.6, -0.6, 0]} center style={{ fontSize: 16, fontWeight: 'bold', color: '#333', pointerEvents: 'none' }}>
            X
          </Html>
          <Html position={[0, -0.6, d + 0.6]} center style={{ fontSize: 16, fontWeight: 'bold', color: '#333', pointerEvents: 'none' }}>
            Z
          </Html>
          <Html position={[-0.6, h + 0.6, 0]} center style={{ fontSize: 16, fontWeight: 'bold', color: '#333', pointerEvents: 'none' }}>
            Y
          </Html>

          <Html
            position={[w / 2, h / 2, -0.8]}
            center
            style={{ fontSize: 14, fontWeight: 'bold', color: '#333', pointerEvents: 'none' }}
          >
            Перед
          </Html>
          <Html
            position={[w / 2, h / 2, d + 0.8]}
            center
            style={{ fontSize: 14, fontWeight: 'bold', color: '#333', pointerEvents: 'none' }}
          >
            Зад
          </Html>
        </>
      )}
    </group>
  );
}
