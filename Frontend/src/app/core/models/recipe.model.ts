import { ActiveFlag, Timestamps } from './api.model';

export interface Recipe extends Timestamps {
  id: number;
  product: number;
  readonly productName?: string;
  name: string;
  description: string | null;
  status: ActiveFlag;
}

export type RecipePayload = Pick<Recipe, 'product' | 'name' | 'description'>;
