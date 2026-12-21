// Sahne zeminleri: tasarim/kaynak flow.js, levels.js, pay.js. Tasarımdaki 390x844 kısım aynıdır; dışı ekran kenarına kadar sürer.
import { B, CORAL, DC, EXT, F, G, GOLD, GOLDD, HOUSES, INK, P, SEA, SHELL, T, cloud, cookie, dk, egg, fullC, fullG, g, head, hex, hexP, hexTile, lock, lt, mix, person, scene, star, tosbi } from './art';
import type { PersonKey, TileState } from './art';
import { BADGE } from './icons';
import { rayPaths, seaBg, svgText, waves } from './ui';
import { D } from '../i18n/digits';

export const CC = (i: number) => [['#b3352b', '#6e1a22'], ['#2559c4', '#143377'], ['#6238c4', '#351c7d'], ['#a95a1c', '#63300f'], ['#b02a62', '#651239'], ['#0c7c88', '#07495a'], ['#4f7a17', '#2c4a0d']][i];
export const DEEP = (i: number) => ['#5a141b', '#102a63', '#2b1666', '#4f260b', '#520e2e', '#063f4a', '#26400b'][i];
export const SOFT = (i: number) => lt(DC[i], 0.45);
const mod = (a: number, n: number) => ((a % n) + n) % n;
const PT = 'stroke-linecap="round"';

