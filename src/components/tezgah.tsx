import { useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent as RPE, ReactNode } from 'react';
import { GOLD, INK, S, T, egg, head, hex, ic } from '../art/art';
import { DEEP, SOFT } from '../art/scenes';
import { cartonArt, clockInner, coinArt, cookieArt, cutterInner, cutterPts, fruit, pathArt, pizzaArt, plateArt, stairs, woodInner } from '../art/bench';
import { slice } from '../art/ui';
import { gap as clockGap } from '../engine/clock';
import type { Answer, Fruit, Order } from '../engine/types';
import { D } from '../i18n/digits';
import { currentLang, isRtl, seq, t } from '../i18n';
import { lesson, question } from '../game/words';
import { note, play } from '../platform/sound';
import { buzz } from '../platform/haptics';
import { Fly } from './fly';
import { Btn, Fit, FracOf, Num, Raw, ScaleBox, WH } from './ui';
import { FK, Fis, Ifade, Islem, Kaplar, Kasa, Kurabiyeler, Kutu, Raf, Tabaklar, Tepsi, plateSize, sum } from './pieces';
import { s } from './css';
import { stageScale } from './stage';

export interface BenchProps { o: Order; lv: number; r: number; exam: boolean; set: (a: Answer | null) => void; hint: boolean; onAsk: () => void; onGo: () => void; ready: boolean; opts: (string | number)[]; pick: (v: string | number) => void }
const isRTL = () => isRtl(currentLang());

/** Tezgâhın çalışma alanı: normalde tezgâhın üstü, sınavda altın çerçeveli pano. */
function Masa({ p, children, h = 300, top = 326, gap = 12 }: { p: BenchProps; children: ReactNode; h?: number; top?: number; gap?: number }) {
  if (p.exam) return <div className="masa" style={{ ...s('position: absolute; left: 14px; right: 14px; top: 246px; height: 326px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; border-radius: 34px; box-sizing: border-box; color: #ffffff'), background: DEEP(p.r), border: `5px solid ${GOLD}` }}><Ifade o={p.o} exam /><ScaleBox w={340} h={p.o.tip === 'oruntu' || p.o.tip === 'kose_say' ? 290 : /kesir|dilim|denk/.test(p.o.tip) ? 206 : 242} gap={gap}>{children}</ScaleBox></div>;
  return <div className="masa" style={{ ...s('position: absolute; left: 10px; right: 10px; display: flex; align-items: center; justify-content: center; color: #ffffff; text-align: center'), top, height: h }}><ScaleBox w={370} h={h} gap={gap}>{children}</ScaleBox></div>;
}
const Cap = ({ children, fs = 20, glow, w = 340 }: { children: ReactNode; fs?: number; glow?: boolean; w?: number }) => <Fit fs={fs} lines={2} lh={1.15} className={glow ? 'parla-yazi' : ''} style={{ fontWeight: 800, maxWidth: w, textAlign: 'center', color: glow ? GOLD : undefined }}>{children}</Fit>;
/** Ders izlendikten sonra yazının yerine geçen parlayan ipucu. */
const useCap = (p: BenchProps, normal: string) => { if (!p.hint) return { text: normal, glow: false }; const l = lesson(p.o).steps; return { text: l[l.length - 1].cap, glow: true }; };
export function AskTosbi({ onAsk }: { onAsk: () => void }) {
  return <button type="button" className="dugme" data-id="tosbi" aria-label={t('ui.askTosbi')} onClick={() => { play('tik'); buzz.light(); onAsk(); }} style={{ position: 'relative', display: 'block', flex: 'none', width: 70, height: 79 }}><Raw className="yuzu canli-yuz" html={S('-40 -42 80 92', 70, 79, hex(0, 8, 38, 38, '#9fc9c6', 12) + hex(0, 0, 38, 38, '#ffffff', 12) + T(0, -1, 0.29, head('l')))} /></button>;
}
export const Go = ({ p, label }: { p: BenchProps; label: string }) => <div style={s('position: absolute; left: 16px; right: 16px; bottom: 18px; display: flex; align-items: center; gap: 12px')}><AskTosbi onAsk={p.onAsk} /><Btn id="onay" w={276} h={76} fs={25} label={label} onClick={p.onGo} disabled={!p.ready} /></div>;
const Tools = ({ children, bottom = 108 }: { children: ReactNode; bottom?: number }) => <div style={{ ...s('position: absolute; left: 14px; right: 14px; display: flex; justify-content: center; gap: 10px'), bottom }}>{children}</div>;
const Tool = ({ art, label, w = 112, onClick, id, glow, disabled, aria }: { art: ReactNode; label: string; w?: number; onClick: () => void; id: string; glow?: boolean; disabled?: boolean; aria?: string }) => (
  <button type="button" className={`dugme arac${glow ? ' parla-kutu' : ''}`} data-id={id} aria-label={aria} disabled={disabled} onClick={() => { buzz.light(); onClick(); }} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', width: w, height: 92, padding: '0 4px 7px', boxSizing: 'border-box', borderRadius: 24, background: '#ffffff', fontWeight: 800, color: INK }}>
    {art}<Fit fs={17} lines={1} lh={1.2} style={{ width: '100%', textAlign: 'center' }}>{label}</Fit>
  </button>
);
/** Tek satır soru ve üç seçenek. */
function Choose({ p }: { p: BenchProps }) {
  const lab = (v: string | number) => { const x = String(v); if (x in FK) return <Raw html={fruit(FK[x as Fruit], 54)} />; if (x.includes('/')) return <FracOf v={x} fs={34} />; return <Num fs={x.length > 4 ? 30 : 44}>{v}</Num>; };
  const aria = (v: string | number) => { const x = String(v); return x in FK ? t(`fruitName.${x}`) : D(x); };
  const wide = p.o.tip === 'buyuk_kesir', c = useCap(p, question(p.o, p.exam));
  return (
    <>
      <div style={{ ...s('position: absolute; left: 16px; right: 16px; display: flex; align-items: center; gap: 12px'), bottom: wide ? 156 : 122 }}><AskTosbi onAsk={p.onAsk} /><Fit as="p" fs={22} lines={3} lh={1.2} className={c.glow ? 'parla-yazi' : ''} style={{ flex: 1, color: c.glow ? GOLD : '#ffffff', fontWeight: 800 }}>{c.text}</Fit></div>
      <div style={s('position: absolute; left: 14px; right: 14px; bottom: 20px; display: flex; justify-content: space-between')}>
        {p.opts.map((v) => <Btn key={String(v)} id={`secim-${v}`} aria={aria(v)} w={wide ? 174 : 116} h={wide ? 124 : 94} tone={WH} pad={0} label={wide ? <FracOf v={String(v)} fs={46} /> : lab(v)} onClick={() => p.pick(v)} />)}
      </div>
    </>
  );
}

