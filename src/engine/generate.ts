import { addMin, fmt } from './clock';
import { level, levelNo, regionOf } from './data';
import { int, pick, shuffle } from './rng';
import type { Rng } from './rng';
import type { Fruit, Item, Order } from './types';

export const FRUITS: Fruit[] = ['elma', 'armut', 'muz'];
export const ITEMS: Item[] = ['kek', 'süt', 'bal', 'ekmek'];
const two = (r: Rng) => shuffle(r, FRUITS).slice(0, 2);

const add2 = (r: Rng, lo: number, hi: number, min: number, max: number): Order => {
  for (;;) { const a = int(r, min, max), b = int(r, min, max), t = a + b; if (t >= lo && t <= hi) { const [x, y] = two(r); return { tip: 'topla', parcalar: [{ nesne: x, adet: a }, { nesne: y, adet: b }], cevap: t }; } }
};
const change = (r: Rng, verilen: number, lo: number, hi: number): Order => { const f = int(r, lo, hi); return { tip: 'para_ustu', verilen, urunler: [{ urun: pick(r, ITEMS), fiyat: f }], cevap: verilen - f }; };
const rows = (r: Rng, sirada: number, lo: number, hi: number): Order => { const s = int(r, lo, hi); return { tip: 'koli_diz', sira: s, sirada, cevap: s * sirada }; };
const share = (r: Rng, tabak: number, hi: number): Order => { const n = int(r, 2, hi); return { tip: 'paylastir', toplam: tabak * n, tabak, cevap: n }; };
const clock = (r: Rng, ms: number[]): Order => { const h = int(r, 1, 12), m = pick(r, ms); return { tip: 'saat_kur', saat: h, dakika: m, cevap: fmt(h, m) }; };
const seq = (start: number, step: number): Order => { const g = [0, 1, 2, 3].map((k) => start + k * step); return { tip: 'sayi_dizisi', gosterilen: g, adim: step, cevap: start + 4 * step }; };
const pattern = (r: Rng, unit: Fruit[], lo: number, hi: number): Order => { const n = int(r, lo, hi), g = Array.from({ length: n }, (_, i) => unit[i % unit.length]); return { tip: 'oruntu', tekrar: unit, gosterilen: g, cevap: unit[n % unit.length] }; };
const pairTen = (o: Order) => o.tip === 'topla_sor' && o.parcalar.some((p, i) => o.parcalar.some((q, j) => j > i && p.adet + q.adet === 10));

