import { useState, useEffect, useCallback, useRef } from 'react';
import { Point, Direction, GameStatus } from '../types';
import { GRID_SIZE, INITIAL_SNAKE, INITIAL_DIRECTION, INITIAL_SPEED, SPEED_DECREMENT, MIN_SPEED } from '../constants';
import { useInterval } from './useInterval';

// Helper to generate random food coordinate not on snake
const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    const onSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (!onSnake) break;
  }
  return newFood;
};

export const useSnakeGame = () => {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 }); // Initial placeholder
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  // Use a ref to track direction changes within a single tick to prevent rapid double-turns (e.g., UP -> LEFT -> DOWN in <100ms causing collision)
  const directionQueue = useRef<Direction[]>([]);

  useEffect(() => {
    // Load high score
    const stored = localStorage.getItem('snake_highscore');
    if (stored) setHighScore(parseInt(stored, 10));
    // Initial random food
    setFood(generateFood(INITIAL_SNAKE));
  }, []);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snake_highscore', score.toString());
    }
  }, [score, highScore]);

  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setScore(0);
    setStatus(GameStatus.IDLE);
    setDirection(INITIAL_DIRECTION);
    directionQueue.current = [];
    setSpeed(INITIAL_SPEED);
    setFood(generateFood(INITIAL_SNAKE));
  }, []);

  const startGame = useCallback(() => {
    setStatus(GameStatus.PLAYING);
  }, []);

  const pauseGame = useCallback(() => {
    if (status === GameStatus.PLAYING) setStatus(GameStatus.PAUSED);
    else if (status === GameStatus.PAUSED) setStatus(GameStatus.PLAYING);
  }, [status]);

  const changeDirection = useCallback((newDir: Direction) => {
    // Add to queue, process in game loop
    const currentLastDir = directionQueue.current.length > 0 
      ? directionQueue.current[directionQueue.current.length - 1] 
      : direction;
    
    // Prevent reversing direction
    const isOpposite = 
      (newDir === Direction.UP && currentLastDir === Direction.DOWN) ||
      (newDir === Direction.DOWN && currentLastDir === Direction.UP) ||
      (newDir === Direction.LEFT && currentLastDir === Direction.RIGHT) ||
      (newDir === Direction.RIGHT && currentLastDir === Direction.LEFT);

    if (!isOpposite) {
       // Limit queue size to prevent backlog of inputs
       if (directionQueue.current.length < 2) {
         directionQueue.current.push(newDir);
       }
    }
  }, [direction]);

  const moveSnake = useCallback(() => {
    if (status !== GameStatus.PLAYING) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      
      // Determine next direction from queue or keep current
      let nextDir = direction;
      if (directionQueue.current.length > 0) {
        nextDir = directionQueue.current.shift() as Direction;
        setDirection(nextDir);
      }

      const newHead = { ...head };

      switch (nextDir) {
        case Direction.UP: newHead.y -= 1; break;
        case Direction.DOWN: newHead.y += 1; break;
        case Direction.LEFT: newHead.x -= 1; break;
        case Direction.RIGHT: newHead.x += 1; break;
      }

      // 1. Check Wall Collision
      if (
        newHead.x < 0 || 
        newHead.x >= GRID_SIZE || 
        newHead.y < 0 || 
        newHead.y >= GRID_SIZE
      ) {
        setStatus(GameStatus.GAME_OVER);
        return prevSnake;
      }

      // 2. Check Self Collision
      // We don't check the very last tail segment because it will move forward unless we ate food
      // However, simpler logic is: does newHead exist in current snake body?
      // Note: If we are not eating, the tail moves. So colliding with the *current* tail is actually safe if we don't grow.
      // But standard implementation usually checks collision with all current segments except maybe the last one if not growing.
      // Let's stick to strict collision for safety.
      if (prevSnake.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
         // Exception: if the head hits the tail, but the tail is moving away?
         // In a grid based discrete movement, if head moves to where tail was, and tail moves away, it's safe.
         // But calculating that cleanly inside the state update is tricky.
         // Usually strict collision (including tail) is acceptable for snake.
         // Let's refine: if newHead === lastSegment and we are NOT eating, it's valid.
         const isTail = newHead.x === prevSnake[prevSnake.length - 1].x && newHead.y === prevSnake[prevSnake.length - 1].y;
         if (!isTail || (newHead.x === food.x && newHead.y === food.y)) {
            // If we hit the tail AND we are eating, the tail stays, so CRASH.
            // If we hit the tail AND we are NOT eating, the tail moves, so OK.
            // Actually, let's just simple check:
            // If newHead is in prevSnake (excluding the very last one if we aren't growing), crash.
            
            // Simplified: Crash if in body.
            // To be precise:
            // We need to know if we eat BEFORE we check self collision? No.
            // Let's just do the standard check.
            if (prevSnake.some((seg, index) => index !== prevSnake.length - 1 && seg.x === newHead.x && seg.y === newHead.y)) {
                setStatus(GameStatus.GAME_OVER);
                return prevSnake;
            }
         }
      }

      const newSnake = [newHead, ...prevSnake];

      // 3. Check Food
      if (newHead.x === food.x && newHead.y === food.y) {
        // Ate food
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
        setSpeed(s => Math.max(MIN_SPEED, s - SPEED_DECREMENT));
        // Don't pop tail (grow)
      } else {
        // Move forward (pop tail)
        newSnake.pop();
        // Late self-collision check for the tail case handled implicitly? 
        // If we hit the tail (which is now gone), we are fine. 
        // If we hit the body (which remains), we crashed above.
        
        // Re-verify self collision including the tail "just in case" logic above was too loose?
        // The logic: `prevSnake.some(seg => ...)` checks the OLD state.
        // If we hit the old tail position, and we didn't eat, the tail is removed. So it's safe.
        // The check `index !== prevSnake.length - 1` allows moving into the current tail's spot.
      }
      
      return newSnake;
    });
  }, [direction, food, status]);

  useInterval(moveSnake, status === GameStatus.PLAYING ? speed : null);

  return {
    snake,
    food,
    score,
    highScore,
    status,
    resetGame,
    startGame,
    pauseGame,
    changeDirection
  };
};