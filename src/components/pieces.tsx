import type { CSSProperties, ReactNode } from 'react';
import { DC, GOLD, INK, S } from '../art/art';
import type { FruitKey } from '../art/art';
import { DEEP, SOFT } from '../art/scenes';
import { bigPie } from '../art/ui';
import { cartonArt, clockArt, coinArt, cookieArt, crateArt, cutterArt, fruit, fruitCell, itemArt, noteArt, pieIcon, pizzaArt, plank, plateArt, shelfTile } from '../art/bench';
import { right, splitTime } from '../engine/solve';
import type { Answer, Fruit, Item, Order, Priced } from '../engine/types';
import { D } from '../i18n/digits';
import { t } from '../i18n';
import { money } from '../game/words';
import { Big, Frac, FracOf, Num, Raw } from './ui';
import { s } from './css';

export const FK: Record<Fruit, FruitKey> = { elma: 'a', armut: 'p', muz: 'b' };
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const Meyve = ({ k, w = 32, style }: { k: Fruit; w?: number; style?: CSSProperties }) => <Raw html={fruit(FK[k], w)} style={style} />;
export const Kasa = ({ k }: { k: Fruit }) => <Raw html={crateArt(FK[k])} />;

/** İşlem: her parça ayrı dizilir ki sağdan sola yazıda sıra bozulmasın. */
export const Islem = ({ p, fs = 40, gap, style }: { p: (string | number | ReactNode)[]; fs?: number; gap?: number; style?: CSSProperties }) => <Big fs={fs} style={{ gap: gap ?? Math.round(fs * 0.2), ...style }}>{p.map((x, i) => <span key={i}>{typeof x === 'number' || typeof x === 'string' ? D(x) : x}</span>)}</Big>;
/** 5'li sıralar hâlinde kutu. '?' parlayan boş yer. */
export function Kutu({ r, list, size, gold, cols = 5, cell }: { r: number; list: (Fruit | '' | '?')[]; size: number; gold?: boolean; cols?: number; cell?: (i: number, k: Fruit, art: ReactNode) => ReactNode }) {
  return (
    <div className="kutu" style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: 6, padding: 9, borderRadius: 24, border: `5px solid ${gold ? GOLD : SOFT(r)}`, background: DEEP(r), transition: 'border-color .2s' }}>
      {list.map((k, i) => {
        const full = k !== '' && k !== '?', art = full ? <Raw html={fruitCell(FK[k], Math.round(size * 0.82))} /> : null;
        return <span key={i} className={k === '?' ? 'parla' : ''} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, borderRadius: Math.round(size * 0.3), boxSizing: 'border-box', background: full ? '#ffffff' : 'none', border: full ? 0 : k === '?' ? `4px dashed ${GOLD}` : `3px dashed ${SOFT(r)}` }}>{full && cell ? cell(i, k, art) : art}</span>;
      })}
    </div>
  );
}
export const Tepsi = ({ r, children, h = 84, w = 346 }: { r: number; children?: ReactNode; h?: number; w?: number }) => <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 6, width: w, minHeight: h, padding: 8, boxSizing: 'border-box', borderRadius: 26, border: `5px solid ${SOFT(r)}`, background: DEEP(r) }}>{children}</div>;
export const Urun = ({ u, w = 54 }: { u: Priced; w?: number }) => <span style={{ position: 'relative', display: 'inline-block', width: w, height: w }}><Raw html={itemArt(u.urun as Item, w)} /><span style={{ ...s('position: absolute; right: -12px; bottom: -6px; border-radius: 11px; padding: 1px 9px 0'), background: GOLD, color: INK }}><Num fs={23} style={{ lineHeight: 1.2 }}>{u.fiyat}</Num></span></span>;
export const Verilen = ({ v, w = 82 }: { v: number; w?: number }) => <Raw html={v === 10 ? coinArt(10, Math.round(w * 0.66)) : noteArt(v, w)} />;
export function Fis({ a, b, total }: { a: Priced; b: Priced; total: number | null }) {
  const row = s('display: flex; align-items: center; gap: 8px');
  return (
    <div aria-hidden="true" style={{ width: 210, background: '#ffffff', borderRadius: 16, padding: '12px 18px', color: INK, boxSizing: 'border-box' }}>
      {[a, b].map((u, i) => <div key={i} style={row}><Raw html={itemArt(u.urun, 38)} /><span data-metin="" style={{ flex: 1, textAlign: 'start', fontSize: 20, minWidth: 0 }}>{t(`item.${u.urun}`)}</span><Num fs={32}>{u.fiyat}</Num></div>)}
      <div style={{ borderTop: '4px dashed #b7c9cc', margin: '6px 0' }} />
      <div style={row}><span data-metin="" style={{ flex: 1, textAlign: 'start', fontSize: 20, fontWeight: 800, minWidth: 0 }}>{t('money.total')}</span><span style={{ background: total === null ? '#e6f5f2' : GOLD, borderRadius: 12, minWidth: 52, textAlign: 'center' }}><Num fs={34}>{total === null ? t('ui.q') : total}</Num></span></div>
    </div>
  );
}
export const plateSize = (n: number) => ({ 2: 160, 3: 112, 4: 122, 5: 108 } as Record<number, number>)[n] ?? 108;
export const Tabaklar = ({ a, w, max = 352 }: { a: number[]; w: number; max?: number }) => <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6, width: max }}>{a.map((n, i) => <Raw key={i} html={plateArt(n, w)} />)}</div>;
export const Kurabiyeler = ({ n, w = 40 }: { n: number; w?: number }) => <>{Array.from({ length: n }, (_, i) => <Raw key={i} html={cookieArt(w)} />)}</>;
export const Raf = ({ tiles }: { tiles: (Fruit | number | '?')[] }) => { const w = tiles.length > 5 ? 54 : 62; return <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 354 }}><div style={{ display: 'flex', gap: 4 }}>{tiles.map((x, i) => <span key={i} className={x === '?' ? 'parla' : ''} style={{ display: 'flex', width: w, height: 74 }}><Raw html={shelfTile(typeof x === 'string' && x !== '?' ? FK[x] : (x as number | '?'), w, t('ui.q'))} /></span>)}</div><Raw html={plank()} /></div>; };
/** Üç çeşit meyvenin üç kabı. */
export const Kaplar = ({ r, parts, w = 112, f = 40 }: { r: number; parts: { nesne: Fruit; adet: number }[]; w?: number; f?: number }) => <div style={{ display: 'flex', gap: 8 }}>{parts.map((p, i) => <div key={i} style={{ display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: 4, width: w, height: w, borderRadius: 30, background: DEEP(r), border: `5px solid ${SOFT(r)}`, boxSizing: 'border-box' }}>{Array.from({ length: p.adet }, (_, k) => <Meyve key={k} k={p.nesne} w={p.adet > 4 ? Math.round(f * 0.7) : f} />)}</div>)}</div>;

