import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Play, Pause, RotateCcw } from 'lucide-react';
import { Direction, GameStatus } from '../types';

interface ControlsProps {
  onDirectionChange: (dir: Direction) => void;
  status: GameStatus;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

const Controls: React.FC<ControlsProps> = ({ onDirectionChange, status, onStart, onPause, onReset }) => {
  
  const handlePadClick = (e: React.MouseEvent | React.TouchEvent, dir: Direction) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent double firing on some devices
    onDirectionChange(dir);
  };

  return (
    <div className="w-full max-w-md mt-6 flex flex-col items-center gap-6">
      {/* Action Buttons */}
      <div className="flex gap-4">
        {status === GameStatus.IDLE || status === GameStatus.GAME_OVER ? (
          <button
            onClick={status === GameStatus.GAME_OVER ? onReset : onStart}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-bold rounded-full shadow-[0_4px_0_rgb(6,95,70)] active:shadow-none active:translate-y-1 transition-all"
          >
            {status === GameStatus.GAME_OVER ? <RotateCcw size={20} /> : <Play size={20} />}
            <span>{status === GameStatus.GAME_OVER ? '重玩' : '开始'}</span>
          </button>
        ) : (
          <button
            onClick={onPause}
            className="flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-bold rounded-full shadow-[0_4px_0_rgb(180,83,9)] active:shadow-none active:translate-y-1 transition-all"
          >
            {status === GameStatus.PAUSED ? <Play size={20} /> : <Pause size={20} />}
            <span>{status === GameStatus.PAUSED ? '继续' : '暂停'}</span>
          </button>
        )}
      </div>

      {/* D-Pad (Visible mostly on mobile, but functional on desktop too) */}
      <div className="grid grid-cols-3 gap-2 p-4 bg-slate-800 rounded-full shadow-inner lg:hidden">
        <div />
        <button 
            className="w-14 h-14 flex items-center justify-center bg-slate-700 rounded-lg shadow-[0_4px_0_rgb(30,41,59)] active:shadow-none active:translate-y-1 text-slate-200"
            onPointerDown={(e) => handlePadClick(e, Direction.UP)}
        >
            <ArrowUp size={28} />
        </button>
        <div />
        
        <button 
            className="w-14 h-14 flex items-center justify-center bg-slate-700 rounded-lg shadow-[0_4px_0_rgb(30,41,59)] active:shadow-none active:translate-y-1 text-slate-200"
            onPointerDown={(e) => handlePadClick(e, Direction.LEFT)}
        >
            <ArrowLeft size={28} />
        </button>
        <div className="w-14 h-14 flex items-center justify-center bg-slate-900 rounded-full">
            <div className="w-4 h-4 bg-slate-600 rounded-full" />
        </div>
        <button 
            className="w-14 h-14 flex items-center justify-center bg-slate-700 rounded-lg shadow-[0_4px_0_rgb(30,41,59)] active:shadow-none active:translate-y-1 text-slate-200"
            onPointerDown={(e) => handlePadClick(e, Direction.RIGHT)}
        >
            <ArrowRight size={28} />
        </button>

        <div />
        <button 
            className="w-14 h-14 flex items-center justify-center bg-slate-700 rounded-lg shadow-[0_4px_0_rgb(30,41,59)] active:shadow-none active:translate-y-1 text-slate-200"
            onPointerDown={(e) => handlePadClick(e, Direction.DOWN)}
        >
            <ArrowDown size={28} />
        </button>
        <div />
      </div>
      
      <div className="hidden lg:flex text-slate-500 text-sm gap-4">
         <span className="flex items-center gap-1"><span className="px-2 py-1 border border-slate-600 rounded bg-slate-800">W</span> 上</span>
         <span className="flex items-center gap-1"><span className="px-2 py-1 border border-slate-600 rounded bg-slate-800">S</span> 下</span>
         <span className="flex items-center gap-1"><span className="px-2 py-1 border border-slate-600 rounded bg-slate-800">A</span> 左</span>
         <span className="flex items-center gap-1"><span className="px-2 py-1 border border-slate-600 rounded bg-slate-800">D</span> 右</span>
      </div>
    </div>
  );
};

export default Controls;