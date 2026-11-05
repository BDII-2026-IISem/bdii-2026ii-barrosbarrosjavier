import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionStore } from '../services/session-store';

/** Exige sesión; sin ella lleva a /login con returnUrl. */
export const authGuard: CanActivateFn = (_route, state) =>
  inject(SessionStore).isAuthenticated()
    ? true
    : inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
