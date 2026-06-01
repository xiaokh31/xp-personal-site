import { IconGlyph } from './IconGlyph';

export function RecycleBin() {
  return (
    <section className="emptyState" aria-label="回收站内容">
      <IconGlyph kind="recycle" />
      <h2>回收站是空的</h2>
      <p>没有可还原的文件。这个桌面目前没有删除记录。</p>
    </section>
  );
}
