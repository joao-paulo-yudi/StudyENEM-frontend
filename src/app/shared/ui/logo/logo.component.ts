import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/**
 * Marca do estudenem: um "e" sobre um quadrado em degradê amarelo → laranja, seguido do nome com
 * "enem" grifado. `variant="mark"` mostra só o símbolo; `tone="light"` é para fundos escuros.
 */
@Component({
  selector: 'app-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="logo" [class.logo-lg]="size === 'lg'" [class.logo-light]="tone === 'light'">
      <svg class="logo-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="logo-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0" stop-color="#FFD166"/>
            <stop offset="1" stop-color="#F26B3A"/>
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#logo-grad)"/>
        <path d="M9.5 16.5H22.5A6.5 6.5 0 1 0 20.98 20.68" stroke="#0F1B3D" stroke-width="2.8"
              stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      @if (variant === 'full') {
        <span class="logo-word">estud<span class="logo-hl">enem</span></span>
      } @else {
        <span class="sr-only">estudenem</span>
      }
    </span>
  `,
  styles: [`
    :host { display: inline-flex; }
    .logo { display: inline-flex; align-items: center; gap: 9px; color: var(--ink); }
    .logo-mark { width: 30px; height: 30px; flex-shrink: 0; filter: drop-shadow(0 3px 6px rgba(242, 107, 58, .35)); }
    .logo-word { font-size: 18px; font-weight: 800; letter-spacing: -.04em; line-height: 1; }
    .logo-hl { box-shadow: inset 0 -.36em 0 var(--hl); padding: 0 1px; }
    .logo-light { color: #fff; }
    .logo-light .logo-hl { box-shadow: none; color: var(--hl); }
    .logo-lg .logo-mark { width: 40px; height: 40px; }
    .logo-lg .logo-word { font-size: 26px; }
  `],
})
export class LogoComponent {
  @Input() variant: 'full' | 'mark' = 'full';
  @Input() size: 'md' | 'lg' = 'md';
  @Input() tone: 'dark' | 'light' = 'dark';
}
