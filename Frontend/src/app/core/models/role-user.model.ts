import { Status, Timestamps } from './api.model';

/** Asignación usuario → rol. */
export interface RoleUser extends Timestamps {
  id: number;
  role: number;
  user: number;
  status: Status;
}

export type RoleUserPayload = Pick<RoleUser, 'role' | 'user' | 'status'>;
