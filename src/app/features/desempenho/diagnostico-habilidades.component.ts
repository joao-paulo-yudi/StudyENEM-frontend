import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PerformanceApi } from '../../core/api/performance.api';
import { buildSkillTimelineChart } from '../../core/charts/charts';
import { BnccUnitPerformanceDto, DiagnosisDto, FoundationalSkillResultDto, SkillStatus } from '../../core/models';
import { AREA_LIST, areaColor, areaIcon, areaInk, areaShort, areaSoft } from '../../core/utils/areas';
import { formatNumber } from '../../core/utils/format';
import { ChartComponent } from '../../shared/chart/chart.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

/** Classe visual de cada situação do diagnóstico. */
const STATUS_CLASS: Record<SkillStatus, string> = {
  'dificuldade': 'st-bad', 'atenção': 'st-warn', 'adequada': 'st-ok', 'ponto forte': 'st-good', 'poucos dados': 'st-none',
};

/** Quantas habilidades entram no gráfico de evolução. */
const TIMELINE_SKILLS = 4;

/**
 * Diagnóstico das habilidades fundamentais (leitura de texto, de gráficos, cálculo, proporção…): acertos observados
 * × esperados pela TRI para o nível do estudante, a evolução dessa diferença e o desempenho por unidade temática da
 * BNCC. O método está explicado em /como-funciona#habilidades.
 */
@Component({
  selector: 'app-diagnostico-habilidades',
  standalone: true,
  imports: [RouterLink, ChartComponent, IconComponent],
  templateUrl: './diagnostico-habilidades.component.html',
  styleUrl: './diagnostico-habilidades.component.css',
})
export class DiagnosticoHabilidadesComponent implements OnInit {
  private performance = inject(PerformanceApi);

  readonly data = signal<DiagnosisDto | null>(null);
  readonly loadError = signal(false);
  readonly unitArea = signal<string>('todas');

  /** Grupos de habilidades fundamentais (os eixos cognitivos ficam numa seção própria). */
  readonly skillGroups = computed(() => (this.data()?.groups ?? []).filter(g => g.group !== 'eixo'));
  readonly axes = computed(() => this.data()?.groups.find(g => g.group === 'eixo')?.skills ?? []);

  readonly counts = computed(() => {
    const skills = this.skillGroups().flatMap(g => g.skills);
    return {
      difficulty: skills.filter(s => s.status === 'dificuldade').length,
      attention: skills.filter(s => s.status === 'atenção').length,
      strength: skills.filter(s => s.status === 'ponto forte').length,
      measured: skills.filter(s => s.status !== 'poucos dados').length,
      total: skills.length,
    };
  });

  /** As prioridades primeiro; completa com as habilidades de maior |diferença| até TIMELINE_SKILLS. */
  private readonly timelineSkills = computed(() => {
    const d = this.data();
    if (!d) return [];
    const measured = this.skillGroups().flatMap(g => g.skills).filter(s => s.status !== 'poucos dados');
    const chosen = [...d.priorities.filter(p => p.group !== 'eixo')];
    for (const s of [...measured].sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap))) {
      if (chosen.length >= TIMELINE_SKILLS) break;
      if (!chosen.some(c => c.code === s.code)) chosen.push(s);
    }
    return chosen.slice(0, TIMELINE_SKILLS).map(s => ({ code: s.code, name: s.name }));
  });

  readonly timelineChart = computed(() => buildSkillTimelineChart(this.data()?.timeline ?? [], this.timelineSkills()));

  readonly unitAreas = computed(() => AREA_LIST.filter(a => (this.data()?.byBnccUnit ?? []).some(u => u.areaCode === a.code)));
  readonly units = computed<BnccUnitPerformanceDto[]>(() => {
    const all = this.data()?.byBnccUnit ?? [];
    return this.unitArea() === 'todas' ? all : all.filter(u => u.areaCode === this.unitArea());
  });

  ngOnInit() {
    this.performance.diagnosis().subscribe({
      next: d => this.data.set(d),
      error: () => this.loadError.set(true),
    });
  }

  statusClass(status: SkillStatus) { return STATUS_CLASS[status]; }

  /** Treino só com questões que exigem a habilidade. */
  practiceParams(s: FoundationalSkillResultDto) { return { skill: s.code, topicName: s.name }; }

  signed(gap: number) { return `${gap > 0 ? '+' : ''}${formatNumber(gap, 0)}`; }
  fmt(value: number, digits = 0) { return formatNumber(value, digits); }

  readonly areaShort = areaShort;
  readonly areaColor = areaColor;
  readonly areaSoft = areaSoft;
  readonly areaInk = areaInk;
  readonly areaIcon = areaIcon;
}
