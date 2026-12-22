import { Component, ElementRef, ViewChild, computed, inject, input, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AdSenseService } from '../../core/ads/adsense.service';
import { SiteConfigService } from '../../core/config/site-config.service';
import { CookieConsentService } from '../../core/legal/legal';

/**
 * Bloco de anúncio do Google AdSense no fim de uma tela. Só aparece quando o servidor tem anúncios
 * configurados para a tela (Ads__Slots__<tela>) e o usuário os permitiu no aviso de cookies.
 * Fica sempre depois do conteúdo e longe dos botões de ação, para não ser clicado por engano. Nunca é usado
 * durante a prova, no login, na conta, no Como funciona ou nas páginas legais.
 */
@Component({
  selector: 'app-ad-slot',
  standalone: true,
  template: `
    @if (slot(); as slotId) {
      <aside class="ad-slot" aria-label="Publicidade">
        <span class="ad-label">Publicidade</span>
        <ins #ins class="adsbygoogle" style="display:block"
             [attr.data-ad-client]="client()" [attr.data-ad-slot]="slotId"
             data-ad-format="auto" data-full-width-responsive="true"
             [attr.data-adtest]="testMode ? 'on' : null"></ins>
      </aside>
    }
  `,
  styles: [`
    :host { display: block; }
    .ad-slot { margin-top: 32px; padding-top: 12px; border-top: 1px solid var(--line); min-height: 120px; }
    .ad-label { display: block; margin-bottom: 6px; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
    /* Sem anúncio para mostrar (pouco estoque, conta em análise): o bloco some inteiro. */
    .ad-slot:has(ins[data-ad-status="unfilled"]) { display: none; }
  `],
})
export class AdSlotComponent {
  /** Tela onde o bloco está: inicio, questoes, questao, materiais, material, home, resultado, desempenho ou plano. */
  readonly screen = input.required<string>();

  private readonly site = inject(SiteConfigService);
  private readonly consent = inject(CookieConsentService);
  private readonly adsense = inject(AdSenseService);

  /** Fora de produção os anúncios são de teste (data-adtest): cliques não contam nem geram receita. */
  readonly testMode = !environment.production;
  private readonly blocked = signal(false);

  readonly client = computed(() => this.site.ads()?.client ?? null);
  readonly slot = computed(() => {
    const ads = this.site.ads();
    if (!ads || this.blocked() || !this.consent.adsAllowed()) return null;
    // Sem bloco próprio para a tela, vale o bloco "padrao" (um só bloco responsivo serve o site inteiro).
    return ads.slots[this.screen()] ?? ads.slots['padrao'] ?? null;
  });

  /** O <ins> só existe depois que o bloco é liberado; aí o anúncio é pedido, uma vez por bloco. */
  @ViewChild('ins') set ins(ref: ElementRef<HTMLElement> | undefined) {
    const el = ref?.nativeElement;
    const client = this.client();
    if (!el || !client || el.dataset['requested']) return;
    el.dataset['requested'] = '1';
    this.adsense.load(client).catch(() => this.blocked.set(true));
    try { this.adsense.fill(); } catch { this.blocked.set(true); }
  }
}
