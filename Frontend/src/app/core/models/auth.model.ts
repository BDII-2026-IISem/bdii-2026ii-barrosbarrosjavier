import { HttpMethod, Status } from './api.model';

/** Cuerpo de POST /api/auth/login/: username o email, más la contraseña. */
export interface LoginRequest {
  username?: string;
  email?: string;
  password: string;
}

/** Respuesta de login y refresh: solo el par de tokens. */
export interface TokenPair {
  access: string;
  refresh: string;
  tokenType: 'Bearer';
  accessExpiresIn: number;
}

/** Respuesta de GET /api/auth/profile/ (usuario directo, sin envoltorio). */
export interface SessionUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  status: Status;
}

/** Fila de GET /api/auth/permissions/ ({ permissions: [...] }). */
export interface EffectivePermission {
  method: HttpMethod;
  path: string;
  roleId: number;
  roleName: string;
}
