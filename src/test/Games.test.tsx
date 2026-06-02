import { fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { GameFrame } from '../components/GameFrame';
import { GamesDirectory } from '../components/GamesDirectory';
import { GAMES } from '../data/games';
import { openGame } from '../lib/launchers';
import { useWindowStore } from '../stores/windowStore';

function GameHarness() {
  const windows = useWindowStore((state) => state.windows);
  const closeWindow = useWindowStore((state) => state.closeWindow);

  return (
    <div>
      {windows.map((window) => {
        const payload = window.payload && 'game' in window.payload ? window.payload : undefined;
        return payload?.game ? (
          <section key={window.id}>
            <GameFrame game={payload.game} />
            <button type="button" onClick={() => closeWindow(window.id)}>
              close-game
            </button>
          </section>
        ) : null;
      })}
    </div>
  );
}

describe('Games', () => {
  beforeEach(() => {
    useWindowStore.getState().reset();
  });

  it('renders all planned game entries and opens one on double click', () => {
    render(<GamesDirectory />);

    for (const game of GAMES) {
      expect(screen.getByText(game.name)).toBeInTheDocument();
    }
    expect(screen.getByText('连连看')).toBeInTheDocument();
    expect(screen.getByText('1.76复古单机学习版')).toBeInTheDocument();
    expect(screen.getByText('飞机大战')).toBeInTheDocument();

    fireEvent.doubleClick(screen.getByText('2048'));
    expect(useWindowStore.getState().windows[0]).toMatchObject({ appId: 'game', title: '2048' });
  });

  it('renders iframe game windows and removes iframe on close', () => {
    openGame('2048');
    render(<GameHarness />);

    expect(screen.getByTitle('2048')).toHaveAttribute('src', '/games/2048/index.html');
    fireEvent.click(screen.getByRole('button', { name: 'close-game' }));
    expect(screen.queryByTitle('2048')).not.toBeInTheDocument();
  });

  it('ships the original plane war level game asset', () => {
    const planeWar = GAMES.find((game) => game.id === 'plane-war');

    expect(planeWar).toMatchObject({
      name: '飞机大战',
      src: '/games/plane-war/index.html'
    });

    const html = readFileSync(resolve(process.cwd(), 'public/games/plane-war/index.html'), 'utf8');
    expect(html).toContain('<canvas id="battlefield"');
    expect(html).toContain('function setupLevel()');
    expect(html).toContain('function spawnBoss()');
    expect(html).toContain('function shoot()');
  });
});
