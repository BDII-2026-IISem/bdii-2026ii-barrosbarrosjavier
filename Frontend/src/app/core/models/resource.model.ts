import { HttpMethod, Status, Timestamps } from './api.model';

/** Recurso RBAC: método + ruta de Django ("api/catalog/supplies/<str:pk>/"). */
export interface Resource extends Timestamps {
  id: number;
  name: string;
  method: HttpMethod;
  route: string;
  status: Status;
}

export type ResourcePayload = Pick<Resource, 'name' | 'method' | 'route' | 'status'>;
