import { AreaCode, ForeignLanguage } from './common.models';

/** Banco de questões. */
export interface TopicDto { id: number; name: string; questionCount: number; }
export interface SubjectDto { id: number; name: string; topics: TopicDto[]; }
export interface AreaCatalogDto { id: number; code: AreaCode; name: string; questionCount: number; subjects: SubjectDto[]; }
/** Edição do ENEM no banco e as línguas estrangeiras (questões 1 a 5) que ela tem. */
export interface EditionDto { year: number; foreignLanguages: ForeignLanguage[]; }
export interface QuestionCatalogDto { years: number[]; editions: EditionDto[]; areas: AreaCatalogDto[]; }

export interface AlternativeDto { letter: string; text: string; }

export interface QuestionBankItemDto {
  id: number; year: number; number: number; day: number;
  areaCode: AreaCode; areaName: string;
  subjectId: number; subject: string; topicId: number; topic: string;
  foreignLanguage: ForeignLanguage | null;
  skill: number; skillDescription: string;
  statement: string; alternatives: AlternativeDto[];
  correctOption: string | null;
  /** Dificuldade do item (parâmetro b do INEP) na escala do ENEM. */
  triDifficulty: number | null;
  triExclusionReason: string | null;
  /** Código do objeto de conhecimento na BNCC, que é também o endereço da aula (/materiais/MAT-POR). */
  topicCode?: string | null;
}
