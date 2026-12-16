import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { PublicQuestionsApi } from '../../core/api/public-questions.api';
import { SiteConfigService } from '../../core/config/site-config.service';
import { LEGAL } from '../../core/legal/legal';
import { AREA_LIST } from '../../core/utils/areas';
import { AdSlotComponent } from '../../shared/ads/ad-slot.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

/**
 * Página inicial pública: o que é o EstudEnem, como funciona, o que é a TRI e o acesso às questões
 * oficiais. Quem já entrou na conta vai direto para /home (landingGuard).
 */
@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink, IconComponent, AdSlotComponent],
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css',
})
export class InicioComponent {
  readonly LEGAL = LEGAL;
  readonly areas = AREA_LIST;
  readonly ads = inject(SiteConfigService).adsEnabled;
  readonly years = toSignal(inject(PublicQuestionsApi).years().pipe(catchError(() => of([] as number[]))), { initialValue: [] as number[] });
  latestYear() { return this.years()[0] ?? null; }
}