// ---------- meyveler ----------
const order3: Fruit[] = ['elma', 'armut', 'muz'];
const badge: CSSProperties = { ...s('position: absolute; right: -4px; top: -6px; width: 28px; height: 28px; border-radius: 14px; font-size: 21px; line-height: 30px; text-align: center'), background: GOLD, color: INK, fontFamily: "Lalezar, 'Baloo Bhaijaan 2'", fontWeight: 400 };
/** Kutunun tamamı dokunma alanıdır: boşluğa gelen dokunuş en yakın meyveyi geri alır. */
const nearest = (e: RPE<HTMLElement> | React.MouseEvent<HTMLElement>): number => {
  if ((e.target as HTMLElement).closest('[data-geri]')) return -1;
  let best = -1, bd = 60 * stageScale();
  e.currentTarget.querySelectorAll<HTMLElement>('[data-geri]').forEach((b) => { const q = b.getBoundingClientRect(), d = Math.hypot(q.left + q.width / 2 - e.clientX, q.top + q.height / 2 - e.clientY); if (d < bd) { bd = d; best = Number(b.dataset.geri); } });
  return best;
};
function Fruits({ p }: { p: BenchProps }) {
  const o = p.o, [list, setList] = useState<Fruit[]>([]), one = o.tip === 'ona_tamamla';
  const upd = (n: Fruit[]) => {
    setList(n);
    if (one) p.set(n.length ? { k: 'doldur', n: n.length } : null);
    else { const c: Partial<Record<Fruit, number>> = {}; n.forEach((f) => { c[f] = (c[f] ?? 0) + 1; }); p.set(n.length ? { k: 'meyve', sayi: c } : null); }
  };
  const max = o.tip === 'say_ver' ? 15 : one ? 20 - o.var : 20;
  const add = (f: Fruit) => { if (list.length >= max) { play('himm'); return; } note(list.length + 1); upd([...list, f]); };
  const del = (i: number) => { if (i < 0) return; play('geri'); upd(list.filter((_, k) => k !== i)); };
  const want = o.tip === 'say_ver' ? { [o.nesne]: o.adet } as Partial<Record<Fruit, number>> : o.tip === 'topla' ? Object.fromEntries(o.parcalar.map((x) => [x.nesne, x.adet])) as Partial<Record<Fruit, number>> : {};
  const need = p.hint ? (one ? (list.length < (o as { cevap: number }).cevap ? (o as { nesne: Fruit }).nesne : null) : order3.find((f) => list.filter((x) => x === f).length < (want[f] ?? 0)) ?? null) : null;
  const btn = (i: number, k: Fruit, art: ReactNode) => <button type="button" className="dugme nesne" data-geri={i} aria-label={t('ui.remove', { name: t(`fruitName.${k}`) })} onClick={(e) => { e.stopPropagation(); del(i); }} style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}><Fly>{art}</Fly></button>;
  const cap = useCap(p, o.tip === 'say_ver' ? t('cap.sayAloud') : one ? t('cap.glow') : (o as { cevap: number }).cevap > 10 ? t('cap.firstBox') : (o as { cevap: number }).cevap > 5 ? t('cap.row5') : t('cap.fill'));
  let body: ReactNode;
  if (o.tip === 'say_ver') {
    const slots = Math.max(o.adet <= 5 ? 5 : 10, Math.ceil(list.length / 5) * 5);
    body = <Tepsi r={p.r} h={130}>{Array.from({ length: slots }, (_, i) => (list[i] ? <span key={`${i}${list[i]}`} style={{ position: 'relative', width: 58, height: 62 }}>{btn(i, list[i], <Raw html={fruit(FK[list[i]], 58)} />)}<span aria-hidden="true" style={badge}>{D(i + 1)}</span></span> : <span key={i} style={{ width: 52, height: 52, margin: '5px 3px', borderRadius: 26, border: `4px dashed ${SOFT(p.r)}`, boxSizing: 'border-box' }} />))}</Tepsi>;
  } else {
    const fixed = one ? Array<Fruit>(o.var).fill(o.nesne) : [], all = [...fixed, ...list], total = one ? 10 : (o as { cevap: number }).cevap, cap0 = total <= 5 ? 5 : total <= 10 ? 10 : 20, size = Math.max(cap0, all.length <= 5 ? 5 : all.length <= 10 ? 10 : 20);
    const cell = (off: number) => (i: number, k: Fruit, art: ReactNode) => (off + i < fixed.length ? art : btn(off + i - fixed.length, k, art));
    const box = (from: number, n: number, sz: number, gold: boolean) => <Kutu key={from} r={p.r} size={sz} gold={gold} list={Array.from({ length: n }, (_, i) => all[from + i] ?? (one && from + i < 10 ? '?' : ''))} cell={cell(from)} />;
    body = size === 5 ? box(0, 5, 58, false) : size === 10 ? box(0, 10, 54, one || all.length === 10) : <>{box(0, 10, 40, all.length >= 10)}{box(10, 10, 40, all.length >= 20)}</>;
  }
  return (
    <>
      <Masa p={p} h={size(o) > 10 ? 304 : 296} top={size(o) > 10 ? 324 : 326} gap={size(o) > 10 ? 8 : 12}>
        <Cap glow={cap.glow}>{cap.text}</Cap>
        <div onClick={(e) => del(nearest(e))} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{body}</div>
      </Masa>
      <Tools>{(one ? [(o as { nesne: Fruit }).nesne] : order3).map((f) => <Tool key={f} id={`kasa-${f}`} w={one ? 240 : 112} art={<Kasa k={f} />} label={t(`fruitBox.${f}`)} aria={t('ui.put', { name: t(`fruitName.${f}`) })} glow={need === f} onClick={() => add(f)} />)}</Tools>
      <Go p={p} label={t('go.bell')} />
    </>
  );
}
const size = (o: Order) => (o.tip === 'topla' ? o.cevap : 10);

