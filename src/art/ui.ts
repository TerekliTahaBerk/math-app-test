// tasarim/kaynak/ui.js içindeki dizgi üreten parçalar. Düğme, balon ve başlık React bileşeni olarak components/ altında.
import { G, INK, EXT, fullG } from './art';

export const FN = "'Baloo Bhaijaan 2', system-ui, sans-serif";
export const LZ = "Lalezar, 'Baloo Bhaijaan 2', sans-serif";

/** Uzatılmış altıgen düğmenin dış çizgisi. */
export const btnPath = (w: number, H: number, y: number) => {
  const i = Math.round(H * 0.3), r = 9;
  return { i, r, d: `M${i + r} ${y + r}H${w - i - r}L${w - r - 2} ${y + H / 2}L${w - i - r} ${y + H - r}H${i + r}L${r + 2} ${y + H / 2}z` };
};

/** Deniz deseni; 390x844 karo, ekranda taşan paya kadar tekrar eder. */
export const waves = (n: number, c = '#ffffff', o = 0.14) => {
  let s = '';
  const nx = Math.ceil(EXT.x / 390), nt = Math.ceil(EXT.t / 844), nb = Math.ceil(EXT.b / 844);
  for (let ty = -nt; ty <= nb; ty++) for (let tx = -nx; tx <= nx; tx++) for (let i = 0; i < n; i++) {
    const x = ((i * 137 + 40) % 390) + tx * 390, y = ((i * 211 + 30) % 844) + ty * 844;
    if (x < -EXT.x - 50 || x > 440 + EXT.x || y < -EXT.t - 30 || y > 874 + EXT.b) continue;
    s += `<path d="M${x - 22} ${y}q11-11 22 0t22 0"/>`;
  }
  return `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="5" stroke-linecap="round">${s}</g>`;
};
export const seaBg = (a = '#17a3a1', b = '#0a5d6b') => fullG(a, b) + waves(22, '#ffffff', 0.13);

/** Pizza dilimi. on: 0 boş yer, 1 dilim, 2 seçili dilim. */
export const slice = (cx: number, cy: number, R: number, k: number, i: number, on: 0 | 1 | 2, pull = 0) => {
  const a = (i * 2 * Math.PI) / k, b = ((i + 1) * 2 * Math.PI) / k, m = (a + b) / 2, big = k < 3 ? 1 : 0;
  const q = (r: number, t: number) => `${(cx + pull * Math.sin(m) + r * Math.sin(t)).toFixed(1)} ${(cy - pull * Math.cos(m) - r * Math.cos(t)).toFixed(1)}`;
  const P = (r: number, f: string) => `<path d="M${q(0, a)}L${q(r, a)}A${r} ${r} 0 ${big} 1 ${q(r, b)}z" fill="${f}" stroke="${f}" stroke-width="5" stroke-linejoin="round"/>`;
  const d = R * 0.62, sp = (b - a) * 0.24;
  let top = '';
  if (on !== 0) {
    const u: [number, number][] = [[m - sp, d], [m + sp, d * 0.98], [m, d * 0.48]];
    const pts: [number, number][] = k > 6 ? [...u.slice(2), [m, d * 1.02]] : u;
    top = pts.map(([t, r]) => `<circle cx="${q(r, t).split(' ')[0]}" cy="${q(r, t).split(' ')[1]}" r="${R * (k > 6 ? 0.075 : 0.09)}" fill="#d9352f"/>`).join('')
      + `<ellipse cx="${q(R * 0.7, m).split(' ')[0]}" cy="${q(R * 0.7, m).split(' ')[1]}" rx="${R * 0.055}" ry="${R * 0.03}" fill="#4f9a2a"/>`;
  }
  return on === 0
    ? `<path d="M${q(0, a)}L${q(R - 3, a)}A${R - 3} ${R - 3} 0 ${big} 1 ${q(R - 3, b)}z" fill="#ffffff" fill-opacity=".25" stroke="#ffffff" stroke-opacity=".75" stroke-width="4" stroke-dasharray="9 9" stroke-linejoin="round"/>`
    : `<g>${pull ? P(R + 6, '#ffffff') : ''}${P(R, '#d98338')}${P(R * 0.86, on === 2 ? '#ffe27a' : '#ffc845')}${top}</g>`;
};
/** Bütün pizza; sel seçili dilimler, ghost ise seçili olmayanlar boş yer olarak çizilir. */
export const bigPie = (k: number, sel: number[], R: number, cx: number, cy: number, o: { ghost?: boolean; pull?: number } = {}) =>
  Array.from({ length: k }, (_, i) => slice(cx, cy, R, k, i, sel.includes(i) ? 2 : o.ghost ? 0 : 1, sel.includes(i) && o.pull ? o.pull : 0)).join('');

export const svgText = (x: number | string, y: number | string, t: string | number, fs: number, c = INK, o = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="${/^[?؟]$/.test(String(t)) ? "'Baloo Bhaijaan 2'" : "Lalezar, 'Baloo Bhaijaan 2'"}" ${/^[?؟]$/.test(String(t)) ? 'style="font-weight:800"' : ''} font-size="${fs}" fill="${c}" ${o}>${t}</text>`;

export const rayPaths = (cx: number, cy: number, c: string, n = 14, R = 1900) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n, b = a + Math.PI / n;
    return `<path d="M${cx} ${cy}L${(cx + R * Math.sin(a)).toFixed(0)} ${(cy - R * Math.cos(a)).toFixed(0)}L${(cx + R * Math.sin(b)).toFixed(0)} ${(cy - R * Math.cos(b)).toFixed(0)}z" fill="${c}"/>`;
  }).join('');
export { G };
