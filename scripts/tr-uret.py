# Türkçe metin kaynağını üretir: src/i18n/locales/tr.json. Seviye adı, püf noktası seviyeler.json'dan gelir.
import json,sys
lv=json.load(open('tasarim/seviyeler.json'))
t={}
def a(**k):
    for x,y in k.items(): t[x.replace('__','.')]=y
def s(pre,d):
    for k,v in d.items(): t[f'{pre}.{k}']=v
s('app',{'name':'Tosbi','tag':'Sırtında bir dükkân var'})
s('ui',{'q':'?','play':'Oyna','continue':'Devam et','ok':'Devam','back':'Geri','close':'Kapat','pause':'Durdur','backToMap':'Haritaya dön','myShop':'Dükkânım','parents':'Veli','settings':'Ayarlar','askTosbi':'Tosbi’ye sor','retry':'Tekrar dene','showBoard':'Tahtada göster','next':'Sıradaki','tryIt':'Şimdi ben deneyeyim','closeLesson':'Dersi kapat','skip':'Geç','enter':'Dükkâna gir','listen':'Sesli dinle','stars':'{n} yıldız','coins':'{n} altın','starsOf':'{n}/{m}','step':'{m} adımdan {n}. adım','queue':'{m} müşteriden {n}. sırada','nextLevel':'Sıradaki seviye','again':'Bir daha oyna','levelN':'{n}. seviye','where':'{region}, {n}. seviye','roadGo':'{n}. {name}','selected':'Seçili','locked':'Kapalı','levelStars':'{name}, {n} yıldız','remove':'{name}, geri al','put':'{name}, koy'})
s('story',{'wake':'Hrrr… Günaydın!','next':'İlerle'})
s('lang',{'hello':'Merhaba!','pick':'Dilini seç'})
s('char',{'title':'Dükkânı kim işletecek?','iam.deniz':'Benim adım Deniz','iam.kaan':'Benim adım Kaan','iam.ada':'Benim adım Ada'})
s('who',{'deniz':'Deniz','kaan':'Kaan','ada':'Ada','nermin':'Nermin Teyze','riza':'Kaptan Rıza','zeynep':'Zıpır Zeynep','oya':'Profesör Oya','selim':'Usta Selim','bip':'Robot Bipbip','tosbi':'Tosbi'})
s('wants',{'nermin':'Nermin’in istediği','riza':'Rıza’nın istediği','zeynep':'Zeynep’in istediği','oya':'Oya’nın istediği','selim':'Selim’in istediği','bip':'Bipbip’in istediği','question':'Soru','yours':'Senin verdiğin','answer':'Senin cevabın'})
R=['Manav','Kasa','Yumurta deposu','Kurabiye köşesi','Pizza fırını','Saat kulesi','Vitrin']
TO=['Toplama','Çıkarma','Çarpma','Bölme','Kesirler','Saat okuma','Örüntü ve şekil']
SH=['Toplama','Çıkarma','Çarpma','Bölme','Kesir','Saat','Örüntü']
for i in range(7): t[f'region.{i+1}.name']=R[i]; t[f'region.{i+1}.topic']=TO[i]; t[f'region.{i+1}.short']=SH[i]
s('region',{
 '1.intro':'Kasalar geldi, tezgâh boş! Bana biraz meyve verir misin yavrum?','1.ask':'Nasıl sayacağım?',
 '2.intro':'Ahoy! Bir şey alıp para vereceğim. Artanı bana geri ver miço!','2.ask':'Para üstü ne demek?',
 '3.intro':'Yumurtaları sıra sıra dizelim. Saymak ne kadar kolaylaşacak, bak!','3.ask':'Neden sıra sıra?',
 '4.intro':'Kurabiyeler sıcacık! Tabaklara eşit dağıtırsak kimse küsmez!','4.ask':'Eşit ne demek?',
 '5.intro':'Köprünün tamiri bitti, çok acıktım! Bana pizzanın dörtte birini verir misin?','5.ask':'Dörtte bir ne demek?',
 '6.intro':'Gemim zamanında kalkmalı. Saati benim için kurar mısın miço?','6.ask':'Hangi kol saati gösterir?',
 '7.intro':'Vitrini sırayla dizdim ama yarım kaldı. Sırada ne var, bulur musun?','7.ask':'Sırayı nasıl bulurum?',
 'accept':'Hemen hazırlıyorum!'})