// ---------- para ----------
export const roadPts = (o: (Order & { tip: 'para_ustu' | 'para_ustu_sor' })): number[] => {
  const f = sum(o.urunler.map((u) => u.fiyat)), g = o.verilen, uniq = (xs: number[]) => xs.filter((x, i) => (i === 0 || x > xs[i - 1]) && x <= g);
  if (g === 10) return Array.from({ length: 10 - f + 1 }, (_, i) => f + i).length > 8 ? [f, 5, 10] : Array.from({ length: 10 - f + 1 }, (_, i) => f + i);
  if (g === 20) return f > 10 ? uniq([f, 15, 20]) : uniq([f, 10, 20]);
  const n10 = Math.ceil(f / 10) * 10;
  return uniq(f > 41 ? [f, 45, 50] : [f, n10, 50]);
};
function Money({ p, o }: { p: BenchProps; o: (Order & { tip: 'para_ustu' | 'para_ustu_sor' }) }) {
  const [coins, setCoins] = useState<number[]>([]), upd = (c: number[]) => { setCoins(c); p.set(c.length ? { k: 'para', p: c } : null); };
  const price = sum(o.urunler.map((u) => u.fiyat)), got = sum(coins), pts = roadPts(o), done = pts.reduce((d, v, i) => (price + got >= v ? i : d), 0), two = o.urunler.length > 1, kinds = o.verilen === 10 ? [1, 5] : [1, 5, 10];
  const left = o.cevap - got, need = p.hint && left > 0 ? [...kinds].reverse().find((k) => k <= left) : undefined, cw = coins.length <= 6 ? 46 : coins.length <= 14 ? 36 : 30;
  const cap = useCap(p, t('cap.countUp', { a: price }));
  const caption = p.hint || (p.lv === 1 && !p.exam && price >= 5);
  return (
    <>
      <Masa p={p} h={304} top={322} gap={8}>
        {two && !p.exam && <Fis a={o.urunler[0]} b={o.urunler[1]} total={price} />}
        {caption ? <Cap glow={cap.glow}>{cap.text}</Cap> : p.exam ? null : <Islem p={[o.verilen, '−', price]} fs={two ? 36 : 44} />}
        {!two && <Raw html={pathSvg(p.r, pts, done)} />}
        {two && p.exam && <Fis a={o.urunler[0]} b={o.urunler[1]} total={null} />}
        <div onClick={(e) => { const i = nearest(e); if (i >= 0) { play('geri'); upd(coins.filter((_, k) => k !== i)); } }}>
          <Tepsi r={p.r} h={two ? 64 : 84}>{coins.map((v, i) => <button key={`${i}-${v}`} type="button" className="dugme nesne" data-geri={i} aria-label={t('ui.remove', { name: t('money.coin', { n: v }) })} onClick={(e) => { e.stopPropagation(); play('geri'); upd(coins.filter((_, k) => k !== i)); }} style={{ position: 'relative', display: 'flex' }}><Fly><Raw html={coinArt(v, cw)} /></Fly></button>)}</Tepsi>
        </div>
      </Masa>
      <Tools>{kinds.map((v) => <Tool key={v} id={`para-${v}`} w={kinds.length > 2 ? 112 : 150} art={<Raw html={coinArt(v, 50)} />} label={t('money.coin', { n: v })} glow={need === v} onClick={() => { if (coins.length >= 20) { play('himm'); return; } play('altin'); upd([...coins, v]); }} />)}</Tools>
      <Go p={p} label={t('go.change')} />
    </>
  );
}
export const pathSvg = (r: number, pts: number[], done: number) => pathArt(r, pts, done, isRTL());

