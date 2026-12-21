# Görev: Tosbi'yi sıfırdan yap ve App Store'a gönderilmeye hazır hale getir

Bu depo boş. Bitmiş tasarım, seviye verisi ve ikonlar tasarım dosyasında; onları `tasarim/` klasörüne kaydettin. Senden istenen: iPhone ve iPad'de çalışan, 12 dilli, tek seferlik satın alımı olan bitmiş bir uygulama; TestFlight'a yüklenmiş bir sürüm; App Store Connect'te doldurulmuş bir sayfa. Ben uyuyorum, soru sorma. Karar gerekirse makul olanı seç, `docs/KARARLAR.md`'ye tek satır yaz, devam et.

Önce ekranları üret: `npm i -D playwright && npx playwright install chromium && node tasarim/kaynak/goruntu.mjs`. Bu, `tasarim/ekranlar/` altına 150'den fazla ekranın görüntüsünü ve `LISTE.md`'yi yazar. `node tasarim/kaynak/export.js cikti tmp` bütün simge, karakter ve ikonların SVG'lerini çıkarır (`cikti` ve `tmp` depoya girmez).

Sonra oku: `tasarim/URUN.md`, `tasarim/seviyeler.json`, `tasarim/ekranlar/LISTE.md`. `tasarim/ekranlar` içindeki görüntülere gerçekten bak ve `tasarim/kaynak` kodunu incele.

## İzinler
Aşağıdakileri benim adıma, tekrar sormadan yapabilirsin:
- Bu depoda commit atmak ve `main`'e push etmek.
- App Store Connect'te (Chrome'da oturum açık) **yalnız Tosbi için**: paket kimliği ve yeni uygulama kaydı açmak, `tosbi_full` ürününü oluşturup fiyatını girmek, mağaza sayfasını, yaş derecesini ve gizlilik yanıtlarını doldurmak, sürümü TestFlight'a yükleyip iç test grubuna eklemek.
- `~/.appstoreconnect` altındaki mevcut App Store Connect API anahtarını, yalnız Tosbi'nin imzalanması, yüklenmesi ve App Store Connect API çağrıları için kullanmak. Issuer ID, App Store Connect'te Kullanıcılar ve Erişim > Integrations sayfasında yazar.
- Coolify'da şu ortamda **bir tane yeni** statik site kaynağı açıp yayınlamak: https://panel.digiones.com/project/ldx87p1f2babwdjm7uohievw/environment/u8znu2tc3to7n3paxczyc3wc
- Coolify'ın GitHub uygulamasına (tahaberk-coolify) yalnız bu depo için erişim vermek.

## Yapma
- **"Add for Review / Submit for Review" düğmesine basma.** Her şey hazır olsun, son düğmeye ben basacağım.
- App Store Connect'teki diğer uygulamalara, Coolify'daki diğer kaynaklara, alan adı ve DNS ayarlarına dokunma. Orada canlı siteler var. Hiçbir şeyi silme, durdurma, yeniden başlatma.
- Sözleşme kabul etme; banka, vergi, kimlik, kart ya da şifre girme; yeni API anahtarı oluşturma; kullanıcı ya da rol ekleme.
- Aile Paylaşımı'nı açma (geri kapatılamıyor, kararı ben vereceğim).
- Anahtar, sertifika ya da `.p8` dosyasını depoya koyma, çıktıya yazdırma.
- Bir işlem engellenirse etrafından dolaşma. `docs/RAPOR.md`'deki "Senin yapman gerekenler" listesine yaz, kalan işe geç.
- Chrome oturumu düşerse ya da iki adımlı doğrulama istenirse bekleme. API anahtarıyla yapılabilecek kısmı yap, gerisini rapora yaz.

