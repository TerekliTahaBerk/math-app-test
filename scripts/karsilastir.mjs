// Uygulama ekranlarını çeker ve tasarımdaki eşiyle yan yana koyar: node scripts/karsilastir.mjs [ad ...]
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { sahneler } from './sahneler.mjs';
const url = process.env.TOSBI_URL ?? 'http://127.0.0.1:5199/', want = process.argv.slice(2), dil = process.env.DIL, out = dil ? `cikti/dil/${dil}` : 'cikti/karsilastir';
mkdirSync(out, { recursive: true });
const b = await chromium.launch(), err = [], list = sahneler.filter((x) => !want.length || want.some((w) => x.ad === w || (w.endsWith('*') && x.ad.startsWith(w.slice(0, -1)))));
const cek = async (s) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, locale: 'tr-TR' }), p = await ctx.newPage(); p.setDefaultTimeout(5000);
  p.on('pageerror', (e) => err.push(`${s.ad}: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error') err.push(`${s.ad}: ${m.text()}`); });
  if (s.magaza) await p.addInitScript(s.magaza);
  try {
    await p.goto(url); await p.waitForFunction(() => window.__tosbi && document.querySelector('main'));
    await p.evaluate(async ([set, show, lang]) => { if (lang) await window.__tosbi.lang(lang[0], lang[1]); window.__tosbi.set({ langChosen: true, whoChosen: true, storySeen: true, full: false, ...set }); if (show) window.__tosbi.show(show); await document.fonts.ready; }, [s.set ?? {}, s.show, dil ? [dil, dil === 'ar'] : s.lang]);
    await p.waitForTimeout(500);
    if (s.yap) await s.yap(p);
    await p.waitForTimeout(s.bekle ?? 350);
    await p.screenshot({ path: `${out}/${s.ad}.png` });
  } catch (e) { err.push(`${s.ad}: ${e.message.split('\n')[0]}`); }
  await ctx.close();
};
await Promise.all(Array.from({ length: 6 }, async () => { for (let s = list.shift(); s; s = list.shift()) await cek(s); }));
await b.close();
console.log(err.length ? err.join('\n') : 'hata yok');
writeFileSync(`${out}/liste.json`, JSON.stringify(sahneler.map(({ ad, tasarim }) => ({ ad, tasarim }))));
