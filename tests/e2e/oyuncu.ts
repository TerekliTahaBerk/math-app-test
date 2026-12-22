import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

/** Testlerin cevap anahtarı: uygulamanın kodundan değil, tasarımın seviye dosyasından ve buradaki ayrı hesaptan gelir. */
/* eslint-disable @typescript-eslint/no-explicit-any */
export const veri = JSON.parse(readFileSync('tasarim/seviyeler.json', 'utf8')) as { bolgeler: { seviyeler: { id: string; ad: string; ucretsiz: boolean; sinav?: boolean; ilk_oyun: any[] }[] }[] };
export const seviyeler = veri.bolgeler.flatMap((b) => b.seviyeler);
export type Ayar = Record<string, unknown>;
export const ac = async (p: Page, set: Ayar = {}, show?: Ayar) => {
  await p.goto('/');
  await p.waitForFunction(() => !!(window as any).__tosbi && !!document.querySelector('main'));
  await p.evaluate(([a, b]) => { const w = (window as any).__tosbi; w.set({ langChosen: true, whoChosen: true, storySeen: true, lang: 'tr', ...(a as object) }); if (b) w.show(b); }, [set, show] as const);
};
export const goster = (p: Page, show: Ayar) => p.evaluate((x) => (window as any).__tosbi.show(x), show);
export const kayit = (p: Page) => p.evaluate(() => (window as any).__tosbi.get());
/** Ekran değişince uygulama 400 ms dokunuş almaz (çift dokunuş koruması); oyuncu yeni ekranı gördükten sonra dokunur. */
export const dokunulur = (p: Page) => p.waitForFunction(() => (window as any).__tosbi.holdLeft() === 0, undefined, { polling: 20 });
export const dok = async (p: Page, id: string, kez = 1) => { const b = p.locator(`[data-id="${id}"]`).first(); for (let i = 0; i < kez; i++) { await b.waitFor(); await dokunulur(p); await b.tap(); } };

