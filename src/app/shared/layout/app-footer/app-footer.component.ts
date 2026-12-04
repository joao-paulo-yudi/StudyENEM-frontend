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
          <a routerLink="/legal/privacidade">Privacidade</a>
          <a routerLink="/legal/termos">Termos</a>
          <button type="button" (click)="cookies.openPanel()">Cookies</button>
          <a routerLink="/legal/sobre">Sobre</a>
        </nav>
      </div>
    </footer>
  `,
  styles: [`
    .footer { border-top: 1px solid var(--line); margin-top: auto; }
    .footer-inner {
      max-width: var(--content-w); margin: 0 auto; padding: 18px 32px calc(18px + env(safe-area-inset-bottom));
      display: flex; align-items: center; justify-content: space-between; gap: 8px 20px; flex-wrap: wrap;
      font-size: 12.5px; color: var(--muted);
    }
    .footer-links { display: flex; gap: 4px 16px; flex-wrap: wrap; }
    .footer-links a, .footer-links button {
      color: var(--muted); background: none; border: none; padding: 2px 0; cursor: pointer; font: inherit;
    }
    .footer-links a:hover, .footer-links button:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
    @media (max-width: 860px) { .footer-inner { padding-left: 20px; padding-right: 20px; } }
  `],
})
export class AppFooterComponent {
  readonly cookies = inject(CookieConsentService);
  readonly LEGAL = LEGAL;
}
