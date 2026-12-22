import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ac, dok, kayit, seviyeler } from './oyuncu';

/* eslint-disable @typescript-eslint/no-explicit-any */
interface Sahte { satin?: string; geri?: boolean | 'hata' | 'iptal'; fiyat?: string | null; elle?: boolean }
/** Uygulamaya sahte mağaza takar; olaylar window.__olay ile gönderilir. */
const magaza = (p: Page, m: Sahte) => p.addInitScript((x) => {
  const w = window as any; w.__cagri = []; w.__acik = false; w.__m = x;
  w.__sahteMagaza = {
    urun: () => { w.__cagri.push('urun'); return w.__m.fiyat === null ? Promise.reject(new Error('yok')) : Promise.resolve({ fiyat: w.__m.fiyat ?? '199,99 ₺' }); },
    satinAl: () => { w.__cagri.push('satinAl'); const durum = w.__m.satin ?? 'tamam'; if (durum === 'tamam') w.__acik = true; return new Promise((r) => { const bitir = () => r({ durum }); if (w.__m.elle) w.__bitir = bitir; else setTimeout(bitir, 60); }); },
    geriYukle: () => { w.__cagri.push('geriYukle'); if (w.__m.elle) return new Promise((r) => { w.__bitir = () => { w.__acik = !!w.__m.geri; r({ acik: w.__acik }); }; }); if (w.__m.geri === 'hata') return Promise.reject(new Error('ağ')); if (w.__m.geri === 'iptal') return Promise.resolve({ acik: false, iptal: true }); if (w.__m.geri) w.__acik = true; return Promise.resolve({ acik: !!w.__m.geri }); },
    durum: () => Promise.resolve({ acik: w.__acik }),
    ac: ({ url }: { url: string }) => { w.__cagri.push(url); return Promise.resolve(); },
    addListener: (_: string, f: (d: { acik: boolean }) => void) => { w.__olay = f; return Promise.resolve({ remove: () => Promise.resolve() }); },
  };
}, m as any);
const ekran = (p: Page, n: string) => expect(p.locator(`[data-ekran="${n}"]`)).toBeVisible();
const kapi = async (p: Page) => { await ekran(p, 'kapi'); for (const n of (await p.locator('[data-id="sayilar"]').getAttribute('data-uclu'))!.split('')) await dok(p, `rakam-${n}`); await dok(p, 'kapi-gec'); };
/** Kilitli seviyeden satın alma ekranına, çocuğun gittiği yoldan. */
const yoldan = async (p: Page) => {
  await ac(p, { stars: { '1-1': 3, '2-1': 3 }, visited: [0, 1] }, { n: 'yol', r: 1 });
  await dok(p, 'seviye-2-2'); await dok(p, 'buyuk-cagir'); await ekran(p, 'buyuk'); await dok(p, 'yanimda'); await kapi(p); await ekran(p, 'satinal');
};

