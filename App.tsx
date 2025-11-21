import React, { useEffect } from 'react';
import { Trophy, Star } from 'lucide-react';
import { useSnakeGame } from './hooks/useSnakeGame';
import GameBoard from './components/GameBoard';
import Controls from './components/Controls';
import { KEY_MAP } from './constants';
import { GameStatus } from './types';

const App: React.FC = () => {
  const {
    snake,
    food,
    score,
    highScore,
    status,
    resetGame,
    startGame,
    pauseGame,
    changeDirection
  } = useSnakeGame();

  // Keyboard listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      
      if (KEY_MAP[e.key]) {
        changeDirection(KEY_MAP[e.key]);
        // Auto-start if idle
        if (status === GameStatus.IDLE) startGame();
      }

      if (e.key === ' ') {
        if (status === GameStatus.PLAYING || status === GameStatus.PAUSED) {
           pauseGame();
        } else if (status === GameStatus.IDLE) {
            startGame();
        } else if (status === GameStatus.GAME_OVER) {
            resetGame();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection, pauseGame, startGame, resetGame, status]);

  return (
    <div className="min-h-screen w-full bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* CRT Scanline Effect */}
      <div className="scanlines"></div>
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-10 left-10 w-64 h-64 bg-emerald-500/30 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-500/30 rounded-full blur-[100px]"></div>
      </div>

      {/* Header */}
      <header className="z-10 flex flex-col items-center mb-6 w-full max-w-lg">
        <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 font-pixel mb-4 tracking-wider drop-shadow-lg">
          SNAKE
        </h1>
        
        {/* Score Board */}
        <div className="flex justify-between w-full bg-slate-900/80 backdrop-blur border border-slate-700 rounded-xl p-4 shadow-lg">
          <div className="flex flex-col items-center w-1/2 border-r border-slate-700">
            <span className="text-slate-400 text-xs uppercase tracking-widest mb-1 flex items-center gap-1">
              <Star size={12} /> 当前分数
            </span>
            <span className="text-3xl font-bold text-white font-mono">{score.toString().padStart(3, '0')}</span>
          </div>
          <div className="flex flex-col items-center w-1/2">
            <span className="text-slate-400 text-xs uppercase tracking-widest mb-1 flex items-center gap-1">
              <Trophy size={12} /> 最高纪录
            </span>
            <span className="text-3xl font-bold text-amber-400 font-mono">{highScore.toString().padStart(3, '0')}</span>
          </div>
        </div>
      </header>

      {/* Game Area */}
      <main className="z-10 flex flex-col items-center justify-center">
        <GameBoard 
          snake={snake} 
          food={food} 
          isGameOver={status === GameStatus.GAME_OVER} 
        />
        
        <Controls 
          onDirectionChange={changeDirection} 
          status={status}
          onStart={startGame}
          onPause={pauseGame}
          onReset={resetGame}
        />
      </main>

      <footer className="mt-8 z-10 text-slate-600 text-xs text-center">
        <p>Use Arrow Keys or WASD to move • Space to Pause</p>
      </footer>
    </div>
  );
};

export default App;