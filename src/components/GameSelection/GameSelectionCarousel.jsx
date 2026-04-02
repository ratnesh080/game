import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import GameCard from '../GameCard';

const SWIPE_THRESHOLD_PX = 70;

export default function GameSelectionCarousel({ games, onSelectGame }) {
  const cardRefs = useRef([]);
  const scrollerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const autoDirRef = useRef(1); // 1 => forward, -1 => backward
  const dragStartX = useRef(0);
  const pointerMoved = useRef(false);

  const safeActiveIndex = useMemo(() => {
    return Math.max(0, Math.min(activeIndex, games.length - 1));
  }, [activeIndex, games.length]);

  useEffect(() => {
    const el = cardRefs.current[safeActiveIndex];
    if (!el) return;
    // Center the active card.
    el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [safeActiveIndex]);

  // Auto-slide through cards. Pauses during drag/swipe.
  useEffect(() => {
    if (!isHovering) return;
    if (isDragging) return;
    if (games.length <= 1) return;

    const t = setInterval(() => {
      setActiveIndex((v) => {
        const last = games.length - 1;
        const dir = autoDirRef.current;

        if (v <= 0) autoDirRef.current = 1;
        if (v >= last) autoDirRef.current = -1;

        const nextDir = autoDirRef.current;
        const next = v + nextDir;
        return Math.max(0, Math.min(last, next));
      });
    }, 500);

    return () => clearInterval(t);
  }, [isHovering, isDragging, games.length, activeIndex]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') setActiveIndex((v) => Math.max(0, v - 1));
      if (e.key === 'ArrowRight') setActiveIndex((v) => Math.min(games.length - 1, v + 1));
    };

    el.addEventListener('keydown', onKeyDown);
    return () => el.removeEventListener('keydown', onKeyDown);
  }, [games.length]);

  const handlePointerDown = (e) => {
    // Ignore if user starts with a non-primary pointer.
    if (e.button !== undefined && e.button !== 0) return;
    pointerMoved.current = false;
    setIsDragging(true);
    dragStartX.current = e.clientX;
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const dx = Math.abs(e.clientX - dragStartX.current);
    if (dx > 10) pointerMoved.current = true;
  };

  const handlePointerUp = (e) => {
    if (!isDragging) return;
    setIsDragging(false);

    const dx = e.clientX - dragStartX.current;
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX) return;

    if (dx < 0) setActiveIndex((v) => Math.min(games.length - 1, v + 1));
    if (dx > 0) setActiveIndex((v) => Math.max(0, v - 1));
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 px-2">
        <div>
          <div className="text-xs uppercase tracking-widest text-slate-400">Game Selection</div>
          <div className="text-xl font-bold text-slate-100 mt-1">Choose your challenge</div>
        </div>
        <motion.div className="text-xs text-slate-400" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          Swipe or drag
        </motion.div>
      </div>

      <div
        ref={scrollerRef}
        tabIndex={0}
        className="relative overflow-x-auto pb-4 outline-none no-scrollbar"
        style={{ scrollSnapType: 'x mandatory' }}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className="flex gap-4 px-2">
          {games.map((game, idx) => {
            const isActive = idx === safeActiveIndex;
            return (
              <div key={game.id} className="snap-center flex-shrink-0">
                <GameCard
                  game={game}
                  isActive={isActive}
                  onClick={() => {
                    if (pointerMoved.current) return; // avoid accidental click after swipe
                    setActiveIndex(idx);
                    onSelectGame(game);
                  }}
                  refProp={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Optional gradient fades to emphasize carousel */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-4 w-10 bg-gradient-to-r from-[#0b1220] to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-4 w-10 bg-gradient-to-l from-[#0b1220] to-transparent" />
      </div>
    </div>
  );
}

