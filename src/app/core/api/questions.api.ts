import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from './api-base';
import { QuestionBankItemDto, QuestionCatalogDto } from '../models';

@Injectable({ providedIn: 'root' })
export class QuestionsApi {
  private http = inject(HttpClient);

  catalog() { return this.http.get<QuestionCatalogDto>(`${API_URL}/questions/catalog`); }
  bank() { return this.http.get<QuestionBankItemDto[]>(`${API_URL}/questions`); }
}
