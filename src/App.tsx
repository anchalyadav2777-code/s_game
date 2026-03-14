/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Trophy, RefreshCw, Music, Gamepad2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Song {
  id: number;
  title: string;
  artist: string;
  url: string;
  duration: string;
  color: string;
}

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION: Direction = 'UP';
const GAME_SPEED = 150;

const DUMMY_SONGS: Song[] = [
  {
    id: 1,
    title: "Neon Pulse",
    artist: "SynthWave AI",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: "6:12",
    color: "from-purple-500 to-pink-500"
  },
  {
    id: 2,
    title: "Cyber Glide",
    artist: "Digital Dreams",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: "7:05",
    color: "from-cyan-500 to-blue-500"
  },
  {
    id: 3,
    title: "Retro Future",
    artist: "Bit-Rate Beats",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: "5:48",
    color: "from-emerald-500 to-teal-500"
  }
];

export default function App() {
  // --- Music Player State ---
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentSong = DUMMY_SONGS[currentSongIndex];

  // --- Snake Game State ---
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameActive, setIsGameActive] = useState(false);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // --- Music Controls ---
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.log("Audio play failed:", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skipNext = () => {
    setCurrentSongIndex((prev) => (prev + 1) % DUMMY_SONGS.length);
    setIsPlaying(true);
  };

  const skipPrev = () => {
    setCurrentSongIndex((prev) => (prev - 1 + DUMMY_SONGS.length) % DUMMY_SONGS.length);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(e => console.log("Audio play failed:", e));
    }
  }, [currentSongIndex]);

  // --- Snake Game Logic ---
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
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setIsGameOver(false);
    setScore(0);
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameActive(true);
  };

  const moveSnake = useCallback(() => {
    setSnake((prevSnake) => {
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
        setIsGameActive(false);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, generateFood]);

  useEffect(() => {
    if (isGameActive && !isGameOver) {
      gameLoopRef.current = setInterval(moveSnake, GAME_SPEED);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isGameActive, isGameOver, moveSnake]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (score > highScore) setHighScore(score);
  }, [score, highScore]);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-cyan-500/30 overflow-hidden flex flex-col">
      {/* Background Glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-900/20 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <header className="relative z-10 p-6 flex justify-between items-center border-b border-white/5 backdrop-blur-md bg-black/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.4)]">
            <Gamepad2 className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tighter italic">NEON RHYTHM</h1>
        </div>
        <div className="flex gap-8">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Score</p>
            <p className="text-xl font-mono text-cyan-400">{score.toString().padStart(4, '0')}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">High Score</p>
            <p className="text-xl font-mono text-purple-400">{highScore.toString().padStart(4, '0')}</p>
          </div>
        </div>
      </header>

      <main className="flex-1 relative z-10 flex flex-col lg:flex-row items-center justify-center gap-12 p-8">
        {/* Left: Music Info (Desktop) */}
        <div className="hidden lg:flex flex-col gap-6 w-64">
          <div className="p-4 rounded-2xl border border-white/5 bg-white/5 backdrop-blur-sm">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4">Playlist</h3>
            <div className="space-y-3">
              {DUMMY_SONGS.map((song, idx) => (
                <div 
                  key={song.id}
                  className={`flex items-center gap-3 p-2 rounded-lg transition-colors cursor-pointer ${idx === currentSongIndex ? 'bg-white/10 text-cyan-400' : 'hover:bg-white/5 text-white/60'}`}
                  onClick={() => {
                    setCurrentSongIndex(idx);
                    setIsPlaying(true);
                  }}
                >
                  <Music className="w-4 h-4" />
                  <div className="flex-1 truncate">
                    <p className="text-sm font-medium truncate">{song.title}</p>
                    <p className="text-[10px] opacity-60">{song.artist}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center: Snake Game Window */}
        <div className="relative group">
          {/* Neon Border Glow */}
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          
          <div className="relative w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] bg-[#0a0a0a] rounded-2xl border border-white/10 overflow-hidden flex items-center justify-center shadow-2xl">
            {/* Grid Background */}
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

            {!isGameActive && !isGameOver ? (
              <div className="text-center z-20">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={resetGame}
                  className="px-8 py-3 bg-white text-black font-bold rounded-full shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:shadow-[0_0_40px_rgba(255,255,255,0.5)] transition-all"
                >
                  START GAME
                </motion.button>
                <p className="mt-4 text-xs text-white/40 uppercase tracking-widest">Use Arrow Keys to Move</p>
              </div>
            ) : (
              <div className="relative w-full h-full">
                {/* Snake Body */}
                {snake.map((segment, i) => (
                  <motion.div
                    key={i}
                    initial={false}
                    animate={{ x: segment.x * (100 / GRID_SIZE) + '%', y: segment.y * (100 / GRID_SIZE) + '%' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className={`absolute w-[5%] h-[5%] rounded-sm ${i === 0 ? 'bg-white z-10 shadow-[0_0_10px_#fff]' : 'bg-cyan-500/80'}`}
                    style={{ left: 0, top: 0 }}
                  />
                ))}
                
                {/* Food */}
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="absolute w-[5%] h-[5%] bg-purple-500 rounded-full shadow-[0_0_15px_#a855f7]"
                  style={{ left: `${food.x * (100 / GRID_SIZE)}%`, top: `${food.y * (100 / GRID_SIZE)}%` }}
                />

                {/* Game Over Overlay */}
                <AnimatePresence>
                  {isGameOver && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-black/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center"
                    >
                      <Trophy className="w-12 h-12 text-yellow-500 mb-4" />
                      <h2 className="text-3xl font-black italic tracking-tighter mb-2">GAME OVER</h2>
                      <p className="text-white/60 mb-8 uppercase tracking-widest text-xs">Final Score: {score}</p>
                      <button
                        onClick={resetGame}
                        className="flex items-center gap-2 px-6 py-2 bg-cyan-500 text-black font-bold rounded-full hover:bg-cyan-400 transition-colors"
                      >
                        <RefreshCw className="w-4 h-4" />
                        RETRY
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

        {/* Right: Now Playing Card */}
        <div className="w-full max-w-[320px] lg:w-80">
          <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl">
            <div className={`aspect-square rounded-2xl bg-gradient-to-br ${currentSong.color} mb-6 flex items-center justify-center relative overflow-hidden group`}>
              <Music className="w-20 h-20 text-white/20 group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/20" />
              {isPlaying && (
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-center gap-1 h-8">
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: ['20%', '100%', '40%', '80%', '20%'] }}
                      transition={{ repeat: Infinity, duration: 0.5 + i * 0.1, ease: "easeInOut" }}
                      className="w-1 bg-white/60 rounded-full"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-bold truncate">{currentSong.title}</h2>
              <p className="text-white/40 text-sm">{currentSong.artist}</p>
            </div>

            {/* Progress Bar (Dummy) */}
            <div className="mb-6">
              <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  animate={{ width: isPlaying ? '100%' : '30%' }}
                  transition={{ duration: isPlaying ? 300 : 0.5 }}
                  className="h-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]" 
                />
              </div>
              <div className="flex justify-between mt-2 text-[10px] text-white/30 font-mono">
                <span>0:42</span>
                <span>{currentSong.duration}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              <button onClick={skipPrev} className="p-2 text-white/60 hover:text-white transition-colors">
                <SkipBack className="w-6 h-6" />
              </button>
              <button 
                onClick={togglePlay}
                className="w-14 h-14 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
              </button>
              <button onClick={skipNext} className="p-2 text-white/60 hover:text-white transition-colors">
                <SkipForward className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer / Audio Element */}
      <footer className="p-6 text-center text-[10px] text-white/20 uppercase tracking-[0.3em] font-medium">
        Designed for the Grid &bull; Powered by AI Rhythm
      </footer>

      <audio
        ref={audioRef}
        src={currentSong.url}
        onEnded={skipNext}
      />
    </div>
  );
}
