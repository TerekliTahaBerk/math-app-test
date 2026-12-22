# Kararlar

Tasarımın açık bıraktığı ya da iki yerde farklı söylediği konularda verdiğim kararlar. Her satır bir karar.

## Ekranlar
- URUN.md ile görseller çelişirse URUN.md geçerli: oynanabilen bölgeler renkli, ödeme isteyen bölge ve seviyeler küçük kilit rozetli.
- Seviye sonu ekranı `Dogru`, sınavda "Az kaldı" ekranı `Hata` düzeninden türetildi; ayrı görselleri yoktu.
- "Yeni arkadaş" sırası: Nermin, Rıza, Oya, Zeynep, Bipbip, Selim; yedincide "tam dükkân" rozeti.
- Ücretsiz sürümde Manav bitince `Manav-bitti` ekranı çıkar ve diğer altı bölgenin ilk seviyelerini önerir.
- Süre bitti ekranı `Satinal-bekliyor` düzeninden türetildi. Süre dolsa da başlanan sipariş bölünmez.
- Dil ekranında 12 dil iki sütunda; panel bu yüzden 24 birim yukarıdan başlar. Cihazın dili seçili gelir.
- Pizza bölgesinin tanıtımındaki sipariş dörtte bir.
- Seçmeli sorularda hata ekranı cevabı değil soruyu gösterir, yoksa doğru cevap görünürdü.
- Meyve kutusunda gözler 56 pt'den küçük olduğu için boşluğa dokunmak en yakın meyveyi çıkarır.
- Dükkândaki "nedir" düğmesi o bölgenin ilk siparişinin dersini açar.

## Öğretim
- Bazı siparişlerde seviyenin hatası doğru cevapla aynı sonuca çıkar (10 − 5'te fiyat da para üstü de 5; 2 + 2 = 2 × 2; 25 ÷ 5'te tabak sayısı da 5; saat başını geçmeyen toplamalar). Bunlar: 2-1/2, 2-4/4, 3-1/3, 3-2/3, 4-4/4, 6-6/1-3, 6-7/5. Orada yalnız genel yanlışlar yakalanır.
- 2-1 ile 2-2'nin aralıkları kesiştiği için sınavda her sipariş yalnız kendi konusundan seçilir; aynı soru iki kez gelmez.
- Aynı siparişte ikinci yanlıştan sonra ders açılır, sipariş ışıklı ipucuyla döner.

## Ödeme ve veli
- Aile Paylaşımı kapalı. Satın alma yalnız StoreKit 2 ile, uygulamanın kendi eklentisiyle.
- Mağazaya ulaşılamazsa son bilinen hak geçerlidir; iade ya da onay gelince hemen güncellenir.
- Destek, gizlilik ve şartlar bağlantıları yalnız veli kapısının arkasında.
- İlk seçimden sonra dil yalnız veli kapısının arkasından değişir; haritadan açılan karakter ekranının geri düğmesi haritaya döner.
- Mağaza yavaşken veli ekranı kapatırsa geç gelen sonuç ekranı değiştirmez; satın alınmışsa hak sessizce açılır.
- Günlük süre dolunca "bir daha", "çalış" ve "yeniden dene" düğmeleri de uyku ekranını açar.
- Ek süre, o gün tam 10 dakika kalacak kadar yazılır.

