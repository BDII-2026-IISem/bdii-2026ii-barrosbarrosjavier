import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification';
import { toApiMessage } from '../utils/api-message';

const SESSION_ROUTES = ['/auth/login/', '/auth/refresh/', '/auth/logout/'];
const DEDUPE_MS = 4000;
const lastShown = new Map<string, number>();

function summaryFor(status: number): string | null {
  if (status === 0) return 'Sin conexión con la API';
  if (status === 403) return 'Acceso denegado';
  if (status === 404) return 'Registro no encontrado';
  if (status === 409) return 'Dato duplicado';
  if (status >= 500) return 'Error del servidor';
  return null; // 400 lo muestra el formulario; 401 lo resuelve authInterceptor
}

/** Avisos globales para 0, 403, 404, 409 y 5xx; el mismo aviso no se repite en 4 s. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notify = inject(NotificationService);
  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && !SESSION_ROUTES.some((r) => req.url.includes(r))) {
        const summary = summaryFor(error.status);
        if (summary) {
          const detail = toApiMessage(error);
          const key = `${summary}|${detail}`;
          const now = Date.now();
          if (now - (lastShown.get(key) ?? 0) > DEDUPE_MS) {
            lastShown.set(key, now);
            notify.error(detail, summary);
          }
        }
      }
      return throwError(() => error);
    }),
  );
};
