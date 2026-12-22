import { AreaCode } from './common.models';

export type MaterialKind = 'conteudo' | 'habilidade';

/** Material de estudo da plataforma: uma aula por objeto de conhecimento da BNCC e por habilidade fundamental. */
export interface MaterialSummaryDto {
  code: string; title: string; kind: MaterialKind; areaCode: AreaCode | null;
  subject: string | null; unit: string | null; bncc: string | null; minutes: number; summary: string;
}
export interface MaterialDto { info: MaterialSummaryDto; markdown: string; }
export interface MaterialLinkDto { code: string; title: string; minutes: number; }
