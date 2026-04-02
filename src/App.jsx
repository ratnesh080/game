import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import GameSelectionCarousel from './components/GameSelection/GameSelectionCarousel';
import FullscreenVideoModal from './components/GameSelection/FullscreenVideoModal';
import GridGame from './components/GridGame/GridGame';

export default function App() {
  const [selectedGameModal, setSelectedGameModal] = useState(null);
  const [inGame, setInGame] = useState(false);

  const games = useMemo(() => {
    // Local, bundled images (so thumbnails always show).
    return [
      {
        id: 'grid-game',
        title: 'Grid Pattern Challenge',
        subtitle: 'Collect all blues before time ends',
        description:
          'Collect every blue tile before time runs out. Red tiles cost lives. If you win Pattern 1, you automatically jump into Pattern 2.',
        imageUrl: '/game-images/grid-pattern.png',
      },
      {
        id: 'clicker-rush',
        title: 'Clicker Rush',
        subtitle: '10s speed run',
        description: 'Tap the energy core as fast as possible. Pure speed.',
        imageUrl: '/game-images/clicker-arcade-buttons.jpg',
      },
      {
        id: 'memory-flip',
        title: 'Memory Flip',
        subtitle: 'Match pairs with fewer moves',
        description: 'Flip and match all pairs. Keep it clean and fast.',
        imageUrl: '/game-images/memory-game.jpg',
      },
      {
        id: 'aim-trainer',
        title: 'Aim Trainer',
        subtitle: 'Hits + accuracy',
        description: 'Hit targets quickly. Misses reduce your accuracy.',
        imageUrl: '/game-images/aim-bullseye.png',
      },
      {
        id: 'grid-game-2',
        title: 'Grid Pattern Challenge (Hard)',
        subtitle: 'Pattern 2 vibes',
        description: 'A tougher grid run — jump in and try to clear quickly.',
        imageUrl: '/game-images/arcade-cabinet.jpg',
      },
    ];
  }, []);

  const openModalForGame = (game) => setSelectedGameModal(game);
  const closeModal = () => setSelectedGameModal(null);

  const handleModalPrimary = (game) => {
    if (!game) return;
    if (game.id === 'grid-game') {
      closeModal();
      setInGame(true);
    } else {
      closeModal();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-indigo-950 text-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="flex items-center justify-between gap-4 mb-8">
          <div>
            <div className="text-xs uppercase tracking-widest text-slate-400">Mini Game Platform</div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">FactoryCore Arcade</h1>
          </div>
          <motion.div
            className="hidden sm:flex items-center gap-2 text-sm text-slate-300"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Swipe a card to preview
          </motion.div>
        </header>

        <AnimatePresence mode="wait">
          {inGame ? (
            <motion.section
              key="grid-game"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              <GridGame
                onBackToSelection={() => {
                  setInGame(false);
                }}
              />
            </motion.section>
          ) : (
            <motion.section
              key="selection"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <GameSelectionCarousel games={games} onSelectGame={openModalForGame} />
            </motion.section>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {selectedGameModal ? (
            <FullscreenVideoModal
              open={!!selectedGameModal}
              game={selectedGameModal}
              onClose={closeModal}
              onPrimaryAction={handleModalPrimary}
            />
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

