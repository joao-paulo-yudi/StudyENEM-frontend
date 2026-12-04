import { Injectable, signal } from '@angular/core';
import { AuthResponseDto, AuthUserDto } from '../models';

interface Session {
  token: string;
  expiresAt: string;
  user: AuthUserDto;
}

/**
 * Sessão do estudante: token JWT e dados do usuário, persistidos no localStorage.
 * A chave mantém o nome anterior (studyenem_session) para não desconectar quem já está logado.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly KEY = 'studyenem_session';
  private readonly session = signal<Session | null>(this.load());

  private load(): Session | null {
    // Chaves da versão anterior, que não usava token.
    localStorage.removeItem('studyenem_user');
    localStorage.removeItem('studyenem_student');

    const raw = localStorage.getItem(this.KEY);
    if (!raw) return null;
    try {
      const session = JSON.parse(raw) as Session;
      return session.token && session.user ? session : null;
    } catch {
      return null;
    }
  }

  get token(): string | null { return this.isLoggedIn ? this.session()!.token : null; }
  get user(): AuthUserDto | null { return this.session()?.user ?? null; }
  get name(): string | null { return this.session()?.user.name ?? null; }
  get firstName(): string { return (this.name ?? '').trim().split(/\s+/)[0] ?? ''; }
  get email(): string | null { return this.session()?.user.email ?? null; }

  get isLoggedIn(): boolean {
    const s = this.session();
    return !!s && new Date(s.expiresAt).getTime() > Date.now();
  }

  setSession(response: AuthResponseDto) {
    const session: Session = { token: response.token, expiresAt: response.expiresAt, user: response.user };
    this.session.set(session);
    localStorage.setItem(this.KEY, JSON.stringify(session));
  }

  /** Atualiza os dados do usuário guardados na sessão (por exemplo, após aceitar novos termos). */
  updateUser(user: AuthUserDto) {
    const s = this.session();
    if (!s) return;
    const session: Session = { ...s, user };
    this.session.set(session);
    localStorage.setItem(this.KEY, JSON.stringify(session));
  }

  clear() {
    this.session.set(null);
    localStorage.removeItem(this.KEY);
  }
}