// ---------- açılış ve hikâye ----------
export const splashSvg = () => scene();
export const story1 = () => `${fullG('#1a3b6b', '#f7a27f')}<g fill="#fff">${[[40, 60], [110, 130], [210, 70], [300, 150], [350, 60], [260, 210], [70, 220]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}${EXT.x > 30 ? [[-60, 90], [-140, 180], [-230, 60], [450, 100], [540, 190], [630, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('') : ''}</g><circle cx="195" cy="560" r="120" fill="#ffd9a0"/><g transform="translate(97 408) scale(.5)">${HOUSES()}${SHELL()}</g>${SEA(620)}<path d="M50 690h50M290 720h60M120 780h36" stroke="#4fc7bd" stroke-width="5" ${PT}/>`;
export const story2 = () => `${fullG('#4d5f9e', '#ffb98c')}<circle cx="195" cy="470" r="150" fill="#ffe3b0"/><g transform="translate(0 128)">${HOUSES()}${SHELL()}<g transform="translate(195 536)">${head('o')}</g></g>${SEA(690)}<path d="M40 760h50M300 744h50M120 806h36" stroke="#4fc7bd" stroke-width="5" ${PT}/>`;
export const story3 = () => scene({ lift: -26, mood: 'h', sun: 330 }) + `<g fill="#d8fbf0">${[[30, 640, 9], [56, 612, 6], [360, 640, 9], [336, 608, 6], [18, 600, 5], [374, 596, 5], [84, 650, 7], [306, 650, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;

export const characterBg = () => `${fullG('#ff9f78', '#ffe0ad')}<circle cx="195" cy="400" r="176" fill="#fff3cd"/>${cloud(54, 240, 0.8, '#fff0d2')}${cloud(344, 280, 0.7, '#fff0d2')}<path d="M-1500 640H-30q225-86 450 0H1890v204H-1500z" fill="${G('#6cc794', '#2c8a6e')}"/>${fullC('#2c8a6e', 843, 1300)}<g fill="none" stroke="#8fdcae" stroke-width="5" stroke-linejoin="round" opacity=".6"><path d="${hexP(70, 700, 44, 34)}"/><path d="${hexP(195, 680, 50, 38)}"/><path d="${hexP(320, 700, 44, 34)}"/></g>`;

// ---------- dünya haritası ----------
const MX = 58.8, MY = 85.5, CY = 478;
export const mapPos = (rtl: boolean): [number, number][] =>
  ([[195 - MX, CY + MY], [195 + MX, CY + MY], [195 + 2 * MX, CY], [195 + MX, CY - MY], [195 - MX, CY - MY], [195 - 2 * MX, CY], [195, CY]] as [number, number][]).map(([x, y]) => [rtl ? 390 - x : x, y]);
const flipper = (x: number, y: number, r: number, s = 1, sx = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * sx} ${s})"><path d="M-6 20C-30-10-44-70-20-104c14-18 40-8 46 20 8 38 4 78-4 104z" fill="${G('#b9ea74', '#63bf5b')}"/><g fill="#8fdc6a"><circle cx="-10" cy="-66" r="9"/><circle cx="8" cy="-40" r="7"/><circle cx="-14" cy="-32" r="6"/></g></g>`;
export interface MapOpts { rtl: boolean; who: PersonKey; now: number; done: boolean[]; paid: boolean[] }
export const mapSvg = ({ rtl, who, now, done, paid }: MapOpts) => {
  const pos = mapPos(rtl), ord = [...pos.keys()].sort((a, b) => pos[a][1] - pos[b][1]), [nx, ny] = pos[now];
  return `${seaBg('#1cb0ab', '#0a5d6b')}
 <g fill="none" stroke="#bff3e6" stroke-opacity=".35" stroke-width="5"><ellipse cx="195" cy="500" rx="214" ry="206"/><ellipse cx="195" cy="506" rx="240" ry="236" stroke-opacity=".18"/></g>
 <g class="yuz"><g class="sol-kol">${flipper(36, 372, -38, 1.05)}</g>${flipper(354, 372, 38, 1.05, -1)}${flipper(66, 640, -140, 0.8)}${flipper(324, 640, 140, 0.8, -1)}<path d="M183 672h24l-12 40z" fill="#63bf5b"/>
 <path d="M150 250h90v90h-90z" fill="#58b254"/><ellipse cx="195" cy="512" rx="190" ry="176" fill="#1f6d4a"/><ellipse cx="195" cy="500" rx="190" ry="176" fill="#c8f08a"/><ellipse cx="195" cy="498" rx="180" ry="165" fill="${G('#2f8f74', '#134f50')}"/>
 <g transform="translate(195 226) scale(.68)">${head('s')}</g>
 ${ord.map((i) => hexTile(pos[i][0], pos[i][1], 64, i, i === now ? 'now' : 'done')).join('')}
 ${ord.filter((i) => done[i]).map((i) => T(pos[i][0] + (rtl ? -34 : 34), pos[i][1] + 26, 0.62, star())).join('')}
 ${ord.filter((i) => !paid[i]).map((i) => `<circle cx="${pos[i][0] + (rtl ? -36 : 36)}" cy="${pos[i][1] + 30}" r="15" fill="#0b3b47" stroke="#ffffff" stroke-width="3"/>${T(pos[i][0] + (rtl ? -36 : 36), pos[i][1] + 27, 0.46, lock)}`).join('')}
 <g transform="translate(${nx - (rtl ? -14 : 54)} ${ny - 26}) scale(.27)">${person(P[who], 'h', 'wave')}</g></g>`;
};

