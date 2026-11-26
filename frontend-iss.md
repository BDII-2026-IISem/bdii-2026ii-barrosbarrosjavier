# Informe de ISS — HornoRaíz Frontend (Angular 22)

**Estudiante:** Javier Rafael Barros Barros
**Programa:** Ingeniería de Sistemas — Universidad de La Guajira
**Proyecto:** HornoRaíz — Producción y venta de panadería
**Repositorio:** bdii-2026ii-barrosbarrosjavier
**Guía:** [Frontend 2026 · Django](https://tecnogua.com/academic/site/frontend2026/django/construir/ISS-00-requisitos-previos/) (Tecnogua)

La guía está escrita para el proyecto de referencia del curso (frontend `front-storelab-django` contra el backend `pry-django`). Aquí se sigue paso a paso contra el backend de HornoRaíz de este repositorio (`Backend/`, ver `backend-iss.md`). Cada diferencia con la guía queda anotada en la sección **Adaptaciones** de cada ISS.

> **Pruebas unitarias:** a partir de ISS-01B el proyecto no usa archivos `.spec.ts` (decisión del proyecto). Se eliminaron `app.spec.ts` y `demo/ejemplo/ejemplo.spec.ts`; los pasos de la guía que escriben o ejecutan pruebas se marcan como *No aplica*. Los resultados de pruebas de ISS-01 e ISS-01A se conservan como registro de lo que se ejecutó en su momento.

---

## ISS-00 — Requisitos previos

### Narrativa

Antes de escribir una sola línea de Angular hay que confirmar que el equipo tiene las herramientas en las versiones correctas y que el backend responde como el frontend lo va a necesitar. En esta unidad no se crea código: se verifican Node, npm y Angular CLI, se levanta el backend Django, se lee el contrato de la API con `curl` (códigos de estado, forma de las listas, importes, login y permisos) y se deja lista la carpeta donde ISS-01 generará el proyecto.

### Objetivo

Verificar el entorno de desarrollo (Node, npm, Angular CLI 22, editor y navegador) y el contrato del backend HornoRaíz (puertos, CORS, autenticación JWT, RBAC y forma de las respuestas), dejando la carpeta `Frontend/` vacía y lista para ISS-01.

### Requisitos

- VPS Ubuntu 24.04 con acceso por SSH desde Visual Studio Code (terminal integrada).
- Node.js dentro del rango `engines` de `@angular/cli@22`: `^22.22.3 || ^24.15.0 || >=26.0.0`.
- npm `>=8.0.0`.
- Backend HornoRaíz (`Backend/`) con su `.venv` y la base MySQL en marcha.
- Navegador con DevTools (pestañas Console y Network).
- Una segunda terminal para `runserver`.

### Construcción

#### 0.1 Node, npm y `engines` del CLI

Antes de instalar se consulta qué versiones de Node acepta el CLI. No se usa `--force`.

```bash
node --version
npm --version
npm view @angular/cli version engines --json
```

Resultado: Node `v22.23.3` (dentro de `^22.22.3`), npm `10.9.9` (dentro de `>=8.0.0`). La última versión publicada del CLI es `22.2.5`.

#### 0.2 Angular CLI 22

```bash
npm install -g @angular/cli
ng version
command -v ng
```

Resultado: Angular CLI `22.2.5` (estaba instalada la `22.2.4`; la instalación la actualizó dentro de la línea 22). `ng` apunta a `/usr/bin/ng`, la instalación global de npm. El CLI global se usa solo para `ng new` en ISS-01; dentro del proyecto `ng` usa el CLI local de `node_modules/`.

#### 0.3 Editor, terminal y navegador

Sin comandos. Se trabaja en Visual Studio Code conectado por SSH al VPS (`bdii [SSH: hornoraiz-uni]`), con una terminal para el frontend y otra para `runserver`. Las DevTools (`F12`, pestañas Console y Network) se usarán desde la Fase II para comprobar la cabecera `Authorization: Bearer ...`.

#### 0.4 Backend Django

```bash
cd ~/bdii/Backend
source .venv/bin/activate
python manage.py check
python manage.py runserver 8010
curl -i http://127.0.0.1:8010/api/catalog/products/
```

- `check`: `System check identified no issues (0 silenced).`
- `runserver`: `Starting development server at http://127.0.0.1:8010/`.
- `curl`: **401** con `{"detail":"Las credenciales de autenticación no se proveyeron."}` y `WWW-Authenticate: Bearer realm="api"`.

**Puerto 8000 ocupado.** La guía usa el puerto 8000, pero en el VPS lo ocupa el gateway (Envoy) de un Supabase *self-hosted* (`supabase-envoy`, `127.0.0.1:8000->8000/tcp`). Un `curl` a 8000 respondía `server: envoy` y `www-authenticate: Basic`, que no son de Django. Por eso Django se levanta en **8010** sin tocar ese servicio.

```bash
ss -ltnp | grep ":8000 "
docker ps --filter publish=8000 --format "{{.Names}}  {{.Image}}  {{.Ports}}"
```

**`API_ACCESS`.** La guía alterna entre `API_ACCESS=open` (negocio sin JWT, Fase I) y `rbac` (JWT y concesión por método y ruta, Fase II). El backend de HornoRaíz no tiene esa variable: siempre funciona como `rbac` (ISS-21 y ISS-22 del backend, negación por defecto). Por eso el `curl` sin token da 401 donde la guía espera 200.

#### 0.5 Puertos y CORS

| Puerto | Uso |
|---|---|
| 8010 | API Django, admin y Swagger (8000 en la guía) |
| 4200 | `ng serve` |
| 3306 | MySQL (contenedor `mysql-server`) |

```bash
curl -s -i -H "Origin: http://localhost:4200" http://127.0.0.1:8010/api/schema/swagger-ui/ | grep -i -E "^HTTP|access-control"
```

Resultado: `HTTP/1.1 200 OK` y `access-control-allow-origin: *` (`CORS_ALLOW_ALL_ORIGINS=True`). Angular (4200) y Django (8010) son orígenes distintos, pero como CORS está abierto no hace falta proxy. La base de la API para el frontend será `http://localhost:8010/api`, y todas las rutas del contrato terminan en `/`.

#### 0.6 Comprobaciones del contrato con `curl`

Las rutas de la guía (`/api/clients/`, `/api/products/available/`) en HornoRaíz son `/api/catalog/products/` y `/api/catalog/products/available/`.

```bash
curl -s -o /dev/null -w "products  %{http_code}\n" http://127.0.0.1:8010/api/catalog/products/
curl -s -o /dev/null -w "swagger   %{http_code}\n" http://127.0.0.1:8010/api/schema/swagger-ui/
curl -s -o /dev/null -w "available %{http_code}\n" http://127.0.0.1:8010/api/catalog/products/available/
curl -s http://127.0.0.1:8010/api/catalog/products/ | head -c 400; echo
curl -s http://127.0.0.1:8010/api/catalog/products/available/ | head -c 400; echo
```

| Ruta | Guía (`open`) | HornoRaíz |
|---|---|---|
| Lista de negocio | 200 | 401 sin token |
| Swagger | 200 | 200 |
| Productos disponibles | 200 | 401 sin token |

El código de estado dice si la ruta responde y con qué regla de acceso; el cuerpo dice la forma del contrato. Sin token el cuerpo es el `detail` del 401, así que la forma de las listas se comprobó con token en 0.8.

#### 0.7 Arreglo plano e importes como texto

Sin comandos; lectura del contrato (comprobado con la lista de insumos en 0.8):

```json
[{"id":1,"code":"INS-001","name":"Harina","unitOfMeasure":"kg","minStock":"5.00","status":true}, …]
```

- **Listas como arreglo plano.** El backend tiene `DEFAULT_PAGINATION_CLASS: None`: la respuesta es `[ … ]` completa, sin `count`, `next` ni `results`. El frontend tipará `http.get<Product[]>(url)` y asignará el arreglo directamente.
- **Importes y decimales como texto.** DRF serializa `DecimalField` como texto (`"5.00"`, `price`, `total`…) para no perder los dos decimales. El frontend los tipará como `string`, usará `Number(...)` solo para calcular y mostrará el texto tal como llega.
- **Otros detalles.** Campos en `camelCase` (`unitOfMeasure`, `minStock`, por `djangorestframework-camel-case`), `id` enteros y fechas en ISO-8601.

#### 0.8 Login, perfil y permisos

```bash
curl -s -X POST http://127.0.0.1:8010/api/auth/login/ -H "Content-Type: application/json" -d '{"username":"…","password":"…"}'
curl -s http://127.0.0.1:8010/api/auth/profile/ -H "Authorization: Bearer $TOKEN"
curl -s http://127.0.0.1:8010/api/auth/permissions/ -H "Authorization: Bearer $TOKEN"
```

Se usó el usuario de laboratorio `demo_front` (rol `inventario`, solo insumos). Las credenciales de la guía (`admin` / `Admin123!`) no son las del `admin` de HornoRaíz (401).

| Petición | Guía | HornoRaíz |
|---|---|---|
| Login | `access`, `refresh`, `tokenType`, `accessExpiresIn` | Igual: `tokenType: "Bearer"`, `accessExpiresIn: 3600` |
| Perfil | Usuario directo: `id`, `username`, `email`, `avatar`, `status`, `createdAt`, `updatedAt` | Usuario directo: `id`, `username`, `email`, `firstName`, `lastName`, `status` (sin `avatar` ni fechas) |
| Permisos propios | `{"permissions":[{"method","path","roleId","roleName"}, …]}` | **404**: el endpoint no existe |
| Negocio sin concesión | 403 | 403 en `/api/catalog/products/` (`"No tiene autorización para ejecutar esta operación."`) |
| Negocio con concesión | 200 | 200 en `/api/catalog/supplies/` |

El login devuelve solo tokens; el perfil se pide aparte. Identidad (sesión válida) y permiso (concesión RBAC) son comprobaciones distintas: `demo_front` está autenticado y aun así recibe 403 en productos.

#### 0.9 Credenciales de laboratorio y semilla RBAC

```bash
cd ~/bdii/Backend
source .venv/bin/activate
python manage.py seed_rbac --username admin
python manage.py seed_rbac --username admin
```

Las dos ejecuciones dan el mismo resultado: `Recursos RBAC sincronizados: 0 nuevos, 0 concesiones nuevas. Total de recursos: 77, Total de concesiones del rol 'admin': 77`. La semilla es idempotente y los conteos los fija el backend.

| Usuario | Rol | Uso |
|---|---|---|
| `admin` | `admin` (77 concesiones) | Administración; la contraseña es la del dueño del repositorio y no se publica |
| `demo_front` | `inventario` (GET, POST, PATCH y DELETE de insumos) | Pruebas del frontend |

La guía tiene además `seller` con rol `SELLER` (solo lecturas). HornoRaíz no tiene ese rol; si hace falta en la Fase II se crea con `seed_rbac --role`.

#### 0.10 Estructura de trabajo

```bash
cd /root/bdii/Frontend && pwd && ls -la && (test -e src || echo "sin src/") && (test -e package.json || echo "sin package.json")
```

La carpeta `~/bdii/Frontend` existe y está vacía: sin `src/` ni `package.json`. ISS-01 genera ahí el proyecto con `ng new <nombre> --directory .` (`ng new .` falla en Angular CLI 22 porque valida el nombre como paquete npm).

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Carpeta del frontend | `~/ia-lab/projects/dw/front-storelab-django` | `~/bdii/Frontend` | Repositorio del curso, junto a `Backend/` |
| Backend | `pry-django` | `~/bdii/Backend` (HornoRaíz) | Backend propio (`backend-iss.md`) |
| Puerto de la API | 8000 | 8010 | El 8000 lo ocupa el gateway de un Supabase *self-hosted* del VPS |
| `API_ACCESS` | `open` en Fase I, `rbac` en Fase II | No existe; siempre RBAC | El backend aplica JWT y RBAC en todo el negocio |
| Rutas | `/api/clients/`, `/api/products/available/` | `/api/catalog/products/`, `/api/catalog/products/available/`, `/api/catalog/supplies/` | Rutas de las apps `catalog`, `production` y `sale` |
| Permisos propios | `GET /api/auth/permissions/` | No existe (404) | El backend expone perfil, pero no la lista de permisos |
| Usuarios de laboratorio | `admin` / `Admin123!`, `seller` / `Seller123!` | `admin` (clave propia) y `demo_front` (rol `inventario`) | No hay rol `SELLER` |
| `curl` en el entorno de trabajo | — | Las peticiones a `127.0.0.1:8000` las respondía Envoy | Se detectó con las cabeceras `server: envoy` y se confirmó con `ss` y `docker ps` |

### Explicación

- **`engines` antes de instalar:** el CLI declara qué versiones de Node soporta; consultarlo evita instalar con una versión fuera de rango y tener que forzar la instalación.
- **CLI global y CLI local:** el global solo crea el proyecto; después cada proyecto usa su propio CLI de `node_modules/`, así todo el equipo compila con la misma versión.
- **401 frente a 403:** 401 significa "no sé quién eres" (falta o es inválido el token); 403 significa "sé quién eres, pero no tienes la concesión". El frontend tratará cada uno de forma distinta (ir al login o avisar de falta de permiso).
- **Arreglo plano e importes como texto:** definen cómo se tiparán los modelos y servicios de ISS-02: listas `T[]` sin paginación y decimales `string`.
- **Puerto 8010:** el frontend no debe suponer el puerto; en ISS-01/ISS-02 la URL base irá en `environment.ts` (`http://localhost:8010/api`).

### Criterios de aceptación

- **AC-F00-01:** Node dentro de `engines` del CLI y npm responde.
- **AC-F00-02:** `ng version` muestra Angular CLI 22.x y `ng` apunta a la instalación de npm.
- **AC-F00-03:** terminal integrada y DevTools (Console y Network) disponibles.
- **AC-F00-04:** el backend responde en su puerto; el negocio sin token responde según el modo de acceso del backend.
- **AC-F00-05:** CORS permite el origen `http://localhost:4200`.
- **AC-F00-06:** Swagger responde 200 y las rutas de negocio responden.
- **AC-F00-07:** explicación escrita de arreglo plano e importes como texto.
- **AC-F00-08:** el login devuelve `access`, `refresh`, `tokenType` y `accessExpiresIn`; perfil con token; permisos efectivos.
- **AC-F00-09:** la semilla RBAC es idempotente y los usuarios de laboratorio tienen sus roles.
- **AC-F00-10:** la carpeta del frontend existe sin código previo.

### Verificación

Bloque de verificación de la guía, adaptado a HornoRaíz (Django en 8010, usuario `demo_front`):

```bash
# 1. Versiones
node --version && npm --version && ng version && command -v ng
npm view @angular/cli version engines --json

# 2. Backend vivo (el negocio exige JWT siempre)
curl -s -o /dev/null -w "products  %{http_code}\n" http://127.0.0.1:8010/api/catalog/products/
curl -s -o /dev/null -w "swagger   %{http_code}\n" http://127.0.0.1:8010/api/schema/swagger-ui/
curl -s -o /dev/null -w "available %{http_code}\n" http://127.0.0.1:8010/api/catalog/products/available/

# 3. Login y perfil
TOKEN=$(curl -s -X POST http://127.0.0.1:8010/api/auth/login/ -H "Content-Type: application/json" \
  -d '{"username":"demo_front","password":"…"}' | python3 -c 'import json,sys; print(json.load(sys.stdin)["access"])')
curl -s http://127.0.0.1:8010/api/auth/profile/ -H "Authorization: Bearer $TOKEN"
curl -s -o /dev/null -w "permissions %{http_code}\n" http://127.0.0.1:8010/api/auth/permissions/ -H "Authorization: Bearer $TOKEN"

# 4. RBAC con el rol inventario
curl -s -o /dev/null -w "supplies  %{http_code}\n" http://127.0.0.1:8010/api/catalog/supplies/ -H "Authorization: Bearer $TOKEN"
curl -s -o /dev/null -w "products  %{http_code}\n" http://127.0.0.1:8010/api/catalog/products/ -H "Authorization: Bearer $TOKEN"
```

**Evidencia EVI-F00-01** — Node, npm y `engines` del CLI:

![Node, npm y engines](evidencias/frontend/EVI-F00-01-node-npm-engines.png)

**Evidencia EVI-F00-02** — Instalación de Angular CLI 22.2.5 y `ng` en `/usr/bin/ng`:

![Angular CLI](evidencias/frontend/EVI-F00-02-angular-cli.png)

**Evidencia EVI-F00-03** — `manage.py check` sin errores:

![Django check](evidencias/frontend/EVI-F00-03-django-check.png)

**Evidencia EVI-F00-04** — Puerto 8000 ocupado por el gateway de Supabase:

![Puerto 8000 ocupado](evidencias/frontend/EVI-F00-04-puerto-8000-ocupado.png)

**Evidencia EVI-F00-05** — `runserver` en el puerto 8010:

![runserver 8010](evidencias/frontend/EVI-F00-05-runserver-8010.png)

**Evidencia EVI-F00-06** — Negocio sin token: 401 de Django con `WWW-Authenticate: Bearer`:

![curl 401](evidencias/frontend/EVI-F00-06-curl-401.png)

**Evidencia EVI-F00-07** — CORS con `Origin: http://localhost:4200`:

![CORS](evidencias/frontend/EVI-F00-07-cors.png)

**Evidencia EVI-F00-08** — Comprobaciones del contrato sin token:

![Contrato con curl](evidencias/frontend/EVI-F00-08-contrato-curl.png)

**Evidencia EVI-F00-09** — Login, perfil, permisos (404), 403 en productos y lista de insumos como arreglo plano con `minStock` en texto:

![Login, perfil y permisos](evidencias/frontend/EVI-F00-09-login-perfil-permisos.png)

**Evidencia EVI-F00-10** — `seed_rbac --username admin` dos veces, mismo conteo:

![seed_rbac](evidencias/frontend/EVI-F00-10-seed-rbac.png)

**Evidencia EVI-F00-11** — Carpeta `Frontend/` vacía:

![Carpeta del frontend](evidencias/frontend/EVI-F00-11-carpeta-frontend.png)

**Evidencia EVI-F00-12** — Bloque de verificación completo:

![Verificación](evidencias/frontend/EVI-F00-12-verificacion.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F00-01 | Node 22.23.3 y npm 10.9.9 dentro de `engines` | EVI-F00-01 | PASS |
| AC-F00-02 | Angular CLI 22.2.5, `ng` en `/usr/bin/ng` | EVI-F00-02 | PASS |
| AC-F00-03 | Terminal integrada en VS Code; DevTools (`F12`) | — | PENDIENTE (DevTools se comprueba al abrir el navegador) |
| AC-F00-04 | `check` sin errores, Django en 8010, 401 sin token (modo RBAC) | EVI-F00-03 a EVI-F00-06 | PASS (puerto 8010) |
| AC-F00-05 | `access-control-allow-origin: *` | EVI-F00-07 | PASS |
| AC-F00-06 | Swagger 200; negocio 401 sin token, 200 con concesión | EVI-F00-08, EVI-F00-09 | PASS (adaptado a RBAC) |
| AC-F00-07 | Arreglo plano y decimales como texto | EVI-F00-09 | PASS |
| AC-F00-08 | Login con los 4 campos y perfil con token | EVI-F00-09 | PASS |
| AC-F00-08 | `GET /api/auth/permissions/` | EVI-F00-09 | NO APLICA (404, el endpoint no existe) |
| AC-F00-09 | `seed_rbac` idempotente (77 recursos, 77 concesiones) | EVI-F00-10 | PASS |
| AC-F00-09 | Login de `admin` con su clave y rol `SELLER` | — | PENDIENTE (`admin`, clave del dueño) / NO APLICA (`SELLER`) |
| AC-F00-10 | `Frontend/` sin `src/` ni `package.json` | EVI-F00-11 | PASS |

El GATE de entorno y contrato se supera: las herramientas están en versión, el backend responde y el contrato quedó leído, con sus diferencias anotadas. Quedan pendientes la comprobación de DevTools y el login de `admin`, que hace el dueño del repositorio. Se avanza a ISS-01.

---

## ISS-01 — Bootstrap Angular 22 con CLI

### Narrativa

Con el entorno verificado en ISS-00, se crea el proyecto Angular 22 dentro de `Frontend/` y se le agregan las dos piezas visuales del curso: Tailwind 4 (utilidades CSS por PostCSS) y PrimeNG 22 con el tema Aura. Para comprobar que todo funciona antes de construir pantallas reales, la aplicación arranca con un componente de demostración, `demo/ejemplo`, que guarda un producto en un `signal`, deriva el IVA y el estado con `computed`, registra cada cambio con `effect` y reacciona a botones y a un campo de texto sin recargar la página.

### Objetivo

Generar el proyecto `hornoraiz-frontend` con Angular CLI 22, configurar Tailwind 4 y PrimeNG 22 (Aura, capas CSS y servicios de mensajes), mostrar `demo/ejemplo` como pantalla de arranque y dejar el build, las pruebas y `ng serve` en verde.

### Requisitos

- ISS-00 superado: Node 22.23.3, npm 10.9.9 y Angular CLI 22.2.5.
- Carpeta `~/bdii/Frontend` vacía.
- Conexión a Internet para `npm install`.

### Construcción

#### 1.1 Crear el proyecto en la carpeta actual

```bash
cd ~/bdii/Frontend
ng new hornoraiz-frontend \
  --directory . \
  --style=css \
  --routing \
  --ssr=false \
  --skip-git \
  --package-manager=npm \
  --defaults
```

- `--directory .` crea el proyecto en la carpeta actual (`ng new .` no es válido).
- `--style=css` hojas CSS; `--routing` genera `app.routes.ts`; `--ssr=false` solo SPA; `--skip-git` no crea un repositorio dentro del repositorio.
- `--defaults` evita las preguntas interactivas.

Quedan en la raíz de `Frontend/` los archivos base: `angular.json`, `package.json`, `src/main.ts`, `src/app/app.config.ts` (con `provideRouter`) y `src/app/app.routes.ts` (exporta `routes` vacío).

#### 1.2 Tailwind 4 con PostCSS

```bash
npm install tailwindcss @tailwindcss/postcss postcss
```

`Frontend/.postcssrc.json`:

```json
{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}
```

Angular detecta `.postcssrc.json` por convención. Tailwind 4 no usa `tailwind.config.js`.

#### 1.3 Estilos globales

`src/styles.css` es la única hoja global:

```css
/* Orden de capas: utilities va al final y gana sobre primeng */
@layer theme, base, primeng, utilities;

@import 'tailwindcss';
@import 'primeicons/primeicons.css';
```

Sin selectores `.p-*`, sin `::ng-deep` y sin clases de aplicación. Como `utilities` se declara al final, una clase de Tailwind gana sobre el estilo de un componente de PrimeNG.

#### 1.4 PrimeNG 22 con Aura

```bash
npm install primeng @primeuix/themes primeicons @angular/cdk
```

`src/app/app.config.ts`:

```ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),
    providePrimeNG({
      ripple: true,
      inputVariant: 'outlined',
      theme: {
        preset: Aura,
        options: {
          darkModeSelector: '.app-dark',
          cssLayer: {
            name: 'primeng',
            order: 'theme, base, primeng, utilities',
          },
        },
      },
    }),
    MessageService,
    ConfirmationService,
  ],
};
```

- `@angular/cdk` es dependencia par de PrimeNG 22.
- `provideHttpClient()` todavía no se agrega: llega en ISS-02.
- Sin licencia de PrimeUI aparece el aviso `[PrimeUI] PrimeUI license is not configured.` y la banda *Invalid PrimeUI License*; los componentes se dibujan igual. La licencia se enlaza en ISS-02.

#### 1.5 Pantalla de arranque: `App` compone `demo/ejemplo`

```bash
ng g c demo/ejemplo
```

Cadena de arranque:

```
index.html → <app-root> → App → <app-ejemplo /> → demo/ejemplo
```

| Archivo | Contenido |
|---|---|
| `src/app/app.ts` | Importa `Ejemplo` y lo declara en `imports` |
| `src/app/app.html` | `<main class="mx-auto max-w-3xl px-4 py-8"><app-ejemplo /></main>` |
| `src/app/app.css` | Vacío |
| `src/app/app.spec.ts` | Se crea `App`, existe `app-ejemplo` y el texto contiene **Café molido 500 g** |
| `src/app/app.routes.ts` | Sigue vacío |
| `src/app/demo/ejemplo/` | `ejemplo.ts`, `ejemplo.html`, `ejemplo.css`, `ejemplo.spec.ts` |

`host: { class: 'block' }` pone `class="block"` en `<app-ejemplo>` sin envolverlo en otro `div`.

#### 1.6 `index.html`

```html
<html lang="es">
  <head>
    <title>HornoRaíz · Angular 22</title>
    <meta name="description" content="Frontend de HornoRaíz: producción y venta de panadería (Angular 22, PrimeNG y Tailwind)." />
  </head>
  <body class="m-0 bg-slate-100 font-sans text-slate-900">
    <app-root></app-root>
  </body>
</html>
```

#### 1.7 Presupuesto de build

En `angular.json`, el presupuesto `initial` pasa de `500kB` a **`750kB`** de aviso, con error en **`1MB`**. PrimeNG y el tema Aura superan los 500 kB que trae el CLI. El bundle medido es **544.28 kB**.

#### 1.8 Primera ejecución

```bash
npx ng serve --host 127.0.0.1
```

| Acción | Resultado |
|---|---|
| Abrir `http://127.0.0.1:4200` | Tarjeta **Objeto producto**: Café molido 500 g, `18000`, IVA `21420`, **Activo** |
| **+1000** | Precio `19000` e IVA `22610`, sin recargar |
| **Cambiar estado** | Etiqueta **Inactivo** y aviso de borrado lógico |
| Escribir en **Nombre** | «Vista previa: Té verde» |
| **Reiniciar** | Vuelve a Café molido 500 g, `18000`, IVA `21420`, **Activo** |

Consola del navegador durante el recorrido (el `effect` escribe una línea por cada cambio):

```
[warning] [PrimeUI] PrimeUI license is not configured.
[log] [ejemplo] Café molido 500 g · 18000 · activo
[log] Angular is running in development mode.
[log] [ejemplo] Café molido 500 g · 19000 · activo
[log] [ejemplo] Café molido 500 g · 19000 · inactivo
[log] [ejemplo] Té verde · 19000 · inactivo
[log] [ejemplo] Café molido 500 g · 18000 · activo
```

#### 1.9 Anatomía de `demo/ejemplo` y signals

```
src/app/demo/ejemplo/
├── ejemplo.ts       estado, derivados, efecto y métodos
├── ejemplo.html     tarjeta, campo y botones
├── ejemplo.css      una clase para explicar el aislamiento
└── ejemplo.spec.ts  precio, IVA, nombre y estado
```

- `producto` es un `signal<Producto>` con `{ nombre, precio, activo }`.
- `precioFinal` (precio × 1,19) y `estadoTexto` (Activo / Inactivo) son `computed`.
- `effect` escribe `[ejemplo] nombre · precio · activo|inactivo` cada vez que cambia el objeto.
- `variarPrecio`, `cambiarEstado` y `cambiarNombre` usan `update` con un objeto nuevo (`{ ...actual, precio }`): el signal compara referencias, así que mutar una propiedad no avisaría a la vista. `reiniciar` usa `set`.
- La plantilla usa interpolación, `[value]`, `(input)`, `(onClick)` y `@if`; no usa `[(ngModel)]`.
- Angular 22 arranca sin Zone.js: los signals avisan a la vista de qué cambió.
- `ejemplo.css` define `.ejemplo-alcance`, que Angular encapsula con atributos `_ngcontent-…`: solo afecta a esta plantilla.
- `selector: 'app-ejemplo'` coincide con la etiqueta de `app.html`.

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Carpeta | `~/ia-lab/projects/dw/front-storelab-django` | `~/bdii/Frontend` | Repositorio del curso (ISS-00) |
| Nombre del proyecto | `front-storelab-django` | `hornoraiz-frontend` | Nombre propio del proyecto |
| Título | `StoreLab · Angular 22` | `HornoRaíz · Angular 22` | Ídem |
| `docs/` con las guías | Presente | No se copia | Las guías se consultan en línea |
| Tailwind | 4.3.3 | 4.3.4 | Versión publicada al instalar, misma línea 4.3 |
| `@angular/cdk` | 22.2.4 | 22.2.6 | Ídem |
| `ng serve` | `ng serve` responde en `127.0.0.1:4200` | `npx ng serve --host 127.0.0.1` | En el VPS `localhost` resuelve a IPv6 y el servidor solo escuchaba en `[::1]:4200`; `curl http://127.0.0.1:4200/` daba `000` |
| Bundle inicial | 614.28 kB | 544.28 kB | Medido en este proyecto; también bajo el aviso de 750 kB |
| Primer `ng new` | — | Se repitió desde la carpeta vacía | El primer intento quedó detenido al terminar la instalación al correrlo dentro de una pseudo-terminal sin entrada; se vació la carpeta y se volvió a ejecutar |

### Explicación

- **`--directory .`:** el CLI exige un nombre de paquete válido; con `--directory .` el proyecto usa ese nombre pero se genera en la carpeta actual, sin crear una subcarpeta.
- **Capas CSS:** `@layer theme, base, primeng, utilities` fija quién gana en un conflicto: la capa declarada después. PrimeNG mete su tema en la capa `primeng` (`cssLayer`) y Tailwind deja sus clases en `utilities`, así que una clase de Tailwind siempre puede ajustar un componente de PrimeNG sin `!important`.
- **`signal`, `computed` y `effect`:** el signal guarda el estado; los `computed` se recalculan solos cuando cambia; el `effect` ejecuta código (aquí, un `console.log`) en cada cambio. Es la base de cómo las pantallas de ISS-02 en adelante guardarán listas, carga y errores.
- **Objeto nuevo en `update`:** si se cambiara `producto().precio` directamente, el signal seguiría teniendo la misma referencia y la vista no se enteraría.
- **Banda *Invalid PrimeUI License*:** es un aviso de licencia de PrimeNG 22, no un error de compilación.

### Criterios de aceptación

- **AC-F01-01:** proyecto creado en la carpeta actual con los archivos base y `routes` vacío.
- **AC-F01-02:** Tailwind 4, su plugin PostCSS y `postcss` instalados, con `.postcssrc.json`.
- **AC-F01-03:** `styles.css` con las capas y los dos `@import`.
- **AC-F01-04:** PrimeNG con Aura, `cssLayer`, `MessageService` y `ConfirmationService`.
- **AC-F01-05:** `App` compone `<app-ejemplo />`; existen los cuatro archivos de `demo/ejemplo`.
- **AC-F01-06:** `index.html` con `lang="es"`, título, descripción y clases del `body`.
- **AC-F01-07:** presupuesto `initial` 750kB / 1MB y bundle por debajo del aviso.
- **AC-F01-08:** interacciones en el navegador; build con código 0; 7 pruebas en verde.
- **AC-F01-09:** `signal`, `computed`, `effect` y `selector` como se describen en 1.9.

### Verificación

```bash
ng build
npm test -- --watch=false
npm ls primeng @primeuix/themes primeicons @angular/cdk tailwindcss --depth=0
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:4200/
```

Resultado: build con código 0 y `Initial total` **544.28 kB**; **7 pruebas** en verde (3 de `App`, 4 de `Ejemplo`); `GET http://127.0.0.1:4200/` responde **200** con el título **HornoRaíz · Angular 22**.

**Evidencia EVI-F01-01** — `ng new` en la carpeta actual:

![ng new](evidencias/frontend/EVI-F01-01-ng-new.png)

**Evidencia EVI-F01-02** — Instalación de Tailwind 4 y PostCSS:

![Tailwind](evidencias/frontend/EVI-F01-02-instalar-tailwind.png)

**Evidencia EVI-F01-03** — `.postcssrc.json` y `styles.css` con capas:

![PostCSS y estilos](evidencias/frontend/EVI-F01-03-postcss-y-styles.png)

**Evidencia EVI-F01-04** — Instalación de PrimeNG, temas, iconos y CDK:

![PrimeNG](evidencias/frontend/EVI-F01-04-instalar-primeng.png)

**Evidencia EVI-F01-05** — `app.config.ts` con Aura, capas y servicios:

![app.config.ts](evidencias/frontend/EVI-F01-05-app-config.png)

**Evidencia EVI-F01-06** — Generación de `demo/ejemplo`:

![ng g c demo/ejemplo](evidencias/frontend/EVI-F01-06-generar-ejemplo.png)

**Evidencia EVI-F01-07** — `ejemplo.ts` y `ejemplo.html`:

![Ejemplo](evidencias/frontend/EVI-F01-07-ejemplo-ts-html.png)

**Evidencia EVI-F01-08** — Arranque: Café molido 500 g, 18000, IVA 21420, Activo:

![Arranque](evidencias/frontend/EVI-F01-08-arranque.png)

**Evidencia EVI-F01-09** — **+1000**: 19000 e IVA 22610:

![+1000](evidencias/frontend/EVI-F01-09-mas-1000.png)

**Evidencia EVI-F01-10** — **Cambiar estado**: Inactivo y aviso de borrado lógico:

![Inactivo](evidencias/frontend/EVI-F01-10-inactivo.png)

**Evidencia EVI-F01-11** — Campo **Nombre**: «Vista previa: Té verde»:

![Nombre](evidencias/frontend/EVI-F01-11-nombre.png)

**Evidencia EVI-F01-12** — **Reiniciar**: vuelve a los valores iniciales:

![Reiniciar](evidencias/frontend/EVI-F01-12-reiniciar.png)

**Evidencia EVI-F01-13** — `app.ts` y `app.html` componiendo `<app-ejemplo />`:

![App](evidencias/frontend/EVI-F01-13-app-ts-html.png)

**Evidencia EVI-F01-14** — `index.html` y presupuesto en `angular.json`:

![index.html y presupuesto](evidencias/frontend/EVI-F01-14-index-y-budget.png)

**Evidencia EVI-F01-15** — `ng serve` en `127.0.0.1:4200`:

![ng serve](evidencias/frontend/EVI-F01-15-ng-serve.png)

**Evidencia EVI-F01-16** — Pruebas de `Ejemplo` y `App`:

![Pruebas](evidencias/frontend/EVI-F01-16-pruebas.png)

**Evidencia EVI-F01-17** — Bloque de verificación: build, pruebas, versiones y `curl`:

![Verificación](evidencias/frontend/EVI-F01-17-verificacion.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F01-01 | Archivos base en la raíz y `routes` vacío | EVI-F01-01 | PASS |
| AC-F01-02 | `.postcssrc.json` y Tailwind 4.3.4 | EVI-F01-02, EVI-F01-03 | PASS |
| AC-F01-03 | `styles.css` con capas e imports | EVI-F01-03 | PASS |
| AC-F01-04 | Aura, `cssLayer`, `MessageService`, `ConfirmationService` | EVI-F01-04, EVI-F01-05 | PASS |
| AC-F01-05 | `App` compone `<app-ejemplo />`; cuatro archivos de `demo/ejemplo` | EVI-F01-06, EVI-F01-07, EVI-F01-13 | PASS |
| AC-F01-06 | `lang="es"`, título, descripción y clases del `body` | EVI-F01-14 | PASS |
| AC-F01-07 | Presupuesto 750kB / 1MB; bundle 544.28 kB | EVI-F01-14, EVI-F01-17 | PASS |
| AC-F01-08 | Interacciones en el navegador; build 0; 7 pruebas | EVI-F01-08 a EVI-F01-12, EVI-F01-17 | PASS |
| AC-F01-09 | `signal`, `computed`, `effect` y `selector` | EVI-F01-07, consola en 1.8 | PASS |

Todos los AC pasan: se avanza a ISS-01A. `ng serve` queda activo en `http://127.0.0.1:4200/` mostrando `demo/ejemplo`.

---

## ISS-01A — Esqueleto Header / Aside / contenido / Footer

### Narrativa

Con Angular, Tailwind y PrimeNG funcionando, la aplicación necesita su estructura de página: un encabezado arriba, un menú lateral a la izquierda, la zona de contenido y un pie a todo el ancho. En esta unidad se construye ese esqueleto con tres componentes de `layout/` y datos fijos: todavía no hay menú real, rutas ni llamadas a la API. El aspecto visual es propio de HornoRaíz (tonos de horno y pan, títulos con serifa y Aside oscuro), hecho solo con utilidades de Tailwind.

### Objetivo

Generar `layout/header`, `layout/aside` y `layout/footer` con el CLI y componerlos en `App` con el contenido en `<main>`, de modo que el Header quede arriba, el Aside a la izquierda con 256 px, el Footer abajo y no haya desplazamiento horizontal ni a 390 px.

### Requisitos

- ISS-01 superado (proyecto, Tailwind y PrimeNG funcionando).
- `ng serve --host 127.0.0.1` activo para la comprobación en el navegador.

### Construcción

#### 1.1 Qué es un componente y por qué el padre debe importarlo

| Campo | Pregunta que responde | En este ISS |
|---|---|---|
| `selector` | ¿Con qué etiqueta se usa? | `app-header` → `<app-header />` |
| `imports` | ¿Qué usa su propia plantilla? | `[]` en los tres componentes |
| `templateUrl` | ¿Dónde está el HTML? | `./header.html` |
| `styleUrl` | ¿Dónde están los estilos privados? | `./header.css` (sin reglas) |
| `host` | ¿Qué clases lleva el elemento anfitrión? | `host: { class: 'block' }` |

Un componente generado existe en disco pero no se ve hasta que `App` lo declara en `imports` **y** escribe su etiqueta en la plantilla.

#### 1.2 Generar las tres piezas de `layout/`

```bash
ng generate component layout/header --skip-tests --defaults
ng generate component layout/aside --skip-tests --defaults
ng generate component layout/footer --skip-tests --defaults
```

```
src/app/layout/
├── header/   header.ts, header.html, header.css   → app-header
├── aside/    aside.ts, aside.html, aside.css      → app-aside
└── footer/   footer.ts, footer.html, footer.css   → app-footer
```

No se crean `Shell` ni `features/inicio` en este ISS.

#### 1.3 Contenido de cada componente

- **Header:** `readonly title = 'HornoRaíz'`; `header.html` lo muestra con `{{ title }}` dentro de una barra `h-16` (64 px) con `border-b` y `truncate`. Diseño propio: fondo café oscuro (`bg-stone-900`), insignia con degradado ámbar y el ícono `pi-sun`, título con serifa y el lema «Panadería artesanal» (oculto en pantallas angostas).
- **Aside:** `<nav aria-label="Navegación principal">` oscuro (degradado `stone-900` → `stone-950`) con el texto **Menú de HornoRaíz** y el aviso de que en ISS-01B pasa a `p-panelmenu`. El ancho no se define aquí.
- **Footer:** **HornoRaíz · Producción y venta de panadería**, sobre el mismo café oscuro del Header.
- **Los tres `.css`:** solo un comentario que explica por qué están vacíos.
- Ningún componente inyecta servicios, consulta la API ni conoce permisos.

#### 1.4 Componer las cuatro regiones en `App`

`src/app/app.ts`:

```ts
@Component({
  imports: [Header, Aside, Footer],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = 'Inicio';
}
```

`src/app/app.html` (estructura; las clases de diseño se ven en la evidencia EVI-F01A-04):

```html
<div class="flex min-h-screen flex-col …">
  <app-header />
  <div class="flex flex-1">
    <aside class="w-64 shrink-0">
      <app-aside />
    </aside>
    <main id="contenido" class="min-w-0 flex-1 …">
      … {{ title }} … Bienvenido a HornoRaíz. …
    </main>
  </div>
  <app-footer />
</div>
```

- `flex min-h-screen flex-col` en el contenedor hace que el Footer quede abajo aunque haya poco contenido.
- `w-64 shrink-0` fija el Aside en 16 rem (256 px) sin encogerse.
- `min-w-0` en `<main>` le permite encogerse sin desbordar la fila.
- `<app-ejemplo />` se elimina; `demo/ejemplo` queda en el proyecto con sus pruebas.
- `app.routes.ts` sigue vacío; `RouterOutlet` llega en ISS-01B.

El contenido de `<main>` tiene un panel de bienvenida (degradado crema y ámbar) con **Inicio** y **Bienvenido a HornoRaíz.**, y tres tarjetas fijas (Recetas, Producción, Ventas) que solo se muestran desde 480 px de ancho.

#### 1.5 Comprobación en el navegador

Medido en Chromium sin interfaz contra `http://127.0.0.1:4200/`, con el tamaño real de cada región (`getBoundingClientRect`):

| Comprobación | Esperado | 1366 × 768 | 567 × 800 | 390 × 844 |
|---|---|---|---|---|
| Header | 64 px de alto, `y = 0`, ancho de la ventana | 1366 × 64 en `y = 0` | 567 × 64 | 390 × 64 |
| Aside | 256 px, `x = 0`, `y = 64` | 256 en (0, 64) | 256 en (0, 64) | 256 en (0, 64) |
| `<main>` | Desde `x = 256` | `x = 256`, 1110 px | `x = 256`, 311 px | `x = 256`, **134 px** |
| Footer abajo | `y + alto = alto de la ventana` | 727 + 41 = 768 | 759 + 41 = 800 | 803 + 41 = 844 |
| Scroll horizontal | `scrollWidth = clientWidth` | 1366 = 1366 | 567 = 567 | 390 = 390 |
| Peticiones `/api` | Ninguna | 0 | 0 | 0 |

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Textos | `StoreLab`, «Menú de StoreLab», «StoreLab · Gestión de clientes, productos y ventas», «Bienvenido a StoreLab.» | `HornoRaíz`, «Menú de HornoRaíz», «HornoRaíz · Producción y venta de panadería», «Bienvenido a HornoRaíz.» | Nombre y negocio propios |
| Aspecto visual | El del curso | Paleta café y ámbar, títulos con serifa, panel de bienvenida y tres tarjetas fijas | Diseño propio; se respetan las clases que pide la guía (`h-16`, `border-b`, `truncate`, `w-64 shrink-0`, `min-w-0`, `flex min-h-screen flex-col`) y los `.css` sin reglas |
| Pantallas angostas | — | Menos relleno, textos más pequeños, sin el sol decorativo ni las tarjetas por debajo de 480 px | Con el Aside fijo en 256 px, a 390 px el `<main>` solo tiene 134 px |
| Íconos ocultos | — | `hidden!` y `sm:block!` en el sol decorativo | `.pi` de PrimeIcons fija `display` fuera de las capas y ganaba a `hidden` de Tailwind |
| Bundle | 421.27 kB | 428.84 kB | Medido en este proyecto (clases de Tailwind del diseño propio) |

### Explicación

- **Dos pasos para ver un componente:** el CLI lo crea en disco, pero Angular solo lo dibuja si el padre lo declara en `imports` y usa su `selector`.
- **Por qué el ancho del Aside va en `app.html`:** el componente no decide dónde se coloca; quien compone la página sí. Así `Aside` puede reutilizarse en otro contenedor sin cambiarlo.
- **`min-w-0`:** en un contenedor `flex`, un hijo no se encoge por debajo del ancho de su contenido; `min-w-0` lo permite y evita el desplazamiento horizontal.
- **`flex min-h-screen flex-col`:** la columna ocupa al menos toda la ventana y la fila central (`flex-1`) se estira, así que el Footer queda abajo.
- **`.css` vacíos:** todo el estilo va en utilidades de Tailwind; las hojas de componente quedan para lo que Tailwind no cubra.
- **Bundle más pequeño:** al quitar `<app-ejemplo />`, `App` ya no importa `p-card`, `p-button` ni `p-tag`, y el build baja de 544 kB a 429 kB.

### Criterios de aceptación

- **AC-F01A-01:** un componente generado no aparece hasta que el padre lo declara en `imports` y usa su `selector`.
- **AC-F01A-02:** existen `layout/header/`, `layout/aside/` y `layout/footer/`, cada una con `.ts`, `.html` y `.css`, generadas con el CLI.
- **AC-F01A-03:** `header.ts` declara `title` y `header.html` lo muestra con `{{ title }}`.
- **AC-F01A-04:** los tres `.css` de `layout/` no contienen reglas.
- **AC-F01A-05:** `app.ts` importa `Header`, `Aside` y `Footer`.
- **AC-F01A-06:** `app.html` compone `<app-header />`, `<aside>` con `<app-aside />`, `<main>` y `<app-footer />`.
- **AC-F01A-07:** `app.html` ya no contiene `<app-ejemplo />`.
- **AC-F01A-08:** se ven las cuatro regiones, el Footer queda abajo y no hay desplazamiento horizontal.
- **AC-F01A-09:** ninguna petición `/api`.
- **AC-F01A-10:** `ng build` termina con código 0 y las pruebas pasan.

### Verificación

```bash
ng build
npm test -- --watch=false
ls src/app/layout/header src/app/layout/aside src/app/layout/footer
grep -c '[{}]' src/app/layout/*/*.css
grep -c 'app-ejemplo' src/app/app.html || echo 'no aparece: correcto'
```

Resultado: build con código 0 y `Initial total` **428.84 kB**; **8 pruebas** en verde (4 de `App` y 4 de `demo/ejemplo`); las tres carpetas con sus tres archivos; `0` llaves en cada `.css`; `app-ejemplo` no aparece en `app.html`.

Las 4 pruebas de `App` comprueban que existen las tres regiones, que el Header muestra **HornoRaíz**, que `<main>` muestra **Inicio** y **Bienvenido a HornoRaíz.**, y que `aside app-aside` existe (el componente está dentro del elemento que fija el ancho).

**Evidencia EVI-F01A-01** — Generación de las tres piezas de `layout/`:

![Generar layout](evidencias/frontend/EVI-F01A-01-generar-layout.png)

**Evidencia EVI-F01A-02** — `header.ts` y `header.html`:

![Header](evidencias/frontend/EVI-F01A-02-header.png)

**Evidencia EVI-F01A-03** — `aside.html` y `footer.html`:

![Aside y Footer](evidencias/frontend/EVI-F01A-03-aside-footer.png)

**Evidencia EVI-F01A-04** — `app.ts` y `app.html` componiendo las cuatro regiones:

![App](evidencias/frontend/EVI-F01A-04-app-ts-html.png)

**Evidencia EVI-F01A-05** — Esqueleto en escritorio (1366 × 768):

![Escritorio](evidencias/frontend/EVI-F01A-05-escritorio.png)

**Evidencia EVI-F01A-06** — A 567 px, sin desplazamiento horizontal:

![567 px](evidencias/frontend/EVI-F01A-06-567px.png)

**Evidencia EVI-F01A-07** — A 390 px: Aside en 256 px y `<main>` en 134 px:

![390 px](evidencias/frontend/EVI-F01A-07-390px.png)

**Evidencia EVI-F01A-08** — Pruebas de `App`:

![app.spec.ts](evidencias/frontend/EVI-F01A-08-app-spec.png)

**Evidencia EVI-F01A-09** — Bloque de verificación:

![Verificación](evidencias/frontend/EVI-F01A-09-verificacion.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F01A-01 | `App` declara los tres en `imports` y usa sus etiquetas | EVI-F01A-04 | PASS |
| AC-F01A-02 | Tres carpetas con `.ts`, `.html` y `.css` | EVI-F01A-01, EVI-F01A-09 | PASS |
| AC-F01A-03 | `title` y `{{ title }}` | EVI-F01A-02 | PASS |
| AC-F01A-04 | `grep -c '[{}]'` da 0 en los tres `.css` | EVI-F01A-09 | PASS |
| AC-F01A-05 | `imports: [Header, Aside, Footer]` | EVI-F01A-04 | PASS |
| AC-F01A-06 | Header, `<aside>` con `<app-aside />`, `<main>` y Footer | EVI-F01A-04, EVI-F01A-08 | PASS |
| AC-F01A-07 | `app-ejemplo` no aparece | EVI-F01A-09 | PASS |
| AC-F01A-08 | Medidas de la tabla 1.5 en 1366, 567 y 390 px | EVI-F01A-05 a EVI-F01A-07 | PASS |
| AC-F01A-09 | 0 peticiones `/api` | tabla 1.5 | PASS |
| AC-F01A-10 | Build 0 y 8 pruebas | EVI-F01A-09 | PASS |

Todos los AC pasan: se avanza a ISS-01B.

---

## ISS-01B — Menú PrimeNG y primera interacción

### Narrativa

El esqueleto de ISS-01A era estático. En esta unidad aparece la primera interacción: el Aside recibe un menú real de PrimeNG (`p-panelmenu`) desde su padre, el Header avisa cuando se pulsa su botón de menú y un nuevo componente, `features/construir`, guarda el estado de la pantalla en signals. En escritorio el botón oculta o muestra el Aside; en móvil abre un `p-drawer` que reutiliza el mismo Aside. Elegir una opción solo cambia el título: todavía no hay navegación real ni API. `App` pasa a ser un simple `router-outlet` y la pantalla se carga de forma diferida.

### Objetivo

Pasar el menú al Aside con `input()`, recibir el aviso del Header con `output()`, concentrar el estado en `Construir` (signals y Drawer) y cargar esa pantalla con `loadComponent` desde `App`, de modo que a 1280 px el botón alterne el Aside y a 390 px abra y cierre el Drawer, sin cambiar la URL ni llamar a la API.

### Requisitos

- ISS-01A superado (Header, Aside y Footer en `layout/`).
- `ng serve --host 127.0.0.1` activo.

### Construcción

#### 1.1 Conceptos

| Pieza | Para qué sirve | En este ISS |
|---|---|---|
| `input()` | Dato que el padre le pasa al hijo | `items` del Aside, `appName` del Header |
| `output()` | Aviso que el hijo le manda al padre | `menuRequested`, `navigated`, `logoutRequested` |
| `signal()` | Estado que la vista sigue sola | `sidebarCollapsed`, `mobileOpen`, `title` |
| `[propiedad]` / `(evento)` | Enlazar un dato / escuchar un aviso | `[items]="items"`, `(menuRequested)="onMenuToggle()"` |
| `[(visible)]` | Enlace de ida y vuelta | `p-drawer [(visible)]="mobileOpen"` |
| `MenuItem[]` | Tipo de PrimeNG para las opciones del menú | `label`, `icon`, `command` |

Regla de diseño: Header, Aside y Footer son presentación pura. Solo `Construir` tiene estado.

#### 1.2 Aside recibe el menú con `input()`

`src/app/layout/aside/aside.ts` (`app-aside`):

| Miembro | Tipo | Valor inicial |
|---|---|---|
| `appName` | `input<string>` | `'HornoRaíz'` |
| `items` | `input<MenuItem[]>` | `[]` |
| `showSession` | `input<boolean>` | `false` |
| `username` | `input<string>` | `''` |
| `roleLabel` | `input<string>` | `'Sin rol'` |
| `permissionCount` | `input<number>` | `0` |
| `navigated` | `output<void>` | — |
| `logoutRequested` | `output<void>` | — |

`onNavigationClick(event)` emite `navigated` solo si el clic cae dentro de `a, button, [role="button"]` (`closest`), no en el fondo del menú.

`aside.html`: logo `/brand/hornoraiz-mark.svg` (`alt="Logo de HornoRaíz"`, `h-9 w-9 rounded-lg`), subtítulo «Panel administrativo», y `<nav aria-label="Navegación principal" (click)="onNavigationClick($event)">` con `<p-panelmenu [model]="items()" [multiple]="true" />`. El bloque `@if (showSession())` (usuario, rol, permisos y botón **Cerrar sesión**) queda fuera del DOM hasta ISS-08. `aside.css` sin reglas.

El logo es un SVG propio de 150 × 150 en `public/brand/hornoraiz-mark.svg`: la boca de un horno con un pan y una raíz debajo, sobre un degradado ámbar.

#### 1.3 Header avisa con `output()`

`src/app/layout/header/header.ts` (`app-header`): inputs `appName` (`'HornoRaíz'`), `username`, `initials` (`'IN'`), `roleLabel`, `authEnabled` (`true`), `showSession` (`false`) y `userItems` (`MenuItem[]`); output `menuRequested`.

`header.html`: botón `pButton` con `aria-label="Mostrar u ocultar el menú"` e ícono `pi pi-bars`, que emite `menuRequested` y **no** lleva `lg:hidden` (el botón se ve siempre). Subtítulo «Producción y venta de panadería». A la derecha, tres bloques condicionales que con los valores iniciales no se dibujan: `p-tag` «Fase I · sin auth» si `showSession() && !authEnabled()`, `p-tag` con el rol si hay `username()`, y el avatar (`p-avatar`) con su `p-menu` si `showSession()`.

#### 1.4 `features/construir`: estado y Drawer

```bash
ng generate component features/construir --skip-tests --defaults
```

`src/app/features/construir/construir.ts` (`app-construir`):

- Signals: `sidebarCollapsed` (`false`), `mobileOpen` (`false`), `title` (`'Inicio'`).
- `isDesktop = watchMediaQuery('(min-width: 1024px)')`.
- `items: MenuItem[]` con cinco opciones; cada `command` llama a `seleccionar`:

  | Etiqueta | Ícono |
  |---|---|
  | Inicio | `pi pi-home` |
  | Insumos | `pi pi-box` |
  | Recetas | `pi pi-book` |
  | Productos | `pi pi-shopping-bag` |
  | Ventas | `pi pi-shopping-cart` |

- Sin grupos, sin `routerLink` y sin navegación real: solo cambia el título.
- `onMenuToggle()`: en escritorio alterna `sidebarCollapsed`; en móvil pone `mobileOpen` en `true`.
- `seleccionar(titulo)`: cambia `title` y pone `mobileOpen` en `false`.

`construir.html`:

```html
<div class="flex min-h-screen flex-col …">
  <app-header (menuRequested)="onMenuToggle()" />
  <div class="flex flex-1">
    @if (!sidebarCollapsed()) {
      <aside class="hidden w-72 shrink-0 lg:block">
        <app-aside [items]="items" (navigated)="mobileOpen.set(false)" />
      </aside>
    }
    <main id="contenido" class="min-w-0 flex-1 p-4 sm:p-6">
      <p-card class="block">
        <h1 …>{{ title() }}</h1>
        Bienvenido a HornoRaíz. Elige una opción del menú para explorar la estructura.
        Esta primera pantalla usa datos locales. Los formularios y la conexión con la API Django se incorporan después.
      </p-card>
    </main>
  </div>
  <app-footer />
</div>
<p-drawer [(visible)]="mobileOpen" header="Menú" position="left" styleClass="w-72" …>
  <app-aside [items]="items" (navigated)="mobileOpen.set(false)" />
</p-drawer>
```

`src/app/core/utils/media-query.ts`: `watchMediaQuery(query): Signal<boolean>` crea `window.matchMedia(query)` si existe, actualiza un signal con el evento `change` y quita el listener con `DestroyRef.onDestroy`. Sin `matchMedia` (por ejemplo en jsdom) devuelve `false`.

#### 1.5 `App` con `router-outlet`

- `app.ts`: importa solo `RouterOutlet`; la clase `App` queda vacía.
- `app.html`: solo `<router-outlet />`.
- `app.routes.ts`:

```ts
export const routes: Routes = [
  {
    path: 'construir',
    loadComponent: () => import('./features/construir/construir').then((m) => m.Construir),
  },
  { path: '', pathMatch: 'full', redirectTo: 'construir' },
  { path: '**', redirectTo: 'construir' },
];
```

No hay enlace a `/login`.

#### 1.6 Comprobaciones en el navegador

Recorrido en Chromium sin interfaz contra `http://127.0.0.1:4200/`:

| Comprobación | Esperado | Resultado |
|---|---|---|
| Abrir `/` | Redirige a `/construir` | `127.0.0.1:4200/construir` |
| Opciones del menú | Cinco | Inicio, Insumos, Recetas, Productos, Ventas |
| Aside a 1280 px | 288 px (`w-72`) | 288 px |
| Clic en «Productos» (1280 px) | Cambia el título, la URL no | Título «Productos», URL `/construir` |
| Botón ☰ a 1280 px | Oculta el Aside sin abrir el Drawer | Aside oculto, 0 Drawer |
| Botón ☰ otra vez | Vuelve el Aside | 288 px |
| Teclado | Enter sobre una opción la elige | Foco en «Recetas» + Enter → título «Recetas» |
| A 390 px | Sin Aside | Aside no visible |
| Botón ☰ a 390 px | Abre el Drawer | Drawer abierto con el Aside |
| Elegir «Productos» en el Drawer | Cambia el título y cierra el Drawer | Título «Productos», 0 Drawer |
| Desplazamiento horizontal a 390 px | Ninguno | `scrollWidth` 390 = `clientWidth` 390 |
| Peticiones `/api` | Ninguna | 0 en escritorio y en móvil |

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Opciones del menú | Inicio, Clientes, Tipos de producto, Productos, Ventas | Inicio, Insumos, Recetas, Productos, Ventas | Módulos del negocio de HornoRaíz (no tiene clientes ni tipos de producto). Se conserva «Productos», que la guía usa en la comprobación del Drawer |
| Logo | `/brand/storelab-mark.svg` | `/brand/hornoraiz-mark.svg` (SVG propio, 150 × 150) | Marca propia |
| Textos | «StoreLab», «Gestión de clientes, productos y ventas», «Bienvenido a StoreLab…» | «HornoRaíz», «Producción y venta de panadería», «Bienvenido a HornoRaíz…» | Nombre y negocio propios |
| Aspecto visual | `bg-slate-100` y PanelMenu claro | Fondo crema, Aside y Drawer oscuros; colores del `PanelMenu` y del `Drawer` con tokens `[dt]` | Diseño propio; los `.css` siguen sin reglas |
| Ícono de los botones `pButton` | `icon="pi pi-bars"` | `<i class="pi pi-bars">` dentro del botón | En PrimeNG 22 la directiva `pButton` no tiene la propiedad `icon` (el botón salía vacío) y `pButtonIcon` está marcada como obsoleta |
| Pruebas | 13 pruebas (2 de `App`, 7 de `Construir`, 4 de `Ejemplo`) | No aplica | El proyecto no usa `.spec.ts` |
| Build | 499.68 kB iniciales, `construir` 226.46 kB | 501.02 kB iniciales, `construir` 226.90 kB | Medido en este proyecto |

### Explicación

- **`input()` y `output()`:** el dato baja del padre al hijo (`[items]`) y el aviso sube del hijo al padre (`(menuRequested)`). Así Header y Aside no saben nada del estado: solo dibujan lo que reciben y avisan lo que pasa.
- **Un solo dueño del estado:** `Construir` decide si el Aside se ve, si el Drawer está abierto y qué título mostrar. Si mañana cambia la regla (por ejemplo, recordar el Aside oculto), se toca un solo archivo.
- **`watchMediaQuery`:** convierte una media query en un signal; el mismo botón hace dos cosas distintas según el ancho, sin duplicar el Header.
- **Drawer que reutiliza el Aside:** en móvil no hay espacio para una columna fija; el Drawer muestra el mismo componente, con el mismo menú y el mismo aviso `navigated` que lo cierra.
- **`[(visible)]`:** el Drawer actualiza `mobileOpen` cuando el usuario lo cierra con la ✕ o tocando fuera, y `Construir` lo abre o cierra cambiando el mismo signal.
- **`loadComponent`:** `Construir` y lo que usa (`p-card`, `p-drawer`, `p-panelmenu`) viajan en una *chunk* aparte de 226.90 kB que se descarga al entrar a `/construir`.
- **Tokens `[dt]`:** PrimeNG 22 permite cambiar los colores de un componente desde la plantilla con sus *design tokens*, sin CSS ni `::ng-deep`.

### Criterios de aceptación

- **AC-F01B-01:** el Aside declara `items = input<MenuItem[]>([])` y la plantilla usa `[model]="items()"`.
- **AC-F01B-02:** el botón de menú del Header está siempre visible (sin `lg:hidden`) y emite `menuRequested`.
- **AC-F01B-03:** `Construir` tiene los signals, el menú de cinco opciones y un Drawer que reutiliza el Aside.
- **AC-F01B-04:** `app.html` solo tiene `<router-outlet />` y la ruta usa `loadComponent`.
- **AC-F01B-05:** a 1280 px el botón alterna el Aside; a 390 px abre y cierra el Drawer; la URL no cambia; 0 peticiones `/api`.
- **AC-F01B-06:** `ng build` termina con código 0 y los `.css` no tienen reglas.

### Verificación

```bash
ng build
grep -n "input<MenuItem\[\]>" src/app/layout/aside/aside.ts
grep -n "menuRequested" src/app/layout/header/header.ts
grep -rn "lg:hidden" src/app/layout/header/header.html || echo "sin lg:hidden: correcto"
grep -n "signal(" src/app/features/construir/construir.ts
grep -n "app-header\|app-aside\|app-footer\|p-drawer" src/app/features/construir/construir.html
grep -n "RouterOutlet" src/app/app.ts
grep -n "loadComponent" src/app/app.routes.ts
for f in src/app/layout/*/*.css src/app/features/construir/*.css; do
  grep -q '[{}]' "$f" && echo "REGLAS EN $f"
done
```

`npm test -- --watch=false` no se ejecuta: el proyecto no usa `.spec.ts`.

Resultado: build con código 0 (**501.02 kB** iniciales y *chunk* diferida `construir` de **226.90 kB**); cada `grep` encuentra lo esperado; «sin lg:hidden: correcto»; el bucle de `.css` no imprime nada (ninguno tiene reglas).

**Evidencia EVI-F01B-01** — Generación de `features/construir`:

![Generar construir](evidencias/frontend/EVI-F01B-01-generar-construir.png)

**Evidencia EVI-F01B-02** — `aside.ts` (inputs, outputs, `onNavigationClick`) y `aside.html` (`p-panelmenu`):

![Aside](evidencias/frontend/EVI-F01B-02-aside.png)

**Evidencia EVI-F01B-03** — `header.ts` (`menuRequested`) y `header.html` (botón siempre visible):

![Header](evidencias/frontend/EVI-F01B-03-header.png)

**Evidencia EVI-F01B-04** — `construir.ts` (signals y menú) y `construir.html` (layout y Drawer):

![Construir](evidencias/frontend/EVI-F01B-04-construir.png)

**Evidencia EVI-F01B-05** — `/` redirige a `/construir`; Aside de 288 px con las cinco opciones (1280 px):

![Escritorio](evidencias/frontend/EVI-F01B-05-escritorio.png)

**Evidencia EVI-F01B-06** — Tras elegir «Productos» y pulsar ☰: título cambiado, Aside oculto, sin Drawer y la URL igual:

![Aside oculto](evidencias/frontend/EVI-F01B-06-escritorio-oculto.png)

**Evidencia EVI-F01B-07** — A 390 px, sin Aside:

![Móvil](evidencias/frontend/EVI-F01B-07-movil.png)

**Evidencia EVI-F01B-08** — A 390 px, el botón abre el Drawer con el mismo Aside:

![Drawer](evidencias/frontend/EVI-F01B-08-movil-drawer.png)

**Evidencia EVI-F01B-09** — Elegir «Productos» cambia el título y cierra el Drawer:

![Productos en móvil](evidencias/frontend/EVI-F01B-09-movil-productos.png)

**Evidencia EVI-F01B-10** — `media-query.ts` y `app.routes.ts` con `loadComponent`:

![media-query y rutas](evidencias/frontend/EVI-F01B-10-media-query-y-rutas.png)

**Evidencia EVI-F01B-11** — `app.ts` y `app.html` con solo `<router-outlet />`:

![App](evidencias/frontend/EVI-F01B-11-app.png)

**Evidencia EVI-F01B-12** — Bloque de verificación:

![Verificación](evidencias/frontend/EVI-F01B-12-verificacion.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F01B-01 | `input<MenuItem[]>([])` y `[model]="items()"` | EVI-F01B-02, EVI-F01B-12 | PASS |
| AC-F01B-02 | Botón sin `lg:hidden` que emite `menuRequested` | EVI-F01B-03, EVI-F01B-12 | PASS |
| AC-F01B-03 | Signals, cinco opciones y Drawer con el Aside | EVI-F01B-04, EVI-F01B-08 | PASS |
| AC-F01B-04 | `app.html` solo con outlet; `loadComponent` | EVI-F01B-10, EVI-F01B-11 | PASS |
| AC-F01B-05 | 1280 px alterna, 390 px abre y cierra, URL fija, 0 `/api` | EVI-F01B-05 a EVI-F01B-09, tabla 1.6 | PASS |
| AC-F01B-06 | Build 0 (501.02 kB) y `.css` sin reglas | EVI-F01B-12 | PASS |
| Pruebas | 13 pruebas de la guía | — | NO APLICA (sin `.spec.ts`) |

Todos los AC pasan: se avanza a ISS-02.

---

## ISS-02 — Núcleo: environment, modelos, servicios y layout

### Narrativa

Hasta ISS-01B el frontend solo tenía pantallas con datos locales. En esta unidad se construye la capa que lo conecta con el backend Django, aunque todavía sin llamadas desde las pantallas: una sola URL base en `environment`, modelos que copian el contrato real de HornoRaíz, un servicio por entidad, un servicio de avisos, dos utilidades (mensajes de error y filtro de tablas), tres componentes visuales compartidos y la cáscara `Shell` con las seis rutas de Fase I. Cada ruta muestra por ahora una pantalla «en construcción» que los siguientes ISS reemplazan una por una.

### Objetivo

Dejar listos `environment` (URL sin barra final y licencia de PrimeUI), los siete modelos, los cinco servicios de API, `NotificationService`, `toApiMessage`, `filterRows`, `StatusTag`, `PageHeader`, `EmptyState` y `Shell` con las rutas de Fase I cargadas de forma diferida, con el build en verde y sin peticiones `/api` desde el menú.

### Requisitos

- ISS-01B superado.
- Backend HornoRaíz en `http://localhost:8010/api` (ISS-00) para comprobar el contrato.

### Construcción

#### 02.1 `environment`: una sola URL

```bash
ng generate environments
```

```ts
// src/environments/environment.ts (development: igual con production: false)
export const environment = {
  production: true,
  appName: 'HornoRaíz',
  apiUrl: 'http://localhost:8010/api', // sin barra final
  primeUiLicense: 'eyJpZCI6ImI0MTMz…', // clave Community de PrimeUI (completa en el archivo)
};
```

La guía deja `primeUiLicense: ''` («deja el aviso en consola; la app funciona»). HornoRaíz usa su propia clave **Community** de PrimeUI, sacada en PrimeStore (*My account → PrimeUI*, licencia Community tipo `dev`, válida hasta el 4 de noviembre de 2027). Con ella desaparecen el aviso `[PrimeUI] PrimeUI license is not configured.` y la banda *Invalid PrimeUI License* que se veían desde ISS-01A. PrimeNG la valida sin conexión, en el navegador.

`ng generate environments` agregó en `angular.json` (`configurations.development`) el `fileReplacements` que cambia `environment.ts` por `environment.development.ts`; esa configuración ya tenía `optimization: false` y `sourceMap: true`. Los dos `apiUrl` coinciden. Sin barra final porque cada servicio agrega `/recurso/`: con `/api/` saldría `/api//catalog/…` y Django respondería 404.

#### 02.2 Modelos (`src/app/core/models/`)

```bash
ng generate interface core/models/api --type=model --defaults
ng generate interface core/models/supply --type=model --defaults
ng generate interface core/models/recipe --type=model --defaults
ng generate interface core/models/product --type=model --defaults
ng generate interface core/models/sale --type=model --defaults
ng generate interface core/models/sale-detail --type=model --defaults
ng generate interface core/models/auth --type=model --defaults
```

| Archivo | Contenido (campos del serializer de Django, en camelCase) |
|---|---|
| `api.model.ts` | `Status` (`'active' \| 'inactive'`), `ActiveFlag` (`boolean`), `Money` (`string`), `HttpMethod`, `Timestamps` (`createdAt?`, `updatedAt?`), `ApiError` (`detail?`) y `toNumber(value)` (0 si no es finito) |
| `supply.model.ts` | `Supply`: `id`, `code`, `name`, `unitOfMeasure`, `minStock: Money`, `status: ActiveFlag`; `SupplyPayload` sin `id` ni `status` |
| `recipe.model.ts` | `Recipe` (extiende `Timestamps`): `id`, `product`, `productName?` (solo lectura), `name`, `description \| null`, `status`; `RecipePayload` |
| `product.model.ts` | `Product`: `id`, `sku`, `name`, `description \| null`, `price: Money`, `status`; `ProductPayload` |
| `sale-detail.model.ts` | `SaleDetail`: `id`, `sale`, `product`, `productName?`, `quantity`, `unitPrice: Money`, `total: Money`, `notes`; `SaleItemInput` (`productId`, `quantity`) |
| `sale.model.ts` | `Sale`: `id`, `clientId \| null`, `date`, `subtotal`, `taxes`, `total` (`Money`), `status` (`'paid' \| 'cancelled'`), `details?`; `SaleCreatePayload` (`clientId?`, `saleDate`, `taxes?`, `items`) |
| `auth.model.ts` | `User` (`id`, `username`, `email`, `firstName`, `lastName`, `status`), `SessionTokens` (`access`, `refresh`, `tokenType: 'Bearer'`, `accessExpiresIn`) y `EffectivePermission` (`method`, `path`, `roleId`, `roleName`); se usa en ISS-08 |

Importes y fechas son `string`, como llegan de la API (ISS-00, 0.7).

#### 02.3 Servicios por entidad (`src/app/features/*/`)

```bash
ng generate service features/supplies/supply-api --skip-tests --defaults
ng generate service features/recipes/recipe-api --skip-tests --defaults
ng generate service features/products/product-api --skip-tests --defaults
ng generate service features/sales/sale-api --skip-tests --defaults
ng generate service features/sale-details/sale-detail-api --skip-tests --defaults
```

Cada servicio inyecta `HttpClient` y define `base` una sola vez, sin barra final; cada método agrega `/…/`.

| Servicio | `base` | Métodos |
|---|---|---|
| `SupplyApi` | `${apiUrl}/catalog/supplies` | `list()`, `get(id)`, `create(payload)` (envía `status: true`), `update(id, cambios)` con PATCH, `remove(id)` con DELETE |
| `RecipeApi` | `${apiUrl}/catalog/recipes` | `list()`, `get`, `create`, `update` (PATCH), `remove` |
| `ProductApi` | `${apiUrl}/catalog/products` | `list()`, **`available()`** → `/catalog/products/available/`, `get`, `create`, `update`, `remove` |
| `SaleApi` | `${apiUrl}/sale/sales` | `list()`, `get(id)`, `create(payload)` (POST), **`voidSale(id)`** (DELETE: anula, `status: 'cancelled'`). Sin `update` ni `remove`: el contrato no publica PUT ni PATCH para ventas |
| `SaleDetailApi` | — (usa `SaleApi`) | Solo lectura: `list()` aplana los `details` de todas las ventas; `bySale(saleId)` devuelve los de una venta. No existe `/sale-details/` |

`app.config.ts` agrega `provideHttpClient()` (sin interceptores) y enlaza la licencia: `providePrimeNG({ …, license: environment.primeUiLicense })`.

#### 02.4 `NotificationService` (`core/services/notification.ts`)

```bash
ng generate service core/services/notification --skip-tests --defaults
```

Envuelve `MessageService` con `success` (3000 ms), `info` (4000 ms), `warn` (4500 ms, para bajas lógicas) y `error` (6000 ms). El `<p-toast />` se monta una sola vez, en `Shell`.

#### 02.5 `toApiMessage` (`core/utils/api-message.ts`)

`toApiMessage(error: unknown): string` resuelve en este orden:

1. No es `HttpErrorResponse`: el mensaje del `Error` o «Error inesperado.».
2. Estado 0 (red o CORS): «No se pudo conectar con Django en el puerto 8010 (red o CORS).».
3. El cuerpo trae `detail` de texto: lo devuelve (por ejemplo, el 403 del RBAC).
4. Errores por campo: `campo: mensaje` (por ejemplo, `code: Ya existe insumo con este code.`).
5. Si no, un texto de respaldo para 400, 401, 403, 404 y 409.

#### 02.6 `filterRows` (`core/utils/filter-rows.ts`)

`filterRows<T>(rows, query, pick)`: quita espacios y pasa el término a minúsculas; si queda vacío devuelve una copia; si no, deja las filas cuyos campos elegidos por `pick` contienen el término. No usa el DOM ni muta `rows`. Se usará en `[value]` de `p-table`, porque PrimeNG 22 no trae `globalFilter`.

#### 02.7 Rutas y layout

```bash
ng generate component features/placeholder --skip-tests --defaults
ng generate component layout/shell --skip-tests --defaults
```

- `app.html`: solo `<router-outlet />`.
- `Placeholder`: `PageHeader` con el nombre de la sección (sale del `title` de la ruta), `p-tag` «Fase I» y un `p-card` con `EmptyState` «Pantalla en construcción».
- `Shell` (`layout/shell`): la misma estructura de `Construir` (Header, Aside de 288 px, Footer y Drawer en móvil), pero con `<router-outlet />` en `<main>`, el `<p-toast />` de la aplicación y un menú con `routerLink` a las seis rutas.
- `app.routes.ts`:

```ts
export const routes: Routes = [
  { path: 'construir', loadComponent: () => import('./features/construir/construir').then((m) => m.Construir) },
  {
    path: '',
    loadComponent: () => import('./layout/shell/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'insumos' },
      { path: 'insumos', title: 'Insumos · HornoRaíz', loadComponent: placeholder },
      { path: 'recetas', title: 'Recetas · HornoRaíz', loadComponent: placeholder },
      { path: 'productos', title: 'Productos · HornoRaíz', loadComponent: placeholder },
      { path: 'ventas', title: 'Ventas · HornoRaíz', loadComponent: placeholder },
      { path: 'detalle-ventas', title: 'Detalle de ventas · HornoRaíz', loadComponent: placeholder },
      { path: 'dashboard', title: 'Dashboard · HornoRaíz', loadComponent: placeholder },
    ],
  },
  { path: '**', redirectTo: 'construir' },
];
```

Cada ISS reemplaza solo su línea: `insumos` en ISS-03, `recetas` en ISS-04, y así sucesivamente.

#### 02.8 Componentes compartidos (`src/app/shared/ui/`)

```bash
ng generate component shared/ui/status-tag --skip-tests --defaults
ng generate component shared/ui/page-header --skip-tests --defaults
ng generate component shared/ui/empty-state --skip-tests --defaults
```

- `StatusTag` (`app-status-tag`): `input.required<Status | ActiveFlag>()`; `label` («Activo» / «Inactivo») y `severity` (`success` / `danger`) con `computed()`, en un `p-tag`. Acepta los dos estados del backend: booleano (catálogo) y `'active'`/`'inactive'` (RBAC).
- `PageHeader` (`app-page-header`): `title` (`input.required`), `subtitle` (`input`, vacío por defecto) y `<ng-content />` para las acciones.
- `EmptyState` (`app-empty-state`): `icon` (`'pi pi-inbox'` por defecto), `title` (`input.required`) y `message`.

Son standalone, no inyectan servicios ni llaman a la API, y sus `.css` no tienen reglas.

#### 02.9 Arranque y recorrido

| Comprobación | Resultado |
|---|---|
| `ng build` | Código 0; `Initial total` 522.73 kB; *chunks* `shell` 49.70 kB, `construir` 2.95 kB, `placeholder` 2.73 kB |
| `/` | Entra a `Shell` y redirige a `/insumos` (título «Insumos · HornoRaíz») |
| Clic en «Recetas» | `/recetas`, título «Recetas · HornoRaíz», opción resaltada en el menú |
| Menú | Insumos, Recetas, Productos, Ventas, Detalle de ventas, Dashboard |
| `/construir` | Prototipo de ISS-01B, sin `app-shell` |
| A 400 px | Sin Aside; el botón abre el Drawer; «Ventas» navega a `/ventas` y lo cierra; sin desplazamiento horizontal |
| Peticiones `/api` desde el menú | Ninguna |

#### Diagrama: pantalla → servicio → API

```mermaid
flowchart LR
  P["Pantalla<br/>(features/supplies/…)"] -->|"supplyApi.list()"| S["SupplyApi<br/>base = apiUrl + '/catalog/supplies'"]
  S -->|"GET /api/catalog/supplies/"| D["Django REST<br/>JSON camelCase"]
  D -->|"[ {...}, {...} ] arreglo plano"| S
  S -->|"Observable&lt;Supply[]&gt;<br/>(sin desenvolver: no hay results)"| P
  SD["SaleDetailApi"] -->|"saleApi.list()"| SA["SaleApi"]
  SA -->|"GET /api/sale/sales/"| D
  SD -.->|"aplana sale.details<br/>(punto donde se desenvuelve)"| P
```

La lista llega como arreglo plano, así que los servicios la pasan tal cual. El único punto donde se transforma la respuesta es `SaleDetailApi`, que saca las líneas de dentro de cada venta.

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| `apiUrl` | `http://localhost:8000/api` | `http://localhost:8010/api` | Puerto de ISS-00 |
| Modelos | `api`, `client`, `product-type`, `product`, `sale`, `product-sale`, `auth` | `api`, `supply`, `recipe`, `product`, `sale`, `sale-detail`, `auth` | Entidades del backend HornoRaíz; insumos ocupan el lugar de clientes y recetas el de tipos de producto, como en el menú de ISS-01B |
| Estado | `Status` `'active'/'inactive'` en todo | Booleano en catálogo (`ActiveFlag`) y `'active'/'inactive'` en usuarios; ventas `'paid'/'cancelled'` | Así lo guarda el backend |
| Campos | `brand`, `minStock`, `quantity`, `productTypeId`, `tax`, `discounts`, `lineTotal`, `avatar` | `sku`, `description`, `taxes`, `total`, `notes`, `firstName`, `lastName`… | Serializers de HornoRaíz |
| Servicios | `ClientApi`, `ProductTypeApi`, `ProductApi`, `SaleApi`, `ProductSaleApi` | `SupplyApi`, `RecipeApi`, `ProductApi`, `SaleApi`, `SaleDetailApi` | Ídem |
| Baja | `remove` = baja lógica (204) | `SupplyApi.remove` = DELETE físico; `status` se cambia con `update` | El `ModelViewSet` de catálogo borra la fila |
| Filtro por estado | `list(status?)` en tipos de producto | `list()` sin parámetro | El backend de catálogo no filtra por `?status=` |
| Rutas | `clientes`, `tipos-producto`, …, título «· StoreLab» | `insumos`, `recetas`, …, título «· HornoRaíz» | Ídem |
| `StatusTag` | `input.required<Status>()` | `input.required<Status \| ActiveFlag>()` | Dos formas de estado en el backend |
| Prueba de `ClientApi` | `client-api.spec.ts` | No aplica | El proyecto no usa `.spec.ts` |
| `curl` del contrato | Sin token (`API_ACCESS=open`) | Con el token de `demo_front` | El backend siempre exige JWT (ISS-00) |
| Aspecto visual | El del curso | `PageHeader`, `EmptyState` y `StatusTag` con la paleta de HornoRaíz | Diseño propio |
| Licencia de PrimeUI | `primeUiLicense: ''` (queda el aviso) | Clave Community propia en los dos `environment` | Quitar el aviso y la banda de licencia |

### Explicación

- **Una sola URL:** si cambia el puerto o el servidor, se toca `environment` y nada más; por eso la verificación busca que `localhost:8010` no aparezca en `src/app`.
- **Modelos = contrato:** las interfaces repiten los nombres que devuelve Django (camelCase), así el compilador avisa si una pantalla usa un campo que la API no manda.
- **Importes como texto:** `Money = string` conserva los dos decimales; `toNumber` se usa solo para calcular.
- **Un servicio por entidad:** las pantallas no arman URLs ni conocen `HttpClient`; si una ruta cambia, se corrige en un archivo.
- **`SaleDetailApi` sin endpoint propio:** como las líneas vienen dentro de cada venta, el servicio las saca de ahí y la pantalla de ISS-07 no necesita saberlo.
- **`toApiMessage` y `NotificationService`:** todas las pantallas mostrarán los errores igual (mismo texto, misma duración), y los mensajes del backend (403 del RBAC, código repetido) llegan tal cual al usuario.
- **`Shell` y `loadComponent`:** la cáscara se descarga una vez (`shell`, 49.70 kB) y cada pantalla viaja en su propia *chunk*.

### Criterios de aceptación

- **AC-F02-01:** `apiUrl` sin barra final y `fileReplacements` activo.
- **AC-F02-02:** siete modelos en camelCase con importes `string`.
- **AC-F02-03:** `Product` incluye los campos del contrato (`sku`, `name`, `description`, `price`, `status`).
- **AC-F02-04:** `Sale.details` y línea con `unitPrice` y `total`.
- **AC-F02-05:** los servicios construyen las URL desde `base`.
- **AC-F02-06:** `list()` recibe un arreglo plano.
- **AC-F02-07:** `available()` y `voidSale()` con las rutas correctas.
- **AC-F02-08:** `toApiMessage` cubre los casos de 02.5.
- **AC-F02-09:** `filterRows` no muta la entrada.
- **AC-F02-10:** `NotificationService` expone cuatro severidades.
- **AC-F02-11:** `Shell` con seis rutas hijas de Fase I.
- **AC-F02-12:** `ng build` con código 0.
- **AC-F02-13:** tres componentes compartidos standalone.

### Verificación

```bash
ng build
TOKEN=$(curl -s -X POST http://localhost:8010/api/auth/login/ -H "Content-Type: application/json" \
  -d '{"username":"demo_front","password":"…"}' | python3 -c 'import json,sys; print(json.load(sys.stdin)["access"])')
curl -s http://localhost:8010/api/catalog/supplies/ -H "Authorization: Bearer $TOKEN" | head -c 300
grep -rn "localhost:8010" src/app || echo "el host solo está en environment: correcto"
grep -n "apiUrl" src/environments/*.ts
```

`ng test --watch=false` no se ejecuta: el proyecto no usa `.spec.ts`.

Resultado: build con código 0 y *chunk* `shell`; `GET /api/catalog/supplies/` devuelve un arreglo plano (`[{"id":1,"code":"INS-001",…,"minStock":"5.00","status":true}, …]`); el host no aparece en `src/app`; los dos `environment` tienen el mismo `apiUrl`.

**Evidencia EVI-F02-01** — `ng generate environments`:

![Generar environments](evidencias/frontend/EVI-F02-01-generar-environments.png)

**Evidencia EVI-F02-02** — `environment.ts` y `environment.development.ts`:

![Environments](evidencias/frontend/EVI-F02-02-environments.png)

**Evidencia EVI-F02-03** — Generación de los siete modelos:

![Generar modelos](evidencias/frontend/EVI-F02-03-generar-modelos.png)

**Evidencia EVI-F02-04** — `api.model.ts` y `product.model.ts`:

![api y product](evidencias/frontend/EVI-F02-04-api-y-product-model.png)

**Evidencia EVI-F02-05** — `sale.model.ts` y `sale-detail.model.ts`:

![Modelos de venta](evidencias/frontend/EVI-F02-05-sale-models.png)

**Evidencia EVI-F02-06** — Generación de los cinco servicios:

![Generar servicios](evidencias/frontend/EVI-F02-06-generar-servicios.png)

**Evidencia EVI-F02-07** — `SupplyApi` y `SaleApi` (`base` sin barra final, `voidSale`):

![SupplyApi y SaleApi](evidencias/frontend/EVI-F02-07-supply-y-sale-api.png)

**Evidencia EVI-F02-08** — `/` entra a `Shell` y redirige a `/insumos`:

![Shell en insumos](evidencias/frontend/EVI-F02-08-insumos-shell.png)

**Evidencia EVI-F02-09** — `/recetas` con la misma cáscara, título «Recetas · HornoRaíz» y la opción resaltada:

![Recetas](evidencias/frontend/EVI-F02-09-recetas.png)

**Evidencia EVI-F02-10** — A 400 px, el botón abre el Drawer con las seis rutas:

![Drawer móvil](evidencias/frontend/EVI-F02-10-movil-drawer.png)

**Evidencia EVI-F02-11** — `NotificationService` y `toApiMessage`:

![Avisos y mensajes](evidencias/frontend/EVI-F02-11-notification-y-api-message.png)

**Evidencia EVI-F02-12** — `filterRows` y `app.config.ts` con `provideHttpClient()` y la licencia:

![filterRows y app.config](evidencias/frontend/EVI-F02-12-filter-rows-y-app-config.png)

**Evidencia EVI-F02-13** — Generación de `NotificationService`, `Placeholder`, `Shell` y los tres componentes compartidos:

![Generar Shell y UI](evidencias/frontend/EVI-F02-13-generar-shell-y-ui.png)

**Evidencia EVI-F02-14** — `StatusTag` y `EmptyState`:

![Componentes compartidos](evidencias/frontend/EVI-F02-14-status-tag-y-empty-state.png)

**Evidencia EVI-F02-15** — `Shell` con `<router-outlet />` y el menú con `routerLink`:

![Shell](evidencias/frontend/EVI-F02-15-shell.png)

**Evidencia EVI-F02-16** — `app.routes.ts` con las rutas de Fase I y `Placeholder`:

![Rutas](evidencias/frontend/EVI-F02-16-rutas-y-placeholder.png)

**Evidencia EVI-F02-17** — Bloque de verificación:

![Verificación](evidencias/frontend/EVI-F02-17-verificacion.png)

**Evidencia EVI-F02-18** — Clave Community de PrimeUI en `environment.ts` y `environment.development.ts`:

![Licencia PrimeUI](evidencias/frontend/EVI-F02-18-licencia-primeui.png)

**Evidencia EVI-F02-19** — Con la clave, la app ya no muestra la banda *Invalid PrimeUI License* ni el aviso de licencia en consola:

![Sin banda de licencia](evidencias/frontend/EVI-F02-19-sin-banda-licencia.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F02-01 | `apiUrl` sin barra final; `fileReplacements` | EVI-F02-01, EVI-F02-02, EVI-F02-17 | PASS |
| AC-F02-02 | Siete modelos, importes `string` | EVI-F02-03 a EVI-F02-05 | PASS |
| AC-F02-03 | Campos de `Product` | EVI-F02-04 | PASS |
| AC-F02-04 | `Sale.details`, `unitPrice` y `total` | EVI-F02-05 | PASS |
| AC-F02-05 | URL desde `base` | EVI-F02-07 | PASS |
| AC-F02-06 | Arreglo plano (con `curl`) | EVI-F02-17 | PASS |
| AC-F02-07 | `available()` y `voidSale()` | EVI-F02-07, 02.3 | PASS |
| AC-F02-08 | Cinco casos de `toApiMessage` | EVI-F02-11 | PASS |
| AC-F02-09 | `filterRows` devuelve copia y no muta | EVI-F02-12 | PASS |
| AC-F02-10 | Cuatro severidades | EVI-F02-11 | PASS |
| AC-F02-11 | Seis rutas hijas en `Shell` | EVI-F02-08 a EVI-F02-10, EVI-F02-16 | PASS |
| AC-F02-12 | `ng build` código 0 | EVI-F02-17 | PASS |
| AC-F02-13 | Tres componentes standalone | EVI-F02-13, EVI-F02-14 | PASS |
| Prueba de `ClientApi` | `ng test` | — | NO APLICA (sin `.spec.ts`) |

Todos los AC pasan: se avanza a ISS-03.

---

## ISS-03 — CRUD de insumos (CRUD de clientes en la guía)

### Narrativa

Es la primera pantalla real de Fase I: lista los insumos que devuelve Django, los filtra en el navegador, permite crear y editar en un diálogo y darlos de baja con confirmación. La guía hace este CRUD sobre clientes; en HornoRaíz lo ocupan los insumos, como se decidió en el menú de ISS-01B y en los modelos de ISS-02. Como el backend de HornoRaíz exige JWT en todas las rutas de negocio y el login real llega en ISS-08, en esta unidad se agrega un **login automático de desarrollo** para que la pantalla funcione con datos reales.

### Objetivo

Construir `SupplyList` (tabla, buscador local, contador, estados de carga, error y vacío) y `SupplyForm` (formulario reactivo en `p-dialog`) sobre `SupplyApi`, con alta por POST, edición por PATCH sin `status` y baja lógica con confirmación, comprobando cada petición contra el backend.

### Requisitos

- ISS-02 superado (`SupplyApi`, `NotificationService`, `toApiMessage`, `filterRows`, `Shell`).
- Backend en `http://localhost:8010/api` y el usuario `demo_front` con el rol `inventario` (GET, POST, PATCH y DELETE de insumos).

### Construcción

#### 03.1 Generar componentes

```bash
ng generate component features/supplies/supply-list --skip-tests --defaults
ng generate component features/supplies/supply-form --skip-tests --defaults
```

Standalone y con sus `.css` sin reglas.

#### 03.2 Recorrido por incrementos

| Inc. | Cambio | Verificación |
|---|---|---|
| 1-2 | `p-table` con `#header`, `#body`, `#emptymessage` | Filas con cabecera |
| 3 | `SupplyApi.list()` en el constructor | Network: `GET /api/catalog/supplies/`; carga y error |
| 4 | `filter` + `filterRows` en un `computed` | Escribir no genera peticiones |
| 5 | Formulario reactivo dentro de `p-dialog` | Guardar vacío no envía |
| 6 | `POST` cuando `editing()` es `null` | 201, el diálogo se cierra, la tabla recarga |
| 7 | `PATCH` con el insumo en edición | 200 sin `status` |
| 8 | Confirmación y baja | Fila «Inactivo» |

#### 03.3 Modelo, servicio y acceso a la API

`Supply` y `SupplyPayload` vienen de ISS-02 (`code`, `name`, `unitOfMeasure`, `minStock`, `status`). `SupplyApi` es el único archivo que conoce la ruta:

| Método | Verbo y ruta | Notas |
|---|---|---|
| `list()` | GET `/catalog/supplies/` | Arreglo plano |
| `create(payload)` | POST `/catalog/supplies/` | Alta con `status: true` |
| `update(id, payload)` | PATCH `/catalog/supplies/{id}/` | Sin `status` |
| `remove(id)` | PATCH `/catalog/supplies/{id}/` con `{ "status": false }` | **Baja lógica** (ver Adaptaciones) |

**Login automático de desarrollo (Fase I):**

```bash
ng generate service core/auth/dev-auth --skip-tests --defaults
ng generate interceptor core/interceptors/dev-auth --skip-tests --defaults
```

- `core/auth/dev-auth.ts` — `DevAuth.ensureToken()`: si no hay token, hace `POST /api/auth/login/` con el usuario de desarrollo y guarda el `access` en memoria (no en `localStorage`). Si llegan varias peticiones a la vez, comparten un solo login (`shareReplay`).
- `core/interceptors/dev-auth-interceptor.ts` — `devAuthInterceptor`: agrega `Authorization: Bearer <access>` a las peticiones a `environment.apiUrl` (menos `/auth/`). Ante un 401 (access vencido) olvida el token, inicia sesión otra vez y reintenta **una** vez.
- `app.config.ts`: `provideHttpClient(withInterceptors([devAuthInterceptor]))`.
- `src/environments/dev-credentials.ts` (usuario y contraseña) está en `.gitignore`; en el repositorio va `dev-credentials.example.ts` con una contraseña de ejemplo. Quien clone el proyecto copia el ejemplo y pone un usuario del backend con rol.

ISS-08 reemplaza esta pieza por el login real (pantalla, sesión y refresh).

#### 03.4 Filtro local

`visibleRows = computed(() => filterRows(rows(), filter(), (s) => [s.name, s.code, s.unitOfMeasure]))` (de ISS-02). Buscar no hace peticiones.

#### 03.5 `supply-list.ts` (estado y lógica)

| Signal | Valor inicial | Uso |
|---|---|---|
| `rows` | `[]` | Datos del backend |
| `loading` | `true` | Carga de la tabla |
| `saving` | `false` | Botón Guardar |
| `error` | `null` | Mensaje de carga |
| `filter` | `''` | Texto del buscador |
| `dialogVisible` | `false` | Diálogo |
| `editing` | `null` | Insumo en edición; decide POST o PATCH |
| `resetKey` | `0` | Reinicia el formulario al abrir el diálogo |
| `visibleRows` (`computed`) | — | `filterRows` por nombre, código y unidad |

- `load()`: `loading` y limpia `error`; éxito → filas; error → `rows = []` y `error = toApiMessage(err)`.
- `openCreate()` / `openEdit(supply)`: fijan `editing`, incrementan `resetKey` y abren el diálogo.
- `save(payload)`: con `editing` → `update` (PATCH); sin él → `create` (POST). Éxito: cierra, avisa y `load()`. Error: avisa y **no** cierra.
- `remove(supply)`: confirmación y `remove` (PATCH `status: false`). Éxito: aviso y `load()`. Error: aviso de error.

#### 03.6 Plantilla de la lista (`supply-list.html`)

- `app-page-header`: «Insumos», «La baja es lógica: el insumo queda inactivo.», `p-tag` con `rows().length` + « registros» (cuenta el total, no el filtrado) y botón «Nuevo insumo» (`pi pi-plus`).
- `p-message` de error solo si `error()`.
- `p-table`: `[value]="visibleRows()"`, `[loading]="loading()"`, `dataKey="id"`, `min-w-3xl`, paginador de 10 solo si hay más de 10 filas.
  - Caption: buscador con `aria-label="Buscar insumos"` y «Buscar por nombre, código o unidad…».
  - Columnas: «Nombre» (ordenable; nombre, código y `#id`), «Medida» (ordenable; unidad y stock mínimo), «Estado» (`app-status-tag`), «Acciones» (`w-32`, a la derecha).
  - Editar: `pi pi-pencil`, `aria-label="Editar insumo"`, tooltip «Editar». Baja: `pi pi-trash`, `aria-label="Dar de baja al insumo"`, tooltip «Dar de baja», deshabilitado si el insumo ya está inactivo.
  - Vacío: con filtro «Sin coincidencias» / «Ningún insumo coincide. Borra el filtro para ver todos.»; sin filtro «Sin insumos» / «Crea el primero con «Nuevo insumo».».
- `p-dialog` «Nuevo insumo» o «Editar insumo», modal, no arrastrable ni redimensionable, `max-w-2xl`, con `app-supply-form`.
- Plantillas con variables (`#header`, `#body`, `#caption`, `#emptymessage`), no `pTemplate`.

#### 03.7 `supply-form.ts`

- Entradas `supply` (`null`), `resetKey` (`0`), `saving` (`false`); salidas `saved` (`SupplyPayload`) y `cancelled`.
- Formulario reactivo con `NonNullableFormBuilder`; un `effect()` lo reinicia cuando cambian `supply()` o `resetKey()`.
- `submit()`: si es inválido marca todo como tocado y no emite; si es válido emite con `trim()` y el stock mínimo como texto con dos decimales (`"250.00"`).

| Campo | Reglas (las del serializer de Django) |
|---|---|
| `code` | obligatorio, máx. 50 |
| `name` | obligatorio, mín. 2, máx. 100 |
| `unitOfMeasure` | obligatorio, máx. 30 |
| `minStock` | obligatorio, mínimo 0 (`p-inputnumber`, 2 decimales) |

#### 03.8 Plantilla del formulario

Campos «Código *» (`INS-010`), «Nombre *» (`Harina de trigo`), «Unidad de medida *» (`kg`) y «Stock mínimo *». Mensajes: «El código es obligatorio (máximo 50 caracteres).», «El nombre es obligatorio y debe tener al menos 2 caracteres.», «La unidad es obligatoria (máximo 30 caracteres).», «El stock mínimo es obligatorio y no puede ser negativo.». Botones «Cancelar» (secundario, contorneado) y «Guardar» (submit, con `loading`).

#### 03.9 Ruta, menú, confirmación y avisos

- `app.routes.ts`: la hija `insumos` del Shell (título «Insumos · HornoRaíz») carga `SupplyList` con `loadComponent` y reemplaza al `Placeholder`. El menú ya tenía «Insumos» (`pi pi-box`, `/insumos`).
- `<p-confirmdialog />` se agrega al Shell, junto al `<p-toast />` de ISS-02.
- Confirmación: cabecera «Dar de baja», «¿Dar de baja a {nombre}? Dejará de usarse y su historial se conserva.», botones «Dar de baja» y «Cancelar», ícono `pi pi-exclamation-triangle`.

| Caso | Tipo | Texto |
|---|---|---|
| Alta correcta | éxito | «Insumo creado» |
| Edición correcta | éxito | «Insumo actualizado» |
| Error al guardar | error | «No se pudo guardar» + `toApiMessage` |
| Baja correcta | aviso | «Insumo dado de baja» |
| Error al dar de baja | error | «No se pudo dar de baja» + `toApiMessage` |

Un fallo de **carga** no usa toast: va al `p-message`.

#### 03.10 Comprobación en el navegador

Recorrido en Chromium sin interfaz contra Django, registrando cada respuesta de `/api` (método, ruta, código y cuerpo):

| Acción | Petición | Código | Resultado |
|---|---|---|---|
| Abrir `/insumos` | POST `/api/auth/login/` (login automático) y GET `/api/catalog/supplies/` con `Bearer` | 200, 200 | 4 insumos, «4 registros» |
| Buscar «harina 3» | ninguna | — | 1 fila, 0 peticiones nuevas |
| Guardar vacío | ninguna | — | Mensajes de validación |
| Alta con código `INS-001` (repetido) | POST `/api/catalog/supplies/` | 400 | «No se pudo guardar · code: Ya existe insumo con este code.»; el diálogo sigue abierto |
| Alta `INS-900` «Levadura ISS03» | POST con `"status": true` | 201 | Diálogo cerrado, «Insumo creado», tabla recargada (id 8) |
| Editar (unidad `kg`, stock `1,50`) | PATCH `/api/catalog/supplies/8/` con `{"code","name","unitOfMeasure","minStock"}` (**sin `status`**) | 200 | «Insumo actualizado» |
| Dar de baja | PATCH `/api/catalog/supplies/8/` con `{"status":false}` | 200 | Fila «Inactivo» y botón de baja deshabilitado |
| `GET /api/catalog/supplies/8/` | — | 200 | `"status": false`: la fila sigue en la base |
| API caída (Django detenido) | — | 0 | `p-message` «No se pudo conectar con Django en el puerto 8010 (red o CORS).», «0 registros», «Sin insumos» |

El insumo de prueba `INS-900` queda en la base como inactivo, igual que el «Cliente ISS03» de la guía.

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Entidad | Clientes (`/clients/`) | Insumos (`/catalog/supplies/`) | No hay clientes; insumos ocupa su lugar desde ISS-01B |
| Campos | Nombre, teléfono, email, dirección | Código, nombre, unidad de medida, stock mínimo | Serializer de Django |
| Columnas | Nombre, Contacto, Estado, Acciones | Nombre (con código), Medida (con stock mínimo), Estado, Acciones | Ídem |
| Baja | `DELETE` (baja lógica, 204) | `PATCH {"status": false}` (200) | El `DELETE` de catálogo borra la fila y da 500 si el insumo está en recetas o movimientos |
| Token | Sin token (`API_ACCESS=open`); con JWT la guía espera 401 en `p-message` | Login automático de desarrollo (`DevAuth` + `devAuthInterceptor`) con `demo_front` | El backend siempre exige JWT; así se prueba el CRUD real antes de ISS-08 |
| Credenciales | — | `dev-credentials.ts` fuera de git, `dev-credentials.example.ts` en el repo | No publicar contraseñas |
| `p-confirmdialog` | Ya estaba en el Shell | Se agrega al Shell en este ISS | El Shell de ISS-02 solo tenía `p-toast` |
| Ícono del buscador | `p-inputicon` con clase | `<p-inputicon><i class="pi pi-search"></i></p-inputicon>` | En PrimeNG 22 `p-inputicon` no tiene `styleClass`; dibuja lo que va dentro |
| Pruebas | `client-api.spec.ts`, `client-list.spec.ts`, `client-form.spec.ts` | No aplica | El proyecto no usa `.spec.ts` |
| Build | 549.65 kB iniciales, `client-list` 566.22 kB | 564.98 kB iniciales, `supply-list` 559.59 kB | Medido en este proyecto |

### Explicación

- **Lista y formulario separados:** `SupplyList` tiene el estado y habla con la API; `SupplyForm` solo valida y emite. Así el mismo formulario sirve para alta y edición, y `editing()` decide el verbo.
- **`resetKey`:** al abrir el diálogo dos veces seguidas con el mismo insumo (o con `null`), el `effect` no se dispararía; el contador fuerza el reinicio del formulario.
- **PATCH sin `status`:** editar solo cambia los datos; el estado se cambia con la baja, y así una edición no puede reactivar un insumo por accidente.
- **Baja lógica:** el insumo queda inactivo pero sigue existiendo, porque recetas y movimientos de inventario lo referencian.
- **Error de carga en `p-message`, errores de acción en toast:** el primero describe el estado de la pantalla (persiste); los segundos describen un intento puntual (desaparecen).
- **Login automático solo en memoria:** el token no se guarda en el navegador, y el interceptor renueva la sesión si el access vence durante la clase.

### Criterios de aceptación

- **AC-F03-01:** GET `/api/catalog/supplies/` pinta la tabla.
- **AC-F03-02:** el alta valida y hace POST con `status: true`.
- **AC-F03-03:** la edición carga los datos y hace PATCH sin `status`.
- **AC-F03-04:** el buscador filtra sin llamar al backend.
- **AC-F03-05:** la baja confirma, envía `status: false` y deja la fila inactiva.
- **AC-F03-06:** un fallo de carga muestra `p-message`, tabla vacía y estado vacío.
- **AC-F03-07:** `ng build` con código 0 y los `.css` sin reglas.

### Verificación

```bash
ng build
for f in src/app/features/supplies/*/*.css; do grep -q '[{}]' "$f" && echo "REGLAS EN $f"; done
git check-ignore -v src/environments/dev-credentials.ts
grep -rn "localhost:8010" src/app || echo "el host solo está en environment: correcto"
curl -s http://localhost:8010/api/catalog/supplies/8/ -H "Authorization: Bearer $TOKEN"
```

`ng test` no se ejecuta: el proyecto no usa `.spec.ts`.

Resultado: build con código 0 (**564.98 kB** iniciales, *chunk* `supply-list` de **559.59 kB**); ningún `.css` con reglas; `dev-credentials.ts` ignorado por git; el host solo en `environment`; el insumo 8 con `"status": false`.

**Evidencia EVI-F03-01** — Generación de `supply-list` y `supply-form`:

![Generar componentes](evidencias/frontend/EVI-F03-01-generar-componentes.png)

**Evidencia EVI-F03-02** — `supply-form.ts` y `supply-form.html`:

![Formulario](evidencias/frontend/EVI-F03-02-supply-form.png)

**Evidencia EVI-F03-03** — `supply-list.ts` (signals, `load`, `save`, `remove`):

![supply-list.ts](evidencias/frontend/EVI-F03-03-supply-list-ts.png)

**Evidencia EVI-F03-04** — `supply-list.html` (tabla, buscador, vacío y diálogo):

![supply-list.html](evidencias/frontend/EVI-F03-04-supply-list-html.png)

**Evidencia EVI-F03-05** — Tabla con los insumos del backend, buscador, contador y estado:

![Listado](evidencias/frontend/EVI-F03-05-listado.png)

**Evidencia EVI-F03-06** — Buscar «harina 3»: una fila y ninguna petición nueva:

![Buscar](evidencias/frontend/EVI-F03-06-buscar.png)

**Evidencia EVI-F03-07** — Guardar vacío: mensajes de validación, sin POST:

![Validación](evidencias/frontend/EVI-F03-07-validacion.png)

**Evidencia EVI-F03-08** — Código repetido: 400 de Django en un toast y el diálogo abierto:

![Código repetido](evidencias/frontend/EVI-F03-08-codigo-repetido.png)

**Evidencia EVI-F03-09** — Alta correcta: «Insumo creado» y la fila nueva:

![Alta](evidencias/frontend/EVI-F03-09-alta.png)

**Evidencia EVI-F03-10** — Edición con los datos cargados:

![Editar](evidencias/frontend/EVI-F03-10-editar.png)

**Evidencia EVI-F03-11** — Confirmación de la baja:

![Confirmar baja](evidencias/frontend/EVI-F03-11-confirmar-baja.png)

**Evidencia EVI-F03-12** — Insumo dado de baja: «Inactivo» y botón deshabilitado:

![Baja](evidencias/frontend/EVI-F03-12-baja.png)

**Evidencia EVI-F03-13** — API caída: `p-message`, «0 registros» y «Sin insumos»:

![API caída](evidencias/frontend/EVI-F03-13-api-caida.png)

**Evidencia EVI-F03-14** — Generación de `DevAuth` y del interceptor:

![Generar DevAuth](evidencias/frontend/EVI-F03-14-generar-dev-auth.png)

**Evidencia EVI-F03-15** — `dev-auth.ts` y `dev-auth-interceptor.ts`:

![DevAuth](evidencias/frontend/EVI-F03-15-dev-auth.png)

**Evidencia EVI-F03-16** — `dev-credentials.example.ts` y `.gitignore`:

![Credenciales](evidencias/frontend/EVI-F03-16-credenciales-y-gitignore.png)

**Evidencia EVI-F03-17** — `SupplyApi` (baja lógica) y la ruta `insumos`:

![API y rutas](evidencias/frontend/EVI-F03-17-api-y-rutas.png)

**Evidencia EVI-F03-18** — Registro de Django del recorrido: 200, 400, 201, PATCH 200 y PATCH 200:

![Registro de Django](evidencias/frontend/EVI-F03-18-django-log.png)

**Evidencia EVI-F03-19** — El insumo dado de baja sigue en la base con `"status": false`:

![curl baja](evidencias/frontend/EVI-F03-19-curl-baja.png)

**Evidencia EVI-F03-20** — Bloque de verificación:

![Verificación](evidencias/frontend/EVI-F03-20-verificacion.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F03-01 | GET 200 y tabla con 4 insumos | EVI-F03-05, EVI-F03-18 | PASS |
| AC-F03-02 | Validación sin POST; POST con `status: true` → 201 | EVI-F03-07, EVI-F03-09, tabla 03.10 | PASS |
| AC-F03-03 | Datos cargados; PATCH sin `status` → 200 | EVI-F03-10, tabla 03.10 | PASS |
| AC-F03-04 | 1 fila y 0 peticiones al buscar | EVI-F03-06 | PASS |
| AC-F03-05 | Confirmación; `status: false`; fila inactiva | EVI-F03-11, EVI-F03-12, EVI-F03-19 | PASS |
| AC-F03-06 | `p-message`, 0 registros, «Sin insumos» | EVI-F03-13 | PASS |
| AC-F03-07 | Build 0 y `.css` sin reglas | EVI-F03-20 | PASS |
| Pruebas | `ng test` | — | NO APLICA (sin `.spec.ts`) |

Todos los AC pasan: se avanza a ISS-04.

---

## ISS-04 — CRUD de recetas (CRUD de tipos de producto en la guía)

### Narrativa

El segundo CRUD reutiliza el patrón de ISS-03 (servicio → signals → lista → formulario) con dos cambios que pide la guía: la lista muestra **solo los registros activos**, así que al desactivar uno la fila desaparece, y el formulario no tiene campo de estado. En HornoRaíz el lugar de los tipos de producto lo ocupan las **recetas**, que tienen una diferencia propia: cada receta pertenece a un producto, así que el formulario incluye un selector de productos activos.

### Objetivo

Construir `RecipeList` y `RecipeForm` sobre `RecipeApi`: listar las recetas activas, buscar sin pedir de nuevo al backend, crear con estado activo y descripción vacía como `null`, editar sin `status` y desactivar con confirmación.

### Requisitos

- ISS-03 superado (patrón del CRUD, login automático de desarrollo, `p-confirmdialog` en el Shell).
- `demo_front` con permisos sobre recetas y productos disponibles (ver 04.0).

### Construcción

#### 04.0 Permisos RBAC para recetas

El rol `inventario` de `demo_front` solo cubre insumos. Se creó en el backend el rol **`recetas`** con cinco concesiones y se le asignó a `demo_front`:

| Método | Ruta | Para qué |
|---|---|---|
| GET | `api/catalog/recipes/` | Listar |
| POST | `api/catalog/recipes/` | Crear |
| GET | `api/catalog/recipes/<str:pk>/` | Ver una |
| PATCH | `api/catalog/recipes/<str:pk>/` | Editar y desactivar |
| GET | `api/catalog/products/available/` | Opciones del selector de producto |

#### 04.1 Contrato

| Operación | Petición |
|---|---|
| Listar activas | `GET /api/catalog/recipes/` y `RecipeApi.list(true)` deja las de `status: true` |
| Ver una | `GET /api/catalog/recipes/{id}/` |
| Crear | `POST` con `{ product, name, description, status: true }` |
| Editar | `PATCH` con `{ product, name, description }` (sin `status`) |
| Desactivar | `PATCH` con `{ status: false }` |

`list(status?)`: sin argumento devuelve todas; con argumento filtra por estado. El backend de catálogo no filtra por `?status=`, así que el filtro se hace en el servicio sobre el arreglo plano, y la pantalla no lo nota.

#### 04.2 Componentes

```bash
ng generate component features/recipes/recipe-list --skip-tests --defaults
ng generate component features/recipes/recipe-form --skip-tests --defaults
```

Sus `.css` solo tienen un comentario.

#### 04.3 Formulario (`recipe-form`)

| Campo | Reglas | Mensaje |
|---|---|---|
| `product` | obligatorio (`p-select` con los productos activos, con buscador) | «Elige el producto al que pertenece la receta.» |
| `name` | obligatorio, 2 a 100 caracteres | «El nombre debe tener entre 2 y 100 caracteres.» |
| `description` | opcional, máx. 255 (`pTextarea`) | «Máximo 255 caracteres.» |

```ts
name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
```

`submit()` recorta el nombre y convierte una descripción vacía en `null`; emite `RecipePayload` y no llama a la API. El `effect` lee `resetKey()` y `recipe()`; el padre incrementa `resetKey` al abrir el diálogo. Las opciones del selector llegan por la entrada `products`.

#### 04.4 Lista (`recipe-list`)

- `load()` llama a `api.list(true)`; en paralelo, el constructor carga `productApi.available()` para el selector.
- Buscador con `aria-label="Buscar recetas"`; `visibleRows` filtra en el navegador por nombre, descripción y producto.
- `p-table` con `#caption`, `#header`, `#body` y `#emptymessage`. Columnas: Nombre (con `#id`), Producto, Descripción, Estado (`app-status-tag`) y Acciones (editar y desactivar).
- Contador «N activas» en la cabecera.
- Guardar:

```ts
const request = current
  ? this.api.update(current.id, payload)
  : this.api.create(payload); // create agrega status: true
```

- Desactivar: `ConfirmationService` con «Desactivar receta» y «¿Desactivar la receta «{nombre}»?», botón «Desactivar». Solo `accept` llama a `remove(id)`; la lista se recarga y la fila sale de las activas.
- Avisos: «Receta creada», «Receta actualizada», «Receta desactivada» y, en error, «No se pudo guardar» / «No se pudo desactivar» con `toApiMessage`.

#### 04.5 Ruta y menú

La hija `recetas` del Shell carga `RecipeList` (título «Recetas · HornoRaíz»); Header y Aside siguen visibles. La opción ya estaba en `Shell.items` desde ISS-02.

#### 04.6 Comprobación en el navegador

| Paso | Petición | Código | Resultado |
|---|---|---|---|
| Abrir `/recetas` | POST `/api/auth/login/`, GET `/api/catalog/products/available/`, GET `/api/catalog/recipes/` | 200, 200, 200 | «6 activas» |
| Buscar «prueba 3» | ninguna | — | 1 fila («Receta prueba 3»), 0 peticiones nuevas |
| Guardar vacío | ninguna | — | Mensajes de producto y nombre; sin POST |
| Alta «Receta ISS04» (producto «Pan de prueba 2», sin descripción) | POST con `{"product":3,"name":"Receta ISS04","description":null,"status":true}` | 201 | «7 activas», fila nueva (id 7) |
| Editar descripción | PATCH `/api/catalog/recipes/7/` con `{"product":3,"name":"Receta ISS04","description":"Masa madre de 24 horas."}` | 200 | Sin `status` |
| Desactivar | PATCH `/api/catalog/recipes/7/` con `{"status":false}` | 200 | La fila desaparece; «6 activas» |
| `GET /api/catalog/recipes/7/` | — | 200 | `"status": false`: la receta sigue en la base |
| Ruta | — | — | Título «Recetas · HornoRaíz», dentro de `app-shell` |

La receta de prueba «Receta ISS04» queda en la base como inactiva, igual que el «Tipo ISS04» de la guía.

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Entidad | Tipos de producto (`/product-types/`) | Recetas (`/catalog/recipes/`) | Recetas ocupa ese lugar desde ISS-01B |
| Campos | `name`, `description` | `product` (obligatorio), `name`, `description` | Una receta pertenece a un producto (`RecipeSerializer`) |
| Selector de producto | — | `p-select` con `GET /catalog/products/available/` | Necesario por el campo `product` |
| Solo activas | `GET /product-types/?status=active` | `GET /catalog/recipes/` y filtro `status === true` en `RecipeApi.list(true)` | El backend de catálogo no filtra por `?status=` |
| Desactivar | `DELETE` (204) | `PATCH {"status": false}` (200) | El `DELETE` de catálogo borra la fila (ver ISS-03) |
| Permisos | — | Rol `recetas` para `demo_front` | El backend niega por defecto (RBAC) |
| Pruebas | `product-type-api.spec.ts`, `product-type-list.spec.ts` | No aplica | El proyecto no usa `.spec.ts` |

### Explicación

- **Mismo patrón, menos código:** el servicio, el filtro, las notificaciones, `StatusTag`, `PageHeader` y `EmptyState` se reutilizan; solo cambian los campos y las reglas.
- **Lista de activas:** el usuario ve lo que puede usar; desactivar saca la receta de la vista sin borrarla, y su historial (producción, insumos) se conserva.
- **Filtro en el servicio:** la pantalla pide «activas» igual que en la guía; si mañana el backend aprende a filtrar por `?status=`, solo cambia `RecipeApi`.
- **Datos de apoyo del formulario:** la lista carga los productos una sola vez y se los pasa al formulario por una entrada; el formulario sigue sin llamar a la API.
- **Descripción vacía como `null`:** evita guardar textos en blanco y coincide con lo que hace el serializer (`validate_description`).

### Criterios de aceptación

- **AC-F04-01:** la lista muestra solo recetas activas.
- **AC-F04-02:** la búsqueda filtra sin otra petición.
- **AC-F04-03:** el nombre vacío no se envía y muestra el mensaje de longitud.
- **AC-F04-04:** el alta envía `status: true` y la descripción vacía como `null`.
- **AC-F04-05:** desactivar confirma, envía `status: false` y quita la fila de las activas.
- **AC-F04-06:** `/recetas` vive dentro del Shell.
- **AC-F04-07:** `ng build` con código 0 y los `.css` sin reglas.

### Verificación

```bash
ng build
for f in src/app/features/recipes/*/*.css; do grep -q '[{}]' "$f" && echo "REGLAS EN $f"; done
grep -n "recetas" -A4 src/app/app.routes.ts
curl -s http://localhost:8010/api/catalog/recipes/7/ -H "Authorization: Bearer $TOKEN"
```

`ng test` no se ejecuta: el proyecto no usa `.spec.ts`.

Resultado: build con código 0 (**565.13 kB** iniciales, *chunk* `recipe-list` de **16.58 kB**, porque reutiliza lo que ya carga `supply-list`); ningún `.css` con reglas; la ruta carga `RecipeList`; la receta 7 con `"status": false`.

**Evidencia EVI-F04-01** — Generación de `recipe-list` y `recipe-form`:

![Generar componentes](evidencias/frontend/EVI-F04-01-generar-componentes.png)

**Evidencia EVI-F04-02** — `RecipeApi` con `list(status?)` y desactivación por PATCH:

![RecipeApi](evidencias/frontend/EVI-F04-02-recipe-api.png)

**Evidencia EVI-F04-03** — `recipe-form.ts` y `recipe-form.html`:

![Formulario](evidencias/frontend/EVI-F04-03-recipe-form.png)

**Evidencia EVI-F04-04** — `recipe-list.ts` y `recipe-list.html`:

![Lista](evidencias/frontend/EVI-F04-04-recipe-list.png)

**Evidencia EVI-F04-05** — «6 activas» y búsqueda «prueba 3» con una fila:

![Listado y búsqueda](evidencias/frontend/EVI-F04-05-listado-buscar.png)

**Evidencia EVI-F04-06** — Guardar vacío: mensajes de producto y nombre, sin POST:

![Validación](evidencias/frontend/EVI-F04-06-validacion.png)

**Evidencia EVI-F04-07** — Alta con el producto elegido y la descripción vacía:

![Formulario de alta](evidencias/frontend/EVI-F04-07-alta-formulario.png)

**Evidencia EVI-F04-08** — «Receta ISS04» creada: «7 activas»:

![Alta](evidencias/frontend/EVI-F04-08-alta.png)

**Evidencia EVI-F04-09** — Confirmación de la desactivación:

![Confirmar](evidencias/frontend/EVI-F04-09-confirmar.png)

**Evidencia EVI-F04-10** — Receta desactivada: sale de la lista y vuelve a «6 activas»:

![Desactivada](evidencias/frontend/EVI-F04-10-desactivada.png)

**Evidencia EVI-F04-11** — Creación del rol `recetas` y sus permisos:

![Rol recetas](evidencias/frontend/EVI-F04-11-rol-recetas.png)

**Evidencia EVI-F04-12** — Registro de Django del recorrido: 201, PATCH 200 y PATCH 200:

![Registro de Django](evidencias/frontend/EVI-F04-12-django-log.png)

**Evidencia EVI-F04-13** — `GET /api/catalog/recipes/7/` con `"status": false`:

![curl](evidencias/frontend/EVI-F04-13-curl-desactivada.png)

**Evidencia EVI-F04-14** — Bloque de verificación:

![Verificación](evidencias/frontend/EVI-F04-14-verificacion.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F04-01 | Solo activas: «6 activas» | EVI-F04-05 | PASS |
| AC-F04-02 | 1 fila y 0 peticiones al buscar | EVI-F04-05 | PASS |
| AC-F04-03 | Mensaje de longitud y sin POST | EVI-F04-06 | PASS |
| AC-F04-04 | POST con `status: true` y `description: null` → 201 | EVI-F04-07, EVI-F04-08, tabla 04.6 | PASS |
| AC-F04-05 | Confirmación, `status: false`, fila fuera de la lista | EVI-F04-09, EVI-F04-10, EVI-F04-13 | PASS |
| AC-F04-06 | Ruta dentro del Shell, título correcto | EVI-F04-05, EVI-F04-14 | PASS |
| AC-F04-07 | Build 0 y `.css` sin reglas | EVI-F04-14 | PASS |
| Pruebas | `ng test` | — | NO APLICA (sin `.spec.ts`) |

Todos los AC pasan: se avanza a ISS-05.

---

## ISS-05 — CRUD de productos

### Narrativa

Los productos son lo que HornoRaíz vende, así que su pantalla tiene dos vistas: la de **administración**, con todos los productos activos, y la de **venta**, con solo los disponibles. A diferencia de insumos y recetas, aquí el backend de HornoRaíz sí se comporta como el de la guía: la lista entiende `?status=active` y el `DELETE` hace una baja lógica. El precio viaja como texto con dos decimales y se muestra como moneda.

### Objetivo

Construir `ProductList` y `ProductForm` sobre `ProductApi`: listar con `?status=active`, cambiar a `available()` con «Solo disponibles», crear con el precio en texto y `status` activo, editar sin `status` y dar de baja con `DELETE`.

### Requisitos

- ISS-04 superado.
- `demo_front` con permisos sobre productos (ver 05.0).

### Construcción

#### 05.0 Permisos RBAC para productos

Se creó el rol **`productos`** y se le asignó a `demo_front`:

| Método | Ruta |
|---|---|
| GET / POST | `api/catalog/products/` |
| GET / PATCH / DELETE | `api/catalog/products/<int:pk>/` |
| GET | `api/catalog/products/available/` |

#### 05.1 Contrato

| Operación | Petición |
|---|---|
| Administración | `GET /api/catalog/products/?status=active` |
| Disponibles | `GET /api/catalog/products/available/` (productos con `status: true`) |
| Alta | `POST /api/catalog/products/` con `price` como texto y `status: true` |
| Edición | `PATCH /api/catalog/products/{id}/` sin `status` |
| Baja | `DELETE /api/catalog/products/{id}/` → **204**; el producto queda con `status: false` (`perform_destroy` del `ProductViewSet`) |

`ProductApi.list(status?)` agrega `?status=` solo si se pasa el argumento.

#### 05.2 Componentes

```bash
ng generate component features/products/product-list --skip-tests --defaults
ng generate component features/products/product-form --skip-tests --defaults
```

#### 05.3 Formulario (`product-form`)

| Campo | Reglas | Mensaje |
|---|---|---|
| `sku` | obligatorio, máx. 50 | «El SKU es obligatorio (máximo 50 caracteres).» |
| `name` | obligatorio, 2 a 100 | «El nombre debe tener entre 2 y 100 caracteres.» |
| `description` | opcional, máx. 255 | «Máximo 255 caracteres.» |
| `price` | obligatorio, mínimo 0.01 (`p-inputnumber` con prefijo `$` y 2 decimales) | «El precio es obligatorio y debe ser mayor que 0.» |

Al emitir: `sku` y `name` con `trim()`, descripción vacía como `null` y el precio con `Number(...).toFixed(2)` (`"12.50"`).

#### 05.4 Lista (`product-list`)

- `onlyAvailable` (signal) decide qué pide `load()`: `api.available()` o `api.list('active')`. El interruptor «Solo disponibles» (`p-toggleswitch`) lo cambia y recarga, y el subtítulo pasa de «Administración…» a «Vista de venta…».
- Buscador con `aria-label="Buscar productos"` que compara nombre, SKU y descripción, sin peticiones.
- Columnas: Producto (nombre, SKU y `#id`), Descripción, Precio (`currency: 'COP' : 'symbol-narrow' : '1.2-2'`, alineado a la derecha), Estado y Acciones.
- Contador «N activos». Estado vacío «Sin productos».
- Baja: «¿Desactivar «{nombre}»? Deja de venderse y su historial se conserva.», botón «Desactivar». Avisos «Producto creado», «Producto actualizado», «Producto dado de baja».

#### 05.5 Ruta y menú

`/productos` carga `ProductList` dentro del Shell, con el título «Productos · HornoRaíz». La opción ya estaba en el menú.

#### 05.6 Comprobación en el navegador

| Paso | Petición | Código | Resultado |
|---|---|---|---|
| Abrir `/productos` | GET `/api/catalog/products/?status=active` | 200 | «6 activos» |
| «Solo disponibles» | GET `/api/catalog/products/available/` | 200 | 6 productos (en HornoRaíz disponible = activo) |
| Guardar vacío | ninguna | — | Mensajes de SKU, nombre y precio |
| Alta «Producto ISS05» a 12,50 | POST con `{"sku":"PAN-ISS05","name":"Producto ISS05","description":null,"price":"12.50","status":true}` | 201 | Respuesta con `"price":"12.50"` y `"status":true`; «7 activos» |
| Editar descripción | PATCH `/api/catalog/products/9/` sin `status` | 200 | «Producto actualizado» |
| Dar de baja | DELETE `/api/catalog/products/9/` | **204** | La fila sale; «6 activos» |
| «Solo disponibles» + buscar «ISS05» | GET `/available/` | 200 | «Sin productos» |
| `GET /api/catalog/products/9/` | — | 200 | `"status": false` |

El producto de prueba «Producto ISS05» queda en la base como inactivo.

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Campos | `productTypeId`, `productTypeName`, `name`, `brand`, `price`, `minStock`, `quantity` | `sku`, `name`, `description`, `price` | Modelo `Product` de HornoRaíz |
| Selector de tipo | `p-select` con tipos activos | No aplica | Los productos no tienen tipo |
| Stock bajo | Fila `bg-amber-50`, `0 / 5` y «1 bajo el mínimo» | No aplica | El producto no tiene existencias ni stock mínimo (el stock lo llevan producción e insumos) |
| Disponibles | Activos, `quantity > 0` y tipo activo | Activos (`status: true`) | Así lo define `AvailableProductListAPIView` |
| Prueba del agotado | Producto con existencia 0 no aparece en disponibles | El producto dado de baja no aparece en disponibles | No hay existencia en el modelo |
| Moneda | `currency` en USD | `currency` en COP | Panadería en Colombia |
| Rutas de la API | `/api/products/` | `/api/catalog/products/` | Rutas de HornoRaíz |
| Permisos | — | Rol `productos` para `demo_front` | RBAC del backend |
| Pruebas | `product-api.spec.ts`, `product-list.spec.ts` | No aplica | El proyecto no usa `.spec.ts` |

### Explicación

- **Dos vistas con una sola tabla:** el signal `onlyAvailable` cambia la petición, no la pantalla; la tabla, el buscador y la baja son los mismos.
- **Administración frente a venta:** administración muestra todo lo que se puede editar; venta (ISS-06) solo debe ofrecer lo que se puede vender, por eso existe `available()`.
- **Baja con `DELETE`:** en productos el backend ya convierte el `DELETE` en baja lógica, así que el frontend sigue la guía sin cambiar el verbo.
- **Precio en texto:** se valida como número en el formulario y se envía con dos decimales, igual que lo guarda Django; se muestra con `CurrencyPipe`.

### Criterios de aceptación

- **AC-F05-01:** administración lista con `?status=active`.
- **AC-F05-02:** «Solo disponibles» usa `available()` y oculta lo que no se puede vender.
- **AC-F05-03:** el alta envía precio decimal en texto y `status` activo.
- **AC-F05-04:** stock bajo — no aplica en HornoRaíz.
- **AC-F05-05:** la baja hace `DELETE` (204) y la fila sale del listado activo.
- **AC-F05-06:** selector de tipos activos — no aplica en HornoRaíz.
- **AC-F05-07:** `ng build` con código 0 y los `.css` sin reglas.

### Verificación

```bash
ng build
for f in src/app/features/products/*/*.css; do grep -q '[{}]' "$f" && echo "REGLAS EN $f"; done
grep -n "status\|available\|delete" src/app/features/products/product-api.ts
curl -s http://localhost:8010/api/catalog/products/9/ -H "Authorization: Bearer $TOKEN"
```

`ng test` no se ejecuta: el proyecto no usa `.spec.ts`.

Resultado: build con código 0 (**569.75 kB** iniciales, *chunk* `product-list` de **19.74 kB**); ningún `.css` con reglas; `ProductApi` con `?status=`, `available()` y `delete`; el producto 9 con `"status": false`.

**Evidencia EVI-F05-01** — Generación de `product-list` y `product-form`:

![Generar componentes](evidencias/frontend/EVI-F05-01-generar-componentes.png)

**Evidencia EVI-F05-02** — `ProductApi` con `list(status?)`, `available()` y `remove()`:

![ProductApi](evidencias/frontend/EVI-F05-02-product-api.png)

**Evidencia EVI-F05-03** — `product-form.ts` y `product-form.html`:

![Formulario](evidencias/frontend/EVI-F05-03-product-form.png)

**Evidencia EVI-F05-04** — `product-list.ts` y `product-list.html`:

![Lista](evidencias/frontend/EVI-F05-04-product-list.png)

**Evidencia EVI-F05-05** — Administración: productos activos con precio en pesos y «6 activos»:

![Administración](evidencias/frontend/EVI-F05-05-administracion.png)

**Evidencia EVI-F05-06** — «Solo disponibles» activado:

![Solo disponibles](evidencias/frontend/EVI-F05-06-solo-disponibles.png)

**Evidencia EVI-F05-07** — Guardar vacío: mensajes de validación:

![Validación](evidencias/frontend/EVI-F05-07-validacion.png)

**Evidencia EVI-F05-08** — Alta con precio 12,50:

![Formulario de alta](evidencias/frontend/EVI-F05-08-alta-formulario.png)

**Evidencia EVI-F05-09** — «Producto ISS05» creado: «7 activos» y precio `$12.50`:

![Alta](evidencias/frontend/EVI-F05-09-alta.png)

**Evidencia EVI-F05-10** — Confirmación de la baja:

![Confirmar baja](evidencias/frontend/EVI-F05-10-confirmar-baja.png)

**Evidencia EVI-F05-11** — Tras el `DELETE` (204): la fila sale y vuelve a «6 activos»:

![Baja](evidencias/frontend/EVI-F05-11-baja.png)

**Evidencia EVI-F05-12** — «Solo disponibles» y búsqueda «ISS05»: «Sin productos»:

![Disponibles](evidencias/frontend/EVI-F05-12-disponibles-sin-baja.png)

**Evidencia EVI-F05-13** — Creación del rol `productos`:

![Rol productos](evidencias/frontend/EVI-F05-13-rol-productos.png)

**Evidencia EVI-F05-14** — Registro de Django: `?status=active`, `available`, 201, PATCH 200 y DELETE 204:

![Registro de Django](evidencias/frontend/EVI-F05-14-django-log.png)

**Evidencia EVI-F05-15** — `GET /api/catalog/products/9/` con `"status": false`:

![curl](evidencias/frontend/EVI-F05-15-curl-baja.png)

**Evidencia EVI-F05-16** — Bloque de verificación:

![Verificación](evidencias/frontend/EVI-F05-16-verificacion.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F05-01 | GET `?status=active` → 200 | EVI-F05-05, EVI-F05-14 | PASS |
| AC-F05-02 | GET `/available/`; el producto dado de baja no aparece | EVI-F05-06, EVI-F05-12 | PASS |
| AC-F05-03 | POST con `"price":"12.50"` y `"status":true` → 201 | EVI-F05-08, EVI-F05-09, tabla 05.6 | PASS |
| AC-F05-04 | Stock bajo | — | NO APLICA (sin existencias en el modelo) |
| AC-F05-05 | DELETE 204; fila fuera del listado; `status: false` | EVI-F05-10, EVI-F05-11, EVI-F05-15 | PASS |
| AC-F05-06 | Selector de tipos activos | — | NO APLICA (sin tipo de producto) |
| AC-F05-07 | Build 0 y `.css` sin reglas | EVI-F05-16 | PASS |
| Pruebas | `ng test` | — | NO APLICA (sin `.spec.ts`) |

Los AC que aplican pasan: se avanza a ISS-06.

---

## ISS-06 — Ventas y detalle en memoria

### Narrativa

Registrar una venta es la operación más delicada de la Fase I: una cabecera y varias líneas que deben guardarse juntas. El frontend arma un **borrador en memoria** con signals (fecha, cliente, impuestos, producto, cantidad y líneas), muestra un subtotal y un total estimados con el precio de catálogo y, al confirmar, envía un solo `POST`. El backend de HornoRaíz guarda todo en una transacción, toma el precio histórico de cada producto y devuelve los importes definitivos.

### Objetivo

Construir `SaleList` (ventas con su estado y enlace al detalle) y `SaleForm` (borrador con signals, sin formulario reactivo), con la fecha enviada con zona horaria y las validaciones de línea en el cliente.

### Requisitos

- ISS-05 superado (`ProductApi.available()`).
- `demo_front` con permisos sobre ventas (ver 06.0).

### Construcción

#### 06.0 Permisos RBAC para ventas

Rol **`ventas`** para `demo_front`: GET y POST `api/sale/sales/`, GET y DELETE `api/sale/sales/<int:pk>/` (el detalle y la anulación se usan en ISS-07) y GET `api/catalog/products/available/`.

#### 06.1 Dos formas del mismo recurso

- **Lectura** (`GET /api/sale/sales/` y `GET /api/sale/sales/{id}/`): `Sale` con `id`, `clientId`, `date`, `subtotal`, `taxes`, `total`, `status` (`'paid'` / `'cancelled'`) y `details`.
- **Línea de lectura** (`SaleDetail`): `product`, `productName`, `quantity`, `unitPrice`, `total`, `notes`. Django devuelve `quantity` como texto decimal (`"2.00"`); el modelo se corrigió a `Money`.
- **Escritura** (`POST /api/sale/sales/`): `SaleCreatePayload` con `clientId` (opcional), `saleDate`, `taxes` e `items: { productId, quantity }[]`.
- No hay `PUT` ni `PATCH` de venta ni recurso propio para las líneas.

#### 06.2 Fecha con zona

`core/utils/sale-date.ts` — `toLocalIsoWithOffset(date)` arma `YYYY-MM-DDTHH:mm:ss±HH:mm` con `getTimezoneOffset()`. No usa `toISOString()`, que convierte a UTC y termina en `Z`. Ejemplo enviado: `2026-11-04T11:30:19-05:00`.

#### 06.3 Borrador (`sale-form`)

```bash
ng generate component features/sales/sale-list --skip-tests --defaults
ng generate component features/sales/sale-form --skip-tests --defaults
```

- Sin `ReactiveFormsModule`: `clientId`, `saleDate`, `taxes`, `productId`, `quantity`, `lines` y `lineError` son signals; la plantilla los lee con `[ngModel]` y los escribe con `(ngModelChange)`.
- `addLine()` valida: producto elegido entre los disponibles («Elige un producto disponible.»), cantidad entera `>= 1` («La cantidad debe ser un número entero mayor o igual a 1.») y producto no repetido (««{nombre}» ya está en la venta.»).
- `subtotal` y el total de cada línea se derivan (`computed`) del precio de catálogo; los impuestos se suman en la vista previa («Total estimado»). El total definitivo lo devuelve el servidor.
- `submit()` exige al menos una línea («Agrega al menos un producto a la venta.») y emite:

```ts
this.saved.emit({
  clientId: this.clientId(),
  saleDate: toLocalIsoWithOffset(this.saleDate()),
  taxes: (this.taxes() || 0).toFixed(2),
  items: this.lines().map((line) => ({ productId: line.product.id, quantity: line.quantity })),
});
```

Fecha con `p-datepicker` (fecha y hora, 24 h), cliente con `p-inputnumber` («Mostrador» si se deja vacío), impuestos con `p-inputnumber` en pesos y producto con `p-select` con buscador.

#### 06.4 Lista (`sale-list`)

- Carga con `forkJoin`: `api.list()` y `productApi.available()`.
- Cliente: `Cliente #id` o «Mostrador» si `clientId` es `null`.
- La etiqueta del encabezado muestra los productos disponibles para vender; el caption, «N ventas · N pagadas».
- Columnas: Venta (`#id` enlazado a `/ventas/:id`), Fecha (`dd/MM/yyyy HH:mm`), Cliente, Líneas, Subtotal, Impuestos, Total y Estado («Pagada» / «Anulada»).
- Tras un `POST` exitoso: cierra el diálogo, aviso «Venta registrada» («Venta #id registrada por $total.») y recarga los dos `GET`. Si falla, `saleError` muestra el mensaje dentro del formulario y el diálogo sigue abierto.
- Hasta ISS-07, `/ventas/:id` cae en el comodín y redirige a `/construir`.

#### 06.5 Comprobación en el navegador

| Paso | Petición | Código | Resultado |
|---|---|---|---|
| Abrir `/ventas` | GET `/api/catalog/products/available/` y GET `/api/sale/sales/` | 200, 200 | 2 ventas; «6 productos disponibles» |
| «Registrar venta» sin líneas | ninguna | — | «Agrega al menos un producto a la venta.» |
| Agregar «Pan de prueba 2» ×2 y repetirlo | ninguna | — | ««Pan de prueba 2» ya está en la venta.»; sigue habiendo 1 línea |
| Agregar «Producto ISS07-002» ×3 e impuestos 475 | ninguna | — | Subtotal $3.500, impuestos $475, total estimado $3.975 |
| «Registrar venta» | POST `/api/sale/sales/` con `{"clientId":null,"saleDate":"2026-11-04T11:30:19-05:00","taxes":"475.00","items":[{"productId":3,"quantity":2},{"productId":8,"quantity":3}]}` | 201 | Venta 3: `subtotal "3500.00"`, `taxes "475.00"`, `total "3975.00"`, `status "paid"`, dos líneas con `unitPrice` y `total` |
| Recarga | GET available y GET sales | 200, 200 | 3 ventas; la nueva arriba |
| Clic en `#3` | — | — | `/ventas/3` → `/construir` (comodín hasta ISS-07) |

La venta 3 queda registrada en la base (en ISS-07 se prueba la anulación).

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Ruta | `/api/sales/` | `/api/sale/sales/` | Rutas de HornoRaíz |
| Descuentos | `discounts`, restados en la vista previa | `taxes` (impuestos), sumados; total = subtotal + impuestos | `SaleRegisterSerializer` y `Sale.objects.register` |
| Cliente | `clientId` de la lista de clientes activos (`forkJoin` con `clientsApi.list('active')`) | `clientId` numérico opcional; vacío = «Mostrador» | HornoRaíz no tiene entidad de clientes (`client_id` es un entero libre) |
| Stock | `addLine()` rechaza cantidades mayores al stock; la etiqueta suma unidades disponibles | No aplica; la etiqueta cuenta productos disponibles | El producto no tiene existencias |
| Líneas | `lines` con `lineTotal` | `details` con `total` y `quantity` como texto | Serializer de HornoRaíz |
| Estado | Activo / Inactivo | Pagada (`paid`) / Anulada (`cancelled`) | Ídem |
| Comprobación de stock tras la venta | `GET /api/products/35/` con `quantity` 149 → 148 | No aplica | Sin existencias en producto |
| Permisos | — | Rol `ventas` para `demo_front` | RBAC del backend |
| Pruebas | `sale-form.spec.ts`, `sale-list.spec.ts` | No aplica | El proyecto no usa `.spec.ts` |

### Explicación

- **Borrador con signals:** la venta no se guarda línea por línea; el usuario arma todo en memoria y el `POST` lleva la cabecera y las líneas juntas, así no quedan ventas a medias.
- **Validar antes de enviar:** el producto repetido y la cantidad inválida se detectan en el navegador, sin una petición que el backend tendría que rechazar.
- **Total estimado frente a total real:** el borrador usa el precio que muestra el catálogo; el backend toma el precio vigente al guardar y devuelve el definitivo, que es el que se muestra en la lista.
- **Fecha con zona:** `2026-11-04T11:30:19-05:00` conserva la hora local de la venta; con `toISOString()` llegaría como `16:30:19Z` y la lectura sería confusa.
- **`forkJoin`:** las ventas y los productos se piden en paralelo y la pantalla se pinta cuando llegan los dos.

### Criterios de aceptación

- **AC-F06-01:** la lista muestra las ventas del backend con su estado.
- **AC-F06-02:** el borrador usa signals y no `ReactiveFormsModule`.
- **AC-F06-03:** un producto repetido no se agrega y muestra «ya está en la venta».
- **AC-F06-04:** la fecha se envía con zona (`±HH:mm`), sin `toISOString()`.
- **AC-F06-05:** el `POST` lleva `clientId`, `saleDate`, `taxes` e `items` y responde 201.
- **AC-F06-06:** tras registrar, la lista se recarga y la venta nueva enlaza a `/ventas/{id}`.
- **AC-F06-07:** `ng build` con código 0 y los `.css` sin reglas.

### Verificación

```bash
ng build
for f in src/app/features/sales/*/*.css; do grep -q '[{}]' "$f" && echo "REGLAS EN $f"; done
grep -rn "toISOString\|ReactiveFormsModule" src/app/features/sales || echo "sin toISOString ni ReactiveFormsModule: correcto"
grep -n "signal<" src/app/features/sales/sale-form/sale-form.ts
curl -s http://localhost:8010/api/sale/sales/3/ -H "Authorization: Bearer $TOKEN"
```

`ng test` no se ejecuta: el proyecto no usa `.spec.ts`.

Resultado: build con código 0 (**580.61 kB** iniciales, *chunk* `sale-list` de **13.84 kB**); ningún `.css` con reglas; sin `toISOString` ni `ReactiveFormsModule` en ventas; siete signals en el borrador; la venta 3 con sus dos líneas.

**Evidencia EVI-F06-01** — Generación de `sale-list` y `sale-form`:

![Generar componentes](evidencias/frontend/EVI-F06-01-generar-componentes.png)

**Evidencia EVI-F06-02** — `sale-date.ts` y el modelo `SaleDetail`:

![Fecha y modelo](evidencias/frontend/EVI-F06-02-sale-date-y-modelo.png)

**Evidencia EVI-F06-03** — `sale-form.ts`: signals, `addLine()` y `submit()`:

![Borrador](evidencias/frontend/EVI-F06-03-sale-form-ts.png)

**Evidencia EVI-F06-04** — `sale-list.ts` y `sale-list.html`:

![Lista](evidencias/frontend/EVI-F06-04-sale-list.png)

**Evidencia EVI-F06-05** — Lista de ventas y «6 productos disponibles»:

![Listado](evidencias/frontend/EVI-F06-05-listado.png)

**Evidencia EVI-F06-06** — Borrador con una línea y el aviso de producto repetido:

![Repetido](evidencias/frontend/EVI-F06-06-borrador-repetido.png)

**Evidencia EVI-F06-07** — Borrador con dos líneas, impuestos y total estimado:

![Total estimado](evidencias/frontend/EVI-F06-07-borrador-total.png)

**Evidencia EVI-F06-08** — Venta registrada: aviso y la venta 3 en la lista:

![Venta registrada](evidencias/frontend/EVI-F06-08-venta-registrada.png)

**Evidencia EVI-F06-09** — Creación del rol `ventas`:

![Rol ventas](evidencias/frontend/EVI-F06-09-rol-ventas.png)

**Evidencia EVI-F06-10** — Registro de Django: GET, POST 201 y recarga:

![Registro de Django](evidencias/frontend/EVI-F06-10-django-log.png)

**Evidencia EVI-F06-11** — `GET /api/sale/sales/3/` con las líneas y los importes del servidor:

![curl venta](evidencias/frontend/EVI-F06-11-curl-venta.png)

**Evidencia EVI-F06-12** — Bloque de verificación:

![Verificación](evidencias/frontend/EVI-F06-12-verificacion.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F06-01 | Ventas con estado Pagada / Anulada | EVI-F06-05 | PASS |
| AC-F06-02 | Siete signals y sin `ReactiveFormsModule` | EVI-F06-03, EVI-F06-12 | PASS |
| AC-F06-03 | «ya está en la venta» y 1 línea | EVI-F06-06 | PASS |
| AC-F06-04 | `saleDate` `…-05:00`, sin `toISOString` | EVI-F06-02, EVI-F06-12, tabla 06.5 | PASS |
| AC-F06-05 | POST con `clientId`, `saleDate`, `taxes`, `items` → 201 | EVI-F06-10, EVI-F06-11 | PASS |
| AC-F06-06 | Recarga y enlace `/ventas/3` | EVI-F06-08, tabla 06.5 | PASS |
| AC-F06-07 | Build 0 y `.css` sin reglas | EVI-F06-12 | PASS |
| Pruebas | `ng test` | — | NO APLICA (sin `.spec.ts`) |

Todos los AC pasan: se avanza a ISS-07.

---

## ISS-07 — Detalle de ventas y dashboard (cierre de la Fase I)

### Narrativa

Con ventas registradas, faltaba poder mirarlas: el detalle de una venta (con sus líneas y la opción de anularla), la lista de todas las líneas vendidas y un panel con las cifras del día. Las tres pantallas leen la API sin recalcular nada importante: muestran los importes que el backend guardó al registrar la venta. Con este ISS se cierra la Fase I: todas las rutas del Shell tienen su pantalla real y ya no queda ningún `Placeholder` en uso.

### Objetivo

Construir `SaleDetail` (`/ventas/:id`, con anulación), `SaleDetailList` (`/detalle-ventas`) y `Dashboard` (`/dashboard`), y comprobar que sus cifras coinciden con las que devuelve la API.

### Requisitos

- ISS-06 superado y la venta 3 registrada.
- Rol `ventas` de `demo_front` (incluye el detalle y el DELETE de ventas desde ISS-06).

### Construcción

```bash
ng generate component features/sales/sale-detail --skip-tests --defaults
ng generate component features/sale-details/sale-detail-list --skip-tests --defaults
ng generate component features/dashboard --skip-tests --defaults
```

#### 07.1 Detalle de venta (`/ventas/:id`)

- El `id` sale de `ActivatedRoute.snapshot.paramMap`. `forkJoin` combina `SaleApi.get(id)` con `ProductApi.list()`; el nombre de cada línea usa `productName` y, si faltara, el del catálogo.
- Cabecera: «Venta #3», «04/11/2026 11:30 · 5 unidades en 2 líneas» (unidades sumadas con `toNumber`), estado y tres tarjetas: Subtotal, Impuestos y Total.
- Líneas: producto, cantidad, precio unitario y total tal como llegan del servidor (no se recalculan).
- «Volver a ventas» regresa a la lista.
- **Anulación:** el botón «Anular venta» pide confirmación («¿Anular la venta #3? Quedará como anulada y su historial se conserva.»). Al aceptar llama a `SaleApi.voidSale(id)` → `DELETE /api/sale/sales/{id}/` (204), avisa «Venta anulada» y recarga: el estado pasa a «Anulada» y el botón se oculta con `@if (!isVoided())`.
- **Doble anulación:** `voidSale()` no hace nada si la venta ya está anulada (`isVoided()`); además, el backend es idempotente (`Sale.void()` no cambia una venta `cancelled`).

#### 07.2 Líneas (`/detalle-ventas`)

- Origen: `SaleDetailApi.list()` llama a `GET /api/sale/sales/` y aplana los `details` de cada venta (cada línea ya trae su `sale`).
- Columnas: Venta (`#id` enlazado a `/ventas/:id`), Producto, Cantidad, Precio unitario y Total línea.
- Búsqueda local por producto o venta. La etiqueta cuenta las unidades vendidas («10 unidades»).

#### 07.3 Dashboard (`/dashboard`)

- Carga con tres `GET` en paralelo: ventas, productos disponibles e insumos. «Recargar» los vuelve a pedir.

| Tarjeta | Cálculo (`computed`) |
|---|---|
| Ventas de hoy | Ventas `paid` cuyo día local coincide con hoy (`sameDay` en `core/utils/sale-date.ts`); debajo, «N ventas en total» |
| Total de hoy | Suma de `total` de esas ventas con `toNumber`; debajo, las ventas anuladas |
| Productos disponibles | `products().length` (de `/catalog/products/available/`) |
| Insumos activos | Insumos con `status: true` |

#### 07.4 Rutas

- `ventas/:id`, `detalle-ventas` y `dashboard` usan `loadComponent` dentro del Shell. La constante `placeholder` desaparece de `app.routes.ts` porque ninguna ruta la usa.
- `''` sigue redirigiendo a `insumos`; `construir` sigue fuera del Shell y `'**'` redirige a `construir`.

#### 07.5 Comprobación en el navegador

| Paso | Petición | Código | Resultado |
|---|---|---|---|
| Abrir `/ventas/3` | GET `/api/catalog/products/` y GET `/api/sale/sales/3/` | 200, 200 | «04/11/2026 11:30 · 5 unidades en 2 líneas», Pagada |
| Anular | DELETE `/api/sale/sales/3/` | **204** | Recarga; «Anulada»; el botón «Anular venta» desaparece |
| `GET /api/sale/sales/3/` | — | 200 | `"status": "cancelled"` |
| `/detalle-ventas` | GET `/api/sale/sales/` | 200 | 5 líneas, «10 unidades»; `#3` → `/ventas/3` |
| `/dashboard` (tras registrar la venta 4 de hoy por la API) | GET sales, products/available y supplies | 200 ×3 | 1 / $1.190,00 / 6 / 4, iguales a las cifras calculadas desde los GET |
| `/` | — | — | `/insumos` dentro de `app-shell` |
| `/construir` | ninguna | — | «Inicio», sin `app-shell` y **0** peticiones `/api` |

La venta 3 quedó anulada en la prueba, que era la única de hoy; por eso, para comprobar las cifras del panel con un valor distinto de cero, se registró la venta 4 (1 × «Pan de prueba», impuestos 190, total 1190) con `POST /api/sale/sales/`.

Cifras calculadas desde la API para compararlas con el panel:

```bash
curl -s http://localhost:8010/api/sale/sales/ -H "Authorization: Bearer $TOKEN"                # ventas de hoy, total y anuladas
curl -s http://localhost:8010/api/catalog/products/available/ -H "Authorization: Bearer $TOKEN" # productos disponibles
curl -s http://localhost:8010/api/catalog/supplies/ -H "Authorization: Bearer $TOKEN"           # insumos activos
```

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Cabecera del detalle | Subtotal y descuento | Subtotal, impuestos y total | El backend usa `taxes` |
| Anulación | Repone stock (148 → 149) | Solo cambia el estado a `cancelled` | El producto no tiene existencias |
| Líneas | `ProductSaleApi`, `sale.lines`, `lineTotal` | `SaleDetailApi`, `sale.details`, `total` | Contrato de HornoRaíz |
| Tarjeta «Bajo el mínimo» | Productos con `quantity <= minStock` | «Productos disponibles» | Sin existencias en producto |
| Tarjeta «Clientes activos» | `clients().length` | «Insumos activos» | No hay clientes; insumos ocupa su lugar desde ISS-01B |
| Venta adicional | — | Venta 4 registrada para comprobar el panel con datos de hoy | La venta de hoy quedó anulada en la prueba |
| `''` | Redirige a `clientes` | Redirige a `insumos` | Ídem |
| Pruebas | `sale-api.spec.ts`, `dashboard.spec.ts` (34 pruebas) | No aplica | El proyecto no usa `.spec.ts` |
| Botón volver | No especificado | «Volver a ventas» | Navegación del detalle |

### Explicación

- **Importes del servidor:** el detalle muestra lo que Django guardó (precio histórico de cada línea); si el precio del producto cambia mañana, la venta de hoy no cambia.
- **Anular no es borrar:** la venta sigue existiendo con estado `cancelled`; desaparece de los totales del día pero queda en el historial y en las líneas.
- **Ocultar el botón y validar en el método:** `@if (!isVoided())` evita el clic, y `voidSale()` lo vuelve a comprobar por si el estado cambió.
- **Panel derivado:** las cuatro cifras son `computed` sobre tres respuestas; «Recargar» trae datos nuevos y las cifras se recalculan solas.
- **Día local:** «hoy» se compara con la hora del navegador (`sameDay`), igual que la fecha con zona que se envía al registrar (ISS-06).

### Criterios de aceptación

- **AC-F07-01:** el detalle muestra los importes guardados por el servidor.
- **AC-F07-02:** la anulación confirma, hace `DELETE` (204) y no se puede repetir.
- **AC-F07-03:** las líneas se aplanan y enlazan a su venta.
- **AC-F07-04:** las cuatro cifras del panel coinciden con los `GET`.
- **AC-F07-05:** `/` entra a `/insumos` dentro del Shell.
- **AC-F07-06:** `/construir` queda fuera del Shell sin llamadas a la API.
- **AC-F07-07:** `ng build` con código 0 y los `.css` sin reglas.

### Verificación

```bash
ng build --verbose 2>&1 | grep -E "Initial total|shell|sale-detail|dashboard|sale-list|supply-list|recipe-list|product-list|construir"
for f in src/app/features/{sales,sale-details,dashboard}/**/*.css; do grep -q '[{}]' "$f" && echo "REGLAS EN $f"; done
grep -n "path:" src/app/app.routes.ts
curl -s http://localhost:8010/api/sale/sales/3/ -H "Authorization: Bearer $TOKEN"
```

`ng test` no se ejecuta: el proyecto no usa `.spec.ts`.

Resultado: build con código 0 y **583.36 kB** iniciales; *chunks* `shell` 60.72 kB, `product-list` 19.93 kB, `sale-list` 13.42 kB, `recipe-list` 10.80 kB, `supply-list` 10.52 kB, `construir` 8.07 kB, `sale-detail` 6.11 kB, `sale-detail-list` 4.27 kB y `dashboard` 4.03 kB; ningún `.css` con reglas; las rutas de Fase I completas; la venta 3 con `"status": "cancelled"`.

**Evidencia EVI-F07-01** — Generación de los tres componentes:

![Generar componentes](evidencias/frontend/EVI-F07-01-generar-componentes.png)

**Evidencia EVI-F07-02** — `sale-detail.ts`: carga, `isVoided` y `voidSale()`:

![sale-detail.ts](evidencias/frontend/EVI-F07-02-sale-detail-ts.png)

**Evidencia EVI-F07-03** — `sale-detail.html`:

![sale-detail.html](evidencias/frontend/EVI-F07-03-sale-detail-html.png)

**Evidencia EVI-F07-04** — `dashboard.ts` y `dashboard.html`:

![Dashboard código](evidencias/frontend/EVI-F07-04-dashboard.png)

**Evidencia EVI-F07-05** — Detalle de la venta 3 antes de anular:

![Detalle antes](evidencias/frontend/EVI-F07-05-detalle-antes.png)

**Evidencia EVI-F07-06** — Confirmación de la anulación:

![Confirmar anulación](evidencias/frontend/EVI-F07-06-confirmar-anulacion.png)

**Evidencia EVI-F07-07** — Venta anulada: estado «Anulada» y sin el botón:

![Detalle anulada](evidencias/frontend/EVI-F07-07-detalle-anulada.png)

**Evidencia EVI-F07-08** — Líneas de todas las ventas con el enlace `#3`:

![Detalle de ventas](evidencias/frontend/EVI-F07-08-detalle-ventas.png)

**Evidencia EVI-F07-09** — Dashboard: 1 / $1.190,00 / 6 / 4:

![Dashboard](evidencias/frontend/EVI-F07-09-dashboard.png)

**Evidencia EVI-F07-10** — `/construir` fuera del Shell:

![Construir](evidencias/frontend/EVI-F07-10-construir.png)

**Evidencia EVI-F07-11** — `sale-detail-list.ts` y las rutas finales de Fase I:

![Líneas y rutas](evidencias/frontend/EVI-F07-11-detalle-lineas-y-rutas.png)

**Evidencia EVI-F07-12** — Registro de Django: GET de la venta, DELETE 204 y recarga:

![Registro de Django](evidencias/frontend/EVI-F07-12-django-log.png)

**Evidencia EVI-F07-13** — Cifras del panel calculadas desde los GET:

![Cifras desde la API](evidencias/frontend/EVI-F07-13-kpi-desde-api.png)

**Evidencia EVI-F07-14** — `GET /api/sale/sales/3/` con `"status": "cancelled"`:

![curl anulada](evidencias/frontend/EVI-F07-14-curl-anulada.png)

**Evidencia EVI-F07-15** — Bloque de verificación:

![Verificación](evidencias/frontend/EVI-F07-15-verificacion.png)

### Problema encontrado

| Problema | Causa | Solución |
|---|---|---|
| `/ventas/3` redirigía a `/construir` en `ng serve`, aunque `ng build` compilaba | El servidor de desarrollo recompiló `dashboard.ts` antes de que `sameDay` existiera en `sale-date.ts`, quedó con ese error y siguió sirviendo la versión anterior, sin las rutas nuevas | Reiniciar `ng serve`; después compiló sin errores |

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F07-01 | Importes del servidor en cabecera y líneas | EVI-F07-05 | PASS |
| AC-F07-02 | Confirmación, DELETE 204, botón oculto, `cancelled` | EVI-F07-06, EVI-F07-07, EVI-F07-12, EVI-F07-14 | PASS |
| AC-F07-03 | 5 líneas y enlace `#3` → `/ventas/3` | EVI-F07-08 | PASS |
| AC-F07-04 | 1 / 1190.00 / 6 / 4 en el panel y desde la API | EVI-F07-09, EVI-F07-13 | PASS |
| AC-F07-05 | `/` → `/insumos` en el Shell | tabla 07.5 | PASS |
| AC-F07-06 | `/construir` sin Shell y 0 `/api` | EVI-F07-10, tabla 07.5 | PASS |
| AC-F07-07 | Build 0 y `.css` sin reglas | EVI-F07-15 | PASS |
| Pruebas | `ng test` | — | NO APLICA (sin `.spec.ts`) |

Todos los AC pasan: la Fase I queda cerrada y se avanza a ISS-08.

---

## ISS-08 — Autenticación JWT y refresh (inicio de la Fase II)

### Narrativa

La Fase I funcionó con un login automático de desarrollo. Desde aquí la sesión es real: una pantalla de login contra `/api/auth/login/`, un almacén de sesión con signals que sobrevive a F5, un interceptor que pone el `Bearer` y, cuando el access vence, lo renueva **una sola vez** aunque haya varias peticiones esperando, y otro interceptor que traduce los errores HTTP en avisos. El login no termina hasta tener el perfil y los **permisos efectivos** del usuario, que ISS-09 usará para los guards y el menú.

### Objetivo

Reemplazar el login automático por `SessionStore`, `AuthService`, `authInterceptor`, `errorInterceptor`, la pantalla `/login` y el perfil `/perfil`, y comprobar login, F5, refresh único, refresh inválido, logout y avisos de error contra el backend.

### Requisitos

- Fase I cerrada (ISS-07).
- `GET /api/auth/permissions/` en el backend (ver 08.0).

### Construcción

#### 08.0 Cambio en el backend: `GET /api/auth/permissions/`

La guía pide perfil y permisos al iniciar sesión; el backend de HornoRaíz no tenía la ruta de permisos (404 en ISS-00). Se agregó en `Backend/apps/security`:

- `rbac_views.py` — `PermissionsAPIView` (solo JWT, sin RBAC, igual que `/auth/profile/`). Devuelve `{ "permissions": [ { "method", "path", "roleId", "roleName" } ] }` con las concesiones activas del usuario, usando la misma cadena que `HasResourceAccess` (asignación, rol, concesión y recurso activos). `route_to_path()` convierte la ruta de Django al formato de la guía: `api/sale/sales/<int:pk>/` → `/api/sale/sales/:id`.
- `urls.py` — `path("auth/permissions/", PermissionsAPIView.as_view(), name="auth-permissions")`.
- `tests.py` — `EffectivePermissionsTests` (4 pruebas): conversión de rutas, 401 sin token, lista en camelCase y que una concesión inactiva no aparece.
- Documentado en el esquema OpenAPI con `extend_schema` (`operation_id="auth_permissions"`).

`python manage.py test apps.security`: **38 pruebas OK**. `spectacular --validate` termina con código 0; sus 3 errores son de `LoginAPIView`, `LogoutAPIView` y `RefreshAPIView`, que ya existían.

#### 08.1 Contrato

| Petición | Respuesta |
|---|---|
| `POST /api/auth/login/` (`username` o `email`, `password`) | Solo el par: `access`, `refresh`, `tokenType`, `accessExpiresIn`; 401 «Credenciales inválidas.» |
| `GET /api/auth/profile/` | El usuario directo: `id`, `username`, `email`, `firstName`, `lastName`, `status` |
| `GET /api/auth/permissions/` | `{ "permissions": [ ... ] }` (envuelto) |
| `POST /api/auth/refresh/` | Rota el par (el refresh anterior deja de servir) |
| `POST /api/auth/logout/` | 204; invalida el refresh |

#### 08.2 Modelos (`core/models/auth.model.ts`)

`LoginRequest`, `TokenPair`, `SessionUser` y `EffectivePermission` (reemplazan `User` y `SessionTokens` de ISS-02).

```bash
ng generate interceptor core/interceptors/auth --functional --skip-tests --defaults
ng generate interceptor core/interceptors/error --functional --skip-tests --defaults
ng generate component features/auth/login --skip-tests --defaults
ng generate component features/auth/profile --skip-tests --defaults
ng generate service core/services/session-store --skip-tests --defaults
ng generate service core/services/auth --skip-tests --defaults
```

#### 08.3 `SessionStore` (`core/services/session-store.ts`)

- Signals privadas `accessToken`, `refreshToken`, `user` y `permissions`, expuestas de solo lectura.
- `computed`: `isAuthenticated` (hay access), `permissionCount` y `roles` (ordenados y sin repetir).
- `localStorage` con la clave **`hornoraiz.session.v1`** (tokens, usuario y permisos).
- `restore()` en el constructor: al recargar (F5) vuelve a cargar la sesión; si `permissions` no es un arreglo o el JSON está dañado, la limpia.
- `canPermission("GET /api/sale/sales/12/")` compara método y ruta contra los permisos con `:id`, sin importar la query ni la barra final.

#### 08.4 `AuthService` (`core/services/auth.ts`)

- `login(credenciales)` → `POST /auth/login/`; guarda el par y llama a `me()`; no emite hasta tener perfil y permisos. Si algo falla, limpia la sesión.
- `me()` → `GET /auth/profile/` y `GET /auth/permissions/` en paralelo (`forkJoin`).
- `refresh()` → `POST /auth/refresh/` con el refresh guardado.
- `refreshAccess()` → una sola renovación en vuelo (`refreshInFlight ??= … shareReplay(1)`), compartida por todos los 401 simultáneos.
- `logout()` → `POST /auth/logout/` si hay refresh; ignora errores y siempre limpia la sesión.

#### 08.5 Interceptores

- **`authInterceptor`:** pone `Authorization: Bearer` si hay access y la URL es de la API y no es login, refresh ni logout. Ante un 401: sin refresh → limpia y va a `/login?returnUrl=…`; con refresh → `refreshAccess()` y reintenta con el access nuevo; si el refresh falla → limpia, avisa «Sesión vencida» y va a `/login?returnUrl=…`.
- **`errorInterceptor`:** avisos para `0` «Sin conexión con la API», `403` «Acceso denegado», `404` «Registro no encontrado», `409` «Dato duplicado» y `5xx` «Error del servidor», con el detalle de `toApiMessage`. Omite las rutas de sesión, el 400 (lo muestra el formulario) y el 401 (lo resuelve `authInterceptor`). El mismo aviso no se repite en 4 s.
- `app.config.ts`: `provideHttpClient(withInterceptors([authInterceptor, errorInterceptor]))`.
- Se eliminan `DevAuth`, `devAuthInterceptor`, `dev-credentials.ts` y `dev-credentials.example.ts` (y su línea de `.gitignore`).

#### 08.6 Login y perfil

- `/login`, fuera del Shell. Campos `identifier` y `password` (`Validators.required`); si el identificador tiene «@» se envía como `email`, si no como `username`. El error se muestra con `toApiMessage` en un `p-message`. Al entrar va a `returnUrl` (solo rutas internas y nunca `/login`) o a `/dashboard`. Diseño propio a pantalla completa: panel de marca a la izquierda y tarjeta crema a la derecha.
- `/perfil`, dentro del Shell: usuario, correo, estado, número de permisos y roles. «Refrescar desde el backend» (llama a `me()`) y «Salir» (llama a `logout()` y va a `/login`). Se agrega «Mi perfil» al menú.
- El `<p-toast>` pasa del Shell a `App` (ver Problemas).

#### 08.7 Comprobación en el navegador

| Paso | Peticiones | Resultado |
|---|---|---|
| Abrir `/insumos` sin sesión | GET supplies **401** | `/login?returnUrl=%2Finsumos` |
| Contraseña incorrecta | POST login **401** | Sigue en `/login` con «Credenciales inválidas.» |
| Login de `demo_front` | POST login 200 → GET profile 200 y GET **permissions** 200 → GET supplies 200 | Vuelve a `/insumos`; 21 permisos; roles inventario, productos, recetas y ventas |
| F5 en `/perfil` | — | Conserva la sesión (21 permisos, 4 roles) |
| Access cambiado por «basura» y abrir `/dashboard` | 3 GET **401** → **1** POST refresh **200** → 3 GET **200** | Un solo refresh para tres 401; el panel carga |
| `/ventas/99999` | GET sale **404** | Aviso «Registro no encontrado» |
| «Salir» en `/perfil` | POST logout **204** | `/login`; la clave `hornoraiz.session.v1` desaparece |
| Access y refresh cambiados por «basura» y abrir `/ventas` | 2 GET **401** → POST refresh **401** | Aviso «Sesión vencida» y `/login?returnUrl=%2Fventas`; sesión borrada |

No se reprodujeron: **409** (el backend de HornoRaíz no responde 409) y **403** desde la interfaz (`demo_front` tiene concesión para todo lo que muestran las pantallas).

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| `/api/auth/permissions/` | Existe en `pry-django` | Se agregó al backend (08.0) | Sin él, `me()` falla y el login limpia la sesión |
| Clave de `localStorage` | `storelab.session.v1` | `hornoraiz.session.v1` | Nombre propio |
| Perfil | `avatar`, `createdAt`, `updatedAt` | `firstName`, `lastName` | `ProfileSerializer` de HornoRaíz |
| Usuarios de prueba | `admin` (54 permisos) y `seller` (9) | `demo_front` (21 permisos, 4 roles) | No hay `seller`; la clave de `admin` es del dueño del repositorio |
| Refresh inválido (AC-08-08) | No reproducido | Reproducido: refresh 401 → «Sesión vencida» → login | — |
| `p-toast` | En el Shell | En `App` | El aviso «Sesión vencida» se muestra en `/login`, fuera del Shell |
| Menú | Sin enlace al perfil | «Mi perfil» en el menú | Navegar a `/perfil` |
| Login automático de Fase I | — | Eliminado | Lo reemplaza la sesión real |
| Pruebas del frontend | `auth.spec.ts`, `session-store.spec.ts`, `auth-interceptor.spec.ts` | No aplica | El proyecto no usa `.spec.ts` |

### Problemas encontrados

| Problema | Causa | Solución |
|---|---|---|
| Con refresh inválido, la app iba a `/login` pero el aviso «Sesión vencida» no aparecía | El `<p-toast>` estaba en el Shell y `/login` está fuera del Shell | Mover `<p-toast>` a `app.html`; el paquete inicial sube de 587 kB a 686 kB (por debajo del aviso de 750 kB) |

### Explicación

- **Login en dos pasos:** el login solo entrega tokens; la identidad (perfil) y el permiso (concesiones) se piden después con el token. La sesión no se da por iniciada hasta tener las tres cosas.
- **Un solo refresh:** si tres peticiones reciben 401 al mismo tiempo, las tres esperan la misma renovación; como el backend rota el refresh y detecta reuso (ISS-18), tres refresh en paralelo invalidarían la familia de tokens.
- **`returnUrl`:** quien llega a `/login` por una sesión vencida vuelve a la pantalla donde estaba; se aceptan solo rutas internas para no redirigir fuera de la aplicación.
- **Dos interceptores:** `authInterceptor` se ocupa de la identidad (401); `errorInterceptor`, de contarle al usuario lo demás (0, 403, 404, 409, 5xx), una sola vez por error.
- **`localStorage`:** permite que F5 no cierre la sesión; al salir se borra la clave y el backend invalida el refresh.

### Criterios de aceptación

- **AC-F08-01:** login con usuario o correo; credenciales inválidas muestran el mensaje del backend.
- **AC-F08-02:** el login no termina hasta tener perfil y permisos.
- **AC-F08-03:** la sesión se guarda en `hornoraiz.session.v1` y sobrevive a F5.
- **AC-F08-04:** `Bearer` en las peticiones de la API, menos login, refresh y logout.
- **AC-F08-05:** varios 401 simultáneos producen un solo refresh y reintentos correctos.
- **AC-F08-06:** `returnUrl` lleva de vuelta a la pantalla pedida.
- **AC-F08-07:** logout 204 y sesión local borrada.
- **AC-F08-08:** refresh inválido cierra la sesión con aviso y va a `/login`.
- **AC-F08-09:** avisos para 0, 403, 404, 409 y 5xx.
- **AC-F08-10:** `GET /api/auth/permissions/` en el backend con pruebas en verde.
- **AC-F08-11:** `ng build` con código 0 y los `.css` sin reglas.

### Verificación

```bash
ng build 2>&1 | grep -E "Initial total|login|profile|complete|ERROR|WARN"
grep -rn "DevAuth\|devAuthInterceptor\|dev-credentials" src || echo "sin login automático de desarrollo: correcto"
grep -n "withInterceptors" src/app/app.config.ts
grep -n "STORAGE_KEY =" src/app/core/services/session-store.ts
for f in src/app/features/auth/*/*.css; do grep -q '[{}]' "$f" && echo "REGLAS EN $f"; done
# Backend
python manage.py test apps.security
curl -s http://localhost:8010/api/auth/permissions/ -H "Authorization: Bearer $TOKEN"
```

`ng test` no se ejecuta: el proyecto no usa `.spec.ts`.

Resultado: build con código 0 (**685.81 kB** iniciales, *chunk* `login` de **31.02 kB**); sin restos del login automático; los dos interceptores registrados; la clave `hornoraiz.session.v1`; ningún `.css` con reglas; 38 pruebas del backend OK; `permissions` devuelve 21 filas para `demo_front` y 401 sin token.

**Evidencia EVI-F08-01** — Generación de interceptores, pantallas y servicios:

![Generar](evidencias/frontend/EVI-F08-01-generar.png)

**Evidencia EVI-F08-02** — `SessionStore`:

![SessionStore](evidencias/frontend/EVI-F08-02-session-store.png)

**Evidencia EVI-F08-03** — `AuthService` y los modelos de sesión:

![AuthService](evidencias/frontend/EVI-F08-03-auth-service.png)

**Evidencia EVI-F08-04** — `authInterceptor` y `errorInterceptor`:

![Interceptores](evidencias/frontend/EVI-F08-04-interceptores.png)

**Evidencia EVI-F08-05** — `login.ts` y `login.html`:

![Login código](evidencias/frontend/EVI-F08-05-login.png)

**Evidencia EVI-F08-06** — `profile.ts` y `app.config.ts` con los interceptores:

![Perfil y config](evidencias/frontend/EVI-F08-06-perfil-y-config.png)

**Evidencia EVI-F08-07** — Sin sesión, `/insumos` lleva a `/login?returnUrl=%2Finsumos`:

![Login sin sesión](evidencias/frontend/EVI-F08-07-login-sin-sesion.png)

**Evidencia EVI-F08-08** — Contraseña incorrecta: «Credenciales inválidas.»:

![Credenciales inválidas](evidencias/frontend/EVI-F08-08-credenciales-invalidas.png)

**Evidencia EVI-F08-09** — Login correcto: vuelve a `/insumos`:

![Login correcto](evidencias/frontend/EVI-F08-09-login-ok-returnurl.png)

**Evidencia EVI-F08-10** — `/perfil` después de F5: 21 permisos y 4 roles:

![Perfil tras F5](evidencias/frontend/EVI-F08-10-perfil-tras-f5.png)

**Evidencia EVI-F08-11** — Dashboard cargado tras tres 401 y un solo refresh:

![Refresh único](evidencias/frontend/EVI-F08-11-dashboard-tras-refresh.png)

**Evidencia EVI-F08-12** — Aviso «Registro no encontrado» en `/ventas/99999`:

![404](evidencias/frontend/EVI-F08-12-toast-404.png)

**Evidencia EVI-F08-13** — Refresh inválido: «Sesión vencida» y `/login?returnUrl=%2Fventas`:

![Sesión vencida](evidencias/frontend/EVI-F08-13-sesion-vencida.png)

**Evidencia EVI-F08-14** — Backend: `PermissionsAPIView` y `route_to_path`:

![Endpoint de permisos](evidencias/frontend/EVI-F08-14-endpoint-permisos.png)

**Evidencia EVI-F08-15** — Backend: pruebas de permisos efectivos y de `apps.security`:

![Pruebas del backend](evidencias/frontend/EVI-F08-15-pruebas-backend.png)

**Evidencia EVI-F08-16** — Login con cuatro claves, `GET /api/auth/permissions/` y 401 sin token:

![curl permisos](evidencias/frontend/EVI-F08-16-curl-permisos.png)

**Evidencia EVI-F08-17** — Registro de Django del recorrido (401, login, perfil, permisos, refresh, logout):

![Registro de Django](evidencias/frontend/EVI-F08-17-django-log.png)

**Evidencia EVI-F08-18** — Bloque de verificación del frontend:

![Verificación](evidencias/frontend/EVI-F08-18-verificacion.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F08-01 | Usuario o correo; «Credenciales inválidas.» | EVI-F08-08, EVI-F08-09 | PASS |
| AC-F08-02 | Login → profile y permissions antes de navegar | EVI-F08-17, tabla 08.7 | PASS |
| AC-F08-03 | `hornoraiz.session.v1` y F5 | EVI-F08-10 | PASS |
| AC-F08-04 | `Bearer` en la API; sin él en las rutas de sesión | EVI-F08-04 | PASS |
| AC-F08-05 | 3 × 401 → 1 refresh → 3 × 200 | EVI-F08-11, EVI-F08-17 | PASS |
| AC-F08-06 | `returnUrl=/insumos` | EVI-F08-07, EVI-F08-09 | PASS |
| AC-F08-07 | Logout 204 y clave borrada | tabla 08.7 | PASS |
| AC-F08-08 | Refresh 401 → «Sesión vencida» → `/login` | EVI-F08-13 | PASS |
| AC-F08-09 | Avisos de error | EVI-F08-12 (404) | PARCIAL (409 y 403 no reproducidos) |
| AC-F08-10 | Endpoint de permisos y 38 pruebas OK | EVI-F08-14 a EVI-F08-16 | PASS |
| AC-F08-11 | Build 0 y `.css` sin reglas | EVI-F08-18 | PASS |
| Pruebas del frontend | `ng test` | — | NO APLICA (sin `.spec.ts`) |

Pasan todos los AC salvo AC-F08-09, que queda parcial porque el 409 y el 403 no se reprodujeron (la guía tampoco reprodujo el 409). Se avanza a ISS-09.

---

## ISS-09 — Guards y RBAC en la interfaz

### Narrativa

Con la sesión y los permisos efectivos en memoria (ISS-08), la interfaz ya puede adaptarse a cada usuario: las rutas exigen sesión y la concesión que piden, el menú muestra solo lo que el usuario puede abrir, los botones de alta, edición, baja y anulación aparecen solo con su permiso y quien intenta entrar a algo sin permiso llega a una página «Acceso denegado». Todo esto es comodidad: la seguridad sigue en Django, que responde 401 o 403 aunque alguien se salte la interfaz.

### Objetivo

Agregar `authGuard`, `guestGuard`, `permissionGuard` y `authOnlyGuard`, el menú por permisos (`nav.config.ts`), la directiva `*appHasPermission`, la página `/forbidden` y el menú de usuario en el Header, y comprobarlos con un usuario completo (`demo_front`) y uno de solo lectura (`demo_lector`).

### Requisitos

- ISS-08 superado (`SessionStore.canPermission()` y `GET /api/auth/permissions/`).
- Un usuario con permisos limitados (ver 09.0).

### Construcción

#### 09.0 Usuario de solo lectura

Se creó en el backend `demo_lector` con el rol **`lector`**, equivalente al `seller` de la guía, con 5 concesiones de solo lectura: GET `/api/catalog/supplies`, `/api/catalog/products`, `/api/catalog/products/available`, `/api/sale/sales` y `/api/sale/sales/:id`. No tiene recetas ni escrituras. La contraseña no se guarda en el repositorio.

#### 09.1 Guards (`core/guards/`, funcionales)

```bash
ng generate guard core/guards/auth --functional --implements=CanActivate --skip-tests --defaults
ng generate guard core/guards/guest --functional --implements=CanActivate --skip-tests --defaults
ng generate guard core/guards/permission --functional --implements=CanActivate --skip-tests --defaults
ng generate guard core/guards/auth-only --functional --implements=CanActivate --skip-tests --defaults
ng generate directive shared/directives/has-permission --skip-tests --defaults
ng generate component features/auth/forbidden --skip-tests --defaults
```

| Guard | Comprueba | Si falla |
|---|---|---|
| `authGuard` | `isAuthenticated()` | `UrlTree` a `/login?returnUrl=…` |
| `guestGuard` | que **no** haya sesión (para `/login`) | `UrlTree` a `/dashboard` |
| `permissionGuard` | `route.data.permission` con `canPermission()` (sin `data.permission`, pasa) | `UrlTree` a `/forbidden?permission=…` |
| `authOnlyGuard` | alias de `authGuard`, para `/perfil` | igual que `authGuard` |

Todas las redirecciones usan `createUrlTree`, no `navigate`.

#### 09.2 Rutas

El Shell lleva `canActivate: [authGuard]`; `/login` lleva `guestGuard`; `/forbidden` no tiene guard; `''` dentro del Shell ahora redirige a `dashboard`.

```ts
{
  path: 'insumos',
  canActivate: [permissionGuard],
  data: { permission: 'GET /api/catalog/supplies' },
  loadComponent: () => import('./features/supplies/supply-list/supply-list').then((m) => m.SupplyList),
},
```

| Ruta | Permiso |
|---|---|
| `/dashboard` | `GET /api/sale/sales` |
| `/insumos` | `GET /api/catalog/supplies` |
| `/recetas` | `GET /api/catalog/recipes` |
| `/productos` | `GET /api/catalog/products` |
| `/ventas` | `GET /api/sale/sales` |
| `/ventas/nueva` | `POST /api/sale/sales` (va antes de `ventas/:id`) |
| `/ventas/:id` | `GET /api/sale/sales/:id` |
| `/detalle-ventas` | `GET /api/sale/sales` |
| `/perfil` | `authOnlyGuard` (solo sesión) |

`/ventas/nueva` carga `SaleList` con `data: { nueva: true }`; gracias a `withComponentInputBinding()`, el componente lo recibe como entrada `nueva` y abre el diálogo de nueva venta al entrar.

#### 09.3 Menú por permisos (`layout/shell/nav.config.ts`)

- `NAV`: grupo **Operación** con seis opciones (Dashboard, Insumos, Recetas, Productos, Ventas y Detalle de ventas), cada una con su `permission`. El grupo Seguridad llega en ISS-10.
- `visibleNav(can)`: función pura que deja las opciones permitidas y quita los grupos vacíos. `toMenuItems()` la convierte en `MenuItem[]` para `p-panelmenu`.
- En `shell.ts`, `navGroups` es un `computed` sobre `visibleNav`; si los permisos cambian («Actualizar permisos»), el menú se recalcula.
- Header: `showSession`, nombre, iniciales en el avatar y roles. Su menú de usuario (`p-menu` con `appendTo="body"`) tiene «Mi sesión» (`/perfil`), «Actualizar permisos» (`auth.me()`) y «Cerrar sesión» (`auth.logout()`). El pie del Aside muestra usuario, roles y número de permisos, con el botón de cerrar sesión.

#### 09.4 Botones por permiso (`*appHasPermission`)

`HasPermission` es una directiva estructural: un `effect()` lee `canPermission()` y crea o quita la vista con `ViewContainerRef`; el flag `rendered` evita recrearla si el resultado no cambia. Los botones se **ocultan**, no se deshabilitan.

| Pantalla | Alta | Edición | Baja / anulación |
|---|---|---|---|
| Insumos | `POST /api/catalog/supplies` | `PATCH /api/catalog/supplies/:id` | `PATCH /api/catalog/supplies/:id` (baja lógica) |
| Recetas | `POST /api/catalog/recipes` | `PATCH /api/catalog/recipes/:id` | `PATCH /api/catalog/recipes/:id` |
| Productos | `POST /api/catalog/products` | `PATCH /api/catalog/products/:id` | `DELETE /api/catalog/products/:id` |
| Ventas | `POST /api/sale/sales` | — | `DELETE /api/sale/sales/:id` (en el detalle) |

#### 09.5 Página 403 (`/forbidden`)

Tarjeta «Acceso denegado», «Permiso requerido» con el valor de `queryParamMap.get('permission')` y el botón «Ir al panel» (`/dashboard`). Fuera del Shell y con el diseño de HornoRaíz.

#### 09.6 Comprobación en el navegador

| Paso | Resultado |
|---|---|
| `/` sin sesión | `/login?returnUrl=%2Fdashboard` |
| `demo_front` (21 permisos) | Menú Operación con las 6 opciones; «Nuevo insumo» y 5 botones «Editar» en insumos; menú de usuario con «Mi sesión», «Actualizar permisos» y «Cerrar sesión» |
| `/login` con sesión | Vuelve a `/dashboard` (`guestGuard`) |
| `/ventas/nueva` con `demo_front` | Abre el diálogo «Nueva venta» |
| «Cerrar sesión» desde el menú de usuario | `/login` |
| `demo_lector` (5 permisos) | Menú sin Recetas; en insumos, productos y ventas no hay alta, edición ni baja; el detalle de venta no muestra «Anular venta» |
| `/ventas/nueva` con `demo_lector` | `/forbidden?permission=POST%20%2Fapi%2Fsale%2Fsales` |
| `/recetas` con `demo_lector` | `/forbidden?permission=GET%20%2Fapi%2Fcatalog%2Frecipes` |
| Backend con el token de `demo_lector` | `GET /api/auth/permissions/` lista sus 5 permisos; `POST /api/catalog/supplies/` → **403** «No tiene autorización para ejecutar esta operación.»; `GET` → **200** |

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Usuarios | `admin` (54 permisos) y `seller` (9) | `demo_front` (21) y `demo_lector` (5) | No hay `seller`; la clave de `admin` es del dueño del repositorio |
| Rutas y permisos | `/clientes`, `/tipos-producto`… con `GET /api/clients`… | `/insumos`, `/recetas`… con `GET /api/catalog/supplies`… | Rutas de HornoRaíz |
| `/ventas/nueva` | Ruta de la pantalla de alta | `SaleList` con `data.nueva`, que abre el diálogo | En ISS-06 la venta se registra en un diálogo |
| Baja de insumos y recetas | `DELETE /:id` | `PATCH /:id` | La baja es lógica por PATCH (ISS-03 e ISS-04) |
| `/admin/usuarios` → 403 | Comprobado | Se comprueba con `/ventas/nueva` y `/recetas` | Las pantallas de administración llegan en ISS-10 |
| Comprobación del 403 en el backend | `runserver` temporal con `API_ACCESS=rbac` | El backend de siempre (siempre RBAC) | No existe `API_ACCESS` (ISS-00) |
| «Mi perfil» en el menú lateral (ISS-08) | — | Pasa al menú de usuario del Header como «Mi sesión» | Como en la guía |
| Pruebas | `rbac-guards.spec.ts`, `has-permission.spec.ts`, `nav.config.spec.ts` | No aplica | El proyecto no usa `.spec.ts` |

### Explicación

- **Guards con `UrlTree`:** el router cancela la navegación y va directo al destino, sin cargar la pantalla prohibida ni hacer peticiones que terminarían en 403.
- **El permiso vive en la ruta:** `data.permission` usa el mismo formato que devuelve `/api/auth/permissions/` («MÉTODO /ruta»), así el guard, el menú y la directiva comparten una sola regla (`canPermission`).
- **Menú derivado:** `visibleNav` es pura, así que el mismo filtro sirve para el Aside y el Drawer y se recalcula solo cuando cambian los permisos.
- **Ocultar, no deshabilitar:** un usuario de solo lectura ve una lista limpia, sin botones que no puede usar.
- **La interfaz no es la seguridad:** el `curl` con el token de `demo_lector` muestra que Django rechaza el POST (403) aunque alguien llame a la API sin pasar por la interfaz.

### Criterios de aceptación

- **AC-F09-01:** sin sesión, cualquier ruta del Shell lleva a `/login` con `returnUrl`.
- **AC-F09-02:** con sesión, `/login` lleva a `/dashboard`.
- **AC-F09-03:** cada ruta declara su permiso y `permissionGuard` lo exige.
- **AC-F09-04:** sin permiso, la ruta lleva a `/forbidden` con el permiso requerido.
- **AC-F09-05:** el menú muestra solo las opciones permitidas.
- **AC-F09-06:** los botones de escritura se ocultan sin su permiso.
- **AC-F09-07:** el Header muestra la sesión y su menú de usuario.
- **AC-F09-08:** `/perfil` exige sesión y ningún permiso.
- **AC-F09-09:** el backend sigue respondiendo 403 sin la concesión.
- **AC-F09-10:** `ng build` con código 0 y los `.css` sin reglas.

### Verificación

```bash
ng build 2>&1 | grep -E "Initial total|forbidden|shell|complete|ERROR|WARN"
grep -c "canActivate" src/app/app.routes.ts
grep -rn "createUrlTree" src/app/core/guards
grep -rho 'appHasPermission="[^"]*"' src/app/features | sort
for f in src/app/features/auth/*/*.css; do grep -q '[{}]' "$f" && echo "REGLAS EN $f"; done
```

`ng test` no se ejecuta: el proyecto no usa `.spec.ts`.

Resultado: build con código 0 (**688.36 kB** iniciales, *chunk* `shell` de **18.51 kB**); 11 `canActivate` en las rutas; los tres guards redirigen con `createUrlTree`; nueve botones protegidos con `*appHasPermission`; ningún `.css` con reglas.

**Evidencia EVI-F09-01** — Generación de guards, directiva y página 403:

![Generar](evidencias/frontend/EVI-F09-01-generar.png)

**Evidencia EVI-F09-02** — `permissionGuard` y `authGuard`:

![Guards](evidencias/frontend/EVI-F09-02-guards.png)

**Evidencia EVI-F09-03** — Directiva `HasPermission` y plantilla de `/forbidden`:

![Directiva y 403](evidencias/frontend/EVI-F09-03-directiva-y-forbidden.png)

**Evidencia EVI-F09-04** — `nav.config.ts` con `NAV`, `visibleNav` y `toMenuItems`:

![nav.config](evidencias/frontend/EVI-F09-04-nav-config.png)

**Evidencia EVI-F09-05** — `Shell` con el menú derivado y el menú de usuario:

![Shell](evidencias/frontend/EVI-F09-05-shell.png)

**Evidencia EVI-F09-06** — `app.routes.ts` con guards y permisos:

![Rutas](evidencias/frontend/EVI-F09-06-rutas.png)

**Evidencia EVI-F09-07** — `demo_front`: menú completo, roles en el Header y menú de usuario:

![demo_front](evidencias/frontend/EVI-F09-07-front-menu-usuario.png)

**Evidencia EVI-F09-08** — `demo_front` en insumos: «Nuevo insumo», editar y dar de baja:

![demo_front insumos](evidencias/frontend/EVI-F09-08-front-insumos.png)

**Evidencia EVI-F09-09** — `demo_lector`: menú sin Recetas:

![demo_lector menú](evidencias/frontend/EVI-F09-09-lector-dashboard-menu.png)

**Evidencia EVI-F09-10** — `demo_lector` en insumos: sin alta, edición ni baja:

![demo_lector insumos](evidencias/frontend/EVI-F09-10-lector-insumos.png)

**Evidencia EVI-F09-11** — `demo_lector` en ventas: sin «Nueva venta»:

![demo_lector ventas](evidencias/frontend/EVI-F09-11-lector-ventas.png)

**Evidencia EVI-F09-12** — `demo_lector` en `/ventas/nueva`: «Acceso denegado» con `POST /api/sale/sales`:

![Forbidden](evidencias/frontend/EVI-F09-12-forbidden-nueva-venta.png)

**Evidencia EVI-F09-13** — `demo_front` en `/ventas/nueva`: abre el diálogo de nueva venta:

![Nueva venta](evidencias/frontend/EVI-F09-13-front-ventas-nueva.png)

**Evidencia EVI-F09-14** — Creación de `demo_lector` y el rol `lector`:

![Usuario lector](evidencias/frontend/EVI-F09-14-usuario-lector.png)

**Evidencia EVI-F09-15** — Backend con el token de `demo_lector`: permisos, POST 403 y GET 200:

![curl 403](evidencias/frontend/EVI-F09-15-curl-403.png)

**Evidencia EVI-F09-16** — Bloque de verificación:

![Verificación](evidencias/frontend/EVI-F09-16-verificacion.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F09-01 | `/` → `/login?returnUrl=%2Fdashboard` | tabla 09.6 | PASS |
| AC-F09-02 | `/login` con sesión → `/dashboard` | tabla 09.6 | PASS |
| AC-F09-03 | 11 `canActivate` y `data.permission` | EVI-F09-06, EVI-F09-16 | PASS |
| AC-F09-04 | `/forbidden?permission=…` | EVI-F09-12, tabla 09.6 | PASS |
| AC-F09-05 | Menú con 6 / 5 opciones según el usuario | EVI-F09-07, EVI-F09-09 | PASS |
| AC-F09-06 | Botones ocultos para `demo_lector` | EVI-F09-10, EVI-F09-11 | PASS |
| AC-F09-07 | Header con roles, avatar y menú de usuario | EVI-F09-07 | PASS |
| AC-F09-08 | `/perfil` con `authOnlyGuard` | EVI-F09-06 | PASS |
| AC-F09-09 | POST 403 y GET 200 con el token del lector | EVI-F09-15 | PASS |
| AC-F09-10 | Build 0 y `.css` sin reglas | EVI-F09-16 | PASS |
| Pruebas | `ng test` | — | NO APLICA (sin `.spec.ts`) |

Todos los AC pasan: se avanza a ISS-10.

---

## ISS-10 — Administración RBAC

### Narrativa

Hasta ISS-09 los roles y permisos se creaban con el shell de Django. En esta unidad la propia aplicación administra la matriz RBAC del backend (ISS-16 a ISS-23): usuarios, roles, recursos, asignaciones usuario → rol y concesiones rol → recurso. Cada pantalla está protegida por su permiso, el menú suma el grupo **Seguridad** y un administrador puede ver los permisos efectivos de cualquier usuario. El recorrido de prueba hace escrituras reales: crea un usuario y un rol, los enlaza, concede un permiso, comprueba que el usuario lo recibe y lo retira.

### Objetivo

Construir las cinco pantallas de `/admin/…` sobre una base común (`CrudService`), con baja lógica, «Retirar» y «Reactivar», y comprobar de punta a punta que una concesión creada desde la interfaz cambia lo que ve otro usuario.

### Requisitos

- ISS-09 superado (guards, `*appHasPermission`, `nav.config.ts`).
- Un usuario con permisos sobre `/api/users`, `/api/roles`, `/api/resources`, `/api/role-users` y `/api/resource-roles` (ver 10.0).

### Construcción

#### 10.0 Permisos para administrar

Se creó el rol **`seguridad`** con 25 concesiones (GET, POST, PATCH y DELETE sobre los cinco recursos RBAC, en lista y detalle) y se le asignó a `demo_front`, que pasa a tener 46 permisos.

#### 10.1 Modelos y servicios

```bash
ng generate interface core/models/user --type=model --defaults
ng generate interface core/models/role --type=model --defaults
ng generate interface core/models/resource --type=model --defaults
ng generate interface core/models/role-user --type=model --defaults
ng generate interface core/models/resource-role --type=model --defaults
ng generate component features/admin/users/user-list --skip-tests --defaults
ng generate component features/admin/roles/role-list --skip-tests --defaults
ng generate component features/admin/resources/resource-list --skip-tests --defaults
ng generate component features/admin/role-users/role-user-list --skip-tests --defaults
ng generate component features/admin/resource-roles/resource-role-list --skip-tests --defaults
```

| Modelo | Campos (serializers de `apps.security`) |
|---|---|
| `User` / `UserPayload` | `id`, `username`, `email`, `firstName`, `lastName`, `status`; `password` solo en el alta |
| `Role` | `id`, `name`, `description`, `status` |
| `Resource` | `id`, `name`, `method`, `route` (formato Django), `status` |
| `RoleUser` | `id`, `role`, `user`, `status` |
| `ResourceRole` | `id`, `resource`, `role`, `status` |

- `api.model.ts` suma `STATUS_OPTIONS` (Activo / Inactivo).
- `core/utils/http-method.ts`: `HTTP_METHODS`, `methodSeverity()` (color del `p-tag` de cada verbo) y `routeToPath()` (`api/sale/sales/<int:pk>/` → `/api/sale/sales/:id`, la misma conversión que hace el backend en `/auth/permissions/`).
- `features/admin/crud.ts`: clase base `CrudService<T, P>` con `list(status?)` (GET), `create` (POST), `update` (PATCH), `remove` (DELETE, baja lógica 204) y `reactivate` (PATCH `{"status":"active"}`). `UserApi`, `RoleApi`, `ResourceApi`, `RoleUserApi` y `ResourceRoleApi` solo declaran su recurso (`users`, `roles`, `resources`, `role-users`, `resource-roles`).

#### 10.2 Pantallas y rutas

Todas usan `canActivate: [permissionGuard]` con su `data.permission`.

| Ruta | Permiso | Columnas | Búsqueda |
|---|---|---|---|
| `/admin/usuarios` | `GET /api/users` | Usuario (avatar con iniciales, correo), Nombre, Estado, Acciones | usuario, correo, nombre |
| `/admin/roles` | `GET /api/roles` | Rol, Descripción, Estado, Acciones | nombre, descripción |
| `/admin/recursos` | `GET /api/resources` | Método (`p-tag`), Ruta (`/api/…/:id` y la ruta de Django), Nombre, Estado | verbo, ruta, nombre |
| `/admin/asignaciones` | `GET /api/role-users` | Usuario, Rol, Estado, Retirar / Reactivar | usuario, rol |
| `/admin/permisos` | `GET /api/resource-roles` | Método, Ruta, Rol, Estado, Retirar / Reactivar | rol, verbo y ruta |

Formularios:

- **Usuario:** `username` (obligatorio, 3–150), `email` (obligatorio, correo), `firstName`, `lastName`, `password` (obligatorio solo en el alta, mínimo 8) y `status`. En la edición la contraseña se deshabilita y el `PATCH` no la envía.
- **Rol:** `name` (2–30; se guarda en minúsculas, como los roles existentes), `description` (máx. 255; vacía como `null`) y `status`.
- **Recurso:** `method` (GET, POST, PUT, PATCH, DELETE), `route` (debe empezar por `api/`, formato de Django), `name` y `status`.
- **Asignación:** usuario y rol activos; alta con `status: 'active'`.
- **Concesión:** rol y recurso activos (el recurso se elige por «MÉTODO /ruta», con buscador); alta con `status: 'active'`.

Textos: «Nuevo usuario» / «Editar usuario»; avisos «Usuario creado», «Usuario actualizado», «Rol creado», «Rol asignado», «Permiso concedido», «Permiso retirado», «Permiso reactivado», «No se pudo guardar», «No se pudieron leer los permisos» y «No se pudo reactivar». Las bajas y los retiros piden confirmación (por ejemplo, «¿Retirar GET /api/catalog/supplies al rol «iss10»?»).

**«Ver permisos»** (botón con llave en usuarios): el backend no publica `/api/users/{id}/permissions/`, así que la pantalla lee asignaciones, concesiones, recursos y roles (`forkJoin`) y arma la misma cadena que `HasResourceAccess`: asignación, rol, concesión y recurso **activos**. Muestra método, ruta y rol.

#### 10.3 Menú «Seguridad»

`NAV` suma el grupo **Seguridad**: Usuarios (`GET /api/users`), Roles (`GET /api/roles`), Recursos (`GET /api/resources`), Asignaciones (`GET /api/role-users`) y Concesiones (`GET /api/resource-roles`). `visibleNav` lo oculta entero a quien no tenga ninguno de esos permisos.

#### 10.4 Primera pantalla permitida

`nav.config.ts` suma `firstAllowedRoute(can)`: la primera opción del menú que el usuario puede abrir, o `/perfil` si no hay ninguna. La usan el login (si no hay `returnUrl`), `guestGuard` y la ruta vacía del Shell (`redirectTo` como función). Antes los tres iban siempre a `/dashboard` (ver Problemas).

#### 10.5 Comprobación en el navegador (con escrituras reales)

| Paso | Petición | Código | Resultado |
|---|---|---|---|
| Login `demo_front` | — | — | Menú con Operación (6) y **Seguridad (5)** |
| `/admin/recursos` | GET `/api/resources/` | 200 | 77 recursos con verbo y ruta `:id` |
| «Ver permisos» de `demo_lector` | GET role-users, resource-roles, resources y roles | 200 ×4 | 5 filas con rol `lector` |
| Alta de `demo_iss10` | POST `/api/users/` | 201 | «Usuario creado» |
| Editar `demo_iss10` | PATCH `/api/users/4/` **sin `password`** | 200 | La contraseña aparece deshabilitada |
| Alta del rol «ISS10» | POST `/api/roles/` | 201 | Guardado como `iss10` |
| Asignar `iss10` a `demo_iss10` | POST `/api/role-users/` | 201 | «Rol asignado» |
| Repetir la asignación | POST `/api/role-users/` | **400** | «No se pudo guardar» con el mensaje de unicidad de Django |
| Conceder `GET /api/catalog/supplies` a `iss10` | POST `/api/resource-roles/` | 201 | «Permiso concedido» |
| «Ver permisos» de `demo_iss10` | 4 GET | 200 | `GET /api/catalog/supplies · iss10` |
| `demo_iss10` inicia sesión | — | — | Entra a `/insumos`; menú solo con Insumos |
| Retirar la concesión | DELETE `/api/resource-roles/129/` | 204 | Fila «Inactivo» con «Reactivar» |
| Reactivar la concesión | PATCH `/api/resource-roles/129/` con `{"status":"active"}` | 200 | Fila «Activo» |
| Retirarla otra vez y «Actualizar permisos» en la sesión de `demo_iss10` | DELETE 204; GET permissions 200 | — | «0 permisos vigentes»; menú vacío |
| Retirar asignación, desactivar rol y usuario | DELETE `/api/role-users/8/`, `/api/roles/8/`, `/api/users/4/` | 204 ×3 | Todo queda `inactive` |
| `demo_lector` en `/admin/usuarios` | — | — | `/forbidden?permission=GET%20%2Fapi%2Fusers`; su menú no tiene Seguridad |

El recorrido se hizo en dos tandas: la primera se detuvo al abrir la sesión de `demo_iss10` (ver Problemas) después de crear los datos y retirar la concesión; la segunda la reactivó y siguió desde ahí. En la base, `demo_iss10`, el rol `iss10`, la asignación y la concesión quedan inactivos.

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Usuario administrador | `admin` (54 permisos) | `demo_front` con el rol `seguridad` | La clave de `admin` es del dueño del repositorio |
| «Ver permisos» | `GET /api/users/{id}/permissions/` | Calculado en el frontend con cuatro listas | El backend no tiene ese endpoint; se decidió no tocarlo |
| Usuario | `avatar` (URL) | `firstName` y `lastName`; avatar con iniciales | `UserSerializer` de HornoRaíz |
| Nombre de rol | En MAYÚSCULAS | En minúsculas | Así están los roles del backend (`admin`, `inventario`…) |
| Recurso | `path` que empieza por `/api/` y `description` | `route` de Django que empieza por `api/` y `name` | `ResourceSerializer` y `seed_rbac` |
| Asignación repetida | 409 | 400 (validador de unicidad de DRF) | Así responde el backend |
| Escrituras reales | No ejecutadas (AC parciales) | Ejecutadas con `demo_iss10` y `iss10`, que quedan inactivos | Comprobar el alta, la concesión y la baja de verdad |
| Pruebas | `user-api.spec.ts`, `resource-role-api.spec.ts`, `user-list.spec.ts` | No aplica | El proyecto no usa `.spec.ts` |

### Problemas encontrados

| Problema | Causa | Solución |
|---|---|---|
| Un usuario sin permiso de ventas (`demo_iss10`) terminaba en «Acceso denegado» después de iniciar sesión, sin menú ni Header | El login, `guestGuard` y la ruta vacía llevaban siempre a `/dashboard`, que pide `GET /api/sale/sales` | `firstAllowedRoute()`: la primera pantalla del menú que el usuario puede abrir (10.4) |

### Explicación

- **`CrudService`:** las cinco tablas RBAC tienen el mismo contrato (lista, alta, PATCH y DELETE lógico), así que cada servicio solo dice su ruta.
- **Retirar y reactivar en lugar de borrar:** la unicidad (`role_user_unique`, `resource_role_unique`) impide crear dos veces la misma asignación; reactivar conserva el historial y evita el error.
- **«Ver permisos» en el frontend:** se aplica la misma regla que `HasResourceAccess` (los cuatro eslabones activos), así que el resultado coincide con lo que el backend autorizaría.
- **La concesión cambia la sesión de otro usuario:** los permisos viven en la sesión; «Actualizar permisos» vuelve a pedir `/auth/permissions/` y el menú se recalcula sin cerrar sesión.
- **Ningún componente decide por nombre de rol:** todo se decide por concesiones («MÉTODO /ruta»), así que un rol nuevo funciona sin cambiar código.

### Criterios de aceptación

- **AC-F10-01:** las rutas `/admin/…` están protegidas y llevan a `/forbidden` sin permiso.
- **AC-F10-02:** el grupo Seguridad tiene cinco opciones filtradas por permiso.
- **AC-F10-03:** la contraseña solo se pide en el alta; el `PATCH` no la envía.
- **AC-F10-04:** «Ver permisos» muestra método, ruta y rol.
- **AC-F10-05:** roles y recursos se crean y validan (cinco verbos, ruta `api/`).
- **AC-F10-06:** asignaciones y concesiones con ids, baja lógica y reactivación.
- **AC-F10-07:** ningún componente decide por nombre de rol.
- **AC-F10-08:** `ng build` con código 0 y los `.css` sin reglas.

### Verificación

```bash
ng build 2>&1 | grep -E "Initial total|complete|ERROR|WARN"
grep -n "admin/" src/app/app.routes.ts
grep -n "routerLink: '/admin" src/app/layout/shell/nav.config.ts
grep -rn "roleName ===\|roleLabel ===\|'admin'" src/app --include=*.ts || echo "ningún componente decide por nombre de rol: correcto"
for f in src/app/features/admin/*/*/*.css; do grep -q '[{}]' "$f" && echo "REGLAS EN $f"; done
```

`npm test` no se ejecuta: el proyecto no usa `.spec.ts`.

Resultado: build con código 0 (**691.14 kB** iniciales); cinco rutas `/admin/…` y cinco opciones de menú; ningún componente compara nombres de rol; ningún `.css` con reglas.

**Evidencia EVI-F10-01** — Generación de modelos, pantallas y servicios:

![Generar](evidencias/frontend/EVI-F10-01-generar.png)

**Evidencia EVI-F10-02** — `CrudService` y `RoleUserApi`:

![CrudService](evidencias/frontend/EVI-F10-02-crud-y-apis.png)

**Evidencia EVI-F10-03** — Modelo `Resource` y `http-method.ts`:

![Modelos y verbos](evidencias/frontend/EVI-F10-03-modelos-y-http-method.png)

**Evidencia EVI-F10-04** — `user-list.ts`: formulario, contraseña solo en el alta y «Ver permisos»:

![user-list.ts](evidencias/frontend/EVI-F10-04-user-list-ts.png)

**Evidencia EVI-F10-05** — `resource-role-list.ts`: concesiones, retirar y reactivar:

![resource-role-list.ts](evidencias/frontend/EVI-F10-05-resource-role-list.png)

**Evidencia EVI-F10-06** — `nav.config.ts` (grupo Seguridad, `firstAllowedRoute`) y rutas `/admin/…`:

![Menú y rutas](evidencias/frontend/EVI-F10-06-nav-y-rutas.png)

**Evidencia EVI-F10-08** — `/admin/recursos`: menú con Operación y Seguridad, 77 recursos:

![Recursos](evidencias/frontend/EVI-F10-08-recursos.png)

**Evidencia EVI-F10-09** — «Ver permisos» de `demo_lector`: 5 filas:

![Ver permisos](evidencias/frontend/EVI-F10-09-ver-permisos-lector.png)

**Evidencia EVI-F10-10** — Edición de `demo_iss10` con la contraseña deshabilitada:

![Editar usuario](evidencias/frontend/EVI-F10-10-editar-usuario.png)

**Evidencia EVI-F10-11** — Usuarios con `demo_iss10`:

![Usuarios](evidencias/frontend/EVI-F10-11-usuarios.png)

**Evidencia EVI-F10-12** — Rol `iss10` creado:

![Roles](evidencias/frontend/EVI-F10-12-roles.png)

**Evidencia EVI-F10-13** — Asignación repetida: 400 de Django en el aviso:

![Asignación repetida](evidencias/frontend/EVI-F10-13-asignacion-repetida.png)

**Evidencia EVI-F10-14** — Concesión `GET /api/catalog/supplies` a `iss10`, activa:

![Concesión](evidencias/frontend/EVI-F10-14-concesion.png)

**Evidencia EVI-F10-15** — `demo_iss10` con la concesión: entra a `/insumos` y su menú solo tiene Insumos:

![demo_iss10 con permiso](evidencias/frontend/EVI-F10-15-iss10-con-permiso.png)

**Evidencia EVI-F10-16** — Concesión retirada: «Inactivo» y «Reactivar»:

![Concesión retirada](evidencias/frontend/EVI-F10-16-concesion-retirada.png)

**Evidencia EVI-F10-17** — `demo_iss10` tras «Actualizar permisos»: 0 permisos y menú vacío:

![demo_iss10 sin permiso](evidencias/frontend/EVI-F10-17-iss10-sin-permiso.png)

**Evidencia EVI-F10-18** — `demo_lector` en `/admin/usuarios`: «Acceso denegado» con `GET /api/users`:

![Forbidden](evidencias/frontend/EVI-F10-18-lector-forbidden.png)

**Evidencia EVI-F10-19** — Creación del rol `seguridad` (25 concesiones) para `demo_front`:

![Rol seguridad](evidencias/frontend/EVI-F10-19-rol-seguridad.png)

**Evidencia EVI-F10-20** — Registro de Django de todas las escrituras: 201, 200, 201, 201, 400, 201, 204, 200, 204, 204, 204 y 204:

![Escrituras](evidencias/frontend/EVI-F10-20-django-escrituras.png)

**Evidencia EVI-F10-21** — Cuerpo del `PATCH` al editar un usuario, capturado en el navegador: sin `password`:

![PATCH sin password](evidencias/frontend/EVI-F10-21-patch-sin-password.png)

**Evidencia EVI-F10-22** — Bloque de verificación:

![Verificación](evidencias/frontend/EVI-F10-22-verificacion.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F10-01 | `permissionGuard` en las cinco rutas; `demo_lector` → `/forbidden` | EVI-F10-06, EVI-F10-18 | PASS |
| AC-F10-02 | Seguridad con 5 opciones para `demo_front`; oculto para `demo_lector` | EVI-F10-08, tabla 10.5 | PASS |
| AC-F10-03 | POST con contraseña (201); PATCH sin `password` (200) | EVI-F10-10, EVI-F10-20, EVI-F10-21 | PASS |
| AC-F10-04 | «Ver permisos» de `demo_lector` (5) y `demo_iss10` (1) | EVI-F10-09, tabla 10.5 | PASS |
| AC-F10-05 | Rol creado (`iss10`); formulario de recursos con 5 verbos y ruta `api/` | EVI-F10-03, EVI-F10-12 | PASS |
| AC-F10-06 | Asignación y concesión con ids; retirar 204 y reactivar 200 | EVI-F10-14, EVI-F10-16, EVI-F10-20 | PASS |
| AC-F10-07 | Sin comparaciones por nombre de rol | EVI-F10-22 | PASS |
| AC-F10-08 | Build 0 y `.css` sin reglas | EVI-F10-22 | PASS |
| Pruebas | `npm test` | — | NO APLICA (sin `.spec.ts`) |

Todos los AC pasan, incluidos los tres que la guía dejó parciales: se avanza a ISS-11.

---

## ISS-11 — Build, calidad y resolución de problemas (cierre)

### Narrativa

Con las dos fases construidas, esta unidad no agrega pantallas: comprueba que el proyecto se puede entregar. Se revisa que los dos `environment` apunten a la misma API, que el build de producción quede bajo el presupuesto, que la aplicación se pueda usar con teclado y en un celular, que el recorrido completo funcione con el **build compilado** (no solo con `ng serve`) y cómo servirlo para que recargar una ruta profunda no dé 404. Al final quedan la tabla de problemas que aparecieron en el proyecto y una lista de comprobación.

### Objetivo

Dejar el frontend de HornoRaíz listo para entregar: build de producción en verde, accesibilidad y responsive revisados, recorrido de Fase I y Fase II medido contra la API con el build servido, y los problemas frecuentes documentados con su causa y su solución.

### Requisitos

- ISS-00 a ISS-10 superados.
- Backend en `http://localhost:8010/api`.

### Construcción

#### 11.1 `environment` de producción

| Comando | Configuración | Archivo |
|---|---|---|
| `ng serve` | development | `environment.development.ts` |
| `ng build` | production (por defecto) | `environment.ts` |

Los dos tienen `apiUrl: 'http://localhost:8010/api'` (sin barra final); solo cambia `production`. Si divergieran, el build consultaría otra API y fallaría con 401, 404 o CORS sin que `ng serve` lo mostrara.

#### 11.2 `ng build` y presupuestos

```bash
ng build
```

`angular.json` (ISS-01 e ISS-02): `fileReplacements` en `configurations.development` y presupuestos `initial` 750 kB / 1 MB y `anyComponentStyle` 4 kB / 8 kB. Resultado: código 0, **691.14 kB** iniciales (159 kB transferidos), salida en `dist/hornoraiz-frontend/browser/` y una *chunk* por pantalla.

Si el presupuesto se supera, el orden es el de la guía: revisar que las rutas usen `loadComponent` y que no haya imports sin usar; solo después, ajustar el límite. En este proyecto pasó en ISS-08: el paquete subió de 587 kB a 686 kB al llevar `p-toast` a `App`, y se aceptó porque sigue bajo el aviso.

#### 11.3 Suite de pruebas

No aplica: el proyecto no usa `.spec.ts` (ver la nota al inicio del informe). Lo que la guía cubre con pruebas se midió en cada ISS contra la API real.

#### 11.4 Accesibilidad y responsive

| Punto | Comprobación | Resultado |
|---|---|---|
| Etiquetas | Cada campo con `<label for>` o `aria-label` (46 campos en las plantillas) | Todos, después de agregar `for="soloDisponibles"` al interruptor de productos |
| Botones de ícono | `aria-label` (`ariaLabel`) y `pTooltip` (17 botones) | Todos |
| Diálogos | `[modal]="true"`; 14 pulsaciones de `Tab` en «Nuevo insumo» | 14 de 14 se quedan dentro; `Esc` lo cierra |
| Errores | Mensaje junto al campo con `invalid && touched` | En todos los formularios (ISS-03 a ISS-10) |
| Estado | `p-tag` con texto («Activo», «Inactivo», «Pagada», «Anulada»), no solo color | Sí |
| 400 px | Sin Aside; el botón abre el Drawer; sin desplazamiento horizontal | `scrollWidth` 400 = `clientWidth` 400 |
| Tablas estrechas | `min-w-…` dentro de un contenedor con `overflow-x-auto` | Sí |
| Formularios | `grid gap-4 sm:grid-cols-2` | Sí |

#### 11.5 Recorrido de las dos fases (con el build de producción)

Se sirvió `dist/hornoraiz-frontend/browser/` con `npx serve@14.2.4 -s` en `127.0.0.1:4300` y se recorrió contra Django:

| Paso | Resultado |
|---|---|
| 1. `/insumos` sin sesión | `/login?returnUrl=%2Finsumos` |
| 2. Login de `demo_front` | Vuelve a `/insumos` |
| 3. CRUD de insumos (201, 200, filtro local, baja) | Medido en ISS-03 (EVI-F03-05 a EVI-F03-12) |
| 6. Venta con dos líneas (201, total del servidor) | Medido en ISS-06 (EVI-F06-07, EVI-F06-08) |
| 8. Anular venta (204, una sola vez) | Medido en ISS-07 (EVI-F07-05 a EVI-F07-07) |
| 11. `demo_lector` en `/admin/usuarios` | `/forbidden?permission=GET%20%2Fapi%2Fusers` |
| 13. `POST /api/catalog/supplies/` con el token de `demo_lector` | **403**; el `GET` da 200 |
| 14-15. Conceder y retirar un permiso desde la interfaz | Medido en ISS-10 (EVI-F10-14 a EVI-F10-17) |
| 16. Refresh revocado en el servidor y access vencido | 2 GET 401 → **1** POST refresh 401 → «Sesión vencida» → `/login?returnUrl=%2Fventas`, sin bucles |
| 17. Cerrar sesión | `/login`; `hornoraiz.session.v1` borrada |

Para el paso 16, el refresh se invalidó con `POST /api/auth/logout/` (204) y el access se cambió por un valor inválido; el registro de Django muestra un único `POST /api/auth/refresh/` (401).

#### 11.6 Problemas frecuentes (los que aparecieron en HornoRaíz)

| Síntoma | Causa | Solución | ISS |
|---|---|---|---|
| `curl` a `127.0.0.1:8000` respondía `server: envoy` | El puerto 8000 lo ocupa el gateway de un Supabase del VPS | Django en 8010 y `apiUrl` en 8010 | 00 |
| `curl http://127.0.0.1:4200/` daba `000` | `ng serve` solo escuchaba en IPv6 (`[::1]`) | `ng serve --host 127.0.0.1` | 01 |
| El sol decorativo seguía visible con `hidden` | `.pi` de PrimeIcons fija `display` fuera de las capas | `hidden!` / `sm:block!` | 01A |
| Botón ☰ vacío | `pButton` de PrimeNG 22 no tiene `icon` | `<i class="pi …">` dentro del botón | 01B |
| Lupa del buscador invisible | `p-inputicon` no tiene `styleClass` | `<p-inputicon><i class="pi pi-search"></i></p-inputicon>` | 03 |
| `p-message` pegado a la tabla | `styleClass` no le aplica margen | Envolverlo en un `div` con `mb-4` | 03 |
| Baja de insumos con 500 | El `DELETE` de catálogo borra y choca con `PROTECT` | Baja lógica por `PATCH {"status": false}` | 03 |
| `'p-sortIcon' is not a known element` | Selector de PrimeNG 22 | `<p-sort-icon>` | 03 (ya conocido) |
| Importes o cantidades raros | Llegan como texto (`"12.50"`, `"2.00"`) | `Money = string`; `toNumber()` para calcular; `DecimalPipe` / `CurrencyPipe` para mostrar | 02, 06 |
| `ng serve` servía una versión vieja sin rutas nuevas | Recompiló con un import que todavía no existía y no se recuperó | Reiniciar `ng serve` | 07 |
| El login nunca terminaba | El backend no tenía `/api/auth/permissions/` | Endpoint nuevo en `apps/security` | 08 |
| «Sesión vencida» no aparecía en `/login` | `p-toast` vivía en el Shell | `p-toast` en `App` | 08 |
| Usuario sin permiso de ventas caía en «Acceso denegado» al entrar | Todo iba a `/dashboard` | `firstAllowedRoute()` | 10 |
| Asignación repetida rechazada | Unicidad `role_user_unique` (400) | Reactivar la fila en lugar de crear otra | 10 |
| Recargar `/admin/permisos` en el build daba 404 | El servidor estático no tiene regla de SPA | Servir con `serve -s` (o la regla equivalente de nginx/Apache) | 11 |
| `403` con un botón visible | La clave de `data.permission` o `*appHasPermission` no coincide con `/api/auth/permissions/` | Comparar con «Ver permisos» y pulsar «Actualizar permisos» | 09 |

#### 11.7 Servir el build

```bash
ng build
npx serve@14.2.4 -s dist/hornoraiz-frontend/browser -l tcp://127.0.0.1:4300
```

`-s` devuelve `index.html` en cualquier ruta (regla de SPA). Comparación:

| Servidor | `/` | `/admin/permisos` (recarga) |
|---|---|---|
| `python -m http.server 4301` (sin regla de SPA) | 200 | **404** |
| `serve -s` en 4300 | 200 | **200**, con `<app-root>` y el título «HornoRaíz · Angular 22» |

Para publicar en un subdirectorio: `ng build --base-href /hornoraiz/`.

### Lista de comprobación

- [x] Los dos `environment` con el mismo `apiUrl`, sin barra final.
- [x] `ng build` con código 0 y bajo 750 kB.
- [x] Todas las pantallas cargadas con `loadComponent`.
- [x] Ningún `.css` de componente con reglas (estilo con Tailwind y tokens `[dt]`).
- [x] Campos con etiqueta, botones de ícono con `aria-label`, diálogos que retienen el foco y se cierran con `Esc`.
- [x] A 400 px: sin Aside, Drawer y sin desplazamiento horizontal.
- [x] Sin sesión → login con `returnUrl`; con sesión → primera pantalla permitida.
- [x] Un solo refresh para varios 401; refresh inválido → «Sesión vencida» y login, sin bucles.
- [x] Menú, botones y rutas según los permisos; el backend responde 403 aunque se salte la interfaz.
- [x] Ninguna contraseña de prueba en el repositorio.
- [x] Build servido con regla de SPA.

### Adaptaciones frente a la guía

| Tema | Guía | HornoRaíz | Motivo |
|---|---|---|---|
| Suite de pruebas | `npm test -- --watch=false` (49 pruebas) | No aplica | El proyecto no usa `.spec.ts` |
| Recorrido | Con `ng serve` | Con el build de producción servido con `serve -s` | Comprobar lo que se entrega |
| Usuarios | `admin` y `seller` | `demo_front` y `demo_lector` | Ver ISS-09 |
| Pasos de escritura (3, 6, 8, 14, 15) | Parciales | Medidos en ISS-03, ISS-06, ISS-07 e ISS-10 | Sin repetir datos de prueba |
| `Tab` en el diálogo | Pendiente | Medido: 14 de 14 dentro | — |
| Servidor estático | No nombrado | `serve@14.2.4 -s`, comparado con `python -m http.server` | Mostrar la regla de SPA |
| Tabla de problemas | Problemas del curso | Problemas reales de este proyecto | — |

### Criterios de aceptación

- **AC-F11-01:** los dos `environment` apuntan a la misma API.
- **AC-F11-02:** `fileReplacements` activo en desarrollo.
- **AC-F11-03:** `ng build` con código 0 y bajo el presupuesto.
- **AC-F11-04:** suite de pruebas.
- **AC-F11-05:** accesibilidad y responsive revisados.
- **AC-F11-06:** recorrido de las dos fases contra la API.
- **AC-F11-07:** problemas frecuentes documentados con causa y solución.
- **AC-F11-08:** lista de comprobación.

### Verificación

**Evidencia EVI-F11-01** — `environment`, presupuestos y `ng build` de producción (código 0, 691.14 kB):

![Build](evidencias/frontend/EVI-F11-01-build.png)

**Evidencia EVI-F11-02** — `environment.ts` y `angular.json`:

![Environment y angular.json](evidencias/frontend/EVI-F11-02-environments-y-angular.png)

**Evidencia EVI-F11-03** — Recargar `/admin/permisos`: 404 sin regla de SPA y 200 con `serve -s`:

![Regla de SPA](evidencias/frontend/EVI-F11-03-spa-fallback.png)

**Evidencia EVI-F11-04** — Revisión de etiquetas y `aria-label` en las plantillas:

![Accesibilidad](evidencias/frontend/EVI-F11-04-accesibilidad.png)

**Evidencia EVI-F11-05** — Diálogo «Nuevo insumo» con el foco retenido tras 14 `Tab` (build de producción):

![Tab en el diálogo](evidencias/frontend/EVI-F11-05-dialogo-tab.png)

**Evidencia EVI-F11-06** — Refresh revocado: «Sesión vencida» y `/login?returnUrl=%2Fventas`:

![Refresh revocado](evidencias/frontend/EVI-F11-06-refresh-revocado.png)

**Evidencia EVI-F11-07** — 400 px: sin Aside ni desplazamiento horizontal:

![400 px](evidencias/frontend/EVI-F11-07-400px.png)

**Evidencia EVI-F11-08** — 400 px: el botón abre el Drawer:

![Drawer a 400 px](evidencias/frontend/EVI-F11-08-400px-drawer.png)

**Evidencia EVI-F11-09** — Registro de Django del recorrido: logout 204, dos 401 y un solo refresh 401:

![Registro de Django](evidencias/frontend/EVI-F11-09-django-recorrido.png)

**Evidencia EVI-F11-10** — Token de `demo_lector`: permisos, POST 403 y GET 200:

![curl 403](evidencias/frontend/EVI-F11-10-curl-403.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F11-01 | `apiUrl` igual en los dos archivos | EVI-F11-01 | PASS |
| AC-F11-02 | `fileReplacements` en development | EVI-F11-01, EVI-F11-02 | PASS |
| AC-F11-03 | Build 0, 691.14 kB < 750 kB | EVI-F11-01 | PASS |
| AC-F11-04 | Suite de pruebas | — | NO APLICA (sin `.spec.ts`) |
| AC-F11-05 | 46 campos y 17 botones; `Tab` 14/14; `Esc`; 400 px | EVI-F11-04, EVI-F11-05, EVI-F11-07, EVI-F11-08 | PASS |
| AC-F11-06 | Pasos 1, 2, 11, 13, 16 y 17 con el build; 3, 6, 8, 14 y 15 en sus ISS | EVI-F11-06, EVI-F11-09, EVI-F11-10, tabla 11.5 | PASS |
| AC-F11-07 | 16 problemas reales con causa y solución | tabla 11.6 | PASS |
| AC-F11-08 | Lista de comprobación completa | Lista de comprobación | PASS |

Todos los AC que aplican pasan. El frontend de HornoRaíz queda cerrado: Fase I (ISS-01 a ISS-07) y Fase II (ISS-08 a ISS-11).

---

## ISS-12 — Matriz de permisos (extensión fuera de la guía)

### Narrativa

Con ISS-10 la aplicación ya administra la matriz RBAC, pero conceder un permiso es una fila a la vez: elegir un rol, buscar «GET /api/catalog/recipes» en una lista de 77 recursos y repetir lo mismo para `/api/catalog/recipes/:id`. Para que un rol lea, cree, edite y elimine recetas hay que hacer seis concesiones. Esta extensión, que no está en la guía, añade una pantalla de casillas: a la izquierda los roles y a la derecha una tabla con una fila por cada tabla del negocio y cuatro columnas CRUD. Marcar o desmarcar casillas y pulsar «Guardar» se traduce en las concesiones que hagan falta en `/api/resource-roles/`.

### Objetivo

Administrar los permisos de cada rol como una matriz tabla × Crear/Leer/Actualizar/Eliminar, sin tocar el backend: se usan los mismos servicios de ISS-10 (`RoleApi`, `ResourceApi`, `ResourceRoleApi`) y el backend sigue validando cada petición con `HasResourceAccess`.

### Requisitos

- ISS-10 superado: servicios RBAC con baja lógica y reactivación.
- `demo_front` con el rol `seguridad` (GET, POST, PATCH y DELETE sobre `/api/resource-roles`, `/api/roles` y `/api/resources`).
- `demo_lector` con el rol `lector` para comprobar el efecto en otra sesión.

### Construcción

#### 12.1 Modelo de la matriz

`src/app/core/models/permission-matrix.model.ts` define las cuatro acciones y cómo cae cada verbo HTTP:

| Verbo | Acción |
|---|---|
| `POST` | `create` (Crear) |
| `GET` | `read` (Leer) |
| `PUT`, `PATCH` | `update` (Actualizar) |
| `DELETE` | `delete` (Eliminar) |

Una `MatrixRow` es una tabla del negocio (`/api/catalog/recipes`); cada una de sus cuatro celdas guarda los recursos que le corresponden. Así, `GET /api/catalog/recipes` y `GET /api/catalog/recipes/:id` caen en la misma casilla «Leer».

#### 12.2 Construir la matriz a partir de los recursos

`src/app/core/utils/permission-matrix.ts` contiene funciones puras:

- `resourceKey(route)`: usa `routeToPath` de ISS-10 y quita el `:id` final, de modo que `api/catalog/recipes/<int:pk>/` queda como `/api/catalog/recipes`.
- `rowLabel(key)`: nombre en pantalla según el último tramo de la ruta (`recipe-supplies` → «Insumos por receta»).
- `buildMatrix(resources)`: agrupa los recursos activos por tabla y acción. Con los 77 recursos de la semilla salen **14 filas**. `/api/catalog/products/available` es una fila aparte que solo tiene «Leer».

#### 12.3 Componente `features/admin/permission-matrix`

```bash
ng generate component features/admin/permission-matrix --skip-tests --defaults
```

`permission-matrix.ts` carga en paralelo roles, recursos y concesiones (`forkJoin`) y trabaja con signals:

- **Estado de cada casilla** según las concesiones activas del rol: `all` si todos sus recursos están concedidos, `some` si solo una parte y `none` si ninguno. El estado `some` se muestra como casilla indeterminada (–). Es el caso del rol `lector`, que tiene `GET /api/catalog/supplies` pero no `GET /api/catalog/supplies/:id`.
- **Borrador (`draft`)**: los clics no llaman a la API, solo guardan el valor deseado por casilla. La casilla cambiada se resalta en ámbar y el botón muestra «Guardar cambios (n)». «Descartar» vacía el borrador. Al cambiar de rol con cambios pendientes se pide confirmación.
- **Atajos**: «Marcar todo», «Desmarcar todo», «todo / nada» por columna (aplica a las filas visibles) y ✓ / ✕ por fila.
- **Guardar**: por cada casilla cambiada y cada recurso de esa casilla:
  - marcar, si la concesión no existe → `POST /api/resource-roles/` con `{role, resource, status: 'active'}`;
  - marcar, si la concesión existe inactiva → `PATCH /api/resource-roles/:id/` con `{status: 'active'}` (la restricción `resource_role_unique` no permite un segundo POST);
  - desmarcar, si la concesión está activa → `DELETE /api/resource-roles/:id/` (baja lógica).
- **Rol propio**: si el rol elegido es uno de los del usuario se muestra un aviso, y tras guardar se vuelve a pedir `/auth/profile/` y `/auth/permissions/` (`AuthService.me()`) para que el menú y los botones se recalculen sin cerrar sesión.
- **Solo lectura**: si falta POST, PATCH o DELETE sobre `/api/resource-roles`, las casillas se ven deshabilitadas y no aparecen los botones de edición.

La plantilla usa Tailwind con la paleta de la aplicación. La tabla es una `<table>` nativa con `caption`, `th scope` y un `aria-label` en cada casilla («Leer Recetas»). El `.css` queda sin reglas, como en el resto de pantallas. Al pasar el cursor por una casilla se ven las rutas exactas de Django que cubre.

#### 12.4 Ruta y menú

```ts
// app.routes.ts, dentro del Shell
{
  path: 'admin/matriz',
  title: 'Matriz de permisos · HornoRaíz',
  canActivate: [permissionGuard],
  data: { permission: 'GET /api/resource-roles' },
  loadComponent: () =>
    import('./features/admin/permission-matrix/permission-matrix').then((m) => m.PermissionMatrix),
},
```

En `nav.config.ts`, el grupo **Seguridad** suma «Matriz de permisos» (`pi pi-th-large`) con el mismo permiso. La pantalla de «Concesiones» de ISS-10 se mantiene para ver cada fila con su estado.

### Origen y diferencias con la referencia

La idea viene de la sección final «CRUD RBAC – roles y permisos» del informe de WayuuTravel (repositorio `bdii-2026ii-gonzalezballestaj`). Se reescribió para HornoRaíz con estos cambios:

| WayuuTravel | HornoRaíz |
|---|---|
| Servicio `security-api.ts` propio | Reutiliza `RoleApi`, `ResourceApi` y `ResourceRoleApi` de ISS-10 |
| Estilos en `permissions-matrix.css` (morado) | Tailwind con la paleta de HornoRaíz; `.css` sin reglas |
| Casilla marcada solo si todo está concedido | Tres estados: concedida, parcial (–) y sin conceder |
| Etiquetas de su dominio (clientes, paquetes…) | Las 14 tablas de HornoRaíz |
| Sin control de permisos en la pantalla | Ruta con `permissionGuard`, menú filtrado y modo solo lectura |
| — | Columnas y filas completas, aviso de rol propio, recarga de la sesión propia y confirmación al cambiar de rol con cambios pendientes |

### Explicación

- **No hay endpoint nuevo:** una casilla es solo una forma de ver varias filas de `resource_roles`; el backend no cambia y sigue siendo quien decide (`HasResourceAccess`).
- **Lista y detalle juntos:** para el usuario «leer recetas» es una sola cosa, aunque en Django son dos rutas. Agruparlas evita dejar la lista sin el detalle, o al revés, por descuido. Las concesiones antiguas que solo cubren una de las dos se ven como parciales y no se ocultan.
- **Reactivar en lugar de crear:** se conserva el historial (`created_at`) y se respeta la unicidad (rol, recurso).
- **Nada se decide por nombre de rol:** el aviso de «rol propio» compara con los roles de la sesión, pero los permisos siguen evaluándose por concesión.

### Criterios de aceptación

- **AC-F12-01:** la matriz agrupa los 77 recursos en 14 tablas × 4 acciones y muestra el estado parcial.
- **AC-F12-02:** marcar y guardar crea (POST) o reactiva (PATCH) las concesiones; desmarcar las retira (DELETE lógico).
- **AC-F12-03:** el cambio llega a otro usuario: `demo_lector` ve «Recetas» tras la concesión y vuelve a `/forbidden` al retirarla.
- **AC-F12-04:** el borrador se puede descartar y el contador refleja solo los cambios reales.
- **AC-F12-05:** la ruta está protegida, aparece en el menú de Seguridad y avisa cuando se edita un rol propio.
- **AC-F12-06:** `ng build` de producción con código 0 y sin avisos; a 400 px no hay desplazamiento horizontal.

### Verificación

Recorrido real con el build de desarrollo (`ng serve`) contra Django en `:8010`:

| Paso | Acción | Petición | Resultado |
|---|---|---|---|
| 1 | `demo_front` abre `/admin/matriz` y elige `lector` | GET roles, resources, resource-roles | 14 filas, 2 casillas completas; Insumos y Productos · Leer parciales |
| 2 | `demo_lector` entra | — | Menú sin «Recetas» |
| 3 | Marcar Recetas · Leer | — | Casilla ámbar, «Guardar cambios (1)» |
| 4 | Guardar | 2 × `POST /api/resource-roles/` → 201 (`{"role":6,"resource":16,…}` y `resource 14`) | «2 concesiones actualizadas para «lector»» |
| 5 | `demo_lector` vuelve a entrar | `GET /api/catalog/recipes/` → 200 | Menú con «Recetas»; la lista carga 6 recetas |
| 6 | Desmarcar y guardar | 2 × `DELETE /api/resource-roles/130/`, `131/` → 204 | `demo_lector` vuelve a `/forbidden?permission=GET /api/catalog/recipes` |
| 7 | Marcar otra vez y guardar | 2 × `PATCH …/130/`, `131/` con `{"status":"active"}` → 200 | Reactivación, sin un POST duplicado |
| 8 | Desmarcar y guardar | 2 × `DELETE` → 204 | `lector` queda como al principio (5 concesiones activas) |
| 9 | «Marcar todo» y «Descartar» | — | «Guardar cambios (50)» → «Guardar cambios» |
| 10 | Elegir `seguridad` (rol de `demo_front`) | — | Aviso de rol propio |
| 11 | 400 px | — | `scrollWidth` = 400 |

```bash
ng build --configuration production
```

Resultado: código 0, sin avisos, **693.91 kB** iniciales (por debajo de 750 kB); `permission-matrix` es un chunk diferido de 16.39 kB.

`npm test` no se ejecuta: el proyecto no usa `.spec.ts`.

**Evidencia EVI-F12-01** — Modelo de la matriz y `permission-matrix.ts` (funciones puras):

![Modelo y utilidades](evidencias/frontend/EVI-F12-01-modelo-y-util.png)

**Evidencia EVI-F12-02** — Componente `PermissionMatrix` y menú con «Matriz de permisos»:

![Componente y menú](evidencias/frontend/EVI-F12-02-componente-y-ruta.png)

**Evidencia EVI-F12-03** — Matriz del rol `lector`: Leer concedido en Productos disponibles y Ventas, parcial en Insumos y Productos:

![Matriz de lector](evidencias/frontend/EVI-F12-03-matriz-lector.png)

**Evidencia EVI-F12-04** — Cambio pendiente en Recetas · Leer y «Guardar cambios (1)»:

![Cambio pendiente](evidencias/frontend/EVI-F12-04-cambio-pendiente.png)

**Evidencia EVI-F12-05** — Guardado: «2 concesiones actualizadas para «lector»» y 3 casillas concedidas:

![Guardado](evidencias/frontend/EVI-F12-05-guardado.png)

**Evidencia EVI-F12-06** — `demo_lector` con «Recetas» en el menú y la lista cargada:

![Lector con recetas](evidencias/frontend/EVI-F12-06-lector-recetas.png)

**Evidencia EVI-F12-07** — Tras retirar el permiso, `demo_lector` llega a `/forbidden`:

![Lector sin recetas](evidencias/frontend/EVI-F12-07-lector-forbidden.png)

**Evidencia EVI-F12-08** — Aviso al editar `seguridad`, un rol propio:

![Rol propio](evidencias/frontend/EVI-F12-08-rol-propio.png)

**Evidencia EVI-F12-09** — 400 px: roles arriba y matriz debajo, sin desplazamiento horizontal:

![400 px](evidencias/frontend/EVI-F12-09-400px.png)

**Evidencia EVI-F12-10** — `ng build --configuration production`:

![Build](evidencias/frontend/EVI-F12-10-build.png)

**Evidencia EVI-F12-11** — Registro de Django: POST 201, DELETE 204 y PATCH 200 sobre `/api/resource-roles/`:

![Registro de Django](evidencias/frontend/EVI-F12-11-django-escrituras.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-F12-01 | 14 filas; casillas parciales en Insumos y Productos | EVI-F12-01, EVI-F12-03 | PASS |
| AC-F12-02 | POST 201, PATCH 200 y DELETE 204 | EVI-F12-05, EVI-F12-11 | PASS |
| AC-F12-03 | `demo_lector`: Recetas visible y luego `/forbidden` | EVI-F12-06, EVI-F12-07 | PASS |
| AC-F12-04 | Contador (1) y (50); «Descartar» lo deja en cero | EVI-F12-04, tabla de verificación | PASS |
| AC-F12-05 | `permissionGuard`, menú y aviso de rol propio | EVI-F12-02, EVI-F12-08 | PASS |
| AC-F12-06 | Build 0, 693.91 kB; 400 px sin desplazamiento | EVI-F12-09, EVI-F12-10 | PASS |
| — | Suite de pruebas | — | NO APLICA (sin `.spec.ts`) |

Todos los AC pasan. La matriz queda como una vista más de la administración RBAC de ISS-10, sin cambios en el backend.

---

## Pulidos finales — Interfaz, estilo y experiencia de uso

### Narrativa

Con todas las funciones terminadas, revisé la aplicación como la vería alguien que la usa todos los días y encontré detalles que la hacían parecer armada por partes. El nombre HornoRaíz salía dos veces seguidas (en el header y en el aside), el usuario aparecía arriba con su avatar y otra vez abajo en el aside, y los cinco roles se mostraban en una etiqueta azul larguísima. Los botones y los focos usaban el verde por defecto de PrimeNG, que no combina con la paleta de panadería. Además, el menú no indicaba en qué pantalla estaba el usuario y, en el celular, el drawer tenía un título «Menú» con un panel dentro de otro panel. Esta sección reúne los ajustes finales de interfaz, estilo y experiencia de uso. No cambia ninguna función ni el backend.

### Objetivo

Unificar el aspecto de la aplicación en un solo panel de administración con la identidad de HornoRaíz: la marca en un solo lugar, un color principal propio, una ubicación visible en todo momento y un menú móvil limpio.

### Requisitos

- ISS-12 terminado: todas las pantallas funcionan.
- Capturas del estado anterior para comparar (EVI-F13-02, 06 y 09).
- Tailwind 4 (`@theme`) para declarar las animaciones.

### Construcción

#### P.1 Tema propio de PrimeNG

`src/app/core/theme/hornoraiz-preset.ts` extiende Aura con `definePreset`:

- **Color principal ámbar tostado** (`amber.700`, hover `amber.800`) en lugar del esmeralda de Aura. Lo usan botones, focos de los campos, casillas y selecciones de toda la aplicación sin tocar cada pantalla.
- **Superficies `stone`** (grises cálidos) en lugar de `slate` (grises fríos), para que tablas, bordes y diálogos combinen con el fondo crema.
- **Resaltado** (`highlight`) en `amber.50`/`amber.100`.

`app.config.ts` cambia `preset: Aura` por `preset: HornoRaizPreset`.

#### P.2 Nueva estructura del Shell

| Antes | Después |
|---|---|
| Header oscuro a todo el ancho y aside debajo | Aside fijo a la izquierda con toda la altura; el header, el contenido y el footer van a la derecha |
| Marca en el header **y** en el aside | Marca solo en el aside; en el celular (sin aside) el header muestra el logo y el nombre |
| Header con el nombre de la app | Header blanco con la ubicación: «Operación › Insumos», «Cuenta › Mi perfil» |
| Etiqueta azul con todos los roles | Botón de usuario: avatar, nombre y «5 roles»; el menú muestra la lista completa |
| Usuario y botón de salir repetidos en el pie del aside | Solo en el menú de usuario (y en Mi perfil) |
| Footer negro | Línea discreta con el proyecto y la universidad |
| Contenido a todo el ancho | Ancho máximo `max-w-7xl` para pantallas grandes |

La ubicación se calcula en `shell.ts`: el título de la ruta más profunda (sin « · HornoRaíz») da la pantalla y el enlace del menú más largo que sea prefijo de la URL da el grupo (`/ventas/4` → «Operación › Venta»). Así cada ruta nueva sale bien sin escribir la ubicación a mano.

#### P.3 Menú lateral

- **Pantalla activa marcada.** PrimeNG ya le pone la clase `p-panelmenu-item-link-active` al enlace de la ruta actual, pero Aura no le da estilo. En `styles.css` se agregaron reglas, limitadas a `.aside-nav`, para darle fondo ámbar translúcido, una línea a la izquierda y el icono en ámbar.
- Los grupos (OPERACIÓN, SEGURIDAD) pasan a ser títulos pequeños en mayúsculas y separados.
- Los tokens del PanelMenu (`[dt]`) ajustan el relleno, el radio y los colores sobre el fondo `stone-950`.

#### P.4 Drawer móvil

El `p-drawer` usa la plantilla `#headless`: el aside ocupa todo el panel y trae su propio botón ✕ (`inDrawer`), sin el título «Menú» y sin el doble relleno. El clic en una opción cierra el drawer.

#### P.5 Detalles

- Etiquetas de conteo de las páginas («5 registros», «8 roles», «6 activos»…) de `info` (azul) a `secondary` (neutro), en 11 pantallas.
- Login: el panel derecho pasa de negro al crema de la aplicación y la tarjeta queda blanca.
- Enlace «Saltar al contenido» al inicio del Shell, visible al recibir el foco con `Tab`.
- El prototipo `/construir` (ISS-01B) se adaptó a los nuevos inputs del header y del aside.

#### P.6 Login animado y campos nuevos

- **Entrada escalonada:** la tarjeta sube y se enfoca (`animate-rise-in`: desplazamiento, opacidad y desenfoque). Luego aparecen el logo, el título, los dos campos, el botón y la nota, con 60–80 ms de diferencia entre uno y otro (`[animation-delay:…]`). El logo entra con un pequeño giro (`animate-brand-in`).
- **Marco con luz giratoria:** la tarjeta va dentro de un marco de 2 px. Detrás gira un `conic-gradient` ámbar → naranja (`animate-border-spin`, 5 s), así que una luz recorre el borde de la tarjeta sin parar. El sol del panel izquierdo gira muy despacio (80 s) y hay dos brasas difusas de fondo.
- **Campos rediseñados:** cada caja mide 48 px de alto, tiene esquinas redondeadas, fondo `stone-50` e icono a la izquierda (usuario, candado). Al recibir el foco se vuelve blanca, con anillo ámbar, halo suave e icono ámbar (`focus-within`). Con error el anillo se pone rojo (`data-[invalid=true]`) y el mensaje se enlaza con `aria-describedby`. La contraseña tiene su propio botón para mostrarla u ocultarla (`aria-pressed`). Por eso se retiró `p-password`.
- **Sacudida en el error:** si se envía con campos vacíos o con credenciales malas, la tarjeta se sacude (`animate-shake`). La clase se quita y se vuelve a poner para que la animación se repita en cada intento.
- **Botón:** 48 px, flecha a la derecha, sombra ámbar y una leve compresión al pulsarlo.

#### P.7 Pantalla de carga tipo launcher (`app-brand-loader`)

El círculo de carga se reemplaza por una pantalla de carga al estilo de un launcher de videojuegos. El logo de HornoRaíz aparece sin el cuadro naranja de fondo, dibujado solo con sus contornos, y una luz recorre sus propias líneas sobre un fondo oscuro.

- **Logo en contornos:** el componente `shared/ui/brand-loader` dibuja en SVG las nueve líneas del logo (cúpula del horno, base, pan, tres cortes y raíz) como trazos tenues (`stroke-opacity` 0.28) que laten despacio. No tiene relleno, así que se ve a través.
- **La luz recorre el logo:** cada línea tiene `pathLength="100"` y `stroke-dasharray="22 78"`, y la animación lleva `stroke-dashoffset` de 100 a 0 (`animate-brand-trace`, 1.6 s). Como cada trazo mide 100, la luz tarda lo mismo en la cúpula que en un corte del pan. Cada línea arranca 170 ms desfasada de la anterior, así que la luz parece correr por todo el dibujo. Hay dos capas: un halo naranja con desenfoque y un núcleo nítido en degradado blanco → ámbar → naranja.
- **Entrada y salida:** el logo aparece con escala y un leve giro (`animate-brand-in`) y la pantalla se va con un desvanecido y desenfoque (`animate.leave="animate-fade-out"` de Angular, que espera a que termine la animación antes de quitar el elemento).

Se usa en estos lugares:

| Dónde | Modo | Texto |
|---|---|---|
| Al abrir la página (`index.html`) | SVG y CSS puros dentro de `<app-root>`, fondo radial oscuro, mientras el navegador descarga Angular | «Encendiendo el horno» |
| Arranque de Angular (`App`) | `overlay` + `solid`: continúa la misma imagen hasta que termina la primera navegación, y al menos 1.6 s | «Encendiendo el horno» |
| Dashboard | `overlay`: velo `stone-950/80` con `backdrop-blur` sobre la página, mínimo 1.6 s (`timer(1600)` en el `forkJoin`) | «Horneando el resumen del día» |
| Detalle de venta y matriz de permisos | En línea, dentro de la página | «Cargando venta…», «Cargando permisos…» |

Sin el paso por `App` quedaba un instante en blanco entre que Angular reemplaza el contenido de `<app-root>` y que llega la primera pantalla lazy. Medido con `requestAnimationFrame` en el navegador: la pantalla de `index.html` dura hasta los 737 ms, el loader de `App` sigue hasta los 2721 ms y después aparece el login, sin ningún cuadro vacío.

Al terminar de cargar el dashboard, las cuatro tarjetas entran una por una (90 ms entre cada una). Mientras carga, «Recargar» queda deshabilitado en lugar de mostrar su propio spinner.

El loader tiene `role="status"`, y los `id` del degradado y del filtro son únicos por instancia. Con «reducir movimiento» activado en el sistema (`motion-reduce:animate-none` y `prefers-reduced-motion` en `index.html`), todo queda quieto.

Las animaciones de Angular están definidas una sola vez en `styles.css`, dentro de `@theme` de Tailwind 4 (`--animate-*` y `@keyframes`). La pantalla de `index.html` lleva su propio `<style>`, porque se pinta antes de que cargue Tailwind.

### Adaptaciones

- **Reglas en `styles.css`:** hasta aquí los `.css` no tenían reglas. El resaltado de la pantalla activa del menú no se puede lograr con tokens ni con clases de Tailwind, porque la clase la pone PrimeNG por dentro. Son cinco selectores limitados a `.aside-nav`, fuera de capa para ganarle a `primeng`. Los `.css` de los componentes siguen sin reglas.
- **`@theme` en `styles.css`:** las animaciones de marca se declaran como variables de Tailwind, igual que el resto de utilidades; los componentes no tienen `.css` propio.
- **`p-password` retirado del login:** el botón de mostrar contraseña es propio, para que el campo tenga el mismo diseño de caja con icono que el de usuario.
- **`AvatarModule` retirado del header:** el avatar es un `span` con degradado, igual al de Mi perfil, porque los colores de `p-avatar` no se podían cambiar con `styleClass`.

### Explicación

- **Un tema en lugar de clases sueltas:** cambiar el color principal en el preset corrige de una vez todos los botones y focos de PrimeNG. Hacerlo pantalla por pantalla habría dejado colores mezclados.
- **La ubicación en el header** responde a «¿dónde estoy?» sin repetir la marca. En el celular, el header muestra la marca porque el título ya está en la página.
- **Un solo lugar para la sesión:** el menú de usuario concentra el perfil, la actualización de permisos y el cierre de sesión. Cuando una acción aparece en dos sitios, el usuario no sabe cuál usar.

### Criterios de aceptación

- **AC-FP-01:** la marca aparece una sola vez por pantalla (aside en escritorio, header en el celular).
- **AC-FP-02:** botones, focos y selecciones usan el ámbar del tema; no queda verde de Aura.
- **AC-FP-03:** el menú marca la pantalla actual y el header muestra la ubicación.
- **AC-FP-04:** el menú de usuario muestra el resumen de roles y la lista completa al abrirlo.
- **AC-FP-05:** el drawer móvil ocupa todo el panel, sin título duplicado, y se cierra con ✕ o al elegir una opción.
- **AC-FP-06:** `ng build` de producción con código 0 y sin avisos.
- **AC-FP-07:** el login entra animado, los campos tienen icono y foco ámbar, y la tarjeta se sacude ante un error.
- **AC-FP-08:** al abrir la página y al cargar el dashboard se ve el logo de HornoRaíz en contornos, con una luz que recorre sus líneas, en lugar del círculo de carga; no hay pantallas en blanco entre el arranque y la primera vista.

### Verificación

Recorrido con `demo_front` contra Django en `:8010`, a 1366 px y a 400 px, por login, dashboard, insumos, recetas, productos, ventas, detalle de venta, detalle de ventas, perfil, usuarios y matriz de permisos.

```bash
ng build --configuration production
```

Resultado: código 0, sin avisos, **713.31 kB** iniciales (por debajo de 750 kB). `npm test` no se ejecuta: el proyecto no usa `.spec.ts`.

**Evidencia EVI-F13-01** — `hornoraiz-preset.ts` y la nueva estructura de `shell.html`:

![Tema y Shell](evidencias/frontend/EVI-F13-01-tema-y-shell.png)

**Evidencia EVI-F13-02** — Antes: marca repetida, etiqueta azul de roles, botón verde y menú sin pantalla activa:

![Antes: Insumos](evidencias/frontend/EVI-F13-02-antes-insumos.png)

**Evidencia EVI-F13-03** — Después: aside con la marca, «Operación › Insumos», «Insumos» resaltado y botón ámbar:

![Después: Insumos](evidencias/frontend/EVI-F13-03-despues-insumos.png)

**Evidencia EVI-F13-04** — Menú de usuario con la lista completa de roles:

![Menú de usuario](evidencias/frontend/EVI-F13-04-menu-usuario.png)

**Evidencia EVI-F13-05** — Aside oculto en escritorio: el header muestra el logo junto a la ubicación:

![Aside oculto](evidencias/frontend/EVI-F13-05-aside-colapsado.png)

**Evidencia EVI-F13-06** — Antes: drawer móvil con título «Menú» y panel dentro de otro panel:

![Antes: drawer](evidencias/frontend/EVI-F13-06-antes-drawer.png)

**Evidencia EVI-F13-07** — Después: drawer de una sola pieza con ✕ propia y «Ventas» resaltado:

![Después: drawer](evidencias/frontend/EVI-F13-07-despues-drawer.png)

**Evidencia EVI-F13-08** — 400 px: header con el logo y HornoRaíz, avatar y dashboard en una columna:

![Dashboard móvil](evidencias/frontend/EVI-F13-08-movil-dashboard.png)

**Evidencia EVI-F13-09** — Antes: login con panel negro y botón verde:

![Antes: login](evidencias/frontend/EVI-F13-09-antes-login.png)

**Evidencia EVI-F13-10** — Después: login crema con tarjeta blanca y botón ámbar:

![Después: login](evidencias/frontend/EVI-F13-10-despues-login.png)

**Evidencia EVI-F13-11** — Diálogo «Nuevo insumo»: foco del campo y botón «Guardar» en ámbar:

![Diálogo](evidencias/frontend/EVI-F13-11-dialogo.png)

**Evidencia EVI-F13-12** — Mi perfil con la ubicación «Cuenta › Mi perfil»:

![Perfil](evidencias/frontend/EVI-F13-12-perfil.png)

**Evidencia EVI-F13-13** — `header.html` (ubicación y botón de usuario) y reglas del menú activo en `styles.css`:

![Header y estilos](evidencias/frontend/EVI-F13-13-header-y-estilos.png)

**Evidencia EVI-F13-14** — `ng build --configuration production` (tema y layout, 697.90 kB):

![Build](evidencias/frontend/EVI-F13-14-build.png)

**Evidencia EVI-F13-15** — Login a los 150 ms: la tarjeta y los campos todavía están entrando (desenfoque) y la luz recorre el marco:

![Entrada del login](evidencias/frontend/EVI-F13-15-login-entrada.png)

**Evidencia EVI-F13-16** — Campo «Usuario o correo» con foco: anillo y halo ámbar, icono ámbar:

![Foco en el campo](evidencias/frontend/EVI-F13-16-login-foco.png)

**Evidencia EVI-F13-17** — Credenciales malas: «Credenciales inválidas.» después de la sacudida:

![Error en el login](evidencias/frontend/EVI-F13-17-login-error.png)

**Evidencia EVI-F13-23** — Login a 400 px:

![Login móvil](evidencias/frontend/EVI-F13-23-login-movil.png)

**Evidencia EVI-F13-24** — Al abrir la página: el logo en contornos con la luz, «Encendiendo el horno»:

![Arranque](evidencias/frontend/EVI-F13-24-arranque.png)

**Evidencia EVI-F13-18** — Dashboard cargando: velo oscuro sobre la página, el logo en contornos y la luz recorriendo sus líneas:

![Dashboard cargando](evidencias/frontend/EVI-F13-18-dashboard-cargando.png)

**Evidencia EVI-F13-19** — Tres momentos de la carga del dashboard: la luz avanza por la cúpula, el pan y la base; en el último, la pantalla se desvanece:

![Recorrido de la luz](evidencias/frontend/EVI-F13-19-luz-recorrido.png)

**Evidencia EVI-F13-25** — Cargando a 400 px:

![Cargando en el celular](evidencias/frontend/EVI-F13-25-cargando-movil.png)

**Evidencia EVI-F13-20** — Dashboard con los datos ya cargados:

![Dashboard listo](evidencias/frontend/EVI-F13-20-dashboard-listo.png)

**Evidencia EVI-F13-21** — `brand-loader.ts` (líneas del logo y modos) y `app.ts` (loader del arranque hasta la primera navegación):

![brand-loader y animaciones](evidencias/frontend/EVI-F13-21-brand-loader.png)

**Evidencia EVI-F13-22** — `ng build --configuration production` final (713.31 kB):

![Build final](evidencias/frontend/EVI-F13-22-build.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-FP-01 | Marca solo en el aside; en el celular, solo en el header | EVI-F13-03, EVI-F13-08 | PASS |
| AC-FP-02 | Botones y focos en ámbar | EVI-F13-03, EVI-F13-10, EVI-F13-11 | PASS |
| AC-FP-03 | Menú con pantalla activa y ubicación en el header | EVI-F13-03, EVI-F13-05, EVI-F13-12 | PASS |
| AC-FP-04 | «5 roles» y lista completa al abrir el menú | EVI-F13-04 | PASS |
| AC-FP-05 | Drawer de una pieza con ✕ | EVI-F13-07 | PASS |
| AC-FP-06 | Build 0, 713.31 kB < 750 kB, sin avisos | EVI-F13-14, EVI-F13-22 | PASS |
| AC-FP-07 | Entrada escalonada, foco ámbar, error con sacudida | EVI-F13-15, EVI-F13-16, EVI-F13-17, EVI-F13-23 | PASS |
| AC-FP-08 | Logo en contornos con luz al abrir y en el dashboard; sin pantallas en blanco | EVI-F13-24, EVI-F13-18, EVI-F13-19, EVI-F13-25, EVI-F13-20, EVI-F13-21 | PASS |

Todos los AC pasan. Las capturas de las secciones anteriores (ISS-01 a ISS-12) conservan el aspecto que tenía la aplicación en su momento.

---

## Despliegue público — HornoRaíz en una URL permanente

### Narrativa

Hasta aquí la aplicación solo se podía abrir desde el VPS con `ng serve` y el reenvío de puertos de VS Code, y dependía de que hubiera dos terminales abiertas. Para que cualquiera pueda entrar desde un navegador en cualquier momento, la publiqué en **https://hornoraiz.62-146-229-169.sslip.io**. Uso el nginx que ya atiende los otros sitios del VPS, un servicio permanente para Django y un certificado de Let's Encrypt. El desarrollo no cambia: sigue en `/root/bdii` con `ng serve` y `runserver 8010`. Lo publicado es una copia estable que se actualiza con un script.

### Objetivo

Tener una URL pública con HTTPS que funcione sin terminales abiertas y que arranque sola si el servidor se reinicia.

### Requisitos

- VPS con nginx, certbot y Docker (MySQL en el contenedor `mysql-server`).
- Puertos 80 y 443 abiertos (`ufw`: «Nginx Full»).
- Un nombre que apunte a la IP del VPS. **sslip.io** resuelve `cualquier-cosa.62-146-229-169.sslip.io` a `62.146.229.169`, así que no hace falta comprar ni configurar un dominio.

### Construcción

#### D.1 Frontend con la API en el mismo origen

`environment.ts` (producción) pasa de `http://localhost:8010/api` a **`/api`**. El sitio y la API se sirven desde la misma URL y nginx reparte las peticiones, así que no hay CORS. El interceptor compara con `startsWith(environment.apiUrl)`, lo que también funciona con una ruta relativa. `environment.development.ts` sigue apuntando a `localhost:8010` para `ng serve`.

#### D.2 Arquitectura

```text
Navegador ──HTTPS──▶ nginx :443  (hornoraiz.62-146-229-169.sslip.io)
                      ├─ /api/auth/login/ ─▶ límite 10/min por IP ─┐
                      ├─ /api/…  ──────────────────────────────────┴▶ gunicorn 127.0.0.1:8011 (hornoraiz-api)
                      │                                                  └▶ MySQL (Docker, 127.0.0.1:3306)
                      └─ /…      ─▶ /var/www/hornoraiz (build de Angular; rutas del router → index.html)
```

| Pieza | Dónde | Detalle |
|---|---|---|
| Frontend | `/var/www/hornoraiz` | `ng build --configuration production`; `try_files … /index.html` para que funcione recargar cualquier ruta |
| API | `/opt/hornoraiz/backend`, usuario de sistema `hornoraiz` | gunicorn con 3 workers en `127.0.0.1:8011`, solo accesible desde el propio VPS |
| Servicio | `hornoraiz-api.service` (systemd) | `Restart=always`, habilitado al arranque, `DEBUG=False`, `ALLOWED_HOSTS` con la URL pública, `CORS_ALLOW_ALL_ORIGINS=False`, `ProtectSystem=strict` y `ProtectHome=true` |
| nginx | `/etc/nginx/sites-available/hornoraiz` | HTTP → HTTPS (301), caché de un año para los archivos con hash, `no-cache` para `index.html` |
| Certificado | Let's Encrypt (`certbot --nginx`) | Vence el 21/02/2027; el temporizador `certbot.timer` lo renueva solo |

Se usa el puerto **8011** y no el 8010 para no chocar con `runserver 8010` del desarrollo. La base de datos es la misma (MySQL del contenedor), así que los datos que se ven en la URL pública son los del proyecto.

#### D.3 Seguridad

- Solo se publica `/api/`. El `/admin/` de Django no pasa por nginx: esa ruta la atiende el frontend.
- **Límite de intentos de login** en nginx: 10 por minuto por IP, con ráfaga de 5; desde el intento 7 seguido responde `429`.
- Cabeceras: `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` y `Referrer-Policy`, con el snippet `snippets/hornoraiz-headers.conf`. Se incluye en cada `location`, porque un `add_header` dentro de un `location` anula los del `server`. En `/api/` solo se agrega HSTS, porque Django ya pone las demás.
- La API sigue exigiendo JWT y RBAC en todas las rutas, igual que en desarrollo.

#### D.4 Actualizar lo publicado

Los archivos de despliegue están versionados en `deploy/`:

| Archivo | Para qué |
|---|---|
| `deploy/deploy.sh` | Build del frontend → `/var/www/hornoraiz`; copia del backend → `/opt/hornoraiz/backend` (sin `.venv`), dependencias, `migrate`, `check --deploy`; instala el servicio y recarga nginx |
| `deploy/hornoraiz-api.service` | Unidad de systemd de gunicorn |
| `deploy/nginx-hornoraiz.conf` | Sitio de nginx (se instala la primera vez; después certbot le agrega el bloque HTTPS) |
| `deploy/nginx-hornoraiz-headers.conf` | Cabeceras de seguridad |
| `deploy/checks.sh` | Comprobaciones de la URL pública |

```bash
cd ~/bdii
sudo bash deploy/deploy.sh      # publicar los cambios
bash deploy/checks.sh           # comprobar
```

#### D.5 Metadatos

Para que el enlace se vea bien al compartirlo y la pestaña muestre la marca, `index.html` lleva metadatos completos:

| Grupo | Qué se agregó |
|---|---|
| Básicos | `title` «HornoRaíz · Producción y venta de panadería», `description`, `author`, `application-name`, `keywords`, `lang="es-CO"`, `canonical` |
| Vista previa al compartir | Open Graph (`og:title`, `og:description`, `og:url`, `og:locale es_CO`, `og:image` de 1200×630 con `width`, `height` y `alt`) y Twitter `summary_large_image` |
| Iconos | `icon.ico` y `favicon.ico` propios con 7 tamaños (16 a 256 px; antes era el de Angular), icono SVG, `apple-touch-icon` de 180 px, mosaico de Windows (`msapplication-*`) |
| App instalable | `manifest.webmanifest` con nombre, colores, `display: standalone` e iconos de 192 y 512 px, más uno `maskable` con zona segura para Android |
| Navegador móvil | `theme-color #0c0a09` (el mismo fondo de la pantalla de arranque), `apple-mobile-web-app-*`, `viewport-fit=cover` |
| Buscadores | `robots: noindex, nofollow`: es un panel con login. Las vistas previas al compartir siguen funcionando, porque WhatsApp y las redes no respetan esa etiqueta |

La imagen para compartir y los iconos se generaron a partir de `hornoraiz-mark.svg` (`public/brand/`). Los enlaces a los iconos llevan `?v=2` para que los navegadores descarguen el nuevo en lugar del de Angular que tenían guardado, y en nginx los iconos y `/brand/` (sin hash en el nombre) pasaron de un año de caché a un día con revalidación. En nginx se agregó `application/manifest+json` para `.webmanifest`, porque `mime.types` no lo trae. Chromium lee el manifiesto sin errores (`Page.getAppManifest`).

**Evidencia EVI-F14-07** — Imagen para compartir (`og-image.png`, 1200×630):

![Imagen para compartir](evidencias/frontend/EVI-F14-07-og-image.png)

**Evidencia EVI-F14-08** — Metadatos en `index.html` y `manifest.webmanifest`:

![Metadatos](evidencias/frontend/EVI-F14-08-metadatos.png)

**Evidencia EVI-F14-09** — Metadatos servidos en una ruta interna, tipos de los archivos de marca y manifiesto sin errores en Chromium:

![Comprobación de metadatos](evidencias/frontend/EVI-F14-09-metadatos-comprobacion.png)

### Adaptaciones

- **AC-F11-01 de ISS-11** decía que los dos environments tenían el mismo `apiUrl`. Con el despliegue, el de producción usa `/api` (mismo origen) y el de desarrollo sigue con `localhost:8010`.
- **`gunicorn`** se agregó a `requirements.txt`.

### Criterios de aceptación

- **AC-D-01:** la URL pública abre con HTTPS válido y HTTP redirige a HTTPS.
- **AC-D-02:** login, dashboard y pantallas funcionan contra la API publicada, sin errores en la consola.
- **AC-D-03:** recargar una ruta interna (`/insumos`, `/ventas/4`) devuelve la aplicación, no un 404.
- **AC-D-04:** los servicios arrancan solos tras un reinicio (`enabled`) y el certificado se renueva solo.
- **AC-D-05:** el login limita los intentos (429) y `/api/` exige JWT (401 sin token).
- **AC-D-06:** la página tiene metadatos de vista previa, iconos propios y un manifiesto válido.

### Verificación

Recorrido con Chromium sin interfaz contra la URL pública: login de `demo_front` → `/dashboard`, recarga en `/insumos` (5 filas), `/admin/matriz` y login a 400 px. Todas las peticiones a la API respondieron 200 y no hubo errores en la consola.

**Evidencia EVI-F14-01** — `deploy/deploy.sh` y `hornoraiz-api.service`:

![Despliegue](evidencias/frontend/EVI-F14-01-deploy.png)

**Evidencia EVI-F14-02** — Servicios habilitados, gunicorn en 8011, certificado válido, 301 a HTTPS, 200 al recargar `/ventas/4` con HSTS, 401 sin token y 429 desde el intento 7:

![Comprobaciones](evidencias/frontend/EVI-F14-02-comprobaciones.png)

**Evidencia EVI-F14-03** — Dashboard en la URL pública:

![Dashboard público](evidencias/frontend/EVI-F14-03-publico-dashboard.png)

**Evidencia EVI-F14-04** — Recarga directa de `/insumos`:

![Insumos público](evidencias/frontend/EVI-F14-04-publico-recarga-insumos.png)

**Evidencia EVI-F14-05** — Matriz de permisos en la URL pública:

![Matriz pública](evidencias/frontend/EVI-F14-05-publico-matriz.png)

**Evidencia EVI-F14-06** — Login a 400 px en la URL pública:

![Login móvil público](evidencias/frontend/EVI-F14-06-publico-login-movil.png)

### GATE

| **AC** | **Verificación** | **Evidencia** | **Resultado** |
|---|---|---|---|
| AC-D-01 | Certificado válido hasta 2027-02-21; HTTP → 301 | EVI-F14-02 | PASS |
| AC-D-02 | Login, dashboard, insumos y matriz; consola sin errores | EVI-F14-03, EVI-F14-05, EVI-F14-06 | PASS |
| AC-D-03 | `/insumos` y `/ventas/4` → 200 | EVI-F14-02, EVI-F14-04 | PASS |
| AC-D-04 | `hornoraiz-api`, `nginx` y `docker` habilitados; `certbot.timer` activo | EVI-F14-02 | PASS |
| AC-D-05 | 401 sin token; 429 desde el intento 7 | EVI-F14-02 | PASS |
| AC-D-06 | Open Graph y Twitter en cualquier ruta; iconos y manifiesto con su tipo; Chromium sin errores | EVI-F14-07, EVI-F14-08, EVI-F14-09 | PASS |

Todos los AC pasan. HornoRaíz queda disponible en **https://hornoraiz.62-146-229-169.sslip.io**.

---

## Conclusión final

El frontend de HornoRaíz quedó construido sobre Angular 22 y PrimeNG. En la Fase I (ISS-00 a ISS-07) se armaron el esqueleto, el núcleo, los CRUD de insumos, recetas y productos, las ventas y el dashboard. En la Fase II (ISS-08 a ISS-11) se agregaron la autenticación JWT con refresh, los guards, la administración RBAC y el build de producción. Después vinieron la matriz de permisos (ISS-12), los pulidos de interfaz y el despliegue público. Cada ISS cerró con sus criterios de aceptación, sus evidencias y su GATE.

Para el desarrollo de cada ISS me apoyé en dos fuentes: la **guía del docente**, que fija el orden, el alcance y los criterios de aceptación de cada entrega, y la **inteligencia artificial (Claude Code)** como asistente de programación. El uso de la IA fue **controlado y supervisado**:

- La guía del docente fue siempre la referencia. Las adaptaciones al dominio de HornoRaíz (por ejemplo, insumos en lugar de clientes) y las extensiones fuera de la guía quedaron señaladas en su ISS.
- Revisé cada propuesta antes de incorporarla: que hiciera lo que pedía el ISS, que respetara las convenciones del proyecto y que no agregara cosas que no debían ir.
- Ejecuté y comprobé cada paso en mi entorno: `ng serve`, `ng build`, las pruebas y el recorrido de las pantallas contra la API real. Las capturas de evidencia y los resultados PASS de los GATE salen de esas ejecuciones.

La IA agilizó el trabajo, pero las decisiones, la revisión y la verificación de cada entrega fueron mías.
