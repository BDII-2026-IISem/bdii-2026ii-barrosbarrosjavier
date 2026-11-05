import { ActiveFlag, Money } from './api.model';

export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  price: Money;
  status: ActiveFlag;
}

export type ProductPayload = Omit<Product, 'id' | 'status'>;
