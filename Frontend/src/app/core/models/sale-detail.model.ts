import { Money } from './api.model';

/** Línea de venta: llega dentro de Sale.details (no hay /sale-details/). */
export interface SaleDetail {
  id: number;
  sale: number;
  product: number;
  readonly productName?: string;
  /** Decimal como texto ("2.00"), igual que los importes. */
  quantity: Money;
  unitPrice: Money;
  total: Money;
  notes: string | null;
}

/** Línea que se envía al registrar una venta. */
export interface SaleItemInput {
  productId: number;
  quantity: number;
}
