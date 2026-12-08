import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConsentDto } from '../../core/models';
import { LEGAL } from '../../core/legal/legal';

/** Respostas do formulário de aceite. 'crianca' só existe na tela: bloqueia o cadastro. */
export interface ConsentState {
  age: 'adulto' | 'adolescente' | 'crianca' | null;
  guardian: boolean;
  terms: boolean;
}

export const emptyConsent = (): ConsentState => ({ age: null, guardian: false, terms: false });

/** Mensagem para o usuário quando o aceite ainda não está completo; null se estiver. Espelha LegalTerms.Validate no backend. */
export function consentError(s: ConsentState): string | null {
  if (s.age === null) return 'Informe sua faixa etária.';
  if (s.age === 'crianca') return `O estudenem não pode ser usado por menores de ${LEGAL.minAge} anos.`;
  if (s.age === 'adolescente' && !s.guardian) return 'Para menores de 18 anos, é preciso a autorização de um responsável.';
  if (!s.terms) return 'Para continuar, aceite os Termos de Uso e a Política de Privacidade.';
  return null;
}

export function toConsentDto(s: ConsentState): ConsentDto {
  return {
    acceptedTerms: s.terms,
    ageGroup: s.age === 'adulto' || s.age === 'adolescente' ? s.age : null,
    guardianConsent: s.age === 'adolescente' && s.guardian,
  };
}

/**
 * Campos de aceite: faixa etária (sem data de nascimento), autorização do responsável
 * para adolescentes (LGPD art. 14) e aceite dos termos. Nada vem marcado de antemão.
 */
@Component({
  selector: 'app-consent-fields',
  standalone: true,
  imports: [FormsModule],
  template: `
    <fieldset class="consent">
      <legend class="consent-legend">Sua idade</legend>
      <div class="consent-options">
        <label class="consent-radio">
          <input type="radio" [name]="idPrefix + '-age'" [attr.name]="idPrefix + '-age'" value="adulto" [(ngModel)]="state.age" />
          <span>18 anos ou mais</span>
        </label>
        <label class="consent-radio">
          <input type="radio" [name]="idPrefix + '-age'" [attr.name]="idPrefix + '-age'" value="adolescente" [(ngModel)]="state.age" />
          <span>Entre {{ LEGAL.minAge }} e 17 anos</span>
        </label>
        <label class="consent-radio">
          <input type="radio" [name]="idPrefix + '-age'" [attr.name]="idPrefix + '-age'" value="crianca" [(ngModel)]="state.age" />
          <span>Menos de {{ LEGAL.minAge }} anos</span>
        </label>
      </div>

      @if (state.age === 'crianca') {
        <p class="consent-note" role="status">
          O estudenem é destinado a estudantes a partir de {{ LEGAL.minAge }} anos, por isso não é possível criar a conta.
          Nenhum dado foi enviado.
        </p>
      }

      @if (state.age === 'adolescente') {
        <label class="consent-check">
          <input type="checkbox" [name]="idPrefix + '-guardian'" [attr.name]="idPrefix + '-guardian'" [(ngModel)]="state.guardian" />
          <span>Meu pai, mãe ou responsável legal leu os Termos e a Política de Privacidade e autoriza meu cadastro.</span>
        </label>
      }

      @if (state.age !== 'crianca') {
        <label class="consent-check">
          <input type="checkbox" [name]="idPrefix + '-terms'" [attr.name]="idPrefix + '-terms'" [(ngModel)]="state.terms" />
          <span>
            Li e aceito os <a href="/legal/termos" target="_blank" rel="noopener">Termos de Uso</a>
            e a <a href="/legal/privacidade" target="_blank" rel="noopener">Política de Privacidade</a>.
          </span>
        </label>
      }
    </fieldset>
  `,
  styles: [`
    .consent { border: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px; }
    .consent-legend { font-size: 13px; font-weight: 600; color: var(--ink); margin-bottom: 8px; padding: 0; }
    .consent-options { display: flex; flex-wrap: wrap; gap: 10px 16px; }
    .consent-radio, .consent-check { display: flex; align-items: flex-start; gap: 9px; font-size: 13.5px; color: var(--ink-2); line-height: 1.45; cursor: pointer; }
    .consent-radio { align-items: center; }
    .consent input { accent-color: var(--brand); width: 18px; height: 18px; margin: 1px 0 0; flex-shrink: 0; padding: 0; }
    .consent a { color: var(--brand-ink); font-weight: 650; text-decoration: underline; text-underline-offset: 2px; }
    .consent-note { font-size: 13px; color: var(--warn); background: var(--warn-soft); padding: 10px 12px; border-radius: var(--radius); animation: pop .3s var(--ease) both; }
    .consent-check { animation: rise .35s var(--ease) both; }
  `],
})
export class ConsentFieldsComponent {
  @Input({ required: true }) state!: ConsentState;
  /** Prefixo dos nomes dos campos (evita colisão se houver mais de um formulário na página). */
  @Input() idPrefix = 'consent';
  readonly LEGAL = LEGAL;
}
