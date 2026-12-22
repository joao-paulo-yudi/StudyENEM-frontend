import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AttemptsApi } from '../../core/api/attempts.api';
import { QuestionsApi } from '../../core/api/questions.api';
import { ExamConfig, ExamStateService } from '../../core/exam/exam-state.service';
import { apiErrorMessage } from '../../core/http/api-error';
import { AreaCode, EditionDto, ForeignLanguage } from '../../core/models';
import { AREA_LIST, getAreaByCode } from '../../core/utils/areas';
import { SECONDS_PER_QUESTION, formatDuration } from '../../core/utils/format';
import { IconComponent } from '../../shared/ui/icon/icon.component';

@Component({
  selector: 'app-simulado-config',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './simulado-config.component.html',
  styleUrl: './simulado-config.component.css',
})
export class SimuladoConfigComponent implements OnInit {
  private attempts = inject(AttemptsApi);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private examState = inject(ExamStateService);

  /** Edições do ENEM no banco, da mais recente para a mais antiga, com as línguas estrangeiras de cada uma. */
  readonly editions = toSignal(inject(QuestionsApi).catalog().pipe(map(c => c.editions), catchError(() => of([] as EditionDto[]))),
    { initialValue: [] as EditionDto[] });
  readonly years = computed(() => this.editions().map(e => e.year));

  readonly areas = AREA_LIST;
  readonly languages: { id: ForeignLanguage; label: string }[] = [
    { id: 'ingles', label: 'Inglês' },
    { id: 'espanhol', label: 'Espanhol' },
  ];

  mode = signal<'geral' | 'foco'>('geral');
  areaCode = signal<AreaCode | ''>('');
  /** Treino vindo do plano ou de um material: um conteúdo (por id ou código) ou uma habilidade fundamental. */
  topic = signal<{ id?: number; code?: string; skill?: string; name: string } | null>(null);
  count = signal(10);
  language = signal<ForeignLanguage>('ingles');
  timer = signal(true);
  /** 0 = todas as edições (sorteio). */
  year = signal(0);
  loading = signal(false);
  error = signal('');

  /** Geral: até a prova completa (180). Foco em área: até 45. Treino de conteúdo: até 20. */
  countOptions = computed(() => {
    if (this.mode() === 'geral') return [5, 10, 20, 45, 90, 180];
    return this.topic() ? [5, 10, 20] : [5, 10, 20, 45];
  });
  areaConfig = computed(() => getAreaByCode(this.areaCode()));
  showLanguage = computed(() => this.mode() === 'geral' || this.areaCode() === 'LC');
  /** Línguas com as questões 1 a 5 na edição escolhida (todas, no sorteio entre as edições). */
  availableLanguages = computed<ForeignLanguage[]>(() =>
    this.editions().find(e => e.year === this.year())?.foreignLanguages ?? this.languages.map(l => l.id));
  missingLanguageLabel = computed(() =>
    this.languages.find(l => !this.availableLanguages().includes(l.id))?.label.toLowerCase() ?? '');
  timeLimit = computed(() => formatDuration(this.count() * SECONDS_PER_QUESTION));
  canStart = computed(() => !this.loading() && (this.mode() === 'geral' || !!this.areaCode() || !!this.topic()));

  ngOnInit() {
    const params = this.route.snapshot.queryParamMap;
    const topicId = Number(params.get('topic'));
    const topicCode = params.get('topicCode');
    const skill = params.get('skill');
    const area = params.get('area');
    if (topicId || topicCode) {
      this.mode.set('foco');
      this.topic.set({ id: topicId || undefined, code: topicCode ?? undefined, name: params.get('topicName') ?? 'Conteúdo selecionado' });
    } else if (skill) {
      this.mode.set('foco');
      this.topic.set({ skill, name: params.get('topicName') ?? 'Habilidade fundamental' });
    } else if (area && getAreaByCode(area)) {
      this.mode.set('foco');
      this.areaCode.set(area as AreaCode);
    }
  }

  setMode(m: 'geral' | 'foco') {
    this.mode.set(m);
    if (m === 'geral') { this.areaCode.set(''); this.topic.set(null); }
    this.keepCountAvailable();
  }

  setArea(code: AreaCode) {
    this.areaCode.set(code);
    this.topic.set(null);
    this.keepCountAvailable();
  }

  setYear(year: number) {
    this.year.set(year);
    // A edição pode não ter as questões da língua escolhida (as de inglês de 2017 a 2021, por exemplo).
    const available = this.availableLanguages();
    if (available.length && !available.includes(this.language())) this.language.set(available[0]);
  }

  clearTopic() {
    this.topic.set(null);
    this.keepCountAvailable();
  }

  private keepCountAvailable() {
    if (!this.countOptions().includes(this.count())) this.count.set(10);
  }

  countHint(n: number): string {
    if (n === 180) return this.year() ? `Prova completa do ENEM ${this.year()}, os dois dias` : '45 questões de cada área, sorteadas entre as edições';
    if (n === 90) return 'Um dia de prova';
    return 'Cerca de ' + formatDuration(n * SECONDS_PER_QUESTION);
  }

  yearLabel = computed(() => this.year() ? `ENEM ${this.year()}` : 'Todas as edições');

  /** Rótulo do modo no resumo. */
  modeLabel = computed(() => this.topic()?.skill ? 'Treino de habilidade' : this.topic() ? 'Treino de conteúdo'
    : this.mode() === 'foco' ? 'Foco em uma área' : 'Simulado geral');

  start() {
    if (!this.canStart()) return;
    this.loading.set(true);
    this.error.set('');

    const topic = this.topic();
    const config: ExamConfig = {
      mode: this.mode(),
      areaCode: this.mode() === 'foco' && !topic ? (this.areaCode() || undefined) : undefined,
      topicId: topic?.id,
      topicCode: topic?.code,
      foundationalSkillCode: topic?.skill,
      topicName: topic?.name,
      count: this.count(),
      foreignLanguage: this.language(),
      timed: this.timer(),
      year: this.year() || undefined,
    };

    this.attempts.start({
      mode: config.mode,
      count: config.count,
      areaCode: config.areaCode,
      topicId: config.topicId,
      topicCode: config.topicCode,
      foundationalSkillCode: config.foundationalSkillCode,
      foreignLanguage: config.foreignLanguage,
      timed: config.timed,
      year: config.year,
    }).subscribe({
      next: response => {
        this.examState.start(config, response);
        this.router.navigate(['/simulado/run']);
      },
      error: err => {
        this.loading.set(false);
        this.error.set(apiErrorMessage(err, 'Não foi possível iniciar o simulado. Tente novamente.'));
      },
    });
  }
}
