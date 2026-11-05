import { HttpMethod } from '../models/api.model';

export const HTTP_METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

/** Color del p-tag de cada verbo. */
export function methodSeverity(
  method: string,
): 'info' | 'success' | 'warn' | 'danger' | 'secondary' {
  switch (method) {
    case 'GET':
      return 'info';
    case 'POST':
      return 'success';
    case 'PUT':
    case 'PATCH':
      return 'warn';
    case 'DELETE':
      return 'danger';
    default:
      return 'secondary';
  }
}

/** Ruta de Django → ruta de permiso: "api/sale/sales/<int:pk>/" → "/api/sale/sales/:id". */
export function routeToPath(route: string): string {
  const path = route.replace(/<(?:[^:>]+:)?([^>]+)>/g, (_m, name: string) =>
    name === 'pk' ? ':id' : `:${name}`,
  );
  return '/' + path.replace(/^\/+|\/+$/g, '');
}
