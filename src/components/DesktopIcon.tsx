import { useRef, useState } from 'react';
import type { DesktopIconModel, DesktopIconId } from '../types';
import { IconGlyph } from './IconGlyph';

const ICON_WIDTH = 84;
const ICON_HEIGHT = 78;
const DRAG_THRESHOLD = 4;

interface DesktopIconProps {
  icon: DesktopIconModel;
  selected: boolean;
  onSelect: (id: DesktopIconId, additive: boolean) => void;
  onOpen: (id: DesktopIconId) => void;
  onMove: (id: DesktopIconId, x: number, y: number) => void;
}

export function getIconRect(icon: Pick<DesktopIconModel, 'x' | 'y'>) {
  return { x: icon.x, y: icon.y, width: ICON_WIDTH, height: ICON_HEIGHT };
}

export function DesktopIcon({ icon, selected, onSelect, onOpen, onMove }: DesktopIconProps) {
  const startRef = useRef({ pointerX: 0, pointerY: 0, iconX: 0, iconY: 0 });
  const [dragging, setDragging] = useState(false);

  return (
    <button
      type="button"
      className={`desktopIcon ${selected ? 'desktopIcon-selected' : ''} ${
        dragging ? 'desktopIcon-dragging' : ''
      }`}
      style={{ left: icon.x, top: icon.y }}
      data-testid={`desktop-icon-${icon.id}`}
      onPointerDown={(event) => {
        event.stopPropagation();
        startRef.current = {
          pointerX: event.clientX,
          pointerY: event.clientY,
          iconX: icon.x,
          iconY: icon.y
        };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
          return;
        }

        const deltaX = event.clientX - startRef.current.pointerX;
        const deltaY = event.clientY - startRef.current.pointerY;
        const hasMoved = Math.abs(deltaX) > DRAG_THRESHOLD || Math.abs(deltaY) > DRAG_THRESHOLD;
        if (!hasMoved && !dragging) {
          return;
        }

        setDragging(true);
        const maxX = Math.max(8, window.innerWidth - ICON_WIDTH - 8);
        const maxY = Math.max(8, window.innerHeight - ICON_HEIGHT - 48);
        onMove(
          icon.id,
          Math.min(maxX, Math.max(8, startRef.current.iconX + deltaX)),
          Math.min(maxY, Math.max(8, startRef.current.iconY + deltaY))
        );
      }}
      onPointerUp={(event) => {
        event.stopPropagation();
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }

        if (!dragging) {
          onSelect(icon.id, event.ctrlKey || event.metaKey);
        }
        setDragging(false);
      }}
      onDoubleClick={() => onOpen(icon.id)}
    >
      <IconGlyph kind={icon.icon} />
      <span className="desktopIconLabel">{icon.title}</span>
    </button>
  );
}
