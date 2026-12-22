# Çeviri kılavuzu

Tosbi: 6-8 yaş için matematik oyunu. Sırtında yedi bölgeli bir çarşı taşıyan kaplumbağa. Çocuk dükkânı işletir, müşterinin siparişini matematikle hazırlar.
Kaynak: `src/i18n/locales/tr.json` (asıl metin) ve `en.json`. Hedef: `src/i18n/locales/<dil>.json`, **aynı 852 anahtar, aynı sıra**. Denetim: `node scripts/dil-denetle.mjs <dil>` → 0 hata.
Ekranlar: `tasarim/ekranlar/` (Türkçe), İngilizce kareler `cikti/dil/en/*.png`. es ve ar için tasarımdaki hazır çeviriler `tasarim/kaynak/{flow,parent,pay,store,texts}.js` içinde; onlara uy.

## Ses tonu
- Kelime kelime çevirme. O dilde bir ilkokul öğretmeni 7 yaşındaki çocuğa nasıl söylerse öyle yaz: kısa, sıcak, somut, "sen" diliyle.
- Kuru çeviri, resmî dil, pazarlama dili yok. Çocuğa "yanlış" deme; ne yaptığını ve doğrusunu söyle.
- Veli metinleri (`parent.*`, `diag.*.parent`, `act.*`, `buy.*`, `set.*`, `gate.*`) yetişkine yazılır: sade, saygılı, kısa. O dilde aile uygulamalarında alışılmış hitap hangisiyse (sen/siz) bütün bu grupta aynı kalsın.
- Oyuncu çocuğun cinsiyeti belli değil (Deniz, Kaan, Ada). Çocuğu ya da velisini niteleyen sıfat ve fiillerde cinsiyetsiz kurulum seç. "He/she" yok. Arapçada çocuğa eril tekil emir kipi alışılmış ve kabul edilir.
- Matematik terimleri o ülkenin ilkokul kitabındaki gibi olsun (tam onluk, para üstü, kesir, köşe, örüntü).

## Biçim kuralları
- ICU MessageFormat. `{…}` değişkenlerini ve `<b>` etiketlerini koru; yerleri değişebilir. Dilin bütün çoğul türleri yazılır (ar: zero one two few many other; pl: one few many other; es/fr/it/pt-BR: one many other). Sayı ekrana rakamla yazılıyorsa `#` kullan.
- Kesme işareti yalnız `’`. Düz `'` ICU'yu bozar. Tırnak dilin kendi tırnağı.
- Rakamlar hep 0-9 yazılır; Arapçada uygulama ٠-٩ biçimine kendisi çevirir.
- Para birimi: yerel para adı ve "lira" yok. Bir tek kelime seç ("coins" karşılığı) ve her yerde onu kullan.
- `×`, `÷`, `−`, `=`, `+`, `/`, `→` işaretli kalıplar (`les.*.cap*`, `les.*.title`) aynen kalır.
- Adlar aynı kalır: Tosbi, Deniz, Kaan, Ada, Nermin, Rıza, Zeynep, Oya, Selim, Bipbip. Arapçada Arap harfleriyle: توسبي، دنيز، كاآن، آدا، نرمين، رضا، زينب، أويا، سليم، بيب بيب. Unvanlar çevrilir (Nermin Teyze, Rıza Kaptan, Zıpır Zeynep, Profesör Oya, Usta Selim, Robot Bipbip).

## Cümleler nasıl birleşiyor
| Anahtar | Nerede |
|---|---|
| `fruit.*` {n} | "8 elma". `list.2`, `list.3` virgüllü, `list.and2` "ve"li birleştirir; sonra `say.meyve.*` içine `{list}` ya da `{listAnd}` olarak girer. Fiilin istediği hâl (belirtme) uyuyorsa kur, uymuyorsa cümleyi değiştir |
| `fruitName.*` | Tekil ad; "elma, muz, elma, muz…" örüntüsünde ve VoiceOver'da (`ui.put`, `ui.remove`) |
| `fruitBox.*` | Kasanın üstündeki etiket (İngilizcede çoğul) |
| `item.*` / `itemThe.*` | Fişteki kısa ad / cümle başındaki özne: "The cake costs…" (`say.para.*`) |
| `money.n` | Cümle içinde "7 coins". `money.coin` paranın altındaki etiket: "5 coins" |
| `fr.a_b` / `frAsk.a_b` | Kesrin adı, küçük harfle / istenirken aldığı hâl. `say.dilim.*`, `say.denk.*` içinde `{Fr}` (cümle başı) ya da `{fr}` |
| `at.full.N`, `at.half.N`, `at.past.N`, `at.to.N` | Saat söyleyişi, `say.saat.*` içine `{at}` ya da `{At}` girer. **`at.half.7` = 7:30** (Almanca "um halb acht", Felemenkçe "om half acht", Lehçe "o wpół do ósmej"), `at.past.5` = 5:15, `at.to.4` = 3:45. 12'den sonra 1 gelir |
| `at.digital` | "4:25'te"; `{t}` saati yazar |
| `say.<tür>.<kişi>` | Müşterinin balondaki cümlesi. `n` = herkes. En çok 3 kısa satır |
| `say.paylas.*` `{b, select, …}` | 2-5 kişi, sayı yazıyla. Dilin gerektirdiği hâli kur |
| `say.dizi.*`, `say.geri.*` `{s, select, …}` | Adım 2, 3, 4, 5, 10: "ikişer, üçer…" |
| `cap.whiteYellow` | Yumurtaların yarısı beyaz, yarısı sarı |
| `lv.R-S.name/desc/tip` | Seviye kartı: ad, tek cümle açıklama, ipucu |
| `les.*` | Tosbi'nin tahtadaki dersi. `cap*` tahtanın altındaki tek satır |
| `diag.<id>.child/parent` | Yanlış cevabın nedeni: çocuğa ne yaptığını ve ne yapacağını söyler / velinin haftalık karnesinde tek satır |
| `shell.text` `=7` | Yedisi de bitince |

Konuşanlar: Nermin torunlarına düşkün tatlı teyze ("dear"), Rıza gemi kaptanı ("sailor"), Zeynep aceleci küçük kız, Oya öğretmen, Selim inşaat ustası, Bipbip "Beep!" diyen robot.

## Yer sınırı
Yazı sığmazsa en fazla yüzde 20 küçülür, sonra alt satıra geçer. Uzun dillerde kısa karşılığı seç. En çok harf:
- 8-9: `region.*.short`, `exam.lives`, `set.limitMin`, `set.limitOff`, `decor.have`
- 11-12: `ui.myShop`, `ui.parents`, `tool.short`, `tool.long`, `fruitBox.*`, `money.coin`
- 15-16: `tool.row`, `tool.rowBack`, `tool.each`, `tool.undo`, `region.*.name`, `exam.title`, `wants.*`
- 18-20: `go.*`, `ui.play`, `ui.continue`, `ui.enter`, `ui.retry`, `ui.nextLevel`, `region.accept`, `region.*.topic`
- 22-24: `lv.*.name`, `ask.*` (iki satıra bölünebilir), `cheer.*`, `road.call`, `call.here`, `ui.showBoard`
- 34-38: `cap.*`, `les.*.cap*`
- 60-75: `say.*`; 85-110: `diag.*.child`, `les.*.1/2/3`

## Teslim
Dosyayı yaz, denetimi koştur, sonra baştan sona bir kez de "bunu sınıfta söyler miydim?" diye oku ve düzelt.
