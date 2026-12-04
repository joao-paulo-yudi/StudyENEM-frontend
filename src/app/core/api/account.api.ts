import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from './api-base';
import { AccountDto, AuthUserDto, ConsentDto, DeleteAccountDto } from '../models';

/** Conta e privacidade (LGPD, art. 18). */
@Injectable({ providedIn: 'root' })
export class AccountApi {
  private http = inject(HttpClient);

  get() { return this.http.get<AccountDto>(`${API_URL}/account`); }
  acceptTerms(dto: ConsentDto) { return this.http.post<AuthUserDto>(`${API_URL}/account/consent`, dto); }
  /** Cópia dos dados do usuário em JSON (portabilidade, LGPD art. 18, II e V). */
  export() { return this.http.get(`${API_URL}/account/export`, { responseType: 'blob' }); }
  delete(dto: DeleteAccountDto) { return this.http.delete<void>(`${API_URL}/account`, { body: dto }); }
}
