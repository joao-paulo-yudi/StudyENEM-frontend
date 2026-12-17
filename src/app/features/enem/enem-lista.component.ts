import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { PublicQuestionsApi } from '../../core/api/public-questions.api';
import { PublicQuestionSummaryDto } from '../../core/models';
import { AREA_LIST, areaInk, areaSoft } from '../../core/utils/areas';
import { languageSuffix } from '../../core/utils/questions';
import { AdSlotComponent } from '../../shared/ads/ad-slot.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

/**
 * Lista pública das questões de uma prova (/enem/2022), por área, com links para as outras edições.
 * Sem ano na rota (/enem), abre a prova mais recente.
 */
@Component({
  selector: 'app-enem-lista',
  standalone: true,
  imports: [RouterLink, IconComponent, AdSlotComponent],
  templateUrl: './enem-lista.component.html',
  styleUrl: './enem-lista.component.css',
})
export class EnemListaComponent {
  private api = inject(PublicQuestionsApi);
  private router = inject(Router);
  private title = inject(Title);

  readonly year = signal<number | null>(null);
  /** Edições disponíveis, da mais recente para a mais antiga. */
  readonly years = toSignal(this.api.years().pipe(catchError(() => of([] as number[]))), { initialValue: [] as number[] });
  readonly questions = signal<PublicQuestionSummaryDto[] | null>(null);
  readonly loadError = signal(false);
  readonly languageSuffix = languageSuffix;
  readonly areaSoft = areaSoft;
  readonly areaInk = areaInk;

  readonly groups = computed(() => {
    const questions = this.questions() ?? [];
    return AREA_LIST
      .map(area => ({ area, questions: questions.filter(q => q.areaCode === area.code) }))
      .filter(g => g.questions.length > 0);
  });

  constructor() {
    inject(ActivatedRoute).paramMap.pipe(
      switchMap(params => {
        const year = Number(params.get('ano'));
        if (year) return [year];
        // /enem: redireciona para a prova mais recente.
        return this.api.years().pipe(switchMap(years => {
          if (years.length) this.router.navigate(['/enem', years[0]], { replaceUrl: true, preserveFragment: true });
          return [];
        }));
      }),
      switchMap(year => {
        this.year.set(year);
        this.questions.set(null);
        this.loadError.set(false);
        this.title.setTitle(`Questões do ENEM ${year} com gabarito | EstudEnem`);
        return this.api.index(year);
      }),
      takeUntilDestroyed(),
    ).subscribe({
      next: questions => {
        this.questions.set(questions);
        // O conteúdo chega depois da navegação: a âncora da área (#area-mt) é aplicada agora.
        const fragment = this.router.parseUrl(this.router.url).fragment;
        if (fragment) setTimeout(() => document.getElementById(fragment)?.scrollIntoView());
      },
      error: () => this.loadError.set(true),
    });
  }

  /** Rola até a área sem trocar a rota (o link continua funcionando sem JavaScript). */
  jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(history.state, '', `${location.pathname}#${id}`);
  }
}
