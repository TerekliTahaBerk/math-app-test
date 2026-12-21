import { expect, test } from '@playwright/test';
import { ac, bekle, cevapla, dok, kayit, oyna, seviyeler, siparis } from './oyuncu';

for (const l of seviyeler) {
  test(`${l.id} ${l.ad}: hatasız oynanır, 3 yıldız`, async ({ page }) => {
    await ac(page, { full: true }, { n: 'oyun', id: l.id });
    await oyna(page, l.ilk_oyun);
    await expect(page.locator('[data-yildiz="3"]')).toBeVisible();
    const s = await kayit(page);
    expect(s.stars[l.id]).toBe(3); expect(s.plays[l.id]).toBe(1); expect(s.coins).toBe(5 * l.ilk_oyun.length); expect(s.diags).toHaveLength(0);
  });
  // Her siparişe önce yanlış, sonra doğru cevap. Sınavda en fazla 2 hata olduğundan siparişler turlara bölünür.
  const turlar = l.sinav ? [[0, 1], [2, 3], [4]] : [[0, 1, 2, 3]];
  test(`${l.id} ${l.ad}: her siparişte yanlış cevap yakalanır`, async ({ page }) => {
    for (const tur of turlar) {
      await ac(page, { full: true, plays: {}, diags: [] }, { n: 'oyun', id: l.id });
      for (let i = 0; i < l.ilk_oyun.length; i++) {
        await bekle(page, 'siparis', i);
        const o = await siparis(page);
        expect(o).toEqual(l.ilk_oyun[i]);
        if (tur.includes(i)) {
          await cevapla(page, o, true);
          await bekle(page, 'hata', i);
          await expect(page.locator('[data-id="tekrar"]')).toBeVisible();
          await dok(page, 'tekrar');
          await bekle(page, 'siparis', i);
          expect(await siparis(page)).toEqual(o);
        }
        await cevapla(page, o);
      }
      await bekle(page, 'son');
      const n = tur.length, s = await kayit(page);
      await expect(page.locator(`[data-yildiz="${l.sinav ? 3 - n : n > 2 ? 1 : 2}"]`)).toBeVisible();
      expect(s.diags).toHaveLength(n);
    }
  });
}
