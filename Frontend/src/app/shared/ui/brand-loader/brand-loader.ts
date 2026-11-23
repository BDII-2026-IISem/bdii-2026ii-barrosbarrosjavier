import { Component, input } from '@angular/core';

let nextId = 0;

/**
 * Contornos del logo de HornoRaíz (mismo dibujo que hornoraiz-mark.svg, sin el
 * cuadro de fondo). Cada trazo mide 100 (pathLength) para que la luz tarde lo
 * mismo en recorrer una línea larga que una corta.
 */
const LOGO_PATHS = [
  // Cúpula del horno
  'M30 104 A45 45 0 0 1 120 104',
  // Base
  'M29 104 H121 A5 5 0 0 1 121 114 H29 A5 5 0 0 1 29 104 Z',
  // Pan
  'M47 94 A28 12 0 1 0 103 94 A28 12 0 1 0 47 94 Z',
  // Cortes del pan
  'M60 90 Q64 84 68 90',
  'M72 88 Q76 82 80 88',
  'M84 90 Q88 84 92 90',
  // Raíz
  'M75 114 V130',
  'M75 122 L66 130',
  'M75 122 L84 130',
];

/**
 * Carga con la marca, al estilo de un launcher: el logo sin fondo, en
 * contornos tenues, y una luz que recorre sus líneas. Con `overlay` cubre la
 * pantalla con un velo oscuro translúcido (u opaco con `solid`, al arrancar). Con «reducir movimiento» queda quieto.
 */
@Component({
  selector: 'app-brand-loader',
  styleUrl: './brand-loader.css',
  templateUrl: './brand-loader.html',
  host: {
    role: 'status',
    '[class]': `!overlay()
      ? 'flex flex-col items-center justify-center gap-4'
      : solid()
        ? 'fixed inset-0 z-[1200] flex flex-col items-center justify-center gap-6 bg-[radial-gradient(circle_at_50%_45%,#292524_0%,#0c0a09_70%)]'
        : 'fixed inset-0 z-[1200] flex flex-col items-center justify-center gap-6 bg-stone-950/80 backdrop-blur-md'`,
  },
})
export class BrandLoader {
  readonly label = input('Horneando datos…');
  /** Lado del logo en píxeles. */
  readonly size = input(96);
  /** Pantalla completa sobre la página. */
  readonly overlay = input(false);
  /** Con `overlay`: fondo opaco (arranque) en lugar del velo translúcido. */
  readonly solid = input(false);

  protected readonly paths = LOGO_PATHS;
  // Los id del degradado y del filtro deben ser únicos si hay varios loaders
  protected readonly uid = `hr-loader-${nextId++}`;
}
