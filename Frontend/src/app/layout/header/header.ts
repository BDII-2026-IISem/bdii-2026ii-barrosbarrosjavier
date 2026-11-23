import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';

@Component({
  imports: [ButtonModule, MenuModule, RouterLink],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
  host: { class: 'block sticky top-0 z-30' },
})
export class Header {
  readonly appName = input('HornoRaíz');
  /** Grupo del menú de la pantalla actual («Operación»). */
  readonly section = input('');
  /** Pantalla actual («Insumos»). */
  readonly page = input('');
  readonly username = input('');
  readonly initials = input('HR');
  readonly roleLabel = input('');
  readonly showSession = input(false);
  readonly userItems = input<MenuItem[]>([]);
  /** El Aside está a la vista: la marca no se repite en el Header. */
  readonly asideVisible = input(false);

  // El Header no decide qué pasa con el menú: solo avisa al padre
  readonly menuRequested = output<void>();
}
