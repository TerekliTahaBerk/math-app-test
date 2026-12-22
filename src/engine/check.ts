import { clockOk, fmt, gap, parse, shortOk } from './clock';
import type { Answer, DiagId, Diagnosis, Fruit, Order } from './types';

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const same = (a: string | number, b: string | number) => String(a) === String(b);
const fr = (s: string) => s.split('/').map(Number) as [number, number];

/** Boş deneme cevap sayılmaz; onay düğmesi bununla açılır. */
export const isEmpty = (a: Answer): boolean => {
  switch (a.k) {
    case 'meyve': return sum(Object.values(a.sayi)) === 0;
    case 'doldur': case 'sira': case 'dilim': return a.n === 0;
    case 'para': return a.p.length === 0;
    case 'tabak': return sum(a.t) === 0;
    default: return false;
  }
};
/** Cevabın tek sayıyla söylenişi; söylenemiyorsa null. */
export const valueOf = (o: Order, a: Answer): string | number | null => {
  switch (a.k) {
    case 'meyve': return sum(Object.values(a.sayi));
    case 'doldur': case 'dilim': return a.n;
    case 'para': return sum(a.p);
    case 'sira': return o.tip === 'koli_diz' ? a.n * o.sirada : a.n;
    case 'tabak': return a.kalan === 0 && a.t.every((x) => x === a.t[0]) ? a.t[0] : null;
    case 'saat': return null;
    case 'secim': case 'deger': return a.v;
  }
};
export const check = (o: Order, a: Answer): boolean => {
  if (a.k === 'secim' || a.k === 'deger') return same(a.v, o.cevap);
  switch (o.tip) {
    case 'say_ver': return a.k === 'meyve' && (['elma', 'armut', 'muz'] as Fruit[]).every((f) => (a.sayi[f] ?? 0) === (f === o.nesne ? o.adet : 0));
    case 'topla': return a.k === 'meyve' && (['elma', 'armut', 'muz'] as Fruit[]).every((f) => (a.sayi[f] ?? 0) === sum(o.parcalar.filter((p) => p.nesne === f).map((p) => p.adet)));
    case 'ona_tamamla': return a.k === 'doldur' && a.n === o.cevap;
    case 'para_ustu': return a.k === 'para' && sum(a.p) === o.cevap;
    case 'koli_diz': return a.k === 'sira' && a.n === o.sira;
    case 'paylastir': return a.k === 'tabak' && a.kalan === 0 && a.t.length === o.tabak && a.t.every((x) => x === o.cevap);
    case 'dilim_ver': case 'denk_ver': return a.k === 'dilim' && a.n === o.cevap;
    case 'saat_kur': case 'saat_sonra_kur': return a.k === 'saat' && clockOk(a.kisa, a.dk, o.cevap);
    default: return false;
  }
};

