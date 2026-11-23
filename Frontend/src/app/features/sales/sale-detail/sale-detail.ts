import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { toNumber } from '../../../core/models/api.model';
import { Product } from '../../../core/models/product.model';
import { Sale } from '../../../core/models/sale.model';
import { SaleDetail as SaleLine } from '../../../core/models/sale-detail.model';
import { NotificationService } from '../../../core/services/notification';
import { toApiMessage } from '../../../core/utils/api-message';
import { HasPermission } from '../../../shared/directives/has-permission';
import { BrandLoader } from '../../../shared/ui/brand-loader/brand-loader';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { ProductApi } from '../../products/product-api';
import { SaleApi } from '../sale-api';

@Component({
  imports: [
    BrandLoader,
    HasPermission,
    CurrencyPipe,
    DatePipe,
    RouterLink,
    ButtonModule,
    MessageModule,
    TableModule,
    TagModule,
    PageHeader,
  ],
  selector: 'app-sale-detail',
  styleUrl: './sale-detail.css',
  templateUrl: './sale-detail.html',
  host: { class: 'block' },
})
export class SaleDetail {
  private readonly api = inject(SaleApi);
  private readonly productApi = inject(ProductApi);
  private readonly notify = inject(NotificationService);
  private readonly confirm = inject(ConfirmationService);
  private readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  readonly sale = signal<Sale | null>(null);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly voiding = signal(false);
  readonly error = signal<string | null>(null);

  readonly isVoided = computed(() => this.sale()?.status === 'cancelled');
  readonly lines = computed(() => this.sale()?.details ?? []);
  readonly units = computed(() => this.lines().reduce((sum, l) => sum + toNumber(l.quantity), 0));

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({ sale: this.api.get(this.id), products: this.productApi.list() }).subscribe({
      next: ({ sale, products }) => {
        this.sale.set(sale);
        this.products.set(products);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.error.set(toApiMessage(err));
        this.loading.set(false);
      },
    });
  }

  /** Nombre guardado en la línea; si falta, el del catálogo. */
  productName(line: SaleLine): string {
    return (
      line.productName ??
      this.products().find((p) => p.id === line.product)?.name ??
      `Producto #${line.product}`
    );
  }

  voidSale(): void {
    const sale = this.sale();
    // Una venta anulada no se vuelve a anular
    if (!sale || this.isVoided()) {
      return;
    }
    this.confirm.confirm({
      header: 'Anular venta',
      message: `¿Anular la venta #${sale.id}? Quedará como anulada y su historial se conserva.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Anular venta',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => {
        this.voiding.set(true);
        this.api.voidSale(sale.id).subscribe({
          next: () => {
            this.voiding.set(false);
            this.notify.warn(`La venta #${sale.id} quedó anulada.`, 'Venta anulada');
            this.load();
          },
          error: (err: unknown) => {
            this.voiding.set(false);
            this.notify.error(toApiMessage(err), 'No se pudo anular');
          },
        });
      },
    });
  }
}
