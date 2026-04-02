import React, { useMemo, useState } from 'react';
import Modal from '../Modal';
import GridGame from '../GridGame/GridGame';
import ClickerRush from '../MiniGames/ClickerRush';
import MemoryFlip from '../MiniGames/MemoryFlip';
import AimTrainer from '../MiniGames/AimTrainer';

/**
 * Fullscreen modal with a background video and contextual actions.
 */
export default function FullscreenVideoModal({ open, game, onClose, onPrimaryAction }) {
  const [instanceKey, setInstanceKey] = useState(0);

  const primaryLabel = useMemo(() => {
    if (!game) return 'Close';
    if (game.id === 'grid-game') return 'Open full';
    return 'Restart';
  }, [game]);

  const renderGame = () => {
    if (!game) return null;
    if (game.id === 'grid-game')
      return <GridGame embedded={true} autoStart={true} defaultPattern="1" onBackToSelection={onClose} />;
    if (game.id === 'grid-game-2')
      return <GridGame embedded={true} autoStart={true} defaultPattern="2" onBackToSelection={onClose} />;
    if (game.id === 'clicker-rush') return <ClickerRush />;
    if (game.id === 'memory-flip') return <MemoryFlip />;
    if (game.id === 'aim-trainer') return <AimTrainer />;
    return <GridGame embedded={true} autoStart={true} onBackToSelection={onClose} />;
  };

  return (
    <Modal
      open={open}
      title={game?.title}
      onClose={onClose}
      fullScreen={true}
      footer={
        <div className="flex flex-col sm:flex-row gap-2 sm:justify-between sm:items-center">
          <div className="text-xs text-slate-400">{game?.subtitle}</div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                if (!game) return;
                if (game.id === 'grid-game') {
                  onPrimaryAction?.(game);
                } else {
                  setInstanceKey((k) => k + 1);
                }
              }}
              className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 transition-colors text-sm font-semibold"
            >
              {primaryLabel}
            </button>
          </div>
        </div>
      }
    >
      <div className="w-full h-full">
        <div className="mb-4">
          <div className="text-sm text-slate-200">{game?.description}</div>
        </div>

        <div key={instanceKey}>{renderGame()}</div>
      </div>
    </Modal>
  );
}

