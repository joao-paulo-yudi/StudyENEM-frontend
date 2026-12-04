import { Injectable, effect, signal } from '@angular/core';

/** Abaixo desta largura a navegação do topo vira um menu em gaveta. */
const COMPACT_QUERY = '(max-width: 960px)';

/** Estado compartilhado do layout: largura da tela e menu em gaveta (telas estreitas). */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  /** Verdadeiro quando a navegação está no modo compacto (menu em gaveta). */
  readonly compact = signal(false);
  /** Menu aberto sobre o conteúdo (apenas no modo compacto). */
  readonly menuOpen = signal(false);

  constructor() {
    const mq = window.matchMedia(COMPACT_QUERY);
    this.compact.set(mq.matches);
    mq.addEventListener('change', e => {
      this.compact.set(e.matches);
      if (!e.matches) this.menuOpen.set(false);
    });

    // Trava a rolagem de fundo enquanto o menu estiver aberto.
    effect(() => document.body.classList.toggle('menu-open', this.menuOpen()));
  }

  toggleMenu() { this.menuOpen.update(v => !v); }
  closeMenu() { this.menuOpen.set(false); }
}
