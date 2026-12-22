// Seslendirilecek cümleler: node scripts/ses-satirlari.mjs → ses/satirlar.csv (anahtar, ekran, 12 dilde metin)
// Cümleler uygulamanın kendi kodundan üretilir. Kayıtlar public/ses/<dil>/<anahtar>.m4a olarak gelince src/platform/voice.ts çalar.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
globalThis.document = { documentElement: {} };
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const [W, P, I, D, C, V, G, O, Y, R] = await Promise.all(['game/words', 'game/people', 'i18n/index', 'engine/data', 'engine/check', 'platform/voice', 'engine/generate', 'engine/choices', 'engine/wrong', 'engine/rng'].map((x) => v.ssrLoadModule(`/src/${x}.ts`)));
const satir = new Map(), koy = (k, ekran, l, metin) => { const r = satir.get(k) ?? { ekran, m: {} }; metin = metin.replace(/<\/?b>/g, '').replace(/\s+/g, ' ').trim(); if (r.m[l] && r.m[l] !== metin) throw new Error(`${l} ${k}: aynı anahtarda iki cümle: ${r.m[l]} / ${metin}`); r.m[l] = metin; satir.set(k, r); };
for (const { k: l } of I.LANGUAGES) {
  await I.loadLang(l, l === 'ar');
  for (const x of D.LEVELS) x.ilk_oyun.forEach((o, i) => {
    const q = P.queue(x.id), n = `${x.id}.${i + 1}`, top = G.topicLevel(x.id, o);
    koy(`siparis.${n}`, 'Sipariş', l, W.speech(o, q[i % q.length]));
    W.lesson(o).steps.forEach((s, j) => koy(`ders.${n}.${j + 1}`, 'Ders', l, s.text));
    for (const a of Y.wrongAnswers(o, top, O.isChoice(o) ? O.choices(o, top, R.makeRng(1)) : [])) { const d = C.diagnose(o, a, top); koy(V.diagKey(d), 'Hata', l, I.t(`diag.${d.id}.child`, d.p)); }
  });
  for (const r of D.REGIONS.keys()) koy(`kabuk.${r + 1}`, 'Kabuk', l, I.t('shell.lit', { region: I.t(`region.${r + 1}.name`) }));
  for (const x of D.LEVELS) { const [r, n] = x.id.split('-'); if (r !== '1' && n !== '1') koy(`cagri.${x.id}`, 'Büyük çağır', l, I.t('call.text', { region: I.t(`region.${r}.name`), n: +n })); }
  for (const [k, ekran] of [['story.wake', 'Hikâye'], ['cheer.noMistake', 'Seviye sonu'], ['cheer.passed', 'Seviye sonu'], ['exam.almostText', 'Usta sınavı'], ['road.textFirst', 'Kilitli yol'], ['road.text', 'Kilitli yol'], ['sleep.text', 'Uyku']]) koy(`metin.${k}`, ekran, l, I.t(k));
}
await v.close();
const dil = I.LANGUAGES.map((x) => x.k), h = (s) => `"${s.replace(/"/g, '""')}"`, eksik = [...satir].filter(([, r]) => dil.some((l) => !r.m[l] || r.m[l].includes('⟦')));
if (eksik.length) { console.error('eksik satır:', eksik.slice(0, 5)); process.exit(1); }
mkdirSync('ses', { recursive: true });
writeFileSync('ses/satirlar.csv', `\uFEFF${['anahtar', 'ekran', ...dil].join(',')}\n${[...satir].map(([k, r]) => [k, r.ekran, ...dil.map((l) => r.m[l])].map(h).join(',')).join('\n')}\n`);
console.log(`${satir.size} cümle x ${dil.length} dil → ses/satirlar.csv`);
process.exit(0);
