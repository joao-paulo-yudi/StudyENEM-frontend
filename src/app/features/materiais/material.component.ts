import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeHtml, Title } from '@angular/platform-browser';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { MaterialsApi } from '../../core/api/materials.api';
import { SessionService } from '../../core/auth/session.service';
import { MaterialDto, MaterialSummaryDto } from '../../core/models';
import { areaInk, areaShort, areaSoft } from '../../core/utils/areas';
import { LessonHeading, renderLesson } from '../../shared/markdown/lesson-markdown';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { AdSlotComponent } from '../../shared/ads/ad-slot.component';

/**
 * Leitura de uma aula (/materiais/MAT-POR): sumário com as seções, o texto, os códigos das habilidades da BNCC e
 * um atalho para treinar o conteúdo (ou a habilidade) com questões do ENEM.
 */
@Component({
  selector: 'app-material',
  standalone: true,
  imports: [AdSlotComponent, RouterLink, IconComponent],
  templateUrl: './material.component.html',
  styleUrl: './material.component.css',
})
export class MaterialComponent {
  private api = inject(MaterialsApi);
  private sanitizer = inject(DomSanitizer);
  private title = inject(Title);
  readonly session = inject(SessionService);

  readonly material = signal<MaterialDto | null>(null);
  readonly notFound = signal(false);
  readonly html = signal<SafeHtml | null>(null);
  readonly headings = signal<LessonHeading[]>([]);
  readonly index = toSignal(this.api.list().pipe(catchError(() => of([] as MaterialSummaryDto[]))),
    { initialValue: [] as MaterialSummaryDto[] });
  readonly areaSoft = areaSoft;
  readonly areaInk = areaInk;
  readonly areaShort = areaShort;
  readonly info = computed(() => this.material()?.info ?? null);

  /** Códigos EM13… listados um a um. */
  readonly bnccCodes = computed(() => (this.material()?.info.bncc ?? '').split(/[,;\s]+/).filter(Boolean));

  /** Aula anterior e seguinte na mesma sequência (mesmo componente curricular, ou as habilidades fundamentais). */
  readonly neighbours = computed(() => {
    const info = this.material()?.info;
    if (!info) return { previous: null, next: null };
    const sequence = this.index().filter(m => m.kind === info.kind && m.subject === info.subject);
    const i = sequence.findIndex(m => m.code === info.code);
    return { previous: i > 0 ? sequence[i - 1] : null, next: i >= 0 && i < sequence.length - 1 ? sequence[i + 1] : null };
  });

  /** Link do treino: conteúdo pelo código do objeto de conhecimento, habilidade pelo código da Q-matrix. */
  readonly practiceParams = computed(() => {
    const info = this.material()?.info;
    if (!info) return null;
    return info.kind === 'habilidade'
      ? { skill: info.code, topicName: info.title }
      : { topicCode: info.code, topicName: info.title };
  });

  constructor() {
    inject(ActivatedRoute).paramMap.pipe(
      map(params => params.get('codigo') ?? ''),
      switchMap(code => {
        this.material.set(null);
        this.notFound.set(false);
        return this.api.get(code).pipe(catchError(() => of(null)));
      }),
      takeUntilDestroyed(),
    ).subscribe(material => {
      if (!material) {
        this.notFound.set(true);
        this.title.setTitle('Material não encontrado | EstudEnem');
        return;
      }
      const lesson = renderLesson(material.markdown);
      // O renderizador escapa todo o texto e só gera as tags que conhece; o conteúdo vem dos arquivos do próprio
      // servidor. A sanitização padrão removeria os ids dos títulos, que o sumário usa como âncora.
      this.html.set(this.sanitizer.bypassSecurityTrustHtml(lesson.html));
      this.headings.set(lesson.headings);
      this.material.set(material);
      this.title.setTitle(`${material.info.title} — resumo e exercícios para o ENEM | EstudEnem`);
      window.scrollTo({ top: 0 });
    });
  }

  jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(history.state, '', `${location.pathname}#${id}`);
  }
}
