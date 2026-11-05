import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { PageHeader } from '../../shared/ui/page-header/page-header';

// Pantalla provisional de Fase I: cada ISS reemplaza su ruta por la pantalla real
@Component({
  imports: [CardModule, TagModule, EmptyState, PageHeader],
  selector: 'app-placeholder',
  styleUrl: './placeholder.css',
  templateUrl: './placeholder.html',
  host: { class: 'block' },
})
export class Placeholder {
  // "Recetas · HornoRaíz" → "Recetas"
  protected readonly section = (inject(ActivatedRoute).snapshot.title ?? 'HornoRaíz').split(
    ' · ',
  )[0];
}
