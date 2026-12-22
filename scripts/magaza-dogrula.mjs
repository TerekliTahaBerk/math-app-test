// App Store Connect'teki Tosbi sayfasını okur ve magaza/ ile uygulama.json'a karşı denetler; hiçbir şey yazmaz.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { asc } from './asc.mjs';
import { YEREL, metin, surum } from './magaza-yukle.mjs';
const U = JSON.parse(fs.readFileSync('uygulama.json', 'utf8')), A = U.appleId, IAP = '6850414010'; let hata = 0;
const bak = (ad, x, y) => { if (x !== y) { hata++; console.log('FARK', ad, '|', String(x).slice(0, 80), '≠', String(y).slice(0, 80)); } };
const al = async (y) => { try { return (await asc('GET', y)).data; } catch (e) { if (e.status === 404) return null; throw e; } };
const s = await surum(), b = (await al(`/v1/apps/${A}/appInfos`))[0], sade = (x) => x.replace(/[\u00a0\u202f]/g, ' ');
bak('sürüm', s.attributes.versionString, U.surum); bak('yayın', s.attributes.releaseType, 'MANUAL');
const [bl, sl, ul] = await Promise.all([al(`/v1/appInfos/${b.id}/appInfoLocalizations?limit=50`), al(`/v1/appStoreVersions/${s.id}/appStoreVersionLocalizations?limit=50`), al(`/v2/inAppPurchases/${IAP}/inAppPurchaseLocalizations?limit=50`)]);
let gorsel = 0;
await Promise.all(Object.entries(YEREL).map(async ([d, l]) => {
  const m = metin(d), k = `${U.site}/${(d === 'es-MX' ? 'es' : d).toLowerCase()}/`, f = (x) => x.find((v) => v.attributes.locale === l)?.attributes ?? {};
  const i = f(bl), v = f(sl), u = f(ul);
  bak(`${l} ad`, i.name, sade(m.ad)); bak(`${l} alt`, i.subtitle, sade(m.alt)); bak(`${l} gizlilik`, i.privacyPolicyUrl, `${k}privacy/`);
  bak(`${l} açıklama`, v.description, m.aciklama); bak(`${l} anahtar`, v.keywords, m.anahtar); bak(`${l} tanıtım`, v.promotionalText, m.tanitim); bak(`${l} destek`, v.supportUrl, `${k}support/`); bak(`${l} site`, v.marketingUrl, k);
  bak(`${l} ürün ad`, u.name, m.urunAd); bak(`${l} ürün açıklama`, u.description, m.urunAciklama);
  const setler = await al(`/v1/appStoreVersionLocalizations/${sl.find((x) => x.attributes.locale === l).id}/appScreenshotSets?limit=50`);
  for (const [tip, on] of [['APP_IPHONE_67', 'iphone69'], ['APP_IPHONE_61', 'iphone63'], ['APP_IPAD_PRO_3GEN_129', 'ipad13']]) {
    const g = setler.find((x) => x.attributes.screenshotDisplayType === tip), r = g ? await al(`/v1/appScreenshotSets/${g.id}/appScreenshots?limit=20`) : [];
    bak(`${l} ${on} sıra`, r.map((x) => x.attributes.fileName).join(), [1, 2, 3, 4, 5, 6].map((n) => `${on}-${n}.jpg`).join());
    for (const x of r) { gorsel++; bak(`${l} ${x.attributes.fileName} durum`, x.attributes.assetDeliveryState?.state, 'COMPLETE'); bak(`${l} ${x.attributes.fileName} içerik`, x.attributes.sourceFileChecksum, crypto.createHash('md5').update(fs.readFileSync(`cikti/magaza/${d}/${x.attributes.fileName}`)).digest('hex')); }
  }
}));
const yas = await al(`/v1/appInfos/${b.id}/ageRatingDeclaration`), kat = await al(`/v1/appInfos/${b.id}/primaryCategory`), iap = await al(`/v2/inAppPurchases/${IAP}`), ek = await al(`/v2/inAppPurchases/${IAP}/appStoreReviewScreenshot`), im = await al(`/v2/inAppPurchases/${IAP}/images`), not = await al(`/v1/appStoreVersions/${s.id}/appStoreReviewDetail`), drl = await al(`/v1/appStoreVersions/${s.id}/build`);
bak('kategori', kat?.id, 'EDUCATION'); bak('Kids', yas.attributes.kidsAgeBand, 'SIX_TO_EIGHT'); bak('ürün', iap.attributes.state, 'READY_TO_SUBMIT'); bak('aile paylaşımı', iap.attributes.familySharable, false);
bak('inceleme görüntüsü', ek?.attributes.assetDeliveryState?.state, 'COMPLETE'); bak('ürün görseli', im.length, 1);
console.log(`yaş derecesi: ${b.attributes.appStoreAgeRating}, sürüm ${s.attributes.versionString} ${s.attributes.appVersionState ?? s.attributes.appStoreState}, ürün ${iap.attributes.state}, görsel ${gorsel}/234`);
console.log('inceleme iletişimi:', not?.attributes?.contactPhone ? 'dolu' : 'EKSİK (telefon)', '| derleme:', drl ? drl.attributes.version : 'EKSİK', '| fark:', hata);
