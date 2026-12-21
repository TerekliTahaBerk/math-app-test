import type { CSSProperties } from 'react';
const memo = new Map<string, CSSProperties>();
const MAP: Record<string, string> = { left: 'insetInlineStart', right: 'insetInlineEnd', 'margin-left': 'marginInlineStart', 'margin-right': 'marginInlineEnd', 'padding-left': 'paddingInlineStart', 'padding-right': 'paddingInlineEnd', x: 'left', xr: 'right' };
/** Tasarımdaki satır içi CSS'i React stiline çevirir. left/right yazı yönüne uyar; x ve xr fiziksel sol ve sağdır. */
export const s = (css: string): CSSProperties => {
  let o = memo.get(css);
  if (!o) {
    const r: Record<string, string> = {};
    for (const part of css.split(';')) {
      const i = part.indexOf(':');
      if (i < 0) continue;
      const k = part.slice(0, i).trim(), v = part.slice(i + 1).trim();
      r[MAP[k] ?? (k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()))] = v;
    }
    o = r as CSSProperties; memo.set(css, o);
  }
  return o;
};
