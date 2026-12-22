import { getSave } from '../state/save';
// Efekt sesleri public/ses altında, scripts/ses-uret.mjs ile üretilir. Web Audio, uygulamanın "ambient" ses oturumuyla sessiz anahtarına uyar.
export type Sfx = 'tik' | 'nota1' | 'nota2' | 'nota3' | 'nota4' | 'nota5' | 'nota6' | 'nota7' | 'nota8' | 'nota9' | 'nota10' | 'geri' | 'zil' | 'altin' | 'akor' | 'himm' | 'ruzgar' | 'yildiz';
const NAMES: Sfx[] = ['tik', 'nota1', 'nota2', 'nota3', 'nota4', 'nota5', 'nota6', 'nota7', 'nota8', 'nota9', 'nota10', 'geri', 'zil', 'altin', 'akor', 'himm', 'ruzgar', 'yildiz'];
let ctx: AudioContext | null = null;
const buf = new Map<Sfx, AudioBuffer>();
const load = async () => {
  if (!ctx) return;
  await Promise.all(NAMES.map(async (n) => { try { const r = await fetch(`./ses/${n}.m4a`); buf.set(n, await ctx!.decodeAudioData(await r.arrayBuffer())); } catch { /* ses yoksa sessiz devam */ } }));
};
/** İlk dokunuşta ses motorunu açar. */
/** iOS'ta oyunun sesi sessiz anahtarına uyar ve çalan müziği kesmez. */
const ambient = () => { const a = (navigator as { audioSession?: { type: string } }).audioSession; if (a) a.type = 'ambient'; };
export const wakeAudio = () => { if (!ctx) { try { ambient(); ctx = new AudioContext(); void load(); } catch { ctx = null; } } if (ctx && ctx.state !== 'running') void ctx.resume().catch(() => undefined); };
export const sleepAudio = () => { if (ctx?.state === 'running') void ctx.suspend().catch(() => undefined); };
export const play = (n: Sfx, delay = 0) => {
  if (!getSave().sfx || !ctx) return;
  const b = buf.get(n);
  if (!b) return;
  const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(ctx.currentTime + delay / 1000);
};
export const note = (k: number) => play(`nota${Math.min(10, Math.max(1, k))}` as Sfx);
