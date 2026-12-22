import { caught, check, diagnose, isEmpty } from './check';
import { isChoice } from './choices';
import { right } from './solve';
import type { Answer, Order } from './types';
/** Bir siparişte verilebilecek yanlış cevaplar, her tanıdan birer tane. Testler ve ses cümleleri listesi kullanır. */
export const wrongAnswers = (o: Order, top: number, opts: (string | number)[]): Answer[] => {
  const d = right(o), c = caught(o, top), n = Number(o.cevap), a: Answer[] = c ? [c.a] : [];
  if (isChoice(o)) a.push(...opts.map((v): Answer => ({ k: 'secim', v })));
  else if (d.k === 'meyve') for (const [k, v] of Object.entries(d.sayi)) a.push(...[1, -1, 3].map((x): Answer => ({ ...d, sayi: { ...d.sayi, [k]: v + x } })), { ...d, sayi: { [k]: v } }, { ...d, sayi: { ...d.sayi, elma: 1, armut: 1, muz: 1 } });
  else if (d.k === 'para') a.push(...[1, 5, 10, -10].map((x): Answer => ({ k: 'para', p: x > 0 ? [...d.p, x] : Array.from({ length: Math.max(1, n + x) }, () => 1) })), ...('urunler' in o ? o.urunler.map((u): Answer => ({ k: 'para', p: [o.verilen - u.fiyat] })) : []));
  else if (d.k === 'tabak') a.push({ ...d, t: d.t.map((x) => x - 1), kalan: d.t.length }, { ...d, t: d.t.map((x, i) => (i === 0 ? x + 1 : i === 1 ? x - 1 : x)) });
  else if (d.k === 'saat') a.push({ ...d, dk: (d.dk + 5) % 60 }, { ...d, kisa: (d.kisa + 6) % 12 }, { ...d, kisa: (d.kisa + 6) % 12, dk: (d.dk + 25) % 60 });
  else if ('n' in d) a.push(...[1, -1, 2, 5].map((x): Answer => ({ ...d, n: Math.max(1, d.n + x) })));
  const seen = new Set<string>();
  return a.filter((x) => !isEmpty(x) && !check(o, x)).filter((x) => { const k = diagnose(o, x, top).id; return !seen.has(k) && !!seen.add(k); });
};
