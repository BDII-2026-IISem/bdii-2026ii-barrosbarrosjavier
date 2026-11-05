import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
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
import { toMenuItems, visibleNav } from './nav.config';

const DRAWER_OSCURO = {
  root: { background: '#1c1917', borderColor: '#292524', color: '#e7e5e4' },
  title: { fontSize: '1.125rem' },
};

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

  readonly username = computed(() => this.session.user()?.username ?? '');
  readonly initials = computed(() => {
    const user = this.session.user();
    const fromName = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`;
    return (fromName || user?.username.slice(0, 2) || 'IN').toUpperCase();
  });
  readonly roleLabel = computed(() => this.session.roles().join(', ') || 'Sin rol');

  readonly userItems: MenuItem[] = [
    { label: 'Mi sesión', icon: 'pi pi-user', routerLink: '/perfil' },
    {
      label: 'Actualizar permisos',
      icon: 'pi pi-refresh',
      command: () => this.refreshPermissions(),
    },
    { separator: true },
    { label: 'Cerrar sesión', icon: 'pi pi-sign-out', command: () => this.logout() },
  ];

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
