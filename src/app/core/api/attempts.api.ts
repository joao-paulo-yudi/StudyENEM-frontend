import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from './api-base';
import { AttemptResultDto, AttemptSummaryDto, StartAttemptDto, StartAttemptResponseDto, SubmitAttemptDto } from '../models';

/** Simulados: início, envio das respostas, resultado e histórico. */
@Injectable({ providedIn: 'root' })
export class AttemptsApi {
  private http = inject(HttpClient);

  start(dto: StartAttemptDto) { return this.http.post<StartAttemptResponseDto>(`${API_URL}/attempts`, dto); }
  submit(attemptId: number, dto: SubmitAttemptDto) {
    return this.http.post<AttemptResultDto>(`${API_URL}/attempts/${attemptId}/submit`, dto);
  }
  result(id: number) { return this.http.get<AttemptResultDto>(`${API_URL}/attempts/${id}`); }
  history() { return this.http.get<AttemptSummaryDto[]>(`${API_URL}/attempts`); }
}
