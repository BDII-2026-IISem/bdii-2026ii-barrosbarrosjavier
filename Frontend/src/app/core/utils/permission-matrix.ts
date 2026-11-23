import { CrudAction, METHOD_TO_ACTION, MatrixRow } from '../models/permission-matrix.model';
import { Resource } from '../models/resource.model';
import { routeToPath } from './http-method';

/** Nombre en pantalla del último tramo de la ruta. */
const LABELS: Record<string, string> = {
  supplies: 'Insumos',
  recipes: 'Recetas',
  'recipe-supplies': 'Insumos por receta',
  products: 'Productos',
  available: 'Productos disponibles',
  promotions: 'Promociones',
  'production-batches': 'Lotes de producción',
  'supply-movements': 'Movimientos de insumo',
  sales: 'Ventas',
  users: 'Usuarios',
  roles: 'Roles',
  resources: 'Recursos',
  'role-users': 'Asignaciones',
  'resource-roles': 'Concesiones',
};

/** "api/catalog/supplies/<int:pk>/" → "/api/catalog/supplies" (sin el :id final). */
export function resourceKey(route: string): string {
  return routeToPath(route).replace(/\/:[^/]+$/, '');
}

export function rowLabel(key: string): string {
  const last = key.split('/').filter(Boolean).pop() ?? key;
  return LABELS[last] ?? key;
}

/** Pura: agrupa los recursos activos por tabla y por acción CRUD. */
export function buildMatrix(resources: Resource[]): MatrixRow[] {
  const rows = new Map<string, MatrixRow>();

  for (const resource of resources) {
    if (resource.status !== 'active') continue;
    const action = METHOD_TO_ACTION[resource.method?.toUpperCase()];
    if (!action) continue;

    const key = resourceKey(resource.route);
    let row = rows.get(key);
    if (!row) {
      row = {
        key,
        label: rowLabel(key),
        cells: { create: [], read: [], update: [], delete: [] },
      };
      rows.set(key, row);
    }
    row.cells[action].push(resource);
  }

  return [...rows.values()].sort((a, b) => a.key.localeCompare(b.key));
}

export function cellKey(row: MatrixRow, action: CrudAction): string {
  return `${row.key}|${action}`;
}
