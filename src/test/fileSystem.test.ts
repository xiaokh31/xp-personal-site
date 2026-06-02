import { describe, expect, it } from 'vitest';
import { findNodeByPath, flattenFileSystem, getExplorerTitle, getParentPath, listChildren } from '../data/fileSystem';

describe('virtual file system', () => {
  it('exposes C and D drives from My Computer', () => {
    expect(listChildren('root').map((node) => node.name)).toEqual(['本地磁盘 (C:)', '软件盘 (D:)']);
  });

  it('marks C drive system entries as protected', () => {
    const windows = findNodeByPath('C:\\Windows');
    const boot = findNodeByPath('C:\\boot.ini');

    expect(windows?.protected).toBe(true);
    expect(boot?.protected).toBe(true);
  });

  it('contains installed software folders and game shortcuts on D drive', () => {
    expect(listChildren('D:').map((node) => node.name)).toEqual(['千千静听', '快播', '比特币行情', '游戏']);
    expect(listChildren('D:\\游戏')).toHaveLength(6);
    expect(listChildren('D:\\游戏').every((node) => node.kind === 'game')).toBe(true);
  });

  it('resolves parent paths and explorer titles', () => {
    expect(getParentPath('D:\\游戏')).toBe('D:');
    expect(getExplorerTitle('D:\\千千静听')).toBe('千千静听');
    expect(flattenFileSystem().some((node) => node.path === 'D:\\快播\\QvodPlayer.exe')).toBe(true);
    expect(flattenFileSystem().some((node) => node.path === 'D:\\比特币行情\\BitcoinTicker.exe')).toBe(true);
  });
});
