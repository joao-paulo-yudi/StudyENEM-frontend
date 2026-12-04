import { Component, ElementRef, HostListener, ViewChild, effect, inject } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { SidebarComponent } from './shared/sidebar/sidebar.component';
import { LayoutService } from './core/layout.service';
import { StudentService } from './core/student.service';
import { CookieBannerComponent } from './shared/cookie-banner/cookie-banner.component';
import { RouterLink } from '@angular/router';

const SECTION_TITLES: Record<string, string> = {
  home:       'Início',
  simulado:   'Simulados',
  desempenho: 'Desempenho',
  plano:      'Plano de Estudos',
  questoes:   'Banco de Questões',
  resultado:  'Resultado',
  conta:      'Conta e privacidade',
  legal:      'Documentos legais',
};

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule, SidebarComponent, CookieBannerComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  private router = inject(Router);
  readonly layout = inject(LayoutService);
  readonly student = inject(StudentService);
  activeRoute = '';
  fullscreen = false;
  /** Durante a prova o aviso de cookies não aparece, para não distrair. */
  inExam = false;

  @ViewChild('main') private main?: ElementRef<HTMLElement>;

  @ViewChild('menuBtn') private menuBtn?: ElementRef<HTMLButtonElement>;
  private drawerWasOpen = false;

  constructor() {
    // Ao fechar a gaveta, devolve o foco ao botão que a abriu.
    effect(() => {
      const open = this.layout.drawerOpen();
      if (!open && this.drawerWasOpen) setTimeout(() => this.menuBtn?.nativeElement.focus());
      this.drawerWasOpen = open;
    });

    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e: any) => {
      const url: string = e.urlAfterRedirects;
      this.inExam = url.includes('/simulado/run');
      // Sem login, os documentos legais abrem em tela cheia (sem a barra lateral).
      this.fullscreen = this.inExam || url.startsWith('/login') || (url.startsWith('/legal') && !this.student.isLoggedIn);
      this.activeRoute = url.replace(/^\//, '').split('/')[0] || 'home';
      this.layout.closeDrawer();
    });
  }

  /** Aviso discreto quando há uma versão nova dos termos a aceitar (não bloqueia o uso). */
  get consentPending() {
    return !this.fullscreen && this.activeRoute !== 'conta' && !!this.student.user?.consentRequired;
  }

  /** "Pular para o conteúdo": leva o foco ao início da área principal. */
  skipToContent(event: Event) {
    event.preventDefault();
    this.main?.nativeElement.focus();
  }

  get sectionTitle() { return SECTION_TITLES[this.activeRoute] ?? 'StudyENEM'; }

  @HostListener('document:keydown.escape')
  onEscape() { this.layout.closeDrawer(); }
}