// ---------- yumurta ----------
const eggSize = (rows: number, cols: number) => Math.min(({ 2: 62, 5: 52, 10: 33, 3: 56, 4: 47 } as Record<number, number>)[cols] ?? 49, (344 - 26) / cols + 0.01, (264 - 34) / (rows * 0.98));
export const countBy = (n: number, by: number, more: boolean) => (n ? seq(Array.from({ length: n }, (_, i) => (i + 1) * by)) + (more ? t('list.sep') + t('list.more') : '') : t('list.more'));
function Eggs({ p, o }: { p: BenchProps; o: (Order & { tip: 'koli_diz' | 'koli_sor' }) }) {
  const [n, setN] = useState(0), upd = (v: number) => { setN(v); p.set(v ? { k: 'sira', n: v } : null); }, rows = Math.max(o.sira, n), two = p.lv === 5 && !p.exam && o.sirada === 4;
  const cap = useCap(p, two && n ? t('cap.whiteYellow', { n: n * 2 }) : n ? countBy(n, o.sirada, n < o.sira) : '\u00a0');
  return (
    <>
      <Masa p={p}><div className="koli" key={rows}><Raw html={cartonArt(rows, o.sirada, { s: eggSize(rows, o.sirada), f: n, two })} /></div><Cap glow={cap.glow}>{cap.text}</Cap></Masa>
      <Tools>
        <Tool id="sira-ekle" w={170} label={t('tool.row')} glow={p.hint && n < o.sira} onClick={() => { if (n >= 8) { play('himm'); return; } note(n + 1); upd(n + 1); }} art={<Raw html={S('-22 -24 44 48', 46, 50, `<ellipse rx="16.5" ry="20.5" fill="#cfae78"/>${egg}`)} />} />
        <Tool id="sira-al" w={170} label={t('tool.rowBack')} disabled={!n} glow={p.hint && n > o.sira} onClick={() => { play('geri'); upd(n - 1); }} art={<span aria-hidden="true" style={s('height: 50px; display: flex; align-items: center')}><Num fs={36} style={{ direction: 'ltr' }}>−1</Num></span>} />
      </Tools>
      <Go p={p} label={t('go.carton')} />
    </>
  );
}