DESC={
'1-1':'Sepete istenen kadar meyve koy.','1-2':'İki meyveyi topla, en çok 5 eder.','1-3':'İki meyveyi topla, en çok 10 eder.','1-4':'Sepeti 10’a tamamla.','1-5':'Toplam 10’u geçiyor. İki kutu kullan.','1-6':'Üç çeşit meyveyi birlikte say.','1-7':'5 sipariş var, en fazla 2 hata.',
'2-1':'10 liranın üstünü ver.','2-2':'Fiyat küçülünce para üstü büyür.','2-3':'20 liranın üstünü ver.','2-4':'20 liradan 10’u geçerek çıkar.','2-5':'İki fiyatı topla, sonra çıkar.','2-6':'50 liranın üstünü ver.','2-7':'5 sipariş var, en fazla 2 hata.',
'3-1':'Yumurtaları ikişer ikişer diz.','3-2':'Yumurtaları beşer beşer diz.','3-3':'Yumurtaları onar onar diz.','3-4':'Yumurtaları üçer üçer diz.','3-5':'Yumurtaları dörder dörder diz.','3-6':'Dolu kolide kaç yumurta var, bul.','3-7':'5 sipariş var, en fazla 2 hata.',
'4-1':'Kurabiyeleri 2 tabağa eşit dağıt.','4-2':'Kurabiyeleri 3 tabağa eşit dağıt.','4-3':'Kurabiyeleri 4 tabağa eşit dağıt.','4-4':'Kurabiyeleri 5 tabağa eşit dağıt.','4-5':'Bir tabakta kaç tane var, bul.','4-6':'Eşit dağıt, dışarıda kalanı say.','4-7':'5 sipariş var, en fazla 2 hata.',
'5-1':'Pizzadan tek dilim ver.','5-2':'Pizzadan 2, 3 ya da 4 dilim ver.','5-3':'6, 7 ya da 8 dilimli pizzalar geliyor.','5-4':'Biri yemiş. Ne kadar kaldığını bul.','5-5':'İki dilimden büyüğünü seç.','5-6':'Başka kesilmiş pizzadan aynı kadar ver.','5-7':'5 sipariş var, en fazla 2 hata.',
'6-1':'Kolları çevir, tam saati kur.','6-2':'Kolları çevir, buçuğu kur.','6-3':'Saati çeyrek geçeye kur.','6-4':'Saati çeyrek kalaya kur.','6-5':'Uzun kolu beşer dakika ilerlet.','6-6':'Pişme süresini ekle, saati kur.','6-7':'5 sipariş var, en fazla 2 hata.',
'7-1':'İki meyve sırayla diziliyor.','7-2':'Üç meyvelik parçayı bul.','7-3':'Kaçar kaçar arttığını bul.','7-4':'5’er ve 10’ar ilerle.','7-5':'Bu sefer sayılar azalıyor.','7-6':'Kurabiye kalıbının köşelerini say.','7-7':'5 sipariş var, en fazla 2 hata.'}
for b in lv['bolgeler']:
    for l in b['seviyeler']:
        t[f"lv.{l['id']}.name"]=l['ad']; t[f"lv.{l['id']}.desc"]=DESC[l['id']]; t[f"lv.{l['id']}.tip"]=l['puf']
s('card',{'perfect':'Hatasız bitir, 3 yıldız al','best':'En iyi sonucun','exam':'En fazla 2 hata yapabilirsin'})
s('num',{'1':'bir','2':'iki','3':'üç','4':'dört','5':'beş','6':'altı','7':'yedi','8':'sekiz','9':'dokuz'})
# nesneler
s('fruit',{'elma':'{n, plural, other {# elma}}','armut':'{n, plural, other {# armut}}','muz':'{n, plural, other {# muz}}'})
s('fruitName',{'elma':'elma','armut':'armut','muz':'muz'})
s('item',{'kek':'kek','süt':'süt','bal':'bal','ekmek':'ekmek'})
s('itemThe',{'kek':'Kek','süt':'Süt','bal':'Bal','ekmek':'Ekmek'})
s('money',{'n':'{n, plural, other {# lira}}','coin':'{n} lira','total':'Toplam'})
s('list',{'sep':', ','more':'…','2':'{a}, {b}','3':'{a}, {b}, {c}','and2':'{a} ve {b}'})
# kesir adları
D={2:'ikide',3:'üçte',4:'dörtte',5:'beşte',6:'altıda',7:'yedide',8:'sekizde'}
N={1:('bir','biri'),2:('iki','ikisi'),3:('üç','üçü'),4:('dört','dördü'),5:('beş','beşi'),6:('altı','altısı'),7:('yedi','yedisi')}
for d in range(2,9):
    for n in range(1,d):
        t[f'fr.{n}_{d}']='yarım' if (n,d)==(1,2) else f'{D[d]} {N[n][0]}'
        t[f'frAsk.{n}_{d}']='yarısı' if (n,d)==(1,2) else f'{D[d]} {N[n][1]}'
# saat
at={1:'1’de',2:'2’de',3:'3’te',4:'4’te',5:'5’te',6:'6’da',7:'7’de',8:'8’de',9:'9’da',10:'10’da',11:'11’de',12:'12’de'}
half={1:'bir',2:'iki',3:'üç',4:'dört',5:'beş',6:'altı',7:'yedi',8:'sekiz',9:'dokuz',10:'on',11:'on bir',12:'on iki'}
acc={1:'1’i',2:'2’yi',3:'3’ü',4:'4’ü',5:'5’i',6:'6’yı',7:'7’yi',8:'8’i',9:'9’u',10:'10’u',11:'11’i',12:'12’yi'}
dat={1:'1’e',2:'2’ye',3:'3’e',4:'4’e',5:'5’e',6:'6’ya',7:'7’ye',8:'8’e',9:'9’a',10:'10’a',11:'11’e',12:'12’ye'}
for h in range(1,13):
    t[f'at.full.{h}']='tam '+at[h]; t[f'at.half.{h}']=half[h]+' buçukta'; t[f'at.past.{h}']=acc[h]+' çeyrek geçe'; t[f'at.to.{h}']=dat[h]+' çeyrek kala'
