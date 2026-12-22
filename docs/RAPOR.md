# Tosbi raporu (22 Aralık 2026)

**Durum:** Uygulama, site ve App Store sayfası hazır; derleme TestFlight'a **henüz yüklenmedi**, çünkü Mac'in imza anahtarı için senin onayını istiyor.

## Bağlantılar
- TestFlight: yüklü derleme yok. Yüklenecek olan: **1.0.0 (1)**. "Ic test" grubu açık ve sen içindesin; derleme gelince kendiliğinden görünür.
- App Store Connect: https://appstoreconnect.apple.com/apps/6850413981/distribution/ios/version/inflight
- Site: https://tosbi.digiones.com (gizlilik: `/tr/privacy/`, destek: `/tr/support/`)

## Testler
Hepsi denetim düzeltmelerinden sonra, son kodla yeniden koşuldu.

| Ne | Sonuç |
|---|---|
| 49 seviye, gerçek dokunuşla baştan sona; ayrıca her siparişte yanlış cevap | 98/98 |
| Akış, kilitler (13 ücretsiz, 36 ücretli), süre sınırı, uçak modu, sahte mağaza | 36/36 |
| Denetimde bulunan kusurların testleri (çift dokunuş, bozuk kayıt, süre, dil kapısı) | 13/13 |
| Birim: 203 sipariş, doğru ve yanlış cevaplar, üreteçler | 268/268 |
| Simülatörde gerçek StoreKit: satın alma, vazgeçme, bekleyen onay, hata, geri yükleme, iade | 6/6 |
| 12 dil x küçük iPhone, büyük iPhone, iPad: taşma ve eksik çeviri | 60/60, 0 hata |
| iPad yatay ve bölünmüş pencere (tr, de, ar) | 27/27 |
| VoiceOver adları, 12 dil | 12/12 |
| TypeScript, lint, Release arşivi | hatasız |
| Destek adresine gerçek posta (`tosbi@kirmaba.resend.app`) | ulaştı |
| Site: 48 sayfa, HTTPS | hepsi 200, dışarıdan da doğrulandı |
| Mağaza sayfası, dosyalarla karşılaştırma (13 yerel, 234 görsel) | 0 fark |

Açılış süresi simülatörde 1,5-2,0 saniye. Uygulama sürecinin ağ bağlantısı yok.

StoreKit testlerinden ikisi (hata, geri yükleme) Mac çok yüklüyken takıldı: simülatörün mağaza hizmeti isteği ödemeye geçirmedi. Simülatör yeniden açılınca altısı da geçti.

## Bağımsız denetim
Uygulamayı yapmamış ayrı bir denetçi 7 kusur buldu, son kontrolde bir tane daha çıktı. Sekizi de düzeltildi:
- Çocuğun hızlı ikinci dokunuşu açıklamayı atlatıyor ya da alttaki seçeneği cevap sayıyordu.
- Günlük süre dolunca "bir daha" düğmesi yeni oyun açabiliyordu.
- Haritadan karakter ekranına, oradan veli kapısı olmadan dil ekranına geçilebiliyordu.
- Bozuk bir kayıt uygulamayı boş ekranda bırakabiliyordu.
- Birkaç yanlış cevapta açıklama çocuğun yaptığı hataya uymuyordu.
- Bazı dillerde ders yazısı ekrandaki sayılara uymuyordu.
- iPad'de satın alma sonrası düğme "telefon" diyordu.
- Mağaza yavaşken kapatılan satın almanın geç gelen sonucu çocuğu oyundan çıkarıyordu.

## 12 dilden örnekler
![12 dilden örnek ekranlar](ornek-ekranlar.jpg)

## App Store sayfasında dolu olanlar
13 yerelde metinler (İspanyolca es-ES ve es-MX), 234 ekran görüntüsü, kategori Eğitim, Kids 6-8, yaş derecesi 4+, gizlilik "Data Not Collected" (yayınlandı), ücretsiz fiyat, 174 ülke (Çin hariç), elle yayın, İngilizce inceleme notu. `tosbi_full`: 4,99 USD, 13 yerelde ad ve açıklama, görsel, inceleme görüntüsü; durumu "Ready to Submit".

**Boş olanlar:** derleme, inceleme iletişim bilgisi (Apple telefonsuz kabul etmiyor), ürünün sürüme bağlanması (bu bölüm derleme gelince açılıyor).

## Neden yükleyemedim
Arşiv sorunsuz oluştu. İmza adımında macOS, "Apple Distribution" anahtarının durduğu `mathkids-build` anahtar zinciri için onay penceresi açtı. `~/.appstoreconnect` içinde bu pencereyi atlatabilecek anahtar ve parola dosyaları var; onlara izin vermediğin için kullanmadım. Apple'ın bulut imzası da denendi, API anahtarının yetkisi yetmedi.

## Bilinen eksikler
- Fiziksel iPhone'da denenmedi; titreşim ve sessiz anahtarı yalnız gerçek cihazda anlaşılır.
- Seslendirme yok (kapsam dışıydı). Altyapı ve `ses/satirlar.csv` (799 cümle x 12 dil) hazır.
- Çeviriler ana dili o dil olan birine okutulmadı. Arapçada özellikle "Kaan" adının yazımı (كاآن) sorulmalı.
- Site güncellemesi elle: Coolify'da `tosbi-site` > Redeploy. Depo gizliye alınırsa Coolify'a erişim tanımlamak gerekir.

## Verdiğim kararlar
Hepsi `docs/KARARLAR.md` içinde. Öne çıkanlar:
- `yula.co` çözülmediği için, zaten sunucuna bakan `tosbi.digiones.com` kullanıldı; DNS'e dokunulmadı.
- Apple hesabında Tosbi için bir imza profili ("Tosbi App Store") ve bir iç test grubu açtım; yeni sertifika ya da API anahtarı açmadım.
- Deneme postası için Resend'de yalnız gönderme yetkili `tosbi-deneme` anahtarını açtım; artık gerekmiyor, silebilirsin. Posta `onlinedershanem.com` üzerinden kendi destek adresine gitti, alan adı ayarına dokunulmadı.
- Gmail adresin herkese açık hiçbir yerde yok; mağazada ve sitede destek adresi yazıyor.

## Senin yapman gerekenler
1. Terminalde şunu çalıştır; imza aracına anahtarı kullanma iznini bir kez verir, sonra yükler, işlenmesini bekler ve derlemeyi sürüme bağlar:
   `(P="$(cat ~/.appstoreconnect/signing/kc.pass)"; K=~/Library/Keychains/mathkids-build.keychain-db; security unlock-keychain -p "$P" "$K" && security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "$P" "$K" >/dev/null && cd ~/Documents/GitHub/math-app-test && scripts/testflight.sh)`
2. `TELEFON="+90 …" node scripts/magaza-yukle.mjs inceleme` komutunu kendi numaranla çalıştır; ad, e-posta ve not da birlikte girilir.
3. Derleme gelince sürüm sayfasında "In-App Purchases and Subscriptions" bölümünden **Tosbi Full Version**'ı seçip kaydet.
4. App Compliance sayfasında AB satıcı (DSA) beyanını ver. Bu beyan olmadan uygulama AB'nin 27 ülkesinde satılmaz.
5. TestFlight'tan telefonuna kurup bir seviye oyna, ses ve titreşimi dinle.
6. Her şey tamamsa sürüm sayfasında **Add for Review**, sonra **Submit for Review** düğmesine bas.
