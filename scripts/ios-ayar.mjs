// uygulama.json → ios/App/Tosbi.xcconfig. Paket kimliği, sürüm ve ürün adı yalnız uygulama.json'da değişir.
import { readFileSync, writeFileSync } from 'node:fs';
const u = JSON.parse(readFileSync('uygulama.json', 'utf8'));
writeFileSync('ios/App/Tosbi.xcconfig', `// scripts/ios-ayar.mjs yazar, elle değiştirme.
PRODUCT_BUNDLE_IDENTIFIER = ${u.paket}
MARKETING_VERSION = ${u.surum}
CURRENT_PROJECT_VERSION = ${u.derleme}
TOSBI_AD = ${u.ad}
TOSBI_URUN = ${u.urun}
TOSBI_SITE = ${new URL(u.site).host}
`);
