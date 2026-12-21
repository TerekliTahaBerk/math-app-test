import { createContext, useContext, useLayoutEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { EXT } from '../art/art';

export interface StageBox { s: number; x: number; y: number; ex: number; et: number; eb: number; w: number; h: number; pad: boolean }
let box: StageBox = { s: 1, x: 0, y: 0, ex: 0, et: 0, eb: 0, w: 390, h: 844, pad: false };
export const stageScale = () => box.s;
const inset = (side: 'top' | 'bottom' | 'left' | 'right') => { const d = document.createElement('div'); d.style.cssText = `position:fixed;visibility:hidden;padding-top:env(safe-area-inset-${side},0px)`; document.body.appendChild(d); const v = parseFloat(getComputedStyle(d).paddingTop) || 0; d.remove(); return v; };
/** 390x844 sahneyi ekrana sığdırır. Çentik ve alt çizgi payını korur; taşan kısmı EXT ile çizimlere bildirir. */
const measure = (): StageBox => {
  const w = window.innerWidth, h = window.innerHeight, top = Math.max(0, inset('top') - 12), bot = Math.max(0, inset('bottom') - 16), side = Math.max(inset('left'), inset('right'));
  const s = Math.min((w - 2 * side) / 390, (h - top - bot) / 844), x = (w - 390 * s) / 2, y = top + (h - top - bot - 844 * s) / 2;
  return { s, x, y, ex: x / s, et: y / s, eb: (h - y - 844 * s) / s, w, h, pad: Math.min(w, h) >= 700 };
};
const apply = (b: StageBox) => { box = b; EXT.x = b.ex; EXT.t = b.et; EXT.b = b.eb; return b; };
const Ctx = createContext<StageBox>(box);
export const useStage = () => useContext(Ctx);
export function Stage({ children }: { children: ReactNode }) {
  const [b, setB] = useState<StageBox>(() => apply(measure()));
  useLayoutEffect(() => {
    const on = () => { const n = measure(); setB((o) => (Math.abs(n.s - o.s) < 1e-4 && Math.abs(n.x - o.x) < 0.1 && Math.abs(n.y - o.y) < 0.1 && n.w === o.w && n.h === o.h ? o : apply(n))); };
    on(); window.addEventListener('resize', on); window.addEventListener('orientationchange', on);
    return () => { window.removeEventListener('resize', on); window.removeEventListener('orientationchange', on); };
  }, []);
  return (
    <Ctx.Provider value={b}>
      <div id="sahne" style={{ position: 'absolute', left: 0, top: 0, width: 390, height: 844, transformOrigin: '0 0', transform: `translate(${b.x}px, ${b.y}px) scale(${b.s})`, '--s': b.s, '--ex': b.ex, '--et': b.et, '--eb': b.eb } as CSSProperties}>{children}</div>
    </Ctx.Provider>
  );
}
