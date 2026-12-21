import { Preferences } from '@capacitor/preferences';
export const readKey = async (key: string) => (await Preferences.get({ key })).value;
export const writeKey = (key: string, value: string) => Preferences.set({ key, value });