// ---------- bölge yolları ----------
const shd = (w: number, y = 6) => `<ellipse cy="${y}" rx="${w}" ry="${w * 0.2}" fill="#06262f" opacity=".14"/>`;
const tree = (c = '#7fd08a', d = '#3b9a62') => `${shd(26, 4)}<rect x="-6" y="-30" width="12" height="34" rx="4" fill="#8d4413"/><circle cy="-50" r="30" fill="${G(c, d)}"/><circle cx="-10" cy="-60" r="7" fill="#fff" opacity=".35"/>`;
const crateB = (k: 'a' | 'p' | 'b') => `${shd(44)}${Array.from({ length: 5 }, (_, i) => T(-28 + i * 14, -29 - (i % 2) * 8, 0.6, F[k]())).join('')}<path d="M-42-22h84l-6 30h-72z" fill="${g('#d98338')}"/><path d="M-40-9h80" stroke="#a9541a" stroke-width="4"/>`;
const pile = () => `${shd(40)}${[[-20, 0, 4], [16, 2, 6], [0, 8, 2]].map(([x, y, n]) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${y - i * 8}" rx="17" ry="8" fill="#c97a00"/><ellipse cx="${x}" cy="${y - 3 - i * 8}" rx="17" ry="8" fill="#ffc42e"/>`).join('')).join('')}`;
const hen = () => `${shd(26)}<path d="M-8 2v8M6 2v8" stroke="#f08a1d" stroke-width="4" ${PT}/><path d="M-30-22q-8-22 8-14 8-22 26-20 22 2 22 26 0 32-28 32T-30-22z" fill="#fff"/><path d="M8-56q-2-10 6-9 2-8 8-2 8-2 4 10z" fill="${CORAL}"/><path d="M26-38l12 5-12 5z" fill="#ffb91f"/><circle cx="16" cy="-38" r="4" fill="${INK}"/><path d="M-14-20q8 10 18 0" stroke="#d9d3e8" stroke-width="5" ${PT} fill="none"/>`;
const nest = () => `${shd(34)}${T(-13, -14, 0.8, egg)}${T(13, -14, 0.8, egg)}${T(0, -19, 0.8, egg)}<path d="M-34-10q34 18 68 0-2 20-34 20T-34-10z" fill="#d9a441"/><path d="M-26 0l14 6M26 0L12 6M-6 4l12 2" stroke="#a87820" stroke-width="3" ${PT}/>`;
const sack = () => `${shd(28)}<path d="M-26 6q-6-30 6-44h40q12 14 6 44-26 8-52 0z" fill="${G('#fff8ea', '#e8cfa4')}"/><path d="M-20-38q20-10 40 0l4-10q-24-8-48 0z" fill="#e8cfa4"/><path d="M0-4v-22M0-10l-9-6M0-10l9-6M0-18l-8-5M0-18l8-5" stroke="#c98a1f" stroke-width="4" ${PT}/>`;
const gear = (c: string) => { let s = ''; for (let i = 0; i < 8; i++) s += `<rect x="-7" y="-38" width="14" height="18" rx="4" transform="rotate(${i * 45})" fill="${c}"/>`; return `${s}<circle r="27" fill="${c}"/><circle r="11" fill="#fff" opacity=".85"/>`; };
const post = () => `${shd(18)}<path d="M-4 4h8v-50h-8z" fill="#0d7a8b"/><circle cy="-62" r="22" fill="${GOLD}"/><circle cy="-62" r="16" fill="#fff"/><path d="M0-62v-9M0-62l7 4" stroke="${INK}" stroke-width="4" ${PT}/>`;
const blocks = () => `${shd(40)}<rect x="-34" y="-28" width="32" height="32" rx="6" fill="${G('#ffd25a', '#f2a917')}"/><circle cx="18" cy="-12" r="17" fill="${G('#ff8a70', '#e0432e')}"/><path d="M-36-30L-18-62 0-30z" fill="${G('#7aa5ff', '#2f63e0')}" stroke="#5b8bf5" stroke-width="4" stroke-linejoin="round"/>`;
const TREE = [['#7fd08a', '#3b9a62'], ['#8fc4ff', '#4a86d9'], ['#c9b0ff', '#8a63dd'], ['#ffd27a', '#e0902e'], ['#7fd08a', '#3b9a62'], ['#8be0dc', '#2fa3a3'], ['#b9e26a', '#6fa81e']];
const props = (d: number): string[] => {
  const t = tree(TREE[d][0], TREE[d][1]);
  return [() => [crateB('a'), crateB('p'), crateB('b'), t], () => [pile(), pile(), t, pile()], () => [hen(), nest(), t, hen()], () => [sack(), shd(28, 12) + T(0, -20, 1.5, cookie()), t, sack()],
    () => [`${shd(44)}<path d="M-5-20h10V4H-5z" fill="#8d4413"/><path d="M-42-34h84l-6 24q-36 10-72 0z" fill="#fff"/><g fill="${CORAL}"><path d="M-36-34h14l2 27-13-3zM-6-34H8L7-5h-12zM22-34h14l-5 24-10 3z"/></g><ellipse cy="-36" rx="43" ry="13" fill="#fff"/><ellipse cy="-38" rx="18" ry="7" fill="#ffc845" stroke="#d98338" stroke-width="4"/>`, t, `${shd(40)}${[[-20, -8], [8, -8], [-6, -26]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="14" fill="#8d4413"/><circle cx="${a}" cy="${b}" r="9" fill="#e6b17a"/>`).join('')}`, t],
    () => [post(), gear('#0d7a8b'), t, post()], () => [blocks(), t, blocks(), t]][d]();
};
/** Yedi düğümün yeri. Tek numaralı bölgeler ve sağdan sola diller aynalanır. */
export const roadPos = (d: number, rtl: boolean): [number, number][] => { const flip = (d % 2 === 1) !== rtl; return ([[92, 672], [226, 626], [310, 540], [196, 478], [82, 398], [178, 310], [296, 250]] as [number, number][]).map(([x, y]) => [flip ? 390 - x : x, y]); };
export interface RoadOpts { rtl: boolean; who: PersonKey; now: number; stars: number[]; open: boolean[]; paidLock: boolean[] }
export const roadSvg = (d: number, o: RoadOpts) => {
  const flip = (d % 2 === 1) !== o.rtl, N = roadPos(d, o.rtl), c = DC[d], e = dk(c, 0.3), mx = (x: number) => (flip ? 390 - x : x), t = tree(TREE[d][0], TREE[d][1]), p = props(d);
  const pt0 = 'M-6 1500V980Q4 900 20 850C30 760 58 694 92 678S190 664 226 632 330 588 310 546 240 506 196 484 60 458 82 404 130 344 178 316 260 286 296 258';
  const at = (x: number, y: number, s: number, h: string) => T(mx(x), y, s, h);
  let s = '';
  N.forEach(([x, y], i) => {
    const boss = i === 6, r = boss ? 44 : 36, free = o.paidLock[i], done = o.stars[i] > 0, cur = i === o.now && !free, cc = done && !cur ? c : cur ? GOLD : '#ffffff', ee = done && !cur ? e : cur ? GOLDD : mix(c, '#ffffff', 0.45);
    s += (cur ? `<path d="${hexP(x, y + 3, r + 11, (r + 11) * 0.88)}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" class="nab"/>` : '') + hex(x, y + 9, r, r * 0.88, ee, 12) + hex(x, y, r, r * 0.88, cc, 12)
      + (boss ? T(x, y - 8, 0.72, `<path d="M-30-14l14 12L0-26l16 24 14-12-5 38h-50z" fill="${done && !cur ? '#ffd25a' : mix(c, '#ffffff', 0.45)}" stroke="${done && !cur ? '#ffd25a' : mix(c, '#ffffff', 0.45)}" stroke-width="8" stroke-linejoin="round"/>`) : cur ? '' : svgText(x, y + 13, D(i + 1), 36, done ? '#fff' : mix(c, INK, 0.45)))
      + (done ? [-20, 0, 20].map((q, k) => T(x + q, y - r * 0.88 - (k === 1 ? 14 : 6), 0.42, k < o.stars[i] ? star() : star('#ffffff', mix(c, '#ffffff', 0.4)))).join('') : '')
      + (free ? `<circle cx="${x + 27}" cy="${y + 20}" r="15" fill="${INK}" stroke="#fff" stroke-width="3"/>${T(x + 27, y + 17, 0.46, lock)}` : '');
  });
  const k = o.now, extra = EXT.x > 40 ? [[-60, 300], [-120, 520], [-70, 730], [-210, 400], [-260, 660], [450, 260], [520, 470], [455, 640], [610, 350], [660, 600]].filter(([x]) => x > -EXT.x - 40 && x < 430 + EXT.x).map(([x, y], i) => T(x, y, 1 + (i % 3) * 0.12, i % 4 === 2 ? p[0] : t)).join('') : '';
  const hexes: string[] = [], nx = Math.ceil(EXT.x / 390);
  for (let tx = -nx; tx <= nx; tx++) for (const [x, y] of [[30, 150], [350, 130], [352, 400], [30, 540], [370, 660], [150, 580], [250, 370]]) hexes.push(`<path d="${hexP(mx(x) + tx * 390, y, 30, 25)}"/>`);
  return `${fullG(lt(c, 0.52), lt(c, 0.26))}<g fill="#ffffff" opacity=".14">${hexes.join('')}</g><g ${flip ? 'transform="translate(390 0) scale(-1 1)"' : ''}><path d="${pt0}" fill="none" stroke="${dk(c, 0.18)}" stroke-width="64" ${PT} opacity=".45" transform="translate(0 8)"/><path d="${pt0}" fill="none" stroke="#fff6e8" stroke-width="60" ${PT}/></g>${extra}
 ${T(mx(84), 258, 1.5, shd(46, 4) + B[d]())}${at(366, 350, 1.05, t)}${at(300, 430, 1, p[0])}${at(52, 520, 1, p[2])}${at(350, 716, 0.9, p[1])}${at(26, 330, 0.9, t)}${at(28, 640, 0.95, p[3])}${at(372, 206, 0.8, t)}${s}
 <g transform="translate(${N[k][0] - 31} ${N[k][1] - 92}) scale(.39)">${person(P[o.who], o.paidLock[Math.min(6, k + 1)] ? 's' : 'h', 'wave')}</g>`;
};

