import { inject, Service } from '@angular/core';
import { Observable, map } from 'rxjs';
import { SaleDetail } from '../../core/models/sale-detail.model';
import { SaleApi } from '../sales/sale-api';

// Solo lectura: no existe /sale-details/; las líneas vienen en Sale.details
@Service()
export class SaleDetailApi {
  private readonly sales = inject(SaleApi);

  /** Todas las líneas de todas las ventas, en un arreglo plano. */
  list(): Observable<SaleDetail[]> {
    return this.sales.list().pipe(map((sales) => sales.flatMap((sale) => sale.details ?? [])));
  }

  /** Líneas de una venta. */
  bySale(saleId: number): Observable<SaleDetail[]> {
    return this.sales.get(saleId).pipe(map((sale) => sale.details ?? []));
  }
}
