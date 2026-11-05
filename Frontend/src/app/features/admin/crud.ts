import { HttpClient, HttpParams } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Status } from '../../core/models/api.model';

/**
 * CRUD común de la matriz RBAC: GET, POST, PATCH y DELETE (baja lógica, 204).
 * Cada servicio solo declara su recurso.
 */
export abstract class CrudService<T, P> {
  protected readonly http = inject(HttpClient);
  protected abstract readonly resource: string;

  protected get base(): string {
    return `${environment.apiUrl}/${this.resource}`;
  }

  list(status?: Status): Observable<T[]> {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.http.get<T[]>(`${this.base}/`, { params });
  }

  create(payload: P): Observable<T> {
    return this.http.post<T>(`${this.base}/`, payload);
  }

  update(id: number, payload: Partial<P>): Observable<T> {
    return this.http.patch<T>(`${this.base}/${id}/`, payload);
  }

  /** Baja lógica: el backend deja status = 'inactive'. */
  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}/`);
  }

  /** Vuelve a activar una fila dada de baja. */
  reactivate(id: number): Observable<T> {
    return this.update(id, { status: 'active' } as unknown as Partial<P>);
  }
}