// ---------- dükkân ----------
const crate = (x: number, y: number, k: 'a' | 'p', n = 5) => T(x, y, 1, `<g>${Array.from({ length: n }, (_, i) => T(-28 + i * 14, -19 - (i % 2) * 8, 0.5, F[k]())).join('')}<path d="M-40-14h80l-5 30h-70z" fill="${g('#d98338')}"/><path d="M-38-3h76" stroke="#a9541a" stroke-width="3.500"/></g>`);
export const lamp = (x: number, y: number, c = '#7a1f47') => `<path d="M${x} -1300v${1300 + y}" stroke="${c}" stroke-width="4"/><path d="M${x - 60} ${y + 150}l38-134h44l38 134z" fill="#fff3cd" opacity=".16"/><path d="M${x - 24} ${y + 18}q4-24 24-24t24 24z" fill="${GOLD}"/><ellipse cx="${x}" cy="${y + 18}" rx="24" ry="6" fill="#fff3cd"/>`;
const floorHex = (c1: string, c2: string, y0 = 430) => {
  let s = '';
  const nc = Math.ceil(EXT.x / 74) + 1;
  for (let r = 0; r < 8 + Math.ceil(EXT.b / 40); r++) for (let c = -1 - nc; c < 6 + nc; c++) { const w = 42 * (1 + r * 0.07), x = 195 + (c - 2.2 + (r % 2) * 0.5) * w * 1.78, y = y0 + 16 + r * r * 2.6 + r * 32; s += `<path d="${hexP(x, y, w * 0.92, w * 0.52)}" fill="none" stroke="${c2}" stroke-width="5" stroke-linejoin="round"/>`; }
  return `<clipPath id="zemin"><rect x="-1500" y="${y0}" width="3390" height="1700"/></clipPath>${fullC(c1, y0, 1700)}<g clip-path="url(#zemin)">${s}</g>`;
};
/** Dükkânın içi. Pizza fırını (4) tasarımdaki renklerle, diğer bölgeler kendi renginden türer. */
export const shopBg = (d: number) => {
  const pink = d === 4, c = DC[d], a = pink ? '#d8497f' : dk(c, 0.06), b = pink ? '#f08fb0' : lt(c, 0.36), f1 = pink ? '#ffd3c2' : mix(lt(c, 0.72), '#ffd9b8', 0.45), f2 = pink ? '#ffbfa8' : mix(lt(c, 0.5), '#ffcfa8', 0.45), band = pink ? '#a92457' : dk(c, 0.3);
  return `${fullG(a, b)}${floorHex(f1, f2)}<path d="M-1500 418h3390v16h-3390z" fill="${band}"/>
 <g><rect x="236" y="116" width="136" height="112" rx="16" fill="#fff"/><rect x="246" y="126" width="116" height="92" rx="9" fill="#ffd9ae"/><path d="M246 184q15-10 29 0t29 0 29 0 29 0v25q0 9-9 9h-98q-9 0-9-9z" fill="#17a3a1"/><circle cx="330" cy="154" r="13" fill="#fff3cd"/><path d="M304 126v92" stroke="#fff" stroke-width="8"/></g>
 <path d="M232 288h148v12H232z" fill="#7a3a10"/>${crate(268, 274, 'a', 4)}${crate(346, 274, 'p', 4)}
 <path d="M244 372h136v12H244z" fill="#7a3a10"/>${[0, 1, 2].map((i) => T(268 + i * 38, 352, 1, `<path d="M-13 20v-28q0-6 6-6h14q6 0 6 6v28z" fill="${['#ffc42e', '#7dba2b', '#f4553f'][i]}"/><rect x="-10" y="-22" width="20" height="9" rx="3" fill="#fff"/><rect x="-13" y="-2" width="26" height="12" fill="#ffffff" opacity=".55"/>`)).join('')}
 <g transform="translate(108 452) scale(3.100)">${B[d]()}</g>${lamp(190, 150, pink ? '#7a1f47' : dk(c, 0.5))}`;
};

