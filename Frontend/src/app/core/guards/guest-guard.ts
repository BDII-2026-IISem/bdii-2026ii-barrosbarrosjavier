import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { firstAllowedRoute } from '../../layout/shell/nav.config';
import { SessionStore } from '../services/session-store';

/** /login solo sin sesión; con sesión lleva a la primera pantalla permitida. */
export const guestGuard: CanActivateFn = () => {
  const session = inject(SessionStore);
  return session.isAuthenticated()
    ? inject(Router).createUrlTree([firstAllowedRoute((p) => session.canPermission(p))])
    : true;
};
