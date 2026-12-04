import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AccountApi } from '../../core/api/account.api';
import { SessionService } from '../../core/auth/session.service';
import { apiErrorMessage } from '../../core/http/api-error';
import { CookieConsentService, LEGAL, LEGAL_DOCS } from '../../core/legal/legal';
import { AccountDto } from '../../core/models';
import { ConsentFieldsComponent, consentError, emptyConsent, toConsentDto } from '../../shared/consent/consent-fields.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

/**
 * Conta e privacidade: dados do cadastro, aceite dos termos, preferências de cookies,
 * cópia dos dados (acesso/portabilidade) e exclusão da conta (LGPD art. 18).
 */
@Component({
  selector: 'app-conta',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, ConsentFieldsComponent, IconComponent],
  templateUrl: './conta.component.html',
  styleUrl: './conta.component.css',
})
export class ContaComponent implements OnInit {
  private accountApi = inject(AccountApi);
  private session = inject(SessionService);
  private router = inject(Router);
  readonly cookies = inject(CookieConsentService);
  readonly LEGAL = LEGAL;
  readonly docs = LEGAL_DOCS;

  account = signal<AccountDto | null>(null);
  loadError = signal(false);

  consent = emptyConsent();
  consentBusy = signal(false);
  consentMsg = signal('');

  exportBusy = signal(false);
  exportMsg = signal('');

  confirmation = '';
  password = '';
  deleteBusy = signal(false);
  deleteError = signal('');

  ngOnInit() { this.load(); }

  load() {
    this.loadError.set(false);
    this.accountApi.get().subscribe({
      next: a => this.account.set(a),
      error: () => this.loadError.set(true),
    });
  }

  ageLabel(a: AccountDto) {
    if (a.ageGroup === 'adulto') return '18 anos ou mais';
    if (a.ageGroup === 'adolescente') return `Entre ${LEGAL.minAge} e 17 anos${a.guardianConsent ? ' · com autorização do responsável' : ''}`;
    return 'Não informada';
  }

  accessLabel(a: AccountDto) {
    return [a.hasPassword ? 'E-mail e senha' : null, a.hasGoogle ? 'Google' : null].filter(Boolean).join(' e ') || '–';
  }

  acceptTerms() {
    const problem = consentError(this.consent);
    if (problem) { this.consentMsg.set(problem); return; }
    this.consentMsg.set('');
    this.consentBusy.set(true);
    this.accountApi.acceptTerms(toConsentDto(this.consent)).subscribe({
      next: user => {
        this.session.updateUser(user);
        this.consentBusy.set(false);
        this.consent = emptyConsent();
        this.load();
      },
      error: err => {
        this.consentBusy.set(false);
        this.consentMsg.set(apiErrorMessage(err, 'Não foi possível registrar o aceite.'));
      },
    });
  }

  downloadData() {
    this.exportMsg.set('');
    this.exportBusy.set(true);
    this.accountApi.export().subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `estudenem-meus-dados-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        this.exportBusy.set(false);
        this.exportMsg.set('Arquivo gerado. Confira a pasta de downloads.');
      },
      error: () => {
        this.exportBusy.set(false);
        this.exportMsg.set('Não foi possível gerar o arquivo. Tente novamente.');
      },
    });
  }

  get canDelete() {
    const a = this.account();
    return !!a && !a.isDemo && this.confirmation.trim().toUpperCase() === 'EXCLUIR' && (!a.hasPassword || !!this.password);
  }

  deleteAccount() {
    if (!this.canDelete || this.deleteBusy()) return;
    this.deleteError.set('');
    this.deleteBusy.set(true);
    this.accountApi.delete({ confirmation: this.confirmation.trim(), password: this.password || null }).subscribe({
      next: () => {
        this.session.clear();
        this.router.navigate(['/login'], { queryParams: { conta: 'excluida' } });
      },
      error: err => {
        this.deleteBusy.set(false);
        this.deleteError.set(apiErrorMessage(err, 'Não foi possível excluir a conta.'));
      },
    });
  }
}
