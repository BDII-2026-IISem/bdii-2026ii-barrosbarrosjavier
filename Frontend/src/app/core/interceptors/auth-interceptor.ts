import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth';
import { NotificationService } from '../services/notification';
import { SessionStore } from '../services/session-store';

const SESSION_ROUTES = ['/auth/login/', '/auth/refresh/', '/auth/logout/'];
const isSessionRoute = (url: string) => SESSION_ROUTES.some((route) => url.includes(route));

const withBearer = (req: HttpRequest<unknown>, token: string) =>
  req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

/**
 * Pone "Authorization: Bearer" en las peticiones a la API (menos login, refresh y logout).
 * Ante un 401: renueva el access una sola vez (compartida) y reintenta; si no hay
 * refresh o el refresh falla, cierra la sesión y lleva a /login?returnUrl=…
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl) || isSessionRoute(req.url)) {
    return next(req);
  }
  const session = inject(SessionStore);
  const auth = inject(AuthService);
  const router = inject(Router);
  const notify = inject(NotificationService);

  const access = session.accessToken();
  const request = access ? withBearer(req, access) : req;

  const toLogin = () => {
    session.clear();
    const returnUrl = router.url.startsWith('/login') ? undefined : router.url;
    router.navigate(['/login'], { queryParams: returnUrl ? { returnUrl } : {} });
  };

  return next(request).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
        return throwError(() => error);
      }
      if (!session.refreshToken()) {
        toLogin();
        return throwError(() => error);
      }
      return auth.refreshAccess().pipe(
        switchMap((token) => next(withBearer(req, token))),
        catchError((refreshError: unknown) => {
          notify.warn('Inicia sesión de nuevo para continuar.', 'Sesión vencida');
          toLogin();
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};
