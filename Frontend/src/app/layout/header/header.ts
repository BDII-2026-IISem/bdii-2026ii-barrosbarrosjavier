import { Component, input, output } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { TagModule } from 'primeng/tag';

@Component({
  imports: [AvatarModule, ButtonModule, MenuModule, TagModule],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
  host: { class: 'block' },
})
export class Header {
  readonly appName = input('HornoRaíz');
  readonly username = input('');
  readonly initials = input('IN');
  readonly roleLabel = input('');
  readonly authEnabled = input(true);
  readonly showSession = input(false);
  readonly userItems = input<MenuItem[]>([]);

  // El Header no decide qué pasa con el menú: solo avisa al padre
  readonly menuRequested = output<void>();
}
