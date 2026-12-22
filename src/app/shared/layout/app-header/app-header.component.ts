import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SessionService } from '../../../core/auth/session.service';
import { LayoutService } from '../../../core/layout/layout.service';
import { daysUntilEnem, enemDateLabel } from '../../../core/utils/enem-calendar';
import { IconComponent, IconName } from '../../ui/icon/icon.component';
import { LogoComponent } from '../../ui/logo/logo.component';

interface NavItem { path: string; label: string; short: string; icon: IconName; }

export const NAV_ITEMS: NavItem[] = [
  { path: '/home',       label: 'Início',           short: 'Início',     icon: 'home' },
  { path: '/simulado',   label: 'Simulados',        short: 'Simulados',  icon: 'exam' },
  { path: '/desempenho', label: 'Desempenho',       short: 'Desempenho', icon: 'chart' },
  { path: '/plano',      label: 'Plano de estudos', short: 'Plano',      icon: 'plan' },
  { path: '/materiais',  label: 'Materiais',        short: 'Materiais',  icon: 'book' },
  { path: '/questoes',   label: 'Questões',         short: 'Questões',   icon: 'bank' },
];

/**
 * Cabeçalho fixo (marca, contagem até o ENEM e conta do estudante) e navegação principal:
 * no topo em telas largas, numa barra de abas inferior no celular.
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LogoComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.Default,
  templateUrl: './app-header.component.html',
  styleUrl: './app-header.component.css',
})
export class AppHeaderComponent {
  private router = inject(Router);
  readonly session = inject(SessionService);
  readonly layout = inject(LayoutService);
  readonly nav = NAV_ITEMS;
  readonly daysLeft = daysUntilEnem();
  readonly enemDate = enemDateLabel();

  get initials(): string {
    const parts = (this.session.name ?? '').trim().split(/\s+/);
    return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
  }

  logout() {
    this.session.clear();
    this.router.navigate(['/login']);
  }
}
