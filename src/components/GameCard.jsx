import React from 'react';
import { motion } from 'framer-motion';

const FALLBACK_IMAGE = 'https://placehold.co/1200x720/png?text=Game';

/**
 * Small reusable game card for the selection module.
 */
export default function GameCard({ game, isActive, onClick, refProp }) {
  return (
    <motion.button
      ref={refProp}
      type="button"
      onClick={onClick}
      className="snap-center flex-shrink-0 text-left"
      // Card size: 50% viewport width, 40% viewport height.
      style={{
        width: '50vw',
        maxWidth: '50vw',
        height: '40vh',
        minWidth: 260,
        minHeight: 220,
      }}
      whileHover={{ y: -2 }}
      animate={{
        scale: isActive ? 1.08 : 0.92,
        opacity: isActive ? 1 : 0.7,
        borderColor: isActive ? 'rgba(99,102,241,1)' : 'rgba(255,255,255,0.10)',
      }}
      transition={{ type: 'spring', stiffness: 250, damping: 20 }}
      aria-label={`Select game ${game.title}`}
    >
      <div className="h-full rounded-3xl border border-white/10 overflow-hidden bg-gradient-to-b from-white/10 to-white/0 shadow-sm hover:shadow-md transition-shadow flex flex-col">
        <div className="flex-1 bg-slate-800 relative">
          <img
            src={game.imageUrl}
            alt={game.title}
            className="absolute inset-0 w-full h-full object-cover opacity-95"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-black/0" />
          {isActive ? (
            <div className="absolute top-3 left-3 text-xs font-bold px-2 py-1 rounded-full bg-indigo-500/90">
              Selected
            </div>
          ) : null}
        </div>
        <div className="p-4">
          <div className="text-white font-semibold truncate">{game.title}</div>
          <div className="text-slate-300 text-sm mt-1 line-clamp-2">{game.description}</div>
        </div>
      </div>
    </motion.button>
  );
}

