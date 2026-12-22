import { expect, test } from '@playwright/test';
// @ts-expect-error tür bildirimi olmayan betik
import { sahneler } from '../../scripts/sahneler.mjs';
import { tara } from './tasma';
/* eslint-disable @typescript-eslint/no-explicit-any */
/** iPad'in yatay, bölünmüş ve küçültülmüş pencereleri: hiçbir düğme ekranın dışında kalmaz, yazılar kesilmez. En küçük pencere 320x667 (OyunViewController.swift). */
const PENCERE = { 'iPad 13 yatay': [1376, 1032], 'iPad mini yatay': [1133, 744], 'iPad mini dikey': [744, 1133], 'üçte bir': [320, 1032], 'yarım': [507, 744], 'yarım 13': [678, 1032], 'üçte iki': [981, 1032], 'en alçak': [1000, 667], 'en küçük': [320, 667] } as const;
for (const l of (process.env.DILLER ?? 'tr,de,ar').split(',')) for (const [ad, [width, height]] of Object.entries(PENCERE)) {
  test(`${l} ${ad} (${width}x${height}): bütün ekranlarda düğmeler görünür, yazı taşmaz`, async ({ page: p }) => {
    test.setTimeout(120_000); await p.setViewportSize({ width, height });
    await p.addInitScript("window.__sahteMagaza={urun:async()=>({fiyat:'$4.99'}),durum:async()=>({acik:!!window.__tosbi?.get().full})}");
    await p.goto('/'); await p.waitForFunction(() => !!(window as any).__tosbi && !!document.querySelector('main'));
    await p.evaluate(async (a) => { const w = (window as any).__tosbi; await w.lang(a, a === 'ar'); w.set({ lang: a, arabDigits: a === 'ar', langChosen: true, whoChosen: true, storySeen: true, reduce: true, sfx: false }); await document.fonts.ready; }, l);
    const hata: string[] = [];
    for (const s of sahneler as any[]) {
      await p.evaluate(([a, b]) => { const w = (window as any).__tosbi; w.set({ full: false, stars: {}, coins: 0, lit: [], ...a }); w.show(b); }, [s.set ?? {}, s.show] as const);
      if (s.yap) await s.yap(p); await p.waitForTimeout(s.ad === 'Kabuk' || s.ad === 'Manav-bitti' ? 500 : 40);
      hata.push(...(await p.evaluate(tara)).map((x: string) => `${s.ad}: ${x}`));
      // Kaydırılan sayfalar dışında her düğme pencerenin içinde durur.
      hata.push(...(await p.evaluate(() => [...document.querySelectorAll<HTMLElement>('button')].filter((b) => { let e: HTMLElement | null = b.parentElement; while (e) { if (/(auto|scroll)/.test(getComputedStyle(e).overflowY)) return false; e = e.parentElement; } const q = b.getBoundingClientRect(); return q.width > 0 && getComputedStyle(b).visibility !== 'hidden' && (q.left < -2 || q.top < -2 || q.right > innerWidth + 2 || q.bottom > innerHeight + 2); }).map((b) => `pencere dışında: ${b.dataset.id ?? b.textContent}`))).map((x) => `${s.ad}: ${x}`));
    }
    expect([...new Set(hata)]).toEqual([]);
  });
}
