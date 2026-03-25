/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Trophy, RefreshCw, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  color: string;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

interface Point {
  x: number;
  y: number;
}

// --- Constants ---
const GRID_SIZE = 12;
const INITIAL_SNAKE: Point[] = [
  { x: 6, y: 6 },
  { x: 6, y: 7 },
  { x: 6, y: 8 },
];
const INITIAL_DIRECTION: Direction = 'UP';
const GAME_SPEED = 130;

const TRACKS: Track[] = [
  {
    id: 1,
    title: "Neon Pulse",
    artist: "AI Synth",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    color: "#00f2ff", // Cyan
  },
  {
    id: 2,
    title: "Cyber Drift",
    artist: "Neural Beats",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "#ff00ff", // Magenta
  },
  {
    id: 3,
    title: "Midnight Glitch",
    artist: "Bit Stream",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    color: "#39ff14", // Lime
  },
];

export default function App() {
  // --- Game State ---
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 3, y: 3 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  
  // --- Music State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  // --- Game Logic ---
  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    setFood(newFood);
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    generateFood(INITIAL_SNAKE);
  };

  const moveSnake = useCallback(() => {
    if (isPaused || isGameOver) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Check collisions
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        setIsGameOver(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        generateFood(newSnake);
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isPaused, isGameOver, score, highScore, generateFood]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': case 's': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': case 'a': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': case 'd': if (direction !== 'LEFT') setDirection('RIGHT'); break;
        case ' ': setIsPaused(p => !p); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  // --- Music Logic ---
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const skipTrack = (dir: 'next' | 'prev') => {
    if (dir === 'next') {
      setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    } else {
      setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    }
    setIsPlaying(true);
  };

  const CELL_SIZE = 14;

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-cyan-500/30 overflow-hidden flex flex-col items-center justify-center p-1">
      {/* Background Glow */}
      <div 
        className="fixed inset-0 pointer-events-none transition-colors duration-1000 opacity-5"
        style={{ 
          background: `radial-gradient(circle at center, ${currentTrack.color} 0%, transparent 70%)` 
        }}
      />

      {/* Header */}
      <motion.div 
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="z-10 mb-2 text-center"
      >
        <h1 className="text-xl font-black tracking-tighter italic uppercase" style={{ color: currentTrack.color, textShadow: `0 0 10px ${currentTrack.color}66` }}>
          Neon Rhythm
        </h1>
        <div className="flex items-center justify-center gap-3 text-zinc-400 font-mono text-[8px] uppercase tracking-widest">
          <span>Score: <span className="text-white">{score}</span></span>
          <span>Best: <span className="text-white">{highScore}</span></span>
        </div>
      </motion.div>

      {/* Game Board */}
      <div className="relative z-10">
        <div 
          className="relative bg-zinc-900/80 backdrop-blur-xl border rounded overflow-hidden shadow-xl transition-all duration-500"
          style={{ 
            borderColor: currentTrack.color,
            boxShadow: `0 0 20px ${currentTrack.color}11`,
            width: GRID_SIZE * CELL_SIZE,
            height: GRID_SIZE * CELL_SIZE
          }}
        >
          {/* Snake */}
          {snake.map((segment, i) => (
            <motion.div
              key={`${segment.x}-${segment.y}-${i}`}
              className="absolute rounded-[1px]"
              initial={false}
              animate={{
                left: segment.x * CELL_SIZE,
                top: segment.y * CELL_SIZE,
                backgroundColor: i === 0 ? '#fff' : currentTrack.color,
                boxShadow: i === 0 ? `0 0 5px #fff` : `0 0 2px ${currentTrack.color}`,
              }}
              style={{ width: CELL_SIZE - 2, height: CELL_SIZE - 2, margin: 1 }}
            />
          ))}

          {/* Food */}
          <motion.div
            className="absolute rounded-full bg-white"
            animate={{
              left: food.x * CELL_SIZE,
              top: food.y * CELL_SIZE,
              scale: [1, 1.1, 1],
            }}
            transition={{ repeat: Infinity, duration: 1 }}
            style={{ width: CELL_SIZE - 6, height: CELL_SIZE - 6, margin: 3 }}
          />

          {/* Overlays */}
          <AnimatePresence>
            {(isPaused || isGameOver) && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-zinc-950/90 backdrop-blur-sm"
              >
                {isGameOver ? (
                  <div className="text-center p-2">
                    <h2 className="text-lg font-bold text-red-500 uppercase tracking-tighter">Fail</h2>
                    <button 
                      onClick={resetGame}
                      className="mt-2 px-4 py-1.5 bg-white text-black font-bold rounded-full text-[10px] hover:scale-105 active:scale-95 transition-transform"
                    >
                      Reboot
                    </button>
                  </div>
                ) : (
                  <div className="text-center p-2">
                    <h2 className="text-lg font-bold text-white uppercase tracking-tighter">Pause</h2>
                    <button 
                      onClick={() => setIsPaused(false)}
                      className="mt-2 px-4 py-1.5 bg-white text-black font-bold rounded-full text-[10px] hover:scale-105 active:scale-95 transition-transform"
                    >
                      Play
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Music Player Bar - Ultra Compact */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mt-4 z-30 w-full max-w-[180px]"
      >
        <div className="bg-zinc-900/90 border border-white/5 backdrop-blur-2xl rounded-lg p-2 shadow-lg flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-[10px] truncate">{currentTrack.title}</h3>
          </div>

          <div className="flex items-center gap-1">
            <button onClick={() => skipTrack('prev')} className="p-1 text-zinc-500 hover:text-white"><SkipBack size={12} /></button>
            <button onClick={togglePlay} className="w-6 h-6 bg-white text-black rounded-full flex items-center justify-center">
              {isPlaying ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" className="ml-0.5" />}
            </button>
            <button onClick={() => skipTrack('next')} className="p-1 text-zinc-500 hover:text-white"><SkipForward size={12} /></button>
          </div>
        </div>
      </motion.div>

      <audio ref={audioRef} src={currentTrack.url} onEnded={() => skipTrack('next')} />
    </div>
  );
}
