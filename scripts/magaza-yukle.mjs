// App Store Connect'teki Tosbi sayfasını doldurur: node scripts/magaza-yukle.mjs metin|kunye|fiyat|dagitim|urun|inceleme|gorsel|derleme
// Var olanı günceller, eksik olanı oluşturur; hiçbir şeyi silmez. İncelemeye gönderme adımı bilerek yoktur.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { asc } from './asc.mjs';
const U = JSON.parse(fs.readFileSync('uygulama.json', 'utf8')), APP = String(U.appleId);
export const YEREL = { tr: 'tr', en: 'en-US', es: 'es-ES', 'es-MX': 'es-MX', ar: 'ar-SA', fr: 'fr-FR', de: 'de-DE', it: 'it', 'pt-BR': 'pt-BR', nl: 'nl-NL', pl: 'pl', id: 'id', vi: 'vi' };
export const metin = (d) => JSON.parse(fs.readFileSync(`magaza/metin/${d}.json`, 'utf8'));
const sayfa = (d) => `${U.site}/${(d === 'es-MX' ? 'es' : d).toLowerCase()}/`;
const rel = (type, id) => ({ data: { type, id } });
export const surum = async () => (await asc('GET', `/v1/apps/${APP}/appStoreVersions?filter[platform]=IOS&limit=5`)).data[0];
const bilgi = async () => (await asc('GET', `/v1/apps/${APP}/appInfos`)).data.find((x) => x.attributes.state === 'PREPARE_FOR_SUBMISSION');
async function yaz(tur, liste, locale, oz, iliski) {
  const v = liste.find((x) => x.attributes.locale === locale);
  if (v) return asc('PATCH', `/v1/${tur}/${v.id}`, { data: { type: tur, id: v.id, attributes: oz } });
  return asc('POST', `/v1/${tur}`, { data: { type: tur, attributes: { locale, ...oz }, relationships: iliski } });
}
const IAP = '6850414010', INCELEME_GORSELI = 'magaza/inceleme-odeme.jpg';
/** Dosyayı Apple'ın verdiği adreslere parça parça yükler ve kaydı onaylar. */
async function yukle(tur, dosya, iliski) {
  const b = fs.readFileSync(dosya);
  const k = (await asc('POST', `/v1/${tur}`, { data: { type: tur, attributes: { fileName: path.basename(dosya), fileSize: b.length }, relationships: iliski } })).data;
  for (const o of k.attributes.uploadOperations) {
    const r = await fetch(o.url, { method: o.method, headers: Object.fromEntries(o.requestHeaders.map((h) => [h.name, h.value])), body: b.subarray(o.offset, o.offset + o.length) });
    if (!r.ok) throw new Error(`${dosya} yüklenemedi: ${r.status}`);
  }
  await asc('PATCH', `/v1/${tur}/${k.id}`, { data: { type: tur, id: k.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(b).digest('hex') } } });
}
const ulkeler = async () => (await asc('GET', '/v1/territories?limit=200')).data.map((t) => t.id);
const ADIM = {
  async dagitim() {
    const u = await ulkeler();
    await asc('POST', '/v2/appAvailabilities', { data: { type: 'appAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { app: rel('apps', APP), territoryAvailabilities: { data: u.map((t) => ({ type: 'territoryAvailabilities', id: `\${${t}}` })) } } }, included: u.map((t) => ({ type: 'territoryAvailabilities', id: `\${${t}}`, attributes: { available: true }, relationships: { territory: rel('territories', t) } })) });
    console.log('uygulama dağıtımı:', u.length, 'ülke');
  },
  async urun() {
    const l = (await asc('GET', `/v2/inAppPurchases/${IAP}/inAppPurchaseLocalizations?limit=50`)).data;
    for (const [d, y] of Object.entries(YEREL)) { const m = metin(d); await yaz('inAppPurchaseLocalizations', l, y, { name: m.urunAd, description: m.urunAciklama }, { inAppPurchaseV2: rel('inAppPurchases', IAP) }); }
    await asc('PATCH', `/v2/inAppPurchases/${IAP}`, { data: { type: 'inAppPurchases', id: IAP, attributes: { reviewNote: fs.readFileSync('magaza/inceleme-urun.txt', 'utf8').trim() } } });
    await asc('POST', '/v1/inAppPurchaseAvailabilities', { data: { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { inAppPurchase: rel('inAppPurchases', IAP), availableTerritories: { data: (await ulkeler()).map((id) => ({ type: 'territories', id })) } } } });
    if (!(await asc('GET', `/v2/inAppPurchases/${IAP}/appStoreReviewScreenshot`)).data) await yukle('inAppPurchaseAppStoreReviewScreenshots', INCELEME_GORSELI, { inAppPurchaseV2: rel('inAppPurchases', IAP) });
    if (!(await asc('GET', `/v2/inAppPurchases/${IAP}/images`)).data.length) await yukle('inAppPurchaseImages', 'tasarim/ikon/tam_surum_1024.png', { inAppPurchase: rel('inAppPurchases', IAP) });
    console.log('ürün:', (await asc('GET', `/v2/inAppPurchases/${IAP}`)).data.attributes.state);
  },
  async inceleme() {
    const s = await surum(), v = (await asc('GET', `/v1/appStoreVersions/${s.id}/appStoreReviewDetail`)).data;
    // Telefon depoya yazılmaz: TELEFON='+90 …' node scripts/magaza-yukle.mjs inceleme
    if (!process.env.TELEFON) throw new Error('Apple bu kaydı telefonsuz kabul etmiyor: başına TELEFON="+90 …" yaz');
    const oz = { contactPhone: process.env.TELEFON, contactFirstName: 'Taha Berk', contactLastName: 'Terekli', contactEmail: U.destek, demoAccountRequired: false, notes: fs.readFileSync('magaza/inceleme-notu.txt', 'utf8').trim() };
    if (v) await asc('PATCH', `/v1/appStoreReviewDetails/${v.id}`, { data: { type: 'appStoreReviewDetails', id: v.id, attributes: oz } });
    else await asc('POST', '/v1/appStoreReviewDetails', { data: { type: 'appStoreReviewDetails', attributes: oz, relationships: { appStoreVersion: rel('appStoreVersions', s.id) } } });
    console.log('inceleme bilgisi tamam');
  },
  /** Yüklenen derlemenin işlenmesini bekler ve sürüme bağlar. */
  async derleme() {
    const son = Date.now() + 45 * 60_000; let onceki = '';
    for (;;) {
      const d = (await asc('GET', `/v1/builds?filter[app]=${APP}&filter[version]=${U.derleme}&filter[preReleaseVersion.version]=${U.surum}&limit=5`)).data[0], hal = d?.attributes.processingState ?? 'henüz listede değil';
      if (hal !== onceki) console.log('derleme', `${U.surum} (${U.derleme}):`, (onceki = hal));
      if (hal === 'VALID') { const s = await surum(); await asc('PATCH', `/v1/appStoreVersions/${s.id}/relationships/build`, rel('builds', d.id)); console.log('sürüme bağlandı'); return; }
      if (hal === 'INVALID' || hal === 'FAILED') throw new Error('Apple derlemeyi kabul etmedi');
      if (Date.now() > son) throw new Error('45 dakikada işlenmedi; sonra yeniden çalıştır: node scripts/magaza-yukle.mjs derleme');
      await new Promise((c) => setTimeout(c, 30_000));
    }
  },
  async gorsel() {
    const s = await surum(), is = [];
    for (const v of (await asc('GET', `/v1/appStoreVersions/${s.id}/appStoreVersionLocalizations?limit=50`)).data) {
      const d = Object.entries(YEREL).find(([, l]) => l === v.attributes.locale)?.[0];
      if (d) for (const [tip, on] of [['APP_IPHONE_67', 'iphone69'], ['APP_IPHONE_61', 'iphone63'], ['APP_IPAD_PRO_3GEN_129', 'ipad13']]) is.push({ v, d, tip, on });
    }
    const isci = async () => { for (let i; (i = is.shift()); ) {
      const setler = (await asc('GET', `/v1/appStoreVersionLocalizations/${i.v.id}/appScreenshotSets?limit=50`)).data;
      const set = setler.find((x) => x.attributes.screenshotDisplayType === i.tip) ?? (await asc('POST', '/v1/appScreenshotSets', { data: { type: 'appScreenshotSets', attributes: { screenshotDisplayType: i.tip }, relationships: { appStoreVersionLocalization: rel('appStoreVersionLocalizations', i.v.id) } } })).data;
      const var_ = (await asc('GET', `/v1/appScreenshotSets/${set.id}/appScreenshots?limit=20`)).data.map((x) => x.attributes.fileName);
      for (let n = 1; n <= 6; n++) if (!var_.includes(`${i.on}-${n}.jpg`)) await yukle('appScreenshots', `cikti/magaza/${i.d}/${i.on}-${n}.jpg`, { appScreenshotSet: rel('appScreenshotSets', set.id) });
      console.log('görsel', i.v.attributes.locale, i.on);
    } };
    await Promise.all(Array.from({ length: 5 }, isci));
  },
  async metin() {
    const s = await surum(), b = await bilgi();
    await asc('PATCH', `/v1/appStoreVersions/${s.id}`, { data: { type: 'appStoreVersions', id: s.id, attributes: { versionString: U.surum, releaseType: 'MANUAL', copyright: '2026 Taha Berk Terekli' } } });
    for (const [d, l] of Object.entries(YEREL)) {
      const m = metin(d), ad = m.ad.replace(/[\u00a0\u202f]/g, ' '), alt = m.alt.replace(/[\u00a0\u202f]/g, ' '); // Apple ad alanında dar boşluğu kabul etmiyor
      const bl = (await asc('GET', `/v1/appInfos/${b.id}/appInfoLocalizations?limit=50`)).data;
      await yaz('appInfoLocalizations', bl, l, { name: ad, subtitle: alt, privacyPolicyUrl: `${sayfa(d)}privacy/` }, { appInfo: rel('appInfos', b.id) });
      const sl = (await asc('GET', `/v1/appStoreVersions/${s.id}/appStoreVersionLocalizations?limit=50`)).data;
      await yaz('appStoreVersionLocalizations', sl, l, { description: m.aciklama, keywords: m.anahtar, promotionalText: m.tanitim, supportUrl: `${sayfa(d)}support/`, marketingUrl: sayfa(d) }, { appStoreVersion: rel('appStoreVersions', s.id) });
      console.log('metin', l);
    }
  },
  async kunye() {
    const b = await bilgi();
    await asc('PATCH', `/v1/appInfos/${b.id}`, { data: { type: 'appInfos', id: b.id, relationships: { primaryCategory: rel('appCategories', 'EDUCATION') } } });
    await asc('PATCH', `/v1/apps/${APP}`, { data: { type: 'apps', id: APP, attributes: { contentRightsDeclaration: 'DOES_NOT_USE_THIRD_PARTY_CONTENT' } } });
    const yas = (await asc('GET', `/v1/appInfos/${b.id}/ageRatingDeclaration`)).data;
    const yok = ['alcoholTobaccoOrDrugUseOrReferences', 'contests', 'gamblingSimulated', 'gunsOrOtherWeapons', 'horrorOrFearThemes', 'matureOrSuggestiveThemes', 'medicalOrTreatmentInformation', 'profanityOrCrudeHumor', 'sexualContentGraphicAndNudity', 'sexualContentOrNudity', 'violenceCartoonOrFantasy', 'violenceRealistic', 'violenceRealisticProlongedGraphicOrSadistic'];
    const hayir = ['advertising', 'ageAssurance', 'gambling', 'healthOrWellnessTopics', 'lootBox', 'messagingAndChat', 'parentalControls', 'unrestrictedWebAccess', 'userGeneratedContent', 'datingAndRelationships', 'sharedLocation', 'socialMedia', 'socialMediaAgeRestricted'];
    const oz = { kidsAgeBand: 'SIX_TO_EIGHT' };
    for (const k of yok) if (k in yas.attributes) oz[k] = 'NONE';
    for (const k of hayir) if (k in yas.attributes) oz[k] = false;
    console.log('yanıtlanmayan alanlar:', Object.keys(yas.attributes).filter((k) => !(k in oz) && yas.attributes[k] === null).join(', '));
    await asc('PATCH', `/v1/ageRatingDeclarations/${yas.id}`, { data: { type: 'ageRatingDeclarations', id: yas.id, attributes: oz } });
    console.log('kategori, içerik hakkı, yaş yanıtları tamam');
  },
  async fiyat() {
    const p = (await asc('GET', `/v1/apps/${APP}/appPricePoints?filter[territory]=USA&limit=200`)).data.find((x) => Number(x.attributes.customerPrice) === 0);
    await asc('POST', '/v1/appPriceSchedules', { data: { type: 'appPriceSchedules', relationships: { app: rel('apps', APP), baseTerritory: rel('territories', 'USA'), manualPrices: { data: [{ type: 'appPrices', id: '${p}' }] } } }, included: [{ type: 'appPrices', id: '${p}', attributes: { startDate: null }, relationships: { appPricePoint: rel('appPricePoints', p.id) } }] });
    console.log('fiyat: ücretsiz');
  },
};
if (import.meta.url === `file://${process.argv[1]}`) for (const a of process.argv.slice(2)) try { await ADIM[a](); } catch (e) { console.error(a, 'HATA', e.message.slice(0, 1800)); process.exitCode = 1; }
