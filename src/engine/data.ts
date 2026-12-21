import raw from '../../tasarim/seviyeler.json';
import type { LevelDef, RegionDef } from './types';

/** Sayıların tek kaynağı: tasarim/seviyeler.json */
export const REGIONS = (raw as unknown as { bolgeler: RegionDef[] }).bolgeler;
export const LEVELS: LevelDef[] = REGIONS.flatMap((r) => r.seviyeler);
const byId = new Map(LEVELS.map((l) => [l.id, l]));
export const level = (id: string): LevelDef => { const l = byId.get(id); if (!l) throw new Error(`Seviye yok: ${id}`); return l; };
export const regionOf = (id: string) => +id.split('-')[0] - 1;
export const levelNo = (id: string) => +id.split('-')[1];
export const levelId = (region: number, n: number) => `${region + 1}-${n}`;
