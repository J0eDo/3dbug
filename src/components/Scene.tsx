import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, OrbitControls } from '@react-three/drei';
import {
  CAMERA_2D_POSITION,
  CAMERA_2D_LOOKAT,
  CAMERA_3D_POSITION,
  CONTAINER_CENTER,
} from '../constants';

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

interface AnimatedCameraProps {
  progressRef: React.MutableRefObject<number>;
  onTransitionEnd?: () => void;
  updateTransition: (delta: number, onDone?: () => void) => number;
}

function AnimatedCamera({ progressRef, onTransitionEnd, updateTransition }: AnimatedCameraProps) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    updateTransition(delta, onTransitionEnd);
    const p = progressRef.current;
    // В полном 3D (p >= 0.99) камеру ведёт OrbitControls
    if (p < 0.99) {
      camera.position.x = lerp(CAMERA_2D_POSITION.x, CAMERA_3D_POSITION.x, p);
      camera.position.y = lerp(CAMERA_2D_POSITION.y, CAMERA_3D_POSITION.y, p);
      camera.position.z = lerp(CAMERA_2D_POSITION.z, CAMERA_3D_POSITION.z, p);
      const lookX = lerp(CAMERA_2D_LOOKAT.x, CONTAINER_CENTER.x, p);
      const lookY = lerp(CAMERA_2D_LOOKAT.y, CONTAINER_CENTER.y, p);
      const lookZ = lerp(CAMERA_2D_LOOKAT.z, CONTAINER_CENTER.z, p);
      camera.lookAt(lookX, lookY, lookZ);
    }
  });

  return null;
}

interface SceneProps {
  progressRef: React.MutableRefObject<number>;
  onTransitionEnd?: () => void;
  updateTransition: (delta: number, onDone?: () => void) => number;
  children: React.ReactNode;
}

export function Scene({
  progressRef,
  onTransitionEnd,
  updateTransition,
  children,
}: SceneProps) {
  const p = progressRef.current;

  return (
    <Canvas
      gl={{ antialias: true }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <PerspectiveCamera
        makeDefault
        position={[
          lerp(CAMERA_2D_POSITION.x, CAMERA_3D_POSITION.x, p),
          lerp(CAMERA_2D_POSITION.y, CAMERA_3D_POSITION.y, p),
          lerp(CAMERA_2D_POSITION.z, CAMERA_3D_POSITION.z, p),
        ]}
        fov={45}
        near={0.1}
        far={1000}
      />
      <AnimatedCamera
        progressRef={progressRef}
        onTransitionEnd={onTransitionEnd}
        updateTransition={updateTransition}
      />

      {p >= 0.99 && (
        <OrbitControls
          target={[CONTAINER_CENTER.x, CONTAINER_CENTER.y, CONTAINER_CENTER.z]}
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
