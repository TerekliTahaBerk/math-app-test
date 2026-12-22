import { expect, test } from '@playwright/test';
// @ts-expect-error tür bildirimi olmayan betik
import { sahneler } from '../../scripts/sahneler.mjs';
/* eslint-disable @typescript-eslint/no-explicit-any */
/** VoiceOver'ın okuyacağı ağaç: her düğmenin seçili dilde adı olmalı, bilgi alanlarının da (altın, saat, sayılar) okunacak bir adı ya da yazısı olmalı. */
for (const l of (process.env.DILLER ?? 'tr,en,es,ar,fr,de,it,pt-BR,nl,pl,id,vi').split(',')) {
  test(`${l}: bütün ekranlarda her düğmenin adı seçili dilde okunur`, async ({ page: p }) => {
    test.setTimeout(120_000);
    await p.addInitScript("window.__sahteMagaza={urun:async()=>({fiyat:'$4.99'}),durum:async()=>({acik:!!window.__tosbi?.get().full})}");
    await p.goto('/'); await p.waitForFunction(() => !!(window as any).__tosbi && !!document.querySelector('main'));
    await p.evaluate(async (a) => { const w = (window as any).__tosbi; await w.lang(a, a === 'ar'); w.set({ lang: a, arabDigits: a === 'ar', langChosen: true, whoChosen: true, storySeen: true, reduce: true, sfx: false }); }, l);
    const c = await p.context().newCDPSession(p), hata: string[] = [], adlar = new Set<string>();
    for (const s of sahneler as any[]) {
      await p.evaluate(([a, b]) => { const w = (window as any).__tosbi; w.set({ full: false, stars: {}, coins: 0, lit: [], ...a }); w.show(b); }, [s.set ?? {}, s.show] as const);
      if (s.yap) await s.yap(p); await p.waitForTimeout(30);
      const { nodes } = await c.send('Accessibility.getFullAXTree');
      for (const n of nodes as any[]) {
        const rol = n.role?.value, ad = String(n.name?.value ?? '').trim(); if (n.ignored) continue;
        if (['button', 'link', 'switch', 'checkbox', 'radio', 'slider', 'textbox', 'image'].includes(rol)) { adlar.add(ad); if (!ad || ad.includes('⟦')) hata.push(`${s.ad}: adsız ${rol}`); }
      }
      hata.push(...(await p.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-id]')].filter((e) => !e.closest('button,[role="button"],[role="switch"],a,[role="radio"]') && !e.querySelector('button') && !e.getAttribute('aria-label') && !e.querySelector('[aria-label]') && !e.textContent?.trim()).map((e) => `okunmayan alan: ${e.dataset.id}`))).map((x) => `${s.ad}: ${x}`));
    }
    if (l !== 'tr') { const tr = [...adlar].filter((x) => /[ğşı]/.test(x) && !/Rıza/.test(x) && x !== 'Türkçe'); hata.push(...tr.map((x) => `Türkçe kalmış ad: ${x}`)); }
    expect([...new Set(hata)]).toEqual([]);
  });
}
