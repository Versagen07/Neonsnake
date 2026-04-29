import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, RotateCcw, Trophy } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2; // Milliseconds to subtract per food eaten
const MIN_SPEED = 50;

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';

function generateFood(snake: Point[]): Point {
  let newFood;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // eslint-disable-next-line no-loop-func
    if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
}

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  // Keep track of the direction the snake *actually* moved last to prevent double-turn reversing into itself.
  const lastProcessedDirectionRef = useRef<Direction>(INITIAL_DIRECTION);
  
  // A queue for rapid key presses
  const directionQueueRef = useRef<Direction[]>([]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  useEffect(() => {
    // Generate initial food that avoids the initial snake
    setFood(generateFood(INITIAL_SNAKE));
    
    // Load high score
    const saved = localStorage.getItem('neonSnakeHighScore');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    lastProcessedDirectionRef.current = INITIAL_DIRECTION;
    directionQueueRef.current = [];
    setScore(0);
    setIsGameOver(false);
    setIsPlaying(true);
    setFood(generateFood(INITIAL_SNAKE));
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (!isPlaying || isGameOver) {
      if (e.key === ' ' || e.key === 'Enter') {
        startGame();
      }
      return;
    }

    let nextDir: Direction | null = null;
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        nextDir = 'UP';
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        nextDir = 'DOWN';
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        nextDir = 'LEFT';
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        nextDir = 'RIGHT';
        break;
    }

    if (nextDir) {
      const lastInQueue = directionQueueRef.current.length > 0
        ? directionQueueRef.current[directionQueueRef.current.length - 1]
        : lastProcessedDirectionRef.current;

      const isOpposite = (
        (nextDir === 'UP' && lastInQueue === 'DOWN') ||
        (nextDir === 'DOWN' && lastInQueue === 'UP') ||
        (nextDir === 'LEFT' && lastInQueue === 'RIGHT') ||
        (nextDir === 'RIGHT' && lastInQueue === 'LEFT')
      );

      if (!isOpposite && nextDir !== lastInQueue) {
        directionQueueRef.current.push(nextDir);
      }
    }
  }, [isPlaying, isGameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    const currentSpeed = Math.max(MIN_SPEED, INITIAL_SPEED - score * SPEED_INCREMENT);

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        let currentDir = lastProcessedDirectionRef.current;
        if (directionQueueRef.current.length > 0) {
          currentDir = directionQueueRef.current.shift()!;
          lastProcessedDirectionRef.current = currentDir;
          setDirection(currentDir);
        }

        const newHead = { ...head };

        switch (currentDir) {
          case 'UP': newHead.y -= 1; break;
          case 'DOWN': newHead.y += 1; break;
          case 'LEFT': newHead.x -= 1; break;
          case 'RIGHT': newHead.x += 1; break;
        }

        // Collision with walls
        if (
          newHead.x < 0 || newHead.x >= GRID_SIZE ||
          newHead.y < 0 || newHead.y >= GRID_SIZE ||
          prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
        ) {
          setIsGameOver(true);
          setIsPlaying(false);
          if (score > highScore) {
            setHighScore(score);
            localStorage.setItem('neonSnakeHighScore', score.toString());
          }
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Eat food
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail
        }

        return newSnake;
      });
    };

    const gameLoop = setInterval(moveSnake, currentSpeed);
    return () => clearInterval(gameLoop);
  }, [isPlaying, isGameOver, food, score, highScore]);

  return (
    <div className="flex flex-col items-center">
      <div className="flex justify-between items-center w-full max-w-[400px] mb-6 border-b border-cyan-500/30 pb-4">
        <div className="flex flex-col">
          <span className="text-cyan-400/60 font-mono text-xs uppercase tracking-widest">Score</span>
          <span className="text-3xl font-bold text-cyan-400 [text-shadow:0_0_10px_rgba(34,211,238,0.5)] font-mono">{score.toString().padStart(4, '0')}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-fuchsia-400/60 font-mono text-xs uppercase tracking-widest flex items-center gap-1">
            <Trophy className="w-3 h-3" /> High Score
          </span>
          <span className="text-2xl font-bold text-fuchsia-400 [text-shadow:0_0_10px_rgba(217,70,239,0.5)] font-mono">{highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      <div className="relative bg-gray-900/50 backdrop-blur-sm border-2 border-cyan-500/50 rounded-xl p-1 shadow-[0_0_30px_rgba(34,211,238,0.15)] ring-1 ring-cyan-500/20">
        {/* Game Grid */}
        <div 
          className="grid gap-[1px] bg-gray-800/50 rounded-lg overflow-hidden"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            width: 'min(100vw - 3rem, 400px)',
            height: 'min(100vw - 3rem, 400px)',
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnake = snake.some(s => s.x === x && s.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div 
                key={i} 
                className={`
                  w-full h-full rounded-[1px] transition-colors duration-100
                  ${isHead ? 'bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.9)] z-10' : 
                    isSnake ? 'bg-cyan-500 shadow-[0_0_5px_rgba(6,182,212,0.6)] opacity-80' : 
                    isFood ? 'bg-fuchsia-500 shadow-[0_0_10px_rgba(217,70,239,0.9)] animate-pulse rounded-full scale-75' : 
                    'bg-gray-900/40'}
                `}
              />
            );
          })}
        </div>

        {/* Overlay */}
        <AnimatePresence>
          {(!isPlaying || isGameOver) && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gray-950/80 backdrop-blur-sm rounded-lg"
            >
              <div className="text-center p-6 border border-cyan-500/30 rounded-2xl bg-gray-900 shadow-[0_0_30px_rgba(34,211,238,0.2)]">
                {isGameOver ? (
                  <>
                    <h2 className="text-3xl font-bold text-red-500 mb-2 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]">SYSTEM FAILURE</h2>
                    <p className="text-cyan-400 mb-6 font-mono text-sm uppercase tracking-widest">Score: {score}</p>
                    <button 
                      onClick={startGame}
                      className="flex items-center justify-center gap-2 w-full py-3 px-6 bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-bold rounded-lg transition-all shadow-[0_0_15px_rgba(34,211,238,0.5)] hover:shadow-[0_0_25px_rgba(34,211,238,0.8)]"
                    >
                      <RotateCcw className="w-5 h-5" /> REBOOT SYSTEM
                    </button>
                  </>
                ) : (
                  <>
                    <h2 className="text-3xl font-bold text-cyan-400 mb-2 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]">NEON SNAKE</h2>
                    <p className="text-fuchsia-400 mb-6 font-mono text-sm">Use arrow keys or WASD to move</p>
                    <button 
                      onClick={startGame}
                      className="flex items-center justify-center gap-2 w-full py-3 px-6 bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-bold rounded-lg transition-all shadow-[0_0_15px_rgba(34,211,238,0.5)] hover:shadow-[0_0_25px_rgba(34,211,238,0.8)]"
                    >
                      <Play className="w-5 h-5 fill-current" /> INITIALIZE
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Mobile controls (visible only on small screens) */}
      <div className="mt-8 grid grid-cols-3 gap-2 sm:hidden w-[200px]">
        <div />
        <button onTouchStart={(e) => { e.preventDefault(); if (direction !== 'DOWN') setDirection('UP'); }} className="bg-gray-800/80 p-4 rounded-lg flex justify-center text-cyan-400 active:bg-cyan-500 active:text-gray-900 border border-cyan-500/30">↑</button>
        <div />
        <button onTouchStart={(e) => { e.preventDefault(); if (direction !== 'RIGHT') setDirection('LEFT'); }} className="bg-gray-800/80 p-4 rounded-lg flex justify-center text-cyan-400 active:bg-cyan-500 active:text-gray-900 border border-cyan-500/30">←</button>
        <button onTouchStart={(e) => { e.preventDefault(); if (direction !== 'UP') setDirection('DOWN'); }} className="bg-gray-800/80 p-4 rounded-lg flex justify-center text-cyan-400 active:bg-cyan-500 active:text-gray-900 border border-cyan-500/30">↓</button>
        <button onTouchStart={(e) => { e.preventDefault(); if (direction !== 'LEFT') setDirection('RIGHT'); }} className="bg-gray-800/80 p-4 rounded-lg flex justify-center text-cyan-400 active:bg-cyan-500 active:text-gray-900 border border-cyan-500/30">→</button>
      </div>
    </div>
  );
}