## Teknik
- Capacitor 9 + Vite 8 + React 19 + TypeScript 6. Üçüncü taraf analiz, reklam, satın alma ya da çökme paketi yok.
- Sesleri `scripts/ses-uret.mjs` hesaplayarak üretir. Seslendirme kapalı (`VOICE_ENABLED=false`), düğmeleri görünmez.
- Ayarlardaki rakam düğmesi tasarımda "٣٢١" (321) görünüyordu; doğrusu "١٢٣" yazıldı.
- Ekran, levha, sipariş ya da ders adımı değişince 400 ms dokunuş alınmaz (`src/state/bekle.ts`). Çocuğun hızlı ikinci dokunuşu açıklamayı atlatıyor ya da alttaki seçeneği cevap sayıyordu.
- Kayıt açılırken her alan ayrı denetlenir; bozuk alan başlangıç değerine döner, sağlam ilerleme kalır. Bir ekran çizilemezse boş sayfa yerine haritaya dönüş düğmesi çıkar.
- Dokunma testleri Chromium'da koşar. Playwright'ın bu sürümdeki WebKit paketi bozuk iniyor; WebKit denetimi iOS simülatöründe yapılır.
- Test derlemesi ayrıdır (`dist-test`); testin kullandığı `window.__tosbi` kapısı yayın derlemesinde yoktur.
- Yerel mağaza testi iOS 26 simülatöründe uygulamayı "geliştirme için kurulu" saymıyor. Yalnız Debug simülatör derlemesine `get-task-allow` hakkı eklenir (`ios/App/Simulator.entitlements`, `scripts/ios-test-kosucu.py`); yayın derlemesine girmez.
- "Bulunamadı" ekranı açıkken başka cihazdan alım ya da aile onayı gelirse teşekkür ekranı kendiliğinden açılır. Mağaza girişinden vazgeçilirse ekran sessizce yerinde kalır.

## Diller
- Tasarımdaki "Demir al!" geri sayarken söyleniyordu; geri sayımın sonunda gemi durduğu için "Demir at!" yapıldı.
- Kalan (artan) sorusunda tabak sayısı söylenirse genel açıklama gösterilir; eski açıklama başka bir soruyu soruyordu.
- Seçmeli kalan ve saat sorularının kendi genel açıklaması var (`genel_artan`, `genel_saat_sor`); çocuğun o soruda yapamayacağı bir iş (dağıt, kolu çevir) söylenmez.
- Araya istenmeyen meyve karıştıysa, toplam başka bir hataya benzese de önce o söylenir.
- Dijital saat her dilde 2:15 biçiminde yazılır; ekrandaki dijital saat de böyle görünür.
- Arapçada Kaan "كاآن" yazıldı. Ana dili Arapça olan biri bir kez bakmalı.
- "Lira" yalnız Türkçede geçer; diğer dillerde para adı "altın/coin" karşılığıdır.
- Küçük iPhone'da dil ve saat düğmelerinin arası açıldı; her düğmeye 56 puntoluk dokunma alanı düşer. Uzun yazı altındaki düğmeleri aşağı iter.
- Arapçada seviye kartındaki işlem de sağdan sola dizilir; bölmede sıra değişirse anlam değişiyordu.
- Meksika İspanyolcasında "mates" yerine "matemáticas" yazıldı (ad: "Tosbi: tienda de matemáticas").

## Mağaza ve site
- Mağaza görsellerindeki oyun ekranları yalnız ücretsiz seviyelerden (1-5, 5-1, 6-1); harita ve veli raporu gerçek uygulamadan.
- iPad görselinde iPad'in kendi ekranı var, telefon görüntüsü büyütülmedi.
- Site betiksiz ve çerezsiz düz HTML'dir; dili yalnız tarayıcının dil başlığından seçer, erişim kaydı tutmaz.
- Uygulama yayına girene kadar sitede "Yakında App Store'da" yazar (`uygulama.json` içine `"yayinda": true` konunca bağlantıya döner).
- Site herkese açık depodan yayınlanıyor; GitHub uygulamasına yeni erişim verilmedi. Depo gizliye alınırsa Coolify'daki kaynağa erişim tanımlanmalı. Güncelleme elle: Coolify'da `tosbi-site` > Deploy.
- `yula.co` adresi çözülmüyor; `tosbi.digiones.com` zaten sunucuya çözüldüğü için GOREV.md'deki sıraya göre o kullanıldı (DNS'e dokunulmadı). Coolify'ın `sslip.io` adresi de yedek olarak çalışır. Adres `uygulama.json` içindeki `site` alanından değişir.

## Cila
- Ses dosyaları cümleye göre adlandırılır; tekrar oyununda sayılar rastgele olduğu için sipariş ve ders sesi yalnız ilk oyundaki 203 siparişte çalar.
- iPad'de pencere en az 320x667 olur; daha küçüğünde düğmeler 56 puntonun altına inerdi.
- Oyun sesi sessiz anahtarına uyar ve çalan müziği kesmez.

