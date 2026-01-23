import React, { useState, useEffect, useCallback } from 'react';
import { MazeConfig, GridState, Wall } from './types';
import { getIndex, getCoords, openWall, hasWall, getOppositeWall, toHex } from './utils';
import Cell from './components/Cell';
import Controls from './components/Controls';
import { Eye, Copy } from 'lucide-react';

const App: React.FC = () => {
  // Default config matches reasonable visualization size
  const [config, setConfig] = useState<MazeConfig>({
    width: 15,
    height: 10,
    isFilled: true,
  });

  // Initialize Grid synchronously to match default config and prevent first-render empty grid issues
  const [grid, setGrid] = useState<number[]>(() => {
    return new Array(15 * 10).fill(15); // Default filled
  });
  
  const [activeCell, setActiveCell] = useState<number | null>(0);
  const [hoveredCell, setHoveredCell] = useState<number | null>(null);

  // History for Undo functionality
  const [history, setHistory] = useState<{ grid: number[]; activeCell: number | null }[]>([]);

  // Initialize/Reset Grid
  const resetGrid = useCallback(() => {
    const totalCells = config.width * config.height;
    // 15 = 1111 (binary) = All walls closed
    // 0 = 0000 (binary) = All walls open
    const initialValue = config.isFilled ? 15 : 0;
    
    // Only update if dimensions or fill status actually necessitate a change
    // This simple check prevents unnecessary re-renders but basic array creation is cheap
    setGrid(new Array(totalCells).fill(initialValue));
    setActiveCell(0); // Reset cursor to top-left
    setHistory([]); // Clear history
  }, [config]);

  // Effect to handle config changes
  useEffect(() => {
    resetGrid();
  }, [config, resetGrid]);

  // Handle Undo
  const handleUndo = () => {
    if (history.length === 0) return;
    
    const previousState = history[history.length - 1];
    setGrid(previousState.grid);
    setActiveCell(previousState.activeCell);
    
    setHistory(prev => prev.slice(0, -1));
  };

  // Handle cell interaction (Carving logic)
  const handleCellClick = (index: number) => {
    if (activeCell === null) {
      setActiveCell(index);
      return;
    }

    if (activeCell === index) {
      setActiveCell(null);
      return;
    }

    // Check if clicked cell is a neighbor of active cell
    const current = getCoords(activeCell, config.width);
    const target = getCoords(index, config.width);
    const dx = target.x - current.x;
    const dy = target.y - current.y;

    // Must be adjacent
    if (Math.abs(dx) + Math.abs(dy) !== 1) {
      // Just select the new one if it's not a neighbor (teleport)
      setActiveCell(index);
      return;
    }

    // Determine direction
    let wallDir: Wall | null = null;
    if (dy === -1) wallDir = Wall.NORTH;
    else if (dy === 1) wallDir = Wall.SOUTH;
    else if (dx === 1) wallDir = Wall.EAST;
    else if (dx === -1) wallDir = Wall.WEST;

    if (wallDir) {
      // Save current state to history before modifying
      setHistory(prev => [...prev, { grid: [...grid], activeCell }]);

      const newGrid = [...grid];
      
      // Simulating algorithm:
      // 1. Remove wall from Current Cell in that direction
      // 2. Remove opposite wall from Neighbor Cell
      
      // Open wall in Current
      newGrid[activeCell] = openWall(newGrid[activeCell], wallDir);
      
      // Open opposite wall in Target
      newGrid[index] = openWall(newGrid[index], getOppositeWall(wallDir));

      setGrid(newGrid);
      setActiveCell(index); // Move "player" to new cell
    }
  };

  // Simple DFS Generator for demonstration
  const generateDFS = () => {
    // Save state before generating whole maze
    setHistory(prev => [...prev, { grid: [...grid], activeCell }]);

    const width = config.width;
    const height = config.height;
    const total = width * height;
    const newGrid = new Array(total).fill(15); // Start full walls
    const visited = new Set<number>();
    
    const stack: number[] = [0];
    visited.add(0);

    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const { x, y } = getCoords(current, width);
      
      const neighbors: { idx: number; dir: Wall }[] = [];

      // Check North
      if (y > 0 && !visited.has(getIndex(x, y - 1, width))) 
        neighbors.push({ idx: getIndex(x, y - 1, width), dir: Wall.NORTH });
      // Check East
      if (x < width - 1 && !visited.has(getIndex(x + 1, y, width))) 
        neighbors.push({ idx: getIndex(x + 1, y, width), dir: Wall.EAST });
      // Check South
      if (y < height - 1 && !visited.has(getIndex(x, y + 1, width))) 
        neighbors.push({ idx: getIndex(x, y + 1, width), dir: Wall.SOUTH });
      // Check West
      if (x > 0 && !visited.has(getIndex(x - 1, y, width))) 
        neighbors.push({ idx: getIndex(x - 1, y, width), dir: Wall.WEST });

      if (neighbors.length > 0) {
        // Random neighbor
        const chosen = neighbors[Math.floor(Math.random() * neighbors.length)];
        
        // Remove walls
        newGrid[current] = openWall(newGrid[current], chosen.dir);
        newGrid[chosen.idx] = openWall(newGrid[chosen.idx], getOppositeWall(chosen.dir));

        visited.add(chosen.idx);
        stack.push(chosen.idx);
      } else {
        stack.pop();
      }
    }
    setGrid(newGrid);
    setActiveCell(null);
  };

  // Generate Output String (Hex representation)
  const generateOutputString = () => {
    // Guard: If grid size mismatch (e.g. during resize render cycle), prevent crash
    if (grid.length !== config.width * config.height) {
        return "Resizing...";
    }

    let output = '';
    for (let y = 0; y < config.height; y++) {
      for (let x = 0; x < config.width; x++) {
        const val = grid[getIndex(x, y, config.width)];
        // Safe access
        if (val !== undefined) {
           output += toHex(val);
        } else {
           output += "F"; // Fallback
        }
      }
      output += '\n';
    }
    return output;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Header & Controls */}
        <div className="lg:col-span-3 space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-2">
              A-Maze-ing Tool
            </h1>
            <p className="text-slate-400 text-sm">
              Visually simulate the 42 Project logic. <br/>
              Click blue cell then neighbor to carve.
            </p>
          </div>

          <Controls 
            config={config} 
            setConfig={setConfig} 
            onReset={resetGrid} 
            onGenerate={generateDFS}
            onCarveExample={generateDFS}
            onUndo={handleUndo}
            canUndo={history.length > 0}
          />

          {/* Inspector */}
          <div className="bg-slate-900 border border-slate-700 p-4 rounded-lg">
             <h3 className="text-sm font-bold text-slate-400 mb-2 flex items-center gap-2">
                <Eye size={16} /> Cell Inspector
             </h3>
             {hoveredCell !== null && grid[hoveredCell] !== undefined ? (
               <div className="text-xs space-y-1 font-mono">
                 <p>Index: <span className="text-blue-400">{hoveredCell}</span> (x:{getCoords(hoveredCell, config.width).x}, y:{getCoords(hoveredCell, config.width).y})</p>
                 <p>Value: <span className="text-green-400">{grid[hoveredCell]}</span> (Hex: <span className="text-yellow-400">{toHex(grid[hoveredCell])}</span>)</p>
                 <div className="grid grid-cols-2 gap-1 mt-2 text-[10px] text-center">
                   <div className={`p-1 rounded ${hasWall(grid[hoveredCell], Wall.NORTH) ? 'bg-red-900/50 text-red-200' : 'bg-green-900/50 text-green-200'}`}>NORTH (1)</div>
                   <div className={`p-1 rounded ${hasWall(grid[hoveredCell], Wall.EAST) ? 'bg-red-900/50 text-red-200' : 'bg-green-900/50 text-green-200'}`}>EAST (2)</div>
                   <div className={`p-1 rounded ${hasWall(grid[hoveredCell], Wall.WEST) ? 'bg-red-900/50 text-red-200' : 'bg-green-900/50 text-green-200'}`}>WEST (8)</div>
                   <div className={`p-1 rounded ${hasWall(grid[hoveredCell], Wall.SOUTH) ? 'bg-red-900/50 text-red-200' : 'bg-green-900/50 text-green-200'}`}>SOUTH (4)</div>
                 </div>
               </div>
             ) : (
               <p className="text-xs text-slate-500 italic">Hover over the grid...</p>
             )}
          </div>
        </div>

        {/* Main Grid Area */}
        <div className="lg:col-span-6 flex flex-col items-center justify-start min-h-[500px]">
          <div className="bg-white p-4 rounded shadow-2xl overflow-auto max-w-full max-h-[80vh]">
            <div 
              className="grid gap-0 bg-slate-900 border-2 border-slate-900"
              style={{ 
                gridTemplateColumns: `repeat(${config.width}, minmax(1.5rem, 1fr))`,
                width: 'fit-content'
              }}
            >
              {grid.map((val, idx) => (
                <Cell 
                  key={idx}
                  index={idx}
                  value={val}
                  width={config.width}
                  isActive={activeCell === idx}
                  onClick={() => handleCellClick(idx)}
                  onMouseEnter={() => setHoveredCell(idx)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Output Section */}
        <div className="lg:col-span-3">
          <div className="bg-slate-800 rounded-xl shadow-lg p-6 h-full flex flex-col">
            <h2 className="text-xl font-bold border-b border-slate-600 pb-2 mb-4">Hex Output</h2>
            <p className="text-xs text-slate-400 mb-2">Matches <code>IV.5 Output File Format</code>. Copy this to test your validators.</p>
            <div className="relative flex-grow">
              <textarea 
                readOnly
                className="w-full h-full min-h-[300px] bg-black text-green-500 font-mono text-xs p-4 rounded border border-slate-700 resize-none outline-none"
                value={generateOutputString()}
              />
              <button 
                onClick={() => navigator.clipboard.writeText(generateOutputString())}
                className="absolute top-2 right-2 p-2 bg-slate-700 hover:bg-slate-600 text-white rounded shadow"
                title="Copy to clipboard"
              >
                <Copy size={14} />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;
