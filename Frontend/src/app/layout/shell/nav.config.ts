import { MenuItem } from 'primeng/api';

export interface NavItem {
  label: string;
  icon: string;
  routerLink: string;
  /** Concesión que pide la ruta: "MÉTODO /api/…". */
  permission: string;
}

export interface NavGroup {
  label: string;
  icon: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: 'Operación',
    icon: 'pi pi-briefcase',
    items: [
      {
        label: 'Dashboard',
        icon: 'pi pi-chart-bar',
        routerLink: '/dashboard',
        permission: 'GET /api/sale/sales',
      },
      {
        label: 'Insumos',
        icon: 'pi pi-box',
        routerLink: '/insumos',
        permission: 'GET /api/catalog/supplies',
      },
      {
        label: 'Recetas',
        icon: 'pi pi-book',
        routerLink: '/recetas',
        permission: 'GET /api/catalog/recipes',
      },
      {
        label: 'Productos',
        icon: 'pi pi-shopping-bag',
        routerLink: '/productos',
        permission: 'GET /api/catalog/products',
      },
      {
        label: 'Ventas',
        icon: 'pi pi-shopping-cart',
        routerLink: '/ventas',
        permission: 'GET /api/sale/sales',
      },
      {
        label: 'Detalle de ventas',
        icon: 'pi pi-list',
        routerLink: '/detalle-ventas',
        permission: 'GET /api/sale/sales',
      },
    ],
  },
  {
    label: 'Seguridad',
    icon: 'pi pi-shield',
    items: [
      {
        label: 'Usuarios',
        icon: 'pi pi-users',
        routerLink: '/admin/usuarios',
        permission: 'GET /api/users',
      },
      {
        label: 'Roles',
        icon: 'pi pi-id-card',
        routerLink: '/admin/roles',
        permission: 'GET /api/roles',
      },
      {
        label: 'Recursos',
        icon: 'pi pi-sitemap',
        routerLink: '/admin/recursos',
        permission: 'GET /api/resources',
      },
      {
        label: 'Asignaciones',
        icon: 'pi pi-link',
        routerLink: '/admin/asignaciones',
        permission: 'GET /api/role-users',
      },
      {
        label: 'Concesiones',
        icon: 'pi pi-key',
        routerLink: '/admin/permisos',
        permission: 'GET /api/resource-roles',
      },
      {
        label: 'Matriz de permisos',
        icon: 'pi pi-th-large',
        routerLink: '/admin/matriz',
        permission: 'GET /api/resource-roles',
      },
    ],
  },
];

/** Pura: deja solo las opciones permitidas y quita los grupos que quedan vacíos. */
export function visibleNav(
  can: (permission: string) => boolean,
  nav: NavGroup[] = NAV,
): NavGroup[] {
  return nav
    .map((group) => ({ ...group, items: group.items.filter((item) => can(item.permission)) }))
    .filter((group) => group.items.length > 0);
}

/** Grupos → MenuItem[] de p-panelmenu (grupos abiertos). */
export function toMenuItems(groups: NavGroup[]): MenuItem[] {
  return groups.map((group) => ({
    label: group.label,
    icon: group.icon,
    expanded: true,
    items: group.items.map(({ label, icon, routerLink }) => ({ label, icon, routerLink })),
  }));
}

/** Primera pantalla del menú que el usuario puede abrir; si no hay ninguna, su perfil. */
export function firstAllowedRoute(can: (permission: string) => boolean): string {
  return visibleNav(can)[0]?.items[0]?.routerLink ?? '/perfil';
}
