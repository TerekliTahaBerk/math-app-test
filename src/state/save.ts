import { useSyncExternalStore } from 'react';
import type { PersonKey } from '../art/art';
import type { DiagId } from '../engine/types';
import { LEVELS, REGIONS, level, levelId, levelNo, regionOf } from '../engine/data';
import { deviceLang } from '../i18n';
import type { Lang } from '../i18n';
import { readKey, writeKey } from '../platform/storage';

export type Hero = Extract<PersonKey, 'deniz' | 'kaan' | 'ada'>;
export type Decor = 'kedi' | 'saksi' | 'balon' | 'lamba' | 'tabela' | 'hali';
export const DECOR_PRICE: Record<Decor, number> = { kedi: 0, saksi: 0, balon: 80, lamba: 60, tabela: 120, hali: 150 };
export const LIMITS = [0, 10, 20, 30, 45] as const;
export interface Save {
  v: 1; lang: Lang; langChosen: boolean; arabDigits: boolean; who: Hero; whoChosen: boolean; storySeen: boolean;
  stars: Record<string, number>; plays: Record<string, number>; coins: number; owned: Decor[]; placed: Decor[]; visited: number[]; lit: number[];
  sfx: boolean; haptics: boolean; reduce: boolean; limit: number;
  days: Record<string, { s: number; n: number }>; extra: { d: string; m: number }; diags: { d: string; id: DiagId }[]; full: boolean;
}
const KEY = 'tosbi.kayit';
export const fresh = (): Save => {
  const lang = deviceLang();
  return { v: 1, lang, langChosen: false, arabDigits: lang === 'ar', who: 'deniz', whoChosen: false, storySeen: false, stars: {}, plays: {}, coins: 0, owned: ['kedi', 'saksi'], placed: ['kedi', 'saksi'], visited: [], lit: [], sfx: true, haptics: true, reduce: false, limit: 0, days: {}, extra: { d: '', m: 0 }, diags: [], full: false };
};
let save: Save = fresh();
const subs = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
const flush = () => { timer = undefined; void writeKey(KEY, JSON.stringify(save)); };
export const getSave = () => save;
export const setSave = (p: Partial<Save> | ((s: Save) => Partial<Save>)) => {
  save = { ...save, ...(typeof p === 'function' ? p(save) : p) };
  subs.forEach((f) => f());
  clearTimeout(timer); timer = setTimeout(flush, 60);
};
export const flushSave = () => { if (timer) { clearTimeout(timer); flush(); } };
export const loadSave = async () => {
  try {
    const raw = await readKey(KEY);
    if (raw) { const o = JSON.parse(raw) as Partial<Save>; if (o && o.v === 1) save = { ...fresh(), ...o }; }
  } catch { save = fresh(); }
  subs.forEach((f) => f());
};
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useSave = () => useSyncExternalStore(sub, getSave);

// ---- tarih ----
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const lastDays = (n = 7, now = new Date()) => Array.from({ length: n }, (_, i) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));

// ---- ilerleme kuralları ----
export const starsOf = (s: Save, id: string) => s.stars[id] ?? 0;
/** Satın alma gerektiren ve henüz açılmamış seviye. */
export const needsPay = (s: Save, id: string) => !s.full && !level(id).ucretsiz;
/** Sırası gelmiş mi: ilk seviye hep açık, diğerleri bir önceki geçilince. */
export const reached = (s: Save, id: string) => levelNo(id) === 1 || starsOf(s, levelId(regionOf(id), levelNo(id) - 1)) > 0;
export const canPlay = (s: Save, id: string) => reached(s, id) && !needsPay(s, id);
export const regionDone = (s: Save, r: number) => starsOf(s, levelId(r, 7)) > 0;
export const regionPassed = (s: Save, r: number) => REGIONS[r].seviyeler.filter((l) => starsOf(s, l.id) > 0).length;
export const regionStars = (s: Save, r: number) => REGIONS[r].seviyeler.reduce((a, l) => a + starsOf(s, l.id), 0);
export const totalStars = (s: Save) => LEVELS.reduce((a, l) => a + starsOf(s, l.id), 0);
/** Bölgede sıradaki seviye (1-7). Hepsi geçildiyse en az yıldızlı olan. */
export const nextIn = (s: Save, r: number) => {
  for (let n = 1; n <= 7; n++) if (!starsOf(s, levelId(r, n))) return n;
  let best = 7;
  for (let n = 7; n >= 1; n--) if (starsOf(s, levelId(r, n)) < starsOf(s, levelId(r, best))) best = n;
  return best;
};
/** Haritadaki "Devam et" seviyesi: başlanmış bölge, yoksa sıradaki oynanabilir bölge. */
export const nextLevel = (s: Save): string => {
  for (let r = 0; r < 7; r++) { if (regionDone(s, r)) continue; const id = levelId(r, nextIn(s, r)); if (canPlay(s, id)) return id; }
  for (let r = 0; r < 7; r++) if (!regionDone(s, r)) return levelId(r, nextIn(s, r));
  return levelId(0, nextIn(s, 0));
};
export const starsFor = (errors: number) => (errors === 0 ? 3 : errors <= 2 ? 2 : 1);
export const examStars = (errors: number) => Math.max(1, 3 - errors);

// ---- süre sınırı ----
export const playedToday = (s: Save) => s.days[dayKey()]?.s ?? 0;
export const limitLeft = (s: Save) => (s.limit ? s.limit * 60 + (s.extra.d === dayKey() ? s.extra.m * 60 : 0) - playedToday(s) : Infinity);
export const addSeconds = (sec: number) => setSave((s) => { const d = dayKey(), cur = s.days[d] ?? { s: 0, n: 0 }, keep = new Set(lastDays(30)); return { days: { ...Object.fromEntries(Object.entries(s.days).filter(([k]) => keep.has(k))), [d]: { ...cur, s: cur.s + sec } } }; });
export const addDiag = (id: DiagId) => setSave((s) => { const keep = new Set(lastDays(30)); return { diags: [...s.diags.filter((x) => keep.has(x.d)), { d: dayKey(), id }].slice(-500) }; });

// ---- haftalık özet ----
export interface Week { days: number; min: number; top: { id: DiagId; n: number } | null }
export const week = (s: Save): Week => {
  const ds = lastDays(), sec = ds.reduce((a, d) => a + (s.days[d]?.s ?? 0), 0), played = ds.filter((d) => (s.days[d]?.s ?? 0) > 0).length, cnt = new Map<DiagId, number>();
  s.diags.filter((x) => ds.includes(x.d)).forEach((x) => cnt.set(x.id, (cnt.get(x.id) ?? 0) + 1));
  const top = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0];
  return { days: played, min: sec ? Math.max(1, Math.round(sec / 60)) : 0, top: top ? { id: top[0], n: top[1] } : null };
};
/** İlerlemeyi sıfırla: ayarlar, dil, karakter ve satın alma kalır. */
export const resetProgress = () => { const f = fresh(); setSave({ stars: {}, plays: {}, coins: 0, owned: f.owned, placed: f.placed, visited: [], lit: [], days: {}, extra: f.extra, diags: [] }); };
