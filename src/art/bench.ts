// Tezgâh parçaları: tasarim/kaynak/levels.js. Hepsi SVG dizgisi döndürür.
import { CORAL, DC, F, G, GOLD, GOLDD, INK, S, T, cookie, dk, egg, g, hex, hexP, mix } from './art';
import type { FruitKey } from './art';
import { bigPie, svgText } from './ui';
import { DEEP, SOFT } from './scenes';
import { D } from '../i18n/digits';

const PT = 'stroke-linecap="round"';
export const fruit = (k: FruitKey, w = 32) => S('-28 -32 56 60', w, Math.round(w * 1.07), F[k]());
export const fruitCell = (k: FruitKey, w: number) => S('-30 -30 60 60', w, w, F[k]());
export const crateArt = (k: FruitKey) => S('-46 -40 92 62', 88, 59, Array.from({ length: 5 }, (_, i) => T(-28 + i * 14, -17 - (i % 2) * 7, 0.52, F[k]())).join('') + `<path d="M-42-10h84l-6 30h-72z" fill="${g('#d98338')}"/><path d="M-40 2h80" stroke="#a9541a" stroke-width="3.500"/>`);

const VC: Record<number, [string, string, string]> = { 1: ['#eef3f8', '#b9c6d6', '#7d8ea3'], 5: ['#ffdc6b', '#ffb91f', '#c97a00'], 10: ['#ffb27a', '#ef8036', '#a9541a'] };
export const coinInner = (v: number) => `<g><circle r="22" cy="3" fill="${VC[v][2]}"/><circle r="22" fill="${G(VC[v][0], VC[v][1])}"/><circle r="17" fill="none" stroke="${VC[v][2]}" stroke-width="2.500" stroke-opacity=".5"/>${svgText(0, 9, D(v), 26)}</g>`;
export const coinArt = (v: number, w = 46) => S('-25 -24 50 52', w, Math.round(w * 1.04), coinInner(v));
export const noteArt = (v: number, w = 104) => {
  const c = ({ 20: ['#9be0c0', '#3ba77d'], 50: ['#ffb3a3', '#e0604a'] } as Record<number, string[]>)[v];
  return S('-54 -32 108 64', w, Math.round(w * 0.593), `<rect x="-52" y="-29" width="104" height="60" rx="10" fill="${dk(c[1], 0.3)}"/><rect x="-52" y="-31" width="104" height="58" rx="10" fill="${G(c[0], c[1])}"/><path d="${hexP(-28, -2, 15)}" fill="#ffffff" fill-opacity=".45"/><rect x="-46" y="-25" width="92" height="46" rx="6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.500"/>${svgText(18, 11, D(v), 38)}`);
};
export type ItemKey = 'kek' | 'süt' | 'bal' | 'ekmek';
const IT: Record<ItemKey, string> = {
  kek: `<path d="M-24 4L20-14v32h-44z" fill="#ffcf9c"/><path d="M-24 4L20-14v9L-24 13z" fill="#e43f7b"/><path d="M-24 18h44" stroke="#c98a5a" stroke-width="5"/><circle cx="10" cy="-20" r="7" fill="${CORAL}"/>`,
  süt: `<path d="M-14-10l6-12H8l6 12v32h-28z" fill="#cfe2ff"/><path d="M-14 0h28v12h-28z" fill="#3f7dfb"/><path d="M-8-22H8v-6H-8z" fill="#3f7dfb"/>`,
  bal: `<path d="M-17-10h34q5 4 5 16 0 17-10 17h-24q-10 0-10-17 0-12 5-16z" fill="#ffb91f"/><rect x="-17" y="-20" width="34" height="11" rx="4" fill="#a9541a"/><rect x="-12" y="-1" width="24" height="14" rx="4" fill="#fff"/>`,
  ekmek: `<path d="M-26 14q-6-26 12-30 20-6 34 4 12 10 6 26z" fill="#e6a35a"/><path d="M-10-12l6 14M4-14l6 14M17-8l4 11" stroke="#a9541a" stroke-width="4" ${PT}/>`,
};
export const itemArt = (k: ItemKey, w = 62) => S('-32 -32 64 64', w, w, IT[k]);

