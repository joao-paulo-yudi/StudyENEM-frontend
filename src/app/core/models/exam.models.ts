import { AreaCode, ForeignLanguage } from './common.models';
import { AlternativeDto } from './question.models';

/** Simulados: montagem, respostas e resultados. */
export interface StartAttemptDto {
  mode: 'geral' | 'foco'; count: number;
  areaCode?: AreaCode; topicId?: number;
  /** Código do objeto de conhecimento da BNCC (ex.: MAT-PRO), alternativa ao topicId. */
  topicCode?: string;
  /** Treino de uma habilidade fundamental (ex.: GRAFICO): questões de todas as áreas que a exigem. */
  foundationalSkillCode?: string;
  foreignLanguage: ForeignLanguage; timed: boolean;
  /** Edição do ENEM; sem ela, as questões são sorteadas entre todas. */
  year?: number;
}
export interface ExamQuestionDto {
  id: number; year: number; number: number;
  areaCode: AreaCode; areaName: string; subject: string; topic: string;
  foreignLanguage: ForeignLanguage | null;
  statement: string; alternatives: AlternativeDto[];
}
export interface StartAttemptResponseDto { attemptId: number; timeLimitSeconds: number | null; questions: ExamQuestionDto[]; }

export interface SubmitAnswerDto { questionId: number; selectedOption: string | null; timeSpentSeconds: number | null; }
export interface SubmitAttemptDto { timeTakenSeconds: number | null; answers: SubmitAnswerDto[]; }

/** Nota estimada pela TRI na escala do ENEM, erro-padrão e número de itens usados. */
export interface TriScoreDto { score: number; standardError: number; items: number; }

export interface AreaResultDto {
  areaCode: AreaCode; areaName: string; total: number; correct: number; percentage: number;
  tri: TriScoreDto | null; averageTimeSeconds: number | null;
}
export interface TopicResultDto { topicId: number; topic: string; subject: string; areaCode: AreaCode; total: number; correct: number; percentage: number; }
export interface AnswerResultDto {
  questionId: number; order: number; year: number; number: number;
  areaCode: AreaCode; subject: string; topic: string;
  selectedOption: string | null; correctOption: string | null; isCorrect: boolean; timeSpentSeconds: number | null;
}
export interface AttemptResultDto {
  attemptId: number; mode: string; areaCode: AreaCode | null; topic: string | null;
  startedAt: string; finishedAt: string; timeTakenSeconds: number | null;
  totalQuestions: number; correctAnswers: number; percentage: number; triAverage: number | null;
  byArea: AreaResultDto[]; byTopic: TopicResultDto[]; answers: AnswerResultDto[];
}
export interface AttemptSummaryDto {
  attemptId: number; date: string; mode: string; areaCode: AreaCode | null; topic: string | null;
  total: number; correct: number; percentage: number; triAverage: number | null;
  timeTakenSeconds: number | null; byArea: AreaResultDto[];
}
