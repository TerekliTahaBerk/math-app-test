import uygulama from '../uygulama.json';
import { currentLang } from './i18n';
declare const __SURUM__: string, __DERLEME__: string;
export const VERSION = __SURUM__, BUILD = __DERLEME__;
export const siteLink = (page: 'privacy' | 'terms' | 'support') => `${uygulama.site}/${currentLang().toLowerCase()}/${page}/`;
