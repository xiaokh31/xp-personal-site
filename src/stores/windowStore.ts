import { create } from 'zustand';
import type { AppId, OpenWindowInput, WindowGeometry, WindowRecord, WindowStatus } from '../types';

interface WindowSpec extends WindowGeometry {
  minWidth: number;
  minHeight: number;
}

const DEFAULT_SPECS: Record<AppId, WindowSpec> = {
  'my-computer': { x: 180, y: 70, width: 640, height: 460, minWidth: 420, minHeight: 320 },
  'recycle-bin': { x: 220, y: 110, width: 460, height: 320, minWidth: 360, minHeight: 240 },
  profile: { x: 210, y: 58, width: 720, height: 520, minWidth: 560, minHeight: 420 },
  bitcoin: { x: 230, y: 68, width: 720, height: 500, minWidth: 560, minHeight: 420 },
  music: { x: 240, y: 90, width: 520, height: 380, minWidth: 440, minHeight: 320 },
  video: { x: 190, y: 75, width: 720, height: 520, minWidth: 520, minHeight: 390 },
  games: { x: 210, y: 80, width: 620, height: 430, minWidth: 460, minHeight: 330 },
  game: { x: 170, y: 60, width: 760, height: 560, minWidth: 560, minHeight: 420 },
  message: { x: 360, y: 180, width: 360, height: 170, minWidth: 300, minHeight: 150 }
};

const SINGLETON_APPS = new Set<AppId>([
  'my-computer',
  'recycle-bin',
  'profile',
  'bitcoin',
  'music',
  'video',
  'games'
]);

let windowSequence = 0;

function makeWindowId(appId: AppId) {
  windowSequence += 1;
  return `${appId}-${windowSequence}`;
}

function getOffset(sequence: number) {
  const offset = (sequence % 6) * 22;
  return offset;
}

export interface WindowStore {
  windows: WindowRecord[];
  activeWindowId?: string;
  nextZIndex: number;
  openWindow: (input: OpenWindowInput) => string;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  restoreWindow: (id: string) => void;
  toggleMaximizeWindow: (id: string) => void;
  updateWindowGeometry: (id: string, geometry: Partial<WindowGeometry>) => void;
  toggleTaskbarWindow: (id: string) => void;
  reset: () => void;
}

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: [],
  activeWindowId: undefined,
  nextZIndex: 100,

  openWindow: (input) => {
    const singletonKey = input.singletonKey ?? (SINGLETON_APPS.has(input.appId) ? input.appId : undefined);
    const existing = singletonKey
      ? get().windows.find(
          (window) => (window.appId === singletonKey || window.appId === input.appId) && window.appId !== 'game'
        )
      : undefined;

    if (existing) {
      set((state) => ({
        windows: state.windows.map((window) =>
          window.id === existing.id
            ? {
                ...window,
                title: input.title,
                payload: input.payload,
                status: window.status === 'minimized' ? 'normal' : window.status,
                zIndex: state.nextZIndex
              }
            : window
        ),
        activeWindowId: existing.id,
        nextZIndex: state.nextZIndex + 1
      }));
      return existing.id;
    }

    const spec = DEFAULT_SPECS[input.appId];
    const offset = getOffset(windowSequence);
    const id = makeWindowId(input.appId);
    const zIndex = get().nextZIndex;
    const record: WindowRecord = {
      id,
      appId: input.appId,
      title: input.title,
      payload: input.payload,
      status: 'normal',
      zIndex,
      x: spec.x + offset,
      y: spec.y + offset,
      width: spec.width,
      height: spec.height,
      minWidth: spec.minWidth,
      minHeight: spec.minHeight
    };

    set((state) => ({
      windows: [...state.windows, record],
      activeWindowId: id,
      nextZIndex: state.nextZIndex + 1
    }));

    return id;
  },

  closeWindow: (id) => {
    set((state) => {
      const windows = state.windows.filter((window) => window.id !== id);
      const activeWindowId =
        state.activeWindowId === id ? [...windows].sort((a, b) => b.zIndex - a.zIndex)[0]?.id : state.activeWindowId;

      return { windows, activeWindowId };
    });
  },

  focusWindow: (id) => {
    const target = get().windows.find((window) => window.id === id);
    if (!target || target.status === 'minimized') {
      return;
    }

    set((state) => ({
      windows: state.windows.map((window) =>
        window.id === id ? { ...window, zIndex: state.nextZIndex } : window
      ),
      activeWindowId: id,
      nextZIndex: state.nextZIndex + 1
    }));
  },

  minimizeWindow: (id) => {
    set((state) => ({
      windows: state.windows.map((window) =>
        window.id === id ? { ...window, status: 'minimized' as WindowStatus } : window
      ),
      activeWindowId: state.activeWindowId === id ? undefined : state.activeWindowId
    }));
  },

  restoreWindow: (id) => {
    set((state) => ({
      windows: state.windows.map((window) =>
        window.id === id ? { ...window, status: 'normal' as WindowStatus, zIndex: state.nextZIndex } : window
      ),
      activeWindowId: id,
      nextZIndex: state.nextZIndex + 1
    }));
  },

  toggleMaximizeWindow: (id) => {
    set((state) => ({
      windows: state.windows.map((window) => {
        if (window.id !== id) {
          return window;
        }

        if (window.status === 'maximized') {
          const previous = window.previousGeometry;
          return {
            ...window,
            status: 'normal',
            ...(previous ?? {}),
            previousGeometry: undefined,
            zIndex: state.nextZIndex
          };
        }

        return {
          ...window,
          status: 'maximized',
          previousGeometry: {
            x: window.x,
            y: window.y,
            width: window.width,
            height: window.height
          },
          x: 0,
          y: 0,
          width: Math.max(window.width, window.minWidth),
          height: Math.max(window.height, window.minHeight),
          zIndex: state.nextZIndex
        };
      }),
      activeWindowId: id,
      nextZIndex: state.nextZIndex + 1
    }));
  },

  updateWindowGeometry: (id, geometry) => {
    set((state) => ({
      windows: state.windows.map((window) =>
        window.id === id && window.status === 'normal' ? { ...window, ...geometry } : window
      )
    }));
  },

  toggleTaskbarWindow: (id) => {
    const target = get().windows.find((window) => window.id === id);
    if (!target) {
      return;
    }

    if (target.status === 'minimized') {
      get().restoreWindow(id);
      return;
    }

    if (get().activeWindowId === id) {
      get().minimizeWindow(id);
      return;
    }

    get().focusWindow(id);
  },

  reset: () => {
    windowSequence = 0;
    set({ windows: [], activeWindowId: undefined, nextZIndex: 100 });
  }
}));

export function openSystemMessage(message: string, tone: 'info' | 'warning' = 'warning') {
  return useWindowStore
    .getState()
    .openWindow({ appId: 'message', title: '系统消息', payload: { message, tone } });
}
