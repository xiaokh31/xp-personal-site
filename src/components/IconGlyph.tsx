import type { IconKind } from '../types';

interface IconGlyphProps {
  kind: IconKind;
  size?: 'desktop' | 'file';
}

export function IconGlyph({ kind, size = 'desktop' }: IconGlyphProps) {
  return (
    <span className={`iconGlyph iconGlyph-${size} iconGlyph-${kind}`} aria-hidden="true">
      <span />
    </span>
  );
}
