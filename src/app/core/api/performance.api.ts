import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from './api-base';
import { PerformanceSummaryDto, StudyPlanDto } from '../models';

/** Indicadores de desempenho e plano de estudos. */
@Injectable({ providedIn: 'root' })
export class PerformanceApi {
  private http = inject(HttpClient);

  summary() { return this.http.get<PerformanceSummaryDto>(`${API_URL}/dashboard`); }
  studyPlan() { return this.http.get<StudyPlanDto>(`${API_URL}/studyplan`); }
}
