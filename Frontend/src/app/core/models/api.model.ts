// Tipos compartidos del contrato de la API de HornoRaíz (JSON en camelCase)

/** Estado de usuarios y registros RBAC. */
export type Status = 'active' | 'inactive';

/** Estado de catálogo y producción: el backend lo guarda como booleano. */
export type ActiveFlag = boolean;

/** Importe decimal: llega como texto ("12.50") para no perder decimales. */
export type Money = string;

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface Timestamps {
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiError {
  detail?: string;
}

/** Convierte un importe o número a number; 0 si no es finito. */
export function toNumber(value: Money | number | null | undefined): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** Opciones de estado para los p-select de la administración RBAC. */
export const STATUS_OPTIONS: { label: string; value: Status }[] = [
  { label: 'Activo', value: 'active' },
  { label: 'Inactivo', value: 'inactive' },
];
