import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ac, bekle, cevapla, dok, dokunulur, goster, kayit, siparis } from './oyuncu';
/* eslint-disable @typescript-eslint/no-explicit-any */
/** 1.0.0 gönderildikten sonraki incelemede bulunan kusurlar. */
const ekran = (p: Page, n: string) => expect(p.locator(`[data-ekran="${n}"]`).first()).toBeVisible();
const bugun = (p: Page, x: object) => p.evaluate((y) => { const d = new Date(), k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; (window as any).__tosbi.set({ days: { [k]: y } }); }, x);
/** Uygulama kapanıp yeniden açılır; çocuk "Oyna", "Devam et", "Gir" der. */
const kapatAc = async (p: Page) => { await p.waitForTimeout(200); await p.reload(); await ekran(p, 'acilis'); await dok(p, 'oyna'); await ekran(p, 'harita'); };
const devam = async (p: Page) => { await dok(p, 'devam'); await dok(p, 'gir'); };
const secenekler = (p: Page) => p.locator('[data-id^="secim-"]').evaluateAll((e) => e.map((x) => x.getAttribute('data-id')));

test('seviye ortasında kapanan uygulama kaldığı siparişten sürer: yıldız ve altın da korunur', async ({ page: p }) => {
  await ac(p, { visited: [0], reduce: true }, { n: 'oyun', id: '1-1' });
  await bekle(p, 'siparis', 0); await cevapla(p, await siparis(p));
  await bekle(p, 'siparis', 1); await cevapla(p, await siparis(p), true); await bekle(p, 'hata', 1);
  await kapatAc(p); await devam(p);
  await bekle(p, 'siparis', 1); await expect(p.locator('[data-ekran="oyun"]')).toHaveAttribute('data-hata', '1');
  for (let i = 1; i < 4; i++) { await bekle(p, 'siparis', i); await cevapla(p, await siparis(p)); }
  await bekle(p, 'son');
  expect(await kayit(p)).toMatchObject({ stars: { '1-1': 2 }, coins: 20, half: null });
});

test('tekrar oyununda da aynı sayılar ve seçenekler geri gelir; "Devam et" o seviyeyi gösterir', async ({ page: p }) => {
  await ac(p, { full: true, visited: [0, 1], reduce: true, stars: { '1-1': 3, '1-2': 3, '1-3': 3, '1-4': 3, '1-5': 3, '1-6': 3 }, plays: { '1-6': 1 } }, { n: 'oyun', id: '1-6' });
  await bekle(p, 'siparis', 0); await cevapla(p, await siparis(p)); await bekle(p, 'siparis', 1);
  const once = await siparis(p), secenek = await secenekler(p);
  await kapatAc(p); await expect(p.locator('[data-id="devam"]')).toContainText('6. seviye'); await devam(p);
  await bekle(p, 'siparis', 1); expect(await siparis(p)).toEqual(once); expect(await secenekler(p)).toEqual(secenek);
});

test('çocuk kendi çıkarsa seviye baştan başlar', async ({ page: p }) => {
  await ac(p, { visited: [0], reduce: true }, { n: 'oyun', id: '1-1' });
  await bekle(p, 'siparis', 0); await cevapla(p, await siparis(p)); await bekle(p, 'siparis', 1);
  await dok(p, 'durdur'); await dok(p, 'cik'); await ekran(p, 'yol'); expect((await kayit(p)).half).toBeNull();
  await goster(p, { n: 'oyun', id: '1-1' }); await bekle(p, 'siparis', 0);
});

test('kaybedilen sınav yarım seviye sayılmaz', async ({ page: p }) => {
  await ac(p, { visited: [0], reduce: true }, { n: 'oyun', id: '1-7' });
  for (let i = 0; i < 3; i++) { await bekle(p, 'siparis', i); const o = await siparis(p); await cevapla(p, o, true); if (i < 2) { await bekle(p, 'hata', i); await dok(p, 'tekrar'); await cevapla(p, o); } }
  await bekle(p, 'azkaldi'); expect((await kayit(p)).half).toBeNull();
});

test('süre dolunca kapanan uygulama: büyük süre ekler, seviye kaldığı yerden sürer', async ({ page: p }) => {
  await ac(p, { visited: [0], reduce: true, limit: 10 }, { n: 'oyun', id: '1-1' });
  await bekle(p, 'siparis', 0); await bugun(p, { s: 600, n: 0 }); await cevapla(p, await siparis(p)); await ekran(p, 'uyku');
  await kapatAc(p); await devam(p); await ekran(p, 'uyku'); await dok(p, 'ikinci'); await ekran(p, 'kapi');
  for (const n of (await p.locator('[data-id="sayilar"]').getAttribute('data-uclu'))!) await dok(p, `rakam-${n}`);
  await dok(p, 'kapi-gec'); await bekle(p, 'siparis', 1);
});

