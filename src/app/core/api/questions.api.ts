import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { shareReplay } from 'rxjs';
import { API_URL } from './api-base';
import { QuestionBankItemDto, QuestionCatalogDto } from '../models';

/**
 * Banco de questões (com login). Catálogo e banco só mudam com um deploy:
 * uma requisição por sessão, como já faz a API de materiais. Sem isso, cada
 * abertura da tela de questões baixava o banco inteiro de novo.
 */
@Injectable({ providedIn: 'root' })
export class QuestionsApi {
  private http = inject(HttpClient);
  private catalog$ = this.http.get<QuestionCatalogDto>(`${API_URL}/questions/catalog`).pipe(shareReplay(1));
  private bank$ = this.http.get<QuestionBankItemDto[]>(`${API_URL}/questions`).pipe(shareReplay(1));

  catalog() { return this.catalog$; }
  bank() { return this.bank$; }
}
