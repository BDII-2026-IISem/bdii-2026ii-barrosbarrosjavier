import { HttpErrorResponse } from '@angular/common/http';

const FALLBACK: Record<number, string> = {
  400: 'Los datos enviados no son válidos.',
  401: 'La sesión no es válida o expiró.',
  403: 'No tiene autorización para esta operación.',
  404: 'El recurso no existe.',
  409: 'La operación entra en conflicto con el estado actual.',
};

/** Convierte cualquier error en un texto para el usuario. */
export function toApiMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return error instanceof Error && error.message ? error.message : 'Error inesperado.';
  }
  if (error.status === 0) {
    return 'No se pudo conectar con Django en el puerto 8010 (red o CORS).';
  }
  const body = error.error;
  if (body && typeof body === 'object') {
    if (typeof body.detail === 'string') {
      return body.detail;
    }
    // Errores por campo: { "code": ["Ya existe…"] }
    const [field, messages] = Object.entries(body)[0] ?? [];
    if (field) {
      const text = Array.isArray(messages) ? messages[0] : messages;
      return `${field}: ${String(text)}`;
    }
  }
  return FALLBACK[error.status] ?? `Error ${error.status} del servidor.`;
}