const u = (m: number) => (m === 0 ? 1 : 0.5);
/** Saati düğmelerle kurar. bas: başlangıçtaki kısa ve uzun kol. */
const saatKur = async (p: Page, bas: [number, number], h: number, m: number) => {
  const l = ((m - bas[1]) / 5 + 12) % 12;
  await dok(p, l <= 6 ? 'long-arti' : 'long-eksi', l <= 6 ? l : 12 - l);
  const k = u(m), hedef = (Math.round((h + m / 60) / k) * k) % 12, tur = 12 / k, ileri = Math.round((((hedef - Math.floor(bas[0] / k + 1e-6) * k) / k) % tur) + tur) % tur, geri = Math.round((((Math.ceil(bas[0] / k - 1e-6) * k - hedef) / k) % tur) + tur) % tur;
  if (ileri <= geri) await dok(p, 'short-arti', ileri); else await dok(p, 'short-eksi', geri);
};
export const dogruCevap = (o: any): string | number => {
  const top = (x: number[]) => x.reduce((a, b) => a + b, 0), sa = (h: number, m: number) => { const t = (h % 12) * 60 + m; return `${Math.floor(t / 60) % 12 || 12}:${String(t % 60).padStart(2, '0')}`; };
  switch (o.tip) {
    case 'say_ver': return o.adet;
    case 'topla': case 'topla_sor': return top(o.parcalar.map((x: any) => x.adet));
    case 'ona_tamamla': return 10 - o.var;
    case 'para_ustu': case 'para_ustu_sor': return o.verilen - top(o.urunler.map((x: any) => x.fiyat));
    case 'koli_diz': case 'koli_sor': return o.sira * o.sirada;
    case 'paylastir': case 'tabakta_kac': return o.toplam / o.tabak;
    case 'artan': return o.toplam % o.tabak;
    case 'dilim_ver': return o.pay;
    case 'kalan_kesir': return `${o.payda - o.yenen}/${o.payda}`;
    case 'buyuk_kesir': return [...o.kesirler].sort((a: string, b: string) => { const [x, y] = [a, b].map((s) => s.split('/').map(Number)); return y[0] / y[1] - x[0] / x[1]; })[0];
    case 'denk_ver': { const [a, b] = o.kesir.split('/').map(Number); return (a * o.yeni_payda) / b; }
    case 'denk_sor': { const [a, b] = o.kesir.split('/').map(Number); return `${(a * o.yeni_payda) / b}/${o.yeni_payda}`; }
    case 'saat_kur': return sa(o.saat, o.dakika);
    case 'saat_sonra_kur': case 'saat_sonra_sor': return sa(o.saat, o.dakika + o.ekle);
    case 'oruntu': return o.tekrar[o.gosterilen.length % o.tekrar.length];
    case 'sayi_dizisi': { const g = o.gosterilen; return g[g.length - 1] + (g[1] - g[0]); }
    case 'kose_say': return o.kenar;
    default: throw new Error(`bilinmeyen tür ${o.tip}`);
  }
};
const SECMELI = ['topla_sor', 'koli_sor', 'tabakta_kac', 'artan', 'para_ustu_sor', 'saat_sonra_sor', 'denk_sor', 'kose_say', 'sayi_dizisi', 'oruntu', 'kalan_kesir', 'buyuk_kesir'];
const paralar = (n: number, verilen: number) => { const r: number[] = []; for (const v of verilen === 10 ? [5, 1] : [10, 5, 1]) while (n >= v) { r.push(v); n -= v; } return r; };
/** Siparişi gerçek dokunuşlarla cevaplar. yanlis: bilerek yanlış cevap verir. */
export const cevapla = async (p: Page, o: any, yanlis = false) => {
  const c = dogruCevap(o), k = yanlis ? 1 : 0;
  if (SECMELI.includes(o.tip)) {
    if (!yanlis) { await dok(p, `secim-${c}`); return; }
    const ids = await p.locator('[data-id^="secim-"]').evaluateAll((e) => e.map((x) => x.getAttribute('data-id')!));
    await dok(p, ids.find((x) => x !== `secim-${c}`)!);
    return;
  }
  switch (o.tip) {
    case 'say_ver': await dok(p, `kasa-${o.nesne}`, o.adet + k); break;
    case 'topla': for (const [i, x] of o.parcalar.entries()) await dok(p, `kasa-${x.nesne}`, x.adet + (i === 0 ? k : 0)); break;
    case 'ona_tamamla': await dok(p, `kasa-${o.nesne}`, 10 - o.var + k); break;
    case 'para_ustu': for (const v of paralar(Number(c) + k, o.verilen)) await dok(p, `para-${v}`); break;
    case 'koli_diz': await dok(p, 'sira-ekle', yanlis ? o.sira - 1 : o.sira); break;
    case 'paylastir': await dok(p, 'tabak-ekle', yanlis ? Number(c) - 1 : Number(c)); break;
    case 'dilim_ver': case 'denk_ver': { const n = Number(c); for (let i = 0; i < (yanlis ? (n === 1 ? 2 : n - 1) : n); i++) await dok(p, `dilim-${i}`); break; }
    case 'saat_kur': case 'saat_sonra_kur': {
      const [h, m] = String(c).split(':').map(Number), bas: [number, number] = o.tip === 'saat_sonra_kur' ? [(o.saat % 12) + o.dakika / 60, o.dakika] : c === '12:00' ? [3, 0] : [0, 0];
      await saatKur(p, bas, h, m);
      if (yanlis) await dok(p, 'long-arti');
      break;
    }
    default: throw new Error(o.tip);
  }
  await dok(p, 'onay');
};
export const bekle = (p: Page, asama: string, sira?: number) => expect(p.locator(`[data-ekran="oyun"][data-asama="${asama}"]${sira === undefined ? '' : `[data-sira="${sira}"]`}`)).toBeVisible();
export const siparis = async (p: Page) => JSON.parse((await p.locator('[data-ekran="oyun"]').getAttribute('data-siparis'))!);
/** Bütün siparişleri doğru cevaplar ve seviye sonunu bekler. */
export const oyna = async (p: Page, orders?: any[]) => {
  const n = orders?.length ?? 4;
  for (let i = 0; i < n; i++) { await bekle(p, 'siparis', i); const o = await siparis(p); if (orders) expect(o).toEqual(orders[i]); await cevapla(p, o); if (i < n - 1) await bekle(p, 'siparis', i + 1); }
  await bekle(p, 'son');
};
