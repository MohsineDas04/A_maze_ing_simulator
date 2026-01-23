import React from 'react';
import { Play, RotateCcw, Undo2 } from 'lucide-react';
import { MazeConfig } from '../types';

interface ControlsProps {
  config: MazeConfig;
  setConfig: React.Dispatch<React.SetStateAction<MazeConfig>>;
  onReset: () => void;
  onGenerate: () => void;
  onCarveExample: () => void;
  onUndo: () => void;
  canUndo: boolean;
}

const Controls: React.FC<ControlsProps> = ({ 
  config, 
  setConfig, 
  onReset, 
  onGenerate, 
  onCarveExample,
  onUndo,
  canUndo
}) => {
  return (
    <div className="bg-slate-800 text-white p-6 rounded-xl shadow-lg space-y-6">
      <h2 className="text-xl font-bold border-b border-slate-600 pb-2">Configuration</h2>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Width</label>
          <input
            type="number"
            min="2"
            max="50"
            value={config.width}
            onChange={(e) => setConfig({ ...config, width: Math.max(2, Math.min(50, parseInt(e.target.value) || 2)) })}
            className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Height</label>
          <input
            type="number"
            min="2"
            max="50"
            value={config.height}
            onChange={(e) => setConfig({ ...config, height: Math.max(2, Math.min(50, parseInt(e.target.value) || 2)) })}
            className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <input
          type="checkbox"
          id="isFilled"
          checked={config.isFilled}
          onChange={(e) => setConfig({ ...config, isFilled: e.target.checked })}
          className="w-4 h-4 text-blue-500 rounded focus:ring-blue-500 bg-slate-900 border-slate-700"
        />
        <label htmlFor="isFilled" className="text-sm font-medium text-slate-300">
          Start Filled (All Walls)
        </label>
      </div>

      <div className="space-y-3 pt-4">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className={`w-full flex items-center justify-center space-x-2 py-2 px-4 rounded transition-colors ${
            canUndo 
              ? 'bg-orange-600 hover:bg-orange-500 text-white' 
              : 'bg-slate-700 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Undo2 size={16} />
          <span>Undo Last Step</span>
        </button>

        <button
          onClick={onReset}
          className="w-full flex items-center justify-center space-x-2 bg-slate-700 hover:bg-slate-600 py-2 px-4 rounded transition-colors"
        >
          <RotateCcw size={16} />
          <span>Reset Grid</span>
        </button>

        <button
          onClick={onCarveExample}
          className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 py-2 px-4 rounded transition-colors font-medium"
        >
          <Play size={16} />
          <span>Auto-Gen (DFS)</span>
        </button>
      </div>

      <div className="text-xs text-slate-400 mt-4 border-t border-slate-700 pt-4">
        <p><strong>Manual Mode:</strong> Click a cell to select it. Click a neighbor to remove the wall between them (simulating the algorithm).</p>
      </div>
    </div>
  );
};

export default Controls;