// ---------- kurabiye ----------
const looseW = (n: number) => (n <= 7 ? (n > 4 ? 34 : 40) : n <= 18 ? 28 : 22);
function Plates({ p, o }: { p: BenchProps; o: (Order & { tip: 'paylastir' | 'tabakta_kac' }) }) {
  const zero = Array<number>(o.tabak).fill(0), [past, setPast] = useState<number[][]>([zero]), cur = past[past.length - 1], left = o.toplam - sum(cur);
  const upd = (h: number[][]) => { setPast(h); const c = h[h.length - 1]; p.set(sum(c) ? { k: 'tabak', t: c, kalan: o.toplam - sum(c) } : null); };
  const push = (c: number[]) => { note(Math.max(...c)); upd([...past, c]); };
  const each = () => { let l = left; if (!l) { play('himm'); return; } push(cur.map((x) => (l-- > 0 ? x + 1 : x))); };
  const cap = useCap(p, t('cap.allShared'));
  return (
    <>
      <Masa p={p} h={304} top={324} gap={8}>
        {p.hint && <Cap glow>{cap.text}</Cap>}
        <Tepsi r={p.r} h={o.tabak > 2 ? 56 : 64}>{left ? <Kurabiyeler n={left} w={looseW(left)} /> : <span data-metin="" style={{ fontSize: 19 }}>{t('cap.allShared')}</span>}</Tepsi>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6, width: 352 }}>{cur.map((n, i) => <button key={i} type="button" className="dugme nesne" data-id={`tabak-${i}`} aria-label={t('tool.plate', { k: i + 1, n })} onClick={() => { if (!left || n >= 12) { play('himm'); return; } push(cur.map((x, k) => (k === i ? x + 1 : x))); }} style={{ position: 'relative', display: 'block' }}><Raw html={plateArt(n, plateSize(o.tabak))} /></button>)}</div>
      </Masa>
      <Tools>
        <Tool id="tabak-ekle" w={170} label={t('tool.each')} glow={p.hint && left > 0} onClick={each} disabled={!left} art={<span style={s('display: flex; height: 48px; align-items: center')}><Raw html={cookieArt(30)} /><Raw html={cookieArt(30)} /><Raw html={cookieArt(30)} /></span>} />
        <Tool id="tabak-al" w={170} label={t('tool.undo')} disabled={past.length < 2} onClick={() => { play('geri'); upd(past.slice(0, -1)); }} art={<span style={s('display: flex; height: 48px; align-items: center')}><Raw className="ayna" html={ic('back', 34, INK)} /></span>} />
      </Tools>
      <Go p={p} label={t('go.plates')} />
    </>
  );
}

// ---------- pizza ----------
/** Dokunulan pizza: her dilim bir düğme. */
export function Pizza({ k, sel, onPick, R, w, glow }: { k: number; sel: number[]; onPick: (i: number) => void; R: number; w?: number; glow?: boolean }) {
  const W = w ?? 2 * R + 44, key = (i: number) => (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(i); } };
  return (
    <svg width={W} height={Math.round((W * (2 * R + 58)) / (2 * R + 44))} viewBox={`${-R - 22} ${-R - 22} ${2 * R + 44} ${2 * R + 58}`} style={{ display: 'block', flex: 'none' }} className={glow ? 'parla-kutu' : ''}>
      <g aria-hidden="true" dangerouslySetInnerHTML={{ __html: woodInner(R, '') }} />
      {Array.from({ length: k }, (_, i) => <g key={i} role="button" tabIndex={0} data-id={`dilim-${i}`} aria-label={t('tool.slice', { n: i + 1 })} aria-pressed={sel.includes(i)} onClick={() => onPick(i)} onKeyDown={key(i)} style={{ cursor: 'pointer' }} dangerouslySetInnerHTML={{ __html: slice(0, 0, R - 4, k, i, sel.includes(i) ? 2 : 1, sel.includes(i) ? 7 : 0) }} />)}
    </svg>
  );
}
function Slices({ p }: { p: BenchProps }) {
  const o = p.o as (Order & { tip: 'dilim_ver' | 'denk_ver' }), k = o.tip === 'dilim_ver' ? o.payda : o.yeni_payda, [sel, setSel] = useState<number[]>([]);
  const pick = (i: number) => { const n = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i]; if (n.length > sel.length) note(n.length); else play('geri'); setSel(n); p.set(n.length ? { k: 'dilim', n: n.length } : null); };
  const cap = useCap(p, o.tip === 'denk_ver' ? t('cap.sameSize') : o.pay === 1 && !p.exam ? t('cap.oneSlice') : sel.length ? t('cap.picked', { n: sel.length }) : t('cap.slices'));
  const [x, y] = o.tip === 'denk_ver' ? o.kesir.split('/').map(Number) : [0, 0];
  return (
    <>
      <Masa p={p} h={284} top={326}>
        {o.tip === 'denk_ver' ? <div style={{ display: 'flex', alignItems: 'center', gap: 10, direction: isRTL() ? 'rtl' : 'ltr' }}><Raw html={pizzaArt(y, Array.from({ length: x }, (_, i) => i), 58, 134, { ghost: true })} /><Num fs={46}>=</Num><Pizza k={k} sel={sel} onPick={pick} R={84} w={196} /></div> : <Pizza k={k} sel={sel} onPick={pick} R={112} />}
      </Masa>
      <div style={{ ...s('position: absolute; left: 24px; right: 24px; height: 56px; display: flex; align-items: center; justify-content: center; text-align: center; color: #ffffff'), bottom: p.exam ? 150 : 100 }}><Cap fs={21} glow={cap.glow}>{cap.text}</Cap></div>
      <Go p={p} label={t('go.pizza')} />
    </>
  );
}

