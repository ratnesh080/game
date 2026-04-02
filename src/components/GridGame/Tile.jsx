import React from 'react';
import { motion } from 'framer-motion';

const TILE_STYLES = {
  blue: {
    base: 'bg-blue-500/90',
    text: 'text-white',
  },
  red: {
    base: 'bg-red-500/90',
    text: 'text-white',
  },
  green: {
    base: 'bg-emerald-500/90',
    text: 'text-white',
  },
};

/**
 * Tile component.
 * - Blue: increases score and becomes collected.
 * - Red: blinks on click and deducts a life once.
 * - Green: no effect.
 */
export default function Tile({ tile, onClick, disabled }) {
  const { type } = tile;
  const styles = TILE_STYLES[type] || TILE_STYLES.green;

  const isBlueCollected = type === 'blue' && tile.collected;
  const isRedBlinking = type === 'red' && tile.blinking;
  const isRedUsed = type === 'red' && tile.used;

  const label =
    type === 'blue' ? (isBlueCollected ? 'Collected' : 'Point') : type === 'red' ? 'Danger' : 'Safe';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="relative select-none w-full aspect-square rounded-lg shadow-inner border border-white/10 overflow-hidden"
      whileHover={disabled ? undefined : { scale: 1.03 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      animate={{
        opacity: disabled ? 0.7 : 1,
        filter: isBlueCollected ? 'saturate(0.7)' : 'saturate(1)',
      }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
    >
      {/* Animated red blink (white <-> red) */}
      {isRedBlinking ? (
        <motion.div
          className="absolute inset-0"
          animate={{ backgroundColor: ['#ffffff', '#ef4444', '#ffffff'] }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        />
      ) : null}

      {/* Base color layer */}
      <div
        className={`absolute inset-0 ${styles.base} ${
          isBlueCollected ? 'opacity-30' : ''
        } ${isRedUsed ? 'opacity-65' : ''}`}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />

      <div className="relative w-full h-full flex items-center justify-center text-xs sm:text-sm font-bold">
        {type === 'blue' ? (isBlueCollected ? '✓' : '★') : null}
        {type === 'red' ? (isRedUsed ? '!' : '⚠') : null}
      </div>
    </motion.button>
  );
}

