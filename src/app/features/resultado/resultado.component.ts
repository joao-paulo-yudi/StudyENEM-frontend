import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AttemptsApi } from '../../core/api/attempts.api';
import { AnswerResultDto, AttemptResultDto, TopicResultDto } from '../../core/models';
import { areaColor, areaIcon, areaInk, areaShort, areaSoft } from '../../core/utils/areas';
import { attemptLabel, formatDate, formatDuration, formatNumber, scoreColor } from '../../core/utils/format';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { AdSlotComponent } from '../../shared/ads/ad-slot.component';

type Tab = 'areas' | 'conteudos' | 'gabarito' | 'sugestoes';

@Component({
  selector: 'app-resultado',
  standalone: true,
  imports: [AdSlotComponent, RouterLink, IconComponent],
  templateUrl: './resultado.component.html',
  styleUrl: './resultado.component.css',
})
export class ResultadoComponent implements OnInit {
  private attempts = inject(AttemptsApi);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  result = signal<AttemptResultDto | null>(null);
  loadError = signal(false);
  tab = signal<Tab>('areas');

  readonly tabs: { id: Tab; label: string }[] = [
    { id: 'areas', label: 'Por área' },
    { id: 'conteudos', label: 'Por conteúdo' },
    { id: 'gabarito', label: 'Gabarito' },
    { id: 'sugestoes', label: 'O que revisar' },
  ];

  wrong = computed(() => {
    const r = this.result();
    return r ? r.totalQuestions - r.correctAnswers : 0;
  });
  blank = computed(() => this.result()?.answers.filter(a => a.selectedOption == null && a.correctOption != null).length ?? 0);
  label = computed(() => {
    const r = this.result();
    return r ? attemptLabel({ mode: r.mode, areaCode: r.areaCode, topic: r.topic, total: r.totalQuestions }) : '';
  });
  suggestions = computed(() => (this.result()?.byTopic ?? [])
    .filter(t => t.correct < t.total)
    .map(t => ({ ...t, wrong: t.total - t.correct }))
    .sort((a, b) => b.wrong - a.wrong || a.percentage - b.percentage)
    .slice(0, 8));

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) { this.router.navigate(['/home']); return; }
    this.attempts.result(id).subscribe({
      next: r => this.result.set(r),
      error: () => this.loadError.set(true),
    });
  }

  /** Situação da resposta no gabarito. */
  status(a: AnswerResultDto): 'anulada' | 'certa' | 'errada' | 'branco' {
    if (!a.correctOption) return 'anulada';
    if (a.isCorrect) return 'certa';
    return a.selectedOption ? 'errada' : 'branco';
  }

  train(t: TopicResultDto) {
    this.router.navigate(['/simulado'], { queryParams: { topic: t.topicId, topicName: t.topic } });
  }

  readonly areaShort = areaShort;
  readonly areaColor = areaColor;
  readonly areaSoft = areaSoft;
  readonly areaInk = areaInk;
  readonly areaIcon = areaIcon;
  readonly scoreColor = scoreColor;
  readonly duration = formatDuration;
  fmt(value: number, digits = 0) { return formatNumber(value, digits); }
  /** Cor do anel sobre o fundo marinho: as mesmas faixas de `scoreColor`, em tons claros. */
  ringColor(percentage: number) { return percentage >= 60 ? '#34D399' : percentage >= 40 ? '#FFD166' : '#FF8A65'; }
  fmtDate(iso: string) { return formatDate(iso, 'long'); }
}
