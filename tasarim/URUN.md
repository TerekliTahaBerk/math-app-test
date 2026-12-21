# Tosbi: ürün tanımı

6-8 yaş için matematik oyunu. Tosbi dev bir kaplumbağa, sırtında yedi dükkânlı bir kasaba var. Çocuk dükkânı işletir; her müşterinin siparişi bir matematik sorusudur.

## Kaynaklar ve öncelik
1. `seviyeler.json`: 49 seviyenin soruları, cevapları, püf noktaları, yakalanan hataları, tekrar üreteçleri ve ücretsiz/ücretli bilgisi. Sayılarda tek doğru kaynak budur.
2. Bu dosya: davranış kuralları.
3. `ekranlar/`: her ekranın görüntüsü. `ekranlar/LISTE.md` hangi dosyanın hangi ekran olduğunu söyler. Görünümde esas budur.
4. `kaynak/*.js`: görüntüleri üreten çizim kütüphanesi. Bütün karakterler, binalar, nesneler, düğmeler ve ekranlar SVG + satır içi CSS olarak burada. `node kaynak/goruntu.mjs` hepsini görüntüye çevirir.

`kaynak` haritası: `art.js` renkler, karakterler, binalar, nesneler. `ui.js` düğme, altıgen, hap, balon, başlık. `flow.js` açılış, harita, seviye kartı, dükkân, görev, ders, hata, doğru, kabuk, dükkânım. `levels.js` 49 seviye ekranı ve tezgâh parçaları (kutu, para, koli, tabak, pizza, saat, raf, kalıp, fiş). `parent.js` veli kapısı, veli paneli, ayarlar. `pay.js` bölge yolları ve ödeme ekranları. `fx.js` efekt süreleri. `icons.js` ikon ve 47 simge. `store.js` mağaza görselleri ve dört dildeki örnek ekranlar. `texts.js` mağaza yazıları.

## Ekran akışı
Hikâye (3 kare, dokununca geçilir, yalnız ilk açılış) → Açılış (`Main`) → Dil → Karakter → Dünya haritası (`Harita`) → Bölge yolu (`Yol-1..7`) → Seviye kartı (`Seviye`) → Dükkân sahnesi (`Dukkan`, bölgeye ilk girişte) → Görev (`S{bölge}-{seviye}`) → Doğru / Hata → seviye sonu (`Dogru`, yıldızlar) → usta sınavı geçilince `Kabuk` → harita.
Haritadan: Dükkânım (`Dukkanim`) ve Veli (`VeliKapisi` → `Veli` → `Ayarlar`).
Ödeme: `Ucretsiz-harita` → `Kilitli-yol` → `Buyuk-cagir` → `Kapi-odeme` → `Satinal` → `Satinal-oldu`, ayrıca `Satinal-bekliyor`, `Satinal-olmadi`, `Geri-yukle`, `Manav-bitti`, `Veli-ucretsiz`.

## Oyun kuralları
- Her seviyede 4 müşteri, usta sınavında 5. Üst çubuktaki yüzler sırayı gösterir.
- İlk oynayışta `ilk_oyun` siparişleri sırasıyla gelir. Tekrar oynayışta `tekrar_uretec` aralığından yeni sipariş üretilir; aynı seviyede iki sipariş aynı olmaz.
- Bir şey koymadan onay düğmesi çalışmaz; boş denemek hata sayılmaz.
- Doğru: 900 ms kutlama, 5 altın, sıradaki müşteri.
- İlk yanlış: `Hata` ekranı. Çocuğun verdiği ile istenen yan yana görünür, Tosbi nedeni tek cümleyle söyler. "Tekrar dene" aynı siparişe döner.
- Aynı siparişte ikinci yanlış: Tosbi çözümü adım adım gösterir (`Ders` düzeni, 2-3 adım), sonra sipariş ipucu parlayarak yeniden gelir.
- "Yanlış" kelimesi, kırmızı çarpı, can ve süre baskısı yok.
- Yıldız: 0 hata 3, 1-2 hata 2, 3 ve üstü 1. Normal seviye her durumda geçilir.
- Usta sınavı: en fazla 2 hata. 0 hata 3 yıldız, 1 hata 2, 2 hata 1. Üçüncü hatada sınav biter; "Az kaldı" ekranı (Hata düzeninden türet) en çok hata yapılan seviyeyi çalışmayı önerir.
- Seviye geçilince sıradaki açılır. Yedi bölgenin ilk seviyesi baştan açıktır.
- Seçmeli sorularda üç seçenek: doğru cevap, `yakalanan_hata`nın vereceği cevap, yakın bir sayı. Üçü farklı olur, yerleri karışır.
- Altınla Dükkânım'da süs alınır (Kedi ve Saksı başta var; Balon 80, Lamba 60, Tabela 120, Halı 150). Gerçek parayla altın satılmaz.

