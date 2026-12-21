import { currentLang } from '../i18n';
/** Sesli anlatım: ses/<dil>/<anahtar>.m4a dosyaları public/ses/ altına gelince bu bayrak açılır. Kapalıyken ilgili düğmeler görünmez. */
export const VOICE_ENABLED = false as boolean;
let el: HTMLAudioElement | null = null;
export const stopVoice = () => { el?.pause(); el = null; };
export const say = (key: string) => { if (!VOICE_ENABLED) return; stopVoice(); el = new Audio(`./ses/${currentLang()}/${key}.m4a`); void el.play().catch(() => undefined); };
