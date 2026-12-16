import { ForeignLanguage } from '../models';

/** " (Inglês)" / " (Espanhol)" nas questões 1 a 5 de língua estrangeira. */
export function languageSuffix(language: ForeignLanguage | null | undefined): string {
  return language === 'ingles' ? ' (Inglês)' : language === 'espanhol' ? ' (Espanhol)' : '';
}

/** Faixa da dificuldade TRI (parâmetro b na escala do ENEM), a mesma do banco de questões. */
export function difficultyLevel(b: number): { css: string; label: string } {
  return b < 600 ? { css: 'diff-easy', label: 'fácil' } : b < 750 ? { css: 'diff-mid', label: 'média' } : { css: 'diff-hard', label: 'difícil' };
}
