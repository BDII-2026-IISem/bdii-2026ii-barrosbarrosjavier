import { inject, Service } from '@angular/core';
import { MessageService } from 'primeng/api';

// Envuelve MessageService: el <p-toast /> se monta una sola vez en Shell
@Service()
export class NotificationService {
  private readonly messages = inject(MessageService);

  success(detail: string, summary = 'Listo'): void {
    this.messages.add({ severity: 'success', summary, detail, life: 3000 });
  }

  info(detail: string, summary = 'Información'): void {
    this.messages.add({ severity: 'info', summary, detail, life: 4000 });
  }

  /** Para bajas lógicas y avisos que el usuario debe leer. */
  warn(detail: string, summary = 'Atención'): void {
    this.messages.add({ severity: 'warn', summary, detail, life: 4500 });
  }

  error(detail: string, summary = 'Error'): void {
    this.messages.add({ severity: 'error', summary, detail, life: 6000 });
  }
}
