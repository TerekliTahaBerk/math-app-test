import type { Answer, Fruit, Order } from './types';

export const splitTime = (v: string) => { const [h, m] = v.split(':').map(Number); return { short: (h % 12) + Math.min(m, 59) / 60, min: m }; };
/** Siparişin doğru cevabı, tezgâhta kurulmuş hâliyle. */
export const right = (o: Order): Answer => {
  switch (o.tip) {
    case 'say_ver': return { k: 'meyve', sayi: { [o.nesne]: o.adet } };
    case 'topla': { const c: Partial<Record<Fruit, number>> = {}; o.parcalar.forEach((p) => { c[p.nesne] = (c[p.nesne] ?? 0) + p.adet; }); return { k: 'meyve', sayi: c }; }
    case 'ona_tamamla': return { k: 'doldur', n: o.cevap };
    case 'para_ustu': { const p: number[] = []; let n = o.cevap; for (const v of o.verilen === 10 ? [5, 1] : [10, 5, 1]) while (n >= v) { p.push(v); n -= v; } return { k: 'para', p }; }
    case 'koli_diz': return { k: 'sira', n: o.sira };
    case 'paylastir': return { k: 'tabak', t: Array<number>(o.tabak).fill(o.cevap), kalan: 0 };
    case 'dilim_ver': case 'denk_ver': return { k: 'dilim', n: o.cevap };
    case 'saat_kur': case 'saat_sonra_kur': { const { short, min } = splitTime(o.cevap); return { k: 'saat', kisa: short, dk: min }; }
    default: return { k: 'secim', v: o.cevap };
  }
};
