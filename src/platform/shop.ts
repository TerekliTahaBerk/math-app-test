import { Capacitor, registerPlugin } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';
import { getSave, setSave } from '../state/save';

export type BuyResult = 'tamam' | 'bekliyor' | 'iptal' | 'olmadi';
/** Uygulamanın içindeki StoreKit 2 eklentisi: ios/App/App/MagazaPlugin.swift */
export interface Magaza {
  urun(): Promise<{ fiyat: string }>;
  satinAl(): Promise<{ durum: BuyResult }>;
  geriYukle(): Promise<{ acik: boolean; iptal?: boolean }>;
  durum(): Promise<{ acik: boolean }>;
  ac(o: { url: string }): Promise<void>;
  addListener(e: 'degisti', f: (d: { acik: boolean }) => void): Promise<PluginListenerHandle>;
}
declare global { interface Window { __sahteMagaza?: Partial<Magaza> } }
const native = registerPlugin<Magaza>('Magaza');
const none: Magaza = {
  urun: () => Promise.reject(new Error('mağaza yok')), satinAl: () => Promise.resolve({ durum: 'olmadi' }), geriYukle: () => Promise.reject(new Error('mağaza yok')), durum: () => Promise.reject(new Error('mağaza yok')),
  ac: ({ url }) => { window.open(url, '_blank', 'noopener'); return Promise.resolve(); }, addListener: () => Promise.resolve({ remove: () => Promise.resolve() }),
};
export const shop = (): Magaza => (Capacitor.isNativePlatform() ? native : { ...none, ...window.__sahteMagaza });
const apply = (acik: boolean) => { if (getSave().full !== acik) setSave({ full: acik }); };
/** Açılışta ve geri gelişte hakları okur; sonradan gelen onay ve iade olayını dinler. */
export const startShop = async () => {
  await shop().addListener('degisti', (d) => apply(d.acik));
  await refreshShop();
};
export const refreshShop = async () => { try { apply((await shop().durum()).acik); } catch { /* ulaşılamazsa son bilinen durum kalır */ } };
export const getPrice = async (): Promise<string | null> => { try { return (await shop().urun()).fiyat || null; } catch { return null; } };
export const buy = async (): Promise<BuyResult> => { try { const r = await shop().satinAl(); if (r.durum === 'tamam') apply(true); return r.durum; } catch { return 'olmadi'; } };
/** true bulundu, false bu hesapta yok, null mağazaya ulaşılamadı, 'iptal' mağaza girişinden vazgeçildi. */
export const restore = async (): Promise<boolean | null | 'iptal'> => { try { const r = await shop().geriYukle(); if (r.iptal) return 'iptal'; apply(r.acik); return r.acik; } catch { return null; } };
export const openLink = (url: string) => void shop().ac({ url }).catch(() => undefined);