/** Seviyenin yakalanan_hata'sının vereceği cevap. Doğru cevapla aynı çıkıyorsa (ör. 10 − 5'te fiyat = para üstü) null. */
export const caught = (o: Order, lv: number): { a: Answer; id: DiagId } | null => {
  const d = (v: string | number, id: DiagId) => (same(v, o.cevap) ? null : { a: { k: 'deger', v } as Answer, id });
  switch (o.tip) {
    case 'say_ver': return d(o.adet + 1, 'iki_kez_saydi');
    case 'topla': { const [a, b] = o.parcalar.map((p) => p.adet); return lv === 2 ? d(Math.max(a, b), 'bastan_saydi') : lv === 3 ? d(o.cevap + 1, 'bir_fazla') : d(o.cevap - 10, 'onlugu_unuttu'); }
    case 'ona_tamamla': return d(10, 'toplami_soyledi');
    case 'topla_sor': return d(o.parcalar[0].adet + o.parcalar[1].adet, 'birini_atladi');
    case 'para_ustu': case 'para_ustu_sor': {
      const f = o.urunler[0].fiyat;
      if (lv === 1) return d(f, 'fiyati_verdi');
      if (lv === 2) return { a: { k: 'para', p: [5, ...Array.from({ length: o.cevap - 1 }, () => 1)] }, id: 'besligi_bir_saydi' };
      if (lv === 3) return d(o.cevap + 10, 'on_fazla');
      if (lv === 4) return o.cevap === 10 ? null : d(o.cevap - 10, 'on_lirayi_unuttu');
      if (lv === 5) return d(o.verilen - f, 'ikinci_urunu_unuttu');
      return d(o.cevap + 10, 'onlukta_sasti');
    }
    case 'koli_diz':
      if (lv === 2) return o.sira === o.sirada ? null : { a: { k: 'sira', n: o.sirada }, id: 'sirayla_karisti' };
      if (lv === 4) return { a: { k: 'sira', n: o.sira - 1 }, id: 'son_sirayi_unuttu' };
      if (lv === 5) return d(o.cevap / 2, 'yarisini_saydi');
      return d(o.sira + o.sirada, 'carpma_yerine_topladi');
    case 'koli_sor': return d(o.sira + o.sirada, 'carpma_yerine_topladi');
    case 'paylastir':
      if (lv === 1) return { a: { k: 'tabak', t: [o.cevap + 1, o.cevap - 1], kalan: 0 }, id: 'esit_degil' };
      if (lv === 2) return d(o.toplam - o.tabak, 'bolme_yerine_cikardi');
      if (lv === 3) return d(o.toplam / 2, 'yarida_durdu');
      return d(o.tabak, 'tabak_sayisini_soyledi');
    case 'tabakta_kac': return d(o.toplam - o.tabak, 'bolme_yerine_cikardi');
    case 'artan': return d(o.tabakta, 'tabaktakini_soyledi');
    case 'dilim_ver': return lv === 1 ? { a: { k: 'dilim', n: o.payda }, id: 'alttaki_kadar_verdi' } : lv === 2 ? d(o.payda - o.pay, 'kalani_verdi') : d(o.pay - 1, 'dilimde_sasti');
    case 'kalan_kesir': return d(`${o.yenen}/${o.payda}`, 'yeneni_soyledi');
    case 'buyuk_kesir': return d(o.kesirler.find((k) => k !== o.cevap)!, 'buyuk_sayi_sandi');
    case 'denk_ver': return d(fr(o.kesir)[0], 'dilim_sayisi_ayni');
    case 'denk_sor': return d(`${fr(o.kesir)[0]}/${o.yeni_payda}`, 'dilim_sayisi_ayni');
    case 'saat_kur': {
      const { saat: h, dakika: m } = o;
      if (lv === 1) return h === 12 ? null : { a: { k: 'saat', kisa: 0, dk: (h * 5) % 60 }, id: 'kollar_karisti' };
      if (lv === 2) return { a: { k: 'saat', kisa: h % 12, dk: 30 }, id: 'bucukta_kisa_kol' };
      if (lv === 4) return { a: { k: 'saat', kisa: (h + 1.5) % 12, dk: 45 }, id: 'bir_saat_ileri' };
      return d(fmt(h, m / 5), 'sayiyi_dakika_sandi');
    }
    case 'saat_sonra_kur': case 'saat_sonra_sor': return o.dakika + o.ekle >= 60 ? d(`${o.saat}:${o.dakika + o.ekle}`, 'saat_artmadi') : null;
    case 'oruntu': { const g = o.gosterilen, n = g.length; return lv === 1 ? d(g[n - 1], 'son_gordugu') : d(g[n - 2], 'ikili_sandi') ?? d(g[n - 1], 'son_gordugu'); }
    case 'sayi_dizisi': { const l = o.gosterilen[o.gosterilen.length - 1]; return lv === 5 ? d(l - o.adim, 'artiyor_sandi') : lv === 4 ? d(l + 2 * o.adim, 'fazla_zipladi') : d(l + 1, 'bir_artti_sandi'); }
    case 'kose_say': return d(o.kenar + 1, 'koseyi_iki_kez');
  }
};

/** Teşhis cümlelerinde kullanılan sayılar. */
const params = (o: Order, v: string | number | null): Record<string, string | number> => {
  const p: Record<string, string | number> = { n: o.cevap };
  if (v !== null) p.v = v;
  switch (o.tip) {
    case 'topla': case 'topla_sor': p.a = o.parcalar[0].adet; p.b = o.parcalar[1].adet; p.rest = o.cevap - 10; break;
    case 'ona_tamamla': p.a = o.var; break;
    case 'para_ustu': case 'para_ustu_sor': p.g = o.verilen; p.a = sum(o.urunler.map((u) => u.fiyat)); break;
    case 'koli_diz': case 'koli_sor': p.a = o.sira; p.b = o.sirada; break;
    case 'paylastir': case 'tabakta_kac': case 'artan': p.a = o.toplam; p.b = o.tabak; break;
    case 'dilim_ver': p.a = o.pay; p.b = o.payda; break;
    case 'kalan_kesir': p.a = o.yenen; p.b = o.payda; p.n = o.payda - o.yenen; break;
    case 'saat_kur': case 'saat_sonra_kur': case 'saat_sonra_sor': { const t = parse(o.cevap); p.h = t.h; p.m = t.m; p.k = t.m / 5 || 12; if ('ekle' in o) p.e = o.ekle; break; }
    case 'sayi_dizisi': p.s = Math.abs(o.adim); break;
    default:
  }
  return p;
};

