import { useEffect } from 'react';
import { currentLang, uses } from '../i18n';
/** Sesli anlatım: ses/<dil>/<anahtar>.m4a dosyaları public/ses/ altına gelince bu bayrak açılır. Kapalıyken ilgili düğmeler görünmez. Anahtarlar ve cümleler: ses/satirlar.csv (scripts/ses-satirlari.mjs). */
export const VOICE_ENABLED = false as boolean;
let el: HTMLAudioElement | null = null;
export const stopVoice = () => { el?.pause(); el = null; };
export const say = (key: string) => { if (!VOICE_ENABLED) return; stopVoice(); el = new Audio(`./ses/${currentLang()}/${key}.m4a`); void el.play().catch(() => undefined); };
/** Açıklama cümlesinin anahtarı; cümlede geçen sayılar da anahtarın parçasıdır. */
export const diagKey = (d: { id: string; p?: Record<string, string | number> }) => ['aciklama', d.id, ...Object.keys(d.p ?? {}).filter((k) => uses(`diag.${d.id}.child`, k)).sort().map((k) => String(d.p?.[k]).replace(/[^0-9a-z]+/gi, '_'))].join('.');
/** Ekran açılınca bir cümle söyler. */
export const useSay = (key: string | null) => useEffect(() => { if (key) say(key); }, [key]);