## TestFlight ve mağaza sayfası
- İmza önce macOS'un parola penceresinde durdu. Kullanıcı 22 Aralık'ta açıkça izin verince `dist.key` ile geçici bir anahtar zinciri kuruldu, yükleme bitince kaldırıldı.
- Yalnız Tosbi için "Tosbi App Store" imza profili ve "Ic test" iç test grubu açıldı; gruba yalnız hesap sahibi eklendi.
- Fransızca mağaza adında dar boşluk yerine normal boşluk var: Apple ötekini kabul etmiyor.
- Yaş yanıtlarının hepsi "yok": şiddet, reklam, sohbet, kullanıcı içeriği, serbest web erişimi bulunmuyor. Veli kapısı "ebeveyn denetimi" sayılmadı.
- Dağıtım Çin dışında 174 ülke; Çin'in istediği yayın belgeleri yok, belge çıkarsa ülke yeniden açılır. AB için gereken satıcı (DSA) beyanı kullanıcıya bırakıldı.
- İnceleme iletişimi e-postası olarak destek adresi kullanılır; telefon depoya yazılmaz.
- İncelemeye gönderme: ilk talimattaki yasağı kullanıcı 22 Aralık'ta kaldırdı. Tarayıcı oturumu düştüğü için `tosbi_full` taslağa API ile eklendi ve gönderim API ile yapıldı. AB satıcı beyanı hukuki olduğu için kullanıcıya bırakıldı; aynı gün kendisi verdi.

## Derleme 2 (1.0.0)
Bunlar 1.0.0 (1) gönderildikten sonra yapıldı. Önce 1.0.1 için düşünülmüştü; 1.0.0 (2) ile yüklendi.
- Yarıda kalan seviye kayda yazılır: uygulama kapansa da çocuk aynı sayılarla kaldığı siparişten sürer, hataları ve altını korunur. "Devam et" önce o seviyeye götürür.
- Çocuk duraklatma menüsünden kendi çıkarsa ya da sınavı kaybederse seviye eskisi gibi baştan başlar.
- Çizilemeyen bir ekrandan haritaya dönülünce yarım seviye bırakılır; yoksa "Devam et" aynı bozuk ekrana geri götürebilirdi.
- Bütün bölgeler bitince "Devam et" en az yıldızlı seviyeyi, hepsi eşitse en az oynananı açar.
- Dükkânım'a ikinci sayfa ve altı süs eklendi: Kaktüs 40, Top 50, Uçurtma 90, Oyuncak ayı 120, Akvaryum 130, Bayraklar 170. Tasarımdaki altı süsün fiyatı değişmedi. On ikisinin toplamı 1.010 altın; oyunun tamamı ilk geçişte 1.015 kazandırıyor.
- Halı kedinin ve saksının altına yayıldı; eski yerinde yarısı panelin altında kalıyordu.
- Beyaz panel üstündeki ikinci düğmeler ("Dükkândan kaldır", duraklatmadaki "Haritaya dön") açık yeşil oldu.
- Süs alma düğmesi iki satıra inerse sayı ile para adı birlikte iner; İspanyolca, Fransızca, İtalyanca, Portekizce ve Felemenkçede "80" üstte, "monedas" altta kalıyordu.
- Dil testi süslere yanlış adla baktığı için o adımı sessizce atlıyordu; şimdi 12 süsün hepsine dokunuyor ve bulamazsa düşüyor.
- Sürüm numarası değiştirilmedi: 1.0.0 reddedilirse aynı sürümün 2. derlemesi, onaylanırsa 1.0.1 olarak yüklenir.
- Apple'ın 22 Aralık'taki reddi yalnız bilgi istiyordu. Kullanıcı önce yalnız yanıt göndermeyi seçti; on saat sonra durum değişmeyince "Yükle ve gönder" dedi ve 1.0.0 (2) yeniden gönderildi.
- Yanıtlar yüklenen arşivden doğrulandı: yalnız Apple kitaplıkları ve açık kaynak Capacitor var. İnceleme notundaki "no third-party SDK" cümlesi Capacitor'ı açıkça anacak biçimde düzeltildi.
- Yeniden gönderme yolu: yeni derleme sürüme bağlanır, sürüm sayfasında **Update Review**, sonra gönderim sayfasında **Resubmit to App Review**. Yalnız yanıt yazmak düğmeyi açmıyor.
