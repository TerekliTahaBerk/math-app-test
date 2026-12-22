import { IntlMessageFormat } from 'intl-messageformat';
import { D, setArabDigits } from './digits';
import LANGS from './languages.json';

export type Lang = 'tr' | 'en' | 'es' | 'ar' | 'fr' | 'de' | 'it' | 'pt-BR' | 'nl' | 'pl' | 'id' | 'vi';
export type Args = Record<string, string | number>;
export const LANGUAGES = LANGS as { k: Lang; n: string; hello: string; pick: string; ok: string }[];
export const isRtl = (l: Lang) => l === 'ar';

const files = import.meta.glob<{ default: Record<string, string> }>('./locales/*.json');
let table: Record<string, string> = {}, lang: Lang = 'en';
let cache = new Map<string, IntlMessageFormat>();
/** Eksik çeviri anahtarları; testler bu listenin boş kaldığını doğrular. */
export const missing = new Set<string>();

export const deviceLang = (): Lang => {
  for (const want of navigator.languages ?? [navigator.language]) {
    const w = want.toLowerCase();
    const hit = LANGUAGES.find((l) => l.k.toLowerCase() === w) ?? LANGUAGES.find((l) => l.k.slice(0, 2) === (w.startsWith('in') ? 'id' : w.slice(0, 2)));
    if (hit) return hit.k;
  }
  return 'en';
};
export const loadLang = async (l: Lang, arabDigits: boolean) => {
  const f = files[`./locales/${l}.json`] ?? files['./locales/en.json'];
  table = (await f()).default; lang = l; cache = new Map();
  setArabDigits(arabDigits);
  document.documentElement.lang = l;
  document.documentElement.dir = isRtl(l) ? 'rtl' : 'ltr';
};
export const currentLang = () => lang;
export const has = (key: string) => key in table;
/** Cümlede geçen değişken adları. */
export const uses = (key: string, name: string) => new RegExp(`\\{${name}[,}]`).test(table[key] ?? '');
/** Çeviri. Çoğullar ICU kurallarıyla, rakamlar seçilen biçimle yazılır. */
export const t = (key: string, args?: Args): string => {
  const raw = table[key];
  if (raw === undefined) { missing.add(`${lang}:${key}`); return `⟦${key}⟧`; }
  if (!args && !raw.includes('{') && !raw.includes("'")) return D(raw);
  let f = cache.get(key);
  if (!f) { f = new IntlMessageFormat(raw, `${lang}-u-nu-latn`, undefined, { ignoreTag: true }); cache.set(key, f); }
  return D(String(f.format(args)));
};
/** Virgülle ayrılmış sayı dizisi: 2, 4, 6 */
export const seq = (xs: (string | number)[]) => xs.map((x) => D(x)).join(t('list.sep'));
/** İki ya da üç parçalık liste. */
export const listOf = (xs: string[], and = false) => (xs.length === 1 ? xs[0] : xs.length === 2 ? t(and ? 'list.and2' : 'list.2', { a: xs[0], b: xs[1] }) : t('list.3', { a: xs[0], b: xs[1], c: xs[2] }));
export const cap1 = (s: string) => (s ? s[0].toLocaleUpperCase(lang) + s.slice(1) : s);
