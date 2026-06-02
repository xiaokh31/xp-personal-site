import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { Taskbar } from '../components/Taskbar';
import { formatClock } from '../hooks/useClock';
import { useThemeStore } from '../stores/themeStore';
import { useWindowStore } from '../stores/windowStore';

describe('Taskbar', () => {
  beforeEach(() => {
    useWindowStore.getState().reset();
    useThemeStore.getState().reset();
  });

  it('formats and displays local time', () => {
    expect(formatClock(new Date(2026, 5, 1, 9, 5))).toBe('09:05');

    render(<Taskbar />);
    expect(screen.getByLabelText('系统托盘')).toBeInTheDocument();
  });

  it('toggles active windows between minimized and restored', () => {
    const id = useWindowStore.getState().openWindow({ appId: 'music', title: '千千静听' });
    render(<Taskbar />);

    fireEvent.click(screen.getByRole('button', { name: '千千静听' }));
    expect(useWindowStore.getState().windows.find((window) => window.id === id)?.status).toBe('minimized');

    fireEvent.click(screen.getByRole('button', { name: '千千静听' }));
    expect(useWindowStore.getState().windows.find((window) => window.id === id)?.status).toBe('normal');
  });

  it('opens the start menu, launches profile, and switches system theme', () => {
    render(<Taskbar />);

    fireEvent.click(screen.getByRole('button', { name: '开始菜单' }));
    expect(screen.getByRole('navigation', { name: '开始菜单' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Windows Classic' }));
    expect(useThemeStore.getState().theme).toBe('classic');

    fireEvent.click(screen.getByRole('button', { name: '开始菜单' }));
    fireEvent.click(screen.getByRole('button', { name: '酷炫电子风格' }));
    expect(useThemeStore.getState().theme).toBe('cyber');

    fireEvent.click(screen.getByRole('button', { name: '开始菜单' }));
    fireEvent.click(screen.getByRole('button', { name: '个人档案' }));
    expect(useWindowStore.getState().windows[0]).toMatchObject({ appId: 'profile', title: '个人档案' });

    fireEvent.click(screen.getByRole('button', { name: '开始菜单' }));
    fireEvent.click(screen.getByRole('button', { name: '比特币行情' }));
    expect(useWindowStore.getState().windows[1]).toMatchObject({ appId: 'bitcoin', title: '比特币实时行情' });
  });
});
