import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { SessionStore } from '../../core/services/session-store';

/**
 * *appHasPermission="'POST /api/catalog/supplies'": dibuja el elemento solo si
 * la sesión tiene esa concesión. Se recalcula si cambian los permisos.
 */
@Directive({
  selector: '[appHasPermission]',
})
export class HasPermission {
  readonly appHasPermission = input.required<string>();

  private readonly template = inject(TemplateRef<unknown>);
  private readonly container = inject(ViewContainerRef);
  private readonly session = inject(SessionStore);
  private rendered = false;

  constructor() {
    effect(() => {
      const allowed = this.session.canPermission(this.appHasPermission());
      // El flag evita recrear la vista cuando el resultado no cambia
      if (allowed && !this.rendered) {
        this.container.createEmbeddedView(this.template);
        this.rendered = true;
      } else if (!allowed && this.rendered) {
        this.container.clear();
        this.rendered = false;
      }
    });
  }
}
