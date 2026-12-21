# İlerleme

| Aşama | Durum | Kanıt |
|---|---|---|
| 0 Kapılar | bitti | Paket kimliği, uygulama kaydı ve `tosbi_full` açıldı; anlaşmalar etkin |
| 1 İskelet ve Manav | bitti | Tarayıcıda baştan sona oynanıyor |
| 2 49 seviye ve bütün ekranlar | bitti | 98 dokunma testi: her seviye hatasız ve her siparişte yanlışla oynandı |
| 3 Ödeme ve veli | web tarafı bitti | 10 sahte mağaza testi; simülatörde StoreKit denemesi sırada |
| 4 12 dil | sırada | |
| 5 Cila | sesler üretildi | |
| 6 Site | | |
| 7 TestFlight | | |
| 8 Mağaza sayfası | | |
| 9 Bağımsız denetim | | |

## Test komutları
- `npm run tip`, `npm run lint`
- `npm test`: 203 sipariş ve 42 üretecin 5.000'er denemesi
- `npm run test:e2e`: gerçek dokunuşlarla 49 seviye, akış, kilitler, ödeme, süre sınırı, uçak modu
- `node scripts/karsilastir.mjs`: ekranları tasarımla yan yana koyar (`cikti/`)
