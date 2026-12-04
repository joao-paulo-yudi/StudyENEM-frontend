import { AreaCode, Priority } from './common.models';

/** Plano de estudos. */
export interface StudyPlanItemDto {
  topicId: number; topic: string; subject: string; areaCode: AreaCode;
  priority: Priority; difficultyIndex: number; mastery: number; attempts: number; reason: string;
  /** Posição do conteúdo na ordem sugerida de estudo. */
  step: number;
  estimatedMinutes: number;
  recommendedQuestions: number;
  /** Vazia no resumo do dashboard; preenchida em GET /studyplan. */
  resources: StudyResourceDto[];
}

export type ResourceKind = 'video' | 'exercicio' | 'material';

/** Fonte de estudo recomendada, já com a busca do conteúdo aplicada à URL. */
export interface StudyResourceDto {
  kind: ResourceKind; title: string; provider: string; url: string; description: string | null;
}
export type TaskAction = 'treinar' | 'simulado' | 'revisar';

export interface StudyPlanTaskDto {
  /** Nulo nas tarefas que não são de um conteúdo (simulado e revisão de domingo). */
  topicId: number | null;
  topic: string; subject: string; areaCode: AreaCode | null; activity: string; minutes: number;
  action: TaskAction;
}
export interface StudyPlanDayDto { day: string; totalMinutes: number; tasks: StudyPlanTaskDto[]; }
export interface StudyPlanDto {
  totalTopics: number; highPriority: number; mediumPriority: number; lowPriority: number;
  estimatedMinutes: number; items: StudyPlanItemDto[]; schedule: StudyPlanDayDto[];
}
