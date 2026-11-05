import { Component, effect, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { toNumber } from '../../../core/models/api.model';
import { Product, ProductPayload } from '../../../core/models/product.model';

@Component({
  imports: [ReactiveFormsModule, ButtonModule, InputNumberModule, InputTextModule, TextareaModule],
  selector: 'app-product-form',
  styleUrl: './product-form.css',
  templateUrl: './product-form.html',
  host: { class: 'block' },
})
export class ProductForm {
  readonly product = input<Product | null>(null);
  readonly resetKey = input(0);
  readonly saving = input(false);

  readonly saved = output<ProductPayload>();
  readonly cancelled = output<void>();

  private readonly fb = inject(NonNullableFormBuilder);

  // Reglas del serializer de Django (ProductSerializer)
  readonly form = this.fb.group({
    sku: ['', [Validators.required, Validators.maxLength(50)]],
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    description: ['', Validators.maxLength(255)],
    price: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
  });

  constructor() {
    effect(() => {
      this.resetKey();
      const product = this.product();
      this.form.reset({
        sku: product?.sku ?? '',
        name: product?.name ?? '',
        description: product?.description ?? '',
        price: product ? toNumber(product.price) : null,
      });
    });
  }

  invalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const description = value.description.trim();
    this.saved.emit({
      sku: value.sku.trim(),
      name: value.name.trim(),
      description: description ? description : null,
      // Precio como texto con dos decimales, como lo guarda Django
      price: Number(value.price).toFixed(2),
    });
  }
}