test('satın alma: kapıdan geçilir, fiyat mağazadan gelir, tam sürüm açılır ve çocuk seviyesine döner', async ({ page }) => {
  await magaza(page, {}); await yoldan(page);
  await expect(page.locator('[data-id="satin-al"]')).toContainText('199,99 ₺');
  await dok(page, 'satin-al'); await ekran(page, 'oldu');
  expect((await kayit(page)).full).toBe(true);
  await dok(page, 'cocuga-ver'); await ekran(page, 'yol'); await expect(page.locator('[data-id="gir"]')).toBeVisible();
});
test('vazgeçme: satın alma ekranında kalınır, hiçbir şey açılmaz', async ({ page }) => {
  await magaza(page, { satin: 'iptal' }); await yoldan(page);
  await dok(page, 'satin-al'); await expect(page.locator('[data-id="satin-al"]')).toBeEnabled(); await ekran(page, 'satinal');
  expect((await kayit(page)).full).toBe(false);
});
test('onay bekleyen alım: oyun sürer, onay gelince açılır', async ({ page }) => {
  await magaza(page, { satin: 'bekliyor' }); await yoldan(page);
  await dok(page, 'satin-al'); await ekran(page, 'bekliyor'); expect((await kayit(page)).full).toBe(false);
  await page.evaluate(() => (window as any).__olay({ acik: true }));
  await ekran(page, 'oldu'); expect((await kayit(page)).full).toBe(true);
});
test('olmayan alım: yeniden denenebilir, çocuk oyuna dönebilir', async ({ page }) => {
  await magaza(page, { satin: 'olmadi' }); await yoldan(page);
  await dok(page, 'satin-al'); await ekran(page, 'olmadi'); await dok(page, 'ana'); await ekran(page, 'satinal');
  await dok(page, 'satin-al'); await ekran(page, 'olmadi'); await dok(page, 'ikinci'); await ekran(page, 'harita');
  expect((await kayit(page)).full).toBe(false);
});
test('geri yükleme: bulunursa açılır', async ({ page }) => { await magaza(page, { geri: true }); await yoldan(page); await dok(page, 'geri-yukle'); await ekran(page, 'oldu'); expect((await kayit(page)).full).toBe(true); });
test('geri yükleme: bulunmazsa ve mağazaya ulaşılamazsa ayrı ayrı söylenir', async ({ page }) => {
  await magaza(page, { geri: false }); await yoldan(page); await dok(page, 'geri-yukle'); await ekran(page, 'geriyukle');
  const yok = await page.locator('[data-ekran="geriyukle"] h1').innerText();
  await page.evaluate(() => { (window as any).__m.geri = 'hata'; }); await dok(page, 'ana');
  await expect.poll(() => page.locator('[data-ekran="geriyukle"] h1').innerText()).not.toBe(yok);
});
test('geri yükleme: mağaza girişinden vazgeçilirse satın alma ekranında kalınır', async ({ page }) => {
  await magaza(page, { geri: 'iptal' }); await yoldan(page); await dok(page, 'geri-yukle');
  await expect.poll(() => page.evaluate(() => (window as any).__cagri.includes('geriYukle'))).toBe(true);
  await page.waitForTimeout(600); await ekran(page, 'satinal'); await expect(page.locator('[data-id="satin-al"]')).toBeEnabled(); expect((await kayit(page)).full).toBe(false);
});
test('geri yükleme: bulunamadı ekranındayken başka cihazdan alım gelirse kendiliğinden açılır', async ({ page }) => {
  await magaza(page, { geri: false }); await yoldan(page); await dok(page, 'geri-yukle'); await ekran(page, 'geriyukle');
  await page.evaluate(() => (window as any).__olay({ acik: true })); await ekran(page, 'oldu'); expect((await kayit(page)).full).toBe(true);
});
test('iade: hak geri alınınca ücretli seviyeler yeniden kilitlenir, yıldızlar kalır', async ({ page }) => {
  await magaza(page, {}); await ac(page, { full: true, stars: { '2-1': 3, '2-2': 2 } }, { n: 'yol', r: 1 });
  await expect(page.locator('[data-id="seviye-2-2"]')).toHaveAttribute('data-kilit', 'acik');
  await page.evaluate(() => (window as any).__olay({ acik: false }));
  await expect(page.locator('[data-id="seviye-2-2"]')).toHaveAttribute('data-kilit', 'odeme'); expect((await kayit(page)).stars['2-2']).toBe(2);
});
test('mağazaya ulaşılamazsa fiyat yerine açıklama ve yeniden dene', async ({ page }) => {
  await magaza(page, { fiyat: null }); await yoldan(page);
  await expect(page.locator('[data-id="magaza-yok"]')).toBeVisible(); await expect(page.locator('[data-id="satin-al"]')).toHaveCount(0);
  await page.evaluate(() => { (window as any).__m.fiyat = '4,99 $'; }); await dok(page, 'fiyat-yeniden'); await expect(page.locator('[data-id="satin-al"]')).toContainText('4,99 $');
});
test('ücretsiz Manav bitince büyüğe çağrı var, çocuk ekranında fiyat ve mağaza çağrısı yok', async ({ page }) => {
  await magaza(page, {}); await ac(page, { stars: Object.fromEntries(seviyeler.slice(0, 7).map((l) => [l.id, 3])), visited: [0] }, { n: 'kabuk', r: 0 });
  await ekran(page, 'kabuk');
  for (const sc of [{ n: 'kabuk', r: 0 }, { n: 'harita' }, { n: 'yol', r: 1, lock: true }, { n: 'dukkanim' }, { n: 'buyuk', r: 1, no: 2 }]) {
    await page.evaluate((x) => (window as any).__tosbi.show(x), sc); await ekran(page, sc.n);
    const x = await page.locator('main').innerText(); expect(x, sc.n).not.toMatch(/₺|\$|€|satın al|App Store|fiyat|\d,\d\d/i);
  }
  expect(await page.evaluate(() => (window as any).__cagri)).toEqual([]);
});
test('bağlantılar yalnız kapının ardındaki ayarlarda ve doğru adreste', async ({ page }) => {
  await magaza(page, {}); await ac(page, {}, { n: 'harita' }); await expect(page.locator('a[href]')).toHaveCount(0);
  await dok(page, 'veli'); await kapi(page); await dok(page, 'ayarlar');
  for (const id of ['destek', 'gizlilik', 'sartlar']) await dok(page, id);
  const u = ((await page.evaluate(() => (window as any).__cagri)) as string[]).filter((x) => x.startsWith('http'));
  expect(u.map((x) => new URL(x).pathname)).toEqual(['/tr/support/', '/tr/privacy/', '/tr/terms/']); expect(u.every((x) => x.startsWith('https://'))).toBe(true);
});

