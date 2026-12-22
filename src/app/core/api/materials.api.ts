import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { shareReplay } from 'rxjs';
import { API_URL } from './api-base';
import { MaterialDto, MaterialSummaryDto } from '../models';

/** Materiais de estudo da plataforma (públicos, sem login). */
@Injectable({ providedIn: 'root' })
export class MaterialsApi {
  private http = inject(HttpClient);
  /** O índice só muda com um deploy: uma requisição por sessão. */
  private index$ = this.http.get<MaterialSummaryDto[]>(`${API_URL}/materials`).pipe(shareReplay(1));

  list() { return this.index$; }
  get(code: string) { return this.http.get<MaterialDto>(`${API_URL}/materials/${encodeURIComponent(code)}`); }
}
