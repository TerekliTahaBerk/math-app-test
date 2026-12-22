import { expect, test } from '@playwright/test';
import { ac, dokunulur } from './oyuncu';
/* eslint-disable @typescript-eslint/no-explicit-any */
const SUSLER = ['balon', 'lamba', 'tabela', 'hali', 'kaktus', 'top', 'ucurtma', 'ayicik', 'akvaryum', 'bayrak'];

/** İki satıra inen düğmede sayı üstte, "monedas" altta kalırsa çocuk fiyatı okuyamaz. */
test('süs alma düğmesinde sayı para adından ayrılmaz: 12 dil', async ({ page: p }) => {
  await ac(p, { coins: 300, visited: [0], reduce: true }, { n: 'dukkanim' });
  const ayrik: string[] = [];
  for (const l of ['tr', 'en', 'es', 'ar', 'fr', 'de', 'it', 'pt-BR', 'nl', 'pl', 'id', 'vi']) {
    await p.evaluate(async (a) => { const w = (window as any).__tosbi; await w.lang(a, a === 'ar'); w.set({ lang: a, arabDigits: a === 'ar' }); w.show({ n: 'harita' }); w.show({ n: 'dukkanim' }); await document.fonts.ready; }, l);
    for (const k of SUSLER) {
      const b = p.locator(`[data-id="sus-${k}"]`); await dokunulur(p);
      if (!(await b.count())) await p.locator('[data-id="sus-sayfa"]').tap();
      await b.tap(); await expect(b).toHaveAttribute('aria-pressed', 'true');
      const satirlar = await p.locator('[data-id="sus-al"]').evaluate((e) => {
        const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), L: { t: number; s: string }[] = [], R = document.createRange();
        for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null) for (let i = 0; i < n.length; i++) { R.setStart(n, i); R.setEnd(n, i + 1); const t = R.getBoundingClientRect().top; if (!L.length || Math.abs(L[L.length - 1].t - t) > 8) L.push({ t, s: '' }); L[L.length - 1].s += n.data[i]; }
        return L.map((x) => x.s.trim());
      });
      if (satirlar.length > 2 || satirlar.some((x) => /\p{Nd}$/u.test(x))) ayrik.push(`${l} ${k}: ${satirlar.join(' / ')}`);
    }
  }
  expect(ayrik).toEqual([]);
});
