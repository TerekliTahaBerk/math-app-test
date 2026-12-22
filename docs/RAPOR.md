# Tosbi raporu (22 Aralık 2026)

**Durum:** Tosbi 1.0.0 (2) ve `tosbi_full` ürünü 22 Aralık 2026'da Apple incelemesinde sırada (Waiting for Review). İlk gönderimde (09.04, derleme 1) Apple yalnız çocuk kategorisi için dört gizlilik sorusu sordu, hata bildirmedi. Sorular 10.46'da yanıtlandı; düzeltilmiş derleme 2 aynı akşam yüklenip yeniden gönderildi.

## Bağlantılar
- TestFlight: **1.0.0, derleme 2** (22 Aralık 2026'da işlendi, 22 Mart 2027'ye kadar geçerli). "Ic test" grubunda yayında. Telefonunda derleme 1 kuruluydu; TestFlight'tan güncelle.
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

StoreKit testleri Mac çok yüklüyken düşebiliyor: simülatörün mağaza hizmeti zaman aşımına uğruyor, uygulama o sırada doğru biçimde "mağaza bekleniyor" diyor. Derleme 2 öncesinde de ilk koşuda beşi böyle düştü; Mac sakinleşince aynı derlemede altısı da geçti.

## Derleme 2'de düzelenler
Bunlar ilk gönderimden sonra yapıldı ve incelemedeki 1.0.0 (2) içinde var.
- Uygulama seviye ortasında kapanınca çocuk kaldığı siparişten sürüyor.
- Bütün bölgeler bitince "Devam et" yıldızı eksik seviyeye götürüyor.
- Dükkânım'daki halı bütünüyle görünüyor.
- "Dükkândan kaldır" ve duraklatmadaki "Haritaya dön" düğmeleri beyaz panelde seçiliyor.
- Artan altın için ikinci sayfada altı yeni süs var (12 dilde).
- Süs alma düğmesinde sayı ile para adı artık ayrı satırlara düşmüyor.
- Simülatörde (iOS 26.5) denendi: eski kayıt yeni sürümde açıldı, seviye ortasında zorla kapatılan uygulama aynı siparişten sürdü.

Testler bu kodla: 258 dokunma, 287 birim, 6 gerçek StoreKit, 0 hata.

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

**Boş olan yok.** İnceleme iletişim bilgisi girildi, AB (DSA) beyanını kullanıcı verdi (22 Aralık 2026, Active). `tosbi_full` sürümle aynı gönderimde. 174 ülke satışa hazır, yalnız Çin kapalı.

## İmza nasıl yapıldı
`mathkids-build` anahtar zincirinin parolası bilinmediği için, senin izninle `~/.appstoreconnect/signing/dist.key` ile geçici bir zincir kuruldu ve yükleme bitince kaldırıldı. Yeni sertifika açılmadı. Derleme 2 de senin ikinci izninle aynı yolla imzalandı, geçici zincir yine kaldırıldı. Sonraki yüklemede de aynı yol ve yeni izin gerekir. Nisan 2027'den sonraki yüklemeler Xcode 27 istiyor.

## Bilinen eksikler
- Fiziksel iPhone'da denenmedi; titreşim ve sessiz anahtarı yalnız gerçek cihazda anlaşılır. iOS 27'de de denenmedi, simülatör testleri iOS 26.5'te yapıldı.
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
1. TestFlight'taki Tosbi'de birkaç seviye oyna; sesi, titreşimi, sessiz tuşunu ve satın alma ekranını dene. Bir sorun görürsen gönderim App Review sayfasından geri çekilebilir.
2. Apple onaylayınca sürüm sayfasında **Release This Version** de. Yayın ayarı elle; sen basmadan uygulama mağazada görünmez.
