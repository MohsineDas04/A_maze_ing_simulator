import React from 'react';
import { Wall, CellValue } from '../types';
import { hasWall, toHex } from '../utils';

interface CellProps {
  value: CellValue;
  index: number;
  isActive: boolean;
  width: number;
  onClick: () => void;
  onMouseEnter: () => void;
}

const Cell: React.FC<CellProps> = ({ value, isActive, onClick, onMouseEnter }) => {
  // Determine border styles based on the bitmask
  // Bit 1 = North, Bit 2 = East, Bit 4 = South, Bit 8 = West
  // If the bit is set (1), the wall exists (is closed).
  
  const borderTop = hasWall(value, Wall.NORTH) ? 'border-t-2 border-t-slate-800' : 'border-t-[1px] border-t-slate-100';
  const borderRight = hasWall(value, Wall.EAST) ? 'border-r-2 border-r-slate-800' : 'border-r-[1px] border-r-slate-100';
  const borderBottom = hasWall(value, Wall.SOUTH) ? 'border-b-2 border-b-slate-800' : 'border-b-[1px] border-b-slate-100';
  const borderLeft = hasWall(value, Wall.WEST) ? 'border-l-2 border-l-slate-800' : 'border-l-[1px] border-l-slate-100';

  return (
    <div
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={`
        relative aspect-square box-border flex items-center justify-center select-none cursor-pointer transition-colors duration-200
        ${borderTop} ${borderRight} ${borderBottom} ${borderLeft}
        ${isActive ? 'bg-blue-500 text-white' : 'bg-white hover:bg-slate-50 text-slate-300'}
      `}
      title={`Value: ${value} (Hex: ${toHex(value)})`}
    >
      {/* Visual helper for small sizes, shows the hex value inside */}
      <span className="text-[10px] font-mono opacity-50">{toHex(value)}</span>
      
      {/* Active Indicator Dot */}
      {isActive && (
        <div className="absolute w-2 h-2 bg-white rounded-full animate-pulse" />
      )}
    </div>
  );
};

export default React.memo(Cell);
