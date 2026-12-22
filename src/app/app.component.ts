import { Component, ElementRef, ViewChild, computed, effect, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';
import { SessionService } from './core/auth/session.service';
import { LayoutService } from './core/layout/layout.service';
import { AppFooterComponent } from './shared/layout/app-footer/app-footer.component';
import { AppHeaderComponent } from './shared/layout/app-header/app-header.component';
import { CookieBannerComponent } from './shared/cookie-banner/cookie-banner.component';
import { PublicTopComponent } from './shared/layout/public-top/public-top.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, AppHeaderComponent, AppFooterComponent, CookieBannerComponent, PublicTopComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  private router = inject(Router);
  private layout = inject(LayoutService);
  readonly session = inject(SessionService);

  /** Telas sem cabeçalho: login, prova em andamento e documentos legais abertos sem login. */
  readonly fullscreen = signal(true);
  /** Páginas públicas (início, questões do ENEM) sem login: cabeçalho público no lugar do menu do app. */
  readonly publicLayout = signal(false);
  /** Durante a prova o aviso de cookies não aparece, para não distrair. */
  readonly inExam = signal(false);
  private section = '';

  /** A barra de abas inferior aparece no modo compacto, fora das telas cheias. */
  private readonly tabbar = computed(() => !this.fullscreen() && !this.publicLayout() && this.layout.compact());

  @ViewChild('main') private main?: ElementRef<HTMLElement>;

  constructor() {
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      takeUntilDestroyed(),
    ).subscribe(e => {
      const url = e.urlAfterRedirects;
      this.inExam.set(url.startsWith('/simulado/run'));
      this.fullscreen.set(this.inExam() || url.startsWith('/login') || (url.startsWith('/legal') && !this.session.isLoggedIn));
      const path = url.split(/[?#]/)[0];
      const publicPage = path === '/' || ['/enem', '/materiais', '/como-funciona'].some(p => path === p || path.startsWith(p + '/'));
      this.publicLayout.set(!this.session.isLoggedIn && publicPage);
      this.section = url.replace(/^\//, '').split(/[/?#]/)[0];
    });

    // A classe no body reserva o espaço da barra inferior (e afasta o aviso de cookies dela).
    effect(() => document.body.classList.toggle('with-tabbar', this.tabbar()));
  }

  /** Aviso discreto quando há uma versão nova dos termos a aceitar (não bloqueia o uso). */
  get consentPending(): boolean {
    return !this.fullscreen() && this.section !== 'conta' && !!this.session.user?.consentRequired;
  }

  /** "Pular para o conteúdo": leva o foco ao início da área principal. */
  skipToContent(event: Event) {
    event.preventDefault();
    this.main?.nativeElement.focus();
  }
}
