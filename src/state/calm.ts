import { getSave } from './save';
const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
/** Hareketi azalt: uygulama ayarı ya da sistem ayarı. */
export const calm = () => getSave().reduce || !!mq?.matches;
