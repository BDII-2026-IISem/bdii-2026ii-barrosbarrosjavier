import { Component, effect, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { toNumber } from '../../../core/models/api.model';
import { Supply, SupplyPayload } from '../../../core/models/supply.model';

@Component({
  imports: [ReactiveFormsModule, ButtonModule, InputNumberModule, InputTextModule],
  selector: 'app-supply-form',
  styleUrl: './supply-form.css',
  templateUrl: './supply-form.html',
  host: { class: 'block' },
})
export class SupplyForm {
  readonly supply = input<Supply | null>(null);
  readonly resetKey = input(0);
  readonly saving = input(false);

  readonly saved = output<SupplyPayload>();
  readonly cancelled = output<void>();

  private readonly fb = inject(NonNullableFormBuilder);

  // Reglas del serializer de Django (SupplySerializer)
  readonly form = this.fb.group({
    code: ['', [Validators.required, Validators.maxLength(50)]],
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    unitOfMeasure: ['', [Validators.required, Validators.maxLength(30)]],
    minStock: [0, [Validators.required, Validators.min(0)]],
  });

  constructor() {
    // Reinicia el formulario al abrir el diálogo (resetKey) o al cambiar de insumo
    effect(() => {
      const supply = this.supply();
      this.resetKey();
      this.form.reset({
        code: supply?.code ?? '',
        name: supply?.name ?? '',
        unitOfMeasure: supply?.unitOfMeasure ?? '',
        minStock: toNumber(supply?.minStock),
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
    this.saved.emit({
      code: value.code.trim(),
      name: value.name.trim(),
      unitOfMeasure: value.unitOfMeasure.trim(),
      // Importe como texto con dos decimales, como lo guarda Django
      minStock: value.minStock.toFixed(2),
    });
  }
}
