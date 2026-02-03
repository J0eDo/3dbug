import type { Box } from '../data/mockBoxes';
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

/** Ряды: заполнение по X, перенос на новую строку по Z при переполнении ширины */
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
    if (x + box.width > width && x > 0) {
      z += maxDepthInRow + GAP;
      x = 0;
      maxDepthInRow = 0;
    }
    result.push({ x, z });
    x += box.width + GAP;
    maxDepthInRow = Math.max(maxDepthInRow, box.depth);
  }

  return result;
}

/** Столбцы: заполнение по Z, новый столбец по X при переполнении глубины */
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
    if (z + box.depth > depth && z > 0) {
      x += maxWidthInCol + GAP;
      z = 0;
      maxWidthInCol = 0;
    }
    result.push({ x, z });
    z += box.depth + GAP;
    maxWidthInCol = Math.max(maxWidthInCol, box.width);
  }

  return result;
}
