import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { API_URL } from '../api/api-base';
import { AdsConfigDto, SiteConfigDto } from '../models';

/**
 * Configuração pública do site, lida uma vez na abertura. Até a resposta chegar (ou se ela falhar),
 * tudo funciona como sem anúncios.
 */
@Injectable({ providedIn: 'root' })
export class SiteConfigService {
  /** Anúncios do Google AdSense; nulo quando o servidor não os configura. */
  readonly ads = signal<AdsConfigDto | null>(null);
  readonly adsEnabled = computed(() => this.ads() !== null);

  constructor() {
    inject(HttpClient).get<SiteConfigDto>(`${API_URL}/config`).subscribe({
      next: config => this.ads.set(config.ads ?? null),
      error: () => { /* sem configuração, sem anúncios */ },
    });
  }
}
