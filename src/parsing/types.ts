import type { Box } from '../data/mockBoxes';

export interface ContainerDimensions {
  width: number;
  depth: number;
  height: number;
}

export interface ParsedPlanningData {
  courierIds: string[];
  byCourier: Record<
    string,
    {
      container: ContainerDimensions;
      boxes: Box[];
    }
  >;
}

export type ParseResult =
  | { success: true; data: ParsedPlanningData }
  | { success: false; error: string };
