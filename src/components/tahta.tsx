import type { ReactNode } from 'react';
import { GOLD, S } from '../art/art';
import { bigPie } from '../art/ui';
import { cartonArt, clockArt, cutterArt, fruit, pizzaArt } from '../art/bench';
import { addMin } from '../engine/clock';
import { splitTime } from '../engine/solve';
import type { Fruit, Order } from '../engine/types';
import { tenPair } from '../game/words';
import { currentLang, isRtl } from '../i18n';
import { D } from '../i18n/digits';
import { Frac, FracOf, Num, Raw } from './ui';
import { FK, Fis, Islem, Kaplar, Kurabiyeler, Kutu, Raf, Tabaklar, sum } from './pieces';
import { pathSvg, roadPts } from './tezgah';
import { s } from './css';

const row = s('display: flex; align-items: center; justify-content: center; gap: 14px');
const col = s('display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px');
/** Sayılı meyve dizisi: `lit` ve sonrası altın zeminli. */
const Counted = ({ list, from = 1, w = 42 }: { list: Fruit[]; from?: number; w?: number }) => <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(5, list.length)}, ${w}px)`, gap: 7, justifyContent: 'center' }}>{list.map((k, i) => <span key={i} style={{ position: 'relative', display: 'block' }}><Raw html={fruit(FK[k], w)} /><span style={{ ...s('position: absolute; right: -5px; top: -7px; min-width: 22px; height: 22px; border-radius: 11px; font-size: 17px; line-height: 24px; text-align: center; color: #0b3b47'), background: GOLD, fontFamily: 'Lalezar' }}>{D(from + i)}</span></span>)}</div>;
const rep = (k: Fruit, n: number) => Array<Fruit>(n).fill(k);

/** Dersin tahtası: siparişin çözümü adım adım kurulur. */
export function Tahta({ o, step, r }: { o: Order; step: number; r: number }): ReactNode {
  switch (o.tip) {
    case 'say_ver': return <div style={row}><Counted list={rep(o.nesne, o.adet)} w={o.adet > 10 ? 34 : 42} />{step > 0 && <Num fs={92} style={{ color: GOLD }}>{o.adet}</Num>}</div>;
    case 'topla': {
      const [p, q] = o.parcalar;
      if (o.cevap > 10) {
        const all = [...rep(p.nesne, p.adet), ...rep(q.nesne, q.adet)], n = step === 0 ? p.adet : all.length, box = (from: number, gold: boolean) => <Kutu r={r} size={31} gold={gold} list={Array.from({ length: 10 }, (_, i) => (from + i < n ? all[from + i] : from + i < 10 ? '?' : ''))} />;
        return <div style={{ ...col, gap: 7 }}>{box(0, step > 0)}{step > 0 && box(10, false)}</div>;
      }
      const big = p.adet >= q.adet ? p : q, small = big === p ? q : p;
      return <div style={col}><div style={{ ...row, gap: 10 }}><div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(5, big.adet)}, 34px)`, gap: 4 }}>{rep(big.nesne, big.adet).map((k, i) => <Raw key={i} html={fruit(FK[k], 34)} />)}</div><Num fs={54} style={{ color: step === 0 ? GOLD : '#ffffff' }}>{big.adet}</Num></div>{step > 0 && <Counted list={rep(small.nesne, small.adet)} from={big.adet + 1} w={38} />}</div>;
    }
    case 'ona_tamamla': return <Kutu r={r} size={44} gold={step > 0} list={Array.from({ length: 10 }, (_, i) => (i < o.var || step > 0 ? o.nesne : '?'))} />;
    case 'topla_sor': { const [i, j] = tenPair(o.parcalar.map((x) => x.adet)); return <div style={{ opacity: 1 }}><Kaplar r={r} parts={o.parcalar.map((x, k) => ({ ...x, adet: step > 0 || k === i || k === j ? x.adet : 0 }))} w={90} f={30} /></div>; }
    case 'para_ustu': case 'para_ustu_sor': { const pts = roadPts(o), two = o.urunler.length > 1, last = two ? 2 : 1; if (two && step === 0) return <Fis a={o.urunler[0]} b={o.urunler[1]} total={sum(o.urunler.map((u) => u.fiyat))} />; return <Raw html={pathSvg(r, pts, step === last ? pts.length - 1 : 0)} />; }
    case 'koli_diz': case 'koli_sor': return <Raw html={cartonArt(o.sira, o.sirada, { s: Math.min(44, 280 / o.sirada, 180 / o.sira), f: step === 0 ? 1 : o.sira })} />;
    case 'paylastir': case 'tabakta_kac': { const n = step === 0 ? 1 : o.cevap; return <div style={col}><Tabaklar a={Array<number>(o.tabak).fill(n)} w={o.tabak > 3 ? 84 : 96} max={300} />{step === 0 && <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4, maxWidth: 290 }}><Kurabiyeler n={o.toplam - o.tabak} w={o.toplam > 12 ? 22 : 28} /></div>}</div>; }
    case 'artan': return <div style={col}><Tabaklar a={Array<number>(o.tabak).fill(o.tabakta)} w={o.tabak > 3 ? 84 : 96} max={300} /><div className={step > 0 ? 'parla-kutu' : ''} style={{ display: 'flex', gap: 5 }}><Kurabiyeler n={o.cevap} w={step > 0 ? 46 : 32} /></div></div>;
    case 'dilim_ver': return <div style={{ ...row, gap: 22 }}><Raw html={S('-96 -96 192 192', 184, 184, step === 0 ? bigPie(o.payda, [], 86, 0, 0) : bigPie(o.payda, Array.from({ length: o.pay }, (_, i) => i), 86, 0, 0, { ghost: true, pull: 6 }))} /><Frac a={o.pay} b={o.payda} fs={88} c="#ffffff" /></div>;
    case 'kalan_kesir': { const n = o.payda - o.yenen; return <div style={{ ...row, gap: 22 }}><Raw html={S('-96 -96 192 192', 184, 184, bigPie(o.payda, Array.from({ length: n }, (_, i) => i + o.yenen), 86, 0, 0, { ghost: true }))} />{step === 0 ? <Frac a={o.yenen} b={o.payda} fs={72} c="#ffffff" /> : <Frac a={n} b={o.payda} fs={88} c={GOLD} />}</div>; }
    case 'buyuk_kesir': return <div style={{ ...row, gap: 12 }}>{o.kesirler.map((k) => <div key={k} style={{ ...col, gap: 6 }}><Raw html={pizzaArt(+k.split('/')[1], step === 0 ? [] : [0], 60, 140, { ghost: step > 0 })} /><FracOf v={k} fs={44} c={step > 0 && k === o.cevap ? GOLD : '#ffffff'} /></div>)}</div>;
    case 'denk_ver': case 'denk_sor': { const [a, b] = o.kesir.split('/').map(Number), n = (a * o.yeni_payda) / b, sl = (k: number) => Array.from({ length: k }, (_, i) => i); return <div style={{ ...row, gap: 10 }}><div style={{ ...col, gap: 6 }}><Raw html={pizzaArt(b, sl(a), 60, 140, { ghost: true })} /><Frac a={a} b={b} fs={44} c="#ffffff" /></div>{step > 0 && <><Num fs={44}>=</Num><div style={{ ...col, gap: 6 }}><Raw html={pizzaArt(o.yeni_payda, sl(n), 60, 140, { ghost: true })} /><Frac a={n} b={o.yeni_payda} fs={44} c={GOLD} /></div></>}</div>; }
    case 'saat_kur': { const c = splitTime(o.cevap); return <Raw html={clockArt({ short: c.short, min: c.min, labels: true, glow: step === 0 ? 'long' : 'short' }, 196)} />; }
    case 'saat_sonra_kur': case 'saat_sonra_sor': { const e = addMin(o.saat, o.dakika, o.ekle), arc: [number, number] = [o.dakika, o.dakika + o.ekle]; return <Raw html={clockArt(step === 0 ? { short: o.saat + o.dakika / 60, min: o.dakika, arc, labels: true } : { short: e.h + e.m / 60, min: e.m, arc, labels: true }, 196)} />; }
    case 'oruntu': return <div style={col}><div style={{ ...row, gap: 8, padding: '8px 14px', borderRadius: 20, border: `4px solid ${GOLD}` }}>{o.tekrar.map((k, i) => <Raw key={i} html={fruit(FK[k], 44)} />)}</div><div style={{ transform: 'scale(.86)' }}><Raf tiles={[...o.gosterilen, step === 0 ? '?' : o.cevap]} /></div></div>;
    case 'sayi_dizisi': { const st = Math.abs(o.adim); return <div style={col}><Islem p={[`${o.adim > 0 ? '+' : '−'}${st}`]} fs={46} style={{ color: GOLD }} /><div style={{ transform: 'scale(.86)' }}><Raf tiles={[...o.gosterilen, step === 0 ? '?' : o.cevap]} /></div></div>; }
    case 'kose_say': return <Raw html={cutterArt(o.kenar, Array.from({ length: step === 0 ? 1 : o.kenar }, (_, i) => i), 204)} />;
  }
}
export const rtlNow = () => isRtl(currentLang());
