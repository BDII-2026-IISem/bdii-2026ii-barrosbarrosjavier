import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { PanelMenuModule } from 'primeng/panelmenu';

// Tokens del PanelMenu para el fondo oscuro del Aside (sin reglas en aside.css)
const PANEL_MENU_OSCURO = {
  panel: {
    background: 'transparent',
    borderColor: 'transparent',
    color: '#a8a29e',
    padding: '0',
    first: { topBorderRadius: '0', borderWidth: '0' },
    last: { bottomBorderRadius: '0', borderWidth: '0' },
  },
  item: {
    color: '#d6d3d1',
    padding: '0.55rem 0.75rem',
    borderRadius: '0.6rem',
    gap: '0.75rem',
    focusBackground: 'rgba(251, 191, 36, 0.10)',
    focusColor: '#fef3c7',
    icon: { color: '#a8a29e', focusColor: '#fbbf24' },
  },
  submenu: { indent: '0' },
  submenuIcon: { color: '#78716c', focusColor: '#fbbf24' },
};

@Component({
  imports: [ButtonModule, PanelMenuModule, RouterLink],
  selector: 'app-aside',
  styleUrl: './aside.css',
  templateUrl: './aside.html',
  host: { class: 'block h-full' },
})
export class Aside {
  readonly appName = input('HornoRaíz');
  readonly items = input<MenuItem[]>([]);
  /** Dentro del Drawer móvil: muestra el botón de cerrar. */
  readonly inDrawer = input(false);

  readonly navigated = output<void>();
  readonly closeRequested = output<void>();

  protected readonly menuTokens = PANEL_MENU_OSCURO;

  // Avisa solo cuando el clic cae en una opción (enlace o botón), no en el fondo del nav
  onNavigationClick(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest('a[href]')) {
      this.navigated.emit();
    }
  }
}
