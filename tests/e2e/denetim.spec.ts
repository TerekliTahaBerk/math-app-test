import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ac, bekle, cevapla, dok, dogruCevap, dokunulur, goster, kayit, siparis } from './oyuncu';
/* eslint-disable @typescript-eslint/no-explicit-any */
/** Bağımsız denetimde bulunan kusurlar; her biri bir daha çıkmasın diye burada. */
const ekran = (p: Page, n: string) => expect(p.locator(`[data-ekran="${n}"]`).first()).toBeVisible();
/** Aynı noktaya art arda iki gerçek dokunuş. */
const cift = async (p: Page, id: string, ara: number) => {
  const b = p.locator(`[data-id="${id}"]`).first(); await b.waitFor(); await dokunulur(p);
  const k = (await b.boundingBox())!, x = k.x + k.width / 2, y = k.y + k.height / 2;
  await p.touchscreen.tap(x, y); await p.waitForTimeout(ara); await p.touchscreen.tap(x, y);
};
const gun = (p: Page, s: number, limit: number) => p.evaluate(([sn, l]) => { const d = new Date(), k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; (window as any).__tosbi.set({ limit: l, extra: { d: '', m: 0 }, days: { [k]: { s: sn, n: 1 } } }); }, [s, limit] as const);
const yanlisSecim = async (p: Page) => { const c = dogruCevap(await siparis(p)), ids = await p.locator('[data-id^="secim-"]').evaluateAll((e) => e.map((x) => x.getAttribute('data-id')!)); return ids.filter((x) => x !== `secim-${c}`); };

for (const ara of [60, 120, 200, 250]) {
  test(`çift dokunuş ${ara} ms: açıklama, ders ve yeni sipariş atlanmaz`, async ({ page: p }) => {
    await ac(p, { full: true, visited: [0], reduce: true }, { n: 'oyun', id: '1-6' });
    await bekle(p, 'siparis', 0);
    // Yanlış seçeneklerin her biri: hangisi alttaki düğmeye denk gelirse gelsin açıklama ekranda kalır.
    const [a, b] = await yanlisSecim(p);
    await cift(p, a, ara); await p.waitForTimeout(500); await bekle(p, 'hata', 0);
    // "Tekrar dene" çift dokunulunca alttaki seçenek cevap sayılmaz.
    await cift(p, 'tekrar', ara); await p.waitForTimeout(500); await bekle(p, 'siparis', 0);
    await expect(p.locator('[data-ekran="oyun"]')).toHaveAttribute('data-hata', '1');
    // İkinci yanlış dersi açar; ders adımı ve dersin sonu da tek tek geçilir.
    await cift(p, b, ara); await p.waitForTimeout(500); await bekle(p, 'ders', 0);
    await expect(p.locator('[data-id="ders-ileri"]')).toBeVisible();
    await cift(p, 'ders-ileri', ara); await p.waitForTimeout(500); await bekle(p, 'ders', 0);
    await cift(p, 'ders-bitti', ara); await p.waitForTimeout(500); await bekle(p, 'siparis', 0);
    await expect(p.locator('[data-ekran="oyun"]')).toHaveAttribute('data-hata', '2');
  });
  test(`çift dokunuş ${ara} ms: tezgâhta onay, duraklatma, yol kartı ve süs alımı`, async ({ page: p }) => {
    await ac(p, { full: true, visited: [0], reduce: true }, { n: 'oyun', id: '1-1' });
    await bekle(p, 'siparis', 0); const o = await siparis(p);
    await dok(p, `kasa-${o.nesne}`, o.adet + 1); await cift(p, 'onay', ara); await p.waitForTimeout(500); await bekle(p, 'hata', 0);
    await dok(p, 'tekrar'); await dok(p, `kasa-${o.nesne}`, o.adet + 1);
    await dok(p, 'durdur'); await cift(p, 'surdur', ara); await p.waitForTimeout(500);
    await expect(p.locator('[data-ekran="oyun"]')).toHaveAttribute('data-hata', '1'); await bekle(p, 'siparis', 0);
    // Yolda "oyna" kartı açar; ikinci dokunuş seviyeye girmez.
    await goster(p, { n: 'yol', r: 0 }); await cift(p, 'yol-oyna', ara); await p.waitForTimeout(500); await ekran(p, 'yol'); await expect(p.locator('[data-id="gir"]')).toBeVisible();
    // Alınan süs yerinde kalır, altın bir kez düşer.
    await p.evaluate(() => (window as any).__tosbi.set({ coins: 100 })); await goster(p, { n: 'dukkanim' });
    await dok(p, 'sus-balon'); await cift(p, 'sus-al', ara); await p.waitForTimeout(500);
    const s = await kayit(p); expect(s.coins).toBe(20); expect(s.placed).toContain('balon');
    // Sonradan kaldırıp yeniden koymak tek dokunuşla çalışır.
    await dok(p, 'sus-al'); expect((await kayit(p)).placed).not.toContain('balon'); await dok(p, 'sus-al'); expect((await kayit(p)).placed).toContain('balon');
  });
}

