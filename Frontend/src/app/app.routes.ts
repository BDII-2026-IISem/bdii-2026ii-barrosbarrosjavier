import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { authOnlyGuard } from './core/guards/auth-only-guard';
import { guestGuard } from './core/guards/guest-guard';
import { permissionGuard } from './core/guards/permission-guard';
import { SessionStore } from './core/services/session-store';
import { firstAllowedRoute } from './layout/shell/nav.config';

export const routes: Routes = [
  {
    // Fuera del Shell: solo sin sesión
    path: 'login',
    title: 'Iniciar sesión · HornoRaíz',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    // Sin guard: destino de permissionGuard
    path: 'forbidden',
    title: 'Acceso denegado · HornoRaíz',
    loadComponent: () => import('./features/auth/forbidden/forbidden').then((m) => m.Forbidden),
  },
  {
    // Prototipo de ISS-01B, fuera de Shell
    path: 'construir',
    loadComponent: () => import('./features/construir/construir').then((m) => m.Construir),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell').then((m) => m.Shell),
    children: [
      {
        // Primera pantalla del menú que el usuario puede abrir
        path: '',
        pathMatch: 'full',
        redirectTo: () => {
          const session = inject(SessionStore);
          return firstAllowedRoute((p) => session.canPermission(p));
        },
      },
      {
        path: 'insumos',
        title: 'Insumos · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/catalog/supplies' },
        loadComponent: () =>
          import('./features/supplies/supply-list/supply-list').then((m) => m.SupplyList),
      },
      {
        path: 'recetas',
        title: 'Recetas · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/catalog/recipes' },
        loadComponent: () =>
          import('./features/recipes/recipe-list/recipe-list').then((m) => m.RecipeList),
      },
      {
        path: 'productos',
        title: 'Productos · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/catalog/products' },
        loadComponent: () =>
          import('./features/products/product-list/product-list').then((m) => m.ProductList),
      },
      {
        path: 'ventas',
        title: 'Ventas · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/sale/sales' },
        loadComponent: () => import('./features/sales/sale-list/sale-list').then((m) => m.SaleList),
      },
      {
        // Antes de ventas/:id; abre la lista con el diálogo de nueva venta
        path: 'ventas/nueva',
        title: 'Nueva venta · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'POST /api/sale/sales', nueva: true },
        loadComponent: () => import('./features/sales/sale-list/sale-list').then((m) => m.SaleList),
      },
      {
        path: 'ventas/:id',
        title: 'Venta · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/sale/sales/:id' },
        loadComponent: () =>
          import('./features/sales/sale-detail/sale-detail').then((m) => m.SaleDetail),
      },
      {
        path: 'detalle-ventas',
        title: 'Detalle de ventas · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/sale/sales' },
        loadComponent: () =>
          import('./features/sale-details/sale-detail-list/sale-detail-list').then(
            (m) => m.SaleDetailList,
          ),
      },
      {
        path: 'dashboard',
        title: 'Dashboard · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/sale/sales' },
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'admin/usuarios',
        title: 'Usuarios · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/users' },
        loadComponent: () =>
          import('./features/admin/users/user-list/user-list').then((m) => m.UserList),
      },
      {
        path: 'admin/roles',
        title: 'Roles · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/roles' },
        loadComponent: () =>
          import('./features/admin/roles/role-list/role-list').then((m) => m.RoleList),
      },
      {
        path: 'admin/recursos',
        title: 'Recursos · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/resources' },
        loadComponent: () =>
          import('./features/admin/resources/resource-list/resource-list').then(
            (m) => m.ResourceList,
          ),
      },
      {
        path: 'admin/asignaciones',
        title: 'Asignaciones · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/role-users' },
        loadComponent: () =>
          import('./features/admin/role-users/role-user-list/role-user-list').then(
            (m) => m.RoleUserList,
          ),
      },
      {
        path: 'admin/permisos',
        title: 'Concesiones · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/resource-roles' },
        loadComponent: () =>
          import('./features/admin/resource-roles/resource-role-list/resource-role-list').then(
            (m) => m.ResourceRoleList,
          ),
      },
      {
        path: 'admin/matriz',
        title: 'Matriz de permisos · HornoRaíz',
        canActivate: [permissionGuard],
        data: { permission: 'GET /api/resource-roles' },
        loadComponent: () =>
          import('./features/admin/permission-matrix/permission-matrix').then(
            (m) => m.PermissionMatrix,
          ),
      },
      {
        path: 'perfil',
        title: 'Mi perfil · HornoRaíz',
        canActivate: [authOnlyGuard],
        loadComponent: () => import('./features/auth/profile/profile').then((m) => m.Profile),
      },
    ],
  },
  { path: '**', redirectTo: 'construir' },
];
