import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error tür bildirimi olmayan betik
import { sahneler } from '../../scripts/sahneler.mjs';
import { dokunulur, seviyeler } from './oyuncu';
import { tara } from './tasma';

/* eslint-disable @typescript-eslint/no-explicit-any */
const DILLER = (process.env.DILLER ?? 'tr,en,es,ar,fr,de,it,pt-BR,nl,pl,id,vi').split(',');
const BOYLAR = { kucuk: [375, 667], buyuk: [440, 956], ipad: [1032, 1376] } as const;
const tanilar = [...new Set(Object.keys(JSON.parse(readFileSync('src/i18n/locales/tr.json', 'utf8')) as object).filter((k) => /^diag\..*\.parent$/.test(k)).map((k) => k.split('.')[1]))];
const kare = process.env.KARE === '1', SUSLER = ['kedi', 'saksi', 'balon', 'lamba', 'tabela', 'hali', 'kaktus', 'top', 'ucurtma', 'ayicik', 'akvaryum', 'bayrak'];
const hazir = { full: false, stars: {}, plays: {}, coins: 0, owned: ['kedi', 'saksi'], placed: ['kedi', 'saksi'], visited: [0, 1, 2, 3, 4, 5, 6], lit: [], days: {}, extra: { d: '', m: 0 }, diags: [], limit: 0, reduce: true, sfx: false, langChosen: true, whoChosen: true, storySeen: true };
const ac = async (p: Page, l: string) => {
  await p.addInitScript("window.__sahteMagaza={urun:async()=>({fiyat:'1.299,99 US$'}),durum:async()=>({acik:!!window.__tosbi?.get().full})}");
  await p.goto('/'); await p.waitForFunction(() => !!(window as any).__tosbi && !!document.querySelector('main'));
  await p.evaluate(async ([a, h]) => { const w = (window as any).__tosbi; await w.lang(a, a === 'ar'); w.set({ ...(h as object), lang: a, arabDigits: a === 'ar' }); await document.fonts.ready; }, [l, hazir] as const);
};
const goster = async (p: Page, set: object, sc: object) => { await p.evaluate(([a, b, h]) => { const w = (window as any).__tosbi; w.set({ ...h, ...a }); w.show(b); }, [set, sc, hazir] as const); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0))))); };
const bitir = async (p: Page, hata: string[]) => {
  const m = await p.evaluate(() => [...(window as any).__tosbi.missing] as string[]), h = [...m.map((x) => `eksik: ${x}`), ...hata];
  mkdirSync('cikti/tasma', { recursive: true }); writeFileSync(`cikti/tasma/${test.info().title.split(':')[0].replace(' ', '-')}${/203/.test(test.info().title) ? '-siparis' : /49/.test(test.info().title) ? '-ekran' : ''}.json`, JSON.stringify(h, null, 1));
  expect(h.length, h.slice(0, 40).join('\n')).toBe(0);
};