## Teknik seçim
Capacitor'ın güncel kararlı sürümü (iOS, Swift Package Manager) + Vite + TypeScript + React. Tasarım SVG ve CSS olarak hazır olduğu için aynen taşınır; oyun, dosyaları uygulamanın içinde duran, internetsiz çalışan bir pakettir.
- `tasarim/kaynak/art.js`, `icons.js` ve `ui.js`'i TypeScript'e taşı, çizimleri yeniden yorumlama. Gradyan kimlikleri ekranlar arasında çakışmasın.
- Oyun mantığı saf TypeScript, ekrandan bağımsız (`src/engine`). Metinler `src/i18n`. Yazı tipleri `@fontsource/lalezar` ve `@fontsource/baloo-bhaijaan-2` paketlerinden, uygulamanın içinde.
- Satın alma: uygulamanın içinde küçük bir Swift eklentisi, StoreKit 2 (`Product.products`, `purchase`, `Transaction.updates`, `Transaction.currentEntitlements`, `AppStore.sync`). Üçüncü taraf satın alma, analiz, reklam ya da hata raporlama paketi ekleme; Kids kategorisi ve "veri toplanmıyor" beyanı bunlara bağlı.
- Yerel deneme için `.storekit` dosyası ve Xcode şeması.
- Depolama Capacitor Preferences. Titreşim Capacitor Haptics. Başka eklentiyi ancak gerekiyorsa ekle.
- Paket kimliği `com.digiones.tosbi`, tek yerde tanımlı. En düşük iOS, Capacitor'ın istediği sürüm. Xcode 26 ya da üstü.
- Android bu gecenin işi değil. Kodu Android'i engellemeyecek biçimde yaz.

## Sıra
Her aşamanın sonunda testleri çalıştır, commit at, push et, `docs/ILERLEME.md`'yi güncelle (biten, kalan, sonraki oturumun bilmesi gerekenler). Bağlam sıfırlanırsa oradan devam et.

**0. Kapılar (ilk iş, çünkü Chrome oturumu gece düşebilir).** Xcode, Node, imzalama ve API anahtarı kontrolü. App Store Connect'te paket kimliği ve uygulama kaydını aç: ana dil İngilizce (ABD), ad "Tosbi: Math Shop"; ad doluysa sırayla "Tosbi Math Shop", "Tosbi: Math Town". `tosbi_full` ürününü oluştur. "Paid Apps" sözleşmesi etkin mi bak, değilse rapora yaz. Coolify sayfasının açıldığını doğrula.

**1. İskelet ve ilk bölge.** Sahne ölçekleme, yönlendirme, tema, çizimler, harita, bölge yolu, seviye kartı, Manav'ın 7 seviyesi, hata, ders, doğru, usta sınavı, kayıt. Buraya kadar olanı simülatörde baştan sona oyna ve `tasarim/ekranlar` ile yan yana karşılaştır. Benzemiyorsa ilerleme, düzelt.

**2. Kalan 42 seviye** ve hikâye, dil, karakter, dükkân sahnesi, dükkânım.

**3. Ödeme ve veli.** Ücretsiz sınır, kapalı yol, veli kapısı, satın alma durumları, geri yükleme, veli paneli, ayarlar, süre sınırı.

**4. Diller.** Önce Türkçe ve İngilizce tamamlanıp dondurulur, sonra diğer 10 dil. Çevirileri alt ajanlarla paralel yapabilirsin; her dili ayrı bir ajan, o dilin öğretmeni gibi okuyup düzeltsin. Arapçayı her ekranda gözle kontrol et.