// ---------- görev: duvar, saçak, tezgâh ----------
/** Vitrin önü saçağı; her bölgenin kendi biçimi. */
export const trim = (i: number) => {
  const c = DC[i], d = dk(c, 0.25), n = Math.ceil(EXT.x / 39) + 1;
  let s = `<path d="M-1500 84h3390v10h-3390z" fill="${d}"/>`;
  for (let k = -n; k < 10 + n; k++) {
    const x = k * 39, a = mod(k, 2) ? '#ffffff' : c, m3 = mod(k, 3);
    s += [`<path d="M${x} 94h39v24a19.500 16 0 01-39 0z" fill="${a}"/>`, `<path d="M${x} 94h39v16l-19.500 20L${x} 110z" fill="${a}"/>`, `<path d="M${x} 94h39v14q0 24-19.500 24T${x} 108z" fill="${a}"/>`, `<path d="M${x} 94h39.500v${[14, 26, 18, 30, 12, 24, 16, 28, 13, 22][mod(k, 10)]}a19.750 14 0 01-39.500 0z" fill="#fff1dc"/>`, `<path d="M${x + 2} 94h35L${x + 19.5} 130z" fill="${['#ffc845', '#fff', CORAL][m3]}"/>`, `<path d="M${x} 94h39v10h-8v18H${x + 8}v-18h-8z" fill="${a}"/>`,
      m3 === 0 ? `<circle cx="${x + 19.5}" cy="110" r="14" fill="${CORAL}"/>` : m3 === 1 ? `<path d="M${x + 4} 122h31L${x + 19.5} 96z" fill="#3f7dfb"/>` : `<rect x="${x + 6}" y="97" width="26" height="26" rx="4" fill="${GOLD}"/>`][i];
  }
  return s;
};
export const wall = (i: number) => `${fullG(i === 3 ? '#d97f2a' : dk(DC[i], 0.04), lt(DC[i], 0.5), 0, 320)}${trim(i)}`;
export const counter = (i: number, y = 306) => { const [a, b] = CC(i); return `<rect x="-1500" y="${y}" width="3390" height="${844 - y}" fill="${G(a, b)}"/>${fullC(b, 843, 1300)}<rect x="-1500" y="${y}" width="3390" height="18" fill="${lt(a, 0.3)}"/>`; };
export const customer = (k: PersonKey, mood: 's' | 'h' | 'o', pose: 'idle' | 'wave' | 'cheer' | 'hold' | 'point', rtl: boolean, x = 0) => `<g transform="translate(${rtl ? 204 - x : -6 + x} 124) scale(1.200)">${person(P[k], mood, rtl ? (pose === 'point' ? 'wave' : pose === 'wave' ? 'point' : pose) : pose)}</g>`;
export const examBg = (i: number) => `${fullG(CC(i)[0], CC(i)[1])}<g opacity=".22">${rayPaths(195, 400, DC[i], 14)}</g>`;

