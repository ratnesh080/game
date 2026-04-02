import React from 'react';
import Tile from './Tile';

/**
 * Grid layout for the dynamic grid game.
 */
export default function Grid({ rows, cols, tiles, disabled, onTileClick }) {
  return (
    <div className="w-full">
      <div
        className="grid gap-1 sm:gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        }}
      >
        {tiles.map((tile) => (
          <Tile
            key={tile.id}
            tile={tile}
            disabled={disabled || tile.locked}
            onClick={() => onTileClick(tile.id)}
          />
        ))}
      </div>
    </div>
  );
}