### Sipariş türleri
| tip | Çocuk ne yapar | Doğru sayılma |
|---|---|---|
| say_ver, topla | Kasadan meyveye dokunup kutuya koyar, kutudakine dokunup geri alır | Her meyvenin adedi tutar |
| ona_tamamla | Eksik kutuları doldurur | Konan = 10 − var |
| topla_sor, koli_sor, tabakta_kac, artan, para_ustu_sor, saat_sonra_sor, denk_sor, kose_say, sayi_dizisi, oruntu, kalan_kesir | Üç seçenekten birine dokunur | cevap |
| para_ustu | 1, 5 ve 10'luk paralarla para üstü verir (verilen 10 ise 10'luk görünmez) | Toplam = cevap |
| koli_diz | "Bir sıra diz" ve "Sırayı al" | Sıra sayısı = sira |
| paylastir | "Her tabağa 1" ve "Geri al" | Hepsi dağıldı ve tabaklar eşit |
| dilim_ver, denk_ver | Dilimlere dokunur | Seçilen dilim = cevap |
| buyuk_kesir | İki kesirden büyüğüne dokunur | cevap |
| saat_kur, saat_sonra_kur | Kısa ve uzun kolu +/− ile çevirir (uzun kol 5 dakika). Kolu sürüklemek de çalışır | Saat ve dakika tutar |

Tabak çizimi `plate()` 5'e kadar; 6 ve 7 kurabiye için yerleşim ekle.

### Hata teşhisi
Cevap yanlışsa önce seviyenin `yakalanan_hata`sına uyuyor mu diye bak (örnekler: 8+5 için 3 → onluğu unuttu; para üstü = fiyat → fiyatı geri verdi; satır + sütun → çarpmak yerine topladı; 3/4 için 1 dilim → kalanı verdi; 7:30'da kısa kol tam 7'de → buçukta kol ortada olmalı). Uyuyorsa o hatanın cümlesi, uymuyorsa "bir fazla", "bir eksik" ya da türün genel cümlesi gösterilir. Her teşhisin bir kimliği vardır ve veli panelinde sayılır.

## Ödeme
- `tosbi_full`: tek seferlik, tüketilmeyen ürün. Abonelik ve reklam yok.
- Ücretsiz 13 seviye: Manav'ın 7'si ve diğer 6 bölgenin ilk seviyesi. Ücretli 36.
- Çocuk ekranında fiyat, "satın al" ya da dış bağlantı yok. Kapalı yola gelince Tosbi "Telefonu bir büyüğüne ver" der; çocuk isterse başka bölgede devam eder.
- Fiyat App Store'dan okunur, koda yazılmaz. Mağazaya ulaşılamazsa fiyatsız bir "tekrar dene" durumu gösterilir.
- Durumlar: başarılı, aile onayı bekliyor (sonradan gelirse kendiliğinden açılır), iptal (sessizce geri dön), başarısız, geri yükleme bulundu / bulunamadı, iade edilince kilitlenir.
- "Satın alımı geri yükle" satın alma ekranında ve Ayarlar'da.

## Veli tarafı
- Kapı: rastgele üç rakam o dilde yazıyla sorulur, sırayla dokunulur. Yanlışta yeni üçlü gelir. Ayarlar, satın alma ve bütün dış bağlantılar kapının arkasında.
- Panel gerçek veriden: son 7 günün oynanan günü ve dakikası, bölge başına geçilen seviye, son 7 günde en sık görülen teşhis ve ona uygun "Evde 3 dakika" etkinliği. Veri yoksa boş durum metni göster, örnek veri gösterme.
- Ayarlar: dil, rakam biçimi (123 / ١٢٣), efekt sesleri, titreşim, hareketi azalt, günlük oyun süresi (kapalı, 10, 20, 30, 45 dakika; başlangıçta kapalı), geri yükle, ilerlemeyi sıfırla (onaylı), destek, gizlilik, kullanım şartları.
- Süre dolunca oynanan sipariş biter, sonra "Bugünlük bu kadar, Tosbi uyuyor" ekranı gelir (`Satinal-bekliyor` düzeninden türet). Veli kapısından 10 dakika eklenebilir.

