import type { CapacitorConfig } from '@capacitor/cli';
import uygulama from './uygulama.json';

// Paket kimliği tek yerde: uygulama.json. Xcode tarafına scripts/ios-ayar.mjs yazar.
const config: CapacitorConfig = {
  appId: uygulama.paket,
  appName: uygulama.ad,
  webDir: 'dist',
  backgroundColor: '#0e7c86',
  ios: { contentInset: 'never', scrollEnabled: false, backgroundColor: '#0e7c86', preferredContentMode: 'mobile', webContentsDebuggingEnabled: false },
};
export default config;
