import { Resource } from './resource.model';

/** Columna de la matriz: cada verbo HTTP cae en una acción CRUD. */
export type CrudAction = 'create' | 'read' | 'update' | 'delete';

export const CRUD_ACTIONS: CrudAction[] = ['create', 'read', 'update', 'delete'];

export const METHOD_TO_ACTION: Record<string, CrudAction> = {
  POST: 'create',
  GET: 'read',
  PUT: 'update',
  PATCH: 'update',
  DELETE: 'delete',
};

/**
 * Fila de la matriz: una tabla del negocio ("/api/catalog/supplies").
 * Cada celda junta los recursos de la lista y del detalle
 * (GET /x y GET /x/:id caen en la misma casilla «Leer»).
 */
export interface MatrixRow {
  key: string;
  label: string;
  cells: Record<CrudAction, Resource[]>;
}