/** Siparişin balondaki kısa yazılışı. exam: sınav panosundaki büyük işlem. */
export function Ifade({ o, exam }: { o: Order; exam?: boolean }) {
  const m = '−';
  switch (o.tip) {
    case 'say_ver': return <Islem p={[o.adet, <Meyve key="m" k={o.nesne} w={exam ? 36 : 32} />]} fs={exam ? 42 : 46} gap={5} />;
    case 'topla': if (exam) return <Islem p={[o.parcalar[0].adet, <Meyve key="a" k={o.parcalar[0].nesne} w={34} />, '+', o.parcalar[1].adet, <Meyve key="b" k={o.parcalar[1].nesne} w={34} />]} fs={42} gap={6} />; return <Islem p={[o.parcalar[0].adet, <Meyve key="a" k={o.parcalar[0].nesne} />, '+', o.parcalar[1].adet, <Meyve key="b" k={o.parcalar[1].nesne} />]} gap={5} />;
    case 'ona_tamamla': return <Islem p={[o.var, '+', t('ui.q'), '=', 10]} fs={exam ? 42 : 36} />;
    case 'topla_sor': return exam ? <Islem p={o.parcalar.flatMap((p, i) => (i ? ['+', p.adet] : [p.adet]))} fs={42} /> : <Islem p={o.parcalar.flatMap((p, i) => [...(i ? ['+'] : []), p.adet, <Meyve key={i} k={p.nesne} w={21} />])} fs={28} gap={2} />;
    case 'para_ustu': case 'para_ustu_sor': {
      const u = o.urunler;
      if (exam) return <Islem p={u.length > 1 ? [o.verilen, m, '(', u[0].fiyat, '+', u[1].fiyat, ')'] : [o.verilen, m, u[0].fiyat]} fs={42} />;
      return <span aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u.length > 1 ? 24 : 20, paddingInlineEnd: 10 }}>{u.length > 1 ? u.map((x, i) => <Urun key={i} u={x} />) : <><Verilen v={o.verilen} /><Urun u={u[0]} /></>}</span>;
    }
    case 'koli_diz': case 'koli_sor': return <Islem p={[o.sira, '×', o.sirada]} fs={exam ? 42 : 50} />;
    case 'paylastir': case 'tabakta_kac': case 'artan': return <Islem p={[o.toplam, '÷', o.tabak]} fs={exam ? 42 : 50} />;
    case 'dilim_ver': return <Frac a={o.pay} b={o.payda} fs={exam ? 44 : 58} c={exam ? '#ffffff' : DC[4]} />;
    case 'kalan_kesir': return exam ? <Islem p={[1, m, <Frac key="f" a={o.yenen} b={o.payda} fs={38} c="#ffffff" />]} fs={42} /> : <Frac a={o.yenen} b={o.payda} fs={58} c={DC[4]} />;
    case 'buyuk_kesir': return exam ? <Islem p={[<FracOf key="a" v={o.kesirler[0]} fs={38} c="#ffffff" />, t('ui.q'), <FracOf key="b" v={o.kesirler[1]} fs={38} c="#ffffff" />]} fs={38} gap={16} /> : null;
    case 'denk_ver': return <FracOf v={o.kesir} fs={exam ? 40 : 58} c={exam ? '#ffffff' : DC[4]} />;
    case 'denk_sor': return <Islem p={[<FracOf key="a" v={o.kesir} fs={40} c={exam ? '#ffffff' : DC[4]} />, '=', t('ui.q')]} fs={42} />;
    case 'saat_kur': return exam || o.dakika % 30 === 0 || o.dakika % 15 ? <Islem p={[o.cevap]} fs={exam ? 42 : 50} /> : null;
    case 'saat_sonra_kur': case 'saat_sonra_sor': return <Islem p={[`${o.saat}:${String(o.dakika).padStart(2, '0')}`, '+', o.ekle]} fs={exam ? 42 : 40} />;
    case 'sayi_dizisi': return exam ? <Islem p={[...o.gosterilen, t('ui.q')].map((x, i, a) => (i < a.length - 1 ? `${D(x)}${t('list.sep').trim()}` : x))} fs={42} /> : null;
    default: return null;
  }
}

