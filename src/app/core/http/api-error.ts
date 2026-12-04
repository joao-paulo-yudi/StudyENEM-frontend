import { HttpErrorResponse } from '@angular/common/http';

/**
 * Corpo de erro da API (ProblemDetails, RFC 9457). `detail` traz a mensagem para o usuário e
 * `code`, quando existe, identifica um caso que a tela trata de forma especial.
 */
interface ProblemDetails { title?: string; detail?: string; status?: number; code?: string; }

function problem(err: unknown): ProblemDetails | null {
  if (!(err instanceof HttpErrorResponse)) return null;
  return typeof err.error === 'object' && err.error !== null ? err.error as ProblemDetails : null;
}

/** Mensagem do erro para exibir na tela, ou `fallback` quando a API não mandou uma. */
export function apiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof HttpErrorResponse && err.status === 0) {
    return 'Sem conexão com o servidor. Verifique sua internet e tente de novo.';
  }
  return problem(err)?.detail ?? fallback;
}

/** Código do erro (ex.: `consent_required`), quando a API informa um. */
export function apiErrorCode(err: unknown): string | null {
  return problem(err)?.code ?? null;
}

export function apiErrorStatus(err: unknown): number | null {
  return err instanceof HttpErrorResponse ? err.status : null;
}
