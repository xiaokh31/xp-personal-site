import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { WindowFrame } from '../components/WindowFrame';
import { useWindowStore } from '../stores/windowStore';
import type { WindowRecord } from '../types';

const baseWindow: WindowRecord = {
  id: 'music-1',
  appId: 'music',
  title: '千千静听',
  status: 'normal',
  zIndex: 101,
  x: 20,
  y: 20,
  width: 520,
  height: 380,
  minWidth: 440,
  minHeight: 320
};

describe('WindowFrame', () => {
  beforeEach(() => {
    useWindowStore.getState().reset();
  });

  it('renders title bar controls with explicit icon classes', () => {
    render(<WindowFrame window={baseWindow} />);

    expect(screen.getByRole('button', { name: '最小化' })).toHaveClass('windowControl-minimize');
    expect(screen.getByRole('button', { name: '最大化' })).toHaveClass('windowControl-maximize');
    expect(screen.getByRole('button', { name: '关闭' })).toHaveClass('windowControl-close');
  });

  it('renders restore icon class for maximized windows', () => {
    render(<WindowFrame window={{ ...baseWindow, status: 'maximized' }} />);
    expect(screen.getByRole('button', { name: '还原' })).toHaveClass('windowControl-restore');
  });
});
