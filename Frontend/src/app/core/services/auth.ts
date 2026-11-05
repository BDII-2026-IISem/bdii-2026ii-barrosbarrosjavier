import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  Observable,
  catchError,
  finalize,
  forkJoin,
  map,
  of,
  shareReplay,
  switchMap,
  tap,
} from 'rxjs';
import { environment } from '../../../environments/environment';
import { EffectivePermission, LoginRequest, SessionUser, TokenPair } from '../models/auth.model';
import { SessionStore } from './session-store';

@Service()
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(SessionStore);
  private readonly base = `${environment.apiUrl}/auth`;
  private refreshInFlight: Observable<string> | null = null;

  /** Guarda el par de tokens y no termina hasta tener perfil y permisos. */
  login(credentials: LoginRequest): Observable<SessionUser> {
    return this.http.post<TokenPair>(`${this.base}/login/`, credentials).pipe(
      tap((tokens) => this.session.setTokens(tokens)),
      switchMap(() => this.me()),
      catchError((error: unknown) => {
        this.session.clear();
        throw error;
      }),
    );
  }

  /** Perfil y permisos en paralelo. */
  me(): Observable<SessionUser> {
    return forkJoin({
      user: this.http.get<SessionUser>(`${this.base}/profile/`),
      permissions: this.http
        .get<{ permissions: EffectivePermission[] }>(`${this.base}/permissions/`)
        .pipe(map((body) => body.permissions)),
    }).pipe(
      tap(({ user, permissions }) => this.session.setIdentity(user, permissions)),
      map(({ user }) => user),
    );
  }

  /** Rota el par con el refresh guardado. */
  refresh(): Observable<TokenPair> {
    return this.http
      .post<TokenPair>(`${this.base}/refresh/`, { refresh: this.session.refreshToken() })
      .pipe(tap((tokens) => this.session.setTokens(tokens)));
  }

  /** Una sola renovación en vuelo: los 401 simultáneos comparten el mismo refresh. */
  refreshAccess(): Observable<string> {
    this.refreshInFlight ??= this.refresh().pipe(
      map((tokens) => tokens.access),
      finalize(() => (this.refreshInFlight = null)),
      shareReplay(1),
    );
    return this.refreshInFlight;
  }

  /** Invalida el refresh en el backend (204) e ignora errores: la sesión local siempre se limpia. */
  logout(): Observable<void> {
    const refresh = this.session.refreshToken();
    const request = refresh
      ? this.http
          .post<void>(`${this.base}/logout/`, { refresh })
          .pipe(catchError(() => of(undefined)))
      : of(undefined);
    return request.pipe(
      finalize(() => this.session.clear()),
      map(() => undefined),
    );
  }
}
