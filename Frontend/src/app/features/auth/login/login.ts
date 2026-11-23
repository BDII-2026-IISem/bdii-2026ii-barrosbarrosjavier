import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { environment } from '../../../../environments/environment';
import { LoginRequest } from '../../../core/models/auth.model';
import { AuthService } from '../../../core/services/auth';
import { SessionStore } from '../../../core/services/session-store';
import { toApiMessage } from '../../../core/utils/api-message';
import { firstAllowedRoute } from '../../../layout/shell/nav.config';

@Component({
  imports: [ReactiveFormsModule, ButtonModule, MessageModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
  host: { class: 'block' },
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly session = inject(SessionStore);

  protected readonly appName = environment.appName;
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly showPassword = signal(false);
  /** Sacude la tarjeta cuando el envío falla (datos vacíos o credenciales malas). */
  readonly shaking = signal(false);

  readonly form = this.fb.group({
    identifier: ['', Validators.required],
    password: ['', Validators.required],
  });

  invalid(field: 'identifier' | 'password'): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.shake();
      return;
    }
    const { identifier, password } = this.form.getRawValue();
    const value = identifier.trim();
    // Con "@" el backend busca por email; sin "@", por username
    const credentials: LoginRequest = value.includes('@')
      ? { email: value, password }
      : { username: value, password };

    this.loading.set(true);
    this.error.set(null);
    this.auth.login(credentials).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl(this.safeReturnUrl());
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.error.set(toApiMessage(err));
        this.shake();
      },
    });
  }

  // Quitar y volver a poner la clase reinicia la animación
  private shake(): void {
    this.shaking.set(false);
    requestAnimationFrame(() => this.shaking.set(true));
    setTimeout(() => this.shaking.set(false), 500);
  }

  // Solo rutas internas y nunca de vuelta a /login; si no hay, la primera pantalla permitida
  private safeReturnUrl(): string {
    const url = this.route.snapshot.queryParamMap.get('returnUrl');
    return url && url.startsWith('/') && !url.startsWith('//') && !url.startsWith('/login')
      ? url
      : firstAllowedRoute((p) => this.session.canPermission(p));
  }
}
