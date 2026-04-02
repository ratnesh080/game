import React from 'react';
import { motion } from 'framer-motion';

/**
 * Countdown timer display.
 */
export default function Timer({ secondsLeft, isRunning }) {
  const secs = Math.max(0, Math.floor(secondsLeft));
  const isCritical = secs <= 10;

  return (
    <div className="flex items-center gap-2">
      <div className={`text-sm font-semibold ${isCritical ? 'text-red-400' : 'text-slate-200'}`}>
        Timer
      </div>
      <motion.div
        className={`px-3 py-1 rounded-xl border text-lg font-bold ${
          isCritical ? 'bg-red-500/10 border-red-500/30' : 'bg-white/5 border-white/10'
        }`}
        initial={false}
        animate={{ scale: isCritical ? 1.03 : 1 }}
        transition={{ duration: 0.2 }}
      >
        {secs}s
      </motion.div>
      {!isRunning ? (
        <div className="text-xs text-slate-400 ml-1">(not started)</div>
      ) : null}
    </div>
  );
}

