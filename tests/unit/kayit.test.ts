import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../src/engine/data';
import * as K from '../../src/state/save';

const hepsi = (n: number) => Object.fromEntries(LEVELS.map((l) => [l.id, n]));
const kayit = (x: Partial<K.Save>): K.Save => ({ ...K.fresh(), full: true, ...x });

describe('"Devam et" bütün bölgeler bitince', () => {
  it('yıldızı eksik seviyeye götürür, hangi bölgede olursa olsun', () => {
    expect(K.nextLevel(kayit({ stars: { ...hepsi(3), '5-3': 1 } }))).toBe('5-3');
  });
  it('en az yıldızlı olanı seçer', () => {
    expect(K.nextLevel(kayit({ stars: { ...hepsi(3), '2-4': 2, '6-1': 1 } }))).toBe('6-1');
  });
  it('hepsi üç yıldızsa en az oynananı seçer', () => {
    expect(K.nextLevel(kayit({ stars: hepsi(3), plays: { ...hepsi(4), '7-2': 1 } }))).toBe('7-2');
  });
  it('tam sürüm kapalıysa yalnız oynanabilen seviyelerden seçer', () => {
    expect(K.nextLevel(kayit({ full: false, stars: { ...hepsi(3), '5-3': 1, '1-4': 2 } }))).toBe('1-4');
  });
  it('bitmemiş bölge varken sıra değişmez', () => {
    expect(K.nextLevel(kayit({ stars: { '1-1': 1, '1-2': 3 } }))).toBe('1-3');
  });
});

describe('yarıda kalan seviye kayıtta durur', () => {
  const yarim = { id: '1-3', seed: -42, first: false, i: 2, errors: 1, tries: 0, hint: true, streak: 1, won: 10, wrong: { 2: 1 } };
  it('sağlam kayıt olduğu gibi okunur', () => {
    expect(K.repair({ ...kayit({}), half: yarim } as unknown as Record<string, unknown>)).toMatchObject({ half: yarim });
  });
  it.each([null, undefined, 7, 'x', { ...yarim, id: '9-9' }, { ...yarim, seed: 'x' }, { ...yarim, i: -1 }, { ...yarim, i: 1.5 }, { ...yarim, errors: null }, { ...yarim, wrong: 3 }, { ...yarim, wrong: { 2: 'x' } }])('bozuk yarım kayıt atılır: %j', (x) => {
    expect(K.repair({ ...kayit({ coins: 30 }), half: x } as unknown as Record<string, unknown>)).toMatchObject({ half: null, coins: 30 });
  });
  it('ilerleme sıfırlanınca yarım seviye de silinir', () => {
    K.setSave({ half: yarim } as Partial<K.Save>); K.resetProgress();
    expect(K.getSave()).toMatchObject({ half: null });
  });
});

describe('altının karşılığı', () => {
  it('bütün oyunu bitiren çocuk bütün süsleri alabilir ve elinde bir süslük altın kalmaz', () => {
    const kazanc = LEVELS.reduce((a, l) => a + l.ilk_oyun.length * 5, 0), fiyat = Object.values(K.DECOR_PRICE), artan = kazanc - fiyat.reduce((a, b) => a + b, 0);
    expect(artan).toBeGreaterThanOrEqual(0);
    expect(artan).toBeLessThan(Math.min(...fiyat.filter((x) => x > 0)));
  });
});
