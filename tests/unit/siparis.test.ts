import { describe, expect, it } from 'vitest';
import { caught, check, diagnose, isEmpty } from '../../src/engine/check';
import { choices, isChoice } from '../../src/engine/choices';
import { LEVELS, level, levelNo } from '../../src/engine/data';
import { sourceLevel } from '../../src/engine/generate';
import { makeRng } from '../../src/engine/rng';
import { right } from '../../src/engine/solve';
import type { Answer, DiagId, Order } from '../../src/engine/types';
import { dogruCevap, seviyeler } from '../e2e/oyuncu';
import tr from '../../src/i18n/locales/tr.json';

const T = tr as Record<string, string>;
/** seviyeler.json'daki yakalanan_hata metninin uygulamadaki teşhisi. Tasarımdaki sırayla, 42 seviye. */
const BEKLENEN: Record<string, DiagId> = {
  '1-1': 'iki_kez_saydi', '1-2': 'bastan_saydi', '1-3': 'bir_fazla', '1-4': 'toplami_soyledi', '1-5': 'onlugu_unuttu', '1-6': 'birini_atladi',
  '2-1': 'fiyati_verdi', '2-2': 'besligi_bir_saydi', '2-3': 'on_fazla', '2-4': 'on_lirayi_unuttu', '2-5': 'ikinci_urunu_unuttu', '2-6': 'onlukta_sasti',
  '3-1': 'carpma_yerine_topladi', '3-2': 'sirayla_karisti', '3-3': 'carpma_yerine_topladi', '3-4': 'son_sirayi_unuttu', '3-5': 'yarisini_saydi', '3-6': 'carpma_yerine_topladi',
  '4-1': 'esit_degil', '4-2': 'bolme_yerine_cikardi', '4-3': 'yarida_durdu', '4-4': 'tabak_sayisini_soyledi', '4-5': 'bolme_yerine_cikardi', '4-6': 'tabaktakini_soyledi',
  '5-1': 'alttaki_kadar_verdi', '5-2': 'kalani_verdi', '5-3': 'dilimde_sasti', '5-4': 'yeneni_soyledi', '5-5': 'buyuk_sayi_sandi', '5-6': 'dilim_sayisi_ayni',
  '6-1': 'kollar_karisti', '6-2': 'bucukta_kisa_kol', '6-3': 'sayiyi_dakika_sandi', '6-4': 'bir_saat_ileri', '6-5': 'sayiyi_dakika_sandi', '6-6': 'saat_artmadi',
  '7-1': 'son_gordugu', '7-2': 'ikili_sandi', '7-3': 'bir_artti_sandi', '7-4': 'fazla_zipladi', '7-5': 'artiyor_sandi', '7-6': 'koseyi_iki_kez',
};
/** Seviyenin hatası bu siparişlerde doğru cevapla aynı yere çıkar; yanlış sayılamaz. Her birinin neden öyle olduğu da sınanır. */
/* eslint-disable @typescript-eslint/no-explicit-any */
const AYIRT_EDILEMEZ: Record<string, (o: any) => boolean> = {
  '2-1#2': (o) => o.urunler[0].fiyat === o.cevap, // 10 − 5: fiyat da para üstü de 5
  '2-4#4': (o) => o.cevap === 10, // 20 − 10: ikinci onluk zaten yok
  '3-1#3': (o) => o.sira + o.sirada === o.cevap, // 2 + 2 = 2 × 2
  '3-2#3': (o) => o.sira === o.sirada, // 5 sıra 5'erli
  '4-4#4': (o) => o.tabak === o.cevap, // 25 ÷ 5 = 5
  '6-6#1': (o) => o.dakika + o.ekle < 60, '6-6#2': (o) => o.dakika + o.ekle < 60, '6-6#3': (o) => o.dakika + o.ekle < 60, '6-7#5': (o) => o.dakika + o.ekle < 60, // saat başı geçilmiyor
};
const BASKA_TESHIS: Record<string, DiagId> = { '7-2#4': 'son_gordugu' };

