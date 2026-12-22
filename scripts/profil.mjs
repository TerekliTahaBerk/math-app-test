// Tosbi için App Store imza profilini bulur ya da oluşturur ve kurar; adını ve içindeki sertifikanın parmak izini yazar (hesapta aynı adlı birden çok sertifika olabilir). Sertifika ve anahtar oluşturmaz.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import { asc as istek } from './asc.mjs';
const ID = 'com.digiones.tosbi', AD = 'Tosbi App Store';
const seri = execFileSync('sh', ['-c', 'security find-certificate -c "Apple Distribution" -p | openssl x509 -noout -serial'], { encoding: 'utf8' }).trim().replace('serial=', '').replace(/^0+/, '');
const sert = (await istek('GET', '/v1/certificates?limit=100')).data.find((c) => c.attributes.serialNumber.replace(/^0+/, '').toUpperCase() === seri);
if (!sert) throw new Error('Bilgisayardaki dağıtım sertifikası hesapta yok');
const paket = (await istek('GET', `/v1/bundleIds?filter[identifier]=${ID}`)).data.find((b) => b.attributes.identifier === ID);
let p = (await istek('GET', `/v1/profiles?filter[name]=${encodeURIComponent(AD)}&limit=20`)).data.find((x) => x.attributes.name === AD && x.attributes.profileState === 'ACTIVE');
p ??= (await istek('POST', '/v1/profiles', { data: { type: 'profiles', attributes: { name: AD, profileType: 'IOS_APP_STORE' }, relationships: { bundleId: { data: { type: 'bundleIds', id: paket.id } }, certificates: { data: [{ type: 'certificates', id: sert.id }] } } } })).data;
const dir = `${os.homedir()}/Library/Developer/Xcode/UserData/Provisioning Profiles`; fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(`${dir}/${p.attributes.uuid}.mobileprovision`, Buffer.from(p.attributes.profileContent, 'base64'));
const [c] = (await istek('GET', `/v1/profiles/${p.id}/certificates`)).data;
console.log(`${AD}|${crypto.createHash('sha1').update(Buffer.from(c.attributes.certificateContent, 'base64')).digest('hex').toUpperCase()}`);
