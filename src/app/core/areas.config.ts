import { AreaCode } from './api.service';

export interface AreaConfig {
  code: AreaCode;
  name: string;
  short: string;
  color: string;
  /** Variante escura da cor da área para texto (contraste ≥ 4,5:1 sobre `soft` e branco). */
  ink: string;
  soft: string;
}

/** Áreas do conhecimento na ordem da prova do ENEM. */
export const AREA_LIST: AreaConfig[] = [
  { code: 'LC', name: 'Linguagens, Códigos e suas Tecnologias', short: 'Linguagens', color: '#8B5CF6', ink: '#6D28D9', soft: '#EEE7FD' },
  { code: 'CH', name: 'Ciências Humanas e suas Tecnologias', short: 'Ciências Humanas', color: '#E0732C', ink: '#9A3412', soft: '#FBEADB' },
  { code: 'CN', name: 'Ciências da Natureza e suas Tecnologias', short: 'Ciências da Natureza', color: '#059669', ink: '#047857', soft: '#DCF5EB' },
  { code: 'MT', name: 'Matemática e suas Tecnologias', short: 'Matemática', color: '#2563EB', ink: '#1D4ED8', soft: '#E2ECFE' },
];

export function getAreaByCode(code: string | null | undefined): AreaConfig | undefined {
  return AREA_LIST.find(a => a.code === code);
}

export function areaShort(code: string | null | undefined): string {
  return getAreaByCode(code)?.short ?? 'Geral';
}

export function areaColor(code: string | null | undefined): string {
  return getAreaByCode(code)?.color ?? '#888';
}

export function areaInk(code: string | null | undefined): string {
  return getAreaByCode(code)?.ink ?? '#4B5468';
}

export function areaSoft(code: string | null | undefined): string {
  return getAreaByCode(code)?.soft ?? '#F5F6FA';
}
