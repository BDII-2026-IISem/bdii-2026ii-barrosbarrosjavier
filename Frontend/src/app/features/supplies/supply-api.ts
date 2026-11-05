import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Supply, SupplyPayload } from '../../core/models/supply.model';

@Service()
export class SupplyApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/catalog/supplies`;

  list(): Observable<Supply[]> {
    return this.http.get<Supply[]>(`${this.base}/`);
  }

  get(id: number): Observable<Supply> {
    return this.http.get<Supply>(`${this.base}/${id}/`);
  }

  create(payload: SupplyPayload): Observable<Supply> {
    return this.http.post<Supply>(`${this.base}/`, { ...payload, status: true });
  }

  update(id: number, payload: Partial<SupplyPayload> & { status?: boolean }): Observable<Supply> {
    return this.http.patch<Supply>(`${this.base}/${id}/`, payload);
  }

  /** Baja lógica: PATCH status=false (el DELETE de catálogo borraría la fila). */
  remove(id: number): Observable<Supply> {
    return this.http.patch<Supply>(`${this.base}/${id}/`, { status: false });
  }
}
