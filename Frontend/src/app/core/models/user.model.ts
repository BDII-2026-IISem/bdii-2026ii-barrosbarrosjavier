import { Status, Timestamps } from './api.model';

/** Fila de /api/users/ (la contraseña es solo de escritura). */
export interface User extends Timestamps {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  status: Status;
}

export interface UserPayload {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  status: Status;
  /** Solo en el alta. */
  password?: string;
}