/** Bir seviyenin tekrar üreteci: seviyeler.json içindeki tekrar_uretec aralıkları. */
export const generateOne = (id: string, r: Rng): Order => {
  switch (id) {
    case '1-1': { const n = int(r, 3, 10); return { tip: 'say_ver', nesne: pick(r, FRUITS), adet: n, cevap: n }; }
    case '1-2': return add2(r, 3, 5, 1, 4);
    case '1-3': return add2(r, 6, 10, 1, 9);
    case '1-4': { const v = int(r, 1, 9); return { tip: 'ona_tamamla', nesne: pick(r, FRUITS), var: v, cevap: 10 - v }; }
    case '1-5': return add2(r, 11, 18, 4, 9);
    case '1-6': for (;;) { const [a, b, c] = [int(r, 1, 6), int(r, 1, 6), int(r, 1, 6)], t = a + b + c; if (t >= 8 && t <= 15) return { tip: 'topla_sor', parcalar: [{ nesne: 'elma', adet: a }, { nesne: 'armut', adet: b }, { nesne: 'muz', adet: c }], cevap: t }; }
    case '2-1': return change(r, 10, 5, 9);
    case '2-2': return change(r, 10, 1, 9);
    case '2-3': return change(r, 20, 11, 19);
    case '2-4': return change(r, 20, 1, 10);
    case '2-5': for (;;) { const a = int(r, 2, 9), b = int(r, 2, 9); if (a + b >= 9 && a + b <= 19) { const [x, y] = shuffle(r, ITEMS); return { tip: 'para_ustu', verilen: 20, urunler: [{ urun: x, fiyat: a }, { urun: y, fiyat: b }], cevap: 20 - a - b }; } }
    case '2-6': return change(r, 50, 11, 49);
    case '3-1': return rows(r, 2, 2, 6);
    case '3-2': return rows(r, 5, 2, 6);
    case '3-3': return rows(r, 10, 2, 5);
    case '3-4': return rows(r, 3, 2, 6);
    case '3-5': return rows(r, 4, 2, 6);
    case '3-6': { const a = int(r, 2, 6), b = int(r, 2, 6); return { tip: 'koli_sor', sira: a, sirada: b, cevap: a * b }; }
    case '4-1': return share(r, 2, 6);
    case '4-2': return share(r, 3, 6);
    case '4-3': return share(r, 4, 5);
    case '4-4': return share(r, 5, 5);
    case '4-5': { const t = int(r, 2, 5), n = int(r, 2, 6); return { tip: 'tabakta_kac', toplam: t * n, tabak: t, cevap: n }; }
    case '4-6': { const t = int(r, 2, 5), n = int(r, 2, 5), a = int(r, 1, t - 1); return { tip: 'artan', toplam: t * n + a, tabak: t, tabakta: n, cevap: a }; }
    case '5-1': return { tip: 'dilim_ver', pay: 1, payda: int(r, 2, 8), cevap: 1 };
    case '5-2': { const d = int(r, 3, 5), n = int(r, 2, d - 1); return { tip: 'dilim_ver', pay: n, payda: d, cevap: n }; }
    case '5-3': { const d = int(r, 6, 8), n = int(r, 2, d - 1); return { tip: 'dilim_ver', pay: n, payda: d, cevap: n }; }
    case '5-4': { const d = int(r, 3, 8), y = int(r, 1, d - 1); return { tip: 'kalan_kesir', yenen: y, payda: d, cevap: `${d - y}/${d}` }; }
    case '5-5': { const x = int(r, 2, 5), y = int(r, Math.max(3, x + 1), 8); return { tip: 'buyuk_kesir', kesirler: shuffle(r, [`1/${x}`, `1/${y}`]), cevap: `1/${x}` }; }
    case '5-6': { const [a, b, y] = pick(r, [[1, 2, 4], [1, 2, 6], [1, 2, 8], [1, 3, 6], [2, 3, 6], [1, 4, 8], [3, 4, 8]]); return { tip: 'denk_ver', kesir: `${a}/${b}`, yeni_payda: y, cevap: (a * y) / b }; }
    case '6-1': return clock(r, [0]);
    case '6-2': return clock(r, [30]);
    case '6-3': return clock(r, [15]);
    case '6-4': return clock(r, [45]);
    case '6-5': return clock(r, [5, 10, 20, 25, 35, 40, 50, 55]);
    case '6-6': { const h = int(r, 1, 12), m = pick(r, [0, 15, 30, 45]), e = pick(r, [15, 30, 45]), t = addMin(h, m, e); return { tip: 'saat_sonra_kur', saat: h, dakika: m, ekle: e, cevap: fmt(t.h, t.m) }; }
    case '7-1': return pattern(r, two(r), 4, 5);
    case '7-2': for (;;) { const u = [pick(r, FRUITS), pick(r, FRUITS), pick(r, FRUITS)]; if (new Set(u).size > 1) return pattern(r, u, 5, 6); }
    case '7-3': return seq(int(r, 1, 6), pick(r, [2, 3, 4]));
    case '7-4': { const s = pick(r, [5, 10]); return seq(s * int(r, 1, (100 - 4 * s) / s), s); }
    case '7-5': { const s = pick(r, [2, 3, 5]), end = s === 5 ? 5 * int(r, 0, 5) : int(r, 0, 20); return seq(end + 4 * s, -s); }
    case '7-6': { const k = int(r, 3, 8); return { tip: 'kose_say', kenar: k, cevap: k }; }
    default: throw new Error(`Üreteç yok: ${id}`);
  }
};
const key = (o: Order) => JSON.stringify(o.tip === 'buyuk_kesir' ? { ...o, kesirler: [...o.kesirler].sort() } : o);
/** Tekrar oynayışta bir seviyenin siparişleri; aynı seviyede iki sipariş aynı olmaz. */
export const generateLevel = (id: string, r: Rng): Order[] => {
  if (level(id).sinav) { const reg = regionOf(id) + 1; return shuffle(r, [1, 2, 3, 4, 5, 6]).slice(0, 5).sort((a, b) => a - b).map((n) => {
    // 2-1 ile 2-2'nin aralıkları kesişir; sınavda her sipariş yalnız kendi konusundan gelsin ki aynısı iki kez sorulmasın.
    for (;;) { const o = generateOne(`${reg}-${n}`, r); if (sourceLevel(o) === n) return o; }
  }); }
  for (;;) {
    const out: Order[] = [], seen = new Set<string>();
    while (out.length < 4) { const o = generateOne(id, r), k = key(o); if (!seen.has(k)) { seen.add(k); out.push(o); } }
    if (id !== '1-6' || out.some(pairTen)) return out;
  }
};
/** Siparişin hangi seviyenin konusu olduğu (1-6). Sınavda hatanın seviyesini ve teşhisi bulmak için. */
export const sourceLevel = (o: Order): number => {
  switch (o.tip) {
    case 'say_ver': return 1;
    case 'topla': return o.cevap <= 5 ? 2 : o.cevap <= 10 ? 3 : 5;
    case 'ona_tamamla': return 4;
    case 'topla_sor': return 6;
    case 'para_ustu': case 'para_ustu_sor': return o.urunler.length > 1 ? 5 : o.verilen === 50 ? 6 : o.verilen === 20 ? (o.urunler[0].fiyat > 10 ? 3 : 4) : o.urunler[0].fiyat >= 5 ? 1 : 2;
    case 'koli_diz': return ({ 2: 1, 5: 2, 10: 3, 3: 4, 4: 5 } as Record<number, number>)[o.sirada] ?? 6;
    case 'koli_sor': return 6;
    case 'paylastir': return o.tabak - 1;
    case 'tabakta_kac': return 5;
    case 'artan': return 6;
    case 'dilim_ver': return o.pay === 1 ? 1 : o.payda <= 5 ? 2 : 3;
    case 'kalan_kesir': return 4;
    case 'buyuk_kesir': return 5;
    case 'denk_ver': case 'denk_sor': return 6;
    case 'saat_kur': return ({ 0: 1, 30: 2, 15: 3, 45: 4 } as Record<number, number>)[o.dakika] ?? 5;
    case 'saat_sonra_kur': case 'saat_sonra_sor': return 6;
    case 'oruntu': return o.tekrar.length === 2 ? 1 : 2;
    case 'sayi_dizisi': return o.adim < 0 ? 5 : o.adim % 5 === 0 ? 4 : 3;
    case 'kose_say': return 6;
  }
};
export const topicLevel = (id: string, o: Order) => (level(id).sinav ? sourceLevel(o) : levelNo(id));