// ---------- saat ----------
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Sürüklenebilen saat. Kısa kol bağımsızdır: dakika 0 iken saat saat, değilken yarım yarım ilerler. */
export function Dial({ short, min, onSet, w, opts, name }: { short: number; min: number; onSet: (sh: number, mn: number) => void; w: number; opts: { labels?: boolean; arc?: [number, number]; glow?: 'short' | 'long' }; name: string }) {
  const ref = useRef<SVGSVGElement>(null), hand = useRef<'s' | 'l' | null>(null);
  const at = (e: RPE) => { const b = ref.current!.getBoundingClientRect(), k = 216 / b.width, x = (e.clientX - b.left) * k - 108, y = (e.clientY - b.top) * k - 108; return { a: mod((Math.atan2(x, -y) * 180) / Math.PI, 360), d: Math.hypot(x, y) }; };
  const ang = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
  const move = (a: number) => { if (hand.current === 'l') { const m = (Math.round(a / 30) * 5) % 60; if (m !== min) { play('tik'); onSet(short, m); } } else if (hand.current === 's') { const st = min === 0 ? 1 : 0.5, h = mod(Math.round(a / 30 / st) * st, 12); if (h !== short) { play('tik'); onSet(h, min); } } };
  return (
    <svg ref={ref} width={w} height={Math.round(w * 1.037)} viewBox="-108 -108 216 224" role="img" aria-label={name} data-id="saat" style={{ display: 'block', flex: 'none', touchAction: 'none', cursor: 'grab' }}
      onPointerDown={(e) => { const { a, d } = at(e); if (d > 106 || d < 6) return; const ds = ang(a, short * 30), dl = ang(a, min * 6); hand.current = Math.abs(ds - dl) < 12 ? (d > 40 ? 'l' : 's') : ds < dl ? 's' : 'l'; if (Math.min(ds, dl) > 50) { hand.current = null; return; } e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (hand.current) move(at(e).a); }} onPointerUp={() => { hand.current = null; }} onPointerCancel={() => { hand.current = null; }}
      dangerouslySetInnerHTML={{ __html: clockInner({ short, min, ...opts }) }} />
  );
}
function Clock({ p }: { p: BenchProps }) {
  const o = p.o as (Order & { tip: 'saat_kur' | 'saat_sonra_kur' }), plus = o.tip === 'saat_sonra_kur', target = o.cevap.split(':').map(Number) as [number, number];
  const [st, setSt] = useState<[number, number]>(plus ? [mod(o.saat + o.dakika / 60, 12), o.dakika] : o.cevap === '12:00' ? [3, 0] : [0, 0]);
  const set = (h: number, m: number) => { setSt([h, m]); p.set({ k: 'saat', kisa: h, dk: m }); }, [sh, mn] = st;
  const stepS = (d: number) => { const u = mn === 0 ? 1 : 0.5, base = d > 0 ? Math.floor(sh / u + 1e-6) * u : Math.ceil(sh / u - 1e-6) * u; play('tik'); set(mod(base + d * u, 12), mn); };
  const stepL = (d: number) => { play('tik'); set(sh, mod(mn + d * 5, 60)); };
  const okL = mn === target[1], okS = clockGap(sh, target[0] + target[1] / 60) < (target[1] % 30 === 0 ? 0.01 : 0.5), glow = p.hint ? (!okL ? 'long' as const : !okS ? 'short' as const : undefined) : undefined;
  const opts = plus ? { arc: [o.dakika, o.dakika + (o as { ekle: number }).ekle] as [number, number] } : p.exam ? {} : p.lv === 3 ? { arc: [0, 15] as [number, number] } : p.lv === 4 ? { arc: [45, 60] as [number, number] } : p.lv === 5 ? { labels: true } : {};
  const name = t('tool.clockIs', { h: D(Number.isInteger(sh) ? sh || 12 : Math.floor(sh) || 12), m: mn }), cap = useCap(p, '');
  const row = (n: string, c: string, k: 'short' | 'long', f: (d: number) => void) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <Btn id={`${k}-eksi`} silent aria={t('tool.minus', { name: n })} w={72} h={58} tone={WH} pad={0} label={<Num fs={34}>−</Num>} onClick={() => f(-1)} />
      <span style={s('display: flex; align-items: center; justify-content: center; gap: 8px; width: 170px; color: #ffffff; font-weight: 800')}><span aria-hidden="true" className={glow === k ? 'parla' : ''} style={{ flex: 'none', width: 14, height: 28, borderRadius: 7, background: c, border: '3px solid #ffffff', boxSizing: 'border-box' }} /><Fit fs={20} lines={2} lh={1.1}>{n}</Fit></span>
      <Btn id={`${k}-arti`} silent aria={t('tool.plus', { name: n })} w={72} h={58} tone={WH} pad={0} label={<Num fs={34}>+</Num>} onClick={() => f(1)} glow={glow === k} />
    </div>
  );
  return (
    <>
      <Masa p={p} h={p.hint && !p.exam ? 276 : 264} top={p.hint && !p.exam ? 328 : 334} gap={4}>
        {p.hint && <Cap glow>{cap.text}</Cap>}
        {plus ? <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Raw html={S('-108 -108 216 224', 152, 158, clockInner({ short: o.saat + o.dakika / 60, min: o.dakika }))} /><Raw className="ayna" html={S('0 0 40 30', 36, 28, '<path d="M3 15h28M21 4l12 11-12 11" fill="none" stroke="#ffc42e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>')} /><Dial short={sh} min={mn} onSet={set} w={152} opts={{ ...opts, glow }} name={name} /></div> : <Dial short={sh} min={mn} onSet={set} w={250} opts={{ ...opts, glow }} name={name} />}
      </Masa>
      <div style={s('position: absolute; left: 16px; right: 16px; bottom: 106px; display: flex; flex-direction: column; gap: max(8px, calc(57px / var(--s) - 58px)); align-items: center')}>{row(t('tool.short'), '#f4553f', 'short', stepS)}{row(t('tool.long'), INK, 'long', stepL)}</div>
      <Go p={p} label={t('go.clock')} />
    </>
  );
}

