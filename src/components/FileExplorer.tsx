import { useMemo, useState } from 'react';
import { findGame } from '../data/games';
import { getExplorerTitle, getParentPath, listChildren } from '../data/fileSystem';
import { openApp, openGame } from '../lib/launchers';
import { openSystemMessage } from '../stores/windowStore';
import type { FileNode } from '../types';
import { IconGlyph } from './IconGlyph';

interface FileExplorerProps {
  initialPath: string;
}

export function FileExplorer({ initialPath }: FileExplorerProps) {
  const [currentPath, setCurrentPath] = useState(initialPath);
  const [selectedNodeId, setSelectedNodeId] = useState<string>();
  const children = useMemo(() => listChildren(currentPath), [currentPath]);
  const parentPath = getParentPath(currentPath);

  const activateNode = (node: FileNode) => {
    if (node.protected) {
      openSystemMessage('系统文件，拒绝访问。');
      return;
    }

    if (node.kind === 'drive' || node.kind === 'folder') {
      setCurrentPath(node.path);
      setSelectedNodeId(undefined);
      return;
    }

    if (node.kind === 'shortcut' && node.appId) {
      openApp(node.appId);
      return;
    }

    if (node.kind === 'game' && node.gameId) {
      const game = findGame(node.gameId);
      if (game) {
        openGame(game.id);
      }
    }
  };

  return (
    <section className="explorerPanel" aria-label={`${getExplorerTitle(currentPath)} 文件列表`}>
      <div className="explorerToolbar">
        <button type="button" disabled={!parentPath} onClick={() => parentPath && setCurrentPath(parentPath)}>
          向上
        </button>
        <label>
          地址
          <input readOnly value={currentPath === 'root' ? '我的电脑' : currentPath} />
        </label>
      </div>
      <div className="explorerStatus">
        <strong>{getExplorerTitle(currentPath)}</strong>
        <span>{children.length} 个对象</span>
      </div>
      <div className="fileGrid" role="list">
        {children.map((node) => (
          <button
            type="button"
            role="listitem"
            key={node.id}
            className={`fileItem ${selectedNodeId === node.id ? 'fileItem-selected' : ''}`}
            onClick={() => setSelectedNodeId(node.id)}
            onDoubleClick={() => activateNode(node)}
          >
            <IconGlyph kind={node.icon} size="file" />
            <span>{node.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
