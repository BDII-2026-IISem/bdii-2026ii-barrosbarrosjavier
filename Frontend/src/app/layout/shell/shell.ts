import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { MenuItem } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DrawerModule } from 'primeng/drawer';
import { AuthService } from '../../core/services/auth';
import { NotificationService } from '../../core/services/notification';
import { SessionStore } from '../../core/services/session-store';
import { toApiMessage } from '../../core/utils/api-message';
import { watchMediaQuery } from '../../core/utils/media-query';
import { Aside } from '../aside/aside';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { NAV, toMenuItems, visibleNav } from './nav.config';

const DRAWER_OSCURO = {
  root: { background: '#0c0a09', borderColor: '#292524', color: '#e7e5e4' },
};

/** Título de la ruta más profunda, sin el sufijo « · HornoRaíz». */
function deepestTitle(route: ActivatedRouteSnapshot): string {
  let current = route;
  while (current.firstChild) current = current.firstChild;
  return (current.title ?? '').replace(/\s*·\s*HornoRaíz$/, '');
}

@Component({
  imports: [ConfirmDialogModule, DrawerModule, RouterOutlet, Aside, Footer, Header],
  selector: 'app-shell',
  styleUrl: './shell.css',
  templateUrl: './shell.html',
  host: { class: 'block' },
})
export class Shell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);
  protected readonly session = inject(SessionStore);

  readonly sidebarCollapsed = signal(false);
  readonly mobileOpen = signal(false);
  readonly isDesktop = watchMediaQuery('(min-width: 1024px)');
  protected readonly drawerTokens = DRAWER_OSCURO;

  // Menú según los permisos de la sesión; se recalcula al actualizar permisos
  readonly navGroups = computed(() => visibleNav((p) => this.session.canPermission(p)));
  readonly items = computed<MenuItem[]>(() => toMenuItems(this.navGroups()));

  /** Ubicación para el Header: grupo del menú y pantalla actual. */
  private readonly location = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      startWith(null),
      map(() => ({
        url: this.router.url.split(/[?#]/)[0],
        title: deepestTitle(this.router.routerState.snapshot.root),
      })),
    ),
    { requireSync: true },
  );

  readonly page = computed(() => this.location().title);
  readonly section = computed(() => {
    const url = this.location().url;
    if (url.startsWith('/perfil')) return 'Cuenta';
    // El enlace más largo que sea prefijo de la URL (/ventas/12 → Ventas)
    let best = { length: 0, label: '' };
    for (const group of NAV) {
      for (const item of group.items) {
        const link = item.routerLink;
        if ((url === link || url.startsWith(link + '/')) && link.length > best.length) {
          best = { length: link.length, label: group.label };
        }
      }
    }
    return best.label;
  });

  readonly username = computed(() => this.session.user()?.username ?? '');
  readonly initials = computed(() => {
    const user = this.session.user();
    const fromName = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`;
    return (fromName || user?.username.slice(0, 2) || 'IN').toUpperCase();
  });
  readonly roleLabel = computed(() => this.session.roles().join(', ') || 'Sin rol');
  /** Resumen corto para el Header: un rol o «N roles». */
  readonly roleSummary = computed(() => {
    const roles = this.session.roles();
    if (roles.length === 0) return 'Sin rol';
    return roles.length === 1 ? roles[0] : `${roles.length} roles`;
  });
  readonly asideVisible = computed(() => this.isDesktop() && !this.sidebarCollapsed());

  // El grupo muestra la lista completa de roles (en el Header solo va el resumen)
  readonly userItems = computed<MenuItem[]>(() => [
    {
      label: this.roleLabel(),
      items: [
        { label: 'Mi sesión', icon: 'pi pi-user', routerLink: '/perfil' },
        {
          label: 'Actualizar permisos',
          icon: 'pi pi-refresh',
          command: () => this.refreshPermissions(),
        },
        { separator: true },
        { label: 'Cerrar sesión', icon: 'pi pi-sign-out', command: () => this.logout() },
      ],
    },
  ]);

  onMenuToggle(): void {
    if (this.isDesktop()) {
      this.sidebarCollapsed.update((collapsed) => !collapsed);
    } else {
      this.mobileOpen.set(true);
    }
  }

  refreshPermissions(): void {
    this.auth.me().subscribe({
      next: () =>
        this.notify.info(
          `${this.session.permissionCount()} permisos vigentes.`,
          'Permisos actualizados',
        ),
      error: (err: unknown) => this.notify.error(toApiMessage(err), 'No se pudieron actualizar'),
    });
  }

  logout(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
}
