import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Recipe, RecipePayload } from '../../core/models/recipe.model';

@Service()
export class RecipeApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/catalog/recipes`;

  /**
   * Con `status` devuelve solo las recetas en ese estado. El backend no filtra
   * por ?status=, así que el filtro se hace aquí, sobre el arreglo plano.
   */
  list(status?: boolean): Observable<Recipe[]> {
    const rows = this.http.get<Recipe[]>(`${this.base}/`);
    return status === undefined
      ? rows
      : rows.pipe(map((all) => all.filter((r) => r.status === status)));
  }

  get(id: number): Observable<Recipe> {
    return this.http.get<Recipe>(`${this.base}/${id}/`);
  }

  create(payload: RecipePayload): Observable<Recipe> {
    return this.http.post<Recipe>(`${this.base}/`, { ...payload, status: true });
  }

  update(id: number, payload: Partial<RecipePayload> & { status?: boolean }): Observable<Recipe> {
    return this.http.patch<Recipe>(`${this.base}/${id}/`, payload);
  }

  /** Desactivar: PATCH status=false (el DELETE de catálogo borraría la fila). */
  remove(id: number): Observable<Recipe> {
    return this.http.patch<Recipe>(`${this.base}/${id}/`, { status: false });
  }
}
