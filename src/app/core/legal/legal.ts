import { Injectable, inject, signal } from '@angular/core';
import { SiteConfigService } from '../config/site-config.service';

/**
 * Dados de identificação do EstudEnem e versão dos documentos legais.
 *
 * `version` precisa ser igual a `LegalTerms.CurrentVersion` no backend: quando os
 * Termos ou a Política de Privacidade mudam de forma relevante, as duas constantes
 * sobem juntas e os usuários são convidados a aceitar de novo (tela Conta).
 */
export const LEGAL = {
  version: '2026-12-16',
  updatedAt: '16 de dezembro de 2026',

  product: 'EstudEnem',
  /** Natureza do serviço: protótipo acadêmico, gratuito e sem fins comerciais. */
  nature: 'projeto acadêmico, gratuito e sem fins lucrativos',
  institution: 'Instituto Federal de Educação, Ciência e Tecnologia de São Paulo (IFSP) — Campus Salto',
  course: 'Bacharelado em Ciência da Computação',
  authors: ['Gustavo Romano Bronzeri', 'João Paulo Yudi Pojo Kuchiki'],
  advisor: 'Profa. Dra. Suéllen Rodolfo Martinelli',

  /**
   * E-mail do encarregado pelo tratamento de dados (LGPD art. 41).
   * Vazio enquanto a equipe não define um endereço institucional: as telas mostram
   * então o canal de contato pelo repositório (`contactUrl`).
   */
  contactEmail: '',
  contactUrl: 'https://github.com/joao-paulo-yudi/StudyENEM/issues',
  sourceUrl: 'https://github.com/joao-paulo-yudi/StudyENEM',

  /** Idade mínima para usar o serviço; entre ela e 18 anos é preciso o consentimento de um responsável. */
  minAge: 13,
} as const;

export type LegalDoc = 'privacidade' | 'termos' | 'cookies' | 'sobre';

export const LEGAL_DOCS: { slug: LegalDoc; title: string; short: string }[] = [
  { slug: 'privacidade', title: 'Política de Privacidade', short: 'Privacidade' },
  { slug: 'termos',      title: 'Termos de Uso',           short: 'Termos' },
  { slug: 'cookies',     title: 'Política de Cookies',     short: 'Cookies' },
  { slug: 'sobre',       title: 'Sobre o EstudEnem',       short: 'Sobre' },
];

// ── Preferências de cookies e armazenamento local ───────────────────────────

/**
 * Escolhas do usuário sobre recursos opcionais. O EstudEnem não usa cookies de análise.
 * Os recursos opcionais são o Login com Google, que carrega um script de accounts.google.com
 * (e cookies do Google), e, só quando o servidor tem anúncios configurados, os anúncios não
 * personalizados do Google AdSense.
 *
 * `ads` fica indefinido enquanto o site não tem anúncios: quando eles são ligados, quem já tinha
 * escolhido vê o aviso de novo, agora com a opção de anúncios.
 */
export interface ConsentChoices { google: boolean; ads?: boolean; }

interface StoredConsent extends ConsentChoices { v: number; at: string; }

const CONSENT_KEY = 'studyenem:consent';
/** Sobe quando aparecer um novo recurso opcional, para perguntar de novo. */
const CONSENT_SCHEMA = 1;

@Injectable({ providedIn: 'root' })
export class CookieConsentService {
  private readonly site = inject(SiteConfigService);
  private readonly stored = signal<StoredConsent | null>(this.load());
  /** Painel de preferências aberto pelo usuário (rodapé, tela Conta ou banner). */
  readonly panelOpen = signal(false);

  /** O usuário ainda não escolheu (ou ainda não escolheu sobre os anúncios): o banner aparece. */
  get pending(): boolean {
    const stored = this.stored();
    return stored === null || (this.site.adsEnabled() && stored.ads === undefined);
  }
  get choices(): ConsentChoices {
    // `ads` indefinido: a pessoa ainda não foi perguntada sobre anúncios.
    return { google: this.stored()?.google ?? false, ads: this.stored()?.ads };
  }
  get decidedAt(): string | null { return this.stored()?.at ?? null; }
  readonly googleAllowed = () => this.stored()?.google === true;
  /** Anúncios só com o site configurado para eles e a permissão do usuário. */
  readonly adsAllowed = () => this.site.adsEnabled() && this.stored()?.ads === true;
  readonly adsAvailable = () => this.site.adsEnabled();

  save(choices: ConsentChoices) {
    // Sem anúncios no site (ou sem resposta sobre eles), a escolha fica em aberto, para ser perguntada.
    const ads = this.site.adsEnabled() && choices.ads !== undefined ? { ads: choices.ads } : {};
    const value: StoredConsent = { v: CONSENT_SCHEMA, at: new Date().toISOString(), google: choices.google, ...ads };
    this.stored.set(value);
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(value)); } catch { /* storage indisponível */ }
    this.panelOpen.set(false);
  }

  acceptAll() { this.save({ google: true, ads: true }); }
  necessaryOnly() { this.save({ google: false, ads: false }); }
  openPanel() { this.panelOpen.set(true); }
  closePanel() { this.panelOpen.set(false); }

  private load(): StoredConsent | null {
    try {
      const raw = localStorage.getItem(CONSENT_KEY);
      if (!raw) return null;
      const value = JSON.parse(raw) as StoredConsent;
      return value?.v === CONSENT_SCHEMA ? value : null;
    } catch {
      return null;
    }
  }
}
