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
import { Resource } from '../../../../core/models/resource.model';
import { ResourceRole } from '../../../../core/models/resource-role.model';
import { Role } from '../../../../core/models/role.model';
import { NotificationService } from '../../../../core/services/notification';
import { toApiMessage } from '../../../../core/utils/api-message';
import { filterRows } from '../../../../core/utils/filter-rows';
import { methodSeverity, routeToPath } from '../../../../core/utils/http-method';
import { HasPermission } from '../../../../shared/directives/has-permission';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { PageHeader } from '../../../../shared/ui/page-header/page-header';
import { StatusTag } from '../../../../shared/ui/status-tag/status-tag';
import { ResourceApi } from '../../resources/resource-api';
import { RoleApi } from '../../roles/role-api';
import { ResourceRoleApi } from '../resource-role-api';

type GrantRow = ResourceRole & {
  method: string;
  path: string;
  roleLabel: string;
  resourceLabel: string;
};
type ResourceOption = Resource & { label: string };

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
  selector: 'app-resource-role-list',
  styleUrl: './resource-role-list.css',
  templateUrl: './resource-role-list.html',
  host: { class: 'block' },
})
export class ResourceRoleList {
  private readonly api = inject(ResourceRoleApi);
  private readonly resources = inject(ResourceApi);
  private readonly roles = inject(RoleApi);
  private readonly notify = inject(NotificationService);
  private readonly confirm = inject(ConfirmationService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly methodSeverity = methodSeverity;
  readonly rows = signal<GrantRow[]>([]);
  readonly roleOptions = signal<Role[]>([]);
  readonly resourceOptions = signal<ResourceOption[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly filter = signal('');
  readonly dialogVisible = signal(false);

  readonly visibleRows = computed(() =>
    filterRows(this.rows(), this.filter(), (r) => [r.roleLabel, r.resourceLabel]),
  );

  readonly form = this.fb.group({
    role: this.fb.control<number | null>(null, Validators.required),
    resource: this.fb.control<number | null>(null, Validators.required),
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      grants: this.api.list(),
      resources: this.resources.list(),
      roles: this.roles.list(),
    }).subscribe({
      next: ({ grants, resources, roles }) => {
        const options = resources.map((r) => ({
          ...r,
          label: `${r.method} ${routeToPath(r.route)}`,
        }));
        const byId = new Map(options.map((r) => [r.id, r]));
        const roleName = new Map(roles.map((r) => [r.id, r.name]));
        this.rows.set(
          grants.map((g) => {
            const resource = byId.get(g.resource);
            return {
              ...g,
              method: resource?.method ?? '?',
              path: resource ? routeToPath(resource.route) : `Recurso #${g.resource}`,
              roleLabel: roleName.get(g.role) ?? `Rol #${g.role}`,
              resourceLabel: resource?.label ?? '',
            };
          }),
        );
        this.roleOptions.set(roles.filter((r) => r.status === 'active'));
        this.resourceOptions.set(options.filter((r) => r.status === 'active'));
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.rows.set([]);
        this.error.set(toApiMessage(err));
        this.loading.set(false);
      },
    });
  }

  openCreate(): void {
    this.form.reset({ role: null, resource: null });
    this.dialogVisible.set(true);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { role, resource } = this.form.getRawValue();
    this.saving.set(true);
    this.api.create({ role: role!, resource: resource!, status: 'active' }).subscribe({
      next: () => {
        this.saving.set(false);
        this.dialogVisible.set(false);
        this.notify.success('Permiso concedido');
        this.load();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.notify.error(toApiMessage(err), 'No se pudo guardar');
      },
    });
  }

  retire(row: GrantRow): void {
    this.confirm.confirm({
      header: 'Retirar permiso',
      message: `¿Retirar ${row.method} ${row.path} al rol «${row.roleLabel}»?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Retirar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () =>
        this.api.remove(row.id).subscribe({
          next: () => {
            this.notify.warn(
              `«${row.roleLabel}» ya no tiene ${row.method} ${row.path}.`,
              'Permiso retirado',
            );
            this.load();
          },
          error: (err: unknown) => this.notify.error(toApiMessage(err), 'No se pudo retirar'),
        }),
    });
  }

  reactivate(row: GrantRow): void {
    this.api.reactivate(row.id).subscribe({
      next: () => {
        this.notify.success(
          `«${row.roleLabel}» vuelve a tener ${row.method} ${row.path}.`,
          'Permiso reactivado',
        );
        this.load();
      },
      error: (err: unknown) => this.notify.error(toApiMessage(err), 'No se pudo reactivar'),
    });
  }
}
