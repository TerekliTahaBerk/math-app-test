import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { existsSync } from 'node:fs';
import { ac, bekle, cevapla, dok, dokunulur, goster, kayit, oyna, seviyeler, siparis } from './oyuncu';

const ekran = (p: Page, n: string) => expect(p.locator(`[data-ekran="${n}"]`)).toBeVisible();
const hepsi = Object.fromEntries(seviyeler.map((l) => [l.id, 3]));

test('ilk açılış: hikâye, dil, karakter, harita, dükkân, ilk oyun', async ({ page }) => {
  await page.goto('/');
  await ekran(page, 'hikaye');
  for (let i = 1; i <= 3; i++) { await expect(page.locator(`[data-kare="${i}"]`)).toBeVisible(); await dok(page, 'hikaye'); }
  await ekran(page, 'acilis'); await dok(page, 'oyna');
  await ekran(page, 'dil');
  await expect(page.locator('[data-id="dil-tr"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-id^="dil-"]:not([data-id="dil-tamam"])')).toHaveCount(12);
  await dok(page, 'dil-tamam');
  await ekran(page, 'karakter'); await dok(page, 'kim-ada'); await dok(page, 'kim-tamam');
  await ekran(page, 'harita'); await dok(page, 'devam');
  await ekran(page, 'yol'); await dok(page, 'gir');
  await ekran(page, 'dukkan'); await dok(page, 'hazirla');
  await ekran(page, 'oyun');
  await oyna(page, seviyeler[0].ilk_oyun);
  const s = await kayit(page);
  expect(s.who).toBe('ada'); expect(s.stars['1-1']).toBe(3); expect(s.coins).toBe(20);
  // Kapatıp açınca ilerleme durur ve hikâye yeniden gösterilmez.
  await page.waitForTimeout(200); await page.reload();
  await ekran(page, 'acilis'); await dok(page, 'oyna'); await ekran(page, 'harita');
  expect((await kayit(page)).stars['1-1']).toBe(3);
});

test('bölge baştan sona: 7 seviye yoldan açılarak oynanır, kabuk ışığı yanar', async ({ page }) => {
  test.setTimeout(150_000);
  await ac(page, { full: true, visited: [0] }, { n: 'yol', r: 0 });
  for (const l of seviyeler.slice(0, 7)) {
    await expect(page.locator(`[data-id="seviye-${l.id}"]`)).toHaveAttribute('data-kilit', 'acik');
    if (!l.sinav) { const next = seviyeler[seviyeler.indexOf(l) + 1]; await expect(page.locator(`[data-id="seviye-${next.id}"]`)).toHaveAttribute('data-kilit', 'sira'); }
    await dok(page, `seviye-${l.id}`); await dok(page, 'gir');
    await oyna(page, l.ilk_oyun);
    await dok(page, 'ileri');
    if (!l.sinav) { await expect(page.locator('[data-id="gir"]')).toBeVisible(); await page.waitForTimeout(500); await dok(page, 'kart-kapat'); }
  }
  await ekran(page, 'kabuk');
  expect((await kayit(page)).lit).toContain(0);
  await dok(page, 'haritaya'); await ekran(page, 'harita');
});

test('kilitler: ücretsiz sürümde 13 seviye oynanır, 36 seviye büyük çağırtır; tam sürümde 49 açık', async ({ page }) => {
  test.setTimeout(150_000);
  await ac(page, { full: false, stars: hepsi, reduce: true });
  let acik = 0, kapali = 0;
  for (const l of seviyeler) {
    await goster(page, { n: 'yol', r: Number(l.id[0]) - 1 });
    const b = page.locator(`[data-id="seviye-${l.id}"]`);
    await expect(b).toHaveAttribute('data-kilit', l.ucretsiz ? 'acik' : 'odeme');
    await dokunulur(page); await b.tap();
    if (l.ucretsiz) { await expect(page.locator('[data-id="gir"]')).toBeVisible(); acik++; } else { await expect(page.locator('[data-id="buyuk-cagir"]')).toBeVisible(); await expect(page.locator('[data-id="gir"]')).toHaveCount(0); kapali++; }
  }
  expect([acik, kapali]).toEqual([13, 36]);
  await page.evaluate(() => { (window as unknown as { __tosbi: { set: (x: object) => void } }).__tosbi.set({ full: true }); });
  for (let r = 0; r < 7; r++) { await goster(page, { n: 'yol', r }); await expect(page.locator('[data-kilit="acik"]')).toHaveCount(7); }
});

