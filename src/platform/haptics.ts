import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { getSave } from '../state/save';
const run = (f: () => Promise<void>) => { if (getSave().haptics && Capacitor.isNativePlatform()) void f().catch(() => undefined); };
export const buzz = {
  light: () => run(() => Haptics.impact({ style: ImpactStyle.Light })),
  strong: () => run(() => Haptics.impact({ style: ImpactStyle.Heavy })),
  success: () => run(() => Haptics.notification({ type: NotificationType.Success })),
};
