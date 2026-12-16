import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

/**
 * Título da aba a partir do `title` de cada rota ("Desempenho | EstudEnem"). Rotas sem título, como as
 * páginas de questões, definem o seu depois de carregar os dados.
 */
@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot) {
    const title = this.buildTitle(snapshot);
    if (title === undefined) return;
    this.title.setTitle(title.includes('EstudEnem') ? title : `${title} | EstudEnem`);
  }
}
