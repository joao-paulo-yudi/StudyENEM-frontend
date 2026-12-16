import { Component, ElementRef, HostListener, ViewChild, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CookieConsentService } from '../../core/legal/legal';
import { IconComponent } from '../ui/icon/icon.component';

/**
 * Aviso de cookies compacto no canto da tela. As opções têm o mesmo peso visual
 * (nenhuma é destacada para induzir o aceite) e o aviso não bloqueia o uso do app.
 * Também serve de painel de preferências, reaberto pelo rodapé ou pela tela Conta.
 */
@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  template: `
    @if (open()) {
      <section class="cookie-card" [attr.role]="custom() ? 'dialog' : 'region'"
               [attr.aria-modal]="custom() ? 'false' : null"
               aria-labelledby="cookie-title" #card tabindex="-1">
        <div class="cookie-head">
          <h2 id="cookie-title" class="cookie-title">{{ custom() ? 'Preferências de cookies' : 'Cookies e privacidade' }}</h2>
          @if (!consent.pending) {
            <button type="button" class="icon-btn cookie-x" (click)="consent.closePanel()" aria-label="Fechar preferências">
              <app-icon name="x" [size]="16" />
            </button>
          }
        </div>

        @if (!custom()) {
          <p class="cookie-text">
            Guardamos só o essencial no navegador para manter você conectado.
            @if (consent.adsAvailable()) {
              O Login com Google e os anúncios do Google, que ajudam a manter o app gratuito, são opcionais e só
              são carregados se você permitir.
            } @else {
              O Login com Google é opcional e só é carregado se você permitir.
            }
            <a routerLink="/legal/cookies">Política de Cookies</a>
          </p>
          <div class="cookie-actions">
            <button type="button" class="btn btn-sm btn-secondary" (click)="consent.necessaryOnly()">Só os necessários</button>
            <button type="button" class="btn btn-sm btn-secondary" (click)="consent.acceptAll()">Permitir todos</button>
            <button type="button" class="link cookie-more" (click)="customize()">Personalizar</button>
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
                <input id="cookie-google" type="checkbox" role="switch" class="switch" [(ngModel)]="google" name="google" />
              </label>
            </li>
            @if (consent.adsAvailable()) {
              <li>
                <label class="cookie-toggle-row" for="cookie-ads">
                  <div>
                    <div class="cookie-item">Anúncios</div>
                    <div class="cookie-desc">Mostra anúncios não personalizados do Google AdSense, que usa cookies próprios para
                      limitar repetições e combater fraudes. Seus dados de cadastro e de estudo não são enviados.</div>
                  </div>
                  <input id="cookie-ads" type="checkbox" role="switch" class="switch" [(ngModel)]="ads" name="ads" />
                </label>
              </li>
            }
          </ul>
          <p class="cookie-desc">
            @if (consent.adsAvailable()) {
              Não usamos cookies de análise de audiência nem anúncios personalizados.
            } @else {
              Não usamos cookies de publicidade nem de análise de audiência.
            }
            <a routerLink="/legal/cookies">Saiba mais</a></p>
          <div class="cookie-actions">
            <button type="button" class="btn btn-sm btn-primary" (click)="saveCustom()">Salvar escolhas</button>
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
  ads = false;

  @ViewChild('card') private card?: ElementRef<HTMLElement>;

  constructor() {
    // Reaberto pelo usuário: já mostra os interruptores, com as escolhas atuais, e recebe o foco.
    effect(() => {
      if (this.consent.panelOpen()) {
        this.google = this.consent.choices.google;
        this.ads = this.consent.choices.ads ?? false;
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
    this.ads = this.consent.choices.ads ?? false;
    this.custom.set(true);
  }

  saveCustom() { this.consent.save({ google: this.google, ads: this.ads }); }

  @HostListener('document:keydown.escape')
  onEscape() { if (this.consent.panelOpen()) this.consent.closePanel(); }
}
