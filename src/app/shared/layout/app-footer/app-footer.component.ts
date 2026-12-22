import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CookieConsentService, LEGAL } from '../../../core/legal/legal';

/** Rodapé discreto com os documentos legais e a identificação do projeto. */
@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer">
      <div class="footer-inner">
        <span>{{ LEGAL.product }} · projeto acadêmico gratuito · IFSP Campus Salto</span>
        <nav class="footer-links" aria-label="Informações legais">
          <a routerLink="/materiais">Materiais</a>
          <a routerLink="/como-funciona">Como funciona</a>
          <a routerLink="/legal/privacidade">Privacidade</a>
          <a routerLink="/legal/termos">Termos</a>
          <button type="button" (click)="cookies.openPanel()">Cookies</button>
          <a routerLink="/legal/sobre">Sobre</a>
        </nav>
      </div>
    </footer>
  `,
  styles: [`
    .footer { border-top: 1px solid var(--line); margin-top: auto; background: var(--surface); }
    .footer-inner {
      max-width: var(--content-w); margin: 0 auto; padding: 18px 16px calc(18px + env(safe-area-inset-bottom));
      display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center;
      font-size: 12.5px; color: var(--muted);
    }
    .footer-links { display: flex; justify-content: center; gap: 2px 6px; flex-wrap: wrap; }
    .footer-links a, .footer-links button {
      color: var(--muted); background: none; border: none; padding: 6px 6px; cursor: pointer; font: inherit;
      border-radius: 6px; transition: color .15s;
    }
    .footer-links a:hover, .footer-links button:hover { color: var(--brand-ink); text-decoration: underline; text-underline-offset: 3px; }
    /* Com a barra de abas, a área segura já fica abaixo dela. */
    :host-context(body.with-tabbar) .footer-inner { padding-bottom: 18px; }
    @media (min-width: 861px) {
      .footer-inner { flex-direction: row; justify-content: space-between; padding-left: 32px; padding-right: 32px; text-align: left; }
      .footer-links a, .footer-links button { padding: 2px 6px; }
    }
  `],
})
export class AppFooterComponent {
  readonly cookies = inject(CookieConsentService);
  readonly LEGAL = LEGAL;
}
