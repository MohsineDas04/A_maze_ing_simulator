import { Wall, CellValue } from './types';

// Convert integer (0-15) to Hex char (0-F)
export const toHex = (val: number): string => {
  if (val === undefined || val === null) return '0';
  return val.toString(16).toUpperCase();
};

export const getIndex = (x: number, y: number, width: number): number => {
  return y * width + x;
};

export const getCoords = (index: number, width: number): { x: number; y: number } => {
  return {
    x: index % width,
    y: Math.floor(index / width),
  };
};

// Check if a specific wall is CLOSED
export const hasWall = (cellValue: CellValue, wall: Wall): boolean => {
  return (cellValue & wall) !== 0;
};

// Toggle a wall (open <-> close)
export const toggleWall = (cellValue: CellValue, wall: Wall): CellValue => {
  return cellValue ^ wall;
};

// Open a wall specifically (set bit to 0)
// The project says: "1 means walls are closed". So "open" means removing the bit.
export const openWall = (cellValue: CellValue, wall: Wall): CellValue => {
  return cellValue & ~wall;
};

// Close a wall specifically (set bit to 1)
export const closeWall = (cellValue: CellValue, wall: Wall): CellValue => {
  return cellValue | wall;
};

export const getOppositeWall = (wall: Wall): Wall => {
  switch (wall) {
    case Wall.NORTH: return Wall.SOUTH;
    case Wall.SOUTH: return Wall.NORTH;
    case Wall.EAST: return Wall.WEST;
    case Wall.WEST: return Wall.EAST;
    default: return 0 as unknown as Wall;
  }
};