// ---------- seçmeli sorular ----------
function Corners({ n }: { n: number }) {
  const [ord, setOrd] = useState<number[]>([]), pts = cutterPts(n);
  const tap = (i: number) => { if (ord.includes(i)) { play('himm'); return; } note(ord.length + 1); setOrd([...ord, i]); };
  return (
    <svg width="224" height="224" viewBox="-122 -122 244 244" style={{ display: 'block', flex: 'none' }}>
      <g aria-hidden="true" dangerouslySetInnerHTML={{ __html: cutterInner(n, ord) }} />
      {pts.map(([x, y], i) => <circle key={i} role="button" tabIndex={0} data-id={`kose-${i}`} aria-label={t('tool.corner', { n: i + 1 })} aria-pressed={ord.includes(i)} cx={x} cy={y} r="34" fill="transparent" onClick={() => tap(i)} style={{ cursor: 'pointer' }} />)}
    </svg>
  );
}
function Choice({ p }: { p: BenchProps }) {
  const o = p.o, exam = p.exam;
  let body: ReactNode = null, h = 300, top = 326;
  switch (o.tip) {
    case 'topla_sor': body = exam ? <div style={s('display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; width: 300px')}>{o.parcalar.flatMap((x, i) => Array.from({ length: x.adet }, (_, k) => <Raw key={`${i}-${k}`} html={fruit(FK[x.nesne], 42)} />))}</div> : <><Islem p={o.parcalar.flatMap((x, i) => (i ? ['+', x.adet] : [x.adet]))} fs={46} /><Kaplar r={p.r} parts={o.parcalar} /></>; break;
    case 'para_ustu_sor': body = <Fis a={o.urunler[0]} b={o.urunler[1]} total={null} />; break;
    case 'koli_sor': body = <Raw html={cartonArt(o.sira, o.sirada, { s: Math.min(49, exam ? 45 : 49, 326 / o.sirada, (exam ? 206 : 258) / o.sira) })} />; h = 290; break;
    case 'tabakta_kac': body = <Tabaklar a={Array<number>(o.tabak).fill(o.cevap)} w={plateSize(o.tabak)} />; break;
    case 'artan': body = <><Tabaklar a={Array<number>(o.tabak).fill(o.tabakta)} w={exam ? Math.min(104, plateSize(o.tabak)) : plateSize(o.tabak)} />{exam ? <span style={{ display: 'flex', gap: 6 }}><Kurabiyeler n={o.cevap} w={46} /></span> : <span style={s('display: flex; align-items: center; gap: 12px; font-weight: 800')}><Fit fs={21} lines={2} lh={1.1} style={{ maxWidth: 200 }}>{t('cap.left')}</Fit><Kurabiyeler n={o.cevap} w={o.cevap > 2 ? 38 : 50} /></span>}</>; break;
    case 'kalan_kesir': body = <Raw html={pizzaArt(o.payda, Array.from({ length: o.payda - o.yenen }, (_, i) => i + o.yenen), 106, undefined, { ghost: true })} />; h = 270; break;
    case 'buyuk_kesir': body = <div style={{ display: 'flex', gap: 14 }}>{o.kesirler.map((k) => <button key={k} type="button" className="dugme nesne" data-id={`pizza-${k}`} aria-label={D(k)} onClick={() => p.pick(k)} style={{ position: 'relative' }}><Raw html={pizzaArt(+k.split('/')[1], [0], 66, 160, { ghost: true })} /></button>)}</div>; h = 220; top = 330; break;
    case 'denk_sor': { const [x, y] = o.kesir.split('/').map(Number); body = <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Raw html={pizzaArt(y, Array.from({ length: x }, (_, i) => i), 62, 150, { ghost: true })} /><Raw html={pizzaArt(o.yeni_payda, [], 62, 150, { ghost: true })} /></div>; break; }
    case 'saat_sonra_sor': body = <Raw html={S('-108 -108 216 224', 218, 226, clockInner({ short: o.saat + o.dakika / 60, min: o.dakika, arc: [o.dakika, o.dakika + o.ekle] }))} />; break;
    case 'oruntu': body = <><Raf tiles={[...o.gosterilen, '?']} />{!exam && <Cap>{o.tekrar.length === 2 ? o.gosterilen.map((f) => t(`fruitName.${f}`)).join(t('list.sep')) + t('list.more') : t('cap.unit')}</Cap>}</>; break;
    case 'sayi_dizisi': {
      const st = Math.abs(o.adim);
      if (o.adim < 0 && !exam) { body = <Raw html={stairs([...o.gosterilen, '?'], isRTL(), t('ui.q'))} />; h = 260; break; }
      body = <><Raf tiles={[...o.gosterilen, '?']} />{exam ? null : st % 5 === 0 ? <Cap>{t(st === 5 ? 'cap.last5' : 'cap.last0')}</Cap> : <span aria-hidden="true" style={{ display: 'flex', gap: 26, color: GOLD, direction: 'ltr' }}>{o.gosterilen.map((_, i) => <Num key={i} fs={28}>{`+${st}`}</Num>)}</span>}</>; break;
    }
    case 'kose_say': body = <><Corners n={o.kenar} />{!exam && <Cap fs={19}>{t('cap.corners')}</Cap>}</>; h = 304; top = 320; break;
    default: break;
  }
  return <><Masa p={p} h={h} top={top}>{body}</Masa><Choose p={p} /></>;
}

export function Tezgah(p: BenchProps) {
  const o = p.o;
  switch (o.tip) {
    case 'say_ver': case 'topla': case 'ona_tamamla': return <Fruits p={p} />;
    case 'para_ustu': return <Money p={p} o={o} />;
    case 'koli_diz': return <Eggs p={p} o={o} />;
    case 'paylastir': return <Plates p={p} o={o} />;
    case 'dilim_ver': case 'denk_ver': return <Slices p={p} />;
    case 'saat_kur': case 'saat_sonra_kur': return <Clock p={p} />;
    default: return <Choice p={p} />;
  }
}
