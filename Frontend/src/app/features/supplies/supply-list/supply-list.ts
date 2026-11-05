import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { Supply, SupplyPayload } from '../../../core/models/supply.model';
import { NotificationService } from '../../../core/services/notification';
import { toApiMessage } from '../../../core/utils/api-message';
import { filterRows } from '../../../core/utils/filter-rows';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { HasPermission } from '../../../shared/directives/has-permission';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { StatusTag } from '../../../shared/ui/status-tag/status-tag';
import { SupplyForm } from '../supply-form/supply-form';
import { SupplyApi } from '../supply-api';

@Component({
  imports: [
    HasPermission,
    DecimalPipe,
    ButtonModule,
    DialogModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    TableModule,
    TagModule,
    TooltipModule,
    EmptyState,
    PageHeader,
    StatusTag,
    SupplyForm,
  ],
  selector: 'app-supply-list',
  styleUrl: './supply-list.css',
  templateUrl: './supply-list.html',
  host: { class: 'block' },
})
export class SupplyList {
  private readonly api = inject(SupplyApi);
  private readonly notify = inject(NotificationService);
  private readonly confirm = inject(ConfirmationService);

  readonly rows = signal<Supply[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly filter = signal('');
  readonly dialogVisible = signal(false);
  readonly editing = signal<Supply | null>(null);
  readonly resetKey = signal(0);

  // Filtro local: escribir en el buscador no hace peticiones
  readonly visibleRows = computed(() =>
    filterRows(this.rows(), this.filter(), (s) => [s.name, s.code, s.unitOfMeasure]),
  );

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

  openCreate(): void {
    this.editing.set(null);
    this.resetKey.update((k) => k + 1);
    this.dialogVisible.set(true);
  }

  openEdit(supply: Supply): void {
    this.editing.set(supply);
    this.resetKey.update((k) => k + 1);
    this.dialogVisible.set(true);
  }

  // Con insumo en edición: PATCH sin status. Sin él: POST con status true
  save(payload: SupplyPayload): void {
    const editing = this.editing();
    const request = editing ? this.api.update(editing.id, payload) : this.api.create(payload);
    this.saving.set(true);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.dialogVisible.set(false);
        this.notify.success(editing ? 'Insumo actualizado' : 'Insumo creado');
        this.load();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.notify.error(toApiMessage(err), 'No se pudo guardar');
      },
    });
  }

  remove(supply: Supply): void {
    this.confirm.confirm({
      header: 'Dar de baja',
      message: `¿Dar de baja a ${supply.name}? Dejará de usarse y su historial se conserva.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Dar de baja',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () =>
        this.api.remove(supply.id).subscribe({
          next: () => {
            this.notify.warn(`${supply.name} quedó inactivo.`, 'Insumo dado de baja');
            this.load();
          },
          error: (err: unknown) => this.notify.error(toApiMessage(err), 'No se pudo dar de baja'),
        }),
    });
  }
}