/** Tezgâhta kurulabilecek yanlış cevaplar. */
const yanlislar = (o: Order): Answer[] => {
  const d = right(o);
  if (isChoice(o)) return [];
  switch (d.k) {
    case 'meyve': { const e = Object.entries(d.sayi) as [string, number][]; const v = (f: (n: number, i: number) => number): Answer => ({ k: 'meyve', sayi: Object.fromEntries(e.map(([k, n], i) => [k, f(n, i)])) }); return [v((n, i) => n + (i ? 0 : 1)), v((n, i) => n - (i ? 0 : 1)), { k: 'meyve', sayi: { ...d.sayi, [['elma', 'armut', 'muz'].find((k) => !(k in d.sayi))!]: 1 } }]; }
    case 'doldur': case 'sira': return [{ ...d, n: d.n + 1 }, { ...d, n: d.n - 1 }, { ...d, n: d.n + 2 }];
    case 'dilim': return [{ ...d, n: d.n + 1 }, { ...d, n: d.n + 2 }, { ...d, n: d.n - 1 }].filter((x) => x.n > 0);
    case 'para': return [{ k: 'para', p: [...d.p, 1] }, { k: 'para', p: [...d.p, 5] }];
    case 'tabak': return [{ k: 'tabak', t: d.t.map((x) => x - 1), kalan: d.t.length }, { k: 'tabak', t: d.t.map((x, i) => (i === 0 ? x + 1 : i === 1 ? x - 1 : x)), kalan: 0 }];
    case 'saat': return [{ ...d, dk: (d.dk + 5) % 60 }, { ...d, kisa: (d.kisa + 1) % 12 }, { ...d, kisa: (d.kisa + 6) % 12 }];
    default: return [];
  }
};
const siparisler = LEVELS.flatMap((l) => l.ilk_oyun.map((o, i) => ({ id: l.id, i: i + 1, o, lv: l.sinav ? sourceLevel(o) : levelNo(l.id), reg: l.id[0], sinav: !!l.sinav })));

describe('203 sipariş', () => {
  it('49 seviye, 203 sipariş; uygulamanın verisi tasarımla aynı', () => { expect(LEVELS).toHaveLength(49); expect(siparisler).toHaveLength(203); expect(LEVELS.map((l) => l.ilk_oyun)).toEqual(seviyeler.map((l) => l.ilk_oyun)); });
  it.each(siparisler)('$id #$i ($o.tip): doğru kabul edilir, yanlışlar reddedilir', ({ id, i, o, lv, reg }) => {
    // Beklenen cevap, uygulamanın kodundan bağımsız hesaptan.
    expect(String(o.cevap)).toBe(String(dogruCevap(o)));
    expect(check(o, right(o))).toBe(true); expect(isEmpty(right(o))).toBe(false);
    expect(check(o, { k: 'secim', v: dogruCevap(o) })).toBe(true);
    let wrong = yanlislar(o);
    if (isChoice(o)) wrong = choices(o, lv, makeRng(i)).filter((v) => String(v) !== String(dogruCevap(o))).map((v) => ({ k: 'secim', v }));
    if (o.tip === 'buyuk_kesir') { expect(wrong).toHaveLength(1); wrong.push({ k: 'secim', v: '9/9' }); }
    expect(wrong.length).toBeGreaterThanOrEqual(2);
    for (const w of wrong) { expect(check(o, w), JSON.stringify(w)).toBe(false); const d = diagnose(o, w, lv); expect(T[`diag.${d.id}.child`], d.id).toBeTruthy(); expect(T[`diag.${d.id}.parent`], d.id).toBeTruthy(); }
    const c = caught(o, lv), key = `${id}#${i}`, want = BASKA_TESHIS[key] ?? BEKLENEN[`${reg}-${lv}`];
    if (AYIRT_EDILEMEZ[key]) { expect(AYIRT_EDILEMEZ[key](o)).toBe(true); expect(c).toBeNull(); return; }
    if (c) { expect(check(o, c.a)).toBe(false); expect(c.id).toBe(want); expect(diagnose(o, c.a, lv).id).toBe(want); } else expect.fail(`${key}: yakalanan hata üretilemedi`);
  });
  it('boş deneme cevap sayılmaz', () => { for (const a of [{ k: 'meyve', sayi: {} }, { k: 'doldur', n: 0 }, { k: 'para', p: [] }, { k: 'sira', n: 0 }, { k: 'dilim', n: 0 }, { k: 'tabak', t: [0, 0], kalan: 8 }] as Answer[]) expect(isEmpty(a)).toBe(true); });
  it('13 seviye ücretsiz, 36 seviye ücretli', () => { expect(LEVELS.filter((l) => l.ucretsiz).map((l) => l.id)).toEqual(['1-1', '1-2', '1-3', '1-4', '1-5', '1-6', '1-7', '2-1', '3-1', '4-1', '5-1', '6-1', '7-1']); expect(level('2-2').ucretsiz).toBe(false); });
});
