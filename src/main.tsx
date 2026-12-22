import '@fontsource/lalezar/latin-400.css';
import '@fontsource/lalezar/latin-ext-400.css';
import '@fontsource/lalezar/arabic-400.css';
import '@fontsource/lalezar/vietnamese-400.css';
import '@fontsource/baloo-bhaijaan-2/latin-500.css';
import '@fontsource/baloo-bhaijaan-2/latin-700.css';
import '@fontsource/baloo-bhaijaan-2/latin-800.css';
import '@fontsource/baloo-bhaijaan-2/latin-ext-500.css';
import '@fontsource/baloo-bhaijaan-2/latin-ext-700.css';
import '@fontsource/baloo-bhaijaan-2/latin-ext-800.css';
import '@fontsource/baloo-bhaijaan-2/arabic-500.css';
import '@fontsource/baloo-bhaijaan-2/arabic-700.css';
import '@fontsource/baloo-bhaijaan-2/arabic-800.css';
import '@fontsource/baloo-bhaijaan-2/vietnamese-500.css';
import '@fontsource/baloo-bhaijaan-2/vietnamese-700.css';
import '@fontsource/baloo-bhaijaan-2/vietnamese-800.css';
import './components/effects.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadLang, missing } from './i18n';
import { refreshShop, startShop } from './platform/shop';
import { sleepAudio, wakeAudio } from './platform/sound';
import { stopVoice } from './platform/voice';
import { holdLeft } from './state/bekle';
import { show } from './state/nav';
import type { Screen } from './state/nav';
import { flushSave, getSave, loadSave, setSave } from './state/save';
import type { Save } from './state/save';

declare global { interface Window { __tosbi?: { show: (s: Screen) => void; set: (p: Partial<Save>) => void; get: () => Save; lang: typeof loadLang; missing: Set<string>; holdLeft: () => number } } }
const boot = async () => {
  await loadSave();
  const v = getSave();
  await loadLang(v.lang, v.arabDigits);
  show(v.storySeen ? { n: 'acilis' } : { n: 'hikaye' });
  createRoot(document.getElementById('root')!).render(<App />);
  void startShop();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { flushSave(); sleepAudio(); stopVoice(); } else { wakeAudio(); void refreshShop(); } });
};
// Otomatik testlerin ve ekran görüntülerinin kullandığı kapı; uygulama paketinde yoktur.
if (import.meta.env.MODE !== 'production') window.__tosbi = { show, set: setSave, get: getSave, lang: loadLang, missing, holdLeft };
void boot();
