import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';
import { SessionService } from './core/auth/session.service';
import { LayoutService } from './core/layout/layout.service';
import { AppFooterComponent } from './shared/layout/app-footer/app-footer.component';
import { AppHeaderComponent } from './shared/layout/app-header/app-header.component';
import { CookieBannerComponent } from './shared/cookie-banner/cookie-banner.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, AppHeaderComponent, AppFooterComponent, CookieBannerComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  private router = inject(Router);
  private layout = inject(LayoutService);
  readonly session = inject(SessionService);

  /** Telas sem cabeçalho: login, prova em andamento e documentos legais abertos sem login. */
  fullscreen = true;
  /** Durante a prova o aviso de cookies não aparece, para não distrair. */
  inExam = false;
  private section = '';

  @ViewChild('main') private main?: ElementRef<HTMLElement>;

  constructor() {
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      takeUntilDestroyed(),
    ).subscribe(e => {
      const url = e.urlAfterRedirects;
      this.inExam = url.startsWith('/simulado/run');
      this.fullscreen = this.inExam || url.startsWith('/login') || (url.startsWith('/legal') && !this.session.isLoggedIn);
      this.section = url.replace(/^\//, '').split(/[/?#]/)[0];
      this.layout.closeMenu();
    });
  }

  /** Aviso discreto quando há uma versão nova dos termos a aceitar (não bloqueia o uso). */
  get consentPending(): boolean {
    return !this.fullscreen && this.section !== 'conta' && !!this.session.user?.consentRequired;
  }

  /** "Pular para o conteúdo": leva o foco ao início da área principal. */
  skipToContent(event: Event) {
    event.preventDefault();
    this.main?.nativeElement.focus();
  }
}