/** Fiyattan verilen paraya giden adımlar. done: geçilen adım sayısı. */
export const pathArt = (i: number, pts: number[], done: number, rtl: boolean) => {
  const n = pts.length, r = n > 6 ? 20 : 26, W = 358, x0 = (k: number) => (n === 1 ? W / 2 : r + 6 + (k * (W - 2 * r - 12)) / (n - 1)), x = (k: number) => (rtl ? W - x0(k) : x0(k));
  let s = '';
  pts.forEach((v, k) => {
    if (!k) return;
    const a = x(k - 1), b = x(k), m = (a + b) / 2, h = n > 6 ? 24 : 40;
    s += `<path d="M${a} 50Q${m} ${50 - h * 1.6} ${b} 50" fill="none" stroke="${k <= done ? GOLD : '#ffffff'}" stroke-opacity="${k <= done ? 1 : 0.45}" stroke-width="5" ${PT} ${k <= done ? '' : 'stroke-dasharray="2 11"'}/>`
      + (n <= 5 ? `<rect x="${m - 20}" y="${n > 4 ? -1 : -5}" width="40" height="26" rx="13" fill="${k <= done ? GOLD : DEEP(i)}"/>` + svgText(m, n > 4 ? 20 : 16, '+' + D(Math.abs(v - pts[k - 1])), 22, k <= done ? INK : '#fff', 'direction="ltr"') : '');
  });
  pts.forEach((v, k) => { const c = k === 0 ? SOFT(i) : k === n - 1 ? GOLD : k <= done ? '#ffffff' : mix(DC[i], '#ffffff', 0.7); s += hex(x(k), 82, r, r, k === n - 1 ? GOLDD : dk(c, 0.3), 9) + hex(x(k), 76, r, r, c, 9) + svgText(x(k), 76 + r * 0.36, D(v), n > 6 ? 24 : 29); });
  return S(`0 -10 ${W} 126`, W, 126, s);
};
/** Yumurta kolisi: r sıra, c sütun, f dolu sıra. */
export const cartonArt = (r: number, c: number, o: { s?: number; f?: number; two?: boolean } = {}) => {
  const s = o.s || 42, W = c * s + 26, Hh = r * (s * 0.98) + 26, f = o.f ?? r;
  let h = `<rect x="0" y="7" width="${W}" height="${Hh}" rx="22" fill="#9a7a52"/><rect width="${W}" height="${Hh}" rx="22" fill="${G('#e9d3ae', '#cfb184')}"/>`;
  for (let a = 0; a < r; a++) for (let b = 0; b < c; b++) {
    const x = 13 + s * (b + 0.5), y = 13 + s * 0.98 * (a + 0.5);
    h += `<ellipse cx="${x}" cy="${y + 3}" rx="${s * 0.43}" ry="${s * 0.41}" fill="#a98a5e"/>` + (a < f ? T(x, y - 2, s / 44, o.two && b >= c / 2 ? `<ellipse rx="15" ry="19" fill="#ffe08a"/><path d="M-7-6q2-7 7-8" stroke="#fff" stroke-width="4" ${PT} fill="none"/>` : egg) : '');
  }
  return S(`0 0 ${W} ${Hh + 8}`, W, Math.round(Hh + 8), h);
};
const PLATE: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-17, 0], [17, 0]], 3: [[-18, 9], [18, 9], [0, -15]], 4: [[-17, -14], [17, -14], [-17, 14], [17, 14]], 5: [[-24, -13], [24, -13], [0, -16], [-15, 15], [17, 15]] };
const rowsOf = (n: number) => (n === 6 ? [3, 3] : n === 7 ? [2, 3, 2] : n === 8 ? [3, 3, 2] : n === 9 ? [3, 3, 3] : n === 10 ? [3, 4, 3] : n === 11 ? [4, 4, 3] : [4, 4, 4]);
export const plateArt = (n: number, w = 112) => {
  let sc = 0.78, pos = PLATE[n] || [];
  if (n > 5) { const rows = rowsOf(n); sc = n < 8 ? 0.66 : 0.52; const gx = n < 8 ? 28 : 22, gy = n < 8 ? 24 : 20; pos = rows.flatMap((c, r) => Array.from({ length: c }, (_, k) => [(k - (c - 1) / 2) * gx, (r - (rows.length - 1) / 2) * gy - 1] as [number, number])); }
  return S('-62 -50 124 104', w, Math.round(w * 0.84), `<ellipse cy="8" rx="60" ry="46" fill="#06262f" opacity=".25"/><ellipse rx="60" ry="46" fill="#fff"/><ellipse rx="45" ry="33" fill="#e8f0f2"/>${pos.map(([x, y]) => T(x, y, sc, cookie())).join('')}`);
};
export const cookieArt = (w = 40) => S('-22 -22 44 44', w, w, cookie());
export const woodInner = (R: number, inner: string) => `<circle cy="8" r="${R + 18}" fill="#a9541a"/><circle r="${R + 18}" fill="${G('#f0b26a', '#d98f45')}"/><circle r="${R + 8}" fill="none" stroke="#c77a34" stroke-width="4"/>${inner}`;
export const wood = (R: number, inner: string, w?: number) => S(`${-R - 22} ${-R - 22} ${2 * R + 44} ${2 * R + 58}`, w || 2 * R + 44, w ? Math.round((w * (2 * R + 58)) / (2 * R + 44)) : 2 * R + 58, woodInner(R, inner));
export const pizzaArt = (k: number, sel: number[], R: number, w?: number, o: { ghost?: boolean; pull?: number } = {}) => wood(R, bigPie(k, sel, R - 4, 0, 0, o), w);
/** Küçük pizza (tahta olmadan). */
export const pieIcon = (k: number, sel: number[], w: number, edge = '#9fc9c6') => S('0 0 100 100', w, w, bigPie(k, sel, 44, 50, 50, { ghost: true }).replace(/#ffffff/g, edge));

export interface ClockOpts { short: number; min: number; labels?: boolean; arc?: [number, number]; glow?: 'short' | 'long' }
/** short: kısa kolun gösterdiği sayı (0-12, ondalıklı), min: uzun kolun dakikası. */
export const clockInner = ({ short, min, labels, arc, glow }: ClockOpts) => {
  let s = `<circle cy="7" r="104" fill="#0a5865"/><circle r="104" fill="${G('#3fd0db', '#0f97a5')}"/><circle r="88" fill="#fff"/>`;
  for (let k = 1; k <= 12; k++) { const a = (k * Math.PI) / 6; s += svgText((68 * Math.sin(a)).toFixed(1), (-68 * Math.cos(a) + 9).toFixed(1), D(k), 25); if (labels) s += svgText((96 * Math.sin(a)).toFixed(1), (-96 * Math.cos(a) + 5).toFixed(1), D((k * 5) % 60 || '00'), 13, '#fff'); }
  for (let k = 0; k < 60; k++) if (k % 5) s += `<path d="M0-86v5" stroke="#9fc3c8" stroke-width="2" transform="rotate(${k * 6})"/>`;
  const pt = (m: number) => `${(84 * Math.sin((m * Math.PI) / 30)).toFixed(1)} ${(-84 * Math.cos((m * Math.PI) / 30)).toFixed(1)}`;
  if (arc) s += `<path d="M0 0L${pt(arc[0])}A84 84 0 ${arc[1] - arc[0] > 30 ? 1 : 0} 1 ${pt(arc[1])}z" fill="${GOLD}" opacity=".55"/>`;
  return `${s}<path class="${glow === 'short' ? 'parla' : ''}" d="M0 0V-36" stroke="${CORAL}" stroke-width="11" ${PT} transform="rotate(${short * 30})"/><path class="${glow === 'long' ? 'parla' : ''}" d="M0 0V-53" stroke="${INK}" stroke-width="7" ${PT} transform="rotate(${min * 6})"/><circle r="8" fill="${INK}"/>`;
};
export const clockArt = (o: ClockOpts, w = 230) => S('-108 -108 216 224', w, Math.round(w * 1.037), clockInner(o));

/** Raftaki altıgen: meyve, sayı ya da soru işareti. */
export const shelfTile = (t: FruitKey | number | '?', w: number, q = '?') => S('-34 -36 68 76', w, 70, t === '?' ? hex(0, 5, 31, 33, GOLDD, 10) + hex(0, 0, 31, 33, GOLD, 10) + svgText(0, 14, q, 42) : hex(0, 5, 31, 33, '#b8c9a0', 10) + hex(0, 0, 31, 33, '#ffffff', 10) + (typeof t === 'string' ? T(0, 0, 0.82, F[t]()) : svgText(0, 12, D(t), String(t).length > 2 ? 27 : 34)));
export const plank = () => `<svg width="354" height="30" viewBox="0 0 354 30" aria-hidden="true" style="display: block"><path d="M0 4h354v14H0z" fill="${g('#d98338')}"/><path d="M34 18h20l-10 12zM300 18h20l-10 12z" fill="#8d4413"/></svg>`;
export const stairs = (vals: (number | '?')[], rtl: boolean, q = '?') => {
  const n = vals.length, w = n > 4 ? 71 : 88;
  return S('0 0 354 220', 354, 220, vals.map((v, k) => { const kk = rtl ? n - 1 - k : k, x = 2 + kk * w, y = 6 + k * 34; return `<rect x="${x}" y="${y}" width="${w - 3}" height="${214 - y}" rx="16" fill="${v === '?' ? GOLD : mix('#ffffff', DC[6], k * 0.12)}"/>${svgText(x + (w - 3) / 2, y + 46, v === '?' ? q : D(v), 38)}`; }).join(''));
};
/** Kurabiye kalıbı: n köşe, dokunulan köşeler numaralı. */
export const cutterPts = (n: number, R = 88): [number, number][] => Array.from({ length: n }, (_, i) => { const a = ((i + (n % 2 ? 0 : 0.5)) * 2 * Math.PI) / n; return [R * Math.sin(a), -R * Math.cos(a)]; });
export const cutterInner = (n: number, order: number[], R = 88) => {
  const p = cutterPts(n, R), d = `M${p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}z`;
  return `<path d="${d}" transform="translate(0 8)" fill="#a9541a" stroke="#a9541a" stroke-width="18" stroke-linejoin="round"/><path d="${d}" fill="${G('#f5c07c', '#df9a50')}" stroke="${G('#f5c07c', '#df9a50')}" stroke-width="18" stroke-linejoin="round"/>${p.map(([x, y], i) => { const k = order.indexOf(i); return k >= 0 ? `<circle cx="${x}" cy="${y}" r="19" fill="${GOLD}" stroke="#fff" stroke-width="4"/>${svgText(x, y + 9, D(k + 1), 26)}` : `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="${DC[6]}" stroke-width="5"/>`; }).join('')}`;
};
export const cutterArt = (n: number, order: number[], w = 224) => S('-122 -122 244 244', w, w, cutterInner(n, order));

// ---- Dükkânım süsleri ----
/** İki çiviye asılı bayrak dizisi: x1-x2 arası, y'den asılı, ortası `sag`/2 kadar sarkar. */
export const flags = (x1: number, x2: number, y: number, sag: number, n: number, h: number) => {
  const X = (t: number) => x1 + (x2 - x1) * t, Y = (t: number) => y + 2 * t * (1 - t) * sag, w = ((x2 - x1) / n) * 0.36, C = [CORAL, GOLD, '#17a3a1', '#8c62f2'];
  return `<g>${Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n, a = X(t), b = Y(t); return `<path d="M${(a - w).toFixed(1)} ${b.toFixed(1)}h${(2 * w).toFixed(1)}L${a.toFixed(1)} ${(b + h).toFixed(1)}z" fill="${C[i % 4]}" stroke="${C[i % 4]}" stroke-width="3" stroke-linejoin="round"/>`; }).join('')}<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + sag} ${x2} ${y}" fill="none" stroke="#0b3b47" stroke-width="3" ${PT}/><circle cx="${x1}" cy="${y}" r="4" fill="#fff"/><circle cx="${x2}" cy="${y}" r="4" fill="#fff"/></g>`;
};
export const DECOR: Record<string, () => string> = {
  kedi: () => `<g><ellipse cx="0" cy="34" rx="34" ry="6" fill="#06262f" opacity=".15"/><path d="M26 20q26-4 18-34" stroke="#4a4560" stroke-width="10" fill="none" ${PT}/><path d="M-26 34q-6-46 24-46t28 46z" fill="#5d5776"/><path d="M-30-20l2-24 15 11h12l15-11 2 24q0 20-23 20T-30-20z" fill="#5d5776"/><ellipse cx="-16" cy="-19" rx="4.500" ry="6" fill="#ffc42e"/><ellipse cx="2" cy="-19" rx="4.500" ry="6" fill="#ffc42e"/><path d="M-10-11q3 4 6 0" stroke="#fff" stroke-width="2.500" fill="none" ${PT}/></g>`,
  saksi: () => `<g><path d="M0 6q-30-6-30-34 26 2 30 34zM0 6q30-6 30-34Q4-26 0 6zM0 6q-10-26 0-48 10 22 0 48z" fill="#4da858"/><path d="M-22 4h44l-6 32h-32z" fill="${CORAL}"/><path d="M-25 2h50v9h-50z" fill="#c93f28"/></g>`,
  balon: () => `<g><path d="M-12 10L0 40M14 6L0 40" stroke="#0b3b47" stroke-width="2.500"/><ellipse cx="-14" cy="-12" rx="17" ry="21" fill="${CORAL}"/><ellipse cx="15" cy="-16" rx="17" ry="21" fill="#8c62f2"/><path d="M-22-18q2-8 8-9M7-22q2-8 8-9" stroke="#fff" stroke-width="4" ${PT} fill="none" opacity=".7"/></g>`,
  lamba: () => `<g><path d="M0-40v18" stroke="#0b3b47" stroke-width="4"/><path d="M-28 6q4-30 28-30T28 6z" fill="${GOLD}"/><ellipse cy="6" rx="28" ry="7" fill="#fff3cd"/></g>`,
  tabela: () => `<g><rect x="-34" y="-20" width="68" height="36" rx="12" fill="#0b3b47"/><path d="${hexP(0, -2, 11)}" fill="${GOLD}"/><path d="M-20-20v-14M20-20v-14" stroke="#0b3b47" stroke-width="4"/><circle cx="-24" cy="-2" r="3.500" fill="#fff"/><circle cx="24" cy="-2" r="3.500" fill="#fff"/></g>`,
  hali: () => `<g>${hex(0, 6, 34, 20, '#8c62f2', 8)}<path d="${hexP(0, 6, 22, 12)}" fill="none" stroke="#e2d5ff" stroke-width="4"/></g>`,
  kaktus: () => `<g><path d="M-13 0h-6q-6 0-6-6v-8M13-6h5q6 0 6-6v-7" fill="none" stroke="#3f9450" stroke-width="10" ${PT}/><path d="M-11 14v-38a11 11 0 0122 0v38z" fill="#4da858"/><path d="M-4-22v3M4-10v3M-4 2v3" stroke="#d6f2c8" stroke-width="3" ${PT}/><circle cy="-36" r="6" fill="#ff8fb0"/><circle cy="-36" r="2.500" fill="#fff3cd"/><path d="M-17 14h34l-4 22h-26z" fill="#ef8036"/><path d="M-20 11h40v8h-40z" fill="#c95f1e"/></g>`,
  top: () => `<g><ellipse cy="34" rx="24" ry="5" fill="#06262f" opacity=".15"/><circle cy="6" r="28" fill="#fff"/>${[[0, CORAL], [120, GOLD], [240, '#17a3a1']].map(([a, c]) => `<path transform="rotate(${a} 0 6)" d="M0 6Q4-12-4-21.700A28 28 0 0121-12.500Q14 0 0 6z" fill="${c}"/>`).join('')}<circle cy="6" r="6" fill="#fff"/><path d="M-19-4q3-9 11-12" stroke="#fff" stroke-width="4" fill="none" opacity=".7" ${PT}/></g>`,
  ucurtma: () => `<g transform="rotate(18)"><path d="M0 24q12 6 4 13t-2 11" stroke="#0b3b47" stroke-width="2.500" fill="none" ${PT}/><path d="M3 27l8 6M0 40l9-3" stroke="${CORAL}" stroke-width="4.500" ${PT}/><path d="M0-40V-10H-23z" fill="${CORAL}"/><path d="M0-40V-10H23z" fill="${GOLD}"/><path d="M0 26V-10H-23z" fill="#8c62f2"/><path d="M0 26V-10H23z" fill="#17a3a1"/><path d="M0-40V26M-23-10H23" stroke="#fff" stroke-width="2.500"/></g>`,
  ayicik: () => `<g><ellipse cy="35" rx="30" ry="5" fill="#06262f" opacity=".15"/><path d="M-20 12q-10 2-11 11M20 12q10 2 11 11" stroke="#b9763f" stroke-width="12" fill="none" ${PT}/><ellipse cy="19" rx="20" ry="17" fill="#b9763f"/><ellipse cy="21" rx="11" ry="11" fill="#e8bd8c"/><circle cx="-15" cy="31" r="8" fill="#b9763f"/><circle cx="15" cy="31" r="8" fill="#b9763f"/><circle cx="-15" cy="31" r="3.500" fill="#e8bd8c"/><circle cx="15" cy="31" r="3.500" fill="#e8bd8c"/><circle cx="-17" cy="-32" r="9" fill="#b9763f"/><circle cx="17" cy="-32" r="9" fill="#b9763f"/><circle cx="-17" cy="-32" r="4" fill="#e8bd8c"/><circle cx="17" cy="-32" r="4" fill="#e8bd8c"/><circle cy="-15" r="23" fill="#b9763f"/><ellipse cy="-8" rx="11" ry="8.500" fill="#e8bd8c"/><circle cx="-9" cy="-19" r="3" fill="#06262f"/><circle cx="9" cy="-19" r="3" fill="#06262f"/><path d="M-4-12h8l-4 4z" fill="#06262f"/><path d="M-4-5q4 4 8 0" stroke="#06262f" stroke-width="2" fill="none" ${PT}/><path d="M0 7l-10-5v10zM0 7l10-5v10z" fill="${CORAL}"/></g>`,
  akvaryum: () => `<g><ellipse cy="35" rx="26" ry="5" fill="#06262f" opacity=".15"/><path d="M-19-22h38q13 10 13 27 0 20-16 29h-32q-16-9-16-29 0-17 13-27z" fill="#dff4fa"/><path d="M-31-3h62q3 24-15 37h-32q-18-13-15-37z" fill="#6cc7e6"/><path d="M-24 27q24 7 48 0-4 5-8 7h-32q-4-2-8-7z" fill="#ffd9ae"/><path d="M-17 28q-5-8 0-14t0-11" stroke="#3f9450" stroke-width="4" fill="none" ${PT}/><path d="M12 12l11-8v16z" fill="#ef8036"/><ellipse cx="3" cy="12" rx="13" ry="9" fill="#ff9c4a"/><circle cx="-4" cy="10" r="2.200" fill="#06262f"/><circle cx="-13" cy="3" r="2" fill="#fff"/><circle cx="-10" cy="-4" r="1.600" fill="#fff"/><rect x="-23" y="-27" width="46" height="7" rx="3.500" fill="#9fd3e6"/><path d="M-24-4q1-7 5-11" stroke="#fff" stroke-width="4" fill="none" ${PT}/></g>`,
  bayrak: () => flags(-42, 42, -20, 34, 4, 22),
};