// Mağaza yavaşken veli ekranı kapatıp telefonu çocuğa verebilir; geç gelen sonuç çocuğun ekranını değiştirmemeli.
for (const [ad, satin, acik] of [['tamamlandı', 'tamam', true], ['olmadı', 'olmadi', false], ['onay bekliyor', 'bekliyor', false]] as const) {
  test(`geç gelen satın alma sonucu (${ad}) çocuğun oyununu bölmez`, async ({ page }) => {
    await magaza(page, { satin, elle: true }); await yoldan(page);
    await dok(page, 'satin-al'); await expect(page.locator('[data-id="satin-al"]')).toBeDisabled();
    await dok(page, 'kapat'); await page.evaluate(() => (window as any).__tosbi.show({ n: 'oyun', id: '1-1' })); await ekran(page, 'oyun');
    await page.evaluate(() => (window as any).__bitir()); await page.waitForTimeout(700);
    await ekran(page, 'oyun'); expect((await kayit(page)).full).toBe(acik);
  });
}
for (const [ekr, dugme] of [['satinal', 'geri-yukle'], ['geriyukle', 'ana'], ['ayarlar', 'geri-yukle']] as const) {
  test(`geç gelen geri yükleme sonucu çocuğun oyununu bölmez: ${ekr}`, async ({ page }) => {
    await magaza(page, { geri: true, elle: true }); await ac(page, { stars: { '1-1': 3 }, visited: [0] }, { n: ekr }); await ekran(page, ekr);
    await dok(page, dugme); await page.waitForFunction(() => !!(window as any).__bitir);
    await page.evaluate(() => (window as any).__tosbi.show({ n: 'oyun', id: '1-1' })); await ekran(page, 'oyun');
    await page.evaluate(() => (window as any).__bitir()); await page.waitForTimeout(700);
    await ekran(page, 'oyun'); expect((await kayit(page)).full).toBe(true);
  });
}
