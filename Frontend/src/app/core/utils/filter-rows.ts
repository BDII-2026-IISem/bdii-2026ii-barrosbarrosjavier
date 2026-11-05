/**
 * Filtra filas por un término: sin espacios a los lados y en minúsculas.
 * Pura: no toca el DOM ni muta `rows`. Se usa en [value] de p-table
 * (PrimeNG 22 no trae globalFilter).
 */
export function filterRows<T>(
  rows: readonly T[],
  query: string,
  pick: (row: T) => readonly (string | number | null | undefined)[],
): T[] {
  const term = query.trim().toLowerCase();
  if (!term) {
    return [...rows];
  }
  return rows.filter((row) =>
    pick(row).some((value) => value != null && String(value).toLowerCase().includes(term)),
  );
}
