import { Component, effect, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { Product } from '../../../core/models/product.model';
import { Recipe, RecipePayload } from '../../../core/models/recipe.model';

@Component({
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, TextareaModule],
  selector: 'app-recipe-form',
  styleUrl: './recipe-form.css',
  templateUrl: './recipe-form.html',
  host: { class: 'block' },
})
export class RecipeForm {
  readonly recipe = input<Recipe | null>(null);
  readonly products = input<Product[]>([]);
  readonly resetKey = input(0);
  readonly saving = input(false);

  readonly saved = output<RecipePayload>();
  readonly cancelled = output<void>();

  private readonly fb = inject(NonNullableFormBuilder);

  // Reglas del serializer de Django (RecipeSerializer); el producto es obligatorio
  readonly form = this.fb.group({
    product: this.fb.control<number | null>(null, Validators.required),
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    description: ['', Validators.maxLength(255)],
  });

  constructor() {
    effect(() => {
      this.resetKey();
      const recipe = this.recipe();
      this.form.reset({
        product: recipe?.product ?? null,
        name: recipe?.name ?? '',
        description: recipe?.description ?? '',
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
      product: value.product!,
      name: value.name.trim(),
      // Descripción vacía se envía como null
      description: description ? description : null,
    });
  }
}
