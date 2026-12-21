export const fmt = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;
export const parse = (s: string) => { const [h, m] = s.split(':').map(Number); return { h, m }; };
export const addMin = (h: number, m: number, plus: number) => { const t = (h % 12) * 60 + m + plus, hh = Math.floor(t / 60) % 12; return { h: hh || 12, m: t % 60 }; };
/** İki kısa kol konumu arasındaki en kısa fark (12'lik kadranda). */
export const gap = (a: number, b: number) => { const d = Math.abs((((a - b) % 12) + 12) % 12); return Math.min(d, 12 - d); };
/** Kısa kol doğru yerde mi? Tam ve buçukta yeri kesindir; diğer dakikalarda yarım adımdan yakın olması yeter. */
export const shortOk = (kisa: number, h: number, m: number) => { const d = gap(kisa, h + m / 60); return m === 0 || m === 30 ? d < 0.01 : d < 0.5; };
export const clockOk = (kisa: number, dk: number, target: string) => { const { h, m } = parse(target); return dk % 60 === m && shortOk(kisa, h, m); };
