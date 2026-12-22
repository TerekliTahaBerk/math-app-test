# İlerleme

| Aşama | Durum | Kanıt |
|---|---|---|
| 0 Kapılar | bitti | Paket kimliği, uygulama kaydı ve `tosbi_full` açıldı; anlaşmalar etkin |
| 1 İskelet ve Manav | bitti | Tarayıcıda baştan sona oynanıyor |
| 2 49 seviye ve bütün ekranlar | bitti | 98 dokunma testi: her seviye hatasız ve her siparişte yanlışla oynandı |
| 3 Ödeme ve veli | bitti | 18 sahte mağaza testi; simülatörde gerçek StoreKit ile satın alma, vazgeçme, bekleyen onay, hata, geri yükleme, iade: 6/6 |
| 4 12 dil | bitti | 12 dil x 3 boy x bütün ekranlar: taşma ve eksik çeviri 0; Arapça 91 ekrana gözle bakıldı, iki kusur düzeltildi; mağaza ve site metinleri 12 dilde |
| 5 Cila | bitti | VoiceOver adları 12 dilde (12 test), iPad yatay/bölünmüş 9 pencere x 3 dil (27 test), açılış 1,5-2,0 sn (Debug, simülatör), uygulama sürecinin ağ bağlantısı yok, `ses/satirlar.csv` 799 cümle x 12 dil |
| 6 Site | bitti | https://tosbi.digiones.com : 48 sayfa 200, HTTPS dışarıdan doğrulandı |
| 7 TestFlight | bitti | 1.0.0 (2) yüklendi, VALID, iç test grubunda yayında ve sürüme bağlı |
| 8 Mağaza sayfası | gönderildi | 1.0.0 (1) için Apple dört gizlilik sorusu sordu (22 Aralık 10.05), yanıt 10.46'da gitti; 1.0.0 (2) ve `tosbi_full` aynı akşam yeniden gönderildi, WAITING_FOR_REVIEW; AB beyanı verildi, 174 ülke hazır |
| 9 Bağımsız denetim | bitti | Denetçinin bulduğu 7 kusur ve son kontrolde çıkan 1 kusur düzeltildi, her biri için test yazıldı; bütün testler son kodla yeniden koşuldu (246 dokunma testi, 268 birim testi) |
| 10 Derleme 2 | yüklendi, incelemede | İlk gönderimden sonra bulunan 6 kusur düzeltildi, her biri için önce düşen test yazıldı; 258 dokunma testi, 287 birim testi; simülatörde zorla kapatıp açma denendi; gerçek StoreKit testleri 6/6 |

## Test komutları
- `npm run tip`, `npm run lint`
- `npm test`: 203 sipariş ve 42 üretecin 5.000'er denemesi
- `npm run test:e2e`: gerçek dokunuşlarla 49 seviye, akış, kilitler, ödeme, süre sınırı, uçak modu
- `npx playwright test tests/e2e/dil.spec.ts`: 12 dilde taşma (`DILLER=tr,de` ile daralt, `KARE=1` ile görüntü al)
- `npx playwright test tests/e2e/denetim.spec.ts`: çift dokunuş, süre sınırı, dil kapısı, bozuk kayıt, kurtarma ekranı
- `npx playwright test tests/e2e/kusur.spec.ts tests/e2e/dugme.spec.ts`: yarıda kalan seviye, süslerin görünürlüğü, ikinci sayfa, düğme renkleri ve fiyat satırı
- `npx playwright test tests/e2e/pencere.spec.ts tests/e2e/erisim.spec.ts`: iPad pencereleri ve VoiceOver adları
- `node scripts/ses-satirlari.mjs`: seslendirilecek cümleleri uygulamanın kodundan üretir
- `python3 scripts/ios-acilis.py <Tosbi.app> <ad=simülatör>`: açılış süresi ve ağ bağlantısı
- `scripts/ios-test.sh <simülatör> <test…>`: gerçek StoreKit testleri (önce `build-for-testing`, sonra `scripts/ios-test-kosucu.py`)
- `node scripts/karsilastir.mjs`: ekranları tasarımla yan yana koyar (`cikti/`)
- `node scripts/magaza-denetle.mjs`: mağaza ve site metinlerinin sınırları
- `node scripts/magaza-gorsel.mjs`: 13 mağaza dilinin görselleri (`cikti/magaza/`)
- `node scripts/site-uret.mjs`: siteyi `site/public` içine üretir
- `scripts/testflight.sh`: arşivler, yükler, işlenmesini bekler, sürüme bağlar
- `node scripts/magaza-yukle.mjs <adım>`: App Store sayfasını doldurur; `node scripts/magaza-dogrula.mjs`: geri okuyup karşılaştırır
