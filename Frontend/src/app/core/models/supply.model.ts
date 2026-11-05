import { ActiveFlag, Money } from './api.model';

export interface Supply {
  id: number;
  code: string;
  name: string;
  unitOfMeasure: string;
  minStock: Money;
  status: ActiveFlag;
}

export type SupplyPayload = Omit<Supply, 'id' | 'status'>;
