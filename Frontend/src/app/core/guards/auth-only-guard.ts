import { CanActivateFn } from '@angular/router';
import { authGuard } from './auth-guard';

/** Para /perfil: exige sesión y ningún permiso en particular. */
export const authOnlyGuard: CanActivateFn = (route, state) => authGuard(route, state);
