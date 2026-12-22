import { AreaCode } from './common.models';
import { MaterialLinkDto } from './material.models';

export type SkillStatus = 'dificuldade' | 'atenção' | 'adequada' | 'ponto forte' | 'poucos dados';
export type SkillGroup = 'leitura' | 'matematica' | 'raciocinio' | 'eixo';

/**
 * Habilidade fundamental (leitura de gráficos, cálculo, interpretação de texto…) no diagnóstico:
 * acertos observados × esperados pela TRI para o nível do estudante.
 */
export interface FoundationalSkillResultDto {
  id: number; code: string; name: string; group: SkillGroup; description: string;
  answered: number; correct: number; expected: number;
  /** Taxas em %; gap em pontos percentuais (observado − esperado). */
  observedRate: number; expectedRate: number; gap: number; z: number | null;
  status: SkillStatus; explanation: string; material: MaterialLinkDto | null;
}
export interface FoundationalSkillGroupDto { group: SkillGroup; label: string; skills: FoundationalSkillResultDto[]; }
export interface SkillTimelinePointDto { date: string; gap: Record<string, number | null>; }
export interface BnccUnitPerformanceDto { areaCode: AreaCode; unit: string; total: number; correct: number; percentage: number; topics: number; }
export interface DiagnosisDto {
  answeredQuestions: number;
  priorities: FoundationalSkillResultDto[];
  groups: FoundationalSkillGroupDto[];
  timeline: SkillTimelinePointDto[];
  byBnccUnit: BnccUnitPerformanceDto[];
}
