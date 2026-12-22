import { useEffect, useRef } from 'react';
import { mountDefs } from './art/art';
import { markTap } from './components/fly';
import { Kalkan } from './components/kalkan';
import { Stage } from './components/stage';
import { Acilis, Dil, Dukkan, Dukkanim, Harita, Hikaye, Kabuk, Karakter, Yol } from './screens/akis';
import { Oyun } from './screens/oyun';
import { Ayarlar, Bekliyor, Buyuk, GeriYukle, Kapi, Oldu, Olmadi, Satinal, Uyku, Veli } from './screens/veli';
import { guardClicks } from './state/bekle';
import { calm } from './state/calm';
import { setPoint, useScreen, useWipe, visitNo } from './state/nav';
import type { Screen } from './state/nav';
import { useSave } from './state/save';
import { wakeAudio } from './platform/sound';

const view = (x: Screen) => {
  switch (x.n) {
    case 'hikaye': return <Hikaye />;
    case 'acilis': return <Acilis />;
    case 'dil': return <Dil from={x.from} />;
    case 'karakter': return <Karakter />;
    case 'harita': return <Harita />;
    case 'yol': return <Yol r={x.r} card={x.card} lock={x.lock} />;
    case 'dukkan': return <Dukkan r={x.r} id={x.id} />;
    case 'oyun': return <Oyun id={x.id} />;
    case 'kabuk': return <Kabuk r={x.r} />;
    case 'dukkanim': return <Dukkanim />;
    case 'kapi': return <Kapi to={x.to} />;
    case 'veli': return <Veli />;
    case 'ayarlar': return <Ayarlar />;
    case 'buyuk': return <Buyuk r={x.r} no={x.no} />;
    case 'satinal': return <Satinal />;
    case 'bekliyor': return <Bekliyor />;
    case 'oldu': return <Oldu />;
    case 'olmadi': return <Olmadi />;
    case 'geriyukle': return <GeriYukle fail={x.fail} />;
    case 'uyku': return <Uyku />;
  }
};
const Ekran = ({ sc }: { sc: Screen }) => view(sc);
/** Dokunuşa bakan gözler ve uzun beklemede el sallama. */
const look = (x: number, y: number) => document.querySelectorAll<SVGGElement>('.bebek').forEach((e) => { const b = e.getBoundingClientRect(), dx = x - b.left - b.width / 2, dy = y - b.top - b.height / 2, d = Math.hypot(dx, dy) || 1; e.style.transform = `translate(${(dx / d) * 6}px, ${(dy / d) * 6}px)`; });
const rest = () => document.querySelectorAll<SVGGElement>('.bebek').forEach((e) => { e.style.transform = ''; });

export function App() {
  const sc = useScreen(), wipe = useWipe(), v = useSave(), defs = useRef<SVGDefsElement>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => { mountDefs(defs.current); return () => mountDefs(null); }, []);
  useEffect(guardClicks, []);
  useEffect(() => { document.body.classList.toggle('sakin', calm()); }, [v.reduce]);
  useEffect(() => {
    let idle = 0, back = 0;
    const greet = () => { if (!calm()) { box.current?.classList.add('selam'); setTimeout(() => box.current?.classList.remove('selam'), 2200); } idle = window.setTimeout(greet, 8000); };
    const key = () => document.body.classList.add('klavye');
    const down = (e: PointerEvent) => { document.body.classList.remove('klavye'); wakeAudio(); setPoint(e.clientX, e.clientY); markTap(e.clientX, e.clientY); clearTimeout(idle); idle = window.setTimeout(greet, 8000); if (!calm()) { look(e.clientX, e.clientY); clearTimeout(back); back = window.setTimeout(rest, 1400); } };
    idle = window.setTimeout(greet, 8000);
    document.addEventListener('pointerdown', down, { capture: true, passive: true });
    document.addEventListener('keydown', key, { capture: true });
    return () => { clearTimeout(idle); clearTimeout(back); document.removeEventListener('pointerdown', down, { capture: true }); document.removeEventListener('keydown', key, { capture: true }); };
  }, []);
  return (
    <div ref={box} style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}><defs ref={defs} /></svg>
      <Stage><Kalkan key={visitNo()}><main data-dil={v.lang}><Ekran sc={sc} /></main></Kalkan></Stage>
      {wipe && <div key={`${wipe.key}${wipe.phase}`} className={`gecis ${wipe.phase}`} style={{ left: wipe.x, top: wipe.y }} />}
    </div>
  );
}
