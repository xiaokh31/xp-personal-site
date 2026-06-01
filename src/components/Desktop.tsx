import { useMemo, useRef, useState } from 'react';
import { DESKTOP_ICONS } from '../data/desktopIcons';
import { openApp } from '../lib/launchers';
import type { DesktopIconId, DesktopIconModel, Rect } from '../types';
import { DesktopIcon, getIconRect } from './DesktopIcon';
import { Taskbar } from './Taskbar';
import { WindowLayer } from './WindowLayer';

function rectFromPoints(start: { x: number; y: number }, end: { x: number; y: number }): Rect {
  return {
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.abs(start.x - end.x),
    height: Math.abs(start.y - end.y)
  };
}

function intersects(a: Rect, b: Rect) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function Desktop() {
  const [icons, setIcons] = useState<DesktopIconModel[]>(DESKTOP_ICONS);
  const [selectedIds, setSelectedIds] = useState<DesktopIconId[]>([]);
  const [selectionStart, setSelectionStart] = useState<{ x: number; y: number } | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<{ x: number; y: number } | null>(null);
  const desktopRef = useRef<HTMLDivElement>(null);

  const selectionRect = useMemo(() => {
    if (!selectionStart || !selectionEnd) {
      return null;
    }

    return rectFromPoints(selectionStart, selectionEnd);
  }, [selectionEnd, selectionStart]);

  const getLocalPoint = (event: React.PointerEvent) => {
    const bounds = desktopRef.current?.getBoundingClientRect();
    return {
      x: event.clientX - (bounds?.left ?? 0),
      y: event.clientY - (bounds?.top ?? 0)
    };
  };

  return (
    <main
      ref={desktopRef}
      className="desktopSurface"
      data-testid="desktop"
      onPointerDown={(event) => {
        if (event.button !== 0 || event.target !== event.currentTarget) {
          return;
        }

        const point = getLocalPoint(event);
        setSelectionStart(point);
        setSelectionEnd(point);
        setSelectedIds([]);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!selectionStart) {
          return;
        }

        setSelectionEnd(getLocalPoint(event));
      }}
      onPointerUp={(event) => {
        if (!selectionStart || !selectionRect) {
          return;
        }

        const selected = icons
          .filter((icon) => intersects(selectionRect, getIconRect(icon)))
          .map((icon) => icon.id);
        setSelectedIds(selected);
        setSelectionStart(null);
        setSelectionEnd(null);

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      }}
    >
      <div className="desktopIcons" aria-label="桌面图标">
        {icons.map((icon) => (
          <DesktopIcon
            key={icon.id}
            icon={icon}
            selected={selectedIds.includes(icon.id)}
            onSelect={(id, additive) =>
              setSelectedIds((current) => (additive ? Array.from(new Set([...current, id])) : [id]))
            }
            onOpen={(id) => {
              const target = icons.find((item) => item.id === id);
              if (target) {
                openApp(target.appId);
              }
            }}
            onMove={(id, x, y) =>
              setIcons((current) =>
                current.map((item) => (item.id === id ? { ...item, x: Math.round(x), y: Math.round(y) } : item))
              )
            }
          />
        ))}
      </div>
      {selectionRect ? (
        <div
          className="selectionMarquee"
          style={{
            left: selectionRect.x,
            top: selectionRect.y,
            width: selectionRect.width,
            height: selectionRect.height
          }}
          data-testid="selection-marquee"
        />
      ) : null}
      <WindowLayer />
      <Taskbar />
    </main>
  );
}
