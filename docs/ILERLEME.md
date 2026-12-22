# İlerleme

| Aşama | Durum | Kanıt |
|---|---|---|
| 0 Kapılar | bitti | Paket kimliği, uygulama kaydı ve `tosbi_full` açıldı; anlaşmalar etkin |
| 1 İskelet ve Manav | bitti | Tarayıcıda baştan sona oynanıyor |
| 2 49 seviye ve bütün ekranlar | bitti | 98 dokunma testi: her seviye hatasız ve her siparişte yanlışla oynandı |
| 3 Ödeme ve veli | bitti | 12 sahte mağaza testi; simülatörde gerçek StoreKit ile satın alma, vazgeçme, bekleyen onay, hata, geri yükleme, iade: 6/6 |
| 4 12 dil | bitti | 12 dil x 3 boy x bütün ekranlar: taşma ve eksik çeviri 0; Arapça 91 ekrana gözle bakıldı, iki kusur düzeltildi; mağaza ve site metinleri 12 dilde |
| 5 Cila | sesler üretildi | |
| 6 Site | | |
| 7 TestFlight | | |
| 8 Mağaza sayfası | | |
| 9 Bağımsız denetim | | |

## Test komutları
- `npm run tip`, `npm run lint`
- `npm test`: 203 sipariş ve 42 üretecin 5.000'er denemesi
- `npm run test:e2e`: gerçek dokunuşlarla 49 seviye, akış, kilitler, ödeme, süre sınırı, uçak modu
- `npx playwright test tests/e2e/dil.spec.ts`: 12 dilde taşma (`DILLER=tr,de` ile daralt, `KARE=1` ile görüntü al)
- `scripts/ios-test.sh <simülatör> <test…>`: gerçek StoreKit testleri (önce `build-for-testing`, sonra `scripts/ios-test-kosucu.py`)
- `node scripts/karsilastir.mjs`: ekranları tasarımla yan yana koyar (`cikti/`)
- `node scripts/magaza-denetle.mjs`: mağaza ve site metinlerinin sınırları
- `node scripts/magaza-gorsel.mjs`: 13 mağaza dilinin görselleri (`cikti/magaza/`)
- `node scripts/site-uret.mjs`: siteyi `site/public` içine üretir