test('ikinci yanlıştan sonra ders açılır, sipariş ışıklı ipucuyla döner', async ({ page }) => {
  await ac(page, {}, { n: 'oyun', id: '1-3' });
  await bekle(page, 'siparis', 0); const o = await siparis(page);
  await cevapla(page, o, true); await bekle(page, 'hata', 0); await dok(page, 'tekrar');
  await cevapla(page, o, true); await bekle(page, 'ders', 0);
  for (let i = 0; i < 6 && !(await page.locator('[data-id="ders-bitti"]').count()); i++) await dok(page, 'ders-ileri');
  await dok(page, 'ders-bitti');
  await bekle(page, 'siparis', 0); expect(await siparis(page)).toEqual(o);
  await expect(page.locator('.parla-kutu').first()).toBeVisible();
  await cevapla(page, o); await bekle(page, 'siparis', 1);
});

test('boş onay cevap sayılmaz', async ({ page }) => {
  await ac(page, {}, { n: 'oyun', id: '1-1' });
  await bekle(page, 'siparis', 0);
  await page.locator('[data-id="onay"]').tap({ force: true });
  await page.waitForTimeout(250); await bekle(page, 'siparis', 0);
  expect((await kayit(page)).diags).toHaveLength(0);
});

for (const l of seviyeler.filter((x) => x.sinav)) {
  test(`sınav ${l.id}: üçüncü hatada "Az kaldı", çalışılacak seviye önerilir, yıldız verilmez`, async ({ page }) => {
    await ac(page, { full: true, visited: [0, 1, 2, 3, 4, 5, 6] }, { n: 'oyun', id: l.id });
    for (let i = 0; i < 3; i++) {
      await bekle(page, 'siparis', i); const o = await siparis(page);
      await cevapla(page, o, true);
      if (i < 2) { await bekle(page, 'hata', i); await dok(page, 'tekrar'); await cevapla(page, o); }
    }
    await bekle(page, 'azkaldi');
    expect((await kayit(page)).stars[l.id]).toBeUndefined();
    await dok(page, 'calis');
    await expect(page.locator(`[data-ekran="oyun"][data-seviye^="${l.id[0]}-"]:not([data-seviye="${l.id}"])`)).toBeVisible();
  });
}

test('tekrar oynayış üreteçten gelir ve bitirilebilir; yıldız düşmez', async ({ page }) => {
  test.setTimeout(120_000);
  for (const id of ['1-5', '3-4', '4-6', '6-5', '7-2']) {
    await ac(page, { full: true, stars: { [id]: 3 }, plays: { [id]: 1 } }, { n: 'oyun', id });
    await bekle(page, 'siparis', 0); await cevapla(page, await siparis(page), true); await bekle(page, 'hata', 0); await dok(page, 'tekrar');
    await oyna(page);
    const s = await kayit(page); expect(s.stars[id]).toBe(3); expect(s.plays[id]).toBe(2);
  }
});

test('durdur menüsü: sürdür kaldığı yerden, çık yola döner', async ({ page }) => {
  await ac(page, {}, { n: 'oyun', id: '1-1' });
  await dok(page, 'kasa-elma'); await dok(page, 'durdur'); await dok(page, 'surdur');
  await expect(page.locator('[data-geri="0"]')).toBeVisible();
  await dok(page, 'durdur'); await dok(page, 'cik'); await ekran(page, 'yol');
});

