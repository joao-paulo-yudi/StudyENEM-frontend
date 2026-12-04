import { AreaCode } from './common.models';
import { AttemptSummaryDto, TriScoreDto } from './exam.models';
import { StudyPlanItemDto } from './study-plan.models';

/** Indicadores de desempenho (dashboard). */
export interface AreaPerformanceDto {
  areaCode: AreaCode; areaName: string; total: number; correct: number; percentage: number;
  tri: TriScoreDto | null; averageTimeSeconds: number | null;
}
export interface SubjectPerformanceDto { subject: string; areaCode: AreaCode; total: number; correct: number; percentage: number; }
export interface TopicPerformanceDto {
  topicId: number; topic: string; subject: string; areaCode: AreaCode;
  total: number; correct: number; percentage: number;
  /** Erros / questões respondidas no conteúdo (0 a 1). */
  difficultyIndex: number; averageTimeSeconds: number | null;
}
export interface ComparisonDto { currentPercentage: number; previousPercentage: number; percentageDelta: number; triAverageDelta: number | null; }
export interface PerformanceSummaryDto {
  studentName: string; totalAttempts: number; totalQuestions: number; totalCorrect: number;
  totalTimeSeconds: number; averageTimePerQuestion: number | null; triAverage: number | null;
  byArea: AreaPerformanceDto[]; bySubject: SubjectPerformanceDto[]; byTopic: TopicPerformanceDto[];
  history: AttemptSummaryDto[]; lastComparison: ComparisonDto | null; studyPlan: StudyPlanItemDto[];
}
