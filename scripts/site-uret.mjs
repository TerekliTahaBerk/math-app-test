// Tanıtım, gizlilik, şartlar ve destek sayfalarını 12 dilde üretir: node scripts/site-uret.mjs → site/public
// Metinler magaza/metin/<dil>.json, düğme adları uygulamanın dil dosyalarından gelir. Çerez, betik ve dış kaynak yoktur.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const oku = (p) => JSON.parse(readFileSync(p, 'utf8')), U = oku('uygulama.json'), O = 'site/public';
const DIL = { tr: 'Türkçe', en: 'English', es: 'Español', ar: 'العربية', fr: 'Français', de: 'Deutsch', it: 'Italiano', 'pt-BR': 'Português', nl: 'Nederlands', pl: 'Polski', id: 'Indonesia', vi: 'Tiếng Việt' };
const EULA = {
  tr: 'Apple’ın standart son kullanıcı lisans sözleşmesi', en: 'Apple’s standard end user license agreement', es: 'contrato de licencia de usuario final estándar de Apple', ar: 'اتفاقية ترخيص المستخدم النهائي القياسية من Apple',
  fr: 'le contrat de licence utilisateur final standard d’Apple (CLUF)', de: 'der Standard-Lizenzvertrag von Apple für Endnutzer (EULA)', it: 'il contratto di licenza standard di Apple con l’utente finale (EULA)', 'pt-BR': 'contrato de licença de usuário final padrão da Apple',
  nl: 'de standaardlicentieovereenkomst van Apple voor eindgebruikers (EULA)', pl: 'standardowa umowa licencyjna Apple dla użytkownika końcowego (EULA)', id: 'Perjanjian Lisensi Pengguna Akhir Standar Apple', vi: 'Thỏa thuận cấp phép người dùng cuối (EULA) tiêu chuẩn của Apple',
};
const SAYFA = { gizlilik: 'privacy', sartlar: 'terms', destek: 'support' }, magaza = `https://apps.apple.com/app/id${U.appleId}`;
const kac = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const yaz = (yol, h) => { mkdirSync(`${O}/${yol}`, { recursive: true }); writeFileSync(`${O}/${yol}/index.html`, h); };
const slug = (l) => l.toLowerCase();
for (const l of Object.keys(DIL)) {
  const x = oku(`magaza/metin/${l}.json`), a = oku(`src/i18n/locales/${l}.json`), S = x.site, ar = l === 'ar';
  const dugme = { ayarlar: a['ui.settings'], veli: a['ui.parents'], geriYukle: a['buy.restore'], sifirla: a['set.reset'], efekt: a['set.sfx'], sure: a['set.limit'], gec: a['gate.enter'] };
  const metin = (s) => kac(s).replace(/\{(\w+)\}/g, (_, k) => {
    if (k === 'mail') return `<a href="mailto:${U.destek}"><bdi dir="ltr">${U.destek}</bdi></a>`;
    if (k === 'iade') return '<a href="https://reportaproblem.apple.com"><bdi dir="ltr">reportaproblem.apple.com</bdi></a>';
    if (k === 'eula') return `<a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">${kac(EULA[l])}</a>`;
    if (!dugme[k]) throw new Error(`${l}: {${k}}`); return `<b>${kac(dugme[k])}</b>`;
  });
  const sayfa = (yol, baslik, ozet, govde, sinif) => `<!doctype html>
<html lang="${l}" dir="${ar ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${kac(baslik)}</title>
<meta name="description" content="${kac(ozet)}">
<meta name="theme-color" content="${sinif === 'giris' ? '#ff9166' : '#e6f5f2'}">
<link rel="canonical" href="${U.site}/${slug(l)}/${yol}">
${Object.keys(DIL).map((k) => `<link rel="alternate" hreflang="${k}" href="${U.site}/${slug(k)}/${yol}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${U.site}/en/${yol}">
<meta property="og:title" content="${kac(baslik)}">
<meta property="og:description" content="${kac(ozet)}">
<meta property="og:image" content="${U.site}/ikon-512.png">
<link rel="icon" href="/ikon-192.png" type="image/png">
<link rel="apple-touch-icon" href="/ikon-192.png">
<link rel="stylesheet" href="/stil.css">
</head>
<body class="${sinif}">
<header class="ust"><a class="marka" href="/${slug(l)}/"><img src="/cizim/bas.svg" width="53" height="48" alt=""><span>${kac(x.ad.split(/\s?:/)[0].trim())}</span></a>
<details class="dil"><summary>${kac(DIL[l])}</summary><nav aria-label="${kac(S.menu.dil)}">${Object.entries(DIL).map(([k, n]) => `<a href="/${slug(k)}/${yol}" lang="${k}" hreflang="${k}"${k === l ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav></details></header>
${govde}
<footer class="alt"><nav>${Object.entries(SAYFA).map(([k, p]) => `<a href="/${slug(l)}/${p}/">${kac(S.menu[k])}</a>`).join('')}</nav><p><a href="mailto:${U.destek}"><bdi dir="ltr">${U.destek}</bdi></a></p></footer>
</body>
</html>
`;
  // ---- giriş ----
  const [ilk, ...blok] = x.aciklama.split('\n\n'), konu = blok[0].split('\n'), kare = (n) => existsSync(`${O}/gorsel/${slug(l)}-${n}.webp`) ? `<img src="/gorsel/${slug(l)}-${n}.webp" width="640" height="1385" alt="${kac(x.cap[n - 1])}" loading="lazy">` : '';
  yaz(slug(l), sayfa('', x.ad, x.tanitim, `<main>
<section class="acilis"><div class="soz"><h1>${kac(x.ad)}</h1><p class="altbas">${kac(x.alt)}</p><p>${kac(x.tanitim)}</p>${U.yayinda ? `<a class="tus" href="${magaza}">${kac(S.magazada)}</a>` : `<p class="yakinda">${kac(S.yakinda)}</p>`}</div><img class="kasaba" src="/cizim/kasaba.svg" width="430" height="610" alt=""></section>
<section class="govde"><p class="ilk">${kac(ilk)}</p><h2>${kac(konu[0])}</h2><ul class="konular">${konu.slice(1).map((k, i) => { const [d, ...n] = k.replace(/^•\s*/, '').split(/\s?[:：]\s*/); return `<li><img src="/cizim/konu-${i + 1}.svg" width="62" height="67" alt=""><span><b>${kac(d)}</b>${kac(n.join(': '))}</span></li>`; }).join('')}</ul></section>
<section class="kareler">${[2, 5, 6].map((n) => `<figure>${kare(n)}<figcaption>${kac(x.cap[n - 1])}</figcaption></figure>`).join('')}</section>
<section class="govde uclu">${blok.slice(1).map((b) => { const [h, ...p] = b.split('\n'); return `<div><h2>${kac(h)}</h2><p>${kac(p.join(' '))}</p></div>`; }).join('')}</section>
</main>`, 'giris'));
  // ---- metin sayfaları ----
  for (const [k, p] of Object.entries(SAYFA)) {
    const m = S[k];
    yaz(`${slug(l)}/${p}`, sayfa(`${p}/`, `${m.baslik} · ${x.ad.split(/\s?:/)[0].trim()}`, m.ozet.replace('{mail}', U.destek), `<main class="yazi"><h1>${kac(m.baslik)}</h1><p class="ozet">${metin(m.ozet)}</p>${m.yaz ? `<p>${metin(m.yaz)}</p>` : ''}${m.bolum.map(([h, ps]) => `<section><h2>${metin(h)}</h2>${ps.map((t) => `<p>${metin(t)}</p>`).join('')}</section>`).join('')}${k === 'destek' ? '' : `<p class="tarih">${kac(S.guncel)}</p>`}</main>`, 'metin'));
  }
}
writeFileSync(`${O}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${U.site}/sitemap.xml\n`);
writeFileSync(`${O}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(DIL).flatMap((l) => ['', 'privacy/', 'terms/', 'support/'].map((p) => `<url><loc>${U.site}/${slug(l)}/${p}</loc></url>`)).join('\n')}\n</urlset>\n`);
console.log('site hazır:', U.site);
