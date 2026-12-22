import { memo, useEffect, useLayoutEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { GOLD, GOLDD, INK, S, coin, hex, ic, star } from '../art/art';
import { LZ, btnPath } from '../art/ui';
import { buzz } from '../platform/haptics';
import { play } from '../platform/sound';
import { D } from '../i18n/digits';
import { hold } from '../state/bekle';
import { s } from './css';

/** Hazır SVG dizgisini basar. */
export const Raw = memo(function Raw({ html, style, className }: { html: string; style?: CSSProperties; className?: string }) {
  return <span aria-hidden="true" className={className} style={{ display: 'block', flex: 'none', ...style }} dangerouslySetInnerHTML={{ __html: html }} />;
});
/** Sahnenin zemini. Taşan kısım görünür kalır ki deniz ve tezgâh ekran kenarına kadar sürsün. */
export const Bg = memo(function Bg({ html, className, style }: { html: string; className?: string; style?: CSSProperties }) {
  return <svg width="390" height="844" viewBox="0 0 390 844" overflow="visible" aria-hidden="true" className={`zemin ${className ?? ''}`} style={{ position: 'absolute', left: 0, top: 0, ...style }} dangerouslySetInnerHTML={{ __html: html }} />;
});

/** Yazı sığmazsa en fazla yüzde 20 küçülür; satır sayısı `lines` ile sınırlıdır. */
export function Fit({ children, fs, lines = 1, lh = 1.1, style, className, as: Tag = 'span', min = 0.8, h }: { children: ReactNode; fs: number; lines?: number; lh?: number; style?: CSSProperties; className?: string; as?: 'span' | 'h1' | 'h2' | 'p' | 'div'; min?: number; h?: number }) {
  const ref = useRef<HTMLElement>(null);
  const fit = () => {
    const el = ref.current;
    if (!el) return;
    const inner = el.firstElementChild as HTMLElement | null;
    if (!inner) return;
    let k = 1;
    for (; ; k = Math.round((k - 0.04) * 100) / 100) {
      el.style.fontSize = `${fs * k}px`;
      const maxH = h ?? lines * lh * fs * k + fs * 0.35;
      if (k <= min + 0.001 || (inner.scrollHeight <= maxH && inner.scrollWidth <= el.clientWidth + 1)) break;
    }
  };
  useLayoutEffect(fit);
  useEffect(() => { let on = true; void document.fonts?.ready.then(() => { if (on) fit(); }); return () => { on = false; }; });
  return (
    <Tag ref={ref as never} className={className} style={{ display: 'block', margin: 0, fontSize: fs, lineHeight: lh, minWidth: 0, ...style }}>
      <span data-metin="" style={{ display: 'block', overflowWrap: 'break-word' }}>{children}</span>
    </Tag>
  );
}
/** İçeriği verilen kutuya sığana kadar bütün olarak küçültür. */
export function ScaleBox({ w, h, children, gap = 12, style }: { w: number; h: number; children: ReactNode; gap?: number; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'none';
    const k = Math.min(1, w / el.offsetWidth, h / el.offsetHeight);
    el.style.transform = k < 1 ? `scale(${k})` : 'none';
  });
  return <div style={{ width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}><div ref={ref} style={{ flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap, minWidth: 40 }}>{children}</div></div>;
}

const press = (f?: () => void, silent?: boolean) => () => { if (!f) return; if (!silent) { play('tik'); buzz.light(); } f(); };
export interface Tone { c?: string; e?: string; hi?: string; fg?: string }
export const WH: Tone = { c: '#ffffff', e: '#9fc9c6', hi: '' };
/** Beyaz panelin üstündeki ikinci düğme: beyaz yüz orada kaybolur. */
export const PALE: Tone = { c: '#cfeae5', e: '#8dbdb6', hi: '' };
export const DKB: Tone = { c: '#0b4a57', e: '#062f38', hi: '#2a7684', fg: '#ffffff' };
/** Uzatılmış altıgen düğme. */
export function Btn({ w, h, label, onClick, tone = {}, fs = 26, sub, style, disabled, aria, id, pad, lines = 2, glow, silent }: { w: number; h: number; label: ReactNode; onClick?: () => void; tone?: Tone; fs?: number; sub?: ReactNode; style?: CSSProperties; disabled?: boolean; aria?: string; id?: string; pad?: number; lines?: number; glow?: boolean; silent?: boolean }) {
  const { c = GOLD, e = GOLDD, hi = '#ffe58a', fg = INK } = tone, H = h - 8, a = btnPath(w, H, 8), b = btnPath(w, H, 0), text = typeof label === 'string';
  return (
    <button type="button" className={`dugme${glow ? ' parla-kutu' : ''}`} data-id={id} onClick={press(onClick, silent)} disabled={disabled} aria-label={aria} style={{ position: 'relative', display: 'flex', flex: 'none', width: w, height: h, ...style }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={a.d} fill={e} stroke={e} strokeWidth={a.r * 2} strokeLinejoin="round" />
        <g className="yuzu"><path d={b.d} fill={c} stroke={c} strokeWidth={b.r * 2} strokeLinejoin="round" />{hi && <path d={`M${b.i + b.r + 6} 9H${w - b.i - b.r - 6}`} stroke={hi} strokeWidth="6" strokeLinecap="round" />}</g>
      </svg>
      <span className="yuzu" style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: h - 8, padding: `0 ${pad ?? Math.round(b.i * 0.8) + 4}px`, boxSizing: 'border-box', textAlign: 'center', fontWeight: 800, color: fg }}>
        {text ? <Fit fs={fs} lines={sub ? 1 : lines} lh={1.05} h={sub ? fs * 1.25 : h - 16} style={{ width: '100%' }}>{label}</Fit> : label}
        {sub && <Fit fs={Math.round(fs * 0.62)} lines={1} style={{ width: '100%', fontWeight: 700 }}>{sub}</Fit>}
      </span>
    </button>
  );
}
/** Altıgen simge düğmesi. */
export function Hx({ size, icon, label, onClick, c = '#ffffff', e = '#9fc9c6', fg = INK, children, style, id, on, flip }: { size: number; icon?: string; label: string; onClick?: () => void; c?: string; e?: string; fg?: string; children?: ReactNode; style?: CSSProperties; id?: string; on?: boolean; flip?: boolean }) {
  return (
    <button type="button" className="dugme" data-id={id} aria-label={label} aria-pressed={on} onClick={press(onClick)} style={{ position: 'relative', display: 'flex', flex: 'none', width: size, height: size + 6, color: fg, ...style }}>
      <svg width={size} height={size + 6} viewBox={`0 0 ${size} ${size + 6}`} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0 }}>
        <g dangerouslySetInnerHTML={{ __html: hex(size / 2, size / 2 + 5, size / 2 - 1, size / 2, e, 12) }} />
        <g className="yuzu" dangerouslySetInnerHTML={{ __html: hex(size / 2, size / 2, size / 2 - 1, size / 2, c, 12) }} />
      </svg>
      <span className="yuzu" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: size }}>
        {children ?? <Raw className={flip ? 'ayna' : ''} html={ic(icon!, Math.round(size / 2))} />}
      </span>
    </button>
  );
}
export const coinSvg = (w = 30) => S('-26 -26 52 54', w, w, coin());
export const starSvg = (w = 30, on = true) => S('-26 -26 52 54', w, w, on ? star() : star('#cfe0dd', '#a9c3bf'));
export function Pill({ icon, children, label, style, id }: { icon: string; children: ReactNode; label: string; style?: CSSProperties; id?: string }) {
  return <span role="img" aria-label={label} data-id={id} style={{ ...s('display: inline-flex; align-items: center; flex: none; gap: 7px; height: 44px; padding-block: 0; padding-inline: 8px 15px; box-sizing: border-box; border-radius: 22px; background: #07414c; color: #ffffff; font-weight: 800; font-size: 20px; white-space: nowrap'), ...style }}><Raw html={icon} /><span>{children}</span></span>;
}
export function Bub({ children, tail = 'left', fs = 20, style }: { children: ReactNode; tail?: 'left' | 'right' | 'up' | 'side' | ''; fs?: number; style?: CSSProperties }) {
  const pos: Record<string, CSSProperties> = { left: s('left: 34px; bottom: -18px'), right: { ...s('right: 34px; bottom: -18px'), scale: '-1 1' }, up: { ...s('left: 40px; top: -18px'), scale: '1 -1' }, side: { ...s('left: -16px; top: 26px'), rotate: '90deg' } };
  return (
    <div className="balon" style={{ position: 'relative', background: '#ffffff', color: INK, borderRadius: 26, padding: '14px 18px', fontWeight: 700, fontSize: fs, lineHeight: 1.25, ...style }}>
      {tail && <svg className="kuyruk" width="30" height="24" viewBox="0 0 30 24" aria-hidden="true" style={{ position: 'absolute', ...pos[tail] }}><path d="M2 0h26Q16 6 6 22 2 24 3 18 6 8 2 0z" fill="#ffffff" /></svg>}
      {children}
    </div>
  );
}
export function H1({ children, fs = 40, lines = 1, style, as = 'h1', h }: { children: ReactNode; fs?: number; lines?: number; style?: CSSProperties; as?: 'h1' | 'h2' | 'p' | 'div'; h?: number }) {
  return <Fit as={as} fs={fs} lines={lines} lh={1.05} h={h} style={{ fontFamily: LZ, fontWeight: 400, ...style }}>{children}</Fit>;
}
export function P({ children, fs = 18, lines = 3, style, lh = 1.35, h }: { children: ReactNode; fs?: number; lines?: number; style?: CSSProperties; lh?: number; h?: number }) {
  return <Fit as="p" fs={fs} lines={lines} lh={lh} h={h} style={style}>{children}</Fit>;
}
/** <b> işaretli çeviri. */
export const Rich = ({ text }: { text: string }) => <>{text.split(/(<b>.*?<\/b>)/g).map((x, i) => (x.startsWith('<b>') ? <strong key={i} style={{ fontWeight: 800 }}>{x.slice(3, -4)}</strong> : x))}</>;
/** Alt alta yazılmış kesir. */
export function Frac({ a, b, fs = 60, c = INK, style }: { a: number; b: number; fs?: number; c?: string; style?: CSSProperties }) {
  return (
    <span aria-hidden="true" style={{ display: 'inline-flex', flex: 'none', flexDirection: 'column', alignItems: 'center', fontFamily: LZ, fontWeight: 400, fontSize: fs, lineHeight: 0.92, color: c, ...style }}>
      <span>{D(a)}</span><span style={{ width: Math.round(fs * 0.72), height: Math.max(4, Math.round(fs * 0.09)), borderRadius: 9, background: c, margin: `${Math.round(fs * 0.06)}px 0 ${Math.round(fs * 0.1)}px` }} /><span>{D(b)}</span>
    </span>
  );
}
export const FracOf = ({ v, ...o }: { v: string; fs?: number; c?: string; style?: CSSProperties }) => { const [a, b] = v.split('/').map(Number); return <Frac a={a} b={b} {...o} />; };
/** Büyük rakam. */
export const Num = ({ children, fs = 44, style }: { children: ReactNode; fs?: number; style?: CSSProperties }) => <span style={{ fontFamily: LZ, fontWeight: 400, fontSize: fs, lineHeight: 1, whiteSpace: 'nowrap', ...style }}>{typeof children === 'number' || typeof children === 'string' ? D(children) : children}</span>;
export const Big = ({ children, fs = 40, style }: { children: ReactNode; fs?: number; style?: CSSProperties }) => <span aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontFamily: LZ, fontWeight: 400, fontSize: fs, lineHeight: 1, whiteSpace: 'nowrap', ...style }}>{children}</span>;
/** Metin bağlantısı görünümlü düğme. */
export function Lnk({ children, onClick, color = '#0a6570', style, id }: { children: ReactNode; onClick: () => void; color?: string; style?: CSSProperties; id?: string }) {
  return <button type="button" className="dugme bag" data-id={id} onClick={press(onClick)} style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 44, maxWidth: '100%', fontSize: 19, fontWeight: 800, color, ...style }}><Fit fs={19} lines={2} lh={1.15}>{children}</Fit></button>;
}
/** Alttan açılan beyaz levha; ekran kenarlarına ve dibe kadar uzar. */
export function Sheet({ children, style, className }: { children: ReactNode; style?: CSSProperties; className?: string }) {
  useLayoutEffect(() => { hold(); return hold; }, []);
  return <div className={`levha ${className ?? ''}`} style={{ position: 'absolute', left: 'calc(var(--ex) * -1px)', right: 'calc(var(--ex) * -1px)', bottom: 'calc(var(--eb) * -1px)', background: '#ffffff', borderRadius: '38px 38px 0 0', paddingTop: 24, paddingBottom: 'calc(22px + var(--eb) * 1px)', paddingInline: 'calc(24px + var(--ex) * 1px)', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center', ...style }}>{children}</div>;
}
export const Shade = ({ a = 'b3' }: { a?: string }) => <div className="perde" style={{ position: 'absolute', inset: 'calc(var(--et) * -1px) calc(var(--ex) * -1px) calc(var(--eb) * -1px)', background: `#07303a${a}` }} />;
export const Paper = ({ c = '#f3faf8' }: { c?: string }) => <div className="perde" style={{ position: 'absolute', inset: 'calc(var(--et) * -1px) calc(var(--ex) * -1px) calc(var(--eb) * -1px)', background: c }} />;
