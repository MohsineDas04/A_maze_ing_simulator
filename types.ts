export enum Wall {
  NORTH = 1,
  EAST = 2,
  SOUTH = 4,
  WEST = 8,
}

export type CellValue = number; // 0-15 representing the bitmask of CLOSED walls

export interface MazeConfig {
  width: number;
  height: number;
  isFilled: boolean; // true = start with walls (15), false = start empty (0)
}

export interface GridState {
  cells: CellValue[];
  activeCellIndex: number | null; // For manual simulation cursor
}
