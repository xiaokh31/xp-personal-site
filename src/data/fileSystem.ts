import { GAMES } from './games';
import type { AppId, FileNode } from '../types';

const gameShortcuts: FileNode[] = GAMES.map((game) => ({
  id: `game-${game.id}`,
  name: `${game.name}.exe`,
  kind: 'game',
  path: `D:\\游戏\\${game.name}.exe`,
  icon: 'game',
  gameId: game.id
}));

export const fileSystem: FileNode = {
  id: 'root',
  name: '我的电脑',
  kind: 'root',
  path: 'root',
  icon: 'computer',
  children: [
    {
      id: 'drive-c',
      name: '本地磁盘 (C:)',
      kind: 'drive',
      path: 'C:',
      icon: 'drive',
      children: [
        {
          id: 'c-windows',
          name: 'Windows',
          kind: 'folder',
          path: 'C:\\Windows',
          icon: 'folder',
          protected: true,
          children: []
        },
        {
          id: 'c-program-files',
          name: 'Program Files',
          kind: 'folder',
          path: 'C:\\Program Files',
          icon: 'folder',
          protected: true,
          children: []
        },
        {
          id: 'c-boot',
          name: 'boot.ini',
          kind: 'file',
          path: 'C:\\boot.ini',
          icon: 'file',
          protected: true
        },
        {
          id: 'c-system32',
          name: 'System32',
          kind: 'folder',
          path: 'C:\\Windows\\System32',
          icon: 'folder',
          protected: true,
          children: []
        }
      ]
    },
    {
      id: 'drive-d',
      name: '软件盘 (D:)',
      kind: 'drive',
      path: 'D:',
      icon: 'drive',
      children: [
        {
          id: 'd-ttplayer',
          name: '千千静听',
          kind: 'folder',
          path: 'D:\\千千静听',
          icon: 'folder',
          children: [
            shortcut('ttplayer-exe', 'TTPlayer.exe', 'D:\\千千静听\\TTPlayer.exe', 'music'),
            {
              id: 'qilixiang-audio',
              name: '枫.flac',
              kind: 'file',
              path: 'D:\\千千静听\\枫.flac',
              icon: 'file'
            }
          ]
        },
        {
          id: 'd-qvod',
          name: '快播',
          kind: 'folder',
          path: 'D:\\快播',
          icon: 'folder',
          children: [shortcut('qvod-exe', 'QvodPlayer.exe', 'D:\\快播\\QvodPlayer.exe', 'video')]
        },
        {
          id: 'd-bitcoin',
          name: '比特币行情',
          kind: 'folder',
          path: 'D:\\比特币行情',
          icon: 'folder',
          children: [shortcut('bitcoin-exe', 'BitcoinTicker.exe', 'D:\\比特币行情\\BitcoinTicker.exe', 'bitcoin')]
        },
        {
          id: 'd-games',
          name: '游戏',
          kind: 'folder',
          path: 'D:\\游戏',
          icon: 'folder',
          children: gameShortcuts
        }
      ]
    }
  ]
};

function shortcut(id: string, name: string, path: string, appId: AppId): FileNode {
  return {
    id,
    name,
    kind: 'shortcut',
    path,
    icon: 'exe',
    appId
  };
}

export function flattenFileSystem(root: FileNode = fileSystem): FileNode[] {
  const nodes: FileNode[] = [root];
  root.children?.forEach((child) => {
    nodes.push(...flattenFileSystem(child));
  });
  return nodes;
}

export function findNodeByPath(path: string, root: FileNode = fileSystem): FileNode | undefined {
  return flattenFileSystem(root).find((node) => node.path === path);
}

export function listChildren(path: string): FileNode[] {
  return findNodeByPath(path)?.children ?? [];
}

export function getParentPath(path: string): string | undefined {
  if (path === 'root') {
    return undefined;
  }

  const parent = flattenFileSystem().find((node) =>
    node.children?.some((child) => child.path === path)
  );

  return parent?.path;
}

export function getExplorerTitle(path: string): string {
  return findNodeByPath(path)?.name ?? '我的电脑';
}
