import { describe, expect, it, beforeEach } from 'vitest';
import { openSystemMessage, useWindowStore } from '../stores/windowStore';

describe('windowStore', () => {
  beforeEach(() => {
    useWindowStore.getState().reset();
  });

  it('opens singleton application windows and focuses the existing one', () => {
    const firstId = useWindowStore
      .getState()
      .openWindow({ appId: 'music', title: '千千静听' });
    const secondId = useWindowStore
      .getState()
      .openWindow({ appId: 'music', title: '千千静听' });

    const state = useWindowStore.getState();
    expect(secondId).toBe(firstId);
    expect(state.windows).toHaveLength(1);
    expect(state.activeWindowId).toBe(firstId);
    expect(state.windows[0].zIndex).toBeGreaterThanOrEqual(100);
  });

  it('supports minimize, restore, focus, geometry update and close', () => {
    const firstId = useWindowStore.getState().openWindow({ appId: 'music', title: '千千静听' });
    const secondId = useWindowStore.getState().openWindow({ appId: 'video', title: '快播' });

    useWindowStore.getState().minimizeWindow(secondId);
    expect(useWindowStore.getState().windows.find((window) => window.id === secondId)?.status).toBe(
      'minimized'
    );

    useWindowStore.getState().restoreWindow(secondId);
    expect(useWindowStore.getState().activeWindowId).toBe(secondId);

    useWindowStore.getState().focusWindow(firstId);
    expect(useWindowStore.getState().activeWindowId).toBe(firstId);

    useWindowStore.getState().updateWindowGeometry(firstId, { x: 310, y: 140, width: 640 });
    expect(useWindowStore.getState().windows.find((window) => window.id === firstId)).toMatchObject({
      x: 310,
      y: 140,
      width: 640
    });

    useWindowStore.getState().closeWindow(firstId);
    expect(useWindowStore.getState().windows.map((window) => window.id)).not.toContain(firstId);
  });

  it('maximizes and restores previous geometry', () => {
    const id = useWindowStore.getState().openWindow({ appId: 'video', title: '快播' });
    const before = useWindowStore.getState().windows[0];

    useWindowStore.getState().toggleMaximizeWindow(id);
    expect(useWindowStore.getState().windows[0]).toMatchObject({ status: 'maximized', x: 0, y: 0 });

    useWindowStore.getState().toggleMaximizeWindow(id);
    expect(useWindowStore.getState().windows[0]).toMatchObject({
      status: 'normal',
      x: before.x,
      y: before.y,
      width: before.width,
      height: before.height
    });
  });

  it('creates non-singleton message windows', () => {
    openSystemMessage('系统文件，拒绝访问。');
    openSystemMessage('系统文件，拒绝访问。');

    expect(useWindowStore.getState().windows).toHaveLength(2);
    expect(useWindowStore.getState().windows.every((window) => window.appId === 'message')).toBe(true);
  });
});