test('çizilemeyen ekrandan haritaya dönünce yarım seviye bırakılır: aynı ekrana takılıp kalınmaz', async ({ page: p }) => {
  await ac(p, { visited: [0], reduce: true, coins: 30 }, { n: 'oyun', id: '1-1' });
  await bekle(p, 'siparis', 0); await cevapla(p, await siparis(p)); await bekle(p, 'siparis', 1); expect((await kayit(p)).half).not.toBeNull();
  await goster(p, { n: 'yol', r: 99 }); await dok(p, 'kalkan-harita'); await ekran(p, 'harita');
  expect(await kayit(p)).toMatchObject({ half: null, coins: 35 });
});

const SUSLER = ['kedi', 'saksi', 'balon', 'lamba', 'tabela', 'hali', 'kaktus', 'top', 'ucurtma', 'ayicik', 'akvaryum', 'bayrak'];
for (const [ad, boy] of [['küçük iPhone', [375, 667]], ['büyük iPhone', [440, 956]], ['iPad', [1032, 1376]]] as const) {
  test(`dükkânım, ${ad}: konan her süs bütünüyle görünür, panelin altında kalmaz`, async ({ page: p }) => {
    await p.setViewportSize({ width: boy[0], height: boy[1] });
    await ac(p, { reduce: true, owned: SUSLER, placed: SUSLER, visited: [0] }, { n: 'dukkanim' });
    const olc = await p.evaluate(() => { const panel = document.querySelector('[data-id="sus-panel"]')!.getBoundingClientRect().top; return [...document.querySelectorAll('[data-sus]')].map((g) => { const q = g.getBoundingClientRect(); return { ad: g.getAttribute('data-sus'), alt: q.bottom <= panel + 1.5, yan: q.left >= -1 && q.right <= innerWidth + 1, boy: q.height > 12 }; }); });
    expect(olc.map((x) => x.ad).sort()).toEqual([...SUSLER].sort());
    expect(olc.filter((x) => !x.alt || !x.yan || !x.boy)).toEqual([]);
  });
}

test('dükkânım: ikinci sayfada altı süs daha alınır, ilk sayfa bitince ikinciden açılır', async ({ page: p }) => {
  await ac(p, { reduce: true, coins: 200 }, { n: 'dukkanim' });
  await expect(p.locator('[data-id^="sus-"][aria-pressed]')).toHaveCount(6); await expect(p.locator('[data-id="sus-bayrak"]')).toHaveCount(0);
  await dok(p, 'sus-sayfa'); await expect(p.locator('[data-id^="sus-"][aria-pressed]')).toHaveCount(6);
  await dok(p, 'sus-bayrak'); await dok(p, 'sus-al');
  expect(await kayit(p)).toMatchObject({ coins: 30, owned: ['kedi', 'saksi', 'bayrak'], placed: ['kedi', 'saksi', 'bayrak'] });
  await dok(p, 'sus-sayfa'); await expect(p.locator('[data-id="sus-kedi"]')).toBeVisible();
  await p.evaluate((x) => (window as any).__tosbi.set({ owned: x }), SUSLER.slice(0, 6)); await goster(p, { n: 'dukkanim' });
  await expect(p.locator('[data-id="sus-kaktus"]')).toHaveAttribute('aria-pressed', 'true');
  // Yeni süsler kapanıp açılınca da durur.
  await p.evaluate((x) => (window as any).__tosbi.set({ owned: x, placed: x }), SUSLER); await p.waitForTimeout(200); await p.reload(); await ekran(p, 'acilis');
  expect((await kayit(p)).placed).toEqual(SUSLER);
});

/** Zemini beyaz olan bir kutunun içindeki düğmelerden yüzü de beyaz olanlar. */
const beyazlar = () => [...document.querySelectorAll('main button')].filter((d) => {
  const yuz = d.querySelector(':scope > svg .yuzu path'); if (!yuz || getComputedStyle(yuz).fill !== 'rgb(255, 255, 255)') return false;
  for (let x = d.parentElement; x && x.tagName !== 'MAIN'; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)') return c === 'rgb(255, 255, 255)'; }
  return false;
}).map((d) => d.getAttribute('data-id'));
test('beyaz zeminde beyaz düğme yok: süs kaldırma, duraklatma ve ayarlar', async ({ page: p }) => {
  await ac(p, { reduce: true }, { n: 'dukkanim' }); await dok(p, 'sus-kedi'); expect(await p.evaluate(beyazlar)).toEqual([]);
  await goster(p, { n: 'oyun', id: '1-1' }); await dok(p, 'durdur'); await expect(p.locator('[data-id="cik"]')).toBeVisible(); expect(await p.evaluate(beyazlar)).toEqual([]);
  for (const n of ['veli', 'ayarlar', 'satinal', 'olmadi', 'geriyukle', 'bekliyor', 'oldu', 'uyku', 'kapi']) { await goster(p, { n, to: 'veli' }); await dokunulur(p); expect(await p.evaluate(beyazlar), n).toEqual([]); }
});
