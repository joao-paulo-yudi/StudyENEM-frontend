import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from './api-base';
import { AuthConfigDto, AuthResponseDto, GoogleLoginDto, LoginDto, RegisterDto } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private http = inject(HttpClient);

  config() { return this.http.get<AuthConfigDto>(`${API_URL}/auth/config`); }
  login(dto: LoginDto) { return this.http.post<AuthResponseDto>(`${API_URL}/auth/login`, dto); }
  register(dto: RegisterDto) { return this.http.post<AuthResponseDto>(`${API_URL}/auth/register`, dto); }
  google(dto: GoogleLoginDto) { return this.http.post<AuthResponseDto>(`${API_URL}/auth/google`, dto); }
}
