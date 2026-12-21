import { useSyncExternalStore } from 'react';
import { play } from '../platform/sound';
import { calm } from './calm';

export type Screen =
  | { n: 'hikaye' } | { n: 'acilis' } | { n: 'dil'; from?: 'ayarlar' } | { n: 'karakter' } | { n: 'harita' }
  | { n: 'yol'; r: number; card?: number; lock?: boolean } | { n: 'dukkan'; r: number; id: string } | { n: 'oyun'; id: string } | { n: 'kabuk'; r: number } | { n: 'dukkanim' }
  | { n: 'kapi'; to: 'veli' | 'satinal' | 'sure' } | { n: 'veli' } | { n: 'ayarlar' }
  | { n: 'buyuk'; r: number; no: number } | { n: 'satinal' } | { n: 'bekliyor' } | { n: 'oldu' } | { n: 'olmadi' } | { n: 'geriyukle'; fail?: boolean } | { n: 'uyku' };
let cur: Screen = { n: 'acilis' }, visit = 0;
const subs = new Set<() => void>();
export interface Wipe { x: number; y: number; phase: 'kapan' | 'acil'; key: number }
let wipe: Wipe | null = null, busy = false, seq = 0;
let point = { x: 0, y: 0 };
export const setPoint = (x: number, y: number) => { point = { x, y }; };
const emit = () => subs.forEach((f) => f());
let timer: ReturnType<typeof setTimeout> | undefined;
export const show = (sc: Screen) => { clearTimeout(timer); cur = sc; visit++; wipe = null; busy = false; emit(); };
/** Yeni ekrana geç. Dokunulan noktadan büyüyen altıgen ekranı kapatır, yeni ekran altından açılır. Yeni ekran göründüğü an dokunuş yeniden kabul edilir. */
export const go = (sc: Screen, o: { quiet?: boolean } = {}) => {
  if (busy) return;
  if (calm() || o.quiet) { show(sc); return; }
  clearTimeout(timer);
  busy = true; const p = { ...point, key: ++seq };
  play('ruzgar');
  wipe = { ...p, phase: 'kapan' }; emit();
  timer = setTimeout(() => { cur = sc; visit++; busy = false; wipe = { ...p, phase: 'acil' }; emit(); timer = setTimeout(() => { wipe = null; emit(); }, 200); }, 220);
};
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useScreen = () => useSyncExternalStore(sub, () => cur);
export const useWipe = () => useSyncExternalStore(sub, () => wipe);
export const currentScreen = () => cur;
/** Her geçişte artar; aynı ekrana yeniden girilince ekran sıfırdan kurulsun diye anahtar olarak kullanılır. */
export const visitNo = () => visit;