test('günlük süre dolunca hiçbir düğme yeni oyun açmaz: ileri, bir daha, çalış, yeniden, devam', async ({ page: p }) => {
  test.setTimeout(150_000);
  const hepsi = { full: true, visited: [0, 1, 2, 3, 4, 5, 6], reduce: true };
  for (const id of ['bir-daha', 'ileri']) {
    await ac(p, { ...hepsi, limit: 0 }, { n: 'oyun', id: '1-1' });
    for (let i = 0; i < 4; i++) { await bekle(p, 'siparis', i); await cevapla(p, await siparis(p)); }
    await bekle(p, 'son'); await gun(p, 600, 10); await dok(p, id);
    if (id === 'ileri') { await ekran(p, 'yol'); await dok(p, 'gir'); }
    await ekran(p, 'uyku'); await expect(p.locator('[data-ekran="oyun"]')).toHaveCount(0);
  }
  for (const id of ['calis', 'yeniden']) {
    await ac(p, { ...hepsi, limit: 0 }, { n: 'oyun', id: '1-7' });
    for (let i = 0; i < 3; i++) { await bekle(p, 'siparis', i); const o = await siparis(p); await cevapla(p, o, true); if (i < 2) { await dok(p, 'tekrar'); await cevapla(p, o); } }
    await bekle(p, 'azkaldi'); await gun(p, 600, 10); await dok(p, id);
    await ekran(p, 'uyku'); await expect(p.locator('[data-ekran="oyun"]')).toHaveCount(0);
  }
  // Süre varken aynı düğmeler oyunu açar.
  await ac(p, { ...hepsi, limit: 0 }, { n: 'oyun', id: '1-7' });
  for (let i = 0; i < 3; i++) { await bekle(p, 'siparis', i); const o = await siparis(p); await cevapla(p, o, true); if (i < 2) { await dok(p, 'tekrar'); await cevapla(p, o); } }
  await bekle(p, 'azkaldi'); await gun(p, 60, 10); await dok(p, 'yeniden'); await bekle(p, 'siparis', 0);
});

test('dil haritadan değiştirilemez: karakter ekranının geri düğmesi haritaya döner', async ({ page: p }) => {
  await ac(p, {}, { n: 'harita' });
  await dok(p, 'kim'); await ekran(p, 'karakter'); await dok(p, 'geri'); await ekran(p, 'harita');
  await expect(p.locator('[data-ekran="dil"]')).toHaveCount(0);
  // İlk açılışta geri hâlâ dile döner.
  await ac(p, { whoChosen: false }, { n: 'karakter' }); await dok(p, 'geri'); await ekran(p, 'dil');
});

const SAGLAM = { v: 1, lang: 'tr', langChosen: true, arabDigits: false, who: 'ada', whoChosen: true, storySeen: true, stars: { '1-1': 3, '1-2': 2 }, plays: { '1-1': 1 }, coins: 90, owned: ['kedi', 'saksi', 'balon'], placed: ['kedi', 'balon'], visited: [0], lit: [], sfx: true, haptics: true, reduce: true, limit: 0, days: {}, extra: { d: '', m: 0 }, diags: [], full: false };
const BOZUK: Record<string, unknown> = { stars: null, plays: 'x', coins: 'çok', owned: null, placed: 7, visited: { a: 1 }, lit: null, days: null, extra: null, diags: [null, { d: 1 }, { d: '2026-01-01', id: 'yok' }], who: 'kimse', lang: 'xx', limit: 'NaN', full: 'evet', sfx: null, arabDigits: 3 };
test('bozuk kayıt: her alan tek tek ve hepsi birden bozulunca uygulama açılır, sağlam ilerleme kalır', async ({ page: p }) => {
  test.setTimeout(150_000);
  const hata: string[] = []; p.on('pageerror', (e) => hata.push(e.message));
  await p.goto('/'); await p.waitForFunction(() => !!(window as any).__tosbi);
  const dene = async (k: object) => {
    await p.evaluate((x) => { localStorage.setItem('CapacitorStorage.tosbi.kayit', JSON.stringify(x)); }, k); await p.reload();
    await ekran(p, 'acilis'); await expect(p.locator('[data-id="oyna"]')).toBeVisible();
    for (const n of ['harita', 'dukkanim', 'veli', 'ayarlar']) { await goster(p, { n }); await ekran(p, n); }
    return kayit(p);
  };
  for (const [k, x] of Object.entries(BOZUK)) { const s = await dene({ ...SAGLAM, [k]: x }); if (k !== 'stars') expect(s.stars, k).toEqual(SAGLAM.stars); if (k !== 'coins') expect(s.coins, k).toBe(90); expect(s.full, k).toBe(false); }
  await dene({ ...SAGLAM, ...BOZUK });
  expect(await dene(SAGLAM)).toMatchObject(SAGLAM);
  expect(hata).toEqual([]);
});

test('çizilemeyen ekran boş kalmaz: Tosbi ve haritaya dönüş düğmesi görünür', async ({ page: p }) => {
  await ac(p, { coins: 30 }, { n: 'yol', r: 99 });
  await ekran(p, 'kalkan'); await dok(p, 'kalkan-harita'); await ekran(p, 'harita');
  expect((await kayit(p)).coins).toBe(30);
});

test('satın alma sonrası yazı: iPad’de "iPad", iPhone’da "telefon"', async ({ page: p }) => {
  await ac(p, { full: true, who: 'ada' }, { n: 'oldu' }); await expect(p.locator('[data-id="cocuga-ver"]')).toContainText('Telefonu Ada’ya ver');
  await p.setViewportSize({ width: 1032, height: 1376 }); await goster(p, { n: 'oldu' }); await expect(p.locator('[data-id="cocuga-ver"]')).toContainText('iPad’i Ada’ya ver');
});
