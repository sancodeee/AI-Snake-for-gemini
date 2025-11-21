import React, { useMemo } from 'react';
import { Point } from '../types';
import { GRID_SIZE } from '../constants';

interface GameBoardProps {
  snake: Point[];
  food: Point;
  isGameOver: boolean;
}

const GameBoard: React.FC<GameBoardProps> = ({ snake, food, isGameOver }) => {
  // Create grid array for rendering
  const grid = useMemo(() => Array.from({ length: GRID_SIZE * GRID_SIZE }), []);

  const getCellClass = (index: number) => {
    const x = index % GRID_SIZE;
    const y = Math.floor(index / GRID_SIZE);
    
    const isFood = food.x === x && food.y === y;
    // Find if this cell is part of the snake
    const snakeIndex = snake.findIndex(s => s.x === x && s.y === y);
    const isHead = snakeIndex === 0;
    const isBody = snakeIndex > 0;

    let classes = "w-full h-full rounded-sm transition-all duration-100 ";

    if (isHead) {
      classes += isGameOver ? "bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)] z-10 scale-110" : "bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.8)] z-10 scale-110";
    } else if (isBody) {
      // Fade effect for tail
      const opacity = Math.max(0.4, 1 - snakeIndex / (snake.length + 5));
      classes += `bg-emerald-600/90`;
      // We apply opacity via style below for dynamic calc if needed, or just use a solid color for retro feel
    } else if (isFood) {
      classes += "bg-rose-500 rounded-full shadow-[0_0_15px_rgba(244,63,94,0.8)] animate-pulse scale-90";
    } else {
      classes += "bg-slate-800/50";
    }

    return classes;
  };

  return (
    <div 
      className="relative bg-slate-900 p-1 rounded-lg border-4 border-slate-700 shadow-2xl"
      style={{
        width: 'min(90vw, 500px)',
        height: 'min(90vw, 500px)',
      }}
    >
      <div 
        className="grid w-full h-full gap-px"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
        }}
      >
        {grid.map((_, i) => (
          <div key={i} className="relative">
             <div className={getCellClass(i)} />
          </div>
        ))}
      </div>
      
      {/* Overlay for Game Over */}
      {isGameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-lg z-20 animation-fade-in">
          <div className="text-center p-6 bg-slate-800 border-2 border-red-500 rounded-xl shadow-2xl transform animate-bounce-slight">
            <h2 className="text-3xl font-bold text-red-500 mb-2 font-pixel">GAME OVER</h2>
            <p className="text-slate-300 mb-4">再接再厉!</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameBoard;