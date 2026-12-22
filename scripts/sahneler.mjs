const yildiz = (o) => Object.fromEntries(Object.entries(o).flatMap(([r, l]) => l.map((n, i) => [`${r}-${i + 1}`, n]).filter(([, n]) => n)));
/** Ekran değişince uygulama 400 ms dokunuş almaz; dokunmadan önce onu bekler. */
export const dokun = async (p, l) => { await l.waitFor(); await p.waitForFunction(() => window.__tosbi.holdLeft() === 0, undefined, { polling: 20 }); await l.tap(); };
const dok = (p, id) => dokun(p, p.locator(`[data-id="${id}"]`).first());
export const cok = async (p, id, n) => { for (let i = 0; i < n; i++) { await dok(p, id); await p.waitForTimeout(60); } };
const magaza = `window.__sahteMagaza={urun:async()=>({fiyat:'$4.99'}),durum:async()=>({acik:false})}`;
const yol = yildiz({ 1: [3, 2, 3, 3, 2, 3, 3], 2: [3, 3, 2] });
const seviye = (id, extra = {}) => ({ ad: `S${id}`, tasarim: `2_seviye/S${id}`, set: { full: true, coins: 135, who: 'deniz', ...extra }, show: { n: 'oyun', id } });
const liste = [
  { ad: 'Main', tasarim: '1_akis/Main', show: { n: 'acilis' } },
  { ad: 'Hikaye-1', tasarim: '1_akis/Hikaye-1', show: { n: 'hikaye' } },
  { ad: 'Hikaye-2', tasarim: '1_akis/Hikaye-2', show: { n: 'hikaye' }, yap: (p) => dok(p, 'hikaye') },
  { ad: 'Hikaye-3', tasarim: '1_akis/Hikaye-3', show: { n: 'hikaye' }, yap: async (p) => { await dok(p, 'hikaye'); await p.waitForTimeout(200); await dok(p, 'hikaye'); } },
  { ad: 'Dil', tasarim: '1_akis/Dil', show: { n: 'dil' } },
  { ad: 'Karakter', tasarim: '1_akis/Karakter', show: { n: 'karakter' } },
  { ad: 'Harita', tasarim: '1_akis/Harita', set: { full: true, stars: yol, coins: 135, lit: [0] }, show: { n: 'harita' } },
  { ad: 'Bolge', tasarim: '1_akis/Bolge', set: { full: true, stars: yildiz({ 1: [3, 2, 3, 1] }), coins: 135 }, show: { n: 'yol', r: 0 } },
  { ad: 'Seviye', tasarim: '1_akis/Seviye', set: { full: true, stars: yildiz({ 1: [3, 2, 3, 1] }), coins: 135 }, show: { n: 'yol', r: 0, card: 5 } },
  { ad: 'Dukkan', tasarim: '1_akis/Dukkan', set: { coins: 135 }, show: { n: 'dukkan', r: 0, id: '1-1' } },
  { ad: 'Dukkanim', tasarim: '1_akis/Dukkanim', set: { coins: 135, visited: [0] }, show: { n: 'dukkanim' } },
  { ad: 'Dukkanim-2', set: { coins: 135, visited: [0] }, show: { n: 'dukkanim' }, yap: (p) => dok(p, 'sus-sayfa') },
  { ad: 'VeliKapisi', tasarim: '1_akis/VeliKapisi', show: { n: 'kapi', to: 'veli' } },
  { ad: 'Veli', tasarim: '1_akis/Veli', set: { full: true, stars: yol }, show: { n: 'veli' }, yap: async (p) => { await p.evaluate(() => { const d = new Date(), k = (i) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; }; window.__tosbi.set({ days: Object.fromEntries([0, 1, 2, 3, 4].map((i) => [k(i), { s: 640, n: 3 }])), diags: Array.from({ length: 4 }, () => ({ d: k(0), id: 'onlugu_unuttu' })) }); }); } },
  { ad: 'Ayarlar', tasarim: '1_akis/Ayarlar', set: { full: true }, show: { n: 'ayarlar' } },
  { ad: 'Kabuk', tasarim: '1_akis/Kabuk', set: { full: true, lit: [0] }, show: { n: 'kabuk', r: 0 }, bekle: 2200 },
  { ad: 'Manav-bitti', tasarim: '3_odeme/Manav-bitti', set: { lit: [0] }, show: { n: 'kabuk', r: 0 }, bekle: 2200 },
  { ad: 'Ucretsiz-harita', tasarim: '3_odeme/Ucretsiz-harita', set: { stars: yildiz({ 1: [3, 2, 3, 3, 2, 3, 3], 2: [3] }), coins: 135, lit: [0] }, show: { n: 'harita' } },
  { ad: 'Kilitli-yol', tasarim: '3_odeme/Kilitli-yol', set: { stars: yildiz({ 2: [3] }) }, show: { n: 'yol', r: 1, lock: true } },
  { ad: 'Buyuk-cagir', tasarim: '3_odeme/Buyuk-cagir', show: { n: 'buyuk', r: 1, no: 2 } },
  { ad: 'Kapi-odeme', tasarim: '3_odeme/Kapi-odeme', show: { n: 'kapi', to: 'satinal' } },
  { ad: 'Satinal', tasarim: '3_odeme/Satinal', magaza, show: { n: 'satinal' } },
  { ad: 'Satinal-oldu', tasarim: '3_odeme/Satinal-oldu', set: { full: true }, show: { n: 'oldu' } },
  { ad: 'Satinal-bekliyor', tasarim: '3_odeme/Satinal-bekliyor', show: { n: 'bekliyor' } },
  { ad: 'Satinal-olmadi', tasarim: '3_odeme/Satinal-olmadi', show: { n: 'olmadi' } },
  { ad: 'Geri-yukle', tasarim: '3_odeme/Geri-yukle', show: { n: 'geriyukle' } },
  { ad: 'Veli-ucretsiz', tasarim: '3_odeme/Veli-ucretsiz', set: { stars: yildiz({ 1: [3, 2, 3, 3, 2, 3, 3], 2: [3] }) }, show: { n: 'veli' } },
  { ad: 'Gorev', tasarim: '1_akis/Gorev', set: { full: true, coins: 135 }, show: { n: 'oyun', id: '5-2' }, yap: (p) => cok(p, 'dilim-1', 1) },
  { ad: 'Toplama', tasarim: '1_akis/Toplama', set: { coins: 135 }, show: { n: 'oyun', id: '1-5' }, yap: async (p) => { await cok(p, 'kasa-elma', 8); await cok(p, 'kasa-armut', 4); } },
  { ad: 'Ders', asama: 'ders', tasarim: '1_akis/Ders', set: { full: true }, show: { n: 'oyun', id: '5-2' }, yap: async (p) => { await dok(p, 'tosbi'); await p.waitForTimeout(300); } },
  { ad: 'Ders-2', asama: 'ders', set: { full: true }, show: { n: 'oyun', id: '5-2' }, yap: async (p) => { await dok(p, 'tosbi'); await p.waitForTimeout(300); await dok(p, 'ders-ileri'); } },
  { ad: 'Hata', asama: 'hata', tasarim: '1_akis/Hata', set: { full: true, coins: 135 }, show: { n: 'oyun', id: '5-2' }, yap: async (p) => { await cok(p, 'dilim-0', 1); await dok(p, 'onay'); } },
  { ad: 'Dogru', asama: 'dogru', tasarim: '1_akis/Dogru', set: { full: true, coins: 135 }, show: { n: 'oyun', id: '5-2' }, yap: async (p) => { for (const k of [0, 1, 2]) await cok(p, `dilim-${k}`, 1); await dok(p, 'onay'); }, bekle: 420 },
  { ad: 'Son', asama: 'son', set: { full: true, coins: 135 }, show: { n: 'oyun', id: '7-6' }, yap: async (p) => { for (const v of [3, 4, 5, 6]) { await p.waitForSelector(`[data-asama="siparis"] [data-id="secim-${v}"]`); await dok(p, `secim-${v}`); await p.waitForTimeout(1000); } }, bekle: 900 },
  { ad: 'AzKaldi', asama: 'azkaldi', set: { full: true, coins: 135 }, show: { n: 'oyun', id: '7-7' }, yap: async (p) => { const ok = 'armut'; for (let k = 0; k < 3; k++) { for (const v of ['elma', 'muz', ok]) { const l = p.locator(`[data-asama="siparis"] [data-id="secim-${v}"]`); if (v !== ok && await l.count()) { await dokun(p, l); break; } } await p.waitForTimeout(300); for (const id of ['tekrar', 'ders-ileri', 'ders-ileri', 'ders-ileri', 'ders-bitti']) { const l = p.locator(`[data-id="${id}"]`); if (await l.count()) { await dokun(p, l); await p.waitForTimeout(250); } } } } },
  { ad: 'Uyku', show: { n: 'uyku' } },
  ...[1, 2, 3, 4, 5, 6, 7].map((r) => ({ ad: `Yol-${r}`, tasarim: `2_seviye/Yol-${r}`, set: { full: true, stars: yildiz({ [r]: [3, 2, 3, 1] }) }, show: { n: 'yol', r: r - 1 } })),
  ...[1, 2, 3, 4, 5, 6, 7].flatMap((r) => [1, 2, 3, 4, 5, 6, 7].map((n) => seviye(`${r}-${n}`))),
];
/** Aşaması yazılı sahne o aşamaya gerçekten varmadan bitmiş sayılmaz. */
export const sahneler = liste.map((x) => (x.asama ? { ...x, yap: async (p) => { await x.yap(p); await p.waitForSelector(`[data-asama="${x.asama}"]`, { timeout: 4000 }); } } : x));
