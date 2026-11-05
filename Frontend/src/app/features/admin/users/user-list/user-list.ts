import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { STATUS_OPTIONS, Status } from '../../../../core/models/api.model';
import { User, UserPayload } from '../../../../core/models/user.model';
import { NotificationService } from '../../../../core/services/notification';
import { toApiMessage } from '../../../../core/utils/api-message';
import { filterRows } from '../../../../core/utils/filter-rows';
import { methodSeverity, routeToPath } from '../../../../core/utils/http-method';
import { HasPermission } from '../../../../shared/directives/has-permission';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { PageHeader } from '../../../../shared/ui/page-header/page-header';
import { StatusTag } from '../../../../shared/ui/status-tag/status-tag';
import { ResourceApi } from '../../resources/resource-api';
import { ResourceRoleApi } from '../../resource-roles/resource-role-api';
import { RoleApi } from '../../roles/role-api';
import { RoleUserApi } from '../../role-users/role-user-api';
import { UserApi } from '../user-api';

interface PermissionRow {
  method: string;
  path: string;
  roleName: string;
}

@Component({
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    DialogModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    SelectModule,
    TableModule,
    TagModule,
    TooltipModule,
    HasPermission,
    EmptyState,
    PageHeader,
    StatusTag,
  ],
  selector: 'app-user-list',
  styleUrl: './user-list.css',
  templateUrl: './user-list.html',
  host: { class: 'block' },
})
export class UserList {
  private readonly api = inject(UserApi);
  private readonly roleUsers = inject(RoleUserApi);
  private readonly resourceRoles = inject(ResourceRoleApi);
  private readonly resources = inject(ResourceApi);
  private readonly roles = inject(RoleApi);
  private readonly notify = inject(NotificationService);
  private readonly confirm = inject(ConfirmationService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly statusOptions = STATUS_OPTIONS;
  protected readonly methodSeverity = methodSeverity;

  readonly rows = signal<User[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly filter = signal('');
  readonly dialogVisible = signal(false);
  readonly editing = signal<User | null>(null);
  readonly permissionsUser = signal<User | null>(null);
  readonly permissionRows = signal<PermissionRow[]>([]);
  readonly permissionsLoading = signal(false);

  readonly visibleRows = computed(() =>
    filterRows(this.rows(), this.filter(), (u) => [u.username, u.email, u.firstName, u.lastName]),
  );

  readonly form = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email]],
    firstName: ['', Validators.maxLength(150)],
    lastName: ['', Validators.maxLength(150)],
    password: ['', [Validators.required, Validators.minLength(8)]],
    status: this.fb.control<Status>('active', Validators.required),
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.list().subscribe({
      next: (rows) => {
        this.rows.set(rows);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.rows.set([]);
        this.error.set(toApiMessage(err));
        this.loading.set(false);
      },
    });
  }

  invalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  openCreate(): void {
    this.editing.set(null);
    this.form.reset({
      username: '',
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      status: 'active',
    });
    this.form.controls.password.enable();
    this.dialogVisible.set(true);
  }

  // En edición la contraseña se deshabilita y el PATCH no la envía
  openEdit(user: User): void {
    this.editing.set(user);
    this.form.reset({ ...user, password: '' });
    this.form.controls.password.disable();
    this.dialogVisible.set(true);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const payload: UserPayload = {
      username: value.username.trim(),
      email: value.email.trim(),
      firstName: value.firstName.trim(),
      lastName: value.lastName.trim(),
      status: value.status,
    };
    const current = this.editing();
    const request = current
      ? this.api.update(current.id, payload)
      : this.api.create({ ...payload, password: value.password });
    this.saving.set(true);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.dialogVisible.set(false);
        this.notify.success(current ? 'Usuario actualizado' : 'Usuario creado');
        this.load();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.notify.error(toApiMessage(err), 'No se pudo guardar');
      },
    });
  }

  deactivate(user: User): void {
    this.confirm.confirm({
      header: 'Desactivar usuario',
      message: `¿Desactivar a ${user.username}? No podrá iniciar sesión hasta que se reactive.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Desactivar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () =>
        this.api.remove(user.id).subscribe({
          next: () => {
            this.notify.warn(`${user.username} quedó inactivo.`, 'Usuario desactivado');
            this.load();
          },
          error: (err: unknown) => this.notify.error(toApiMessage(err), 'No se pudo desactivar'),
        }),
    });
  }

  /**
   * Permisos efectivos de un usuario: el backend no publica /users/{id}/permissions/,
   * así que se arma la misma cadena que HasResourceAccess con las cuatro listas.
   */
  showPermissions(user: User): void {
    this.permissionsUser.set(user);
    this.permissionRows.set([]);
    this.permissionsLoading.set(true);
    forkJoin({
      assignments: this.roleUsers.list(),
      grants: this.resourceRoles.list(),
      resources: this.resources.list(),
      roles: this.roles.list(),
    }).subscribe({
      next: ({ assignments, grants, resources, roles }) => {
        const activeRoles = new Map(
          roles.filter((r) => r.status === 'active').map((r) => [r.id, r]),
        );
        const activeResources = new Map(
          resources.filter((r) => r.status === 'active').map((r) => [r.id, r]),
        );
        const userRoles = new Set(
          assignments
            .filter((a) => a.user === user.id && a.status === 'active' && activeRoles.has(a.role))
            .map((a) => a.role),
        );
        const rows = grants
          .filter(
            (g) =>
              g.status === 'active' && userRoles.has(g.role) && activeResources.has(g.resource),
          )
          .map((g) => {
            const resource = activeResources.get(g.resource)!;
            return {
              method: resource.method,
              path: routeToPath(resource.route),
              roleName: activeRoles.get(g.role)!.name,
            };
          })
          .sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
        this.permissionRows.set(rows);
        this.permissionsLoading.set(false);
      },
      error: (err: unknown) => {
        this.permissionsLoading.set(false);
        this.notify.error(toApiMessage(err), 'No se pudieron leer los permisos');
      },
    });
  }
}
