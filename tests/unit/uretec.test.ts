import { describe, expect, it } from 'vitest';
import { check } from '../../src/engine/check';
import { choices, isChoice } from '../../src/engine/choices';
import { LEVELS, levelNo } from '../../src/engine/data';
import { generateLevel, generateOne, sourceLevel } from '../../src/engine/generate';
import { makeRng } from '../../src/engine/rng';
import { right } from '../../src/engine/solve';
import type { Order } from '../../src/engine/types';
import { dogruCevap } from '../e2e/oyuncu';

const N = 5000;
/* eslint-disable @typescript-eslint/no-explicit-any */
const a = (lo: number, x: number, hi: number) => Number.isInteger(x) && x >= lo && x <= hi, par = (o: any) => o.parcalar.map((p: any) => p.adet) as number[], fy = (o: any) => o.urunler.map((p: any) => p.fiyat) as number[];
/** seviyeler.json içindeki tekrar_uretec cümlelerinin karşılığı olan aralıklar. */
const KURAL: Record<string, (o: any) => boolean> = {
  '1-1': (o) => o.tip === 'say_ver' && a(3, o.adet, 10),
  '1-2': (o) => o.tip === 'topla' && a(3, o.cevap, 5) && par(o).every((x) => x >= 1),
  '1-3': (o) => o.tip === 'topla' && a(6, o.cevap, 10) && par(o).every((x) => x >= 1),
  '1-4': (o) => o.tip === 'ona_tamamla' && a(1, o.var, 9),
  '1-5': (o) => o.tip === 'topla' && a(11, o.cevap, 18) && par(o).every((x) => x <= 9),
  '1-6': (o) => o.tip === 'topla_sor' && par(o).length === 3 && a(8, o.cevap, 15),
  '2-1': (o) => o.verilen === 10 && a(5, fy(o)[0], 9), '2-2': (o) => o.verilen === 10 && a(1, fy(o)[0], 9), '2-3': (o) => o.verilen === 20 && a(11, fy(o)[0], 19), '2-4': (o) => o.verilen === 20 && a(1, fy(o)[0], 10),
  '2-5': (o) => o.verilen === 20 && o.urunler.length === 2 && o.urunler[0].urun !== o.urunler[1].urun && fy(o)[0] + fy(o)[1] < 20, '2-6': (o) => o.verilen === 50 && a(11, fy(o)[0], 49),
  '3-1': (o) => o.sirada === 2 && a(2, o.sira, 6), '3-2': (o) => o.sirada === 5 && a(2, o.sira, 6), '3-3': (o) => o.sirada === 10 && a(2, o.sira, 5), '3-4': (o) => o.sirada === 3 && a(2, o.sira, 6), '3-5': (o) => o.sirada === 4 && a(2, o.sira, 6), '3-6': (o) => a(2, o.sira, 6) && a(2, o.sirada, 6),
  '4-1': (o) => o.tabak === 2 && o.toplam <= 12, '4-2': (o) => o.tabak === 3 && o.toplam <= 18, '4-3': (o) => o.tabak === 4 && o.toplam <= 20, '4-4': (o) => o.tabak === 5 && o.toplam <= 25, '4-5': (o) => a(2, o.tabak, 5) && o.toplam % o.tabak === 0, '4-6': (o) => a(2, o.tabak, 5) && a(1, o.cevap, o.tabak - 1) && o.toplam === o.tabak * o.tabakta + o.cevap,
  '5-1': (o) => o.pay === 1 && a(2, o.payda, 8), '5-2': (o) => a(3, o.payda, 5) && a(2, o.pay, o.payda - 1), '5-3': (o) => a(6, o.payda, 8) && a(2, o.pay, o.payda - 1), '5-4': (o) => a(3, o.payda, 8) && a(1, o.yenen, o.payda - 1), '5-5': (o) => o.kesirler.length === 2 && o.kesirler[0] !== o.kesirler[1] && o.kesirler.every((k: string) => /^1\/[2-8]$/.test(k)), '5-6': (o) => Number.isInteger(o.cevap) && a(4, o.yeni_payda, 8),
  '6-1': (o) => a(1, o.saat, 12) && o.dakika === 0, '6-2': (o) => o.dakika === 30, '6-3': (o) => o.dakika === 15, '6-4': (o) => o.dakika === 45, '6-5': (o) => o.dakika % 5 === 0 && o.dakika % 15 !== 0, '6-6': (o) => o.dakika % 15 === 0 && [15, 30, 45].includes(o.ekle),
  '7-1': (o) => o.tekrar.length === 2 && o.tekrar[0] !== o.tekrar[1], '7-2': (o) => o.tekrar.length === 3 && new Set(o.tekrar).size > 1, '7-3': (o) => o.adim > 0 && a(2, o.adim, 4), '7-4': (o) => [5, 10].includes(o.adim) && o.cevap <= 100 && o.gosterilen[0] % o.adim === 0, '7-5': (o) => o.adim < 0 && o.cevap >= 0, '7-6': (o) => a(3, o.kenar, 8),
};
describe(`üreteçler, ${N} deneme`, () => {
  it.each(LEVELS.filter((l) => !l.sinav).map((l) => [l.id, l.tekrar_uretec] as const))('%s: %s', (id) => {
    const r = makeRng(Number(id.replace('-', '')) * 7919), lv = levelNo(id), seen = new Set<string>();
    for (let k = 0; k < N; k++) {
      const o: Order = generateOne(id, r);
      if (!KURAL[id](o)) expect.fail(`${id} aralık dışı: ${JSON.stringify(o)}`);
      if (String(o.cevap) !== String(dogruCevap(o)) || !check(o, right(o))) expect.fail(`${id} cevap yanlış: ${JSON.stringify(o)}`);
      if (isChoice(o)) { const c = choices(o, lv, r).map(String); if (new Set(c).size !== c.length || !c.includes(String(o.cevap)) || c.length !== (o.tip === 'buyuk_kesir' ? 2 : 3)) expect.fail(`${id} seçenekler: ${c.join(' ')} ${JSON.stringify(o)}`); }
      seen.add(JSON.stringify(o));
    }
    expect(seen.size).toBeGreaterThanOrEqual(4);
  });
  it('bir oyunda aynı sipariş iki kez gelmez; sınav 5 farklı konudan sorar', () => {
    const r = makeRng(42);
    for (const l of LEVELS) for (let k = 0; k < 300; k++) { const g = generateLevel(l.id, r); expect(new Set(g.map((o) => JSON.stringify(o))).size).toBe(l.sinav ? 5 : 4); }
  });
  it('siparişin bulunan seviyesi, o siparişi gerçekten üretebilen bir seviyedir; sınavda konular birbirinden farklıdır', () => {
    const r = makeRng(7);
    for (const l of LEVELS.filter((x) => !x.sinav)) for (let k = 0; k < 500; k++) { const o = generateOne(l.id, r), n = sourceLevel(o); if (!KURAL[`${l.id[0]}-${n}`](o)) expect.fail(`${l.id} → ${n}: ${JSON.stringify(o)}`); }
    for (const l of LEVELS.filter((x) => x.sinav)) for (let k = 0; k < 2000; k++) { const g = generateLevel(l.id, r); expect(new Set(g.map(sourceLevel)).size).toBe(5); expect(new Set(g.map((o) => JSON.stringify(o))).size).toBe(5); }
  });
});
