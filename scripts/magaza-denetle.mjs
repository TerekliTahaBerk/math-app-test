// Mağaza ve site metinlerini denetler: node scripts/magaza-denetle.mjs [dil…]
import { existsSync, readFileSync } from 'node:fs';
export const DILLER = ['tr', 'en', 'es', 'ar', 'fr', 'de', 'it', 'pt-BR', 'nl', 'pl', 'id', 'vi'];
const oku = (l) => JSON.parse(readFileSync(`magaza/metin/${l}.json`, 'utf8')), asil = oku('tr');
const yollar = (o, p = '') => (o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => yollar(v, `${p}.${k}`)) : [[p, o]]);
const yer = (s) => (String(s).match(/\{\w+\}/g) ?? []).sort().join();
let toplam = 0;
for (const l of process.argv.slice(2).length ? process.argv.slice(2) : DILLER) {
  const h = [], e = (m) => h.push(m);
  if (!existsSync(`magaza/metin/${l}.json`)) { console.log(`${l}: dosya yok`); toplam++; continue; }
  const x = oku(l), a = new Map(yollar(asil)), b = new Map(yollar(x)), boy = (k, n) => { const c = [...String(x[k] ?? '')].length; if (!c || c > n) e(`${k}: ${c} karakter (en çok ${n})`); };
  for (const k of a.keys()) if (!b.has(k)) e(`eksik ${k}`); else if (yer(a.get(k)) !== yer(b.get(k))) e(`yer tutucu farklı ${k}`);
  for (const k of b.keys()) if (!a.has(k)) e(`fazla ${k}`);
  boy('ad', 30); boy('alt', 30); boy('tanitim', 170); boy('aciklama', 4000); boy('urunAd', 30); boy('urunAciklama', 45);
  const kw = Buffer.byteLength(x.anahtar ?? ''); if (!kw || kw > 100) e(`anahtar: ${kw} bayt (en çok 100)`); if (/, |，|،/.test(x.anahtar)) e('anahtar: aralarında yalnız "," olmalı');
  for (const [k, v] of b) { if (/[₺$€£]|\d[.,]\d\d\b/.test(v)) e(`fiyat ${k}`); if (l !== 'tr' && /[ğşıİĞŞ]/.test(v) && !['pl', 'vi'].includes(l)) e(`Türkçe harf ${k}`); if (/'/.test(v)) e(`düz kesme ${k}`); }
  if (!/^[\s\S]*13[\s\S]*36/.test(x.aciklama) && !/١٣[\s\S]*٣٦/.test(x.aciklama)) e('aciklama: 13 ücretsiz ve 36 ücretli seviye geçmeli');
  h.forEach((m) => console.log(`${l}  ${m}`)); console.log(`${l}: ${b.size} metin, ${h.length} hata`); toplam += h.length;
}
process.exitCode = toplam ? 1 : 0;
