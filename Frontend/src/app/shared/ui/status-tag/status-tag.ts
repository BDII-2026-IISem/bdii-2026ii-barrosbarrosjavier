import { Component, computed, input } from '@angular/core';
import { TagModule } from 'primeng/tag';
import { ActiveFlag, Status } from '../../../core/models/api.model';

// Acepta los dos estados del backend: booleano (catálogo) o 'active'/'inactive' (RBAC)
@Component({
  imports: [TagModule],
  selector: 'app-status-tag',
  styleUrl: './status-tag.css',
  templateUrl: './status-tag.html',
})
export class StatusTag {
  readonly status = input.required<Status | ActiveFlag>();

  private readonly active = computed(() => this.status() === true || this.status() === 'active');
  readonly label = computed(() => (this.active() ? 'Activo' : 'Inactivo'));
  readonly severity = computed(() => (this.active() ? 'success' : 'danger'));
}
