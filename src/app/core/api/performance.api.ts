import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from './api-base';
import { DiagnosisDto, PerformanceSummaryDto, StudyPlanDto } from '../models';

/** Indicadores de desempenho, diagnóstico das habilidades fundamentais e plano de estudos. */
@Injectable({ providedIn: 'root' })
export class PerformanceApi {
  private http = inject(HttpClient);

  summary() { return this.http.get<PerformanceSummaryDto>(`${API_URL}/dashboard`); }
  studyPlan() { return this.http.get<StudyPlanDto>(`${API_URL}/studyplan`); }
  /** Habilidades fundamentais, eixos cognitivos e desempenho pelas unidades da BNCC. */
  diagnosis() { return this.http.get<DiagnosisDto>(`${API_URL}/diagnosis`); }
}
