import { Component, ElementRef, Input, ViewChild, computed, effect, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StudentService } from '../../core/student.service';
import { LayoutService } from '../../core/layout.service';
import { CookieConsentService } from '../../core/legal';

const NAV = [
  { id: 'home',       label: 'Início',            icon: 'home' },
  { id: 'simulado',   label: 'Simulados',          icon: 'play' },
  { id: 'desempenho', label: 'Desempenho',         icon: 'chart' },
  { id: 'plano',      label: 'Plano de Estudos',   icon: 'book' },
  { id: 'questoes',   label: 'Banco de Questões',  icon: 'list' },
];

/**
 * 1º dia do próximo ENEM. Atualize quando o INEP publicar o edital do ano (normalmente entre maio e junho)
 * e troque "estimated" para false. A previsão de 2027 segue o padrão de 2026 (domingos de novembro).
 */
const NEXT_ENEM = { firstDay: '2027-11-07', estimated: true };

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent {
  @Input() activeRoute = 'home';
  private router = inject(Router);
  private studentService = inject(StudentService);
  readonly layout = inject(LayoutService);
  readonly cookies = inject(CookieConsentService);
  readonly nav = NAV;

  @ViewChild('toggleBtn') private toggleBtn?: ElementRef<HTMLButtonElement>;

  constructor() {
    // Ao abrir a gaveta, leva o foco para dentro dela (teclado / leitor de tela).
    effect(() => {
      if (this.layout.drawerOpen()) setTimeout(() => this.toggleBtn?.nativeElement.focus());
    });
  }

  /** O trilho reduzido só existe no desktop; no mobile a gaveta abre sempre completa. */
  readonly collapsed = computed(() => this.layout.collapsed() && !this.layout.isMobile());
  /** Fora da tela e sem foco quando a gaveta está fechada no mobile. */
  readonly hidden = computed(() => this.layout.isMobile() && !this.layout.drawerOpen());

  get studentName() { return this.studentService.name ?? 'Estudante'; }
  get initials() {
    const n = this.studentName.trim().split(' ');
    return (n[0]?.[0] ?? '') + (n[1]?.[0] ?? '');
  }
  /** Dias até o 1º dia do próximo ENEM, contados entre datas locais (sem desvio de fuso). */
  get daysLeft() {
    const [y, m, d] = NEXT_ENEM.firstDay.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.max(0, Math.round((target.getTime() - today.getTime()) / 86400000));
  }

  /** Ex.: "1º dia · 7 nov 2027 · previsão". */
  get enemDateLabel() {
    const [y, m, d] = NEXT_ENEM.firstDay.split('-').map(Number);
    const month = new Date(y, m - 1, d).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
    return `1º dia · ${d} ${month} ${y}` + (NEXT_ENEM.estimated ? ' · previsão' : '');
  }

  get toggleLabel() {
    if (this.layout.isMobile()) return 'Fechar menu';
    return this.collapsed() ? 'Expandir barra lateral' : 'Recolher barra lateral';
  }

  go(route: string) {
    this.router.navigate(['/' + route]);
    this.layout.closeDrawer();
  }

  logout() {
    this.studentService.clear();
    this.router.navigate(['/login']);
    this.layout.closeDrawer();
  }
}
