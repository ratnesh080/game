import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Timer from '../Timer';
import { playSfx } from '../../lib/sfx';

const ROUND_SECONDS = 15;

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

export default function AimTrainer() {
  const [status, setStatus] = useState('idle'); // idle|playing|ended
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [target, setTarget] = useState(null);

  const accuracy = useMemo(() => {
    const total = hits + misses;
    if (!total) return 0;
    return Math.round((hits / total) * 100);
  }, [hits, misses]);

  useEffect(() => {
    if (status !== 'playing') return;
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [status]);

  // Keep target moving while the game is running.
  useEffect(() => {
    if (status !== 'playing') return;
    const mover = setInterval(() => {
      setTarget((prev) =>
        prev
          ? {
              ...prev,
              x: rand(8, 88),
              y: rand(12, 80),
              size: rand(34, 56),
            }
          : prev
      );
    }, 700);
    return () => clearInterval(mover);
  }, [status]);

  useEffect(() => {
    if (status !== 'playing') return;
    if (secondsLeft > 0) return;
    setStatus('ended');
    playSfx('win');
  }, [secondsLeft, status]);

  const spawn = () => {
    setTarget({
      id: String(Date.now()),
      x: rand(8, 88),
      y: rand(12, 80),
      size: rand(34, 56),
    });
  };

  const start = () => {
    setSecondsLeft(ROUND_SECONDS);
    setHits(0);
    setMisses(0);
    setStatus('playing');
    spawn();
  };

  return (
    <div className="bg-gradient-to-br from-orange-500/10 via-rose-500/10 to-indigo-500/10 border border-white/10 rounded-2xl p-4 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-slate-400">Mini Game</div>
          <div className="text-xl font-extrabold">Aim Trainer</div>
          <div className="text-sm text-slate-300 mt-1">Hit moving targets. Misses lower accuracy.</div>
        </div>
        <div className="flex items-center gap-3">
          <Timer secondsLeft={secondsLeft} isRunning={status === 'playing'} />
          <button
            type="button"
            onClick={start}
            className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 transition-colors text-sm font-bold text-slate-950"
          >
            {status === 'playing' ? 'Restart' : 'Start'}
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="text-xs text-slate-400 uppercase tracking-widest">Hits</div>
          <div className="text-2xl font-black mt-1">{hits}</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="text-xs text-slate-400 uppercase tracking-widest">Misses</div>
          <div className="text-2xl font-black mt-1">{misses}</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="text-xs text-slate-400 uppercase tracking-widest">Accuracy</div>
          <div className="text-2xl font-black mt-1">{accuracy}%</div>
        </div>
      </div>

      <div
        className="mt-5 relative w-full h-[40vh] min-h-[260px] rounded-2xl border border-white/10 bg-black/20 overflow-hidden"
        onPointerDown={(e) => {
          if (status !== 'playing') return;
          // If user clicks background (not the target), count miss.
          if (e.target?.dataset?.role === 'target') return;
          setMisses((m) => m + 1);
          playSfx('red');
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.20),transparent_45%),radial-gradient(circle_at_70%_80%,rgba(244,63,94,0.18),transparent_50%)]" />

        <AnimatePresence>
          {status === 'playing' && target ? (
            <motion.button
              key={target.id}
              type="button"
              data-role="target"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setHits((h) => h + 1);
                playSfx('blue');
                spawn();
              }}
              className="absolute rounded-full border border-white/20 bg-white/10 backdrop-blur-sm shadow-lg"
              style={{
                width: target.size,
                height: target.size,
              }}
              animate={{
                left: `${target.x}%`,
                top: `${target.y}%`,
                x: '-50%',
                y: '-50%',
                scale: 1,
                opacity: 1,
              }}
              transition={{ duration: 0.55, ease: 'easeInOut' }}
              initial={{ scale: 0.7, opacity: 0 }}
              exit={{ scale: 0.7, opacity: 0 }}
              whileTap={{ scale: 0.9 }}
            >
              <div className="absolute inset-2 rounded-full border border-white/20" />
              <div className="absolute inset-4 rounded-full bg-indigo-500/30" />
            </motion.button>
          ) : null}
        </AnimatePresence>

        {status !== 'playing' ? (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-300">
            Press Start to begin.
          </div>
        ) : null}

        <AnimatePresence>
          {status === 'ended' ? (
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="bg-slate-950/70 border border-white/10 rounded-2xl p-5 text-center">
                <div className="text-xl font-black">Round complete</div>
                <div className="text-sm text-slate-200 mt-2">
                  Hits: <span className="font-bold">{hits}</span> · Accuracy:{' '}
                  <span className="font-bold">{accuracy}%</span>
                </div>
                <button
                  type="button"
                  onClick={start}
                  className="mt-4 px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 transition-colors text-sm font-bold text-slate-950"
                >
                  Play again
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

