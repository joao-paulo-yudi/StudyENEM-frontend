import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from './api-base';
import { PublicQuestionDto, PublicQuestionSummaryDto } from '../models';

/** Questões oficiais abertas sem login, para as páginas públicas /enem/... */
@Injectable({ providedIn: 'root' })
export class PublicQuestionsApi {
  private http = inject(HttpClient);

  years() { return this.http.get<number[]>(`${API_URL}/public/questions`); }
  index(year: number) { return this.http.get<PublicQuestionSummaryDto[]>(`${API_URL}/public/questions/${year}`); }
  question(year: number, slug: string) {
    return this.http.get<PublicQuestionDto>(`${API_URL}/public/questions/${year}/${encodeURIComponent(slug)}`);
  }
}
