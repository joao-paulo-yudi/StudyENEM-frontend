/** Configuração pública do site (GET /api/config). */

/** Google AdSense: cliente ("ca-pub-…") e o ID do bloco de anúncio de cada tela. */
export interface AdsConfigDto { client: string; slots: Record<string, string>; }

/** `ads` é nulo quando o servidor não tem anúncios configurados. */
export interface SiteConfigDto { ads: AdsConfigDto | null; }
