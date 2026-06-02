import { findGame } from '../data/games';
import { getExplorerTitle } from '../data/fileSystem';
import type { AppId } from '../types';
import { useWindowStore } from '../stores/windowStore';

export function openApp(appId: AppId) {
  const store = useWindowStore.getState();

  if (appId === 'my-computer') {
    return store.openWindow({
      appId,
      title: '我的电脑',
      payload: { path: 'root' }
    });
  }

  if (appId === 'recycle-bin') {
    return store.openWindow({ appId, title: '回收站' });
  }

  if (appId === 'profile') {
    return store.openWindow({ appId, title: '个人档案' });
  }

  if (appId === 'bitcoin') {
    return store.openWindow({ appId, title: '比特币实时行情' });
  }

  if (appId === 'music') {
    return store.openWindow({ appId, title: '千千静听' });
  }

  if (appId === 'video') {
    return store.openWindow({ appId, title: '快播' });
  }

  if (appId === 'games') {
    return store.openWindow({ appId, title: 'D:\\游戏' });
  }

  return undefined;
}

export function openExplorerPath(path: string) {
  return useWindowStore.getState().openWindow({
    appId: 'my-computer',
    title: getExplorerTitle(path),
    payload: { path }
  });
}

export function openGame(gameId: string) {
  const game = findGame(gameId);
  if (!game) {
    return undefined;
  }

  return useWindowStore.getState().openWindow({
    appId: 'game',
    title: game.name,
    payload: { game }
  });
}
