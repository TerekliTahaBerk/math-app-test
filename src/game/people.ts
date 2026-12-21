import type { Mood, PersonKey, Pose } from '../art/art';
import { levelNo, regionOf } from '../engine/data';

export type Customer = Extract<PersonKey, 'nermin' | 'riza' | 'zeynep' | 'oya' | 'selim' | 'bip'>;
export const CUSTOMERS: Customer[] = ['nermin', 'riza', 'zeynep', 'oya', 'selim', 'bip'];
const DEF: Record<Customer, [Mood, Pose]> = { nermin: ['h', 'idle'], riza: ['s', 'point'], zeynep: ['h', 'wave'], oya: ['h', 'idle'], selim: ['s', 'idle'], bip: ['s', 'hold'] };
// Tasarımdaki seviye ekranları: müşteri, kuyruktaki sırası, yüzü, duruşu.
const T = `zeynep2hw riza1sp oya3hi selim2si nermin4hi bip2sh|nermin1si riza2si oya3si zeynep2hw selim3hi bip4sh|oya1hi selim2si nermin3hi zeynep1hc riza4sp bip2sh|zeynep2hw selim1si oya3hi nermin4si riza2si bip3sh|zeynep1hw selim2hi nermin3hi riza2si oya4oi bip3sh|riza1sp nermin2hi oya3hi selim2si zeynep4hc bip3sh|nermin1hi zeynep2hw selim3si oya1hi riza4sp bip2sh`
  .split('|').map((r) => r.split(' ').map((x) => { const m = /^([a-z]+)(\d)(.)(.)$/.exec(x)!; return { cu: m[1] as Customer, on: +m[2], mood: m[3] as Mood, pose: ({ w: 'wave', p: 'point', i: 'idle', h: 'hold', c: 'cheer' } as Record<string, Pose>)[m[4]] }; }));
const at = (k: number) => CUSTOMERS[((k % 6) + 6) % 6];
/** Seviyenin müşteri kuyruğu: normal seviyede 4, sınavda 5 kişi. */
export const queue = (id: string): Customer[] => {
  const r = regionOf(id), n = levelNo(id);
  if (n === 7) return [0, 1, 2, 3, 4].map((k) => at(k + r));
  const { cu, on } = T[r][n - 1], b = CUSTOMERS.indexOf(cu);
  return [0, 1, 2, 3].map((k) => at(b + k - (on - 1)));
};
export const look = (id: string, cu: Customer): [Mood, Pose] => { const n = levelNo(id), d = n < 7 ? T[regionOf(id)][n - 1] : null; return d && d.cu === cu ? [d.mood, d.pose] : DEF[cu]; };
/** Bölgeye ilk girişte konuşan müşteri. */
export const greeter: Customer[] = ['nermin', 'riza', 'oya', 'zeynep', 'selim', 'riza', 'nermin'];
/** Bölge bitince dükkâna uğramaya başlayan yeni arkadaş. */
export const friend: (Customer | null)[] = ['nermin', 'riza', 'oya', 'zeynep', 'bip', 'selim', null];
