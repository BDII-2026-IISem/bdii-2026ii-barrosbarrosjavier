import { Status, Timestamps } from './api.model';

/** Concesión rol → recurso. */
export interface ResourceRole extends Timestamps {
  id: number;
  resource: number;
  role: number;
  status: Status;
}

export type ResourceRolePayload = Pick<ResourceRole, 'resource' | 'role' | 'status'>;
