// Efekt seslerini üretir: node scripts/ses-uret.mjs → public/ses/*.m4a
// Hepsi burada hesaplanır; dışarıdan kayıt ya da lisanslı ses yoktur.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SR = 44100, OUT = 'public/ses', TMP = join(tmpdir(), `tosbi-ses-${process.pid}`);
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const buf = (sec) => new Float32Array(Math.ceil(SR * sec));
let tohum = 7; const rnd = () => { tohum = (tohum * 1103515245 + 12345) % 2147483648; return tohum / 1073741824 - 1; };
/** Marimba benzeri yumuşak vuruş: temel ses, dördüncü kat ve kısa tahta tıkırtısı. */
const marimba = (b, at, f, g = 0.5, dec = 0.32) => { const s = Math.floor(at * SR); for (let i = 0; i < SR * dec * 4 && s + i < b.length; i++) { const t = i / SR, a = Math.min(1, t / 0.003); b[s + i] += g * a * (Math.sin(2 * Math.PI * f * t) * Math.exp(-t / dec) + 0.28 * Math.sin(2 * Math.PI * f * 3.93 * t) * Math.exp(-t / (dec * 0.22)) + 0.06 * rnd() * Math.exp(-t / 0.006)); } };
/** Çan: uyumlu olmayan kısmi sesler, uzun sönüm. */
const can = (b, at, f, g = 0.4, dec = 0.7) => { const s = Math.floor(at * SR); for (let i = 0; i < SR * dec * 4 && s + i < b.length; i++) { const t = i / SR, a = Math.min(1, t / 0.002); let v = 0; for (const [m, k, d] of [[1, 1, 1], [2, 0.45, 0.6], [2.76, 0.22, 0.35], [5.4, 0.08, 0.15]]) v += k * Math.sin(2 * Math.PI * f * m * t) * Math.exp(-t / (dec * d)); b[s + i] += g * a * v; } };
const SESLER = {
  tik: () => { const b = buf(0.09); marimba(b, 0, hz(79), 0.34, 0.03); return b; },
  geri: () => { const b = buf(0.22); marimba(b, 0, hz(67), 0.3, 0.06); marimba(b, 0.06, hz(62), 0.3, 0.07); return b; },
  zil: () => { const b = buf(1.3); can(b, 0, hz(76), 0.3, 0.3); can(b, 0.11, hz(79), 0.3, 0.3); can(b, 0.22, hz(84), 0.36, 0.42); return b; },
  altin: () => { const b = buf(0.34); can(b, 0, hz(88), 0.2, 0.07); can(b, 0.045, hz(93), 0.22, 0.1); return b; },
  yildiz: () => { const b = buf(1.5); [72, 76, 79, 84, 88].forEach((m, i) => can(b, i * 0.09, hz(m), 0.22, 0.34)); return b; },
  akor: () => { const b = buf(2.6); [60, 64, 67, 72, 76].forEach((m, i) => marimba(b, i * 0.05, hz(m), 0.26, 0.6)); [72, 76, 79, 84].forEach((m, i) => can(b, 0.32 + i * 0.03, hz(m), 0.15, 0.7)); return b; },
  // Yumuşak "hımm": iki basamak inen, kapalı ağız gibi süzülmüş ses. Ceza gibi duyulmaz.
  himm: () => { const b = buf(0.5); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, f = 196 - 26 * Math.min(1, Math.max(0, (t - 0.12) / 0.14)) + 2 * Math.sin(2 * Math.PI * 5 * t), e = Math.min(1, t / 0.05) * Math.min(1, (0.5 - t) / 0.18); ph += (2 * Math.PI * f) / SR; b[i] = 0.34 * e * (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph)); } return b; },
  // Ekran geçişi: süzgeci açılıp kapanan rüzgâr.
  ruzgar: () => { const b = buf(0.42); let y1 = 0, y2 = 0; for (let i = 0; i < b.length; i++) { const t = i / b.length, k = 0.02 + 0.16 * Math.sin(Math.PI * t) ** 2, e = Math.sin(Math.PI * t) ** 1.5; y1 += k * (rnd() - y1); y2 += k * (y1 - y2); b[i] = 0.9 * e * y2; } return b; },
};
// Meyve kutuya düştükçe bir üst nota: do majör, on basamak.
[60, 62, 64, 65, 67, 69, 71, 72, 74, 76].forEach((m, i) => { SESLER[`nota${i + 1}`] = () => { const b = buf(0.6); marimba(b, 0, hz(m), 0.42, 0.13); return b; }; });

const wav = (f) => { const d = Buffer.alloc(44 + f.length * 2); d.write('RIFF', 0); d.writeUInt32LE(36 + f.length * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22); d.writeUInt32LE(SR, 24); d.writeUInt32LE(SR * 2, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(f.length * 2, 40); f.forEach((v, i) => d.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), 44 + i * 2)); return d; };
for (const [n, f] of Object.entries(SESLER)) {
  const b = f(), top = b.reduce((a, v) => Math.max(a, Math.abs(v)), 0), son = Math.min(b.length, SR * 0.02);
  if (top > 0.9) for (let i = 0; i < b.length; i++) b[i] *= 0.9 / top;
  for (let i = 0; i < son; i++) b[b.length - 1 - i] *= i / son;
  const w = join(TMP, `${n}.wav`); writeFileSync(w, wav(b));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', w, '-c:a', 'aac', '-b:a', '64k', '-ac', '1', '-movflags', '+faststart', '-map_metadata', '-1', join(OUT, `${n}.m4a`)]);
}
rmSync(TMP, { recursive: true, force: true });
console.log(`${Object.keys(SESLER).length} ses yazıldı: ${OUT}`);
