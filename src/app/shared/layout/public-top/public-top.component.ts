import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LogoComponent } from '../../ui/logo/logo.component';

/** Cabeçalho das páginas públicas (início, questões do ENEM, materiais, como funciona) para quem não entrou na conta. */
@Component({
  selector: 'app-public-top',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="public-top">
      <div class="public-top-inner">
        <a routerLink="/" class="public-logo" aria-label="EstudEnem, página inicial"><app-logo /></a>
        <nav class="public-nav" aria-label="Principal">
          <a routerLink="/enem" routerLinkActive="active" class="public-link">Questões do ENEM</a>
          <a routerLink="/materiais" routerLinkActive="active" class="public-link">Materiais</a>
          <a routerLink="/como-funciona" routerLinkActive="active" class="public-link">Como funciona</a>
          <a routerLink="/login" class="public-link">Entrar</a>
          <a routerLink="/login" [queryParams]="{ modo: 'cadastro' }" class="btn btn-primary btn-sm">Criar conta</a>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .public-top { background: var(--surface); border-bottom: 1px solid var(--line); padding-top: env(safe-area-inset-top); }
    .public-top-inner {
      max-width: var(--content-w); margin: 0 auto; padding: 10px 16px;
      display: flex; align-items: center; justify-content: space-between; gap: 8px 16px; flex-wrap: wrap;
    }
    .public-logo { display: inline-flex; }
    .public-nav { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .public-link { color: var(--ink-2); font-weight: 600; font-size: 14px; padding: 8px 10px; border-radius: 8px; }
    .public-link:hover, .public-link.active { color: var(--brand-ink); }
    @media (min-width: 861px) { .public-top-inner { padding: 12px 32px; } }
  `],
})
export class PublicTopComponent {}
