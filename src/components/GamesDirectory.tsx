import { GAMES } from '../data/games';
import { openGame } from '../lib/launchers';
import { IconGlyph } from './IconGlyph';

export function GamesDirectory() {
  return (
    <section className="gamesDirectory" aria-label="游戏目录">
      <div className="explorerStatus">
        <strong>D:\游戏</strong>
        <span>{GAMES.length} 个游戏</span>
      </div>
      <div className="gameGrid" role="list">
        {GAMES.map((game) => (
          <button
            type="button"
            role="listitem"
            key={game.id}
            className="gameTile"
            onDoubleClick={() => openGame(game.id)}
          >
            <IconGlyph kind="game" size="file" />
            <strong>{game.name}</strong>
            <span>{game.type}</span>
            <small>{game.license}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
