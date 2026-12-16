import { Component, ElementRef, NgZone, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthApi } from '../../core/api/auth.api';
import { GoogleIdentityService } from '../../core/auth/google-identity.service';
import { SessionService } from '../../core/auth/session.service';
import { apiErrorCode, apiErrorMessage } from '../../core/http/api-error';
import { CookieConsentService } from '../../core/legal/legal';
import { AuthResponseDto, SocialProvider } from '../../core/models';
import { ConsentFieldsComponent, consentError, emptyConsent, toConsentDto } from '../../shared/consent/consent-fields.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { LogoComponent } from '../../shared/ui/logo/logo.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, ConsentFieldsComponent, LogoComponent, IconComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  private auth = inject(AuthApi);
  private session = inject(SessionService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private google = inject(GoogleIdentityService);
  private zone = inject(NgZone);
  readonly cookies = inject(CookieConsentService);

  private googleClientId: string | null = null;

  /** O contêiner do Google só existe depois que a configuração o habilita; aí o botão é desenhado. */
  @ViewChild('googleButton') private set googleButton(ref: ElementRef<HTMLDivElement> | undefined) {
    if (ref && this.googleClientId) this.setupGoogle(ref.nativeElement, this.googleClientId);
  }

  mode = signal<'login' | 'signup'>('login');
  email = environment.loginPrefill?.email ?? '';
  password = environment.loginPrefill?.password ?? '';
  name = '';
  /** Aceite no cadastro por e-mail: começa vazio, nada pré-marcado. */
  consent = emptyConsent();
  /** Primeiro login com o Google: guarda o ID token até o usuário aceitar os termos. */
  googlePending = signal<string | null>(null);
  googleConsent = emptyConsent();
  showPw = signal(false);
  loading = signal(false);
  error = signal('');
  info = signal('');
  /**
   * Provedores de login social exibidos: só os que o servidor informa como configurados.
   * Sem nenhum, a tela mostra apenas o formulário de e-mail e senha.
   */
  providers = signal<SocialProvider[]>([]);

  ngOnInit() {
    // Links "Criar conta" das páginas públicas abrem direto na aba de cadastro.
    if (this.route.snapshot.queryParamMap.get('modo') === 'cadastro') this.mode.set('signup');
    if (this.route.snapshot.queryParamMap.get('conta') === 'excluida') {
      this.info.set('Sua conta e todos os seus dados foram excluídos.');
      // Na volta da exclusão, os campos não vêm preenchidos com a conta de demonstração.
      this.email = '';
      this.password = '';
    }
    this.auth.config().subscribe({
      next: config => {
        this.googleClientId = config.googleClientId;
        this.providers.set(config.providers.filter(p => p !== 'google' || !!config.googleClientId));
      },
      // Sem a configuração, a tela fica só com e-mail e senha.
      error: () => this.providers.set([]),
    });
  }

  setMode(mode: 'login' | 'signup') {
    if (this.mode() === mode) return;
    this.mode.set(mode);
    this.consent = emptyConsent();
    this.error.set('');
  }

  submit() {
    this.error.set('');
    if (this.loading()) return;

    if (this.mode() === 'login') {
      if (!this.email.trim() || !this.password) { this.error.set('Informe e-mail e senha.'); return; }
      this.loading.set(true);
      this.auth.login({ identifier: this.email.trim(), password: this.password }).subscribe({
        next: u => this.onAuth(u),
        error: err => { this.loading.set(false); this.error.set(apiErrorMessage(err, 'Não foi possível entrar. Tente novamente.')); },
      });
    } else {
      if (!this.name.trim() || !this.email.trim() || !this.password) { this.error.set('Preencha nome, e-mail e senha.'); return; }
      const consentProblem = consentError(this.consent);
      if (consentProblem) { this.error.set(consentProblem); return; }
      this.loading.set(true);
      this.auth.register({ name: this.name.trim(), email: this.email.trim(), password: this.password, consent: toConsentDto(this.consent) }).subscribe({
        next: u => this.onAuth(u),
        error: err => { this.loading.set(false); this.error.set(apiErrorMessage(err, 'Não foi possível criar a conta.')); },
      });
    }
  }

  private setupGoogle(container: HTMLElement, clientId: string) {
    // O callback do Google roda fora do Angular: NgZone.run devolve o fluxo para a aplicação.
    // Se o script do Google não carregar (rede, bloqueador), o botão some em vez de ficar quebrado.
    this.google
      .renderButton(container, clientId, credential => this.zone.run(() => this.loginWithGoogle(credential)))
      .catch(() => this.providers.update(list => list.filter(p => p !== 'google')));
  }

  /** O usuário escolheu o Google: registra a permissão e só então o script é carregado. */
  enableGoogle() {
    this.cookies.save({ ...this.cookies.choices, google: true });
  }

  private loginWithGoogle(credential: string) {
    if (this.loading()) return;
    this.error.set('');
    this.loading.set(true);
    this.auth.google({ credential }).subscribe({
      next: u => this.onAuth(u),
      error: err => {
        this.loading.set(false);
        // Conta nova: o servidor pede o aceite antes de criar o cadastro.
        if (apiErrorCode(err) === 'consent_required') {
          this.googleConsent = emptyConsent();
          this.googlePending.set(credential);
          return;
        }
        this.error.set(apiErrorMessage(err, 'Não foi possível entrar com o Google.'));
      },
    });
  }

  confirmGoogleSignup() {
    const credential = this.googlePending();
    if (!credential || this.loading()) return;
    const problem = consentError(this.googleConsent);
    if (problem) { this.error.set(problem); return; }
    this.error.set('');
    this.loading.set(true);
    this.auth.google({ credential, consent: toConsentDto(this.googleConsent) }).subscribe({
      next: u => this.onAuth(u),
      error: err => { this.loading.set(false); this.error.set(apiErrorMessage(err, 'Não foi possível criar a conta com o Google.')); },
    });
  }

  cancelGoogleSignup() {
    this.googlePending.set(null);
    this.error.set('');
  }

  private onAuth(response: AuthResponseDto) {
    this.session.setSession(response);
    this.loading.set(false);
    this.router.navigate(['/home']);
  }
}
