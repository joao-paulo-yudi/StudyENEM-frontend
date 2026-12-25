import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { API_URL } from './api-base';
import { PublicQuestionDto, PublicQuestionSummaryDto } from '../models';

/**
 * Questões oficiais abertas sem login, para as páginas públicas /enem/...
 * O conteúdo só muda com um deploy: anos, índices e questões ficam em cache
 * na sessão, sem baixar de novo a cada navegação entre páginas públicas.
 */
@Injectable({ providedIn: 'root' })
export class PublicQuestionsApi {
  private http = inject(HttpClient);
  private years$ = this.http.get<number[]>(`${API_URL}/public/questions`).pipe(shareReplay(1));
  private indexes = new Map<number, Observable<PublicQuestionSummaryDto[]>>();
  private questions = new Map<string, Observable<PublicQuestionDto>>();

  years() { return this.years$; }

  index(year: number) {
    let index$ = this.indexes.get(year);
    if (!index$) {
      index$ = this.http.get<PublicQuestionSummaryDto[]>(`${API_URL}/public/questions/${year}`).pipe(shareReplay(1));
      this.indexes.set(year, index$);
    }
    return index$;
  }

  question(year: number, slug: string) {
    const key = `${year}/${slug}`;
    let question$ = this.questions.get(key);
    if (!question$) {
      question$ = this.http.get<PublicQuestionDto>(
        `${API_URL}/public/questions/${year}/${encodeURIComponent(slug)}`).pipe(shareReplay(1));
      this.questions.set(key, question$);
    }
    return question$;
  }
}
