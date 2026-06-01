import type { GameDefinition } from '../types';

interface GameFrameProps {
  game: GameDefinition;
}

export function GameFrame({ game }: GameFrameProps) {
  return (
    <section className="gameFrame" aria-label={`${game.name} 游戏窗口`}>
      <div className="gameMeta">
        <strong>{game.name}</strong>
        <span>{game.type} · {game.license}</span>
      </div>
      <iframe
        key={game.id}
        title={game.name}
        src={game.src}
        sandbox="allow-scripts allow-same-origin"
        referrerPolicy="no-referrer"
      />
    </section>
  );
}