const Grid = ({ k, n, w = 30 }: { k: Fruit; n: number; w?: number }) => <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(5, Math.max(1, n))}, ${w}px)`, gap: 3, justifyContent: 'center' }}>{Array.from({ length: n }, (_, i) => <Meyve key={i} k={k} w={w} />)}</div>;
const col = s('display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px');
/** Cevap ya da istenen şeyin küçük resmi: hata, doğru ve ders ekranlarında. mode 'soru' cevabı söylemeden soruyu gösterir. */
export function Gorsel({ o, a, mode, dark = true }: { o: Order; a?: Answer; mode?: 'dogru' | 'soru'; dark?: boolean }) {
  const fg = dark ? '#ffffff' : INK, ink = { color: fg };
  const value = (v: string | number): ReactNode => {
    const x = String(v);
    if (x in FK) return <Meyve k={x as Fruit} w={96} />;
    if (x.includes('/')) return <div style={{ ...col, gap: 6 }}><FracOf v={x} fs={64} c={fg} />{+x.split('/')[0] <= +x.split('/')[1] && <Raw html={pieIcon(+x.split('/')[1], Array.from({ length: +x.split('/')[0] }, (_, i) => i), 76, dark ? '#ffffff' : '#f4a9c4')} />}</div>;
    if (x.includes(':')) return +x.split(':')[1] < 60 ? <div style={{ ...col, gap: 4 }}><Raw html={clockArt(splitTime(x), 118)} /><Num fs={34} style={ink}>{x}</Num></div> : <Num fs={60} style={ink}>{x}</Num>;
    return <Num fs={92} style={ink}>{x}</Num>;
  };
  if (mode === 'soru') switch (o.tip) {
    case 'topla_sor': return <div style={col}>{o.parcalar.map((p, i) => <Grid key={i} k={p.nesne} n={p.adet} w={28} />)}</div>;
    case 'koli_sor': return <Raw html={cartonArt(o.sira, o.sirada, { s: 25 })} />;
    case 'tabakta_kac': return <Tabaklar a={Array(o.tabak).fill(o.cevap)} w={76} max={166} />;
    case 'artan': return <div style={col}><Tabaklar a={Array(o.tabak).fill(o.tabakta)} w={70} max={156} /><span style={{ display: 'flex', gap: 3 }}><Kurabiyeler n={o.cevap} w={30} /></span></div>;
    case 'kalan_kesir': return <Raw html={pizzaArt(o.payda, Array.from({ length: o.payda - o.yenen }, (_, i) => i + o.yenen), 66, 172, { ghost: true })} />;
    case 'para_ustu_sor': return <div style={col}><Verilen v={o.verilen} w={96} /><span style={{ display: 'flex', gap: 26, paddingInlineEnd: 12 }}>{o.urunler.map((u, i) => <Urun key={i} u={u} w={52} />)}</span></div>;
    case 'saat_sonra_sor': return <div style={{ ...col, gap: 4 }}><Raw html={clockArt({ short: o.saat + o.dakika / 60, min: o.dakika, arc: [o.dakika, o.dakika + o.ekle] }, 140)} /><Num fs={28} style={ink}>{`+${o.ekle}`}</Num></div>;
    case 'denk_sor': { const [x, y] = o.kesir.split('/').map(Number); return <Raw html={pizzaArt(y, Array.from({ length: x }, (_, i) => i), 66, 172, { ghost: true })} />; }
    case 'oruntu': return <div style={{ width: 172, display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>{o.gosterilen.map((k, i) => <Meyve key={i} k={k} w={44} />)}<Num fs={46} style={{ color: GOLD }}>{t('ui.q')}</Num></div>;
    case 'sayi_dizisi': return <div style={{ width: 172, display: 'flex', flexWrap: 'wrap', gap: '4px 14px', justifyContent: 'center' }}>{o.gosterilen.map((k, i) => <Num key={i} fs={40} style={ink}>{k}</Num>)}<Num fs={40} style={{ color: GOLD }}>{t('ui.q')}</Num></div>;
    case 'kose_say': return <Raw html={cutterArt(o.kenar, [], 164)} />;
    default: break;
  }
  const ans: Answer | null = mode === 'dogru' ? right(o) : a ?? null;
  if (!ans) return null;
  switch (ans.k) {
    case 'meyve': { const list = (Object.entries(ans.sayi) as [Fruit, number][]).filter(([, n]) => n > 0), n = sum(list.map((x) => x[1])); return <div style={col}>{list.map(([k, c]) => <Grid key={k} k={k} n={c} w={n > 12 ? 24 : 30} />)}<Num fs={46} style={ink}>{n}</Num></div>; }
    case 'doldur': if (o.tip !== 'ona_tamamla') return null; return <div style={col}><div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 30px)', gap: 3 }}>{Array.from({ length: o.var + ans.n }, (_, i) => <span key={i} style={{ borderRadius: 9, background: i >= o.var ? GOLD : 'none' }}><Meyve k={o.nesne} w={30} /></span>)}</div><Islem p={[o.var, '+', ans.n]} fs={42} style={ink} /></div>;
    case 'para': return <div style={col}><div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4, width: 166 }}>{ans.p.map((v, i) => <Raw key={i} html={coinArt(v, ans.p.length > 8 ? 28 : 40)} />)}</div><span data-metin="" style={{ fontWeight: 800, fontSize: 26, ...ink }}>{money(sum(ans.p))}</span></div>;
    case 'sira': { const c = o.tip === 'koli_diz' ? o.sirada : 1; return <Raw html={cartonArt(Math.max(1, ans.n), c, { s: Math.min(34, 140 / c, 132 / Math.max(1, ans.n)), f: ans.n })} />; }
    case 'tabak': return <div style={col}><Tabaklar a={ans.t} w={ans.t.length > 2 ? 76 : 80} max={166} />{ans.kalan > 0 && <span style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 3, width: 166 }}><Kurabiyeler n={ans.kalan} w={ans.kalan > 10 ? 20 : 28} /></span>}</div>;
    case 'dilim': { const k = o.tip === 'dilim_ver' ? o.payda : o.tip === 'denk_ver' ? o.yeni_payda : 4, sl = Array.from({ length: ans.n }, (_, i) => i); if (!dark) return <Raw html={S('-104 -104 208 208', 212, 212, bigPie(k, sl, 88, 0, 0, { ghost: true, pull: 7 }).replace(/#ffffff/g, '#f4a9c4'))} />; return <Raw html={pizzaArt(k, sl, 66, 172, { ghost: true })} />; }
    case 'saat': return <Raw html={clockArt({ short: ans.kisa, min: ans.dk }, 160)} />;
    case 'secim': case 'deger': return value(ans.v);
  }
}
