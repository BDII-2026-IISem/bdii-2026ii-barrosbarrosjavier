import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Product } from '../../../core/models/product.model';
import { Sale, SaleCreatePayload } from '../../../core/models/sale.model';
import { NotificationService } from '../../../core/services/notification';
import { toApiMessage } from '../../../core/utils/api-message';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { HasPermission } from '../../../shared/directives/has-permission';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { ProductApi } from '../../products/product-api';
import { SaleForm } from '../sale-form/sale-form';
import { SaleApi } from '../sale-api';

@Component({
  imports: [
    HasPermission,
    CurrencyPipe,
    DatePipe,
    RouterLink,
    ButtonModule,
    DialogModule,
    MessageModule,
    TableModule,
    TagModule,
    EmptyState,
    PageHeader,
    SaleForm,
  ],
  selector: 'app-sale-list',
  styleUrl: './sale-list.css',
  templateUrl: './sale-list.html',
  host: { class: 'block' },
})
export class SaleList {
  private readonly api = inject(SaleApi);
  private readonly productApi = inject(ProductApi);
  private readonly notify = inject(NotificationService);

  readonly rows = signal<Sale[]>([]);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly saleError = signal<string | null>(null);
  readonly dialogVisible = signal(false);
  readonly resetKey = signal(0);

  /** data.nueva de /ventas/nueva (withComponentInputBinding): abre el diálogo al entrar. */
  readonly nueva = input(false);

  readonly paidCount = computed(() => this.rows().filter((s) => s.status === 'paid').length);

  constructor() {
    this.load();
    effect(() => {
      if (this.nueva()) {
        untracked(() => this.openCreate());
      }
    });
  }

  // Las ventas y los productos disponibles llegan juntos
  load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({ sales: this.api.list(), products: this.productApi.available() }).subscribe({
      next: ({ sales, products }) => {
        this.rows.set(sales);
        this.products.set(products);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.rows.set([]);
        this.error.set(toApiMessage(err));
        this.loading.set(false);
      },
    });
  }

  clientLabel(sale: Sale): string {
    return sale.clientId ? `Cliente #${sale.clientId}` : 'Mostrador';
  }

  openCreate(): void {
    this.saleError.set(null);
    this.resetKey.update((k) => k + 1);
    this.dialogVisible.set(true);
  }

  save(payload: SaleCreatePayload): void {
    this.saving.set(true);
    this.saleError.set(null);
    this.api.create(payload).subscribe({
      next: (sale) => {
        this.saving.set(false);
        this.dialogVisible.set(false);
        this.notify.success(`Venta #${sale.id} registrada por $${sale.total}.`, 'Venta registrada');
        this.load();
      },
      error: (err: unknown) => {
        // El error queda dentro del formulario, sin cerrar el diálogo
        this.saving.set(false);
        this.saleError.set(toApiMessage(err));
      },
    });
  }
}
