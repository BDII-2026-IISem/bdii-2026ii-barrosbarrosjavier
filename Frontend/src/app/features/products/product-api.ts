import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product, ProductPayload } from '../../core/models/product.model';

@Service()
export class ProductApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/catalog/products`;

  /** Administración: con `status` agrega ?status=active|inactive (el backend filtra). */
  list(status?: 'active' | 'inactive'): Observable<Product[]> {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.http.get<Product[]>(`${this.base}/`, { params });
  }

  /** Solo productos activos: GET /catalog/products/available/. */
  available(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.base}/available/`);
  }

  get(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.base}/${id}/`);
  }

  create(payload: ProductPayload): Observable<Product> {
    return this.http.post<Product>(`${this.base}/`, { ...payload, status: true });
  }

  update(id: number, payload: Partial<ProductPayload> & { status?: boolean }): Observable<Product> {
    return this.http.patch<Product>(`${this.base}/${id}/`, payload);
  }

  /** Baja lógica: el DELETE de productos deja status=false (204). */
  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}/`);
  }
}
