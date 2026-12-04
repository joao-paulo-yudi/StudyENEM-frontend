import { Component, ElementRef, HostListener, ViewChild, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CookieConsentService } from '../../core/legal';

/**
 * Aviso de cookies compacto no canto da tela. As opções têm o mesmo peso visual
 * (nenhuma é destacada para induzir o aceite) e o aviso não bloqueia o uso do app.
 * Também serve de painel de preferências, reaberto pelo rodapé ou pela tela Conta.
 */
@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    @if (open()) {
      <section class="cookie-card" [attr.role]="custom() ? 'dialog' : 'region'"
               [attr.aria-modal]="custom() ? 'false' : null"
               aria-labelledby="cookie-title" #card tabindex="-1">
        <div class="cookie-head">
          <h2 id="cookie-title" class="cookie-title">{{ custom() ? 'Preferências de cookies' : 'Cookies e privacidade' }}</h2>
          @if (!consent.pending) {
            <button type="button" class="cookie-x" (click)="consent.closePanel()" aria-label="Fechar preferências">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          }
        </div>

        @if (!custom()) {
          <p class="cookie-text">
            Guardamos só o essencial no navegador para manter você conectado. O Login com Google é opcional e
            só é carregado se você permitir.
            <a routerLink="/legal/cookies">Política de Cookies</a>
          </p>
          <div class="cookie-actions">
            <button type="button" class="btn btn-sm btn-soft" (click)="consent.necessaryOnly()">Só os necessários</button>
            <button type="button" class="btn btn-sm btn-soft" (click)="consent.acceptAll()">Permitir todos</button>
            <button type="button" class="btn-link cookie-more" (click)="customize()">Personalizar</button>
          </div>
        } @else {
          <ul class="cookie-list">
            <li>
              <div>
                <div class="cookie-item">Necessários</div>
                <div class="cookie-desc">Sessão de login e suas preferências. Sem eles o app não funciona.</div>
              </div>
              <span class="cookie-always">Sempre ativos</span>
            </li>
            <li>
              <label class="cookie-toggle-row" for="cookie-google">
                <div>
                  <div class="cookie-item">Login com Google</div>
                  <div class="cookie-desc">Carrega o serviço de login do Google (accounts.google.com), que pode usar cookies próprios.</div>
                </div>
                <input id="cookie-google" type="checkbox" role="switch" class="cookie-switch" [(ngModel)]="google" name="google" />
              </label>
            </li>
          </ul>
          <p class="cookie-desc">Não usamos cookies de publicidade nem de análise de audiência.
            <a routerLink="/legal/cookies">Saiba mais</a></p>
          <div class="cookie-actions">
            <button type="button" class="btn btn-sm btn-dark" (click)="saveCustom()">Salvar escolhas</button>
          </div>
        }
      </section>
    }
  `,
  styleUrl: './cookie-banner.component.css',
})
export class CookieBannerComponent {
  readonly consent = inject(CookieConsentService);
  /** Modo "personalizar": interruptores por categoria. */
  readonly custom = signal(false);
  google = false;

  @ViewChild('card') private card?: ElementRef<HTMLElement>;

  constructor() {
    // Reaberto pelo usuário: já mostra os interruptores, com as escolhas atuais, e recebe o foco.
    effect(() => {
      if (this.consent.panelOpen()) {
        this.google = this.consent.choices.google;
        this.custom.set(true);
        setTimeout(() => this.card?.nativeElement.focus());
      } else if (!this.consent.pending) {
        this.custom.set(false);
      }
    }, { allowSignalWrites: true });
  }

  open() { return this.consent.pending || this.consent.panelOpen(); }

  customize() {
    this.google = this.consent.choices.google;
    this.custom.set(true);
  }

  saveCustom() { this.consent.save({ google: this.google }); }

  @HostListener('document:keydown.escape')
  onEscape() { if (this.consent.panelOpen()) this.consent.closePanel(); }
}
