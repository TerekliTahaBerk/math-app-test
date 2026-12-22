/** Çift dokunuş koruması. Ekranda bir şey değişince kısa süre hiçbir düğme dokunuş almaz; hızlı ikinci dokunuş yeni çıkan düğmeye basmaz. */
const HOLD = 400;
let until = 0;
export const hold = () => { until = performance.now() + HOLD; };
/** Yeniden dokunulabilmesine kalan milisaniye. */
export const holdLeft = () => Math.max(0, until - performance.now());
/** Belgenin en üstünde durur; düğmelere giden dokunuşu yutar. */
export const guardClicks = () => {
  const eat = (e: MouseEvent) => { if (holdLeft() > 0) { e.stopPropagation(); e.preventDefault(); } };
  document.addEventListener('click', eat, { capture: true });
  return () => document.removeEventListener('click', eat, { capture: true });
};
