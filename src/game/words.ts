import { addMin, fmt, parse } from '../engine/clock';
import type { Fruit, Order } from '../engine/types';
import { cap1, has, listOf, seq, t } from '../i18n';
import type { Args } from '../i18n';
import type { Customer } from './people';

export const fruitN = (f: Fruit, n: number) => t(`fruit.${f}`, { n });
export const money = (n: number) => t('money.n', { n });
/** Saat söyleyişi: "tam 3'te", "yedi buçukta", "5'i çeyrek geçe", "4'e çeyrek kala", "4:25'te" */
export const atTime = (h: number, m: number) => {
  if (m === 0) return t(`at.full.${h}`);
  if (m === 30) return t(`at.half.${h}`);
  if (m === 15) return t(`at.past.${h}`);
  if (m === 45) return t(`at.to.${addMin(h, 0, 60).h}`);
  return digital(h, m);
};
export const digital = (h: number, m: number) => t('at.digital', { t: fmt(h, m), h, m: String(m).padStart(2, '0') });
const key = (g: string, cu: Customer) => (has(`say.${g}.${cu}`) ? `say.${g}.${cu}` : `say.${g}.n`);
const frac = (s: string, form: 'fr' | 'frAsk') => t(`${form}.${s.replace('/', '_')}`);
export const fracName = (s: string) => { const [a, b] = s.split('/').map(Number); return a < b ? frac(s, 'fr') : `${a}/${b}`; };

/** Müşterinin sipariş cümlesi. */
export const speech = (o: Order, cu: Customer): string => {
  const go = (g: string, a: Args = {}) => cap1(t(key(g, cu), a));
  switch (o.tip) {
    case 'say_ver': { const l = fruitN(o.nesne, o.adet); return go('meyve', { list: l, listAnd: l }); }
    case 'topla': case 'topla_sor': { const l = o.parcalar.map((p) => fruitN(p.nesne, p.adet)); return go('meyve', { list: listOf(l), listAnd: listOf(l, true) }); }
    case 'ona_tamamla': return go('on', { list: fruitN(o.nesne, o.var) });
    case 'para_ustu': case 'para_ustu_sor': return o.urunler.length > 1 ? go('para2', { given: money(o.verilen) }) : go('para', { the: t(`itemThe.${o.urunler[0].urun}`), price: money(o.urunler[0].fiyat), given: money(o.verilen) });
    case 'koli_diz': return go('koli', { a: o.sira, b: o.sirada });
    case 'koli_sor': return go('koliSor');
    case 'paylastir': case 'tabakta_kac': return go('paylas', { b: o.tabak });
    case 'artan': return go('artan');
    case 'dilim_ver': { const f = frac(`${o.pay}/${o.payda}`, 'frAsk'); return go('dilim', { fr: f, Fr: cap1(f) }); }
    case 'kalan_kesir': return go('kalan');
    case 'buyuk_kesir': return go('buyuk');
    case 'denk_ver': case 'denk_sor': { const f = frac(o.kesir, 'frAsk'); return go('denk', { fr: f, Fr: cap1(f), d: o.yeni_payda }); }
    case 'saat_kur': { const a = atTime(o.saat, o.dakika); return go('saat', { at: a, At: cap1(a) }); }
    case 'saat_sonra_kur': case 'saat_sonra_sor': return go('piser', { at: digital(o.saat, o.dakika), e: o.ekle });
    case 'oruntu': return go(o.tekrar.length === 2 ? 'oruntu' : 'oruntu3');
    case 'sayi_dizisi': return go(o.adim > 0 ? 'dizi' : 'geri', { s: Math.abs(o.adim) });
    case 'kose_say': return go('kose');
  }
};
/** Seçmeli soruların tek satırlık sorusu. */
export const question = (o: Order, exam: boolean): string => {
  switch (o.tip) {
    case 'topla_sor': return t(exam ? 'ask.fruitsExam' : 'ask.fruits');
    case 'para_ustu_sor': return t('ask.change');
    case 'koli_sor': return t(exam ? 'ask.eggsExam' : 'ask.eggs');
    case 'tabakta_kac': return t('ask.each');
    case 'artan': return t('ask.rest');
    case 'kalan_kesir': return t('ask.left');
    case 'buyuk_kesir': return t('ask.bigger');
    case 'denk_sor': return t('ask.same', { k: o.kesir, fr: fracName(o.kesir) });
    case 'saat_sonra_sor': return t('ask.cake');
    case 'oruntu': return t('ask.fruitNext');
    case 'sayi_dizisi': return t('ask.numNext');
    case 'kose_say': return t('ask.corners');
    default: return '';
  }
};

