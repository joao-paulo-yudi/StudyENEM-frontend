import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PerformanceApi } from '../../core/api/performance.api';
import { FoundationalSkillResultDto, Priority, ResourceKind, StudyPlanDto, StudyPlanItemDto, StudyPlanTaskDto, StudyResourceDto } from '../../core/models';
import { areaColor, areaIcon, areaInk, areaShort, areaSoft } from '../../core/utils/areas';
import { formatMinutes, formatNumber, scoreColor } from '../../core/utils/format';
import { IconComponent, IconName } from '../../shared/ui/icon/icon.component';
import { AdSlotComponent } from '../../shared/ads/ad-slot.component';

interface ResourceGroup { kind: ResourceKind; label: string; resources: StudyResourceDto[]; }

/** Rótulo de cada tipo de fonte de estudo, na ordem em que aparecem. */
const RESOURCE_GROUPS: { kind: ResourceKind; label: string }[] = [
  { kind: 'video', label: 'Videoaulas' },
  { kind: 'exercicio', label: 'Exercícios' },
  { kind: 'material', label: 'Materiais de apoio' },
];

@Component({
  selector: 'app-plano',
  standalone: true,
  imports: [AdSlotComponent, RouterLink, IconComponent],
  templateUrl: './plano.component.html',
  styleUrl: './plano.component.css',
})
export class PlanoComponent implements OnInit {
  private performance = inject(PerformanceApi);
  private router = inject(Router);

  data = signal<StudyPlanDto | null>(null);
  loadError = signal(false);
  tab = signal<'conteudos' | 'cronograma'>('conteudos');
  filter = signal<'todos' | Priority>('todos');
  /** Conteúdos com as recomendações abertas. */
  private expanded = signal<ReadonlySet<number>>(new Set());

  readonly filters = [
    { id: 'todos' as const, label: 'Todos' },
    { id: 'alta' as const, label: 'Alta' },
    { id: 'média' as const, label: 'Média' },
    { id: 'baixa' as const, label: 'Baixa' },
  ];

  filtered = computed(() => {
    const items = this.data()?.items ?? [];
    return this.filter() === 'todos' ? items : items.filter(i => i.priority === this.filter());
  });

  /** Horas de estudo sugeridas pelo cronograma da semana. */
  weekHours = computed(() => {
    const minutes = (this.data()?.schedule ?? []).reduce((total, day) => total + day.totalMinutes, 0);
    return Math.round(minutes / 60);
  });

  /** Conteúdos que couberam na semana — o simulado e a revisão de domingo não contam. */
  scheduledTopics = computed(() => (this.data()?.schedule ?? [])
    .reduce((total, day) => total + day.tasks.filter(t => t.topicId !== null).length, 0));

  ngOnInit() {
    this.performance.studyPlan().subscribe({
      next: d => {
        this.data.set(d);
        // O primeiro conteúdo já abre com as recomendações à vista.
        if (d.items.length) this.expanded.set(new Set([d.items[0].topicId]));
      },
      error: () => this.loadError.set(true),
    });
  }

  isExpanded(item: StudyPlanItemDto) { return this.expanded().has(item.topicId); }
  hasSources(item: StudyPlanItemDto) { return item.resources.length > 0 || !!item.material; }

  toggle(item: StudyPlanItemDto) {
    const open = new Set(this.expanded());
    open.has(item.topicId) ? open.delete(item.topicId) : open.add(item.topicId);
    this.expanded.set(open);
  }

  /** Recomendações do conteúdo agrupadas por tipo, na ordem em que aparecem na tela. */
  groups(item: StudyPlanItemDto): ResourceGroup[] {
    return RESOURCE_GROUPS
      .map(g => ({ ...g, resources: item.resources.filter(r => r.kind === g.kind) }))
      .filter(g => g.resources.length > 0);
  }

  videoCount(item: StudyPlanItemDto) { return item.resources.filter(r => r.kind === 'video').length; }
  exerciseCount(item: StudyPlanItemDto) { return item.resources.filter(r => r.kind !== 'video').length; }

  private go(route: string) { this.router.navigate(['/' + route]); }

  train(item: { topicId: number; topic: string }) {
    this.router.navigate(['/simulado'], { queryParams: { topic: item.topicId, topicName: item.topic } });
  }

  /** Treino de uma habilidade fundamental: questões de várias áreas que exigem a habilidade. */
  practiceSkill(code: string, name: string) {
    this.router.navigate(['/simulado'], { queryParams: { skill: code, topicName: name } });
  }

  readonly taskLabels: Record<StudyPlanTaskDto['action'], string> = {
    treinar: 'Treinar', praticar: 'Praticar', simulado: 'Simulado', revisar: 'Ver erros',
  };

  /** Cada tarefa do cronograma leva ao lugar onde ela é feita. */
  openTask(task: StudyPlanTaskDto) {
    if (task.action === 'treinar' && task.topicId !== null) { this.train({ ...task, topicId: task.topicId }); return; }
    if (task.action === 'praticar' && task.materialCode) { this.practiceSkill(task.materialCode, task.topic); return; }
    this.go(task.action === 'revisar' ? 'desempenho' : 'simulado');
  }

  /** Habilidades com dificuldade aparecem antes das que só pedem atenção. */
  skillClass(s: FoundationalSkillResultDto) { return s.status === 'dificuldade' ? 'prio-high' : 'prio-mid'; }
  signed(gap: number) { return `${gap > 0 ? '+' : ''}${formatNumber(gap, 0)}`; }

  readonly resourceIcons: Record<ResourceKind, IconName> = { video: 'play', exercicio: 'task', material: 'doc' };

  readonly areaColor = areaColor;
  readonly areaSoft = areaSoft;
  readonly areaInk = areaInk;
  readonly areaIcon = areaIcon;
  readonly areaShort = areaShort;
  readonly duration = formatMinutes;
  fmt(value: number, digits = 0) { return formatNumber(value, digits); }
  /** Prioridade alta em vermelho, média em âmbar e baixa em verde (tokens de estado). */
  priorityClass(p: Priority) { return p === 'alta' ? 'prio-high' : p === 'média' ? 'prio-mid' : 'prio-low'; }
  masteryColor(m: number) { return scoreColor(m); }
}