for (const l of DILLER) for (const [boy, [width, height]] of Object.entries(BOYLAR)) {
  test(`${l} ${boy}: bütün ekranlarda taşan, kesilen, üst üste binen yazı ve eksik çeviri yok`, async ({ page: p }) => {
    await p.setViewportSize({ width, height }); await ac(p, l); const hata: string[] = []; if (kare) mkdirSync(`cikti/tasma/${l}-${boy}`, { recursive: true });
    for (const s of sahneler as any[]) {
      if (s.ad === 'AzKaldi' || s.ad === 'Son') continue; // aşağıda ayrıca ölçülür
      await goster(p, s.set ?? {}, s.show); if (s.yap) await s.yap(p); await p.waitForTimeout(s.ad === 'Kabuk' || s.ad === 'Manav-bitti' ? 500 : 40);
      hata.push(...(await p.evaluate(tara)).map((x) => `${s.ad}: ${x}`)); if (kare) await p.screenshot({ path: `cikti/tasma/${l}-${boy}/${s.ad}.jpg`, type: 'jpeg', quality: 70 });
    }
    for (const s of (sahneler as any[]).filter((x) => x.ad === 'Son' || x.ad === 'AzKaldi')) { await goster(p, s.set ?? {}, s.show); await s.yap(p); await p.waitForTimeout(500); hata.push(...(await p.evaluate(tara)).map((x) => `${s.ad}: ${x}`)); if (kare) await p.screenshot({ path: `cikti/tasma/${l}-${boy}/${s.ad}.jpg`, type: 'jpeg', quality: 70 }); }
    await bitir(p, hata);
  });
}
for (const l of DILLER) {
  test(`${l}: 49 seviye kartı, 7 dükkân, 7 kabuk, 3 karakter, dekor ve veli metinleri sığar`, async ({ page: p }) => {
    await p.setViewportSize({ width: 375, height: 667 }); await ac(p, l); const hata: string[] = [];
    const bak = async (ad: string, set: object, sc: object, ms = 0) => { await goster(p, set, sc); if (ms) await p.waitForTimeout(ms); hata.push(...(await p.evaluate(tara)).map((x) => `${ad}: ${x}`)); };
    const hepsi = Object.fromEntries(seviyeler.map((x) => [x.id, 3]));
    for (const x of seviyeler) { const [r, n] = x.id.split('-').map(Number); await bak(`kart ${x.id}`, { full: true, stars: hepsi }, { n: 'yol', r: r - 1, card: n }); await bak(`yol ${x.id}`, { full: true, stars: Object.fromEntries(Array.from({ length: n - 1 }, (_, i) => [`${r}-${i + 1}`, 3])) }, { n: 'yol', r: r - 1 }); }
    for (let r = 0; r < 7; r++) { await bak(`dükkân ${r + 1}`, { full: true }, { n: 'dukkan', r, id: `${r + 1}-1` }); await bak(`kabuk ${r + 1}`, { full: true, lit: Array.from({ length: r + 1 }, (_, i) => i) }, { n: 'kabuk', r }, 60); await bak(`büyük ${r + 1}`, {}, { n: 'buyuk', r, no: 2 }); }
    for (const who of ['deniz', 'kaan', 'ada']) { await bak(`oldu ${who}`, { who, full: true }, { n: 'oldu' }); await bak(`veli ${who}`, { who }, { n: 'veli' }); await bak(`karakter ${who}`, { who }, { n: 'karakter' }); }
    for (const [ad, sc] of [['geri yükleme ağ', { n: 'geriyukle', fail: true }], ['kapı süre', { n: 'kapi', to: 'sure' }], ['dil', { n: 'dil', from: 'ayarlar' }]] as const) await bak(ad, {}, sc);
    for (const k of SUSLER) for (const [coins, owned] of [[0, ['kedi', 'saksi']], [500, ['kedi', 'saksi']], [500, SUSLER]] as const) { await goster(p, { coins, owned }, { n: 'dukkanim' }); const b = p.locator(`[data-id="sus-${k}"]`); if (!(await b.count())) { await dokunulur(p); await p.locator('[data-id="sus-sayfa"]').tap(); } await dokunulur(p); await b.tap(); await expect(b).toHaveAttribute('aria-pressed', 'true'); hata.push(...(await p.evaluate(tara)).map((x) => `dekor ${k} ${coins}: ${x}`)); }
    const gun = await p.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
    for (const id of tanilar) await bak(`veli ${id}`, { full: true, days: { [gun]: { s: 3180, n: 40 } }, diags: Array.from({ length: 12 }, () => ({ d: gun, id })) }, { n: 'veli' });
    await goster(p, { limit: 45 }, { n: 'ayarlar' }); const sf = p.locator('[data-id="sifirla"]'); if (await sf.count()) { await sf.scrollIntoViewIfNeeded(); await dokunulur(p); await sf.tap(); await p.waitForTimeout(80); hata.push(...(await p.evaluate(tara)).map((x) => `sıfırla: ${x}`)); }
    await bitir(p, hata);
  });
  test(`${l}: 203 siparişin balonu, sorusu, açıklaması ve dersi sığar`, async ({ page: p }) => {
    test.setTimeout(240_000);
    await p.setViewportSize({ width: 375, height: 667 }); await ac(p, l); const hata: string[] = [];
    for (const x of seviyeler) for (let i = 0; i < x.ilk_oyun.length; i++) {
      await goster(p, { full: true }, { n: 'oyun', id: x.id }); await p.evaluate((k) => (window as any).__oyun.git(k), i); const ad = `${x.id}#${i + 1}`;
      const olc = async (ne: string) => { await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0))))); hata.push(...(await p.evaluate(tara)).map((y) => `${ad} ${ne}: ${y}`)); };
      await olc('sipariş');
      const n = await p.evaluate(() => (window as any).__oyun.yanlislar() as number); expect(n, ad).toBeGreaterThan(0);
      for (let k = 0; k < n; k++) { const d = await p.evaluate((z) => (window as any).__oyun.hata(z) as string, k); await olc(`hata ${d}`); }
      const adim = await p.evaluate(() => (window as any).__oyun.ders(0) as number); for (let k = 0; k < adim; k++) { await p.evaluate((z) => (window as any).__oyun.ders(z), k); await olc(`ders ${k + 1}`); }
    }
    await bitir(p, hata);
  });
}
