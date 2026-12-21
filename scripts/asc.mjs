// App Store Connect API yardımcısı. Anahtar ve issuer depoda durmaz; ~/.appstoreconnect altından okunur.
// Kullanım: node scripts/asc.mjs GET /v1/apps   |   node scripts/asc.mjs POST /v1/bundleIds govde.json
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const DIZIN = path.join(os.homedir(), '.appstoreconnect');

export function kimlik() {
  const dosya = fs.readdirSync(path.join(DIZIN, 'private_keys')).find((f) => /^AuthKey_.+\.p8$/.test(f));
  if (!dosya) throw new Error('AuthKey_*.p8 bulunamadı');
  const kid = dosya.replace(/^AuthKey_|\.p8$/g, '');
  const iss =
    process.env.ASC_ISSUER_ID ??
    fs.readFileSync(path.join(DIZIN, 'kokten-ci', 'asc.mjs'), 'utf8').match(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/)?.[0];
  if (!iss) throw new Error('Issuer ID bulunamadı (ASC_ISSUER_ID ver)');
  return { kid, iss, yol: path.join(DIZIN, 'private_keys', dosya) };
}

let onbellek = null;
function jeton() {
  const simdi = Math.floor(Date.now() / 1000);
  if (onbellek && onbellek.bitis - simdi > 60) return onbellek.jeton;
  const { kid, iss, yol } = kimlik();
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const bitis = simdi + 1100;
  const govde = `${b64({ alg: 'ES256', kid, typ: 'JWT' })}.${b64({ iss, iat: simdi, exp: bitis, aud: 'appstoreconnect-v1' })}`;
  const imza = crypto.sign('sha256', Buffer.from(govde), { key: fs.readFileSync(yol, 'utf8'), dsaEncoding: 'ieee-p1363' });
  onbellek = { jeton: `${govde}.${imza.toString('base64url')}`, bitis };
  return onbellek.jeton;
}

export async function asc(method, yol, govde) {
  for (let deneme = 0; ; deneme++) {
    const r = await fetch(yol.startsWith('http') ? yol : `https://api.appstoreconnect.apple.com${yol}`, {
      method,
      headers: { Authorization: `Bearer ${jeton()}`, 'Content-Type': 'application/json' },
      body: govde ? JSON.stringify(govde) : undefined,
    });
    if ((r.status === 429 || r.status >= 500) && deneme < 4) {
      await new Promise((c) => setTimeout(c, 2000 * 2 ** deneme));
      continue;
    }
    const metin = await r.text();
    const veri = metin ? JSON.parse(metin) : null;
    if (!r.ok) {
      const hata = new Error(`${method} ${yol} → ${r.status}\n${JSON.stringify(veri?.errors ?? veri, null, 1)}`);
      hata.status = r.status;
      hata.errors = veri?.errors;
      throw hata;
    }
    return veri;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [method, yol, dosya] = process.argv.slice(2);
  try {
    const v = await asc(method, yol, dosya ? JSON.parse(fs.readFileSync(dosya, 'utf8')) : undefined);
    console.log(JSON.stringify(v, null, 1));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
