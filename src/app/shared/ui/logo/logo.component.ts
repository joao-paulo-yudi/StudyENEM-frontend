import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/**
 * Marca do estudenem: um "e" sobre um quadrado amarelo marca-texto, seguido do nome com
 * "enem" grifado. `variant="mark"` mostra só o símbolo (favicon, telas estreitas).
 */
@Component({
  selector: 'app-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="logo" [class.logo-lg]="size === 'lg'">
      <svg class="logo-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#FFD43B"/>
        <path d="M9.5 16.5H22.5A6.5 6.5 0 1 0 20.98 20.68" stroke="#16181D" stroke-width="2.8"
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
    .logo-mark { width: 28px; height: 28px; flex-shrink: 0; }
    .logo-word { font-size: 18px; font-weight: 750; letter-spacing: -.035em; line-height: 1; }
    .logo-hl { box-shadow: inset 0 -.36em 0 var(--hl); padding: 0 1px; }
    .logo-lg .logo-mark { width: 36px; height: 36px; }
    .logo-lg .logo-word { font-size: 24px; }
  `],
})
export class LogoComponent {
  @Input() variant: 'full' | 'mark' = 'full';
  @Input() size: 'md' | 'lg' = 'md';
}
