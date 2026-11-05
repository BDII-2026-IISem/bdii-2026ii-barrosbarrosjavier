import { Component, computed, effect, input, output, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { toNumber } from '../../../core/models/api.model';
import { Product } from '../../../core/models/product.model';
import { SaleCreatePayload } from '../../../core/models/sale.model';
import { toLocalIsoWithOffset } from '../../../core/utils/sale-date';

interface DraftLine {
  product: Product;
  quantity: number;
}

// Borrador con signals, sin formulario reactivo: cada campo y las líneas son signals
@Component({
  imports: [
    CurrencyPipe,
    FormsModule,
    ButtonModule,
    DatePickerModule,
    InputNumberModule,
    MessageModule,
    SelectModule,
    TableModule,
  ],
  selector: 'app-sale-form',
  styleUrl: './sale-form.css',
  templateUrl: './sale-form.html',
  host: { class: 'block' },
})
export class SaleForm {
  readonly products = input<Product[]>([]);
  readonly saving = input(false);
  readonly resetKey = input(0);
  /** Error del backend al registrar (lo mantiene el padre). */
  readonly error = input<string | null>(null);

  readonly saved = output<SaleCreatePayload>();
  readonly cancelled = output<void>();

  readonly clientId = signal<number | null>(null);
  readonly saleDate = signal<Date>(new Date());
  readonly taxes = signal<number>(0);
  readonly productId = signal<number | null>(null);
  readonly quantity = signal<number>(1);
  readonly lines = signal<DraftLine[]>([]);
  readonly lineError = signal<string | null>(null);

  // Vista previa con el precio de catálogo; el total definitivo lo calcula Django
  readonly subtotal = computed(() =>
    this.lines().reduce((sum, line) => sum + this.lineTotal(line), 0),
  );
  readonly totalPreview = computed(() => this.subtotal() + (this.taxes() || 0));

  constructor() {
    effect(() => {
      this.resetKey();
      this.clientId.set(null);
      this.saleDate.set(new Date());
      this.taxes.set(0);
      this.productId.set(null);
      this.quantity.set(1);
      this.lines.set([]);
      this.lineError.set(null);
    });
  }

  lineTotal(line: DraftLine): number {
    return toNumber(line.product.price) * line.quantity;
  }

  addLine(): void {
    const product = this.products().find((p) => p.id === this.productId());
    const quantity = this.quantity();
    if (!product) {
      this.lineError.set('Elige un producto disponible.');
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      this.lineError.set('La cantidad debe ser un número entero mayor o igual a 1.');
      return;
    }
    if (this.lines().some((line) => line.product.id === product.id)) {
      this.lineError.set(`«${product.name}» ya está en la venta.`);
      return;
    }
    this.lines.update((lines) => [...lines, { product, quantity }]);
    this.productId.set(null);
    this.quantity.set(1);
    this.lineError.set(null);
  }

  removeLine(productId: number): void {
    this.lines.update((lines) => lines.filter((line) => line.product.id !== productId));
  }

  submit(): void {
    if (this.lines().length === 0) {
      this.lineError.set('Agrega al menos un producto a la venta.');
      return;
    }
    this.saved.emit({
      clientId: this.clientId(),
      saleDate: toLocalIsoWithOffset(this.saleDate()),
      taxes: (this.taxes() || 0).toFixed(2),
      items: this.lines().map((line) => ({ productId: line.product.id, quantity: line.quantity })),
    });
  }
}
