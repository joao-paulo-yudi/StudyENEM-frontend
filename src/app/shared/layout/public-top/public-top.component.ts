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
        <nav class="public-sections" aria-label="Seções">
          <a routerLink="/enem" routerLinkActive="active" class="public-link">Questões do ENEM</a>
          <a routerLink="/materiais" routerLinkActive="active" class="public-link">Materiais</a>
          <a routerLink="/como-funciona" routerLinkActive="active" class="public-link">Como funciona</a>
        </nav>
        <div class="public-account">
          <a routerLink="/login" class="btn btn-secondary account-btn">Entrar</a>
          <a routerLink="/login" [queryParams]="{ modo: 'cadastro' }" class="btn btn-primary account-btn">Criar conta</a>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .public-top { background: var(--surface); border-bottom: 1px solid var(--line); padding-top: env(safe-area-inset-top); }
    /*
     * Celular: logo e conta na primeira linha; as seções numa segunda linha que rola na horizontal,
     * em vez de três linhas quebradas. Telas largas: tudo numa linha só.
     */
    .public-top-inner {
      max-width: var(--content-w); margin: 0 auto; padding: 10px 16px 0;
      display: grid; grid-template-columns: auto 1fr; grid-template-areas: 'logo account' 'sections sections';
      align-items: center; gap: 4px 12px;
    }
    .public-logo { grid-area: logo; display: inline-flex; }
    /* Entrar (contornado) e Criar conta (preenchido) são as ações principais: botões de verdade, bem separados. */
    .public-account { grid-area: account; justify-self: end; display: flex; align-items: center; gap: 10px; }
    .account-btn { height: 40px; padding: 0 16px; font-size: 14px; font-weight: 700; white-space: nowrap; }
    .public-sections {
      grid-area: sections; display: flex; gap: 4px; margin: 0 -16px; padding: 2px 12px 6px;
      overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch;
    }
    .public-sections::-webkit-scrollbar { display: none; }
    .public-link {
      flex: none; color: var(--ink-2); font-weight: 600; font-size: 14px; padding: 8px 10px; border-radius: 8px;
      white-space: nowrap; transition: color .2s, background-color .2s;
    }
    .public-link:hover, .public-link.active { color: var(--brand-ink); }
    .public-sections .public-link.active { background: var(--brand-soft); }
    @media (min-width: 861px) {
      .public-top-inner {
        padding: 12px 32px; grid-template-columns: auto 1fr auto; grid-template-areas: 'logo sections account';
      }
      .public-sections { margin: 0; padding: 0; justify-content: flex-end; overflow: visible; }
      .public-sections .public-link.active { background: none; }
      .public-account { gap: 12px; margin-left: 12px; padding-left: 24px; border-left: 1px solid var(--line); }
      .account-btn { height: 42px; padding: 0 20px; }
    }
  `],
})
export class PublicTopComponent {}
