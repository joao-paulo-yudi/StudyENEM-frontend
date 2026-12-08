import { AreaCode } from '../models';
import type { IconName } from '../../shared/ui/icon/icon.component';

export interface AreaConfig {
  code: AreaCode;
  name: string;
  short: string;
  /** Cor da área em gráficos, barras e marcadores. */
  color: string;
  /** Variante escura para texto (contraste ≥ 4,5:1 sobre `soft` e sobre branco). */
  ink: string;
  /** Fundo claro para etiquetas. */
  soft: string;
  /** Ícone que representa a área nos cartões. */
  icon: IconName;
}

/** Áreas do conhecimento na ordem da prova do ENEM. */
export const AREA_LIST: AreaConfig[] = [
  { code: 'LC', name: 'Linguagens, Códigos e suas Tecnologias', short: 'Linguagens', color: '#B03A82', ink: '#8E2A68', soft: '#F8E8F1', icon: 'book' },
  { code: 'CH', name: 'Ciências Humanas e suas Tecnologias', short: 'Ciências Humanas', color: '#C46A1B', ink: '#8F4A0C', soft: '#FAEEDF', icon: 'globe' },
  { code: 'CN', name: 'Ciências da Natureza e suas Tecnologias', short: 'Ciências da Natureza', color: '#1E8A5A', ink: '#146B44', soft: '#E2F3EA', icon: 'flask' },
  { code: 'MT', name: 'Matemática e suas Tecnologias', short: 'Matemática', color: '#2F5FD0', ink: '#2349A8', soft: '#E6EDFB', icon: 'calculator' },
];

const NEUTRAL = { color: '#8A8F98', ink: '#4A4F59', soft: '#F1F1EE' };

export function getAreaByCode(code: string | null | undefined): AreaConfig | undefined {
  return AREA_LIST.find(a => a.code === code);
}

export function areaShort(code: string | null | undefined): string {
  return getAreaByCode(code)?.short ?? 'Geral';
}

export function areaColor(code: string | null | undefined): string {
  return getAreaByCode(code)?.color ?? NEUTRAL.color;
}

export function areaInk(code: string | null | undefined): string {
  return getAreaByCode(code)?.ink ?? NEUTRAL.ink;
}

export function areaIcon(code: string | null | undefined): IconName {
  return getAreaByCode(code)?.icon ?? 'grid';
}

export function areaSoft(code: string | null | undefined): string {
  return getAreaByCode(code)?.soft ?? NEUTRAL.soft;
}
