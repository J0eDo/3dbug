/** AABB в мировых координатах */
export interface AABB {
  minX: number;
  minY: number;
  minZ: number;
  maxX: number;
  maxY: number;
  maxZ: number;
}

/**
 * Строит AABB бокса с центром (x,y,z), поворотом rotYRadian вокруг Y и полуосями hw, hh, hd.
 */
export function getBoxAABB(
  x: number,
  y: number,
  z: number,
  rotYRadian: number,
  hw: number,
  hh: number,
  hd: number
): AABB {
  const c = Math.cos(rotYRadian);
  const s = Math.sin(rotYRadian);
  const corners = [
    [-hw, -hh, -hd],
    [hw, -hh, -hd],
    [-hw, hh, -hd],
    [hw, hh, -hd],
    [-hw, -hh, hd],
    [hw, -hh, hd],
    [-hw, hh, hd],
    [hw, hh, hd],
  ];
  let minX = Infinity,
    minY = Infinity,
    minZ = Infinity;
  let maxX = -Infinity,
    maxY = -Infinity,
    maxZ = -Infinity;
  for (const [lx, ly, lz] of corners) {
    const wx = x + c * lx - s * lz;
    const wz = z + s * lx + c * lz;
    const wy = y + ly;
    minX = Math.min(minX, wx);
    minY = Math.min(minY, wy);
    minZ = Math.min(minZ, wz);
    maxX = Math.max(maxX, wx);
    maxY = Math.max(maxY, wy);
    maxZ = Math.max(maxZ, wz);
  }
  return { minX, minY, minZ, maxX, maxY, maxZ };
}

export function aabbOverlap(a: AABB, b: AABB): boolean {
  return (
    a.minX < b.maxX &&
    a.maxX > b.minX &&
    a.minY < b.maxY &&
    a.maxY > b.minY &&
    a.minZ < b.maxZ &&
    a.maxZ > b.minZ
  );
}

export interface BoxForCollision {
  id: string;
  width: number;
  depth: number;
  height: number;
  layout3D: { x: number; y: number; z: number; rotation?: number };
}

/** Возвращает Set id боксов, которые пересекаются хотя бы с одним другим. */
export function getCollidingBoxIds(boxes: BoxForCollision[]): Set<string> {
  const aabbs: AABB[] = boxes.map((b) => {
    const rot = ((b.layout3D.rotation ?? 0) * Math.PI) / 180;
    return getBoxAABB(
      b.layout3D.x,
      b.layout3D.y,
      b.layout3D.z,
      rot,
      b.width / 2,
      b.height / 2,
      b.depth / 2
    );
  });
  const colliding = new Set<string>();
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      if (aabbOverlap(aabbs[i], aabbs[j])) {
        colliding.add(boxes[i].id);
        colliding.add(boxes[j].id);
      }
    }
  }
  return colliding;
}
