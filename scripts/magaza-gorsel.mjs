// App Store görselleri: gerçek uygulamanın ekranı, tasarım/ekranlar/8_magaza düzeninde.
// node scripts/magaza-gorsel.mjs [dil…]   → cikti/magaza/<dil>/<boy>-<n>.jpg ve site/public/gorsel/<dil>-<n>.webp
import { chromium } from 'playwright';
import { dokun } from './sahneler.mjs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const req = createRequire(import.meta.url), M = req('../tasarim/kaynak/store.js'), { hexP, lt, DC, bg, INK } = req('../tasarim/kaynak/ui.js');
const url = process.env.TOSBI_URL ?? 'http://127.0.0.1:5198/';
const DILLER = ['tr', 'en', 'es', 'es-MX', 'ar', 'fr', 'de', 'it', 'pt-BR', 'nl', 'pl', 'id', 'vi'], want = process.argv.slice(2).length ? process.argv.slice(2) : DILLER;
const BOY = { iphone69: { W: 440, H: 956, d: 3 }, iphone63: { W: 402, H: 874, d: 3 }, ipad13: { W: 1032, H: 1376, d: 2, pad: true } };
const TH = [{ a: '#ff8a63', b: '#ffd08a' }, { a: lt(DC[0], .38), b: lt(DC[0], .72), t: 0 }, { a: lt(DC[4], .42), b: lt(DC[4], .74), t: 4 }, { a: lt(DC[5], .4), b: lt(DC[5], .74), t: 5 }, { a: '#ffc845', b: '#ffe9a8' }, { a: '#8fdc9a', b: '#d9f5cf' }];
const st = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`1-${i + 1}`, 3]));
const dok = async (p, id, n = 1) => { for (let i = 0; i < n; i++) { await dokun(p, p.locator(`[data-id="${id}"]`).first()); await p.waitForTimeout(60); } };
/** Oyun ekranları yalnız ücretsiz seviyelerden (1-5, 5-1, 6-1). */
const SAHNE = [
  { set: { stars: st(4), coins: 45, visited: [0] }, show: { n: 'harita' } },
  { set: { stars: st(4), coins: 45 }, show: { n: 'oyun', id: '1-5' }, yap: async (p) => { await dok(p, 'kasa-elma', 8); await dok(p, 'kasa-armut', 4); } },
  { set: { stars: st(7), coins: 145 }, show: { n: 'oyun', id: '5-1' }, yap: (p) => dok(p, 'dilim-0') },
  { set: { stars: st(7), coins: 145 }, show: { n: 'oyun', id: '6-1' }, yap: (p) => dok(p, 'short-arti', 3) },
  { set: { stars: st(7), coins: 145 }, show: { n: 'oyun', id: '5-1' }, yap: async (p) => { for (const k of [1, 2, 3]) await dok(p, `dilim-${k}`); await dok(p, 'onay'); await p.waitForTimeout(500); } },
  { rapor: true, show: { n: 'veli' } },
];
const css = ['arabic', 'latin-ext', 'vietnamese', 'latin'].map((k) => {
  const c = readFileSync(`node_modules/@fontsource/lalezar/${k}-400.css`, 'utf8'), f = readFileSync(`node_modules/@fontsource/lalezar/files/lalezar-${k}-400-normal.woff2`).toString('base64');
  return c.replace(/src:[^;]+;/, `src:url(data:font/woff2;base64,${f}) format('woff2');`);
}).join('');
const b = await chromium.launch(), err = [];
const uygulama = async (l, n, pad) => {
  const s = SAHNE[n], ctx = await b.newContext({ viewport: pad ? { width: 1032, height: 1376 } : { width: 390, height: 844 }, deviceScaleFactor: pad ? 1.6 : 2.6, hasTouch: true, locale: 'en-US' }), p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => err.push(`${l} ${n}: ${e.message}`));
  await p.goto(url); await p.waitForFunction(() => window.__tosbi && document.querySelector('main'));
  await p.evaluate(async ([l, s]) => {
    const T = window.__tosbi, d = new Date(), k = (i) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    await T.lang(l, l === 'ar');
    const pass = (c) => Object.fromEntries(c.flatMap((m, r) => Array.from({ length: m }, (_, i) => [`${r + 1}-${i + 1}`, 3])));
    const rapor = s.rapor ? { full: true, stars: pass([7, 6, 6, 5, 2, 1, 1]), days: Object.fromEntries([[0, 540], [1, 600], [3, 480], [4, 660]].map(([i, sn]) => [k(i), { s: sn, n: 2 }])), diags: [0, 1, 3].map((i) => ({ d: k(i), id: 'kalani_verdi' })) } : {};
    T.set({ lang: l, arabDigits: l === 'ar', langChosen: true, whoChosen: true, storySeen: true, who: 'deniz', full: false, reduce: true, ...s.set, ...rapor }); T.show(s.show); await document.fonts.ready;
  }, [l === 'es-MX' ? 'es' : l, { set: s.set, show: s.show, rapor: s.rapor }]);
  await p.waitForTimeout(450); if (s.yap) await s.yap(p); await p.waitForTimeout(450);
  const g = await p.screenshot(); await ctx.close(); return g;
};
const kare = (n, ad, img, cap, ar) => {
  const { W, H, pad } = BOY[ad], h = TH[n], ts = pad ? W / 780 : W / 390, tz = h.t != null ? 46 * ts : 0, pTop = Math.round(H * (pad ? .2 : .222)), vw = pad ? 1032 : 390, vh = pad ? 1376 : 844, k = (H - pTop - (pad ? 16 : 26) - 18) / vh, pw = Math.round(vw * k), ph = Math.round(vh * k), r = pad ? 46 : Math.round(W * .11), fs = Math.round(W * (pad ? .083 : .108));
  const deco = h.t != null ? Array.from({ length: pad ? 2 : 1 }, (_, i) => `<g transform="translate(${i * 390 * ts} 0) scale(${ts}) translate(0 -88)">${M.trim(h.t)}</g>`).join('') : `<g fill="#ffffff" opacity=".22">${[[.06, .1, 34], [.95, .06, 28], [.9, .2, 16], [.03, .5, 22], [.98, .62, 30], [.05, .88, 30]].map(([x, y, q]) => `<path d="${hexP(x * W, y * H, q * (pad ? 1.8 : 1), q * (pad ? 1.8 : 1))}"/>`).join('')}</g>`;
  return `<!doctype html><html dir="${ar ? 'rtl' : 'ltr'}"><style>${css}*{margin:0}body{position:relative;width:${W}px;height:${H}px;overflow:hidden}h1{font:400 ${fs}px/${ar ? 1.3 : 1.04} Lalezar;color:${INK};text-align:center;text-wrap:balance}</style><body>${bg(`<defs><linearGradient id="zemin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${h.a}"/><stop offset="1" stop-color="${h.b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#zemin)"/>${deco}`, W, H)}
<div id="k" style="position:absolute;left:${W * .05}px;right:${W * .05}px;top:${tz}px;height:${pTop - tz}px;display:flex;align-items:center;justify-content:center"><h1>${cap}</h1></div>
<div style="position:absolute;left:${Math.round((W - pw) / 2) - 9}px;top:${pTop}px;width:${pw}px;height:${ph}px;border:9px solid ${INK};border-radius:${r}px;background:${INK};overflow:hidden"><img style="display:block;width:${pw}px;height:${ph}px;border-radius:${r - 9}px" src="data:image/png;base64,${img.toString('base64')}"></div>`;
};
const sayfa = async (l) => {
  const x = JSON.parse(readFileSync(`magaza/metin/${l}.json`, 'utf8')), out = `cikti/magaza/${l}`; mkdirSync(out, { recursive: true }); mkdirSync('site/public/gorsel', { recursive: true });
  for (let n = 0; n < 6; n++) {
    const tel = await uygulama(l, n, false), tab = await uygulama(l, n, true);
    if (l !== 'es-MX' && [0, 1, 4, 5].includes(n)) { const png = `${out}/ham-${n + 1}.png`; writeFileSync(png, tel); execFileSync('cwebp', ['-quiet', '-q', '82', '-resize', '640', '0', png, '-o', `site/public/gorsel/${l.toLowerCase()}-${n + 1}.webp`]); rmSync(png); }
    for (const ad of Object.keys(BOY)) {
      const { W, H, d } = BOY[ad], ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: d }), p = await ctx.newPage();
      await p.setContent(kare(n, ad, ad === 'ipad13' ? tab : tel, x.cap[n], l === 'ar'));
      const fs = await p.evaluate(async () => {
        await document.fonts.load('40px Lalezar', document.querySelector('h1').textContent); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode()));
        const k = document.getElementById('k'), h = k.firstChild, s0 = parseFloat(getComputedStyle(h).fontSize); let s = s0;
        const lh = () => parseFloat(getComputedStyle(h).lineHeight); while (s > s0 * .7 && (h.scrollWidth > k.clientWidth + 1 || h.offsetHeight > k.clientHeight - 14 || h.offsetHeight > lh() * 2.2)) { s -= 1; h.style.fontSize = `${s}px`; }
        return h.scrollWidth > k.clientWidth + 1 || h.offsetHeight > k.clientHeight ? -1 : s / s0;
      });
      if (fs < 0) err.push(`${l} ${ad} ${n + 1}: başlık sığmıyor`);
      await p.screenshot({ path: `${out}/${ad}-${n + 1}.jpg`, type: 'jpeg', quality: 92 }); await ctx.close();
    }
  }
  console.log(l, 'bitti');
};
const sira = [...want].filter((l) => existsSync(`magaza/metin/${l}.json`));
await Promise.all(Array.from({ length: +(process.env.ISCI ?? 4) }, async () => { for (let l = sira.shift(); l; l = sira.shift()) await sayfa(l).catch((e) => err.push(`${l}: ${e.message.split('\n')[0]}`)); }));
await b.close(); console.log(err.length ? err.join('\n') : 'hata yok'); process.exitCode = err.length ? 1 : 0;
