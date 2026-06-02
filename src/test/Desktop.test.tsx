import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { Desktop } from '../components/Desktop';
import { useWindowStore } from '../stores/windowStore';

describe('Desktop', () => {
  beforeEach(() => {
    useWindowStore.getState().reset();
  });

  it('renders the planned desktop icons', () => {
    render(<Desktop />);

    expect(screen.getByText('我的电脑')).toBeInTheDocument();
    expect(screen.getByText('回收站')).toBeInTheDocument();
    expect(screen.getByText('个人档案')).toBeInTheDocument();
    expect(screen.getByText('比特币行情')).toBeInTheDocument();
    expect(screen.getByText('千千静听')).toBeInTheDocument();
    expect(screen.getByText('快播')).toBeInTheDocument();
    expect(screen.getByText('游戏')).toBeInTheDocument();
  });

  it('selects an icon on single click and opens it on double click', () => {
    render(<Desktop />);
    const icon = screen.getByTestId('desktop-icon-my-computer');

    fireEvent.pointerDown(icon, { pointerId: 1, clientX: 30, clientY: 30 });
    fireEvent.pointerUp(icon, { pointerId: 1, clientX: 30, clientY: 30 });
    expect(icon).toHaveClass('desktopIcon-selected');

    fireEvent.doubleClick(icon);
    expect(screen.getByTestId('window-my-computer')).toBeInTheDocument();
    expect(useWindowStore.getState().windows[0]).toMatchObject({ appId: 'my-computer' });
  });

  it('moves desktop icons with pointer drag', async () => {
    render(<Desktop />);
    const icon = screen.getByTestId('desktop-icon-games');

    fireEvent.pointerDown(icon, { pointerId: 1, clientX: 30, clientY: 398 });
    fireEvent.pointerMove(icon, { pointerId: 1, clientX: 180, clientY: 420 });
    fireEvent.pointerUp(icon, { pointerId: 1, clientX: 180, clientY: 420 });

    await waitFor(() => expect(icon).toHaveStyle({ left: '174px', top: '506px' }));
  });

  it('selects multiple icons with the desktop marquee', () => {
    render(<Desktop />);
    const desktop = screen.getByTestId('desktop');

    fireEvent.pointerDown(desktop, { pointerId: 7, button: 0, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(desktop, { pointerId: 7, clientX: 130, clientY: 210 });
    fireEvent.pointerUp(desktop, { pointerId: 7, clientX: 130, clientY: 210 });

    expect(screen.getByTestId('desktop-icon-my-computer')).toHaveClass('desktopIcon-selected');
    expect(screen.getByTestId('desktop-icon-recycle-bin')).toHaveClass('desktopIcon-selected');
  });
});
