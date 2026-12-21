import { addMin, fmt } from './clock';
import { caught } from './check';
import { shuffle } from './rng';
import type { Rng } from './rng';
import type { Order, Tip } from './types';

export const CHOICE_TYPES: Tip[] = ['topla_sor', 'koli_sor', 'tabakta_kac', 'artan', 'para_ustu_sor', 'saat_sonra_sor', 'denk_sor', 'kose_say', 'sayi_dizisi', 'oruntu', 'kalan_kesir', 'buyuk_kesir'];
export const isChoice = (o: Order) => CHOICE_TYPES.includes(o.tip);

/** Yakın sayı adayları, tercih sırasıyla. */
const near = (o: Order): (string | number)[] => {
  switch (o.tip) {
    case 'topla_sor': return [o.cevap + 1, o.cevap - 1, o.cevap + 2];
    case 'koli_sor': return [o.cevap - o.sirada, o.cevap + o.sirada, o.cevap + 1];
    case 'tabakta_kac': return [o.tabak, o.cevap + 1, o.cevap - 1, o.cevap + 2];
    case 'artan': return [o.cevap + 1, o.tabak, o.cevap + 2, o.cevap + 3];
    case 'para_ustu_sor': return [o.verilen - o.urunler[1].fiyat, o.cevap + 1, o.cevap - 1, o.cevap + 2];
    case 'saat_sonra_sor': { const t = addMin(o.saat, o.dakika, 60); return [fmt(o.saat, o.dakika + o.ekle / 10), fmt(t.h, t.m)]; }
    case 'denk_sor': { const n = +o.cevap.split('/')[0], d = o.yeni_payda; return [`${n - 1}/${d}`, `${n + 1}/${d}`, `${d}/${d}`]; }
    case 'kose_say': return [o.kenar - 1, o.kenar + 2].filter((x) => x > 2);
    case 'sayi_dizisi': { const l = o.gosterilen[o.gosterilen.length - 1]; return o.adim < 0 ? [o.cevap + 1, l - 1, o.cevap + 2] : o.adim % 5 === 0 ? [l + 1, o.cevap + 1] : [o.cevap - 1, o.cevap + 1, o.cevap + 2]; }
    case 'oruntu': return ['elma', 'armut', 'muz'];
    case 'kalan_kesir': { const n = o.payda - o.yenen, d = o.payda; return [`${d}/${d}`, n + 1 < d ? `${n + 1}/${d}` : `${n - 1 || 1}/${d}`, `${n}/${d + 1}`]; }
    default: return [];
  }
};
/** Üç seçenek: doğru cevap, yakalanan hatanın vereceği cevap, yakın bir sayı. Üçü farklıdır, yerleri karışır. */
export const choices = (o: Order, lv: number, r: Rng): (string | number)[] => {
  if (o.tip === 'buyuk_kesir') return [...o.kesirler];
  const c = caught(o, lv), out: (string | number)[] = [o.cevap];
  const push = (v: string | number) => { if (out.length < 3 && !out.some((x) => String(x) === String(v)) && !(typeof v === 'number' && v < 0)) out.push(v); };
  if (c && c.a.k === 'deger') push(c.a.v);
  near(o).forEach(push);

  return shuffle(r, out);
};
