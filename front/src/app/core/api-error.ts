import { HttpErrorResponse } from '@angular/common/http';

export function mensagemErro(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as { mensagem?: string; message?: string } | null;
    if (body?.mensagem) return body.mensagem;
    if (body?.message) return body.message;
    if (error.status === 0) return 'Não foi possível contactar a API. Confirma se o servidor está ativo.';
    if (error.status === 422) return 'Verifica os dados introduzidos e tenta novamente.';
  }
  return 'Ocorreu um erro inesperado. Tenta novamente.';
}
