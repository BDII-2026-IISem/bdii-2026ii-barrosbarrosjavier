import { Money } from './api.model';
import { SaleDetail, SaleItemInput } from './sale-detail.model';

export type SaleStatus = 'paid' | 'cancelled';

export interface Sale {
  id: number;
  clientId: number | null;
  date: string;
  subtotal: Money;
  taxes: Money;
  total: Money;
  status: SaleStatus;
  details?: SaleDetail[];
}

export interface SaleCreatePayload {
  clientId?: number | null;
  saleDate: string;
  taxes?: Money;
  items: SaleItemInput[];
}
