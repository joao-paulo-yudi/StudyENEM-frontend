import { AreaCode, Priority } from './common.models';
import { FoundationalSkillResultDto } from './diagnosis.models';
import { MaterialLinkDto } from './material.models';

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
  /** Domínio estimado pelo rastreamento do conhecimento (0 a 100). */
  estimatedMastery: number | null;
  /** Menos de três respostas no conteúdo. */
  insufficientEvidence: boolean;
  /** Código do objeto de conhecimento na BNCC (ex.: MAT-PRO). */
  code: string | null;
  /** Aula da plataforma sobre o conteúdo. */
  material: MaterialLinkDto | null;
}

export type ResourceKind = 'video' | 'exercicio' | 'material';

/** Fonte de estudo recomendada, já com a busca do conteúdo aplicada à URL. */
export interface StudyResourceDto {
  kind: ResourceKind; title: string; provider: string; url: string; description: string | null;
}
export type TaskAction = 'treinar' | 'praticar' | 'simulado' | 'revisar';

export interface StudyPlanTaskDto {
  /** Nulo nas tarefas que não são de um conteúdo (simulado e revisão de domingo). */
  topicId: number | null;
  topic: string; subject: string; areaCode: AreaCode | null; activity: string; minutes: number;
  action: TaskAction;
  /** Tarefas de habilidade fundamental ("praticar"). */
  foundationalSkillId: number | null;
  /** Código do material da plataforma (conteúdo ou habilidade). */
  materialCode: string | null;
}
export interface StudyPlanDayDto { day: string; totalMinutes: number; tasks: StudyPlanTaskDto[]; }
export interface StudyPlanDto {
  totalTopics: number; highPriority: number; mediumPriority: number; lowPriority: number;
  estimatedMinutes: number; items: StudyPlanItemDto[]; schedule: StudyPlanDayDto[];
  /** Habilidades fundamentais com dificuldade ou atenção. */
  foundationalSkills: FoundationalSkillResultDto[];
}
