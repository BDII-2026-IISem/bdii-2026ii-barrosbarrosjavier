import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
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
import { HttpMethod, STATUS_OPTIONS, Status } from '../../../../core/models/api.model';
import { Resource } from '../../../../core/models/resource.model';
import { NotificationService } from '../../../../core/services/notification';
import { toApiMessage } from '../../../../core/utils/api-message';
import { filterRows } from '../../../../core/utils/filter-rows';
import { HTTP_METHODS, methodSeverity, routeToPath } from '../../../../core/utils/http-method';
import { HasPermission } from '../../../../shared/directives/has-permission';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { PageHeader } from '../../../../shared/ui/page-header/page-header';
import { StatusTag } from '../../../../shared/ui/status-tag/status-tag';
import { ResourceApi } from '../resource-api';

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
  selector: 'app-resource-list',
  styleUrl: './resource-list.css',
  templateUrl: './resource-list.html',
  host: { class: 'block' },
})
export class ResourceList {
  private readonly api = inject(ResourceApi);
  private readonly notify = inject(NotificationService);
  private readonly confirm = inject(ConfirmationService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly statusOptions = STATUS_OPTIONS;
  protected readonly methods = HTTP_METHODS;
  protected readonly methodSeverity = methodSeverity;
  protected readonly routeToPath = routeToPath;

  readonly rows = signal<Resource[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly filter = signal('');
  readonly dialogVisible = signal(false);
  readonly editing = signal<Resource | null>(null);

  readonly visibleRows = computed(() =>
    filterRows(this.rows(), this.filter(), (r) => [
      r.method,
      r.route,
      routeToPath(r.route),
      r.name,
    ]),
  );

  // La ruta va en formato de Django, como la registra seed_rbac ("api/…/")
  readonly form = this.fb.group({
    method: this.fb.control<HttpMethod>('GET', Validators.required),
    route: ['', [Validators.required, Validators.pattern(/^api\/.+/), Validators.maxLength(255)]],
    name: ['', [Validators.required, Validators.maxLength(150)]],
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
    this.form.reset({ method: 'GET', route: '', name: '', status: 'active' });
    this.dialogVisible.set(true);
  }

  openEdit(resource: Resource): void {
    this.editing.set(resource);
    this.form.reset({
      method: resource.method,
      route: resource.route,
      name: resource.name,
      status: resource.status,
    });
    this.dialogVisible.set(true);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const payload = { ...value, route: value.route.trim(), name: value.name.trim() };
    const current = this.editing();
    const request = current ? this.api.update(current.id, payload) : this.api.create(payload);
    this.saving.set(true);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.dialogVisible.set(false);
        this.notify.success(current ? 'Recurso actualizado' : 'Recurso creado');
        this.load();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.notify.error(toApiMessage(err), 'No se pudo guardar');
      },
    });
  }

  deactivate(resource: Resource): void {
    this.confirm.confirm({
      header: 'Desactivar recurso',
      message: `¿Desactivar ${resource.method} ${routeToPath(resource.route)}? Ningún rol podrá usarlo.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Desactivar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () =>
        this.api.remove(resource.id).subscribe({
          next: () => {
            this.notify.warn('El recurso quedó inactivo.', 'Recurso desactivado');
            this.load();
          },
          error: (err: unknown) => this.notify.error(toApiMessage(err), 'No se pudo desactivar'),
        }),
    });
  }
}
