import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { FileExplorer } from '../components/FileExplorer';
import { useWindowStore } from '../stores/windowStore';

describe('FileExplorer', () => {
  beforeEach(() => {
    useWindowStore.getState().reset();
  });

  it('navigates through drives and supports the up button', () => {
    render(<FileExplorer initialPath="root" />);

    fireEvent.doubleClick(screen.getByText('软件盘 (D:)'));
    expect(screen.getByDisplayValue('D:')).toBeInTheDocument();
    expect(screen.getByText('千千静听')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '向上' }));
    expect(screen.getByDisplayValue('我的电脑')).toBeInTheDocument();
  });

  it('opens protected C drive files as a system message', () => {
    render(<FileExplorer initialPath="C:" />);

    fireEvent.doubleClick(screen.getByText('Windows'));
    expect(useWindowStore.getState().windows[0]).toMatchObject({
      appId: 'message',
      title: '系统消息'
    });
  });

  it('opens installed application shortcuts from D drive', () => {
    render(<FileExplorer initialPath={'D:\\千千静听'} />);

    fireEvent.doubleClick(screen.getByText('TTPlayer.exe'));
    expect(useWindowStore.getState().windows[0]).toMatchObject({ appId: 'music', title: '千千静听' });
  });

  it('opens game shortcuts into game windows', () => {
    render(<FileExplorer initialPath={'D:\\游戏'} />);

    fireEvent.doubleClick(screen.getByText('2048.exe'));
    expect(useWindowStore.getState().windows[0]).toMatchObject({ appId: 'game', title: '2048' });
  });
});