const kapiGec = async (p: Page, yanlis = false) => {
  await ekran(p, 'kapi');
  const u = (await p.locator('[data-id="sayilar"]').getAttribute('data-uclu'))!.split('');
  if (yanlis) {
    for (const n of [...u].reverse()) await dok(p, `rakam-${n}`);
    await expect(p.locator('[data-id="kapi-gec"]')).toBeDisabled();
    const y = (await p.locator('[data-id="sayilar"]').getAttribute('data-uclu'))!; expect(y).not.toBe(u.join(''));
    await kapiGec(p); return;
  }
  for (const n of u) await dok(p, `rakam-${n}`);
  await dok(p, 'kapi-gec');
};
test('günlük süre: sipariş bitince uyku ekranı, büyük 10 dakika ekler, kaldığı yerden sürer', async ({ page }) => {
  await ac(page, { limit: 10 });
  await page.evaluate(() => { const w = (window as unknown as { __tosbi: { set: (x: object) => void; show: (x: object) => void } }).__tosbi, d = new Date(), k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; w.set({ days: { [k]: { s: 599, n: 0 } } }); w.show({ n: 'oyun', id: '1-1' }); });
  await page.waitForTimeout(1300);
  await bekle(page, 'siparis', 0); // süre dolsa da başlanan sipariş bölünmez
  await cevapla(page, await siparis(page));
  await ekran(page, 'uyku'); await dok(page, 'ikinci'); await kapiGec(page, true);
  for (let i = 1; i < 4; i++) { await bekle(page, 'siparis', i); await cevapla(page, await siparis(page)); }
  await bekle(page, 'son'); expect((await kayit(page)).stars['1-1']).toBe(3);
});

test('veli paneli gerçek oyun verisinden beslenir; sıfırlama sorar ve satın almayı korur', async ({ page }) => {
  await ac(page, { full: true, visited: [0] }, { n: 'oyun', id: '1-5' });
  await bekle(page, 'siparis', 0); const o = await siparis(page);
  await cevapla(page, o, true); await bekle(page, 'hata', 0); await dok(page, 'tekrar'); await cevapla(page, o); await bekle(page, 'siparis', 1);
  await goster(page, { n: 'harita' }); await dok(page, 'veli'); await kapiGec(page); await ekran(page, 'veli');
  await expect(page.locator('[data-ekran="veli"]')).toContainText('1 gün');
  await dok(page, 'ayarlar'); await dok(page, 'sifirla'); await dok(page, 'sifirla-hayir');
  expect((await kayit(page)).coins).toBeGreaterThan(0);
  await dok(page, 'sifirla'); await dok(page, 'sifirla-evet');
  await expect.poll(async () => (await kayit(page)).coins).toBe(0);
  expect((await kayit(page)).full).toBe(true);
});

test('dükkânım: altınla süs alınır, yetmezse alınmaz', async ({ page }) => {
  await ac(page, { coins: 100 }, { n: 'dukkanim' });
  await dok(page, 'sus-hali'); await expect(page.locator('[data-id="sus-al"]')).toBeDisabled();
  await dok(page, 'sus-balon'); await dok(page, 'sus-al');
  const s = await kayit(page); expect(s.coins).toBe(20); expect(s.owned).toContain('balon'); expect(s.placed).toContain('balon');
});

test('uçak modu: çevrimdışı oynanır, dışarıya hiç istek gitmez', async ({ page, context }) => {
  const dis: string[] = []; page.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1:5198') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) dis.push(r.url()); });
  await ac(page, { full: true });
  await context.setOffline(true);
  const sonra: string[] = []; page.on('request', (r) => sonra.push(r.url()));
  for (const id of ['1-1', '5-2']) { await goster(page, { n: 'oyun', id }); await oyna(page, seviyeler.find((l) => l.id === id)!.ilk_oyun); }
  await page.evaluate(() => { (window as unknown as { __tosbi: { set: (x: object) => void } }).__tosbi.set({ full: false }); });
  for (const n of ['harita', 'dukkanim', 'veli', 'ayarlar', 'satinal']) { await goster(page, { n }); await ekran(page, n); }
  expect(dis).toEqual([]); // Çevrimdışıyken istenen her dosya uygulama paketinin içinde olmalı.
  expect(sonra.filter((x) => /^http/.test(x)).map((x) => new URL(x).pathname).filter((x) => !existsSync(`dist-test${x}`))).toEqual([]);
});
