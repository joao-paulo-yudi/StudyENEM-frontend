import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MaterialsApi } from '../../core/api/materials.api';
import { MaterialSummaryDto } from '../../core/models';
import { AREA_LIST, areaInk, areaSoft } from '../../core/utils/areas';
import { AdSlotComponent } from '../../shared/ads/ad-slot.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

interface UnitGroup { unit: string; materials: MaterialSummaryDto[]; }
interface SubjectGroup { subject: string; units: UnitGroup[]; count: number; }

/** Sem acentos e em minúsculas, para a busca ignorar a grafia. */
function fold(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Agrupa preservando a ordem de chegada (o catálogo já vem na ordem pedagógica). */
function groupBy<T>(items: T[], key: (item: T) => string): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    groups.set(k, [...(groups.get(k) ?? []), item]);
  }
  return [...groups];
}

/**
 * Índice público dos materiais de estudo (/materiais): primeiro as habilidades fundamentais, depois as aulas de
 * cada objeto de conhecimento da BNCC, por área → componente curricular → unidade temática.
 */
@Component({
  selector: 'app-materiais-lista',
  standalone: true,
  imports: [AdSlotComponent, RouterLink, IconComponent],
  templateUrl: './materiais-lista.component.html',
  styleUrl: './materiais-lista.component.css',
})
export class MateriaisListaComponent {
  private api = inject(MaterialsApi);

  readonly loadError = signal(false);
  readonly materials = toSignal<MaterialSummaryDto[] | null, null>(
    this.api.list().pipe(catchError(() => { this.loadError.set(true); return of([] as MaterialSummaryDto[]); })),
    { initialValue: null });
  readonly query = signal('');
  readonly areaSoft = areaSoft;
  readonly areaInk = areaInk;

  private readonly filtered = computed(() => {
    const all = this.materials() ?? [];
    const terms = fold(this.query()).split(/\s+/).filter(Boolean);
    if (!terms.length) return all;
    return all.filter(m => {
      const text = fold([m.title, m.summary, m.subject, m.unit, m.bncc, m.code].filter(Boolean).join(' '));
      return terms.every(t => text.includes(t));
    });
  });

  readonly skills = computed(() => this.filtered().filter(m => m.kind === 'habilidade'));

  readonly areas = computed(() => {
    const topics = this.filtered().filter(m => m.kind === 'conteudo');
    return AREA_LIST
      .map(area => {
        const subjects: SubjectGroup[] = groupBy(topics.filter(m => m.areaCode === area.code), m => m.subject ?? 'Geral')
          .map(([subject, items]) => ({
            subject,
            count: items.length,
            units: groupBy(items, m => m.unit ?? '').map(([unit, materials]) => ({ unit, materials })),
          }));
        return { area, subjects, count: subjects.reduce((s, g) => s + g.count, 0) };
      })
      .filter(a => a.count > 0);
  });

  readonly totalMinutes = computed(() => (this.materials() ?? []).reduce((s, m) => s + m.minutes, 0));

  constructor() {
    inject(Title).setTitle('Materiais de estudo para o ENEM, por conteúdo da BNCC | EstudEnem');
  }

  hours(minutes: number): string {
    return `${Math.round(minutes / 60)} h`;
  }

  jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(history.state, '', `${location.pathname}#${id}`);
  }
}
