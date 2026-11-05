import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionStore } from '../services/session-store';

/** Lee data.permission ("GET /api/…"); sin la concesión lleva a /forbidden. */
export const permissionGuard: CanActivateFn = (route) => {
  const permission = route.data['permission'] as string | undefined;
  if (!permission || inject(SessionStore).canPermission(permission)) {
    return true;
  }
  return inject(Router).createUrlTree(['/forbidden'], { queryParams: { permission } });
};