t['at.digital']='{t}{m, select, 00 {{h, select, 3 {’te} 4 {’te} 5 {’te} 6 {’da} 9 {’da} 10 {’da} other {’de}}} 05 {’te} 10 {’da} 15 {’te} 20 {’de} 25 {’te} 30 {’da} 35 {’te} 40 {’ta} 45 {’te} 50 {’de} other {’te}}'
W=lambda *x:'{b, select, 2 {%s} 3 {%s} 4 {%s} other {%s}}'%x
# müşterilerin sözleri
s('say.meyve',{'nermin':'{list} lütfen!','riza':'{list} ver miço!','zeynep':'{list} lütfen!','oya':'{listAnd} alayım.','selim':'Bana {listAnd} lazım.','bip':'Bip! {list}.'})
s('say.on',{'n':'Sepette {list} var. Onu 10 yapar mısın?','riza':'Sandıkta {list} var. 10 olsun miço!','bip':'Bip! {list} saydım. 10 olmalı.'})
s('say.para',{'n':'{the} {price}. Al sana {given}.','nermin':'{the} {price}. Sana {given} verdim.','riza':'{the} {price}. İşte {given}.','oya':'{the} {price}. {given} uzattım.','zeynep':'{the} {price}. {given} verdim!','bip':'Bip. {the} {price}. {given} verdim.'})
s('say.para2',{'n':'Bu ikisini alayım. {given} veriyorum.','selim':'İkisini de alıyorum. İşte {given}.','bip':'Bip! İki ürün. {given} verdim.'})
s('say.koli',{'n':'{a} sıra olsun, her sırada {b} yumurta.','oya':'{a} sıra yumurta, her sırada {b} tane.','nermin':'Torunlar geliyor, {a} sıra {b, select, 2 {ikilik} 3 {üçlük} 4 {dörtlük} 5 {beşlik} other {onluk}} koli!','zeynep':'{a} sıra istiyorum, {b, select, 2 {ikişerli} 3 {üçerli} 4 {dörderli} 5 {beşerli} other {onarlı}} dizilsin!','riza':'{a} sıra {b, select, 2 {ikili} 3 {üçlü} 4 {dörtlü} 5 {beşli} other {onlu}}, gemim için!','bip':'Bip! {a} sıra. Her sırada {b}.'})
s('say.koliSor',{'n':'Koli doldu. Kaç yumurta etti?','bip':'Koli tamam. Toplam veri gerekli, bip!'})
s('say.paylas',{'zeynep':'{b, select, 2 {Kardeşimle} other {Arkadaşlarımla}} eşit paylaşalım!','selim':W('İki','Üç','Dört','Beş')+' ustayız, herkese eşit olsun.','oya':W('İki','Üç','Dört','Beş')+' öğrencim var, eşit bölüşsünler.','nermin':W('İki','Üç','Dört','Beş')+' torunum var, küsmesinler.','riza':'Tayfam '+W('iki','üç','dört','beş')+' kişi, hepsine eşit!','bip':'Bip! {b} tabak. Hepsine eşit.'})
s('say.artan',{'n':'Eşit dağıttım ama bitmedi. Kaç tane artıyor?','bip':'Bölünmüyor, bip! Kaç tane artıyor?'})
s('say.dilim',{'zeynep':'{Fr} benim!','selim':'{Fr} lütfen!','nermin':'{Fr} yeter yavrum.','riza':'{Fr} tayfaya!','oya':'{Fr} bana yeter.','bip':'Bip! {Fr}.'})
s('say.kalan',{'n':'Bu kadarını yedim. Gerisi duruyor.','riza':'Bunu yedim. Gerisi tayfaya!','bip':'Bip! Bu kısmı yedim. Kalanı ölç.'})
s('say.buyuk',{'n':'Büyük olan dilimi istiyorum!','oya':'Çok acıktım. Hangi dilim daha büyük?','bip':'Bip! Daha büyük dilim gerekli.'})
s('say.denk',{'n':'{Fr} lütfen. Ama pizza {d} dilim!','bip':'{Fr}. Ama {d} dilime kesilmiş, bip!'})
s('say.saat',{'riza':'Gemim {at} kalkıyor!','nermin':'{At} çayım demlenir.','oya':'Dersim {at} başlıyor.','selim':'{At} işim bitiyor.','zeynep':'Otobüsüm {at}! Kur haydi!','bip':'Bip! {At} alarm çalsın.'})
s('say.piser',{'n':'Çörekler {at} girdi, {e} dakika pişecek.','bip':'Kek {at} girdi, {e} dakika pişecek.'})
s('say.oruntu',{'n':'Raf yarım kaldı. Sırada ne var?','nermin':'Vitrini tamamla yavrum. Sırada ne var?','zeynep':'Sıradakini bulabilir misin?'})
s('say.oruntu3',{'n':'Bu sıra daha uzun. Sırada ne var?','zeynep':'Bu daha uzun! Bulabilir misin?'})
SS='{s, select, 2 {%s} 3 {%s} 4 {%s} 5 {%s} other {%s}}'
s('say.dizi',{'n':'Numaralar artıyor. Sıradaki kaç?','selim':'Raf numaraları '+SS%('ikişer','üçer','dörder','beşer','onar')+' gidiyor. Sıradaki?','oya':SS%('İkişer ikişer','Üçer üçer','Dörder dörder','Beşer beşer','Onar onar')+' artıyor. Devam et bakalım.'})
s('say.geri',{'n':'Sayılar iniyor. Sıradaki kaç?','riza':'Demir al! '+SS%('İkişer ikişer','Üçer üçer','Dörder dörder','Beşer beşer','Onar onar')+' iniyoruz.'})
s('say.kose',{'n':'Bu kurabiye kalıbının kaç köşesi var?','bip':'Bu kalıbın kaç köşesi var, bip?'})
# hata anında müşterinin sözü
s('oops',{'more':'Bu bana çok oldu!','less':'Hâlâ eksik gibi!','other':'Benim istediğim bu değildi.','clock':'Bu saat bana uymuyor.','hmm':'Hımm, bir daha bakalım mı?'})
s('cap',{'sayAloud':'Dokunurken sesli say','oneMore':'Bir {fruit} daha koy','fill':'Meyveleri kutulara koy','row5':'Üst sıra dolunca 5 eder','glow':'Parlayan kutuları doldur','firstBox':'Önce ilk kutuyu doldur','countUp':'{a, select, 5 {5’ten} 6 {6’dan} 7 {7’den} 8 {8’den} other {9’dan}} 10’a doğru say','whiteYellow':'{n} beyaz, {n} sarı','allShared':'Hepsi dağıtıldı','oneSlice':'Bir dilime dokun','slices':'Vereceğin dilimlere dokun','oneMoreSlice':'Bir dilim daha seç','picked':'{n} dilim seçtin','sameSize':'Aynı büyüklükte dilim seç','left':'Dışarıda kalan','unit':'Tekrar eden parçayı bul','last5':'Son rakam 5, 0, 5, 0…','last0':'Son rakam hep 0','corners':'Köşelere dokunarak say','tapRemove':'Geri almak için üstüne dokun'})
s('go',{'bell':'Zili çal','change':'Para üstünü ver','carton':'Koliyi ver','plates':'Tabakları ver','pizza':'Pizzayı ver','clock':'Saat hazır'})
s('tool',{'row':'Bir sıra diz','rowBack':'Sırayı al','each':'Her tabağa 1','undo':'Geri al','short':'Kısa kol','long':'Uzun kol','plus':'{name}, ileri','minus':'{name}, geri','slice':'{n}. dilim','plate':'{k}. tabak, {n} kurabiye','corner':'{n}. köşe','clockIs':'Kısa kol {h}, uzun kol {m} dakikada'})
s('ask',{'fruits':'Hepsi kaç meyve?','fruitsExam':'Toplam kaç meyve?','change':'Para üstü kaç lira?','eggs':'Kaç yumurta etti?','eggsExam':'Kaç yumurta var?','each':'Bir tabakta kaç tane var?','rest':'Kaç kurabiye arttı?','left':'Pizzanın ne kadarı kaldı?','bigger':'Büyük olana dokun','same':'Hangisi {k} ile aynı?','cake':'Kek ne zaman çıkar?','fruitNext':'Sıradaki meyve hangisi?','numNext':'Sıradaki sayı kaç?','corners':'Kaç köşesi var?'})
s('exam',{'title':'Usta sınavı','lives':'Hata hakkı','livesLeft':'{n} hata hakkın var','almost':'Az kaldı!','almostText':'Usta olmaya çok yakınsın. En çok şu seviyede takıldın:','practice':'Bu seviyeyi çalış','retry':'Sınava yeniden gir'})
s('cheer',{'great':'Harika!','streak':'{n} doğru üst üste','plus':'+{n}','passed':'Seviye bitti!','noMistake':'Hiç hata yapmadın!','tip':'Püf noktası'})
# teşhis: çocuğa / veliye
DI={
'iki_kez_saydi':('Bir meyveyi iki kez saydın. Her meyveye <b>bir kez</b> dokun, bir sayı söyle.','Sayarken aynı nesneyi iki kez sayıyor.'),
'bastan_saydi':('Saymaya baştan başladın. <b>Büyük sayıdan</b> başla, küçüğü üstüne say.','Toplarken üstüne saymak yerine baştan sayıyor.'),
'bir_fazla':('Bir tane <b>fazla</b> oldu. Her birine bir kez dokunarak say.','Sayarken bir fazla buluyor.'),
'bir_eksik':('Bir tane <b>eksik</b> kaldı. Her birine bir kez dokunarak say.','Sayarken bir eksik buluyor.'),
'toplami_soyledi':('Toplamı söyledin. Sepette zaten {a} tane var, yalnız <b>eksik olanı</b> koy.','Eksik olan yerine toplamı söylüyor.'),
'onlugu_unuttu':('Onluğu unuttun. Bir kutu dolunca 10 eder: <b>10 ve {rest}</b>.','10’u geçince onluğu unutuyor.'),
'birini_atladi':('Bir meyveyi atladın. Siparişteki <b>bütün meyveleri</b> topla.','Toplarken sayılardan birini atlıyor.'),
'baska_meyve':('Araya başka bir meyve karıştı. <b>Balondaki meyvelere</b> bir daha bak.','Siparişte olmayan meyveyi de koyuyor.'),
'sayilar_karisti':('Sayılar yer değiştirdi. <b>Hangi meyveden</b> kaç tane, bir daha bak.','Hangi meyveden kaç tane olduğunu karıştırıyor.'),
'fiyati_verdi':('Fiyatı geri verdin. Para üstü, verilen paradan <b>artan</b> kısımdır.','Para üstü yerine fiyatı geri veriyor.'),
'besligi_bir_saydi':('5 liralık <b>tek başına 5 eder</b>. Onu bir tane 1 gibi sayma.','5 liralığı bir tane 1 gibi sayıyor.'),
'on_fazla':('<b>10 fazla</b> verdin. Fiyattan 20’ye adım adım say.','Para üstünde 10 fazla veriyor.'),
'on_lirayi_unuttu':('10 lirayı unuttun. Önce 10’a git, sonra <b>10 daha</b> ekle.','Para üstünde 10’u vermeyi unutuyor.'),
'ikinci_urunu_unuttu':('Ürünlerden birini unuttun. Önce <b>iki fiyatı</b> topla.','İki ürün alınınca birini hesaba katmıyor.'),
'onlukta_sasti':('Onlukta şaştın. Önce <b>en yakın onluğa</b> çık, sonra onar say.','Büyük çıkarmalarda bir onluk şaşıyor.'),
'carpma_yerine_topladi':('İki sayıyı topladın. {a} × {b}, <b>{a} tane {b}</b> demek.','Çarpmak yerine topluyor.'),
'sirayla_karisti':('Sıra sayısı ile sıradaki yumurta karıştı. <b>{a} sıra</b> olacak.','Sıra sayısı ile sıradaki sayıyı karıştırıyor.'),
'son_sirayi_unuttu':('Son sırayı unuttun. <b>{a} sıra</b> olana kadar diz.','Son sırayı saymayı unutuyor.'),
'yarisini_saydi':('Yarısını saydın. Dörtlü sıra, ikili sıranın <b>iki katıdır</b>.','İki katını almayı unutuyor.'),
'esit_degil':('Tabaklar eşit değil. Sırayla <b>birer birer</b> dağıt.','Tabakları eşit yapmadan bırakıyor.'),
'disarida_kaldi':('Dışarıda kurabiye kaldı. <b>Hepsi bitene kadar</b> dağıt.','Hepsini dağıtmadan bırakıyor.'),
'bolme_yerine_cikardi':('Çıkarma yaptın. {a} kurabiyeyi {b} tabağa <b>eşit dağıt</b>.','Bölmek yerine çıkarıyor.'),
'yarida_durdu':('Yarı yolda durdun. Bir kez <b>daha ikiye</b> böl.','Dörde bölerken ikiye bölünce duruyor.'),
'tabak_sayisini_soyledi':('Bu tabak sayısı. Soru, <b>bir tabakta</b> kaç kurabiye olduğu.','Bölmede tabak sayısını cevap sanıyor.'),
'tabaktakini_soyledi':('Tabaktakini söyledin. <b>Dışarıda kalanı</b> say.','Artan yerine tabaktakini söylüyor.'),
'alttaki_kadar_verdi':('Alttaki sayı kadar verdin. O sayı <b>kaç eş dilim olduğunu</b> söyler.','Kesirde alttaki sayı kadar dilim veriyor.'),
'kalani_verdi':('Kalan dilimi seçtin. <b>Üstteki sayı</b> kaç dilim vereceğini söyler: {a}.','Verilen dilimle kalan dilimi karıştırıyor.'),
'dilimde_sasti':('Dilimleri sayarken şaştın. <b>Üstteki sayıya</b> bak: {a}.','Çok dilimli pizzada dilim sayısını şaşırıyor.'),
'yeneni_soyledi':('Yenen dilimleri söyledin. Soru, <b>kalan</b> dilimler.','Kalan yerine yeneni söylüyor.'),
'buyuk_sayi_sandi':('Alttaki sayı büyüdükçe dilim <b>küçülür</b>. Pizzalara bir daha bak.','Alttaki sayı büyükse kesri büyük sanıyor.'),
'dilim_sayisi_ayni':('Dilimler küçüldü, sayı aynı kaldı. <b>Aynı yeri</b> kaplayana kadar dilim ekle.','Denk kesirde yalnız dilim sayısına bakıyor.'),
'kollar_karisti':('Kollar yer değiştirdi. <b>Kısa kol saati</b>, uzun kol dakikayı gösterir.','Kısa kol ile uzun kolu karıştırıyor.'),
'bucukta_kisa_kol':('Buçukta kısa kol iki sayının <b>tam ortasında</b> durur.','Buçukta kısa kolu ortaya getirmiyor.'),
'sayiyi_dakika_sandi':('Uzun kol her sayıda <b>5 dakika</b> ilerler. {k} sayısı {m} dakika eder.','Uzun kolun gösterdiği sayıyı dakika sanıyor.'),
'bir_saat_ileri':('Bir saat ileri gittin. “Çeyrek kala”, o saate <b>15 dakika var</b> demek.','Çeyrek kalada saati bir ileri kuruyor.'),
'saat_artmadi':('60 dakika dolunca <b>saat bir artar</b>, dakika baştan başlar.','60 dakika dolunca saati artırmıyor.'),
'sureyi_eklemedi':('Bu, başlangıç saati. <b>{e} dakikayı</b> da ekle.','Geçen süreyi eklemeyi unutuyor.'),
'kisa_kol_baska':('Uzun kol tamam! <b>Kısa kol</b> başka bir saati gösteriyor.','Kısa kolu yerleştirirken şaşırıyor.'),
'uzun_kol_baska':('Kısa kol tamam! <b>Uzun kol</b> başka bir dakikayı gösteriyor.','Uzun kolu yerleştirirken şaşırıyor.'),
'son_gordugu':('Son gördüğünü söyledin. Örüntüyü <b>baştan, sesli</b> oku.','Örüntüde son gördüğünü tekrarlıyor.'),
'ikili_sandi':('Tekrar eden parça <b>üç meyvelik</b>. Onu bul, baştan başlat.','Üçlü örüntüyü ikili sanıyor.'),
'bir_artti_sandi':('Yalnız 1 artırdın. İki komşu sayının <b>farkına</b> bak.','Sayıların hep 1 arttığını sanıyor.'),
'fazla_zipladi':('Fazla zıpladın. Sayılar her adımda <b>{s}</b> artıyor.','Sayı dizisinde fazla atlıyor.'),
'artiyor_sandi':('Sayılar <b>azalıyor</b>. Bir kere daha çıkar.','Azalan diziyi artıyor sanıyor.'),
'koseyi_iki_kez':('Başladığın köşeyi iki kez saydın. <b>İlk köşeyi</b> aklında tut.','Başladığı köşeyi iki kez sayıyor.'),
'genel_sayma':('Sayı tutmadı. <b>Tek tek, sesli</b> sayalım.','Sayarak toplarken zorlanıyor.'),
'genel_para':('Para üstü tutmadı. <b>Fiyattan başla</b>, verilen paraya kadar say.','Para üstü hesaplarken zorlanıyor.'),
'genel_koli':('Koli tutmadı. <b>{a} sıra</b>, her sırada {b} yumurta olacak.','Sıra sıra dizerek çarparken zorlanıyor.'),
'genel_tabak':('Tabaklar tutmadı. Kurabiyeleri <b>sırayla birer birer</b> dağıt.','Eşit paylaştırırken zorlanıyor.'),
'genel_dilim':('Dilim sayısı tutmadı. <b>Üstteki sayı</b> kaç dilim vereceğini söyler.','Kesir kadar dilim verirken zorlanıyor.'),
'genel_kesir':('Bu, aynı büyüklükte değil. <b>Boyalı yere</b> bir daha bak.','Kesirleri karşılaştırırken zorlanıyor.'),
'genel_saat':('Saat tutmadı. Önce <b>uzun kolu</b>, sonra kısa kolu kur.','Saati kurarken zorlanıyor.'),
'genel_oruntu':('Sırada başka bir meyve var. Örüntüyü <b>baştan, sesli</b> oku.','Örüntüyü sürdürürken zorlanıyor.'),
'genel_dizi':('Sıradaki bu değil. İki komşu sayının <b>farkına</b> bak.','Sayı dizisinin farkını bulurken zorlanıyor.'),
'genel_kose':('Köşe sayısı tutmadı. Bir köşeden başla, <b>parmağınla dolaş</b>.','Şekillerin köşelerini sayarken zorlanıyor.')}
for k,(c,p) in DI.items(): t[f'diag.{k}.child']=c; t[f'diag.{k}.parent']=p
# ders adımları
s('les.say',{'title':'Birlikte sayalım','1':'Her meyveye bir kez dokun, her dokunuşta bir sayı söyle.','2':'Son söylediğin sayı {n}. Demek ki {n} tane!','cap1':'Bir dokunuş, bir sayı','cap2':'Son sayı, hepsi demek'})
s('les.topla',{'title':'{a} + {b}','1':'Önce büyük sayıyı alalım: {x}.','2':'Şimdi küçüğü üstüne say: {seq}.','3':'Hepsi birlikte {n} etti!','cap1':'Büyük sayıdan başla','cap2':'Üstüne say','cap3':'{a} + {b} = {n}'})
s('les.onluk',{'title':'{a} + {b}','1':'İlk kutuda {a} tane var. 10 olması için {k} tane gerek.','2':'{b} sayısını böl: {k} tanesi ilk kutuya, {r} tanesi ikinci kutuya.','3':'Bir kutu 10, yanında {r}. Hepsi {n}!','cap1':'Önce 10 yap','cap2':'Kalanı ikinci kutuya koy','cap3':'10 + {r} = {n}'})
s('les.on',{'title':'10’a tamamla','1':'Kutuda 10 yer var. {a} tanesi dolu.','2':'Boş yerleri say: {n}. {a} ile {n} arkadaş, 10 ederler.','cap1':'Dolu yerleri gör','cap2':'{a} + {n} = 10'})
s('les.uc',{'title':'{a} + {b} + {c}','1':'Önce iki sayıyı toplayalım: {x} + {y} = {z}.','2':'Kalan {w} tanesini üstüne say: {n}!','cap1':'10 yapan ikili varsa ondan başla','cap2':'{z} + {w} = {n}'})
s('les.para',{'title':'{g} − {a}','0':'Önce iki fiyatı topla: {x} + {y} = {a}.','1':'Fiyattan başla: {a}. Verilen paraya, {g} sayısına kadar yürüyeceğiz.','2':'Adım adım git. Adımları toplayınca para üstü çıkar: {n}.','cap0':'{x} + {y} = {a}','cap1':'Fiyattan başla','cap2':'{g} − {a} = {n}'})
s('les.koli',{'title':'{a} × {b}','1':'Bir sırada {b} yumurta var.','2':'{a} sıra dizdim. Sayalım: {seq}.','cap1':'Bir sıra: {b}','cap2':'{a} × {b} = {n}'})
s('les.tabak',{'title':'{a} ÷ {b}','1':'Her tabağa birer kurabiye koy. Sonra bir tur daha.','2':'Kurabiyeler bitince dur. Her tabakta {n} tane oldu!','cap1':'Sırayla, birer birer','cap2':'{a} ÷ {b} = {n}'})
s('les.artan',{'title':'{a} ÷ {b}','1':'Her tabağa eşit koydum: {q} tane.','2':'Bir tur daha yetmiyor. Dışarıda {n} kurabiye kaldı.','cap1':'Önce eşit dağıt','cap2':'Artan: {n}'})
s('les.kesir',{'1':'Alttaki sayıya bak: {b}. Pizzayı {b} eş dilime kestim.','2':'Üstteki sayı {a}. {a} dilim senin olunca {fr} olur.','cap1':'Altta hepsi','cap2':'Üstte aldığın, altta hepsi'})
s('les.kalan',{'title':'Kaçı kaldı?','1':'Bütün pizza {b} dilimdi. {a} dilim yendi.','2':'Kalan dilimleri say: {n}. Alttaki sayı değişmez.','cap1':'Boş yerler yenen dilimler','cap2':'Üstte kalan, altta hepsi'})
s('les.buyuk',{'title':'Hangisi büyük?','1':'Aynı pizza. Biri {x} dilime, öbürü {y} dilime kesilmiş.','2':'Az dilime kesilince her dilim daha büyük olur.','cap1':'Pizzalar aynı büyüklükte','cap2':'Az dilim, büyük dilim'})
s('les.denk',{'title':'Aynı büyüklükte','1':'Pizzanın şu kadarını istiyoruz: {fr}.','2':'Her dilimi {k} parçaya böldüm. Aynı yer şimdi {n} dilim.','cap1':'Boyalı yere bak','cap2':'Yer aynı, dilim çok'})
s('les.saat',{'title':'Saati kuralım','1':'Uzun kol dakikayı gösterir. {m} dakika için {k} sayısına gelir.','2':'Kısa kol saati gösterir. {pos, select, full {Tam {h} sayısının üstünde.} half {{h} ile {h2} arasında, tam ortada.} other {{h} sayısını biraz geçti.}}','cap1':'Uzun kol: dakika','cap2':'Kısa kol: saat'})
s('les.piser',{'title':'{t} + {e}','1':'Uzun kol her sayıda 5 dakika ilerler. {e} dakika, {k} sayı demek.','2':'Uzun kol {k} sayı ilerleyince saat {n} olur.','cap1':'5, 10, 15 diye say','cap2':'{t} + {e} → {n}'})
s('les.oruntu',{'title':'Örüntüyü bul','1':'Tekrar eden parçayı buldum. Hep aynı sırayla geliyor.','2':'Parçayı baştan başlat. Sırada bu var!','cap1':'Tekrar eden parça','cap2':'Baştan başlat'})
s('les.dizi',{'title':'Kaçar kaçar?','1':'İki komşu sayıya bak: {x} ile {y}. Aralarında {s} var.','up':'Hep {s} artıyor. {l} sayısına {s} ekle: {n}.','down':'Hep {s} azalıyor. {l} sayısından {s} çıkar: {n}.','cap1':'Farkı bul','capUp':'{l} + {s} = {n}','capDown':'{l} − {s} = {n}'})
s('les.kose',{'title':'Köşeleri say','1':'Bir köşeden başla, parmağınla kenarı izle.','2':'Başladığın yere dönünce dur. {n} köşe var!','cap1':'İlk köşeyi aklında tut','cap2':'Her köşe bir kez'})
# bölge sonu
s('shell',{'lit':'{region} ışıklandı!','text':'{done, plural, =7 {Bütün bölgeler tamam. Kabuk ışıl ışıl!} other {Kabukta artık # bölge parlıyor.}}','friend':'Yeni arkadaş','friendText':'Artık dükkânına uğrayacak.','badge':'Yeni rozet','badgeName':'{topic} ustası','fullName':'Kabuk ustası','freeText':'6 bölgenin ilk kapısı da açık. Hangisini denemek istersin?'})
s('decor',{'kedi':'Kedi','saksi':'Saksı','balon':'Balon','lamba':'Lamba','tabela':'Tabela','hali':'Halı','have':'Var','buy.balon':'Balonu al, {n} altın','buy.lamba':'Lambayı al, {n} altın','buy.tabela':'Tabelayı al, {n} altın','buy.hali':'Halıyı al, {n} altın','need':'{n} altın daha gerek','place':'Dükkâna koy','hide':'Dükkândan kaldır','price':'{name}, {n} altın'})
s('gate',{'title':'Burası büyüklere özel','ask':'Şu üç sayıya sırayla dokunun:','list':'{a}, {b}, {c}','enter':'Veli bölümüne geç','again':'Olmadı. Yeni sayılara bakın.'})
s('parent',{'week.deniz':'Deniz’in haftası','week.kaan':'Kaan’ın haftası','week.ada':'Ada’nın haftası','report':'Haftalık rapor','summary':'Bu hafta {d, plural, other {# gün}}, toplam {m, plural, other {# dakika}} çalıştı.','empty':'Bu hafta henüz oynanmadı. İlk seviyeden sonra burada özet göreceksiniz.','stuck':'Takıldığı yer','stuckText':'{text} Bu hafta {n, plural, other {# kez}} oldu.','noStuck':'Bu hafta takılmadı','noStuckText':'Son 7 günde tekrar eden bir hata görünmüyor.','home':'Evde 3 dakika','region':'{topic}: 7 seviyeden {n} tanesi bitti','more':'36 seviye daha var','moreText':'Çıkarmadan kesirlere, saatten örüntülere. Tek ödemeyle açılır.','seeFull':'Tam sürümü gör'})
s('act',{'say':'Masaya 8 kaşık koyun. Birlikte sayın, sonra karıştırıp bir daha sayın. Sayı değişti mi, sorun.','topla':'8 fasulyeye 5 tane daha ekleyin. Önce 10’luk bir grup yapın, sonra kalanı söyletin.','para':'Bir oyuncağa 7 lira fiyat koyun, 10 lira verin. Para üstünü 7’den 10’a sayarak versin.','koli':'Düğmeleri 3 sıra, her sırada 4 tane dizin. Önce tek tek, sonra dörder dörder sayın.','tabak':'12 üzümü 3 tabağa birer birer dağıtın. “Her tabakta kaç tane oldu?” diye sorun.','kesir':'Bir elmayı dörde bölün. “Bana dörtte üçünü ver” deyin, sonra “Sana ne kadar kaldı?” diye sorun.','saat':'Kollu bir saate birlikte bakın. “Yarım saat sonra kollar nerede olur?” diye sorun, sonra bakın.','oruntu':'Kaşık, çatal, kaşık, çatal dizin. Sıradakini sorun, sonra kendi örüntüsünü kursun.','kose':'Evde üçgen, kare ve altıgen arayın. Köşelerini parmağıyla dolaşarak saysın.'})
s('set',{'lang':'Dil','digits':'Rakamlar','sfx':'Efekt sesleri','haptics':'Titreşim','reduce':'Hareketi azalt','voice':'Sesli anlatım','music':'Müzik','limit':'Günlük oyun süresi','limitOff':'Kapalı','limitMin':'{n} dk','fullOpen':'Tam sürüm açık','fullClosed':'Tam sürüm','restore':'Geri yükle','reset':'İlerlemeyi sıfırla','resetTitle':'Her şey silinsin mi?','resetText':'Yıldızlar, altınlar, süsler ve rapor silinir. Satın alımınız durur.','resetYes':'Evet, sıfırla','resetNo':'Vazgeç','support':'Destek','privacy':'Gizlilik','terms':'Kullanım şartları','version':'Sürüm {v} ({b})','back':'Veli paneline dön','on':'Açık','off':'Kapalı'})
s('sleep',{'title':'Bugünlük bu kadar','text':'Tosbi uyuyor. Yarın dükkânda görüşürüz!','add':'10 dakika daha','home':'Haritaya dön'})
s('road',{'title':'Bu yol bir büyükle açılıyor','textFirst':'İlk seviyeyi bitirdin! Devamı için bir büyüğünü çağır ya da başka bir bölgenin ilk kapısını dene.','text':'Buradan sonrası için bir büyüğünü çağır. Açık olan seviyeleri istediğin kadar oynayabilirsin.','call':'Büyüğümü çağır','other':'Başka bölge dene'})
s('call',{'title':'Telefonu bir büyüğüne ver','titlePad':'iPad’i bir büyüğüne ver','text':'Gerisini o halleder. Açılınca {region} bölgesinin {n}. seviyesinden devam edersin.','here':'Büyüğüm yanımda','keep':'Oynamaya devam et'})
s('buy',{'title':'Tek ödeme, bütün kabuk','open':'13 seviye şimdi açık','more':'36 seviye daha açılacak','b1':'6 bölgenin tamamı ve usta sınavları','b2':'Abonelik yok, reklam yok','b3':'Aynı mağaza hesabıyla bütün cihazlarınızda','pay':'{price} öde, hepsini aç','once':'Bir kez ödersiniz, süresi dolmaz.','restore':'Satın alımı geri yükle','loading':'Fiyat alınıyor…','noStore':'Mağazaya ulaşılamadı','noStoreText':'İnternet bağlantınızı kontrol edip yeniden deneyin.','working':'Mağaza bekleniyor…',
 'pendTitle':'Onay bekleniyor','pendText':'Aile yöneticisine istek gitti. Onayladığı an bütün bölgeler kendiliğinden açılır.','pendPlay':'Bu sırada oyna','pendAgain':'İsteği yeniden gönder',
 'okTitle':'Kabuğun tamamı açıldı!','okCount':'49 seviye açık','okText.deniz':'Teşekkürler. Deniz kaldığı yerden devam edebilir.','okText.kaan':'Teşekkürler. Kaan kaldığı yerden devam edebilir.','okText.ada':'Teşekkürler. Ada kaldığı yerden devam edebilir.','okGo.deniz':'Telefonu Deniz’e ver','okGo.kaan':'Telefonu Kaan’a ver','okGo.ada':'Telefonu Ada’ya ver',
 'failTitle':'Ödeme tamamlanmadı','failText':'Mağaza ödemeyi onaylamadı. Bağlantınızı ve mağazadaki ödeme yönteminizi kontrol edip yeniden deneyin.','notNow':'Şimdi değil',
 'noneTitle':'Bu hesapta alım yok','noneText':'Tam sürümü aldığınız mağaza hesabıyla giriş yapıp yeniden arayın.','search':'Yeniden ara','seeFull':'Tam sürümü gör'})
json.dump(t,open('src/i18n/locales/tr.json','w'),ensure_ascii=False,indent=1)
print(len(t),'anahtar')
