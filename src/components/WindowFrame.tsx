import { Rnd } from 'react-rnd';
import type { WindowRecord } from '../types';
import { useWindowStore } from '../stores/windowStore';
import { WindowContent } from './WindowContent';

interface WindowFrameProps {
  window: WindowRecord;
}

export function WindowFrame({ window }: WindowFrameProps) {
  const activeWindowId = useWindowStore((state) => state.activeWindowId);
  const closeWindow = useWindowStore((state) => state.closeWindow);
  const focusWindow = useWindowStore((state) => state.focusWindow);
  const minimizeWindow = useWindowStore((state) => state.minimizeWindow);
  const toggleMaximizeWindow = useWindowStore((state) => state.toggleMaximizeWindow);
  const updateWindowGeometry = useWindowStore((state) => state.updateWindowGeometry);
  const isActive = activeWindowId === window.id;

  if (window.status === 'minimized') {
    return null;
  }

  const frame = (
    <div
      className={`window xpWindow ${isActive ? 'xpWindow-active' : ''}`}
      onMouseDown={() => focusWindow(window.id)}
      data-testid={`window-${window.appId}`}
    >
      <div className="title-bar xpTitleBar">
        <div className="title-bar-text">{window.title}</div>
        <div className="title-bar-controls">
          <button
            aria-label="最小化"
            className="windowControl windowControl-minimize"
            type="button"
            onMouseDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              minimizeWindow(window.id);
            }}
          />
          <button
            aria-label={window.status === 'maximized' ? '还原' : '最大化'}
            className={`windowControl ${
              window.status === 'maximized' ? 'windowControl-restore' : 'windowControl-maximize'
            }`}
            type="button"
            onMouseDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              toggleMaximizeWindow(window.id);
            }}
          />
          <button
            aria-label="关闭"
            className="windowControl windowControl-close"
            type="button"
            onMouseDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              closeWindow(window.id);
            }}
          />
        </div>
      </div>
      <div className="window-body xpWindowBody">
        <WindowContent window={window} />
      </div>
    </div>
  );

  if (window.status === 'maximized') {
    return (
      <div className="maximizedWindow" style={{ zIndex: window.zIndex }} data-testid={`frame-${window.id}`}>
        {frame}
      </div>
    );
  }

  return (
    <Rnd
      bounds=".desktopSurface"
      minWidth={window.minWidth}
      minHeight={window.minHeight}
      size={{ width: window.width, height: window.height }}
      position={{ x: window.x, y: window.y }}
      style={{ zIndex: window.zIndex }}
      dragHandleClassName="xpTitleBar"
      cancel=".title-bar-controls,button,input,textarea,select,a,video,iframe"
      onMouseDown={() => focusWindow(window.id)}
      onDragStop={(_, data) => updateWindowGeometry(window.id, { x: data.x, y: data.y })}
      onResizeStop={(_, __, ref, ___, position) =>
        updateWindowGeometry(window.id, {
          width: ref.offsetWidth,
          height: ref.offsetHeight,
          x: position.x,
          y: position.y
        })
      }
      data-testid={`frame-${window.id}`}
    >
      {frame}
    </Rnd>
  );
}
