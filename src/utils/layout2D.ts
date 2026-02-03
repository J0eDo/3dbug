import type { Box } from '../data/mockBoxes';
import { getFootprint } from '../data/mockBoxes';
import { CONTAINER_WIDTH, CONTAINER_DEPTH } from '../constants';

const GAP = 0.2;

export interface Layout2DPoint {
  x: number;
  z: number;
}

export interface ContainerSize {
  width: number;
  depth: number;
}

/** Ряды: заполнение по X по footprint, позиции — центры прямоугольников */
export function computeLayout2DRows(
  boxes: Box[],
  container?: ContainerSize
): Layout2DPoint[] {
  const width = container?.width ?? CONTAINER_WIDTH;
  const result: Layout2DPoint[] = [];
  let x = 0;
  let z = 0;
  let maxDepthInRow = 0;

  for (const box of boxes) {
    const { w: fw, d: fd } = getFootprint(box);
    if (x + fw > width && x > 0) {
      z += maxDepthInRow + GAP;
      x = 0;
      maxDepthInRow = 0;
    }
    result.push({ x: x + fw / 2, z: z + fd / 2 });
    x += fw + GAP;
    maxDepthInRow = Math.max(maxDepthInRow, fd);
  }

  return result;
}

/** Столбцы: заполнение по Z по footprint, позиции — центры */
export function computeLayout2DColumns(
  boxes: Box[],
  container?: ContainerSize
): Layout2DPoint[] {
  const depth = container?.depth ?? CONTAINER_DEPTH;
  const result: Layout2DPoint[] = [];
  let x = 0;
  let z = 0;
  let maxWidthInCol = 0;

  for (const box of boxes) {
    const { w: fw, d: fd } = getFootprint(box);
    if (z + fd > depth && z > 0) {
      x += maxWidthInCol + GAP;
      z = 0;
      maxWidthInCol = 0;
    }
    result.push({ x: x + fw / 2, z: z + fd / 2 });
    z += fd + GAP;
    maxWidthInCol = Math.max(maxWidthInCol, fw);
  }

  return result;
}
