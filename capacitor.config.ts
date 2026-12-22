import type { CapacitorConfig } from '@capacitor/cli';
import uygulama from './uygulama.json';

// Paket kimliği tek yerde: uygulama.json. Xcode tarafına scripts/ios-ayar.mjs yazar.
const config: CapacitorConfig = {
  appId: uygulama.paket,
  appName: uygulama.ad,
  webDir: 'dist',
  backgroundColor: '#ff9058',
  ios: { contentInset: 'never', scrollEnabled: false, backgroundColor: '#ff9058', preferredContentMode: 'mobile', webContentsDebuggingEnabled: false },
};
export default config;