export const diagnose = (o: Order, a: Answer, lv: number): Diagnosis => {
  const v = valueOf(o, a), mk = (id: DiagId): Diagnosis => ({ id, p: params(o, v) }), c = caught(o, lv);
  // 0) istenmeyen meyve: toplam başka bir hataya benzese de önce bu söylenir
  if ((o.tip === 'say_ver' || o.tip === 'topla') && a.k === 'meyve') { const want: Fruit[] = o.tip === 'say_ver' ? [o.nesne] : o.parcalar.map((p) => p.nesne); if ((Object.keys(a.sayi) as Fruit[]).some((f) => (a.sayi[f] ?? 0) > 0 && !want.includes(f))) return mk('baska_meyve'); }
  // 1) seviyenin yakaladığı hata
  if (c) {
    if (c.a.k === 'deger' && v !== null && same(v, c.a.v)) return mk(c.id);
    if (c.a.k === 'sira' && v !== null && same(v, valueOf(o, c.a)!)) return mk(c.id);
    if (c.a.k === 'dilim' && v !== null && same(v, c.a.n)) return mk(c.id);
  }
  // 2) türün bilinen hataları
  switch (o.tip) {
    case 'say_ver': case 'topla': {
      if (a.k === 'meyve') {
        const got = (f: Fruit) => a.sayi[f] ?? 0;
        if (o.tip === 'topla') { const [x, y] = o.parcalar; if (got(x.nesne) === y.adet && got(y.nesne) === x.adet) return mk('sayilar_karisti'); if (!got(x.nesne) || !got(y.nesne)) return mk('birini_atladi'); }
      }
      if (v === o.cevap + 1) return mk('bir_fazla');
      if (v === o.cevap - 1) return mk('bir_eksik');
      return mk(v === o.cevap ? 'sayilar_karisti' : 'genel_sayma');
    }
    case 'ona_tamamla': return mk(v === o.cevap + 1 ? 'bir_fazla' : v === o.cevap - 1 ? 'bir_eksik' : 'genel_sayma');
    case 'topla_sor': { const [x, y, z] = o.parcalar.map((p) => p.adet); if (v !== null && [x + y, y + z, x + z].includes(+v)) return mk('birini_atladi'); return mk(v === o.cevap + 1 ? 'bir_fazla' : v === o.cevap - 1 ? 'bir_eksik' : 'genel_sayma'); }
    case 'para_ustu': case 'para_ustu_sor': {
      const five = a.k === 'para' && a.p.length === o.cevap && a.p.includes(5);
      if (lv === 2 && five) return mk('besligi_bir_saydi');
      const total = sum(o.urunler.map((u) => u.fiyat)), n = v === null ? NaN : +v;
      if (o.urunler.length > 1 && o.urunler.some((u) => n === o.verilen - u.fiyat)) return mk('ikinci_urunu_unuttu');
      if (n === total) return mk('fiyati_verdi');
      if (n === o.cevap + 10) return mk(o.verilen === 50 ? 'onlukta_sasti' : 'on_fazla');
      if (n === o.cevap - 10) return mk(o.verilen === 50 ? 'onlukta_sasti' : 'on_lirayi_unuttu');
      if (five) return mk('besligi_bir_saydi');
      return mk('genel_para');
    }
    case 'koli_diz': case 'koli_sor': {
      const n = v === null ? NaN : +v;
      if (o.tip === 'koli_diz' && a.k === 'sira') { if (a.n === o.sira - 1) return mk('son_sirayi_unuttu'); if (a.n === o.sirada) return mk('sirayla_karisti'); if (a.n === o.sira + o.sirada) return mk('carpma_yerine_topladi'); }
      if (n === o.sira + o.sirada) return mk('carpma_yerine_topladi');
      if (n === o.cevap - o.sirada) return mk('son_sirayi_unuttu');
      if (n === o.cevap / 2) return mk('yarisini_saydi');
      return mk('genel_koli');
    }
    case 'paylastir': {
      if (a.k === 'tabak') {
        const filled = a.t.filter((x) => x > 0);
        if (o.tabak === 4 && a.kalan === 0 && filled.length === 2 && filled[0] === filled[1]) return mk('yarida_durdu');
        if (a.kalan > 0) return mk('disarida_kaldi');
        return mk('esit_degil');
      }
      if (v === o.toplam - o.tabak) return mk('bolme_yerine_cikardi');
      if (v === o.tabak) return mk('tabak_sayisini_soyledi');
      return mk('genel_tabak');
    }
    case 'tabakta_kac': return mk(v === o.toplam - o.tabak ? 'bolme_yerine_cikardi' : v === o.tabak ? 'tabak_sayisini_soyledi' : 'genel_tabak');
    case 'artan': return mk(v === o.tabakta ? 'tabaktakini_soyledi' : 'genel_artan');
    case 'dilim_ver': {
      const n = v === null ? NaN : +v;
      if (n === o.payda) return mk('alttaki_kadar_verdi');
      if (n === o.payda - o.pay) return mk('kalani_verdi');
      if (Math.abs(n - o.pay) === 1) return mk('dilimde_sasti');
      return mk('genel_dilim');
    }
    case 'kalan_kesir': return mk(v === `${o.yenen}/${o.payda}` ? 'yeneni_soyledi' : 'genel_kesir');
    case 'buyuk_kesir': return mk('buyuk_sayi_sandi');
    case 'denk_ver': case 'denk_sor': return mk('genel_kesir');
    case 'saat_kur': case 'saat_sonra_kur': case 'saat_sonra_sor': {
      const { h, m } = parse(o.cevap);
      let kisa: number, dk: number;
      if (a.k === 'saat') { kisa = a.kisa; dk = a.dk; } else { const t = parse(String(v)); kisa = (t.h + Math.min(t.m, 59) / 60) % 12; dk = t.m; }
      if (o.tip !== 'saat_kur') {
        if (dk === o.dakika && gap(kisa, o.saat + o.dakika / 60) < 0.5) return mk('sureyi_eklemedi');
        if (dk === m && o.dakika + o.ekle >= 60 && !shortOk(kisa, h, m) && shortOk(kisa, o.saat, m)) return mk('saat_artmadi');
      }
      if (m === 30 && dk === 30 && gap(kisa, h) < 0.01) return mk('bucukta_kisa_kol');
      if (a.k === 'saat' && m === 0 && gap(kisa, 0) < 0.01 && h !== 12 && dk === h * 5) return mk('kollar_karisti');
      if (m > 0 && a.k === 'saat' && gap(kisa, m / 5) < 0.01 && dk === (h * 5) % 60) return mk('kollar_karisti');
      if (m > 0 && dk === m / 5 && shortOk(kisa, h, dk)) return mk('sayiyi_dakika_sandi');
      if (m === 45 && dk === 45 && gap(kisa, h + 1.75) < 0.5) return mk('bir_saat_ileri');
      // Seçmeli soruda çocuk kolları çevirmez; kol cümlesi yerine süreyi saydır.
      if (o.tip === 'saat_sonra_sor') return mk('genel_saat_sor');
      const okS = shortOk(kisa, h, m), okL = dk === m;
      return mk(okL && !okS ? 'kisa_kol_baska' : !okL && okS ? 'uzun_kol_baska' : 'genel_saat');
    }
    case 'oruntu': return mk(v === o.gosterilen[o.gosterilen.length - 1] ? 'son_gordugu' : 'genel_oruntu');
    case 'sayi_dizisi': { const l = o.gosterilen[o.gosterilen.length - 1], n = Number(v); return mk(n === l - o.adim ? (o.adim < 0 ? 'artiyor_sandi' : 'genel_dizi') : n === l + 1 ? 'bir_artti_sandi' : n === l + 2 * o.adim ? 'fazla_zipladi' : 'genel_dizi'); }
    case 'kose_say': return mk(v === o.kenar + 1 ? 'koseyi_iki_kez' : 'genel_kose');
  }
};
