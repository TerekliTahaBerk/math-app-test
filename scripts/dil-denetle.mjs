// Dil dosyalarını denetler: node scripts/dil-denetle.mjs [dil…]
import { readFileSync, existsSync } from 'node:fs';
import { parse, TYPE } from '@formatjs/icu-messageformat-parser';

const KOK = 'src/i18n/locales', LANGS = JSON.parse(readFileSync('src/i18n/languages.json', 'utf8')).map((l) => l.k);
const oku = (l) => JSON.parse(readFileSync(`${KOK}/${l}.json`, 'utf8')), tr = oku('tr');
const gez = (ast, f) => ast.forEach((e) => { f(e); if (e.options) Object.values(e.options).forEach((o) => gez(o.value, f)); });
const bilgi = (s) => { const args = new Set(), sel = {}, plu = {}; gez(parse(s, { ignoreTag: true }), (e) => { if (e.type !== TYPE.literal && e.type !== TYPE.pound) args.add(e.value); if (e.type === TYPE.select) sel[e.value] = Object.keys(e.options); if (e.type === TYPE.plural) plu[e.value] = Object.keys(e.options); }); return { args, sel, plu }; };
// Bu değişkenler dilin yapısı gereği kullanılmayabilir.
const SERBEST = { 'at.digital': ['h', 'm'], 'say.koli.': ['b'], 'say.paylas.': ['b'], 'les.saat.2': ['h2'] };
let hata = 0;
for (const l of process.argv.slice(2).length ? process.argv.slice(2) : LANGS) {
  if (!existsSync(`${KOK}/${l}.json`)) { console.log(`${l}: dosya yok`); hata++; continue; }
  const d = oku(l), err = [], cats = new Intl.PluralRules(l).resolvedOptions().pluralCategories;
  for (const k of Object.keys(tr)) if (!(k in d)) err.push(`eksik anahtar: ${k}`);
  for (const k of Object.keys(d)) if (!(k in tr)) err.push(`fazla anahtar: ${k}`);
  for (const [k, v] of Object.entries(d)) {
    if (!(k in tr)) continue;
    if (typeof v !== 'string' || !v || v !== (k === 'list.sep' ? v : v.trim())) { err.push(`${k}: boş ya da başta/sonda boşluk`); continue; }
    if (v.includes("'")) err.push(`${k}: düz kesme işareti ('), ’ kullan`);
    if ((v.match(/<b>/g) ?? []).length !== (v.match(/<\/b>/g) ?? []).length || (tr[k].includes('<b>') && !v.includes('<b>'))) err.push(`${k}: <b> etiketi eksik`);
    if (l !== 'tr' && /\blira/i.test(v)) err.push(`${k}: "lira" yalnız Türkçede`);
    if (!['tr'].includes(l) && /[ğşıİĞŞ]/.test(v.replace(/Rıza/g, ''))) err.push(`${k}: Türkçe harf`);
    let a, b; try { a = bilgi(v); b = bilgi(tr[k]); } catch (e) { err.push(`${k}: ICU hatası ${e.message}`); continue; }
    // Aynı bilginin iki biçimi: cümle başı büyük harfli ya da "ve" ile bağlanan liste. Biri yeter.
    for (const [x, y] of [['at', 'At'], ['fr', 'Fr'], ['list', 'listAnd']]) if (k.startsWith('say.') && (b.args.has(x) || b.args.has(y))) { b.args.add(x); b.args.add(y); if (a.args.has(x) || a.args.has(y)) { a.args.add(x); a.args.add(y); } }
    const izin = Object.entries(SERBEST).filter(([p]) => k.startsWith(p)).flatMap(([, x]) => x);
    for (const x of a.args) if (!b.args.has(x) && !(k.startsWith('say.dizi.') || k.startsWith('say.geri.'))) err.push(`${k}: bilinmeyen değişken {${x}}`);
    for (const x of b.args) if (!a.args.has(x) && !izin.includes(x)) err.push(`${k}: {${x}} kullanılmamış`);
    for (const [x, o] of Object.entries(a.sel)) if (!o.includes('other')) err.push(`${k}: select ${x} için other yok`);
    for (const [x, o] of Object.entries(a.plu)) for (const c of l === 'tr' ? ['other'] : cats) if (!o.includes(c)) err.push(`${k}: çoğul ${x} için "${c}" yok`);
  }
  hata += err.length;
  console.log(`${l}: ${Object.keys(d).length} anahtar, ${err.length} hata`); err.slice(0, 60).forEach((x) => console.log('  ' + x));
}
process.exit(hata ? 1 : 0);
