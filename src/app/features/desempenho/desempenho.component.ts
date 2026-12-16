import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PerformanceApi } from '../../core/api/performance.api';
import { EvolutionMetric, buildAreaEvolutionChart, buildAreaRadarChart, buildEvolutionChart } from '../../core/charts/charts';
import { AttemptSummaryDto, PerformanceSummaryDto, TopicPerformanceDto } from '../../core/models';
import { areaColor, areaIcon, areaInk, areaShort, areaSoft } from '../../core/utils/areas';
import { attemptLabel, formatDate, formatDuration, formatNumber, scoreColor } from '../../core/utils/format';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { ChartComponent } from '../../shared/chart/chart.component';
import { AdSlotComponent } from '../../shared/ads/ad-slot.component';

@Component({
  selector: 'app-desempenho',
  standalone: true,
  imports: [AdSlotComponent, RouterLink, ChartComponent, IconComponent],
  templateUrl: './desempenho.component.html',
  styleUrl: './desempenho.component.css',
})
export class DesempenhoComponent implements OnInit {
  private performance = inject(PerformanceApi);
  private router = inject(Router);

  data = signal<PerformanceSummaryDto | null>(null);
  loadError = signal(false);
  areaMetric = signal<EvolutionMetric>('percentage');
  showAllTopics = signal(false);

  /** Últimos 10 simulados em ordem cronológica. */
  evoAttempts = computed(() => [...(this.data()?.history ?? [])].slice(0, 10).reverse());
  evoChart = computed(() => buildEvolutionChart(this.evoAttempts()));
  areaEvoChart = computed(() => buildAreaEvolutionChart(this.evoAttempts(), this.areaMetric()));
  radarChart = computed(() => buildAreaRadarChart(this.data()?.byArea ?? []));

  overallPct = computed(() => {
    const d = this.data();
    return d && d.totalQuestions > 0 ? Math.round((d.totalCorrect / d.totalQuestions) * 100) : 0;
  });

  topics = computed<TopicPerformanceDto[]>(() => {
    const list = this.data()?.byTopic ?? [];
    return this.showAllTopics() ? list : list.slice(0, 10);
  });

  ngOnInit() {
    this.performance.summary().subscribe({
      next: d => this.data.set(d),
      error: () => this.loadError.set(true),
    });
  }

  openResult(a: AttemptSummaryDto) { this.router.navigate(['/resultado', a.attemptId]); }

  readonly areaShort = areaShort;
  readonly areaColor = areaColor;
  readonly areaSoft = areaSoft;
  readonly areaInk = areaInk;
  readonly areaIcon = areaIcon;
  readonly attemptLabel = attemptLabel;
  readonly scoreColor = scoreColor;
  readonly duration = formatDuration;
  fmt(value: number, digits = 0) { return formatNumber(value, digits); }
  fmtDate(iso: string) { return formatDate(iso); }
  indexColor(index: number) { return scoreColor(100 - index * 100); }
}