## Veri ve gizlilik
Hesap, sunucu, analiz, reklam ve hata raporlama yok. İlerleme yalnız cihazda, sürümlü tek bir JSON olarak saklanır. Uygulama, App Store satın alma çağrıları ve velinin kapıdan sonra açtığı bağlantılar dışında ağa çıkmaz.

## Diller
**Zorunlu 12:** Türkçe, İngilizce, İspanyolca, Arapça, Fransızca, Almanca, İtalyanca, Portekizce (Brezilya), Felemenkçe, Lehçe, Endonezce, Vietnamca. Tasarımın iki yazı tipi (Lalezar, Baloo Bhaijaan 2) bu dillerin hepsini kapsar.
**Zaman kalırsa 4:** Rusça, Hintçe, Japonca, Korece. Bunlar için lisansı uygun, yuvarlak hatlı ayrı bir yazı tipi gerekir.
- Kodda sabit metin yok. Her metin anahtarla gelir, çoğullar ICU kurallarıyla yazılır.
- Kelime kelime çevirme. O dilde bir ilkokul öğretmeni çocuğa nasıl söylerse öyle yaz. Kesir adları ("dörtte üç"), saat söyleyişi ("çeyrek kala") ve rakam adları her dilde doğal olsun.
- İspanyolca bölgesiz olsun: "mates", "peque" gibi yalnız İspanya'da kullanılan kelimeler yerine "matemáticas", "tu hijo o hija".
- Para birimi yalnız Türkçede "lira". Diğer dillerde yerel para adı kullanma, "altın para" (coins) de.
- Karakter adları aynı kalır; Arapçada Arap harfleriyle yazılır (Zeynep → زينب).
- Arapça: bütün düzen, harita ve işlem sağdan sola; rakamlar başlangıçta ١٢٣. İşlemleri tek metin olarak değil, sırası belli parçalar olarak diz ki iki yönlü yazı sırayı bozmasın. Saat yönü ve pizza değişmez. Yalnız geri, ileri ve geri al okları aynalanır. Örnekler: `ekranlar/4_dil`.
- Almanca ve Lehçe gibi uzun dillerde taşma olmasın: metin alanı yüzde 35 payla tasarlanır, sığmazsa yazı en fazla yüzde 20 küçülür, sonra alt satıra geçer.
- Dil seçimi ızgarası 12-16 dil için kaydırılabilir olur. İlk açılışta cihazın dili seçili gelir.

## Ses, titreşim, hareket
- Seslendirme sonra gelecek. `VOICE_ENABLED=false`; "Sesli anlatım", "Sesli dinle" ve "Müzik" düğmeleri bu bayrak kapalıyken hiç görünmez. Seslendirilecek bütün cümleleri `ses/satirlar.csv` olarak çıkar (anahtar, ekran, 12 dilde metin) ve `ses/<dil>/<anahtar>.m4a` dosyaları gelince kendiliğinden çalan oynatıcıyı hazırla.
- Efekt seslerini bir betikle kendin üret (telifli dosya indirme): tahta tık, meyvede yükselen nota, üç notalık zil, altın tıkı, büyüyen akor, yumuşak "hımm", geçiş rüzgârı. Sessiz anahtarına uyar.
- Süreler ve titreşimler `ekranlar/5_efekt` ve `kaynak/fx.js` içinde yazıyor.
- "Hareketi azalt" ve sistemin aynı ayarı büyük hareketleri kapatır.

## Ekran boyları
Tasarım 390 x 844 bir sahnedir. Sahne ekrana sığacak kadar ölçeklenir, zemin (deniz, dükkân, saçak, tezgâh) kenarlara kadar uzar. Çentik ve alt çizgi payı korunur. iPhone'un en küçüğünden iPad 13 inçe, iPad'de yatay ve bölünmüş pencereye kadar hiçbir düğme kesilmez. iPhone yalnız dikey.
Dokunma alanı en az 44 pt, çocuk ekranında en az 56 pt. VoiceOver etiketleri seçili dilde.
