import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { playSfx } from '../../lib/sfx';

function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const ICONS = ['◆', '●', '■', '▲', '★', '✦', '✚', '☯'];

export default function MemoryFlip() {
  const [seed, setSeed] = useState(() => Date.now() % 1000000);
  const [flipped, setFlipped] = useState([]); // card ids currently flipped
  const [matched, setMatched] = useState(() => new Set());
  const [moves, setMoves] = useState(0);

  const cards = useMemo(() => {
    const rng = mulberry32(seed);
    const picks = ICONS.slice(0, 8);
    const deck = shuffle([...picks, ...picks], rng).map((icon, idx) => ({
      id: `c${idx}`,
      icon,
    }));
    return deck;
  }, [seed]);

  const allMatched = matched.size === cards.length;

  const reset = () => {
    setSeed(Date.now() % 1000000);
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
  };

  const onCardClick = (id) => {
    if (allMatched) return;
    if (matched.has(id)) return;
    if (flipped.includes(id)) return;
    if (flipped.length >= 2) return;

    const next = [...flipped, id];
    setFlipped(next);
    playSfx('blue');

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next;
      const ca = cards.find((c) => c.id === a);
      const cb = cards.find((c) => c.id === b);

      if (ca?.icon === cb?.icon) {
        setMatched((prev) => new Set([...prev, a, b]));
        setFlipped([]);
        playSfx('win');
      } else {
        setTimeout(() => setFlipped([]), 650);
        playSfx('red');
      }
    }
  };

  return (
    <div className="bg-gradient-to-br from-emerald-500/10 via-slate-900/10 to-indigo-500/10 border border-white/10 rounded-2xl p-4 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-slate-400">Mini Game</div>
          <div className="text-xl font-extrabold">Memory Flip</div>
          <div className="text-sm text-slate-300 mt-1">Match all pairs with the fewest moves.</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-sm">
            <span className="text-slate-400">Moves</span>{' '}
            <span className="font-black">{moves}</span>
          </div>
          <button
            type="button"
            onClick={reset}
            className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 transition-colors text-sm font-bold text-slate-950"
          >
            Restart
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-3">
        {cards.map((c) => {
          const isUp = flipped.includes(c.id) || matched.has(c.id);
          return (
            <motion.button
              key={c.id}
              type="button"
              onClick={() => onCardClick(c.id)}
              className="aspect-square rounded-xl border border-white/10 bg-white/5 overflow-hidden relative"
              whileTap={{ scale: 0.98 }}
              disabled={matched.has(c.id)}
            >
              <motion.div
                className="absolute inset-0 flex items-center justify-center text-2xl sm:text-3xl font-black"
                animate={{ rotateY: isUp ? 0 : 180 }}
                transition={{ duration: 0.35 }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <span className="text-slate-100">{c.icon}</span>
                </div>
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                >
                  <span className="text-slate-400">?</span>
                </div>
              </motion.div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {allMatched ? (
          <motion.div
            className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center justify-between gap-3"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
          >
            <div>
              <div className="font-black text-emerald-200">You Win 🎉</div>
              <div className="text-sm text-slate-200">Finished in {moves} moves.</div>
            </div>
            <button
              type="button"
              onClick={reset}
              className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 transition-colors text-sm font-bold text-slate-950"
            >
              Play again
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

