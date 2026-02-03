export interface Box {
  id: string;
  name: string;
  width: number;
  depth: number;
  height: number;
  color: string;
  layout2D: { x: number; z: number };
  layout3D: { x: number; y: number; z: number; rotation?: number };
  /** Координаты из JSON (placement.coordinates — угол размещения), для отображения в тултипе */
  placementCoordinates?: { x: number; y: number; z: number };
}
