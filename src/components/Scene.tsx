import { useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, OrbitControls } from '@react-three/drei';
import { Vector3, Quaternion, Euler } from 'three';
import {
  CAMERA_2D_POSITION,
  CAMERA_2D_LOOKAT,
  CONTAINER_CENTER,
} from '../constants';
import type { ContainerDimensions } from '../parsing/types';

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

const QUAT_2D_LOOK_DOWN = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0));

function getContainerCenter(container?: ContainerDimensions | null) {
  if (!container) return CONTAINER_CENTER;
  return {
    x: container.width / 2,
    y: container.height / 2,
    z: container.depth / 2,
  };
}

function getCamera3DPosition(container?: ContainerDimensions | null) {
  const center = getContainerCenter(container);
  const offset = 35;
  return {
    x: center.x + offset,
    y: center.y + 25,
    z: center.z + offset,
  };
}

interface AnimatedCameraProps {
  progressRef: React.MutableRefObject<number>;
  transitionRef: React.MutableRefObject<{
    start: number;
    target: number;
    elapsed: number;
  } | null>;
  onTransitionEnd?: () => void;
  updateTransition: (delta: number, onDone?: () => void) => number;
  onOrbitReady?: () => void;
  orbitEnabled: boolean;
  containerDimensions?: ContainerDimensions | null;
}

function AnimatedCamera({
  progressRef,
  transitionRef,
  onTransitionEnd,
  updateTransition,
  onOrbitReady,
  orbitEnabled,
  containerDimensions,
}: AnimatedCameraProps) {
  const { camera } = useThree();
  const framesAtEnd = useRef(0);
  const cameraStartPos = useRef(new Vector3());
  const cameraStartQuat = useRef(new Quaternion());
  const capturedFor2D = useRef(false);
  const center = getContainerCenter(containerDimensions);
  const camera3DPos = getCamera3DPosition(containerDimensions);

  useFrame((_, delta) => {
    updateTransition(delta, onTransitionEnd);
    const t = transitionRef.current;
    if (!t) capturedFor2D.current = false;
    if (orbitEnabled) return;

    const p = progressRef.current;

    if (p < 0.01) {
      camera.position.set(CAMERA_2D_POSITION.x, CAMERA_2D_POSITION.y, CAMERA_2D_POSITION.z);
      camera.quaternion.copy(QUAT_2D_LOOK_DOWN);
      return;
    }

    if (t?.target === 0) {
      if (!capturedFor2D.current) {
        cameraStartPos.current.copy(camera.position);
        cameraStartQuat.current.copy(camera.quaternion);
        capturedFor2D.current = true;
      }
      const tNorm = 1 - p;
      camera.position.x = lerp(cameraStartPos.current.x, CAMERA_2D_POSITION.x, tNorm);
      camera.position.y = lerp(cameraStartPos.current.y, CAMERA_2D_POSITION.y, tNorm);
      camera.position.z = lerp(cameraStartPos.current.z, CAMERA_2D_POSITION.z, tNorm);
      camera.quaternion.slerpQuaternions(cameraStartQuat.current, QUAT_2D_LOOK_DOWN, tNorm);
      return;
    }

    if (p < 0.99) {
      framesAtEnd.current = 0;
      camera.position.x = lerp(CAMERA_2D_POSITION.x, camera3DPos.x, p);
      camera.position.y = lerp(CAMERA_2D_POSITION.y, camera3DPos.y, p);
      camera.position.z = lerp(CAMERA_2D_POSITION.z, camera3DPos.z, p);
      const lookX = lerp(CAMERA_2D_LOOKAT.x, center.x, p);
      const lookY = lerp(CAMERA_2D_LOOKAT.y, center.y, p);
      const lookZ = lerp(CAMERA_2D_LOOKAT.z, center.z, p);
      camera.lookAt(lookX, lookY, lookZ);
    } else {
      camera.position.set(camera3DPos.x, camera3DPos.y, camera3DPos.z);
      camera.lookAt(center.x, center.y, center.z);
      framesAtEnd.current += 1;
      if (framesAtEnd.current === 2) {
        onOrbitReady?.();
      }
    }
  });

  return null;
}

interface SceneProps {
  progressRef: React.MutableRefObject<number>;
  transitionRef: React.MutableRefObject<{
    start: number;
    target: number;
    elapsed: number;
  } | null>;
  onTransitionEnd?: () => void;
  updateTransition: (delta: number, onDone?: () => void) => number;
  orbitEnabled: boolean;
  onOrbitReady?: () => void;
  containerDimensions?: ContainerDimensions | null;
  children: React.ReactNode;
}

export function Scene({
  progressRef,
  transitionRef,
  onTransitionEnd,
  updateTransition,
  orbitEnabled,
  onOrbitReady,
  containerDimensions,
  children,
}: SceneProps) {
  const p = progressRef.current;
  const camera3DPos = getCamera3DPosition(containerDimensions);
  const center = getContainerCenter(containerDimensions);

  return (
    <Canvas
      gl={{ antialias: true }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <PerspectiveCamera
        makeDefault
        position={[
          lerp(CAMERA_2D_POSITION.x, camera3DPos.x, p),
          lerp(CAMERA_2D_POSITION.y, camera3DPos.y, p),
          lerp(CAMERA_2D_POSITION.z, camera3DPos.z, p),
        ]}
        fov={45}
        near={0.1}
        far={1000}
      />
      <AnimatedCamera
        progressRef={progressRef}
        transitionRef={transitionRef}
        onTransitionEnd={onTransitionEnd}
        updateTransition={updateTransition}
        onOrbitReady={onOrbitReady}
        orbitEnabled={orbitEnabled}
        containerDimensions={containerDimensions}
      />

      {orbitEnabled && (
        <OrbitControls
          target={[center.x, center.y, center.z]}
          enablePan
          enableZoom
        />
      )}

      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 20, 10]} intensity={1} />

      {children}
    </Canvas>
  );
}