**5. Cila.** Efektler, ses, titreşim, VoiceOver, hareketi azalt, iPad, performans (ilk açılış 2 saniyenin altında, animasyonlar akıcı), ikon (`tasarim/ikon`: açık, koyu, gri AppIcon ve Contents.json), açılış ekranı (zemin #FF9058).

**6. Site.** `site/` klasöründe hafif bir statik site (Dockerfile + nginx, port 80): tanıtım, gizlilik, kullanım şartları, destek. 12 dilde, uygulamanın gerçek veri davranışını birebir anlatsın, izleme kodu ve çerez olmasın. Destek adresi, sana verdiğim e-posta. Coolify'ın verdiği HTTPS adresini kullan; `tosbi.yula.co` ya da `tosbi.digiones.com` zaten sunucuya çözülüyorsa onu tercih et. Adresleri uygulamaya ve App Store Connect'e gir.

**7. TestFlight.** Sürüm 1.0.0. `ITSAppUsesNonExemptEncryption=NO`, `PrivacyInfo.xcprivacy` (UserDefaults gerekçesi). API anahtarıyla otomatik imzala, arşivle, yükle, işlenmesini bekle, iç test grubuna ekle.

**8. Mağaza sayfası.**
- Yazılar: `tasarim/kaynak/texts.js` içindeki dört dili temel al, URUN.md'deki dil kurallarına göre 12 dile çıkar (İspanyolcayı es-ES ve es-MX'e gir). Sınırlar: ad 30, alt başlık 30, tanıtım 170, açıklama 4000 karakter, anahtar kelimeler 100 bayt. Açıklama ücretsiz ve ücretli kısmı açıkça söylesin. Görsellerde ve adda fiyat, "en iyi" gibi sözler olmasın.
- Ekran görüntüleri: gerçek uygulamadan al, `tasarim/ekranlar/8_magaza` düzenine yerleştir. Dil başına 6 adet. iPhone 1320x2868 ve 1206x2622, iPad 2064x2752; JPG ya da PNG, saydamlık yok. Oyun ekranları yalnız ücretsiz seviyelerden.
- Kategori: Eğitim; Kids, 6-8 yaş. Yaş derecesi yanıtları gerçeğe göre. Gizlilik: "Data Not Collected". Fiyat: uygulama ücretsiz, ürün aşağıdaki fiyat, diğer ülkeler Apple'ın eşdeğeri. Ürünün 12 dilde adı ve açıklaması, inceleme görüntüsü, `tasarim/ikon/tam_surum_1024.png` görseli.
- İnceleme notu (İngilizce): veli kapısı nasıl geçilir, satın alma nerede, hesap ve veri yok, ücretsiz bölüm hangisi. Ürünü sürüme bağla. Yayın biçimi: onaydan sonra elle yayınla.

**9. Son kontrol.** Yeni bir alt ajan, kodu yazanın notlarını görmeden uygulamayı `URUN.md` ve ekranlara karşı denetlesin; bulduklarını düzelt.

## Testler
- `seviyeler.json`'daki 203 siparişin her biri: doğru cevap kabul, en az iki yanlış cevap red, `yakalanan_hata` doğru teşhis.
- Her üreteç 5.000 kez: aralık içinde, cevabı doğru, seçenekler farklı.
- Playwright: 49 seviyenin hepsini ilk siparişten yıldız ekranına kadar gerçek dokunuşlarla oynar; sınavı geçme ve kalma; satın alma durumları sahte mağazayla.
- 12 dil x bütün ekranlar x 3 boy (küçük iPhone, büyük iPhone, iPad): taşan, kesilen, üst üste binen yazı ve eksik çeviri yok. Kodda sabit metin yok.
- Simülatörde `.storekit` ile satın alma, iptal, bekleyen onay, geri yükleme, iade.
- Uçak modunda baştan sona çalışır; ağ isteği çıkmaz.
- TypeScript, lint ve Release derlemesi hatasız.

Testi geçirmek için testi gevşetme ya da kuralı değiştirme. Geçmeyen bir şey varsa rapora açıkça yaz.

## Teslim: `docs/RAPOR.md`
Türkçe, kısa, en üstte tek cümlelik durum. Sonra: TestFlight sürüm numarası, App Store Connect ve site bağlantıları, test sonuç tablosu, 12 dilden örnek ekranlar, bilinen eksikler, senin verdiğin kararlar, "Senin yapman gerekenler" (her biri tek cümle, sırasıyla; son madde Submit düğmesi). Yapmadığın bir şeyi yapılmış gösterme.
