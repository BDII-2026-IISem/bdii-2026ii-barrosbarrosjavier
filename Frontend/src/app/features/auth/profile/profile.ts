import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { AuthService } from '../../../core/services/auth';
import { NotificationService } from '../../../core/services/notification';
import { SessionStore } from '../../../core/services/session-store';
import { toApiMessage } from '../../../core/utils/api-message';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { StatusTag } from '../../../shared/ui/status-tag/status-tag';

@Component({
  imports: [ButtonModule, TagModule, PageHeader, StatusTag],
  selector: 'app-profile',
  styleUrl: './profile.css',
  templateUrl: './profile.html',
  host: { class: 'block' },
})
export class Profile {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);
  protected readonly session = inject(SessionStore);

  readonly refreshing = signal(false);

  reload(): void {
    this.refreshing.set(true);
    this.auth.me().subscribe({
      next: () => {
        this.refreshing.set(false);
        this.notify.info('Perfil y permisos actualizados.', 'Sesión');
      },
      error: (err: unknown) => {
        this.refreshing.set(false);
        this.notify.error(toApiMessage(err), 'No se pudo refrescar');
      },
    });
  }

  logout(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
}
