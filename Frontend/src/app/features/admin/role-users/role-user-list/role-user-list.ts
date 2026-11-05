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
import { Role } from '../../../../core/models/role.model';
import { RoleUser } from '../../../../core/models/role-user.model';
import { User } from '../../../../core/models/user.model';
import { NotificationService } from '../../../../core/services/notification';
import { toApiMessage } from '../../../../core/utils/api-message';
import { filterRows } from '../../../../core/utils/filter-rows';
import { HasPermission } from '../../../../shared/directives/has-permission';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { PageHeader } from '../../../../shared/ui/page-header/page-header';
import { StatusTag } from '../../../../shared/ui/status-tag/status-tag';
import { RoleApi } from '../../roles/role-api';
import { UserApi } from '../../users/user-api';
import { RoleUserApi } from '../role-user-api';

type AssignmentRow = RoleUser & { userLabel: string; roleLabel: string };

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
  selector: 'app-role-user-list',
  styleUrl: './role-user-list.css',
  templateUrl: './role-user-list.html',
  host: { class: 'block' },
})
export class RoleUserList {
  private readonly api = inject(RoleUserApi);
  private readonly users = inject(UserApi);
  private readonly roles = inject(RoleApi);
  private readonly notify = inject(NotificationService);
  private readonly confirm = inject(ConfirmationService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly rows = signal<AssignmentRow[]>([]);
  readonly userOptions = signal<User[]>([]);
  readonly roleOptions = signal<Role[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly filter = signal('');
  readonly dialogVisible = signal(false);

  readonly visibleRows = computed(() =>
    filterRows(this.rows(), this.filter(), (r) => [r.userLabel, r.roleLabel]),
  );

  readonly form = this.fb.group({
    user: this.fb.control<number | null>(null, Validators.required),
    role: this.fb.control<number | null>(null, Validators.required),
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      assignments: this.api.list(),
      users: this.users.list(),
      roles: this.roles.list(),
    }).subscribe({
      next: ({ assignments, users, roles }) => {
        const userName = new Map(users.map((u) => [u.id, u.username]));
        const roleName = new Map(roles.map((r) => [r.id, r.name]));
        this.rows.set(
          assignments.map((a) => ({
            ...a,
            userLabel: userName.get(a.user) ?? `Usuario #${a.user}`,
            roleLabel: roleName.get(a.role) ?? `Rol #${a.role}`,
          })),
        );
        this.userOptions.set(users.filter((u) => u.status === 'active'));
        this.roleOptions.set(roles.filter((r) => r.status === 'active'));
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
    this.form.reset({ user: null, role: null });
    this.dialogVisible.set(true);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { user, role } = this.form.getRawValue();
    this.saving.set(true);
    this.api.create({ user: user!, role: role!, status: 'active' }).subscribe({
      next: () => {
        this.saving.set(false);
        this.dialogVisible.set(false);
        this.notify.success('Rol asignado');
        this.load();
      },
      error: (err: unknown) => {
        // Una asignación repetida no se vuelve a crear: se reactiva la existente
        this.saving.set(false);
        this.notify.error(toApiMessage(err), 'No se pudo guardar');
      },
    });
  }

  retire(row: AssignmentRow): void {
    this.confirm.confirm({
      header: 'Retirar rol',
      message: `¿Retirar el rol «${row.roleLabel}» a ${row.userLabel}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Retirar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () =>
        this.api.remove(row.id).subscribe({
          next: () => {
            this.notify.warn(
              `${row.userLabel} ya no tiene el rol «${row.roleLabel}».`,
              'Rol retirado',
            );
            this.load();
          },
          error: (err: unknown) => this.notify.error(toApiMessage(err), 'No se pudo retirar'),
        }),
    });
  }

  reactivate(row: AssignmentRow): void {
    this.api.reactivate(row.id).subscribe({
      next: () => {
        this.notify.success(
          `${row.userLabel} vuelve a tener «${row.roleLabel}».`,
          'Rol reactivado',
        );
        this.load();
      },
      error: (err: unknown) => this.notify.error(toApiMessage(err), 'No se pudo reactivar'),
    });
  }
}
