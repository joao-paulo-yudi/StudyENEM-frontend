import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AttemptsApi } from '../../core/api/attempts.api';
import { ExamStateService } from '../../core/exam/exam-state.service';
import { apiErrorMessage } from '../../core/http/api-error';
import { areaColor, areaInk, areaShort, areaSoft } from '../../core/utils/areas';
import { formatClock, formatDuration } from '../../core/utils/format';
import { AutofocusDirective } from '../../shared/a11y/autofocus.directive';
import { MarkdownPipe } from '../../shared/markdown/markdown.pipe';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { LogoComponent } from '../../shared/ui/logo/logo.component';

@Component({
  selector: 'app-simulado-run',
  standalone: true,
  imports: [MarkdownPipe, AutofocusDirective, IconComponent, LogoComponent],
  templateUrl: './simulado-run.component.html',
  styleUrl: './simulado-run.component.css',
})
export class SimuladoRunComponent implements OnInit, OnDestroy {
  private attempts = inject(AttemptsApi);
  private router = inject(Router);
  private examState = inject(ExamStateService);

  readonly questions = this.examState.questions;
  readonly answers = this.examState.answers;
  readonly config = this.examState.config;
  readonly timeLimit = this.examState.timeLimitSeconds;

  current = signal(0);
  elapsed = signal(0);
  submitting = signal(false);
  submitError = signal('');
  showQuitModal = signal(false);
  showSubmitModal = signal(false);
  /** Celular: mapa das questões aberto como painel inferior. */
  mapOpen = signal(false);
  /** Sentido da última troca de questão, para a animação deslizar do lado certo. */
  direction = signal<'next' | 'prev'>('next');

  @ViewChild('mapButton') private mapButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('mapClose') private mapClose?: ElementRef<HTMLButtonElement>;

  /** Esc fecha os diálogos de confirmação (não o de tempo esgotado, que está enviando). */
  @HostListener('document:keydown.escape')
  closeDialogs() {
    this.showQuitModal.set(false);
    this.showSubmitModal.set(false);
    if (this.mapOpen()) this.closeMap();
  }
  alertDismissed = signal(false);
  timeUp = signal(false);

  private timer?: ReturnType<typeof setInterval>;
  private shownAt = Date.now();

  total = computed(() => this.questions().length);
  currentQ = computed(() => this.questions()[this.current()] ?? null);
  answeredCount = computed(() => Object.keys(this.answers()).length);
  blankCount = computed(() => this.total() - this.answeredCount());
  progressPct = computed(() => (this.total() > 0 ? (this.answeredCount() / this.total()) * 100 : 0));

  timed = computed(() => this.timeLimit() != null);
  remaining = computed(() => {
    const limit = this.timeLimit();
    return limit == null ? null : Math.max(0, limit - this.elapsed());
  });
  /** RF10: alerta nos 5 minutos finais (ou nos últimos 20% do tempo em simulados curtos). */
  nearLimit = computed(() => {
    const limit = this.timeLimit();
    const remaining = this.remaining();
    return limit != null && remaining != null && remaining <= Math.min(300, Math.round(limit * 0.2));
  });
  clock = computed(() => formatClock(this.remaining() ?? this.elapsed()));

  modeLabel = computed(() => {
    const c = this.config();
    if (!c) return '';
    if (c.topicName) return `Treino · ${c.topicName}`;
    if (c.mode === 'foco') return `Foco · ${areaShort(c.areaCode)}`;
    if (c.year && c.count >= 180) return `ENEM ${c.year} · prova completa`;
    return c.year ? `Simulado geral · ENEM ${c.year}` : 'Simulado geral';
  });

  ngOnInit() {
    if (!this.questions().length) {
      this.router.navigate(['/simulado']);
      return;
    }
    this.shownAt = Date.now();
    this.timer = setInterval(() => this.tick(), 1000);
  }

  ngOnDestroy() { this.stopTimer(); }

  private tick() {
    this.elapsed.update(e => e + 1);
    if (this.remaining() === 0 && !this.submitting()) {
      this.timeUp.set(true);
      this.submit();
    }
  }

  private stopTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }

  /** Soma à questão atual o tempo desde que ela foi exibida (métrica de tempo médio por questão). */
  private recordTime() {
    const now = Date.now();
    const seconds = Math.round((now - this.shownAt) / 1000);
    if (seconds > 0) this.examState.addTime(this.current(), seconds);
    this.shownAt = now;
  }

  goTo(index: number) {
    if (index === this.current() || index < 0 || index >= this.total()) return;
    this.recordTime();
    this.direction.set(index > this.current() ? 'next' : 'prev');
    this.current.set(index);
    if (this.mapOpen()) this.closeMap();
    // No celular a navegação fica embaixo: a questão nova começa do topo.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }

  openMap() {
    this.mapOpen.set(true);
    setTimeout(() => this.mapClose?.nativeElement.focus());
  }

  /** Fecha o mapa e, se pedido, devolve o foco ao botão que o abriu. */
  closeMap(restoreFocus = true) {
    this.mapOpen.set(false);
    if (restoreFocus) setTimeout(() => this.mapButton?.nativeElement.focus());
  }
  prev() { this.goTo(this.current() - 1); }
  next() { this.goTo(this.current() + 1); }

  /** Clicar de novo na alternativa marcada deixa a questão em branco. */
  select(letter: string) {
    const index = this.current();
    if (this.answers()[index] === letter) this.examState.clearAnswer(index);
    else this.examState.setAnswer(index, letter);
  }

  requestSubmit() {
    this.mapOpen.set(false);
    if (this.blankCount() > 0) this.showSubmitModal.set(true);
    else this.submit();
  }

  submit() {
    if (this.submitting()) return;
    this.submitting.set(true);
    this.submitError.set('');
    this.showSubmitModal.set(false);
    this.recordTime();
    this.stopTimer();

    const answers = this.answers();
    const times = this.examState.timeSpent();
    this.attempts.submit(this.examState.attemptId(), {
      timeTakenSeconds: this.elapsed(),
      answers: this.questions().map((q, i) => ({
        questionId: q.id,
        selectedOption: answers[i] ?? null,
        timeSpentSeconds: times[i] ?? 0,
      })),
    }).subscribe({
      next: result => {
        this.examState.reset();
        this.router.navigate(['/resultado', result.attemptId]);
      },
      error: err => {
        this.submitting.set(false);
        this.submitError.set(apiErrorMessage(err, 'Não foi possível enviar o simulado. Verifique a conexão e tente novamente.'));
      },
    });
  }

  quit() {
    this.stopTimer();
    this.examState.reset();
    this.router.navigate(['/home']);
  }

  readonly areaColor = areaColor;
  readonly areaSoft = areaSoft;
  readonly areaInk = areaInk;
  readonly areaShort = areaShort;
  readonly duration = formatDuration;
}
