import { Component, input, output } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { PanelMenuModule } from 'primeng/panelmenu';

// Tokens del PanelMenu para el fondo oscuro del Aside (sin reglas en aside.css)
const PANEL_MENU_OSCURO = {
  panel: { background: 'transparent', borderColor: 'transparent', color: '#d6d3d1' },
  item: {
    color: '#d6d3d1',
    focusBackground: 'rgba(251, 191, 36, 0.12)',
    focusColor: '#fde68a',
    icon: { color: '#f59e0b', focusColor: '#fde68a' },
  },
};

@Component({
  imports: [ButtonModule, PanelMenuModule],
  selector: 'app-aside',
  styleUrl: './aside.css',
  templateUrl: './aside.html',
  host: { class: 'block h-full' },
})
export class Aside {
  readonly appName = input('HornoRaíz');
  readonly items = input<MenuItem[]>([]);
  readonly showSession = input(false);
  readonly username = input('');
  readonly roleLabel = input('Sin rol');
  readonly permissionCount = input(0);

  readonly navigated = output<void>();
  readonly logoutRequested = output<void>();

  protected readonly menuTokens = PANEL_MENU_OSCURO;

  // Avisa solo cuando el clic cae en una opción (enlace o botón), no en el fondo del nav
  onNavigationClick(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest('a, button, [role="button"]')) {
      this.navigated.emit();
    }
  }
}
