/** Длительность анимации перехода 2D ↔ 3D (мс) */
export const TRANSITION_DURATION_MS = 2000;

/** Размеры контейнера (произвольные для прототипа) */
export const CONTAINER_WIDTH = 24;
export const CONTAINER_DEPTH = 16;
export const CONTAINER_HEIGHT = 12;

/** Точка, в которую смотрит камера в 2D (центр плана коробок) */
export const CAMERA_2D_LOOKAT = { x: 8, y: 0, z: 6 } as const;

/** Позиция камеры для режима 2D — строго над lookAt, взгляд перпендикулярен плоскости XZ */
export const CAMERA_2D_POSITION = {
  x: CAMERA_2D_LOOKAT.x,
  y: 35,
  z: CAMERA_2D_LOOKAT.z,
} as const;

/** Zoom ортографической камеры (если вернётся ортография) */
export const CAMERA_2D_ZOOM = 12;

/** Центр контейнера — камера в 3D смотрит сюда */
export const CONTAINER_CENTER = {
  x: CONTAINER_WIDTH / 2,
  y: CONTAINER_HEIGHT / 2,
  z: CONTAINER_DEPTH / 2,
} as const;

/** Позиция камеры для режима 3D (вид 3/4, отодвинута чтобы влезал весь контейнер) */
export const CAMERA_3D_POSITION = {
  x: CONTAINER_CENTER.x + 35,
  y: CONTAINER_CENTER.y + 25,
  z: CONTAINER_CENTER.z + 35,
} as const;
