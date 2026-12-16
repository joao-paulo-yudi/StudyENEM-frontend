import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PerformanceApi } from '../../core/api/performance.api';
import { SessionService } from '../../core/auth/session.service';
import { buildEvolutionChart } from '../../core/charts/charts';
import { AttemptSummaryDto, PerformanceSummaryDto, StudyPlanItemDto } from '../../core/models';
import { areaColor, areaIcon, areaInk, areaShort, areaSoft } from '../../core/utils/areas';
import { attemptLabel, formatDate, formatDuration, formatNumber, scoreColor } from '../../core/utils/format';
import { ChartComponent } from '../../shared/chart/chart.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { AdSlotComponent } from '../../shared/ads/ad-slot.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [AdSlotComponent, RouterLink, ChartComponent, IconComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  private performance = inject(PerformanceApi);
  private router = inject(Router);
  readonly firstName = inject(SessionService).firstName;

  data = signal<PerformanceSummaryDto | null>(null);
  loadError = signal(false);

  overallPct = computed(() => {
    const d = this.data();
    return d && d.totalQuestions ? Math.round((d.totalCorrect / d.totalQuestions) * 100) : 0;
  });
  studyHours = computed(() => Math.round((this.data()?.totalTimeSeconds ?? 0) / 3600));
  comparison = computed(() => this.data()?.lastComparison ?? null);

  /** Últimos 8 simulados em ordem cronológica. */
  evoAttempts = computed(() => [...(this.data()?.history ?? [])].slice(0, 8).reverse());
  evoChart = computed(() => buildEvolutionChart(this.evoAttempts()));

  areaPerf = computed(() => (this.data()?.byArea ?? [])
    .map(a => ({
      ...a, pct: Math.round(a.percentage), short: areaShort(a.areaCode), color: areaColor(a.areaCode),
      ink: areaInk(a.areaCode), soft: areaSoft(a.areaCode), icon: areaIcon(a.areaCode),
    }))
    .sort((x, y) => y.pct - x.pct));

  /** Área com menor aproveitamento: vira a sugestão de próximo passo. */
  weakest = computed(() => {
    const list = this.areaPerf();
    return list.length ? list[list.length - 1] : null;
  });

  topPlan = computed(() => (this.data()?.studyPlan ?? []).filter(p => p.priority === 'alta').slice(0, 4));

  ngOnInit() {
    this.performance.summary().subscribe({
      next: d => this.data.set(d),
      error: () => this.loadError.set(true),
    });
  }

  openResult(a: AttemptSummaryDto) { this.router.navigate(['/resultado', a.attemptId]); }
  trainArea(code: string) { this.router.navigate(['/simulado'], { queryParams: { area: code } }); }
  trainTopic(p: StudyPlanItemDto) {
    this.router.navigate(['/simulado'], { queryParams: { topic: p.topicId, topicName: p.topic } });
  }

  readonly areaColor = areaColor;
  readonly areaSoft = areaSoft;
  readonly areaInk = areaInk;
  readonly areaIcon = areaIcon;
  readonly attemptLabel = attemptLabel;
  readonly scoreColor = scoreColor;
  readonly duration = formatDuration;
  fmt(value: number, digits = 0) { return formatNumber(value, digits); }
  /** Variação com sinal: +5, −3, 0. */
  signed(value: number) {
    const rounded = Math.round(value);
    return rounded > 0 ? `+${formatNumber(rounded)}` : rounded < 0 ? `−${formatNumber(-rounded)}` : '0';
  }
  fmtDate(iso: string) { return formatDate(iso, 'long'); }
}
