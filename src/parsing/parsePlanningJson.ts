import type { Box } from '../data/mockBoxes';
import type { ContainerDimensions, ParseResult, ParsedPlanningData } from './types';

const COLOR_PALETTE = [
  '#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22',
  '#34495e', '#e91e63', '#00bcd4', '#795548', '#607d8b', '#ff5722', '#4caf50',
  '#2196f3', '#ffeb3b', '#8bc34a', '#ff9800', '#673ab7', '#009688',
];

function isObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isArray(v: unknown): v is unknown[] {
  return Array.isArray(v);
}

function isNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function isString(v: unknown): v is string {
  return typeof v === 'string';
}

function getColor(index: number): string {
  return COLOR_PALETTE[index % COLOR_PALETTE.length];
}

/**
 * Чистая функция парсинга JSON планирования.
 * Валидирует только нужные поля: request.vehicles[].cargo.dimensions, response[0][courierId].dimensionGoods.
 * Координаты в JSON — нижний левый угол; в layout3D сохраняем центр бокса.
 */
export function parsePlanningJson(raw: unknown): ParseResult {
  if (!isObject(raw)) {
    return { success: false, error: 'Корень должен быть объектом' };
  }

  const request = raw.request;
  if (!isArray(request) || request.length < 1) {
    return { success: false, error: 'request должен быть непустым массивом' };
  }

  const firstRequest = request[0];
  if (!isObject(firstRequest)) {
    return { success: false, error: 'request[0] должен быть объектом' };
  }

  const vehicles = firstRequest.vehicles;
  if (!isArray(vehicles)) {
    return { success: false, error: 'request[0].vehicles должен быть массивом' };
  }

  const response = raw.response;
  if (!isArray(response) || response.length < 1) {
    return { success: false, error: 'response должен быть непустым массивом' };
  }

  const firstResponse = response[0];
  if (!isObject(firstResponse)) {
    return { success: false, error: 'response[0] должен быть объектом' };
  }

  const byCourier: ParsedPlanningData['byCourier'] = {};
  const courierIds: string[] = [];

  for (const vehicle of vehicles) {
    if (!isObject(vehicle)) continue;
    const id = vehicle.id;
    if (!isString(id) || !id) continue;

    const cargo = vehicle.cargo;
    if (!isObject(cargo)) {
      return { success: false, error: `request.vehicles[].cargo обязателен (courier: ${id})` };
    }
    const dims = cargo.dimensions;
    if (!isObject(dims)) {
      return { success: false, error: `request.vehicles[].cargo.dimensions обязателен (courier: ${id})` };
    }
    const w = dims.width;
    const l = dims.length;
    const h = dims.height;
    if (!isNumber(w) || !isNumber(l) || !isNumber(h) || w <= 0 || l <= 0 || h <= 0) {
      return { success: false, error: `cargo.dimensions (width, length, height) должны быть положительными числами (courier: ${id})` };
    }

    const container: ContainerDimensions = {
      width: w,
      depth: l,
      height: h,
    };

    const routeSteps = firstResponse[id];
    if (!isArray(routeSteps)) {
      byCourier[id] = { container, boxes: [] };
      courierIds.push(id);
      continue;
    }

    const boxes: Box[] = [];
    let boxIndex = 0;
    const orderColorByOrderId = new Map<string, string>();
    let orderColorIndex = 0;

    for (const step of routeSteps) {
      if (!isObject(step)) continue;
      const dimensionGoods = step.dimensionGoods;
      if (!isArray(dimensionGoods)) continue;

      const orderId = isString(step.id) ? step.id : `order-${orderColorIndex}`;
      let orderColor = orderColorByOrderId.get(orderId);
      if (orderColor === undefined) {
        orderColor = getColor(orderColorIndex);
        orderColorByOrderId.set(orderId, orderColor);
        orderColorIndex += 1;
      }

      for (const good of dimensionGoods) {
        if (!isObject(good)) continue;
        const gId = good.id;
        const gHeight = good.height;
        const gWidth = good.width;
        const gLength = good.length;
        const description = good.description;
        const placement = good.placement;

        if (!isNumber(gHeight) || !isNumber(gWidth) || !isNumber(gLength)) {
          return { success: false, error: 'dimensionGoods[].height, width, length обязательны и должны быть числами' };
        }
        if (!isObject(placement)) {
          return { success: false, error: 'dimensionGoods[].placement обязателен' };
        }
        const coords = placement.coordinates;
        if (!isObject(coords)) {
          return { success: false, error: 'dimensionGoods[].placement.coordinates обязателен' };
        }
        const cx = coords.x;
        const cy = coords.y;
        const cz = coords.z;
        if (!isNumber(cx) || !isNumber(cy) || !isNumber(cz)) {
          return { success: false, error: 'placement.coordinates.x, y, z обязательны и должны быть числами' };
        }
        const loadSequence = placement.load_sequence;
        const loadSeq = isNumber(loadSequence) ? loadSequence : undefined;

        const boxId = String(gId ?? `${id}-${boxIndex}`);
        const name = isString(description) ? description : boxId;
        const x = cx + gWidth / 2;
        const y = cy + gHeight / 2;
        const z = cz + gLength / 2;

        boxes.push({
          id: boxId,
          name,
          width: gWidth,
          depth: gLength,
          height: gHeight,
          color: orderColor,
          orientation: 'normal',
          layout2D: { x: cx + gWidth / 2, z: cz + gLength / 2 },
          layout3D: { x, y, z, rotation: 0 },
          placementCoordinates: { x: cx, y: cy, z: cz },
          loadSequence: loadSeq,
          orderId,
        });
        boxIndex += 1;
      }
    }

    byCourier[id] = { container, boxes };
    courierIds.push(id);
  }

  if (courierIds.length === 0) {
    return { success: false, error: 'Не найдено ни одного курьера с валидными данными' };
  }

  return {
    success: true,
    data: { courierIds, byCourier },
  };
}
