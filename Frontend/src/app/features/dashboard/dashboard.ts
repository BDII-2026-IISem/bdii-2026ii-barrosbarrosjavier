import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin, timer } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { toNumber } from '../../core/models/api.model';
import { Product } from '../../core/models/product.model';
import { Sale } from '../../core/models/sale.model';
import { Supply } from '../../core/models/supply.model';
import { toApiMessage } from '../../core/utils/api-message';
import { sameDay } from '../../core/utils/sale-date';
import { BrandLoader } from '../../shared/ui/brand-loader/brand-loader';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { ProductApi } from '../products/product-api';
import { SaleApi } from '../sales/sale-api';
import { SupplyApi } from '../supplies/supply-api';

@Component({
  imports: [CurrencyPipe, RouterLink, ButtonModule, MessageModule, BrandLoader, PageHeader],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
  host: { class: 'block' },
})
export class Dashboard {
  private readonly saleApi = inject(SaleApi);
  private readonly productApi = inject(ProductApi);
  private readonly supplyApi = inject(SupplyApi);

  readonly sales = signal<Sale[]>([]);
  readonly products = signal<Product[]>([]);
  readonly supplies = signal<Supply[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  // Ventas pagadas cuyo día local coincide con hoy
  readonly todaySales = computed(() => {
    const today = new Date();
    return this.sales().filter((s) => s.status === 'paid' && sameDay(new Date(s.date), today));
  });
  readonly todayTotal = computed(() =>
    this.todaySales().reduce((sum, s) => sum + toNumber(s.total), 0),
  );
  readonly availableProducts = computed(() => this.products().length);
  readonly activeSupplies = computed(() => this.supplies().filter((s) => s.status).length);
  readonly cancelledSales = computed(
    () => this.sales().filter((s) => s.status === 'cancelled').length,
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      sales: this.saleApi.list(),
      products: this.productApi.available(),
      supplies: this.supplyApi.list(),
      // Tiempo mínimo: una vuelta completa de la luz alrededor del icono
      shown: timer(1600),
    }).subscribe({
      next: ({ sales, products, supplies }) => {
        this.sales.set(sales);
        this.products.set(products);
        this.supplies.set(supplies);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.error.set(toApiMessage(err));
        this.loading.set(false);
      },
    });
  }
}
