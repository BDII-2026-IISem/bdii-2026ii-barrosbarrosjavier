import { Component, computed, inject, signal } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { Product } from '../../../core/models/product.model';
import { Recipe, RecipePayload } from '../../../core/models/recipe.model';
import { NotificationService } from '../../../core/services/notification';
import { toApiMessage } from '../../../core/utils/api-message';
import { filterRows } from '../../../core/utils/filter-rows';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { HasPermission } from '../../../shared/directives/has-permission';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { StatusTag } from '../../../shared/ui/status-tag/status-tag';
import { ProductApi } from '../../products/product-api';
import { RecipeForm } from '../recipe-form/recipe-form';
import { RecipeApi } from '../recipe-api';

@Component({
  imports: [
    HasPermission,
    ButtonModule,
    DialogModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    TableModule,
    TagModule,
    TooltipModule,
    EmptyState,
    PageHeader,
    StatusTag,
    RecipeForm,
  ],
  selector: 'app-recipe-list',
  styleUrl: './recipe-list.css',
  templateUrl: './recipe-list.html',
  host: { class: 'block' },
})
export class RecipeList {
  private readonly api = inject(RecipeApi);
  private readonly productApi = inject(ProductApi);
  private readonly notify = inject(NotificationService);
  private readonly confirm = inject(ConfirmationService);

  readonly rows = signal<Recipe[]>([]);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly filter = signal('');
  readonly dialogVisible = signal(false);
  readonly editing = signal<Recipe | null>(null);
  readonly resetKey = signal(0);

  readonly visibleRows = computed(() =>
    filterRows(this.rows(), this.filter(), (r) => [r.name, r.description, r.productName]),
  );

  constructor() {
    this.load();
    // Opciones del selector de producto: solo productos activos
    this.productApi.available().subscribe({
      next: (products) => this.products.set(products),
      error: (err: unknown) =>
        this.notify.error(toApiMessage(err), 'No se pudieron cargar los productos'),
    });
  }

  // Solo recetas activas: al desactivar, la fila sale de la lista
  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.list(true).subscribe({
      next: (rows) => {
        this.rows.set(rows);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.rows.set([]);
        this.error.set(toApiMessage(err));
        this.loading.set(false);
      },
    });
  }

  openCreate(): void {
    this.editing.set(null);
    this.resetKey.update((k) => k + 1);
    this.dialogVisible.set(true);
  }

  openEdit(recipe: Recipe): void {
    this.editing.set(recipe);
    this.resetKey.update((k) => k + 1);
    this.dialogVisible.set(true);
  }

  save(payload: RecipePayload): void {
    const current = this.editing();
    const request = current ? this.api.update(current.id, payload) : this.api.create(payload);
    this.saving.set(true);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.dialogVisible.set(false);
        this.notify.success(current ? 'Receta actualizada' : 'Receta creada');
        this.load();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.notify.error(toApiMessage(err), 'No se pudo guardar');
      },
    });
  }

  remove(recipe: Recipe): void {
    this.confirm.confirm({
      header: 'Desactivar receta',
      message: `¿Desactivar la receta «${recipe.name}»?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Desactivar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () =>
        this.api.remove(recipe.id).subscribe({
          next: () => {
            this.notify.warn(
              `«${recipe.name}» ya no aparece entre las activas.`,
              'Receta desactivada',
            );
            this.load();
          },
          error: (err: unknown) => this.notify.error(toApiMessage(err), 'No se pudo desactivar'),
        }),
    });
  }
}
