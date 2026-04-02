import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Modal from '../Modal';
import Timer from '../Timer';
import Grid from './Grid';
import { playSfx } from '../../lib/sfx';

const MIN_DIMENSION = 10;
const DEFAULT_SECONDS = 30;
const MAX_DIMENSION_SOFT = 40; // guardrail for performance

function clampInt(val, min, max) {
  const n = parseInt(val, 10);
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function generateTiles(rows, cols, pattern, seed) {
  const total = rows * cols;
  const rng = mulberry32(seed);

  // Distribution tuned so each run has meaningful challenge.
  const dist =
    pattern === 1
      ? { blue: 0.18, red: 0.06 }
      : { blue: 0.22, red: 0.12 };

  let blueCount = Math.max(1, Math.floor(total * dist.blue));
  let redCount = Math.max(1, Math.floor(total * dist.red));
  blueCount = Math.min(blueCount, total - redCount - 1);
  redCount = Math.max(1, Math.min(redCount, total - blueCount - 1));

  const greenCount = total - blueCount - redCount;

  const tiles = [];
  let id = 0;

  for (let i = 0; i < blueCount; i++) {
    tiles.push({ id: `t${id++}`, type: 'blue', collected: false, used: false, blinking: false });
  }
  for (let i = 0; i < redCount; i++) {
    tiles.push({ id: `t${id++}`, type: 'red', collected: false, used: false, blinking: false });
  }
  for (let i = 0; i < greenCount; i++) {
    tiles.push({ id: `t${id++}`, type: 'green', collected: false, used: false, blinking: false });
  }

  // Shuffle tiles (Fisher-Yates)
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  return tiles;
}

function Heart({ filled }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? '#ef4444' : 'none'}
      stroke="#ef4444"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

export default function GridGame({ onBackToSelection, embedded = false, autoStart = false, defaultPattern = '1' }) {
  const [rows, setRows] = useState(10);
  const [cols, setCols] = useState(10);
  const [patternChoice, setPatternChoice] = useState(defaultPattern); // start pattern

  const [phase, setPhase] = useState(null); // 1 or 2 when playing
  const [status, setStatus] = useState('idle'); // idle|playing|won|lost|switching
  const [tiles, setTiles] = useState([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_SECONDS);

  const timeoutsRef = useRef([]);

  const totalBlue = useMemo(() => tiles.filter((t) => t.type === 'blue').length, [tiles]);
  const collectedBlue = useMemo(() => tiles.filter((t) => t.type === 'blue' && t.collected).length, [tiles]);

  const clearPendingTimeouts = () => {
    timeoutsRef.current.forEach((t) => clearTimeout(t));
    timeoutsRef.current = [];
  };

  const initGame = (nextPhase, { resetScore } = { resetScore: true }) => {
    clearPendingTimeouts();
    const safeRows = clampInt(rows, MIN_DIMENSION, MAX_DIMENSION_SOFT);
    const safeCols = clampInt(cols, MIN_DIMENSION, MAX_DIMENSION_SOFT);

    const seed = Date.now() % 1000000000;
    const nextTiles = generateTiles(safeRows, safeCols, nextPhase, seed);

    setPhase(nextPhase);
    setStatus('playing');
    setTiles(nextTiles);
    setLives(5);
    setSecondsLeft(DEFAULT_SECONDS);
    if (resetScore) setScore(0);
  };

  const startGame = () => {
    const p = patternChoice === '2' ? 2 : 1;
    initGame(p, { resetScore: true });
  };

  // For embedded previews, optionally auto-start.
  useEffect(() => {
    if (!autoStart) return;
    if (status !== 'idle') return;
    startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  const restartCurrent = () => {
    if (!phase) return;
    initGame(phase, { resetScore: true });
  };

  const goBack = () => {
    clearPendingTimeouts();
    setStatus('idle');
    setPhase(null);
    setTiles([]);
    setScore(0);
    setLives(5);
    setSecondsLeft(DEFAULT_SECONDS);
    onBackToSelection?.();
  };

  // Timer countdown
  useEffect(() => {
    if (status !== 'playing') return;

    const interval = setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [status]);

  // Lose on timer
  useEffect(() => {
    if (status !== 'playing') return;
    if (secondsLeft > 0) return;
    setStatus('lost');
    playSfx('lose');
  }, [secondsLeft, status]);

  const gameDisabled = status !== 'playing';

  const handleTileClick = (tileId) => {
    if (gameDisabled) return;

    const clicked = tiles.find((t) => t.id === tileId);
    if (!clicked) return;

    if (clicked.type === 'blue') {
      if (clicked.collected) return;

      const nextCollected = collectedBlue + 1;
      setTiles((prev) => prev.map((t) => (t.id === tileId ? { ...t, collected: true } : t)));
      setScore((s) => s + 1);
      playSfx('blue');

      if (nextCollected >= totalBlue) {
        if (phase === 1) {
          setStatus('switching');
          playSfx('win');
          const t = setTimeout(() => {
            // Auto switch to pattern 2 after winning pattern 1.
            setPhase(2);
            const seed = Date.now() % 1000000000;
            const safeRows = clampInt(rows, MIN_DIMENSION, MAX_DIMENSION_SOFT);
            const safeCols = clampInt(cols, MIN_DIMENSION, MAX_DIMENSION_SOFT);
            setTiles(generateTiles(safeRows, safeCols, 2, seed));
            setLives(5);
            setSecondsLeft(DEFAULT_SECONDS);
            setStatus('playing');
          }, 900);
          timeoutsRef.current.push(t);
        } else {
          setStatus('won');
          playSfx('win');
        }
      }
    } else if (clicked.type === 'red') {
      if (clicked.used) return;

      const nextLives = lives - 1;
      setTiles((prev) => prev.map((t) => (t.id === tileId ? { ...t, used: true, blinking: true } : t)));

      setLives(nextLives);
      playSfx('red');

      const t = setTimeout(() => {
        setTiles((prev) => prev.map((t2) => (t2.id === tileId ? { ...t2, blinking: false } : t2)));
      }, 600);
      timeoutsRef.current.push(t);

      if (nextLives <= 0) {
        setStatus('lost');
        playSfx('lose');
      }
    }
  };

  const endTitle = status === 'won' ? 'You Win 🎉' : status === 'lost' ? 'You Lose 😢' : '';

  const gridRows = clampInt(rows, MIN_DIMENSION, MAX_DIMENSION_SOFT);
  const gridCols = clampInt(cols, MIN_DIMENSION, MAX_DIMENSION_SOFT);

  return (
    <div className={embedded ? 'w-full text-slate-100' : 'min-h-screen w-full bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-100 px-4 py-8'}>
      <div className={embedded ? 'w-full' : 'max-w-6xl mx-auto'}>
        {!embedded ? (
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <div className="text-xs uppercase tracking-widest text-slate-400">Module 2</div>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">Dynamic Grid Game</h1>
              <p className="text-sm text-slate-300 mt-2">Collect all blue tiles before time runs out.</p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button
                type="button"
                onClick={goBack}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm"
              >
                Back to Selection
              </button>
            </div>
          </div>
        ) : null}

        {/* Controls */}
        {status === 'idle' ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={embedded ? 'bg-white/5 border border-white/10 rounded-2xl p-4' : 'bg-white/5 border border-white/10 rounded-3xl p-5 sm:p-7'}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-semibold text-slate-200">Rows</label>
                <input
                  type="number"
                  min={MIN_DIMENSION}
                  value={rows}
                  onChange={(e) => setRows(e.target.value)}
                  className="mt-2 w-full bg-slate-900/40 border border-white/10 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-200">Columns</label>
                <input
                  type="number"
                  min={MIN_DIMENSION}
                  value={cols}
                  onChange={(e) => setCols(e.target.value)}
                  className="mt-2 w-full bg-slate-900/40 border border-white/10 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-200">Pattern</label>
                <select
                  value={patternChoice}
                  onChange={(e) => setPatternChoice(e.target.value)}
                  className="mt-2 w-full bg-slate-900/40 border border-white/10 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="1">Pattern 1 (Basic)</option>
                  <option value="2">Pattern 2 (More Difficult)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-5 sm:mt-6">
              <button
                type="button"
                onClick={startGame}
                className="flex-1 px-5 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-400 transition-colors font-bold text-slate-950"
              >
                Start Game
              </button>
              <div className="text-xs text-slate-400 sm:text-right flex-1 sm:flex-none">
                Soft cap for performance: max {MAX_DIMENSION_SOFT}x{MAX_DIMENSION_SOFT}.
              </div>
            </div>
          </motion.div>
        ) : null}

        {/* Game view */}
        {status !== 'idle' ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <div className={embedded ? 'bg-white/5 border border-white/10 rounded-2xl p-4 mb-3' : 'bg-white/5 border border-white/10 rounded-3xl p-4 sm:p-5 mb-4'}>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <div className="text-xs text-slate-400 uppercase tracking-widest">Pattern</div>
                  <div className="text-lg font-bold">{phase === 1 ? 'Pattern 1' : 'Pattern 2'}</div>
                </div>

                <div className="flex items-center gap-4">
                  <div>
                    <div className="text-xs text-slate-400 uppercase tracking-widest">Score</div>
                    <motion.div key={score} className="text-xl font-black" initial={{ scale: 0.95, opacity: 0.8 }} animate={{ scale: 1, opacity: 1 }}>
                      {score}
                    </motion.div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-400 uppercase tracking-widest">Lives</div>
                    <div className="flex items-center gap-2 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Heart key={i} filled={i < lives} />
                      ))}
                    </div>
                  </div>

                  <Timer secondsLeft={secondsLeft} isRunning={status === 'playing'} />
                </div>
              </div>

              {status === 'switching' ? <div className="mt-3 text-sm text-emerald-300">You cleared Pattern 1. Switching…</div> : null}
            </div>

            <div className={embedded ? 'bg-white/5 border border-white/10 rounded-2xl p-3' : 'bg-white/5 border border-white/10 rounded-3xl p-3 sm:p-4'}>
              <div className="mb-2 text-xs text-slate-400">
                Click tiles: Blue = +1 score. Red = -1 life (blinks). Green = safe.
              </div>
              <Grid rows={gridRows} cols={gridCols} tiles={tiles} disabled={gameDisabled} onTileClick={handleTileClick} />

              {totalBlue > 0 ? (
                <div className="mt-4 text-sm text-slate-300">
                  Progress: {collectedBlue}/{totalBlue} blue tiles collected
                </div>
              ) : null}
            </div>
          </motion.div>
        ) : null}

        {/* End overlay */}
        <AnimatePresence>
          {status === 'won' || status === 'lost' ? (
            embedded ? (
              <motion.div
                className="mt-4 bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
              >
                <div className="text-sm text-slate-200">
                  <span className="font-bold">{endTitle}</span> — score: <span className="font-bold">{score}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={restartCurrent}
                    className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 transition-colors text-sm font-bold text-slate-950"
                  >
                    Restart
                  </button>
                  <button
                    type="button"
                    onClick={goBack}
                    className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            ) : (
              <Modal
                open={true}
                title={endTitle}
                onClose={() => {}}
                footer={
                  <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
                    <button
                      type="button"
                      onClick={restartCurrent}
                      className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 transition-colors text-sm font-bold text-slate-950"
                    >
                      Restart
                    </button>
                    <button
                      type="button"
                      onClick={goBack}
                      className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm"
                    >
                      Back to Game Selection
                    </button>
                  </div>
                }
              >
                <div className="text-sm text-slate-200 leading-relaxed">
                  Your score: <span className="font-bold">{score}</span>
                </div>
              </Modal>
            )
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

