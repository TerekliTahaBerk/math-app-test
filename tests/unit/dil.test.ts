import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import LANGS from '../../src/i18n/languages.json';

const tr = JSON.parse(readFileSync('src/i18n/locales/tr.json', 'utf8')) as Record<string, string>;
const dosyalar = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? dosyalar(p) : /\.tsx?$/.test(f) ? [p] : []; });
const kod = dosyalar('src').map((p) => ({ p, s: readFileSync(p, 'utf8') }));
const hepsi = kod.map((x) => x.s).join('\n');

describe('diller', () => {
  it.each(LANGS.map((l) => l.k))('%s: bütün anahtarlar, değişkenler ve çoğullar tamam', (l) => {
    expect(() => execFileSync('node', ['scripts/dil-denetle.mjs', l], { encoding: 'utf8' })).not.toThrow();
  });
  it('kodun istediği her anahtar dosyada var', () => {
    const sabit = [...hepsi.matchAll(/\bt\(\s*(?:[^'`()]*\?\s*)?'([a-zA-Z][\w.-]*\.[\w.-]+)'/g)].map((m) => m[1]);
    const kalip = [...hepsi.matchAll(/\bt\(`([^`]+)`/g)].map((m) => new RegExp('^' + m[1].replace(/[.]/g, '\\.').replace(/\$\{(?:[^{}]|\{[^}]*\})*\}/g, '[^ ]+') + '$'));
    expect(sabit.length).toBeGreaterThan(100);
    expect(sabit.filter((k) => !(k in tr))).toEqual([]);
    expect(kalip.filter((r) => !Object.keys(tr).some((k) => r.test(k))).map(String)).toEqual([]);
  });
  it('kodda ekrana giden sabit metin yok', () => {
    const bulgu: string[] = [];
    for (const { p, s } of kod.filter((x) => x.p.endsWith('.tsx'))) {
      for (const m of s.matchAll(/>\s*([A-Za-zÇĞİÖŞÜçğıöşü][^<>{}=;()]{2,})\s*<\//g)) bulgu.push(`${p}: ${m[1]}`);
      for (const m of s.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]+)"/g)) bulgu.push(`${p}: ${m[1]}`);
    }
    expect(bulgu).toEqual([]);
  });
});
