import { useLayoutEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { calm } from '../state/calm';
import { stageScale } from './stage';

let tap = { x: 0, y: 0, t: -1e9 };
export const markTap = (x: number, y: number) => { tap = { x, y, t: performance.now() }; };
/** Kutuya uçuş: nesne dokunulan yerden yay çizerek gelir (380 ms), otururken ezilip toparlanır (140 ms). */
export function Fly({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  const outer = useRef<HTMLSpanElement>(null), inner = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i || calm() || performance.now() - tap.t > 200 || !o.animate) return;
    const b = o.getBoundingClientRect(), k = stageScale(), dx = (tap.x - b.left - b.width / 2) / k, dy = (tap.y - b.top - b.height / 2) / k;
    o.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 380, easing: 'linear' });
    i.animate([{ transform: `translateY(${dy}px)`, easing: 'cubic-bezier(.1,.7,.4,1)', offset: 0 }, { transform: 'none', offset: 0.73 }, { transform: 'scale(1.25,.72)', offset: 0.82 }, { transform: 'scale(.9,1.12)', offset: 0.91 }, { transform: 'none', offset: 1 }], { duration: 520 });
  }, []);
  return <span ref={outer} style={{ display: 'flex', position: 'relative', zIndex: 2, ...style }}><span ref={inner} style={{ display: 'flex', transformOrigin: '50% 90%' }}>{children}</span></span>;
}
