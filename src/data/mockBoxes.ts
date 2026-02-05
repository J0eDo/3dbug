/** Ориентация в 2D плане: normal = footprint W×D, rotated = footprint D×W (поворот на 90° в плоскости XZ) */
export type BoxOrientation = 'normal' | 'rotated';

export interface Box {
  id: string;
  name: string;
  width: number;
  depth: number;
  height: number;
  color: string;
  /** Ориентация только для 2D плана: отображаемый прямоугольник footprintW × footprintD */
  orientation?: BoxOrientation;
  layout2D: { x: number; z: number };
  layout3D: { x: number; y: number; z: number; rotation?: number };
  /** Координаты из JSON (placement.coordinates — угол размещения), для отображения в тултипе */
  placementCoordinates?: { x: number; y: number; z: number };
  /** Очередь загрузки из placement.load_sequence */
  loadSequence?: number;
  /** ID заказа (доставки) из step.id в response */
  orderId?: string;
}

/** Размеры отпечатка в плане XZ: normal → (width, depth), rotated → (depth, width) */
export function getFootprint(box: Box): { w: number; d: number } {
  if (box.orientation === 'rotated') {
    return { w: box.depth, d: box.width };
  }
  return { w: box.width, d: box.depth };
}
