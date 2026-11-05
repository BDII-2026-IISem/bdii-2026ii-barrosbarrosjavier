import { computed, Service, signal } from '@angular/core';
import { EffectivePermission, SessionUser, TokenPair } from '../models/auth.model';

const STORAGE_KEY = 'hornoraiz.session.v1';

interface StoredSession {
  accessToken: string | null;
  refreshToken: string | null;
  user: SessionUser | null;
  permissions: EffectivePermission[];
}

/** Quita query y barra final: "/api/x/12/?a=1" → "/api/x/12". */
const normalizePath = (path: string) => path.split('?')[0].replace(/\/+$/, '') || '/';

/** "/api/sale/sales/:id" coincide con "/api/sale/sales/12". */
const pathMatches = (pattern: string, path: string) => {
  const a = normalizePath(pattern).split('/');
  const b = normalizePath(path).split('/');
  return a.length === b.length && a.every((part, i) => part.startsWith(':') || part === b[i]);
};

@Service()
export class SessionStore {
  private readonly _accessToken = signal<string | null>(null);
  private readonly _refreshToken = signal<string | null>(null);
  private readonly _user = signal<SessionUser | null>(null);
  private readonly _permissions = signal<EffectivePermission[]>([]);

  readonly accessToken = this._accessToken.asReadonly();
  readonly refreshToken = this._refreshToken.asReadonly();
  readonly user = this._user.asReadonly();
  readonly permissions = this._permissions.asReadonly();

  readonly isAuthenticated = computed(() => !!this._accessToken());
  readonly permissionCount = computed(() => this._permissions().length);
  readonly roles = computed(() =>
    [...new Set(this._permissions().map((p) => p.roleName))].sort((a, b) => a.localeCompare(b)),
  );

  constructor() {
    this.restore();
  }

  setTokens(tokens: TokenPair): void {
    this._accessToken.set(tokens.access);
    this._refreshToken.set(tokens.refresh);
    this.persist();
  }

  setIdentity(user: SessionUser, permissions: EffectivePermission[]): void {
    this._user.set(user);
    this._permissions.set(permissions);
    this.persist();
  }

  clear(): void {
    this._accessToken.set(null);
    this._refreshToken.set(null);
    this._user.set(null);
    this._permissions.set([]);
    this.storage()?.removeItem(STORAGE_KEY);
  }

  /** "GET /api/sale/sales/12/" → ¿hay una concesión para ese método y ruta? */
  canPermission(key: string): boolean {
    const [method, path] = key.trim().split(/\s+/);
    if (!method || !path) {
      return false;
    }
    return this._permissions().some(
      (p) => p.method === method.toUpperCase() && pathMatches(p.path, path),
    );
  }

  // F5: vuelve a cargar la sesión guardada; si la forma no es válida, la limpia
  private restore(): void {
    const raw = this.storage()?.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }
    try {
      const stored = JSON.parse(raw) as StoredSession;
      if (!Array.isArray(stored.permissions)) {
        this.clear();
        return;
      }
      this._accessToken.set(stored.accessToken);
      this._refreshToken.set(stored.refreshToken);
      this._user.set(stored.user);
      this._permissions.set(stored.permissions);
    } catch {
      this.clear();
    }
  }

  private persist(): void {
    const session: StoredSession = {
      accessToken: this._accessToken(),
      refreshToken: this._refreshToken(),
      user: this._user(),
      permissions: this._permissions(),
    };
    this.storage()?.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  private storage(): Storage | null {
    return typeof localStorage === 'undefined' ? null : localStorage;
  }
}
