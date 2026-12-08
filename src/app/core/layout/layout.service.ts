import { Injectable, signal } from '@angular/core';

/** Abaixo desta largura a navegação do topo vira a barra de abas inferior. */
const COMPACT_QUERY = '(max-width: 960px)';

/** Estado compartilhado do layout: se a tela está no modo compacto (celular e tablet em pé). */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  /** Verdadeiro quando a navegação principal fica na barra de abas inferior. */
  readonly compact = signal(false);

  constructor() {
    const mq = window.matchMedia(COMPACT_QUERY);
    this.compact.set(mq.matches);
    mq.addEventListener('change', e => this.compact.set(e.matches));
  }
}
