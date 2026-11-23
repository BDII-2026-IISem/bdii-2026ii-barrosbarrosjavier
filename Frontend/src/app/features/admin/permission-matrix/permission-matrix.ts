import { Component, computed, inject, signal } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TagModule } from 'primeng/tag';
import { CRUD_ACTIONS, CrudAction, MatrixRow } from '../../../core/models/permission-matrix.model';
import { Resource } from '../../../core/models/resource.model';
import { ResourceRole } from '../../../core/models/resource-role.model';
import { Role } from '../../../core/models/role.model';
import { AuthService } from '../../../core/services/auth';
import { NotificationService } from '../../../core/services/notification';
import { SessionStore } from '../../../core/services/session-store';
import { toApiMessage } from '../../../core/utils/api-message';
import { buildMatrix, cellKey } from '../../../core/utils/permission-matrix';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { BrandLoader } from '../../../shared/ui/brand-loader/brand-loader';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { ResourceRoleApi } from '../resource-roles/resource-role-api';
import { ResourceApi } from '../resources/resource-api';
import { RoleApi } from '../roles/role-api';

/** Estado de una casilla según las concesiones guardadas. */
type CellState = 'none' | 'some' | 'all';

@Component({
  imports: [
    BrandLoader,
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    TagModule,
    EmptyState,
    PageHeader,
  ],
  selector: 'app-permission-matrix',
  styleUrl: './permission-matrix.css',
  templateUrl: './permission-matrix.html',
  host: { class: 'block' },
})
export class PermissionMatrix {
  private readonly api = inject(ResourceRoleApi);
  private readonly roleApi = inject(RoleApi);
  private readonly resourceApi = inject(ResourceApi);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionStore);
  private readonly notify = inject(NotificationService);

  readonly actions = CRUD_ACTIONS;
  readonly headers: Record<CrudAction, string> = {
    create: 'Crear',
    read: 'Leer',
    update: 'Actualizar',
    delete: 'Eliminar',
  };
  readonly verbs: Record<CrudAction, string> = {
    create: 'POST',
    read: 'GET',
    update: 'PUT · PATCH',
    delete: 'DELETE',
  };

  readonly roles = signal<Role[]>([]);
  readonly resources = signal<Resource[]>([]);
  readonly grants = signal<ResourceRole[]>([]);
  readonly roleId = signal<number | null>(null);
  readonly roleSearch = signal('');
  readonly rowSearch = signal('');
  /** Casillas tocadas y sin guardar: "ruta|acción" → valor deseado. */
  readonly draft = signal<Record<string, boolean>>({});
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  /** Editar la matriz es crear, reactivar y retirar concesiones. */
  readonly canEdit = computed(
    () =>
      this.session.canPermission('POST /api/resource-roles') &&
      this.session.canPermission('PATCH /api/resource-roles/:id') &&
      this.session.canPermission('DELETE /api/resource-roles/:id'),
  );

  readonly activeRoles = computed(() => this.roles().filter((r) => r.status === 'active'));

  readonly visibleRoles = computed(() => {
    const q = this.roleSearch().trim().toLowerCase();
    return this.activeRoles().filter((r) => !q || r.name.toLowerCase().includes(q));
  });

  readonly selectedRole = computed(() => this.roles().find((r) => r.id === this.roleId()) ?? null);

  /** El rol elegido es uno de los míos: los cambios afectan mi propia sesión. */
  readonly isOwnRole = computed(() => {
    const role = this.selectedRole();
    return !!role && this.session.roles().includes(role.name);
  });

  readonly matrix = computed(() => buildMatrix(this.resources()));

  readonly visibleRows = computed(() => {
    const q = this.rowSearch().trim().toLowerCase();
    return this.matrix().filter(
      (row) => !q || row.label.toLowerCase().includes(q) || row.key.includes(q),
    );
  });

  /** Concesiones del rol elegido por id de recurso. */
  private readonly grantByResource = computed(() => {
    const role = this.roleId();
    return new Map(
      this.grants()
        .filter((g) => g.role === role)
        .map((g) => [g.resource, g]),
    );
  });

  readonly changes = computed(() => this.pending().length);

  /** Cuántas casillas completas tiene hoy el rol (para el resumen). */
  readonly grantedCells = computed(() => {
    let total = 0;
    for (const row of this.matrix()) {
      for (const a of this.actions) {
        if (this.state(row, a) === 'all') total++;
      }
    }
    return total;
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      grants: this.api.list(),
      roles: this.roleApi.list(),
      resources: this.resourceApi.list(),
    }).subscribe({
      next: ({ grants, roles, resources }) => {
        this.grants.set(grants);
        this.roles.set(roles);
        this.resources.set(resources);
        this.draft.set({});
        const current = this.roleId();
        if (current === null || !roles.some((r) => r.id === current && r.status === 'active')) {
          this.roleId.set(roles.find((r) => r.status === 'active')?.id ?? null);
        }
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.error.set(toApiMessage(err));
        this.loading.set(false);
      },
    });
  }

  selectRole(id: number): void {
    if (id === this.roleId()) return;
    if (this.changes() && !window.confirm('Hay cambios sin guardar. ¿Descartarlos?')) return;
    this.roleId.set(id);
    this.draft.set({});
  }

  has(row: MatrixRow, action: CrudAction): boolean {
    return row.cells[action].length > 0;
  }

  /** all: todos los recursos de la casilla concedidos; some: solo una parte. */
  state(row: MatrixRow, action: CrudAction): CellState {
    const resources = row.cells[action];
    const map = this.grantByResource();
    const granted = resources.filter((r) => map.get(r.id)?.status === 'active').length;
    if (!granted) return 'none';
    return granted === resources.length ? 'all' : 'some';
  }

  checked(row: MatrixRow, action: CrudAction): boolean {
    return this.draft()[cellKey(row, action)] ?? this.state(row, action) === 'all';
  }

  partial(row: MatrixRow, action: CrudAction): boolean {
    return !(cellKey(row, action) in this.draft()) && this.state(row, action) === 'some';
  }

  dirty(row: MatrixRow, action: CrudAction): boolean {
    return this.pending().some((p) => p.row === row && p.action === action);
  }

  /** Ruta exacta de cada recurso de la casilla, para el tooltip nativo. */
  cellTitle(row: MatrixRow, action: CrudAction): string {
    return row.cells[action].map((r) => `${r.method} ${r.route}`).join('\n');
  }

  toggle(row: MatrixRow, action: CrudAction, value: boolean): void {
    this.draft.update((d) => ({ ...d, [cellKey(row, action)]: value }));
  }

  /** Marca o desmarca toda la fila. */
  setRow(row: MatrixRow, value: boolean): void {
    const next = { ...this.draft() };
    for (const a of this.actions) {
      if (this.has(row, a)) next[cellKey(row, a)] = value;
    }
    this.draft.set(next);
  }

  /** Marca o desmarca toda la columna de las filas visibles. */
  setColumn(action: CrudAction, value: boolean): void {
    const next = { ...this.draft() };
    for (const row of this.visibleRows()) {
      if (this.has(row, action)) next[cellKey(row, action)] = value;
    }
    this.draft.set(next);
  }

  setAll(value: boolean): void {
    const next: Record<string, boolean> = {};
    for (const row of this.matrix()) {
      for (const a of this.actions) {
        if (this.has(row, a)) next[cellKey(row, a)] = value;
      }
    }
    this.draft.set(next);
  }

  discard(): void {
    this.draft.set({});
  }

  /** Casillas cuyo valor deseado difiere de lo guardado (una "some" marcada sí cuenta). */
  private readonly pending = computed(() => {
    const draft = this.draft();
    const pending: { row: MatrixRow; action: CrudAction; value: boolean }[] = [];
    for (const row of this.matrix()) {
      for (const action of this.actions) {
        const value = draft[cellKey(row, action)];
        if (value === undefined) continue;
        const state = this.state(row, action);
        if ((value && state !== 'all') || (!value && state !== 'none')) {
          pending.push({ row, action, value });
        }
      }
    }
    return pending;
  });

  save(): void {
    const role = this.roleId();
    if (role === null) return;

    const grants = this.grantByResource();
    const ops: Observable<unknown>[] = [];

    for (const { row, action, value } of this.pending()) {
      for (const resource of row.cells[action]) {
        const grant = grants.get(resource.id);
        if (value) {
          if (grant?.status === 'active') continue;
          // La concesión es única por (rol, recurso): si existe inactiva se reactiva
          ops.push(
            grant
              ? this.api.reactivate(grant.id)
              : this.api.create({ role, resource: resource.id, status: 'active' }),
          );
        } else if (grant?.status === 'active') {
          ops.push(this.api.remove(grant.id));
        }
      }
    }

    if (!ops.length) {
      this.notify.info('No hay cambios por guardar.');
      return;
    }

    this.saving.set(true);
    forkJoin(ops).subscribe({
      next: () => {
        this.saving.set(false);
        this.notify.success(
          `${ops.length} concesiones actualizadas para «${this.selectedRole()?.name}».`,
          'Permisos guardados',
        );
        this.afterSave();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.notify.error(toApiMessage(err), 'No se pudo guardar');
        this.afterSave();
      },
    });
  }

  /** Recarga la matriz y, si el rol es mío, también mis permisos (menú y botones). */
  private afterSave(): void {
    const own = this.isOwnRole();
    this.load();
    if (own) {
      this.auth.me().subscribe({ error: () => undefined });
    }
  }
}
