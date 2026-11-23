import { Component, inject, signal } from '@angular/core';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  Router,
  RouterOutlet,
} from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { filter, forkJoin, take, timer } from 'rxjs';
import { BrandLoader } from './shared/ui/brand-loader/brand-loader';

@Component({
  imports: [RouterOutlet, ToastModule, BrandLoader],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  /**
   * La pantalla de arranque de index.html sigue aquí, con el mismo dibujo,
   * hasta que termina la primera navegación (cuando llega la pantalla lazy)
   * y la luz da al menos una vuelta.
   * Así no hay un parpadeo en blanco entre el arranque y la primera vista.
   */
  readonly booting = signal(true);

  constructor() {
    const firstNavigation = inject(Router).events.pipe(
      filter(
        (e) =>
          e instanceof NavigationEnd ||
          e instanceof NavigationCancel ||
          e instanceof NavigationError,
      ),
      take(1),
    );
    // Como mínimo una vuelta completa de la luz (1.6 s), aunque todo cargue antes
    forkJoin([firstNavigation, timer(1600)]).subscribe(() => this.booting.set(false));
  }
}