// ---------- kutlama ----------
export const confetti = (n: number, h = 844) => {
  const c = [GOLD, CORAL, '#ffffff', '#1fb9c6', '#8c62f2', '#a5dc4d'], w = 390, nx = Math.ceil(EXT.x / 390);
  let s = '';
  for (let tx = -nx; tx <= nx; tx++) for (let i = 0; i < n; i++) {
    const x = ((i * 97 + 23) % w) + tx * w, y = (i * 173 + 60) % h, r = 6 + ((i * 7) % 7);
    if (x < -EXT.x - 20 || x > 410 + EXT.x) continue;
    s += i % 3 ? `<path d="${hexP(0, 0, r)}" transform="translate(${x} ${y}) rotate(${(i * 31) % 60})" fill="${c[i % 6]}"/>` : `<rect x="${x}" y="${y}" width="${r * 2}" height="7" rx="3" transform="rotate(${(i * 47) % 180} ${x} ${y})" fill="${c[i % 6]}"/>`;
  }
  return s;
};
const spin = (cx: number, cy: number, inner: string, o = '') => `<g class="don" style="transform-origin: ${cx}px ${cy}px" ${o}>${inner}</g>`;
export const cheerBg = (d: number) => `${fullC(DC[d])}${spin(195, 372, rayPaths(195, 372, d === 4 ? '#f0669a' : lt(DC[d], 0.2)))}`;
export const cheerHex = (d: number, inner: string) => `${hex(195, 384, 150, 150, dk(DC[d], 0.28), 24)}${hex(195, 370, 150, 150, '#ffffff', 24)}${inner}`;
export const lessonBg = () => `${fullG('#0e6f78', '#073a45')}${waves(18, '#ffffff', 0.07)}`;
export const lessonBoard = () => `<path d="M56 112h278l38 66v282l-38 66H56l-38-66V178z" fill="#a9541a" stroke="#a9541a" stroke-width="22" stroke-linejoin="round"/><path d="M62 120h266l34 60v278l-34 60H62l-34-60V180z" fill="${G('#24705f', '#174f49')}" stroke="#d98f45" stroke-width="8" stroke-linejoin="round"/>`;
/** Bölge bitti: altıgenin ışığı. state 'lock' uyuyan, 'done' yanan. */
export const shellLight = (d: number, y0 = 318, s = 1.75, halo = '#ffd3e2') => `<circle cx="195" cy="${y0 - 22}" r="150" fill="${halo}" opacity=".18"/><g class="isik-yanan" style="transform-origin: 195px ${y0}px"><g transform="translate(195 ${y0}) scale(${s})">${hexTile(0, 0, 70, d, 'done')}</g></g><g class="isik-uyuyan" style="transform-origin: 195px ${y0}px"><g transform="translate(195 ${y0}) scale(${s})">${hexTile(0, 0, 70, d, 'done').replace(/^<g>/, '<g style="filter: grayscale(1) brightness(.62)">')}</g></g>`;
export const nightRays = (cy: number, c = '#13858c', n = 12, o = 0.5) => `${fullG('#073a45', '#0e7c86')}${spin(195, cy, rayPaths(195, cy, c, n), `opacity="${o}"`)}`;
export const dayRays = (cy: number) => `${fullG('#0e7c86', '#073a45')}${spin(195, cy, rayPaths(195, cy, '#17979d', 14), 'opacity=".55"')}`;
export const starRow = (cx: number, y: number, dx: number, s: number, big: number, n = 3) => [-dx, 0, dx].map((x, i) => `<g class="yildiz" style="animation-delay: ${i * 160}ms; transform-origin: ${cx + x}px ${i === 1 ? y - 24 : y}px">${T(cx + x, i === 1 ? y - 24 : y, i === 1 ? big : s, i < n ? star() : star('#cfe0dd', '#a9c3bf'))}</g>`).join('');

