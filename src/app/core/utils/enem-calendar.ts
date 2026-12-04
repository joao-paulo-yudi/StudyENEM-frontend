/**
 * 1º dia do próximo ENEM. Atualize quando o INEP publicar o edital do ano (normalmente entre maio e junho)
 * e troque `estimated` para false. A previsão de 2027 segue o padrão de 2026 (domingos de novembro).
 */
export const NEXT_ENEM = { firstDay: '2027-11-07', estimated: true } as const;

function firstDayDate(): Date {
  const [y, m, d] = NEXT_ENEM.firstDay.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Dias até o 1º dia do próximo ENEM, contados entre datas locais (sem desvio de fuso). */
export function daysUntilEnem(today = new Date()): number {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(0, Math.round((firstDayDate().getTime() - start.getTime()) / 86_400_000));
}

/** Ex.: "1º dia em 7 de novembro de 2027 (previsão)". */
export function enemDateLabel(): string {
  const label = firstDayDate().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  return `1º dia em ${label}${NEXT_ENEM.estimated ? ' (previsão)' : ''}`;
}
