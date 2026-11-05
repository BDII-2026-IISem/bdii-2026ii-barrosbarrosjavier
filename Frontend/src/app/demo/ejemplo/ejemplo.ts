import { Component, computed, effect, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';

interface Producto {
  nombre: string;
  precio: number;
  activo: boolean;
}

const PRODUCTO_INICIAL: Producto = { nombre: 'Café molido 500 g', precio: 18000, activo: true };
const IVA = 0.19;

@Component({
  imports: [ButtonModule, CardModule, TagModule],
  selector: 'app-ejemplo',
  styleUrl: './ejemplo.css',
  templateUrl: './ejemplo.html',
  host: { class: 'block' },
})
export class Ejemplo {
  // Estado: un objeto completo dentro de un signal
  readonly producto = signal<Producto>({ ...PRODUCTO_INICIAL });

  // Derivados: se recalculan solos cuando cambia producto
  readonly precioFinal = computed(() => Math.round(this.producto().precio * (1 + IVA)));
  readonly estadoTexto = computed(() => (this.producto().activo ? 'Activo' : 'Inactivo'));

  constructor() {
    // Efecto: escribe en consola cada cambio del objeto
    effect(() => {
      const p = this.producto();
      console.log(`[ejemplo] ${p.nombre} · ${p.precio} · ${p.activo ? 'activo' : 'inactivo'}`);
    });
  }

  // update con un objeto nuevo: mutar una propiedad no notifica a la vista
  variarPrecio(delta: number): void {
    this.producto.update((actual) => ({ ...actual, precio: actual.precio + delta }));
  }

  cambiarEstado(): void {
    this.producto.update((actual) => ({ ...actual, activo: !actual.activo }));
  }

  cambiarNombre(nombre: string): void {
    this.producto.update((actual) => ({ ...actual, nombre }));
  }

  reiniciar(): void {
    this.producto.set({ ...PRODUCTO_INICIAL });
  }
}