// ---------- ödeme ve veli ----------
export const cluster = (cx: number, cy: number, s: number, lit: (i: number) => TileState = () => 'done') => {
  const r = 64, pos = [[-MX, MY], [MX, MY], [2 * MX, 0], [MX, -MY], [-MX, -MY], [-2 * MX, 0], [0, 0]];
  return `<g transform="translate(${cx} ${cy}) scale(${s})"><ellipse cy="34" rx="190" ry="176" fill="#1f6d4a"/><ellipse cy="22" rx="190" ry="176" fill="#c8f08a"/><ellipse cy="20" rx="180" ry="165" fill="${G('#2f8f74', '#134f50')}"/>${[3, 4, 2, 5, 6, 0, 1].map((i) => hexTile(pos[i][0], pos[i][1], r, i, lit(i))).join('')}</g>`;
};
/** 49 seviyelik pano: her sütun bir bölge. */
export const dots = (sz: number, all: boolean, rtl: boolean) => `<svg width="${sz}" height="${Math.round(sz * 1.01)}" viewBox="0 0 190 192" aria-hidden="true" style="display: block; flex: none">${Array.from({ length: 49 }, (_, k) => { const d = k % 7, r = Math.floor(k / 7), x = 14 + (rtl ? 6 - d : d) * 27, y = 15 + r * 27, o = all || d === 0 || r === 0; return `<path d="${hexP(x, y, 10)}" fill="${o ? DC[d] : lt(DC[d], 0.82)}" stroke="${o ? DC[d] : lt(DC[d], 0.35)}" stroke-width="4" stroke-linejoin="round"/>`; }).join('')}</svg>`;
export const callBg = (who: PersonKey) => `${seaBg('#17a3a1', '#0a5d6b')}<circle cx="195" cy="330" r="164" fill="#ffffff" opacity=".1"/><g transform="translate(14 206) scale(1.020)">${person(P[who], 'h', 'point')}</g><g transform="translate(186 186) scale(.820)">${tosbi('h', 'cheer')}</g><g transform="translate(182 338) rotate(8)"><rect x="-24" y="-42" width="48" height="84" rx="12" fill="${INK}"/><rect x="-18" y="-34" width="36" height="66" rx="5" fill="#ffc42e"/><path d="${hexP(0, -2, 12)}" fill="#fff"/></g>`;
export const badgeSvg = (d: number) => BADGE(d);
/** Veli panelindeki çiçek: bölge başına doluluk. */
export const flowerPos = (r: number) => { const dx = r * 0.93, dy = r * 1.6, W = 6 * dx + 4, cx = W / 2, cy = r * 2.65; return { W, H: r * 5.3, pos: [[cx - dx, cy + dy], [cx + dx, cy + dy], [cx + 2 * dx, cy], [cx + dx, cy - dy], [cx - dx, cy - dy], [cx - 2 * dx, cy], [cx, cy]] as [number, number][] }; };
export const flowerSvg = (r: number, vals: number[], rtl: boolean) => {
  const { W, H, pos } = flowerPos(r), k = r - 3;
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" style="position: absolute; left: 0; top: 0">${pos.map(([x0, y], i) => { const x = rtl ? W - x0 : x0, v = vals[i]; return `<clipPath id="cicek${i}"><path d="${hexP(x, y, k)}"/></clipPath><path d="${hexP(x, y, k)}" fill="#dcefeb" stroke="#dcefeb" stroke-width="6" stroke-linejoin="round"/><g clip-path="url(#cicek${i})"><rect x="${x - k}" y="${y + k - 2 * k * v}" width="${2 * k}" height="${2 * k * v}" fill="${lt(DC[i], 0.42)}"/></g>${v === 1 ? T(x, y + r * 0.5, 0.34, star()) : ''}`; }).join('')}</svg>`;
};
