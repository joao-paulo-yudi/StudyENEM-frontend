import { ChangeDetectionStrategy, Component, ElementRef, HostListener, ViewChild, effect, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SessionService } from '../../../core/auth/session.service';
import { LayoutService } from '../../../core/layout/layout.service';
import { daysUntilEnem, enemDateLabel } from '../../../core/utils/enem-calendar';
import { IconComponent, IconName } from '../../ui/icon/icon.component';
import { LogoComponent } from '../../ui/logo/logo.component';

interface NavItem { path: string; label: string; icon: IconName; }

export const NAV_ITEMS: NavItem[] = [
  { path: '/home',       label: 'Início',     icon: 'home' },
  { path: '/simulado',   label: 'Simulados',  icon: 'exam' },
  { path: '/desempenho', label: 'Desempenho', icon: 'chart' },
  { path: '/plano',      label: 'Plano de estudos', icon: 'plan' },
  { path: '/questoes',   label: 'Questões',   icon: 'bank' },
];

/** Cabeçalho fixo: marca, navegação principal, contagem até o ENEM e conta do estudante. */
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

  @ViewChild('menuButton') private menuButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('drawer') private drawer?: ElementRef<HTMLElement>;
  private wasOpen = false;

  constructor() {
    // Abre o menu com o foco dentro dele e, ao fechar, devolve o foco ao botão que o abriu.
    effect(() => {
      const open = this.layout.menuOpen();
      if (open) setTimeout(() => this.drawer?.nativeElement.querySelector<HTMLElement>('a, button')?.focus());
      else if (this.wasOpen) setTimeout(() => this.menuButton?.nativeElement.focus());
      this.wasOpen = open;
    });
  }

  get initials(): string {
    const parts = (this.session.name ?? '').trim().split(/\s+/);
    return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
  }

  logout() {
    this.layout.closeMenu();
    this.session.clear();
    this.router.navigate(['/login']);
  }

  @HostListener('document:keydown.escape')
  onEscape() { this.layout.closeMenu(); }
}
