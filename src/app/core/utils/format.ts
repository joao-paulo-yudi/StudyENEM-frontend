import { areaShort } from './areas';

/** Tempo de referência por questão no cronômetro (igual ao backend): 3 minutos. */
export const SECONDS_PER_QUESTION = 180;

export function formatNumber(value: number, digits = 0): string {
  // Sem "-0": um valor que arredonda para zero aparece como 0.
  if (Math.round(value * 10 ** digits) === 0) value = 0;
  return value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Diferença com sinal, ex.: +12, −4 e 0 (o zero não leva sinal). */
export function formatSigned(value: number, digits = 0): string {
  const text = formatNumber(value, digits);
  return Math.round(value * 10 ** digits) > 0 ? '+' + text : text;
}

/** 45s · 2min 10s · 38min · 1h 05min */
export function formatDuration(totalSeconds: number | null | undefined): string {
  if (totalSeconds == null) return '–';
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m.toString().padStart(2, '0')}min`;
  if (m > 0) return m < 10 && sec > 0 ? `${m}min ${sec}s` : `${m}min`;
  return `${sec}s`;
}

/** 07:05 · 1:02:09 */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
  const ss = (s % 60).toString().padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatDate(iso: string, style: 'short' | 'long' = 'short'): string {
  return new Date(iso).toLocaleDateString('pt-BR', style === 'short'
    ? { day: '2-digit', month: 'short', year: '2-digit' }
    : { day: '2-digit', month: 'long', year: 'numeric' });
}

export function attemptLabel(a: { mode: string; areaCode: string | null; topic: string | null; total?: number }): string {
  if (a.topic) return `Treino · ${a.topic}`;
  if (a.mode === 'foco') return `Foco · ${areaShort(a.areaCode)}`;
  return a.total === 180 ? 'Prova completa' : 'Simulado geral';
}

/** Verde ≥ 60%, âmbar ≥ 40%, vermelho abaixo (as mesmas cores de --success, --warn e --danger). */
export function scoreColor(percentage: number): string {
  return percentage >= 60 ? '#0F7A4F' : percentage >= 40 ? '#8A5A00' : '#B42318';
}

/** Tom (fundo claro) que acompanha `scoreColor`. */
export function scoreSoft(percentage: number): string {
  return percentage >= 60 ? '#E3F3EA' : percentage >= 40 ? '#FBF0D9' : '#FBE6E3';
}

/** 45min · 1h20 */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}min`;
  const rest = minutes % 60;
  return rest === 0 ? `${minutes / 60}h` : `${Math.floor(minutes / 60)}h${rest.toString().padStart(2, '0')}`;
}
