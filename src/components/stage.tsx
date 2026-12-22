import { createContext, useContext, useLayoutEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { EXT } from '../art/art';

export interface StageBox { s: number; x: number; y: number; ex: number; et: number; eb: number; w: number; h: number; pad: boolean }
let box: StageBox = { s: 1, x: 0, y: 0, ex: 0, et: 0, eb: 0, w: 390, h: 844, pad: false };
export const stageScale = () => box.s;
/** Güvenli alanı kaplayan görünmez kutu. iOS payları sayfa açıldıktan sonra bildirebilir; kutunun boyu değişince sahne yeniden ölçülür. */
let probe: HTMLDivElement | null = null;
const safe = () => {
  if (!probe) { probe = document.createElement('div'); probe.setAttribute('aria-hidden', 'true'); probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;top:env(safe-area-inset-top,0px);bottom:env(safe-area-inset-bottom,0px);left:env(safe-area-inset-left,0px);right:env(safe-area-inset-right,0px)'; document.body.appendChild(probe); }
  return probe;
};
/** 390x844 sahneyi ekrana sığdırır. Çentik ve alt çizgi payını korur; taşan kısmı EXT ile çizimlere bildirir. */
const measure = (): StageBox => {
  const w = window.innerWidth, h = window.innerHeight, r = safe().getBoundingClientRect(), top = Math.max(0, r.top - 12), bot = Math.max(0, h - r.bottom - 16), side = Math.max(0, r.left, w - r.right);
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
    on(); const ro = new ResizeObserver(on); ro.observe(safe()); window.addEventListener('resize', on); window.addEventListener('orientationchange', on);
    return () => { ro.disconnect(); window.removeEventListener('resize', on); window.removeEventListener('orientationchange', on); };
  }, []);
  return (
    <Ctx.Provider value={b}>
      <div id="sahne" style={{ position: 'absolute', left: 0, top: 0, width: 390, height: 844, transformOrigin: '0 0', transform: `translate(${b.x}px, ${b.y}px) scale(${b.s})`, '--s': b.s, '--ex': b.ex, '--et': b.et, '--eb': b.eb } as CSSProperties}>{children}</div>
    </Ctx.Provider>
  );
}