// ---------- ders ----------
export interface Step { text: string; cap: string }
export interface Lesson { title: string; frac?: string; steps: Step[] }
export const lesson = (o: Order): Lesson => {
  const mk = (g: string, a: Args, ks: string[], title?: string, frac?: string): Lesson => ({ title: title ?? t(`les.${g}.title`, a), frac, steps: ks.map((k) => ({ text: t(`les.${g}.${k}`, a), cap: t(`les.${g}.cap${k === 'up' ? 'Up' : k === 'down' ? 'Down' : k}`, a) })) });
  switch (o.tip) {
    case 'say_ver': return mk('say', { n: o.adet }, ['1', '2']);
    case 'topla': {
      const [a, b] = o.parcalar.map((p) => p.adet), n = a + b;
      if (n > 10) { const k = 10 - a; return mk('onluk', { a, b, k, r: b - k, n }, ['1', '2', '3']); }
      const x = Math.max(a, b), y = Math.min(a, b);
      return mk('topla', { a, b, n, x, seq: seq(Array.from({ length: y }, (_, i) => x + i + 1)) }, ['1', '2', '3']);
    }
    case 'ona_tamamla': return mk('on', { a: o.var, n: o.cevap }, ['1', '2']);
    case 'topla_sor': { const p = o.parcalar.map((q) => q.adet), pr = tenPair(p), w = p[3 - pr[0] - pr[1]]; return mk('uc', { a: p[0], b: p[1], c: p[2], x: p[pr[0]], y: p[pr[1]], z: p[pr[0]] + p[pr[1]], w, n: o.cevap }, ['1', '2']); }
    case 'para_ustu': case 'para_ustu_sor': { const f = o.urunler.map((u) => u.fiyat), a = f.reduce((q, v) => q + v, 0); return mk('para', { g: o.verilen, a, n: o.cevap, x: f[0], y: f[1] ?? 0 }, f.length > 1 ? ['0', '1', '2'] : ['1', '2']); }
    case 'koli_diz': case 'koli_sor': return mk('koli', { a: o.sira, b: o.sirada, n: o.cevap, seq: seq(Array.from({ length: o.sira }, (_, i) => (i + 1) * o.sirada)) }, ['1', '2']);
    case 'paylastir': case 'tabakta_kac': return mk('tabak', { a: o.toplam, b: o.tabak, n: o.cevap }, ['1', '2']);
    case 'artan': return mk('artan', { a: o.toplam, b: o.tabak, q: o.tabakta, n: o.cevap }, ['1', '2']);
    case 'dilim_ver': { const k = `${o.pay}/${o.payda}`; return mk('kesir', { a: o.pay, b: o.payda, fr: fracName(k) }, ['1', '2'], cap1(fracName(k)), k); }
    case 'kalan_kesir': return mk('kalan', { a: o.yenen, b: o.payda, n: o.payda - o.yenen }, ['1', '2']);
    case 'buyuk_kesir': { const d = o.kesirler.map((k) => +k.split('/')[1]); return mk('buyuk', { x: d[0], y: d[1] }, ['1', '2']); }
    case 'denk_ver': case 'denk_sor': { const [a, b] = o.kesir.split('/').map(Number); return mk('denk', { fr: fracName(o.kesir), k: o.yeni_payda / b, n: (a * o.yeni_payda) / b }, ['1', '2']); }
    case 'saat_kur': return mk('saat', { m: o.dakika, k: o.dakika / 5 || 12, h: o.saat, h2: (o.saat % 12) + 1, pos: o.dakika === 0 ? 'full' : o.dakika === 30 ? 'half' : 'part' }, ['1', '2']);
    case 'saat_sonra_kur': case 'saat_sonra_sor': return mk('piser', { t: fmt(o.saat, o.dakika), e: o.ekle, k: o.ekle / 5, n: o.cevap }, ['1', '2']);
    case 'oruntu': return mk('oruntu', {}, ['1', '2']);
    case 'sayi_dizisi': { const g = o.gosterilen; return mk('dizi', { x: g[0], y: g[1], s: Math.abs(o.adim), l: g[g.length - 1], n: o.cevap }, ['1', o.adim > 0 ? 'up' : 'down']); }
    case 'kose_say': return mk('kose', { n: o.kenar }, ['1', '2']);
  }
};
/** 10 yapan ikilinin sırası; yoksa ilk ikisi. */
export const tenPair = (p: number[]): [number, number] => { for (const [i, j] of [[0, 1], [0, 2], [1, 2]] as [number, number][]) if (p[i] + p[j] === 10) return [i, j]; return [0, 1]; };
export const timeParts = parse;
