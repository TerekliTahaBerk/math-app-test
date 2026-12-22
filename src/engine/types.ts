export type Fruit = 'elma' | 'armut' | 'muz';
export type Item = 'kek' | 'süt' | 'bal' | 'ekmek';
export interface Part { nesne: Fruit; adet: number }
export interface Priced { urun: Item; fiyat: number }
export type Order =
  | { tip: 'say_ver'; nesne: Fruit; adet: number; cevap: number }
  | { tip: 'topla' | 'topla_sor'; parcalar: Part[]; cevap: number }
  | { tip: 'ona_tamamla'; nesne: Fruit; var: number; cevap: number }
  | { tip: 'para_ustu' | 'para_ustu_sor'; verilen: number; urunler: Priced[]; cevap: number }
  | { tip: 'koli_diz' | 'koli_sor'; sira: number; sirada: number; cevap: number }
  | { tip: 'paylastir' | 'tabakta_kac'; toplam: number; tabak: number; cevap: number }
  | { tip: 'artan'; toplam: number; tabak: number; tabakta: number; cevap: number }
  | { tip: 'dilim_ver'; pay: number; payda: number; cevap: number }
  | { tip: 'kalan_kesir'; yenen: number; payda: number; cevap: string }
  | { tip: 'buyuk_kesir'; kesirler: string[]; cevap: string }
  | { tip: 'denk_ver'; kesir: string; yeni_payda: number; cevap: number }
  | { tip: 'denk_sor'; kesir: string; yeni_payda: number; cevap: string }
  | { tip: 'saat_kur'; saat: number; dakika: number; cevap: string }
  | { tip: 'saat_sonra_kur' | 'saat_sonra_sor'; saat: number; dakika: number; ekle: number; cevap: string }
  | { tip: 'oruntu'; tekrar: Fruit[]; gosterilen: Fruit[]; cevap: Fruit }
  | { tip: 'sayi_dizisi'; gosterilen: number[]; adim: number; cevap: number }
  | { tip: 'kose_say'; kenar: number; cevap: number };
export type Tip = Order['tip'];

/** Çocuğun cevabı. 'deger' sözle söylenen bir sayı ya da saat gibi, tezgâhta kurulamayan cevaplar için de kullanılır. */
export type Answer =
  | { k: 'meyve'; sayi: Partial<Record<Fruit, number>> }
  | { k: 'doldur'; n: number }
  | { k: 'para'; p: number[] }
  | { k: 'sira'; n: number }
  | { k: 'tabak'; t: number[]; kalan: number }
  | { k: 'dilim'; n: number }
  | { k: 'saat'; kisa: number; dk: number }
  | { k: 'secim'; v: string | number }
  | { k: 'deger'; v: string | number };

export interface LevelDef {
  id: string; ad: string; ucretsiz: boolean; ekran: string; ilk_oyun: Order[]; puf: string;
  yakalanan_hata?: string; tekrar_uretec: string; sinav?: boolean; en_fazla_hata?: number;
}
export interface RegionDef { no: number; bolge: string; konu: string; seviyeler: LevelDef[] }

export const DIAG_IDS = [
  'iki_kez_saydi', 'bastan_saydi', 'bir_fazla', 'bir_eksik', 'toplami_soyledi', 'onlugu_unuttu', 'birini_atladi', 'baska_meyve', 'sayilar_karisti',
  'fiyati_verdi', 'besligi_bir_saydi', 'on_fazla', 'on_lirayi_unuttu', 'ikinci_urunu_unuttu', 'onlukta_sasti',
  'carpma_yerine_topladi', 'sirayla_karisti', 'son_sirayi_unuttu', 'yarisini_saydi',
  'esit_degil', 'disarida_kaldi', 'bolme_yerine_cikardi', 'yarida_durdu', 'tabak_sayisini_soyledi', 'tabaktakini_soyledi',
  'alttaki_kadar_verdi', 'kalani_verdi', 'dilimde_sasti', 'yeneni_soyledi', 'buyuk_sayi_sandi', 'dilim_sayisi_ayni',
  'kollar_karisti', 'bucukta_kisa_kol', 'sayiyi_dakika_sandi', 'bir_saat_ileri', 'saat_artmadi', 'sureyi_eklemedi', 'kisa_kol_baska', 'uzun_kol_baska',
  'son_gordugu', 'ikili_sandi', 'bir_artti_sandi', 'fazla_zipladi', 'artiyor_sandi', 'koseyi_iki_kez',
  'genel_sayma', 'genel_para', 'genel_koli', 'genel_tabak', 'genel_artan', 'genel_dilim', 'genel_kesir', 'genel_saat', 'genel_saat_sor', 'genel_oruntu', 'genel_dizi', 'genel_kose',
] as const;
export type DiagId = (typeof DIAG_IDS)[number];
export interface Diagnosis { id: DiagId; p: Record<string, string | number> }
