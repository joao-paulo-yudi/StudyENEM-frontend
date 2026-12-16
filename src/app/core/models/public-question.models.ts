import { AreaCode, ForeignLanguage } from './common.models';
import { QuestionBankItemDto } from './question.models';

/** Páginas públicas de questões (sem login): GET /api/public/questions/... */

/** Item da lista de questões de uma prova. `slug`: "42" ou, em língua estrangeira, "3-ingles". */
export interface PublicQuestionSummaryDto {
  slug: string; year: number; number: number; foreignLanguage: ForeignLanguage | null;
  areaCode: AreaCode; areaName: string; subject: string; topic: string;
  /** Começo do enunciado em texto simples. */
  excerpt: string;
}

export interface PublicQuestionDto {
  slug: string; question: QuestionBankItemDto;
  previousSlug: string | null; nextSlug: string | null;
}
