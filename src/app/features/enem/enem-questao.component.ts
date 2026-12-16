import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { switchMap } from 'rxjs/operators';
import { PublicQuestionsApi } from '../../core/api/public-questions.api';
import { SessionService } from '../../core/auth/session.service';
import { PublicQuestionDto } from '../../core/models';
import { areaInk, areaShort, areaSoft } from '../../core/utils/areas';
import { difficultyLevel, languageSuffix } from '../../core/utils/questions';
import { AdSlotComponent } from '../../shared/ads/ad-slot.component';
import { MarkdownPipe } from '../../shared/markdown/markdown.pipe';
import { IconComponent } from '../../shared/ui/icon/icon.component';

/**
 * Página pública de uma questão (/enem/2022/questao/42): enunciado, alternativas para responder,
 * gabarito, classificação e o convite para treinar o conteúdo num simulado.
 */
@Component({
  selector: 'app-enem-questao',
  standalone: true,
  imports: [RouterLink, IconComponent, MarkdownPipe, AdSlotComponent],
  templateUrl: './enem-questao.component.html',
  styleUrl: './enem-questao.component.css',
})
export class EnemQuestaoComponent {
  private api = inject(PublicQuestionsApi);
  private router = inject(Router);
  private title = inject(Title);
  readonly session = inject(SessionService);

  readonly year = signal(0);
  readonly page = signal<PublicQuestionDto | null>(null);
  readonly state = signal<'loading' | 'ok' | 'not-found' | 'error'>('loading');
  /** Alternativa escolhida; com ela (ou com "Ver resposta") o gabarito aparece. */
  readonly chosen = signal<string | null>(null);
  readonly revealed = signal(false);

  readonly q = computed(() => this.page()?.question ?? null);
  readonly name = computed(() => {
    const q = this.q();
    return q ? `Questão ${q.number} do ENEM ${q.year}${languageSuffix(q.foreignLanguage)}` : '';
  });
  readonly difficulty = computed(() => {
    const d = this.q()?.triDifficulty;
    return d == null ? null : { value: d, ...difficultyLevel(d) };
  });
  readonly correct = computed(() => {
    const q = this.q();
    return !!q && this.chosen() !== null && this.chosen() === q.correctOption;
  });

  readonly areaSoft = areaSoft;
  readonly areaInk = areaInk;
  readonly areaShort = areaShort;

  constructor() {
    inject(ActivatedRoute).paramMap.pipe(
      switchMap(params => {
        const year = Number(params.get('ano'));
        this.year.set(year);
        this.page.set(null);
        this.state.set('loading');
        this.chosen.set(null);
        this.revealed.set(false);
        return this.api.question(year, params.get('slug') ?? '');
      }),
      takeUntilDestroyed(),
    ).subscribe({
      next: page => {
        this.page.set(page);
        this.state.set('ok');
        this.title.setTitle(`${this.name()} — ${page.question.topic} | EstudEnem`);
      },
      error: (e: HttpErrorResponse) => {
        this.state.set(e.status === 404 ? 'not-found' : 'error');
        this.title.setTitle('Questão não encontrada | EstudEnem');
      },
    });
  }

  choose(letter: string) {
    if (this.revealed()) return;
    this.chosen.set(letter);
    this.revealed.set(true);
  }

  reveal() { this.revealed.set(true); }

  tryAgain() {
    this.chosen.set(null);
    this.revealed.set(false);
  }

  /** Logado: simulado focado no conteúdo. Sem conta: cadastro. */
  train() {
    const q = this.q();
    if (!q) return;
    if (this.session.isLoggedIn) {
      this.router.navigate(['/simulado'], { queryParams: { topic: q.topicId, topicName: q.topic } });
    } else {
      this.router.navigate(['/login'], { queryParams: { modo: 'cadastro' } });
    }
  }
}
