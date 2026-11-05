const pad = (n: number) => String(Math.trunc(Math.abs(n))).padStart(2, '0');

/**
 * Fecha local con su zona: YYYY-MM-DDTHH:mm:ss±HH:mm.
 * No usa toISOString() porque convierte a UTC y termina en "Z".
 */
export function toLocalIsoWithOffset(date: Date): string {
  const offset = -date.getTimezoneOffset(); // minutos al este de UTC
  const sign = offset >= 0 ? '+' : '-';
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `${sign}${pad(offset / 60)}:${pad(offset % 60)}`
  );
}

/** ¿Las dos fechas caen el mismo día en la hora local del navegador? */
export function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
