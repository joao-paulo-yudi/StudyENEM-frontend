import { Injectable } from '@angular/core';

const ADSENSE_SRC = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';

type AdsQueue = object[] & { requestNonPersonalizedAds?: number };

declare global {
  interface Window { adsbygoogle?: AdsQueue; }
}

/**
 * Carrega o script do Google AdSense sob demanda, só depois que o usuário permite os anúncios
 * (CookieConsentService). Os anúncios são sempre não personalizados (contextuais): o público
 * inclui adolescentes, e assim nenhum perfil de interesse é usado para escolher o anúncio.
 */
@Injectable({ providedIn: 'root' })
export class AdSenseService {
  private loading?: Promise<void>;

  /** Injeta o script uma única vez; falha se um bloqueador de anúncios o impedir. */
  load(client: string): Promise<void> {
    this.loading ??= new Promise<void>((resolve, reject) => {
      // Precisa valer antes do primeiro pedido de anúncio.
      this.queue().requestNonPersonalizedAds = 1;

      const script = document.createElement('script');
      script.src = `${ADSENSE_SRC}?client=${encodeURIComponent(client)}`;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Anúncios bloqueados ou indisponíveis.'));
      document.head.appendChild(script);
    });
    return this.loading;
  }

  /** Pede um anúncio para o bloco <ins> mais recente; o pedido fica na fila até o script carregar. */
  fill() { this.queue().push({}); }

  private queue(): AdsQueue {
    return (window.adsbygoogle ??= [] as AdsQueue);
  }
}
