import { Component, signal } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { DrawerModule } from 'primeng/drawer';
import { watchMediaQuery } from '../../core/utils/media-query';
import { Aside } from '../../layout/aside/aside';
import { Footer } from '../../layout/footer/footer';
import { Header } from '../../layout/header/header';

// Tokens del Drawer para que combine con el Aside oscuro
const DRAWER_OSCURO = {
  root: { background: '#1c1917', borderColor: '#292524', color: '#e7e5e4' },
  title: { fontSize: '1.125rem' },
};

@Component({
  imports: [CardModule, DrawerModule, Aside, Footer, Header],
  selector: 'app-construir',
  styleUrl: './construir.css',
  templateUrl: './construir.html',
  host: { class: 'block' },
})
export class Construir {
  // Único componente con estado: Header, Aside y Footer solo presentan
  readonly sidebarCollapsed = signal(false);
  readonly mobileOpen = signal(false);
  readonly title = signal('Inicio');

  readonly isDesktop = watchMediaQuery('(min-width: 1024px)');
  protected readonly drawerTokens = DRAWER_OSCURO;

  readonly items: MenuItem[] = [
    { label: 'Inicio', icon: 'pi pi-home', command: () => this.seleccionar('Inicio') },
    { label: 'Insumos', icon: 'pi pi-box', command: () => this.seleccionar('Insumos') },
    { label: 'Recetas', icon: 'pi pi-book', command: () => this.seleccionar('Recetas') },
    {
      label: 'Productos',
      icon: 'pi pi-shopping-bag',
      command: () => this.seleccionar('Productos'),
    },
    { label: 'Ventas', icon: 'pi pi-shopping-cart', command: () => this.seleccionar('Ventas') },
  ];

  // Escritorio: oculta o muestra el Aside. Móvil: abre el Drawer
  onMenuToggle(): void {
    if (this.isDesktop()) {
      this.sidebarCollapsed.update((collapsed) => !collapsed);
    } else {
      this.mobileOpen.set(true);
    }
  }

  // Sin navegación real: solo cambia el título y cierra el Drawer
  seleccionar(titulo: string): void {
    this.title.set(titulo);
    this.mobileOpen.set(false);
  }
}
