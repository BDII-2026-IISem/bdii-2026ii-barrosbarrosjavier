import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { toNumber } from '../../../core/models/api.model';
import { SaleDetail } from '../../../core/models/sale-detail.model';
import { toApiMessage } from '../../../core/utils/api-message';
import { filterRows } from '../../../core/utils/filter-rows';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { SaleDetailApi } from '../sale-detail-api';

@Component({
  imports: [
    CurrencyPipe,
    RouterLink,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    TableModule,
    TagModule,
    EmptyState,
    PageHeader,
  ],
  selector: 'app-sale-detail-list',
  styleUrl: './sale-detail-list.css',
  templateUrl: './sale-detail-list.html',
  host: { class: 'block' },
})
export class SaleDetailList {
  private readonly api = inject(SaleDetailApi);

  readonly rows = signal<SaleDetail[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly filter = signal('');

  readonly visibleRows = computed(() =>
    filterRows(this.rows(), this.filter(), (l) => [l.productName, l.sale, l.product]),
  );
  readonly units = computed(() => this.rows().reduce((sum, l) => sum + toNumber(l.quantity), 0));

  constructor() {
    // Líneas de todas las ventas, aplanadas por SaleDetailApi (no hay /sale-details/)
    this.api.list().subscribe({
      next: (rows) => {
        this.rows.set(rows);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.error.set(toApiMessage(err));
        this.loading.set(false);
      },
    });
  }
}
