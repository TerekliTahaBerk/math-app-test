# Mağaza ve site metinleri
`magaza/metin/<dil>.json`: App Store sayfası ve sitenin metinleri. Asıl metin `tr.json`, ikinci kaynak `en.json`. Yapı, dizi uzunlukları ve anahtarlar birebir aynı kalır.

- Seslendiğimiz kişi ebeveyn. Dil rahat ve açık; o dilde yaşayan bir veli ilk okuyuşta anlasın. Çeviri kokmasın, kelimesi kelimesine gitme.
- Yer tutucular aynen kalır: `{mail}`, `{iade}`, `{eula}` (Apple'ın standart kullanım sözleşmesinin adı ve bağlantısı), `{ayarlar}`, `{veli}`, `{geriYukle}`, `{sifirla}`, `{efekt}`, `{sure}`, `{gec}` (bunlar uygulamadaki düğme adları; değerleri `src/i18n/locales/<dil>.json` içindeki `ui.settings`, `ui.parents`, `buy.restore`, `set.reset`, `set.sfx`, `set.limit`, `gate.enter`). Cümleyi, bu değer yerine konunca dilbilgisi doğru olacak biçimde kur; ek gerekiyorsa araya "satırı, ayarı, düğmesi" gibi bir ad koy.
- Dükkân ve bölge adları uygulamadakiyle aynı: `src/i18n/locales/<dil>.json` içindeki `region.N.name`, veli bölümü ve kapı için oradaki `gate.*`, `parent.*`, `set.*` ifadeleri.
- Sınırlar: `ad` 30, `alt` 30, `tanitim` 170, `aciklama` 4000, `urunAd` 30, `urunAciklama` 45 karakter. `anahtar` 100 bayt (Arapça, Lehçe, Vietnamcada harfler birden çok bayt tutar); aralarda yalnız virgül, boşluk yok; velinin gerçekten arayacağı kelimeler; addaki ve alt başlıktaki kelimeleri tekrarlama.
- `ad` "Tosbi: …" biçiminde. `cap` altı kısa görsel başlığı, `tr` ve `en` uzunluğunda (en çok 40 karakter).
- Fiyat, "en iyi", "1 numara", öğrenme sözü ve başka marka yok. Uygulamada olmayan bir özellik yazma.
- "Abonelik yok, reklam yok, 13 ücretsiz, 36 ücretli seviye, tek ödeme" bilgisi açık kalır.
- O dilin tırnağı ve noktalaması kullanılır; düz kesme (') yerine ’. Tarih o dilin yazımıyla.
- Denetim: `node scripts/magaza-denetle.mjs <dil>`
