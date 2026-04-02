import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Timer from '../Timer';
import { playSfx } from '../../lib/sfx';

const ROUND_SECONDS = 10;

export default function ClickerRush() {
  const [status, setStatus] = useState('idle'); // idle|playing|ended
  const [score, setScore] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);

  useEffect(() => {
    if (status !== 'playing') return;
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [status]);

  useEffect(() => {
    if (status !== 'playing') return;
    if (secondsLeft > 0) return;
    setStatus('ended');
    playSfx('win');
  }, [secondsLeft, status]);

  const accuracyLabel = useMemo(() => {
    if (score >= 50) return 'Insane';
    if (score >= 30) return 'Great';
    if (score >= 15) return 'Good';
    return 'Warm-up';
  }, [score]);

  const start = () => {
    setScore(0);
    setSecondsLeft(ROUND_SECONDS);
    setStatus('playing');
  };

  return (
    <div className="bg-gradient-to-br from-fuchsia-500/10 via-indigo-500/10 to-cyan-500/10 border border-white/10 rounded-2xl p-4 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-slate-400">Mini Game</div>
          <div className="text-xl font-extrabold">Clicker Rush</div>
          <div className="text-sm text-slate-300 mt-1">
            Tap the core as fast as you can in {ROUND_SECONDS}s.
          </div>
        </div>
        <Timer secondsLeft={secondsLeft} isRunning={status === 'playing'} />
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="text-xs text-slate-400 uppercase tracking-widest">Score</div>
          <div className="text-3xl font-black mt-1">{score}</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="text-xs text-slate-400 uppercase tracking-widest">Rating</div>
          <div className="text-2xl font-extrabold mt-2">{accuracyLabel}</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-widest">Run</div>
            <div className="text-sm text-slate-300 mt-1">{status === 'ended' ? 'Finished' : status}</div>
          </div>
          <button
            type="button"
            onClick={start}
            className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 transition-colors text-sm font-bold text-slate-950"
          >
            {status === 'playing' ? 'Restart' : 'Start'}
          </button>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center">
        <motion.button
          type="button"
          disabled={status !== 'playing'}
          onClick={() => {
            if (status !== 'playing') return;
            setScore((s) => s + 1);
            playSfx('blue');
          }}
          className={`relative w-[min(320px,70vw)] aspect-square rounded-full border ${
            status === 'playing' ? 'border-white/20' : 'border-white/10'
          } bg-gradient-to-br from-indigo-500/30 via-fuchsia-500/20 to-cyan-500/20 shadow-xl`}
          whileTap={status === 'playing' ? { scale: 0.96 } : undefined}
          animate={{
            opacity: status === 'playing' ? 1 : 0.7,
          }}
        >
          <div className="absolute inset-4 rounded-full bg-black/20 backdrop-blur-sm border border-white/10" />
          <div className="relative h-full w-full flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl font-black">TAP</div>
              <div className="text-xs text-slate-300 mt-1">Energy Core</div>
            </div>
          </div>
        </motion.button>
      </div>

      {status === 'idle' ? (
        <div className="mt-5 text-xs text-slate-400">
          Tip: hit Start, then spam click/tap. The faster, the higher score.
        </div>
      ) : null}
    </div>
  );
}

