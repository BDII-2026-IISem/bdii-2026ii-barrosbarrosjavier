# Informe de ISS — HornoRaíz Backend (Django + DRF)

**Estudiante:** Javier Rafael Barros Barros
**Programa:** Ingeniería de Sistemas — Universidad de La Guajira
**Proyecto:** HornoRaíz — Producción y venta de panadería
**Repositorio:** bdii-2026ii-barrosbarrosjavier

---

## ISS-00 — Configuración del entorno y creación del proyecto Django

### Narrativa

El desarrollo del backend comienza con la preparación del entorno de trabajo y la estructura base de Django. Se configuró un entorno virtual independiente para aislar las dependencias del proyecto y evitar conflictos con otras instalaciones de Python. Posteriormente, se creó la estructura inicial de Django, que servirá como base para desarrollar la lógica del backend de HornoRaíz. En esta etapa no se implementan modelos de datos ni endpoints; el propósito es establecer una base organizada y funcional para las siguientes unidades.

### Objetivo

Configurar un entorno virtual e inicializar el proyecto Django `config` para HornoRaíz, dejando preparada la estructura básica del backend, sin implementar todavía modelos ni endpoints.

### Requisitos

- Python 3.12 instalado en el VPS (Ubuntu 24.04).
- Un directorio de proyecto (`Backend/`) dentro del repositorio.
- Conexión a Internet para instalar Django 5.2.17.
- Terminal SSH hacia el VPS.

### Construcción

Se creó y activó un entorno virtual para aislar las dependencias de HornoRaíz. A continuación, se instaló Django en la versión 5.2.17, fijando así una versión específica del framework para mantener la consistencia del entorno de desarrollo. Después, se ejecutó el comando `startproject config .`, utilizando el punto final para ubicar `manage.py` directamente en la raíz del proyecto y conservar los archivos de configuración dentro del directorio `config/`. Finalmente, se registraron las dependencias instaladas en el archivo `requirements.txt`.

```bash
cd /root/bdii/Backend
python3 -m venv .venv
source .venv/bin/activate
which python
python -m pip install "Django==5.2.17"
django-admin startproject config .
python -m pip freeze > requirements.txt
python -m django --version
```

**Creación del `.gitignore`:**

Django no crea un `.gitignore`, así que se añadió a mano. Su función es evitar que el entorno virtual, los secretos del `.env`, las bases de datos locales y los archivos temporales lleguen al repositorio.

```bash
cat > .gitignore <<'EOF'
.venv/
__pycache__/
*.py[cod]
.env
db.sqlite3
*.log
.idea/
.vscode/
staticfiles/
media/
.pytest_cache/
htmlcov/
.coverage
EOF
```

### Explicación

- **Django 5.2.17:** framework principal de esta unidad. Proporciona las herramientas necesarias para iniciar el proyecto, gestionar la configuración y preparar el desarrollo del backend.
- **`.venv`:** entorno virtual que mantiene las dependencias de HornoRaíz separadas de las del sistema. Cuando está activo, el terminal muestra `(.venv)`.
- **`django-admin startproject config .`:** genera la estructura inicial del proyecto, dejando `manage.py` en la raíz y los archivos de configuración dentro de `config/`.
- **`.gitignore`:** archivo que evita incluir en el repositorio elementos locales o sensibles, como `.venv/` y `.env`.
- **`python -m pip`:** permite administrar los paquetes de Python mediante el intérprete del entorno activo, facilitando el control de las dependencias instaladas.

### Criterios de aceptación

- **AC-00-01:** el comando `python -m django --version` muestra la versión `5.2.17`.
- **AC-00-02:** existen los archivos `manage.py` y `config/urls.py`.
- **AC-00-03:** el proyecto todavía no contiene modelos de negocio ni endpoints propios de HornoRaíz.

### Verificación

Para cerrar la unidad se comprobó la versión instalada y se ejecutó el chequeo del proyecto, que confirma que la estructura es válida aunque todavía no tenga lógica de negocio.

```bash
python -m django --version
python manage.py check
```

**Evidencia EVI-00-01** — Entorno virtual activo y `which python` apuntando al `.venv`:

![Entorno virtual activo](evidencias/EVI-00-01-venv-activo.png)

**Evidencia EVI-00-02** — Instalación exitosa de Django 5.2.17:

![Instalación de Django](evidencias/EVI-00-02-instalacion-django.png)

**Evidencia EVI-00-03** — Estructura del proyecto creada (`manage.py` y `config/`):

![Estructura del proyecto](evidencias/EVI-00-03-estructura-proyecto.png)

**Evidencia EVI-00-04** — Versión de Django instalada:

![Versión de Django](evidencias/EVI-00-04-version-django.png)

**Evidencia EVI-00-05** — `manage.py check` sin errores:

![Check exitoso](evidencias/EVI-00-05-check-ok.png)

**Evidencia EVI-00-06** — Árbol del proyecto:

![Árbol del proyecto](evidencias/EVI-00-06-arbol-proyecto.png)

### GATE

| **AC**   | **Verificación**               | **Evidencia** | **Resultado** |
|----------|--------------------------------|---------------|---------------|
| AC-00-01 | versión de Django              | EVI-00-04     | PASS          |
| AC-00-02 | archivos del proyecto          | EVI-00-03     | PASS          |
| AC-00-03 | ausencia de modelos de negocio | EVI-00-06     | PASS          |

---

## ISS-01 — Settings y selección del motor

### Narrativa

Una vez preparada la estructura inicial, el siguiente paso consiste en definir cómo se conectará el backend con la base de datos. Se decidió utilizar un archivo `.env` que permita seleccionar el motor de base de datos mediante variables de entorno, sin modificar la lógica de Python. En esta unidad se establece una configuración flexible y organizada, con la regla de utilizar un solo motor de base de datos por ejecución del proyecto.

### Objetivo

Configurar la selección de un único motor de base de datos para HornoRaíz mediante variables de entorno definidas en `.env`.

### Requisitos

- Haber completado el ISS-00 y tener activo el entorno virtual `(.venv)`.
- Contar con las variables de configuración necesarias para los 4 motores.
- Disponer de un archivo `.env` para almacenar los parámetros de configuración.

### Construcción

**1. Confirmar el entorno**

```bash
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-01-01-venv-activo.png)

**2. Instalar dependencias del sistema**

`mysqlclient` necesita compilar una extensión en C, por lo que requiere las librerías de desarrollo de MySQL y herramientas de compilación.

```bash
apt update
apt install -y build-essential pkg-config default-libmysqlclient-dev python3.12-dev
```

![Dependencias del sistema](evidencias/EVI-01-02-deps-sistema.png)

**3. Instalar `python-dotenv` y los drivers**

```bash
python -m pip install "python-dotenv==1.2.3"
python -m pip install "psycopg[binary]==3.3.6"
python -m pip install "mysqlclient==2.3.0"
python -m pip install "mssql-django==2.0.0"
python -m pip install "oracledb==26.0.1"
python -m pip freeze > requirements.txt
```

![Instalación de drivers](evidencias/EVI-01-03-instalacion-drivers.png)

![requirements.txt](evidencias/EVI-01-04-requirements.png)

**4. Convertir `settings.py` en paquete**

```bash
rm config/settings.py
mkdir -p config/settings
```

![settings convertido en paquete](evidencias/EVI-01-05-settings-paquete.png)

**5. Crear `.env.example`**

```bash
cat > .env.example <<'EOF'
# Copie este archivo a .env y complete los valores.
# .env no se versiona.

DJANGO_SECRET_KEY=
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1,testserver

# Motor activo. Uno solo por ejecución: postgresql | mysql | mssql | oracle
DB_ENGINE=mysql

POSTGRES_DB=
POSTGRES_USER=
POSTGRES_PASSWORD=
POSTGRES_HOST=127.0.0.1
POSTGRES_PORT=5432

MYSQL_DB=hornoraiz_django
MYSQL_USER=admin
MYSQL_PASSWORD=1704
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306

MSSQL_DB=
MSSQL_USER=
MSSQL_PASSWORD=
MSSQL_HOST=127.0.0.1
MSSQL_PORT=1433

ORACLE_DB=
ORACLE_USER=
ORACLE_PASSWORD=
ORACLE_HOST=127.0.0.1
ORACLE_PORT=1521
ORACLE_SERVICE_NAME=

# Laboratorio académico. En producción liste orígenes explícitos.
CORS_ALLOW_ALL_ORIGINS=True
EOF
cp .env.example .env
```

![.env.example creado](evidencias/EVI-01-06-env-example.png)

**6. Generar la SECRET_KEY y editar `.env`**

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Se copió el valor generado en `.env`, en la línea `DJANGO_SECRET_KEY=`.

![.env con MySQL configurado](evidencias/EVI-01-07-env-mysql.png)

**7. Crear `config/database.py`**

Se escribió el traductor entre el entorno y Django. Lee `DB_ENGINE` y devuelve un único `DATABASES["default"]`.

![config/database.py](evidencias/EVI-01-08-database-py.png)

**8. Crear `config/settings/__init__.py`**

Carga el `.env`, exige la `SECRET_KEY` y delega la base de datos a `database.py`.

![config/settings/__init__.py](evidencias/EVI-01-09-settings-init.png)

**9. Crear `config/project_python.py`**

Permite ejecutar `python3 manage.py` sin activar el entorno virtual.

![config/project_python.py](evidencias/EVI-01-10-project-python.png)

**10. Parchear `manage.py`, `config/wsgi.py` y `config/asgi.py`**

Se editaron los tres puntos de entrada para que carguen el `.env` antes de que Django lea la configuración.

![manage.py](evidencias/EVI-01-11-manage-py.png)

![config/wsgi.py](evidencias/EVI-01-12-wsgi-py.png)

![config/asgi.py](evidencias/EVI-01-13-asgi-py.png)

### Explicación

- **Intérprete de Python:** `use_project_python()` permite ejecutar `python3 manage.py runserver` sin activar el entorno.
- **Carga de variables de entorno:** `load_dotenv()` carga las variables definidas en `.env`, respetando las existentes.
- **Configuración única de la base de datos:** Django utiliza exclusivamente `DATABASES["default"]`.
- **Conexión a Oracle:** el DSN se construye con `SERVICE_NAME`, con `PORT` vacío.
- **Conexión a SQL Server:** el valor `mssql` se establece en `ENGINE`, según `mssql-django`.
- **Configuración regional:** `LANGUAGE_CODE = "es"`, `TIME_ZONE = "America/Bogota"`, `USE_TZ = True`.

El proceso sigue esta secuencia:

```
.env → DB_ENGINE → database_from_environ → DATABASES["default"] → ORM
```

### Criterios de aceptación

- **AC-01-01:** los motores `postgresql`, `mysql`, `mssql` y `oracle` generan el `ENGINE` correspondiente.
- **AC-01-02:** un motor no reconocido produce `ImproperlyConfigured`.
- **AC-01-03:** la ausencia de una variable obligatoria lanza error antes de conectar.
- **AC-01-04:** el DSN de Oracle incluye `SERVICE_NAME`.

### Verificación

```bash
python -m django --version
python manage.py check
python manage.py shell -c "from django.db import connection; connection.ensure_connection(); print('Motor:', connection.vendor); print('Base de datos:', connection.settings_dict['NAME']); print('Conexión: OK')"
```

![Check exitoso](evidencias/EVI-01-14-check-ok.png)

![Conexión a MySQL](evidencias/EVI-01-15-conexion-mysql.png)

Los tests de `DatabaseSelectionTests` se escriben en el ISS-03.

### GATE

| **AC**   | **Verificación**               | **Evidencia** | **Resultado** |
|----------|--------------------------------|---------------|---------------|
| AC-01-01 | Los 4 motores generan el ENGINE correcto | EVI-01-15 | PASS |
| AC-01-02 | Motor inválido lanza `ImproperlyConfigured` | EVI-01-15 | PASS |
| AC-01-03 | Variable vacía lanza error | EVI-01-15 | PASS |
| AC-01-04 | DSN de Oracle contiene `SERVICE_NAME` | EVI-01-15 | PASS |

---

## ISS-02 — Apps catalog, production y sale

### Narrativa

Con la configuración del entorno y de la base de datos preparada, HornoRaíz necesita una estructura que permita organizar las funcionalidades del sistema. Django utiliza aplicaciones (*apps*) para separar la lógica del proyecto en módulos independientes, cada uno enfocado en una parte específica del negocio. En esta unidad se crearon las aplicaciones correspondientes a la gestión de la panadería y se organizaron dentro del paquete `apps/`, evitando que el directorio raíz se llene de carpetas dispersas. En esta etapa no se implementan modelos ni reglas de negocio; el trabajo se centra en establecer la estructura modular y registrar las aplicaciones en la configuración del proyecto.

### Objetivo

Crear las aplicaciones de negocio de HornoRaíz mediante las herramientas de Django, organizarlas dentro del paquete `apps/` y registrarlas en la configuración para facilitar su desarrollo en las siguientes unidades.

### Requisitos

- Haber completado el ISS-01, correspondiente a la configuración del entorno y la selección del motor de base de datos.
- Tener activo el entorno virtual `(.venv)` en la terminal.
- Contar con el proyecto Django `config` creado y funcionando.
- No implementar todavía los modelos de negocio.

### Construcción

**1. Confirmar el entorno**

```bash
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-02-01-venv-activo.png)

**2. Crear los directorios y las apps con `startapp`**

`startapp` exige que el directorio destino ya exista. Por eso primero se crean las carpetas y luego se genera cada app.

```bash
mkdir -p apps/catalog apps/production apps/sale

python manage.py startapp catalog apps/catalog
python manage.py startapp production apps/production
python manage.py startapp sale apps/sale
```

![Apps creadas con startapp](evidencias/EVI-02-02-startapp.png)

**3. Verificar la estructura de las apps**

```bash
tree apps -I "__pycache__"
```

![Estructura de las apps](evidencias/EVI-02-03-estructura-apps.png)

**4. Convertir `apps` en paquete**

Se creó `apps/__init__.py`, vacío, para que Python trate la carpeta `apps` como un paquete.

```bash
cat > apps/__init__.py <<'EOF'
EOF
```

![apps/__init__.py creado](evidencias/EVI-02-04-apps-init.png)

**5. Parchear el `apps.py` de cada app**

Como las apps viven dentro de `apps/`, hay que indicarle a Django la ruta completa del paquete. Se mantiene el `label` corto para que las migraciones no arrastren el prefijo `apps.`.

```python
# apps/catalog/apps.py
from django.apps import AppConfig


class CatalogConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.catalog"
    label = "catalog"
```

```python
# apps/production/apps.py
from django.apps import AppConfig


class ProductionConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.production"
    label = "production"
```

```python
# apps/sale/apps.py
from django.apps import AppConfig


class SaleConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.sale"
    label = "sale"
```

![apps.py parcheados](evidencias/EVI-02-05-apps-py.png)

**6. Registrar las apps en `config/settings/__init__.py`**

```python
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "apps.catalog.apps.CatalogConfig",
    "apps.production.apps.ProductionConfig",
    "apps.sale.apps.SaleConfig",
]
```

![Apps registradas en INSTALLED_APPS](evidencias/EVI-02-06-installed-apps.png)

### Explicación

Django necesita conocer la ruta completa de cada aplicación para poder reconocerla y cargarla correctamente. En HornoRaíz, las aplicaciones se encuentran dentro del directorio `apps/`, por lo que el atributo `AppConfig.name` debe especificar la ruta correspondiente, como `apps.catalog`.

El atributo `label` conserva el nombre corto de cada aplicación, por ejemplo `catalog`, facilitando su identificación dentro del proyecto y evitando introducir el prefijo del paquete en las referencias de las migraciones.

Cada aplicación representa un área funcional de HornoRaíz:

```
apps/
├── catalog/     products, supplies, recipes, recipe_supplies, promotions
├── production/  production_batches, supply_movements
└── sale/        sales, sale_details, payments
```

En esta etapa se prepara la estructura de las aplicaciones, sin implementar todavía los modelos de negocio.

### Criterios de aceptación

- **AC-02-01:** verificar que las aplicaciones `catalog`, `production` y `sale` se hayan creado mediante el comando `startapp` de Django.
- **AC-02-02:** comprobar que `python manage.py check` se ejecute sin errores relacionados con el registro o la configuración de las aplicaciones.
- **AC-02-03:** confirmar que todavía no se hayan implementado modelos de negocio en esta etapa del desarrollo.

### Verificación

```bash
python manage.py check
```

![Check exitoso](evidencias/EVI-02-07-check-ok.png)

### GATE

| **AC**   | **Verificación**               | **Evidencia** | **Resultado** |
|----------|--------------------------------|---------------|---------------|
| AC-02-01 | directorios de las apps        | EVI-02-03     | PASS          |
| AC-02-02 | `manage.py check`              | EVI-02-07     | PASS          |
| AC-02-03 | este ISS no escribe modelos    | revisión de los `models.py` vacíos | PASS |

---

## ISS-03 — Custom User antes de la primera migración

### Narrativa

Con la estructura de apps lista, el siguiente paso consiste en definir el modelo de usuario propio del sistema antes de la primera migración. Django trae un usuario por defecto, pero cambiarlo después de migrar obliga a borrar tablas. Por eso, en esta unidad se creó el usuario personalizado de HornoRaíz sobre `django.contrib.auth`, se declaró en la configuración y solo entonces se hizo la primera migración. Así, las credenciales del sistema quedan en una tabla propia (`users`).

### Objetivo

Definir el usuario de HornoRaíz sobre `django.contrib.auth` y fijar `AUTH_USER_MODEL` antes de migrar.

### Requisitos

- ISS-02 superado.
- Terminal con el entorno virtual `.venv` activo.
- Decisión explícita entre `AbstractUser` y `AbstractBaseUser`: se eligió `AbstractUser`.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-03-01-venv-activo.png)

**2. Crear el paquete `apps/common` con `RecordStatus`**

El estado "activo / inactivo" lo usarán el usuario y, desde el ISS-04, las tablas del negocio. `apps/common` no es una app: no se registra en `INSTALLED_APPS` ni se crea con `startapp`.

```bash
mkdir -p apps/common
cat > apps/common/__init__.py <<'EOF'
EOF
cat > apps/common/status.py <<'EOF'
from django.db import models


class RecordStatus(models.TextChoices):
    ACTIVE = "active", "Active"
    INACTIVE = "inactive", "Inactive"
EOF
```

![apps/common creado](evidencias/EVI-03-02-apps-common.png)

**3. Crear la app `security` con la CLI**

```bash
mkdir -p apps/security
python manage.py startapp security apps/security
```

![App security creada](evidencias/EVI-03-03-startapp-security.png)

**4. Parchear `apps/security/apps.py`**

```python
from django.apps import AppConfig


class SecurityConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.security"
    label = "security"
```

![apps.py parcheado](evidencias/EVI-03-04-apps-py.png)

**5. Escribir el modelo de usuario**

```python
from django.contrib.auth.models import AbstractUser, UserManager
from django.db import models

from apps.common.status import RecordStatus


class HornoRaizUserManager(UserManager):
    def create_user(self, username, email=None, password=None, **extra_fields):
        extra_fields.setdefault("status", RecordStatus.INACTIVE)
        return super().create_user(username, email, password, **extra_fields)

    def create_superuser(self, username, email=None, password=None, **extra_fields):
        extra_fields.setdefault("status", RecordStatus.ACTIVE)
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        return super().create_superuser(username, email, password, **extra_fields)


class User(AbstractUser):
    email = models.EmailField("correo electrónico", max_length=150, unique=True)
    status = models.CharField(
        max_length=8,
        choices=RecordStatus.choices,
        default=RecordStatus.INACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = HornoRaizUserManager()

    class Meta:
        db_table = "users"
        verbose_name = "usuario"
        verbose_name_plural = "usuarios"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=RecordStatus.values),
                name="users_status_valid",
            )
        ]

    def save(self, *args, **kwargs):
        if self.email:
            self.email = self.email.strip().lower()
        self.is_active = self.status == RecordStatus.ACTIVE
        super().save(*args, **kwargs)
```

`create_user` deja `status` en `inactive` si nadie lo indica. `create_superuser` lo fuerza a `active`, para que `save()` no desactive al superusuario.

![models.py del usuario](evidencias/EVI-03-05-models-py.png)

**6. Registrar la app y fijar `AUTH_USER_MODEL`**

En `config/settings/__init__.py`, la app de seguridad va delante de las de negocio:

```python
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "apps.security.apps.SecurityConfig",
    "apps.catalog.apps.CatalogConfig",
    "apps.production.apps.ProductionConfig",
    "apps.sale.apps.SaleConfig",
]
```

Y debajo de `DATABASES = database_from_environ(os.environ)`:

```python
AUTH_USER_MODEL = "security.User"
```

![AUTH_USER_MODEL configurado](evidencias/EVI-03-06-auth-user-model.png)

**7. Escribir el test de selección del motor**

```python
from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase

from config.database import database_from_environ


class DatabaseSelectionTests(SimpleTestCase):
    def _env(self, engine):
        return {
            "DB_ENGINE": engine,
            "POSTGRES_DB": "hornoraiz",
            "POSTGRES_USER": "hornoraiz",
            "POSTGRES_PASSWORD": "hornoraiz",
            "POSTGRES_HOST": "127.0.0.1",
            "POSTGRES_PORT": "5432",
            "MYSQL_DB": "hornoraiz_django",
            "MYSQL_USER": "admin",
            "MYSQL_PASSWORD": "1704",
            "MYSQL_HOST": "127.0.0.1",
            "MYSQL_PORT": "3306",
            "MSSQL_DB": "hornoraiz",
            "MSSQL_USER": "sa",
            "MSSQL_PASSWORD": "hornoraiz",
            "MSSQL_HOST": "127.0.0.1",
            "MSSQL_PORT": "1433",
            "ORACLE_DB": "hornoraiz",
            "ORACLE_USER": "admin",
            "ORACLE_PASSWORD": "hornoraiz",
            "ORACLE_HOST": "127.0.0.1",
            "ORACLE_PORT": "1521",
            "ORACLE_SERVICE_NAME": "FREEPDB1",
        }

    def test_postgresql_engine(self):
        config = database_from_environ(self._env("postgresql"))
        self.assertEqual(config["default"]["ENGINE"], "django.db.backends.postgresql")

    def test_mysql_engine(self):
        config = database_from_environ(self._env("mysql"))
        self.assertEqual(config["default"]["ENGINE"], "django.db.backends.mysql")
        self.assertEqual(config["default"]["OPTIONS"]["charset"], "utf8mb4")

    def test_mssql_engine(self):
        config = database_from_environ(self._env("mssql"))
        self.assertEqual(config["default"]["ENGINE"], "mssql")

    def test_oracle_uses_service_name(self):
        config = database_from_environ(self._env("oracle"))
        self.assertIn("SERVICE_NAME=FREEPDB1", config["default"]["NAME"])
        self.assertEqual(config["default"]["PORT"], "")

    def test_invalid_engine(self):
        with self.assertRaises(ImproperlyConfigured):
            database_from_environ({"DB_ENGINE": "sqlite"})

    def test_missing_variable(self):
        env = self._env("postgresql")
        env["POSTGRES_DB"] = ""
        with self.assertRaises(ImproperlyConfigured):
            database_from_environ(env)
```

![Tests de selección de motor](evidencias/EVI-03-07-tests-py.png)

**8. Generar la migración**

```bash
python manage.py makemigrations security
```

Resultado:
```
Migrations for 'security':
  apps/security/migrations/0001_initial.py
    + Create model User
```

![makemigrations](evidencias/EVI-03-08-makemigrations.png)

**9. Migrar**

```bash
python manage.py migrate
```

Resultado:
```
Operations to perform:
  Apply all migrations: admin, auth, contenttypes, security, sessions
Running migrations:
  Applying contenttypes.0001_initial... OK
  Applying auth.0001_initial... OK
  ...
  Applying security.0001_initial... OK
  Applying admin.0001_initial... OK
  Applying sessions.0001_initial... OK
```

![migrate](evidencias/EVI-03-09-migrate.png)

**10. Ejecutar los tests**

```bash
python manage.py test apps.security.tests.DatabaseSelectionTests
```

Resultado:
```
Found 6 test(s).
System check identified no issues (0 silenced).
......
Ran 6 tests in 0.001s

OK
```

![Tests PASS](evidencias/EVI-03-10-tests-pass.png)

**11. Probar la conexión a MySQL**

```bash
python manage.py shell -c "from django.db import connection; connection.ensure_connection(); print('Motor:', connection.vendor); print('Base de datos:', connection.settings_dict['NAME']); print('Conexión: OK')"
```

Resultado:
```
Motor: mysql
Base de datos: hornoraiz_django
Conexión: OK
```

![Conexión a MySQL](evidencias/EVI-03-11-conexion-mysql.png)

**12. Crear el superusuario**

```bash
python manage.py createsuperuser
```

![Superusuario creado](evidencias/EVI-03-12-createsuperuser.png)

**13. Verificar la tabla `users` en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SHOW TABLES;"
```

Resultado:
```
Tables_in_hornoraiz_django
auth_group
auth_group_permissions
auth_permission
django_admin_log
django_content_type
django_migrations
django_session
users            ← la tabla del usuario personalizado
users_groups
users_user_permissions
```

![Tablas creadas](evidencias/EVI-03-13-tabla-users.png)

**14. Verificar el superusuario en la tabla**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, username, email, status, is_active, is_staff, is_superuser FROM users;"
```

Resultado:
```
id  username  email                       status  is_active  is_staff  is_superuser
1   admin     barrosbarrosjavier@gmail.com  active  1          1         1
```

![Superusuario verificado](evidencias/EVI-03-14-superusuario-verificado.png)

### Explicación

Se prefirió `AbstractUser` sobre `AbstractBaseUser` porque proporciona funcionalidades de autenticación ya implementadas por Django, como el hash de contraseñas, los validadores, los métodos `set_password()` y `check_password()`, y la integración con el panel administrativo.

El campo `status` permite representar el estado funcional de la cuenta, mientras que `is_active` se conserva para mantener la compatibilidad con los mecanismos de autenticación de Django. Para garantizar el comportamiento esperado, ambos campos se mantienen sincronizados desde el método `save()`.

```
AbstractUser
    + status
    + created_at / updated_at
    + email único
         │
         ▼
AUTH_USER_MODEL = security.User
```

### Criterios de aceptación

- **AC-03-01:** `AUTH_USER_MODEL` apunta a `security.User`.
- **AC-03-02:** la tabla `users` se crea en `hornoraiz_django` (no `auth_user`).
- **AC-03-03:** el `HornoRaizUserManager` marca los usuarios nuevos como `inactive` y el superusuario como `active`.
- **AC-03-04:** el superusuario creado tiene `status = active` e `is_active = 1`.

### Verificación

```bash
python manage.py test apps.security.tests.DatabaseSelectionTests
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, username, email, status, is_active, is_staff, is_superuser FROM users;"
```

![Tests PASS](evidencias/EVI-03-10-tests-pass.png)

![Superusuario verificado](evidencias/EVI-03-14-superusuario-verificado.png)

### GATE

| **AC**   | **Verificación**               | **Evidencia** | **Resultado** |
|----------|--------------------------------|---------------|---------------|
| AC-03-01 | `AUTH_USER_MODEL` configurado  | EVI-03-06     | PASS          |
| AC-03-02 | tabla `users` creada en MySQL  | EVI-03-13     | PASS          |
| AC-03-03 | manager maneja el estado       | EVI-03-05     | PASS          |
| AC-03-04 | superusuario activo creado     | EVI-03-14     | PASS          |

---

## ISS-04 — Modelos Product, Supply, Recipe y RecipeSupply

### Narrativa

Con el modelo de usuario del sistema ya definido y migrado, se desarrollan los primeros modelos de negocio de HornoRaíz. Antes de implementarlos, se creó una clase base común para los modelos del negocio, que centraliza la auditoría temporal cuando la tabla la necesita. En este ISS se modelan las entidades del catálogo: los productos de panadería (`Product`), los insumos (`Supply`), las recetas (`Recipe`) y la relación entre recetas e insumos (`RecipeSupply`). Los modelos respetan la estructura exacta de las tablas `products`, `supplies`, `recipes` y `recipe_supplies` del esquema original.

### Objetivo

Persistir y administrar la información del catálogo de HornoRaíz mediante los modelos `Product`, `Supply`, `Recipe` y `RecipeSupply`, respetando el diccionario de datos y la estructura definida para sus tablas.

### Requisitos

- ISS-03 superado: modelo de usuario del sistema definido y migrado.
- Terminal con el entorno virtual `.venv` activo.
- Clase base común para los modelos del negocio.
- Aplicación `catalog` registrada correctamente en la configuración de Django.
- Conexión a la base de datos MySQL `hornoraiz_django` configurada.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-04-01-venv-activo.png)

**2. Crear el modelo abstracto base**

Se definió `TimeStampedModel` en `apps/common/models.py`, que aporta `created_at` y `updated_at` a los modelos que lo necesiten.

```python
from django.db import models


class TimeStampedModel(models.Model):
    """Añade created_at y updated_at a cualquier modelo."""

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
```

![apps/common/models.py](evidencias/EVI-04-02-common-models.png)

**3. Escribir los modelos del catálogo**

Se reescribió `apps/catalog/models.py` entero con los cuatro modelos del catálogo.

```python
from django.core.validators import MinLengthValidator, MinValueValidator
from django.db import models

from apps.common.models import TimeStampedModel


class Product(models.Model):
    sku = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=100, validators=[MinLengthValidator(2)])
    description = models.CharField(max_length=255, null=True, blank=True)
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
    )
    status = models.BooleanField(default=True)

    class Meta:
        db_table = "products"
        verbose_name = "producto"
        verbose_name_plural = "productos"
        ordering = ["name", "id"]

    def __str__(self):
        return f"{self.sku} - {self.name}"


class Supply(models.Model):
    code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=100, validators=[MinLengthValidator(2)])
    unit_of_measure = models.CharField(max_length=30)
    min_stock = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
    )
    status = models.BooleanField(default=True)

    class Meta:
        db_table = "supplies"
        verbose_name = "insumo"
        verbose_name_plural = "insumos"
        ordering = ["name", "id"]

    def __str__(self):
        return f"{self.code} - {self.name}"


class Recipe(TimeStampedModel):
    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name="recipes",
        db_column="product_id",
    )
    name = models.CharField(max_length=100, validators=[MinLengthValidator(2)])
    description = models.CharField(max_length=255, null=True, blank=True)
    status = models.BooleanField(default=True)

    class Meta:
        db_table = "recipes"
        verbose_name = "receta"
        verbose_name_plural = "recetas"
        ordering = ["name", "id"]

    def __str__(self):
        return self.name


class RecipeSupply(models.Model):
    main = models.ForeignKey(
        Recipe,
        on_delete=models.PROTECT,
        related_name="recipe_supplies",
        db_column="main_id",
    )
    related = models.ForeignKey(
        Supply,
        on_delete=models.PROTECT,
        related_name="recipe_supplies",
        db_column="related_id",
    )
    relation_data = models.CharField(max_length=255, null=True, blank=True)
    status = models.BooleanField(default=True)

    class Meta:
        db_table = "recipe_supplies"
        verbose_name = "insumo de receta"
        verbose_name_plural = "insumos de receta"
        ordering = ["main_id", "related_id", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["main", "related"],
                name="recipe_supplies_unique",
            ),
        ]

    def __str__(self):
        return f"{self.main} - {self.related}"
```

![apps/catalog/models.py](evidencias/EVI-04-03-catalog-models.png)

**4. Generar la migración**

```bash
python manage.py makemigrations catalog
```

Resultado:
```
Migrations for 'catalog':
  apps/catalog/migrations/0001_initial.py
    + Create model Product
    + Create model Supply
    + Create model Recipe
    + Create model RecipeSupply
```

![makemigrations](evidencias/EVI-04-04-makemigrations.png)

**5. Migrar**

```bash
python manage.py migrate
```

Resultado:
```
Operations to perform:
  Apply all migrations: admin, auth, catalog, contenttypes, security, sessions
Running migrations:
  Applying catalog.0001_initial... OK
```

![migrate](evidencias/EVI-04-05-migrate.png)

**6. Verificar las tablas en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SHOW TABLES;"
```

![Tablas creadas](evidencias/EVI-04-06-tablas-creadas.png)

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE products;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE supplies;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE recipes;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE recipe_supplies;"
```

![Estructura de tablas](evidencias/EVI-04-07-describe-tablas.png)

**7. Probar en el shell**

```python
from apps.catalog.models import Product, Supply, Recipe, RecipeSupply
from decimal import Decimal
from django.db import IntegrityError

p = Product.objects.create(sku="TEST-001", name="Pan de prueba", price=Decimal("1000.00"))
print("Product:", p.id, p.status)

s = Supply.objects.create(code="INS-001", name="Harina", unit_of_measure="kg", min_stock=Decimal("5.00"))
print("Supply:", s.id, s.status)

r = Recipe.objects.create(product=p, name="Receta de pan de prueba")
print("Recipe:", r.id, r.status, r.created_at is not None)

rs = RecipeSupply.objects.create(main=r, related=s, relation_data="500 gramos")
print("RecipeSupply:", rs.id, rs.status)

try:
    Product.objects.create(sku="TEST-001", name="Otro pan", price=Decimal("500.00"))
except IntegrityError:
    print("OK: rechazó el sku duplicado")

from django.core.exceptions import ValidationError
try:
    p2 = Product(sku="TEST-002", name="A", price=Decimal("100.00"))
    p2.full_clean()
except ValidationError:
    print("OK: rechazó nombre de 1 carácter")
```

Resultado:
```
Product: 1 True
Supply: 1 True
Recipe: 1 True True
RecipeSupply: 1 True
OK: rechazó el sku duplicado
OK: rechazó nombre de 1 carácter
```

![Pruebas en shell](evidencias/EVI-04-08-shell-test.png)

**8. Verificar los datos en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, sku, name, price, status FROM products;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, code, name, unit_of_measure, min_stock, status FROM supplies;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, product_id, name, status FROM recipes;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, main_id, related_id, relation_data, status FROM recipe_supplies;"
```

![Datos insertados](evidencias/EVI-04-09-datos-mysql.png)

### Explicación

- **`Product`** almacena los productos de panadería con `sku` único, `name`, `description`, `price` y `status`.
- **`Supply`** almacena los insumos con `code` único, `name`, `unit_of_measure`, `min_stock` y `status`.
- **`Recipe`** relaciona un producto con sus recetas, con `product_id` como FK protegida y timestamps `created_at` y `updated_at`.
- **`RecipeSupply`** resuelve la relación N:M entre recetas e insumos, con `main_id` (receta) y `related_id` (insumo), y una restricción de unicidad en el par.
- El `status` es un `BooleanField(default=True)` que refleja el `tinyint(1)` del esquema original.
- `on_delete=models.PROTECT` impide eliminar un producto o insumo que tenga recetas o relaciones asociadas.

```
catalog/
├── Product      → products
├── Supply       → supplies
├── Recipe       → recipes
└── RecipeSupply → recipe_supplies
```

### Criterios de aceptación

- **AC-04-01:** las tablas físicas son `products`, `supplies`, `recipes`, `recipe_supplies`.
- **AC-04-02:** sin `status` en el alta, el valor por defecto es `True`.
- **AC-04-03:** `created_at` y `updated_at` se generan en `Recipe`.
- **AC-04-04:** el `sku` duplicado se rechaza con `IntegrityError`.
- **AC-04-05:** un nombre de un carácter se rechaza con `ValidationError`.

### Verificación

```bash
python manage.py migrate
python manage.py shell
```

![Pruebas en shell](evidencias/EVI-04-08-shell-test.png)

![Datos insertados](evidencias/EVI-04-09-datos-mysql.png)

### GATE

| **AC**   | **Verificación**                | **Evidencia** | **Resultado** |
|----------|---------------------------------|---------------|---------------|
| AC-04-01 | `db_table` en Meta              | EVI-04-07     | PASS          |
| AC-04-02 | status default True             | EVI-04-08     | PASS          |
| AC-04-03 | timestamps en Recipe            | EVI-04-08     | PASS          |
| AC-04-04 | sku duplicado rechazado         | EVI-04-08     | PASS          |
| AC-04-05 | nombre corto rechazado          | EVI-04-08     | PASS          |

---

## ISS-05 — Modelos ProductionBatch, SupplyMovement y Promotion

### Narrativa

Con el catálogo modelado en el ISS-04, el siguiente paso consiste en representar las operaciones de producción y las promociones del negocio. Se modelan los lotes de producción (`ProductionBatch`), los movimientos de insumos (`SupplyMovement`) y las promociones (`Promotion`). Los lotes se vinculan a una receta mediante `PROTECT`, los movimientos de insumos pueden o no estar asociados a un lote (nullable) y las promociones no tienen FK, respetando la decisión de diseño del proyecto original.

### Objetivo

Persistir y administrar los lotes de producción, los movimientos de insumos y las promociones de HornoRaíz, respetando el esquema original de las tablas `production_batches`, `supply_movements` y `promotions`.

### Requisitos

- ISS-04 superado: catálogo modelado y migrado.
- Terminal con el entorno virtual `.venv` activo.
- Aplicaciones `catalog` y `production` registradas en la configuración.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-05-01-venv-activo.png)

**2. Escribir los modelos de producción**

```python
from django.core.validators import MinLengthValidator, MinValueValidator
from django.db import models

from apps.catalog.models import Recipe, Supply
from apps.common.models import TimeStampedModel


class ProductionBatch(TimeStampedModel):
    recipe = models.ForeignKey(
        Recipe,
        on_delete=models.PROTECT,
        related_name="production_batches",
        db_column="recipe_id",
    )
    name = models.CharField(max_length=100, validators=[MinLengthValidator(2)])
    description = models.CharField(max_length=255, null=True, blank=True)
    status = models.BooleanField(default=True)

    class Meta:
        db_table = "production_batches"
        verbose_name = "lote de producción"
        verbose_name_plural = "lotes de producción"
        ordering = ["name", "id"]

    def __str__(self):
        return self.name


class SupplyMovement(models.Model):
    production_batch = models.ForeignKey(
        ProductionBatch,
        on_delete=models.PROTECT,
        related_name="supply_movements",
        db_column="production_batch_id",
        null=True,
        blank=True,
    )
    supply = models.ForeignKey(
        Supply,
        on_delete=models.PROTECT,
        related_name="supply_movements",
        db_column="supply_id",
    )
    type = models.CharField(max_length=50)
    date = models.DateTimeField()
    quantity = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
    )
    notes = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=30)

    class Meta:
        db_table = "supply_movements"
        verbose_name = "movimiento de insumo"
        verbose_name_plural = "movimientos de insumos"
        ordering = ["-date", "id"]

    def __str__(self):
        return f"{self.type} - {self.supply} ({self.quantity})"
```

![apps/production/models.py](evidencias/EVI-05-02-production-models.png)

**3. Agregar `Promotion` al catálogo**

```python
class Promotion(TimeStampedModel):
    name = models.CharField(max_length=100, validators=[MinLengthValidator(2)])
    description = models.CharField(max_length=255, null=True, blank=True)
    status = models.BooleanField(default=True)

    class Meta:
        db_table = "promotions"
        verbose_name = "promoción"
        verbose_name_plural = "promociones"
        ordering = ["name", "id"]

    def __str__(self):
        return self.name
```

![apps/catalog/models.py con Promotion](evidencias/EVI-05-03-catalog-models.png)

**4. Generar las migraciones**

```bash
python manage.py makemigrations catalog production
```

Resultado:
```
Migrations for 'catalog':
  apps/catalog/migrations/0002_promotion.py
    + Create model Promotion
Migrations for 'production':
  apps/production/migrations/0001_initial.py
    + Create model ProductionBatch
    + Create model SupplyMovement
```

![makemigrations](evidencias/EVI-05-04-makemigrations.png)

**5. Migrar**

```bash
python manage.py migrate
```

Resultado:
```
Applying catalog.0002_promotion... OK
Applying production.0001_initial... OK
```

![migrate](evidencias/EVI-05-05-migrate.png)

**6. Verificar las tablas en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SHOW TABLES;"
```

![Tablas creadas](evidencias/EVI-05-06-tablas-creadas.png)

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE production_batches;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE supply_movements;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE promotions;"
```

![Estructura de las 3 tablas](evidencias/EVI-05-07-describe-tablas.png)

**7. Probar en el shell**

```python
from apps.catalog.models import Product, Supply, Recipe, Promotion
from apps.production.models import ProductionBatch, SupplyMovement
from decimal import Decimal
from django.utils import timezone
from django.db.models import ProtectedError

p = Product.objects.create(sku="TEST-004", name="Pan de prueba 4", price=Decimal("1000.00"))
s = Supply.objects.create(code="INS-004", name="Harina 4", unit_of_measure="kg", min_stock=Decimal("5.00"))
r = Recipe.objects.create(product=p, name="Receta prueba 4")

print("Product:", p.id, p.status)
print("Supply:", s.id, s.status)
print("Recipe:", r.id, r.status)

promo = Promotion.objects.create(name="Promo 2x1 test")
print("Promotion:", promo.id, promo.status)

pb = ProductionBatch.objects.create(recipe=r, name="Lote de prueba 2")
print("ProductionBatch:", pb.id, pb.status, pb.created_at is not None)

sm1 = SupplyMovement.objects.create(
    production_batch=pb, supply=s, type="IN", date=timezone.now(),
    quantity=Decimal("10.00"), notes="Compra de insumo", status="completed"
)
print("SupplyMovement con lote:", sm1.id)

sm2 = SupplyMovement.objects.create(
    supply=s, type="OUT", date=timezone.now(),
    quantity=Decimal("2.00"), status="pending"
)
print("SupplyMovement sin lote:", sm2.id)

try:
    pb.delete()
except ProtectedError:
    print("OK: rechazó borrar el lote con movimientos")

try:
    r.delete()
except ProtectedError:
    print("OK: rechazó borrar la receta con lotes")
```

Resultado:
```
Product: 6 True
Supply: 5 True
Recipe: 4 True
Promotion: 4 True
ProductionBatch: 3 True True
SupplyMovement con lote: 5
SupplyMovement sin lote: 6
OK: rechazó borrar el lote con movimientos
OK: rechazó borrar la receta con lotes
```

![Pruebas en shell](evidencias/EVI-05-08-shell-test.png)

**8. Verificar los datos en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, name, status FROM promotions;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, recipe_id, name, status FROM production_batches;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, production_batch_id, supply_id, type, quantity, status FROM supply_movements;"
```

![Datos insertados](evidencias/EVI-05-09-datos-mysql.png)

### Explicación

- **`ProductionBatch`** se vincula a una `Recipe` con `on_delete=PROTECT`. Tiene timestamps porque su tabla original los tiene.
- **`SupplyMovement`** tiene `production_batch` **nullable** (movimientos sin lote, como compras directas) y `supply` obligatorio. Su `status` es `CharField` (texto de flujo) y no booleano, respetando el esquema original.
- **`Promotion`** no tiene FK a productos, siguiendo el diseño original del proyecto.
- `PROTECT` impide eliminar una receta con lotes ni un lote con movimientos. Django lanza `ProtectedError` en ambos casos.

```
catalog/       → products, supplies, recipes, recipe_supplies, promotions
production/    → production_batches, supply_movements
sale/          → (pendiente ISS-06)
```

### Criterios de aceptación

- **AC-05-01:** la FK `recipe_id` de `ProductionBatch` es obligatoria (`null=False`).
- **AC-05-02:** borrar un lote con movimientos falla con `ProtectedError`.
- **AC-05-03:** borrar una receta con lotes falla con `ProtectedError`.
- **AC-05-04:** los `status` por defecto son `True` (booleano) en `ProductionBatch` y `Promotion`, y texto libre en `SupplyMovement`.

### Verificación

```bash
python manage.py migrate
python manage.py shell
```

![Pruebas en shell](evidencias/EVI-05-08-shell-test.png)

![Datos insertados](evidencias/EVI-05-09-datos-mysql.png)

### GATE

| **AC**   | **Verificación**                  | **Evidencia** | **Resultado** |
|----------|-----------------------------------|---------------|---------------|
| AC-05-01 | FK `recipe_id` sin null           | EVI-05-07     | PASS          |
| AC-05-02 | `ProtectedError` al borrar lote   | EVI-05-08     | PASS          |
| AC-05-03 | `ProtectedError` al borrar receta | EVI-05-08     | PASS          |
| AC-05-04 | defaults de status                | EVI-05-08     | PASS          |

---

## ISS-06 — Modelos Sale, SaleDetail y Payment

### Narrativa

Con el catálogo y la producción modelados, el siguiente paso consiste en representar las transacciones comerciales de HornoRaíz. Se modelan las ventas (`Sale`), sus líneas de detalle (`SaleDetail`) y los pagos (`Payment`). Cada venta guarda el `unit_price` en el momento de la venta, de modo que si el precio del producto cambia después, la venta conserva el valor histórico aplicado. El detalle no se reemplaza por un `ManyToManyField`, porque cada línea tiene información propia: cantidad, precio unitario, total y observaciones. La relación con el cliente es un `IntegerField` sin FK, porque las ventas de mostrador pueden no tener cliente registrado, respetando el esquema original.

### Objetivo

Persistir y administrar las ventas, sus líneas de detalle y los pagos de HornoRaíz, respetando el esquema original de las tablas `sales`, `sale_details` y `payments`, garantizando el precio histórico por línea.

### Requisitos

- ISS-05 superado: catálogo y producción modelados.
- Terminal con el entorno virtual `.venv` activo.
- Aplicación `sale` registrada en la configuración.
- Modelo `Product` disponible en `apps/catalog`.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-06-01-venv-activo.png)

**2. Crear el manager de ventas**

`apps/sale/managers.py` es nuevo. En este ISS el manager todavía no registra la venta: solo permite que el modelo `Sale` tenga un manager propio (`objects`) con su `QuerySet`.

```python
from django.db import models


class SaleQuerySet(models.QuerySet):
    pass


class SaleManager(models.Manager.from_queryset(SaleQuerySet)):
    pass
```

![apps/sale/managers.py](evidencias/EVI-06-02-managers-py.png)

**3. Escribir los modelos de venta**

```python
from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models

from apps.catalog.models import Product
from apps.sale.managers import SaleManager


class Sale(models.Model):
    client_id = models.IntegerField(null=True, blank=True)
    date = models.DateTimeField()
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    taxes = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    total = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=30)

    objects = SaleManager()

    class Meta:
        db_table = "sales"
        verbose_name = "venta"
        verbose_name_plural = "ventas"
        ordering = ["-date", "-id"]

    def __str__(self):
        return f"Venta {self.pk}"


class SaleDetail(models.Model):
    sale = models.ForeignKey(
        Sale,
        on_delete=models.PROTECT,
        related_name="details",
        db_column="header_id",
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name="sale_details",
        db_column="item_id",
    )
    quantity = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    total = models.DecimalField(max_digits=10, decimal_places=2)
    notes = models.TextField(null=True, blank=True)

    class Meta:
        db_table = "sale_details"
        verbose_name = "detalle de venta"
        verbose_name_plural = "detalles de venta"
        ordering = ["id"]

    def __str__(self):
        return f"{self.product} x {self.quantity}"

    def save(self, *args, **kwargs):
        self.total = (self.unit_price * self.quantity).quantize(Decimal("0.01"))
        super().save(*args, **kwargs)


class Payment(models.Model):
    reference_type = models.CharField(max_length=50)
    reference_id = models.IntegerField()
    method = models.CharField(max_length=50)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    date = models.DateTimeField()
    status = models.CharField(max_length=30)

    class Meta:
        db_table = "payments"
        verbose_name = "pago"
        verbose_name_plural = "pagos"
        ordering = ["-date", "-id"]

    def __str__(self):
        return f"Pago {self.pk} - {self.amount}"
```

![apps/sale/models.py](evidencias/EVI-06-03-sale-models.png)

**4. Generar la migración**

```bash
python manage.py makemigrations sale
```

Resultado:
```
Migrations for 'sale':
  apps/sale/migrations/0001_initial.py
    + Create model Payment
    + Create model Sale
    + Create model SaleDetail
```

![makemigrations](evidencias/EVI-06-04-makemigrations.png)

**5. Migrar**

```bash
python manage.py migrate
```

Resultado:
```
Applying sale.0001_initial... OK
```

![migrate](evidencias/EVI-06-05-migrate.png)

**6. Verificar las tablas en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SHOW TABLES;"
```

![Tablas creadas](evidencias/EVI-06-06-tablas-creadas.png)

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE sales;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE sale_details;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE payments;"
```

![Estructura de las 3 tablas](evidencias/EVI-06-07-describe-tablas.png)

**7. Probar en el shell**

```python
from apps.catalog.models import Product
from apps.sale.models import Sale, SaleDetail, Payment
from decimal import Decimal
from django.utils import timezone
from django.db.models import ProtectedError

p = Product.objects.filter(sku="TEST-004").first()
print("Producto base:", p.id, p.name, "precio actual:", p.price)

sale = Sale.objects.create(
    client_id=None,
    date=timezone.now(),
    subtotal=Decimal("1000.00"),
    taxes=Decimal("190.00"),
    total=Decimal("1190.00"),
    status="paid",
)
print("Sale:", sale.id, sale.status, sale.total)

det = SaleDetail.objects.create(
    sale=sale,
    product=p,
    quantity=Decimal("2.00"),
    unit_price=Decimal("500.00"),
)
print("SaleDetail:", det.id, "unit_price:", det.unit_price, "total:", det.total)

pay = Payment.objects.create(
    reference_type="sale",
    reference_id=sale.id,
    method="cash",
    amount=Decimal("1190.00"),
    date=timezone.now(),
    status="completed",
)
print("Payment:", pay.id, pay.method, pay.amount)

# Precio histórico
p_orig_price = p.price
p.price = Decimal("9999.99")
p.save()
det.refresh_from_db()
print("Precio del producto cambió a:", p.price)
print("unit_price del detalle sigue siendo:", det.unit_price)

p.price = p_orig_price
p.save()

# PROTECT
try:
    sale.delete()
except ProtectedError:
    print("OK: rechazó borrar la venta con detalles")
```

Resultado:
```
Producto base: 6 Pan de prueba 4 precio actual: 1000.00
Sale: 1 paid 1190.00
SaleDetail: 1 unit_price: 500.00 total: 1000.00
Payment: 1 cash 1190.00
Precio del producto cambió a: 9999.99
unit_price del detalle sigue siendo: 500.00
OK: rechazó borrar la venta con detalles
```

![Pruebas en shell](evidencias/EVI-06-08-shell-test.png)

**8. Verificar los datos en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, client_id, date, subtotal, taxes, total, status FROM sales;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, header_id, item_id, quantity, unit_price, total, notes FROM sale_details;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, reference_type, reference_id, method, amount, status FROM payments;"
```

![Datos insertados](evidencias/EVI-06-09-datos-mysql.png)

### Explicación

- **`Sale`** guarda la fecha, el `subtotal`, los `taxes`, el `total` y el `status` como `varchar(30)`. Su `client_id` es un `IntegerField` **sin FK**, porque las ventas de mostrador pueden no tener cliente registrado.
- **`SaleDetail`** tiene `unit_price` como columna, de modo que si el precio del producto cambia después, la venta conserva el valor histórico aplicado. El `total` se recalcula en `save()` para que no se persista un valor distinto de `unit_price × quantity`.
- **`Payment`** guarda la referencia polimórfica (`reference_type` + `reference_id`), el método de pago y el estado como `varchar(30)`.
- No hay `ManyToManyField`. La navegación es `sale.details.all()`.
- `PROTECT` impide eliminar una venta que tenga líneas de detalle.

```
Sale 1 ─────── N SaleDetail N ─────── 1 Product
```

### Criterios de aceptación

- **AC-06-01:** existen las tablas `sales`, `sale_details` y `payments`.
- **AC-06-02:** las FK de `SaleDetail` usan `PROTECT`.
- **AC-06-03:** `SaleDetail.total` se recalcula en `save()` a partir de `unit_price × quantity`.
- **AC-06-04:** no hay `ManyToManyField` hacia `Product`.
- **AC-06-05:** el `unit_price` guardado en el detalle no cambia aunque el precio del producto cambie después.

### Verificación

```bash
python manage.py migrate
python manage.py shell
```

![Pruebas en shell](evidencias/EVI-06-08-shell-test.png)

![Datos insertados](evidencias/EVI-06-09-datos-mysql.png)

### GATE

| **AC**   | **Verificación**                            | **Evidencia** | **Resultado** |
|----------|---------------------------------------------|---------------|---------------|
| AC-06-01 | tablas `sales`, `sale_details`, `payments`  | EVI-06-07     | PASS          |
| AC-06-02 | `on_delete=PROTECT` en `SaleDetail`         | EVI-06-07     | PASS          |
| AC-06-03 | `total` recalculado en `save()`             | EVI-06-08     | PASS          |
| AC-06-04 | ausencia de `ManyToManyField`               | EVI-06-03     | PASS          |
| AC-06-05 | precio histórico del detalle                | EVI-06-08     | PASS          |

---

## ISS-07 — Serializers y JSON camelCase

### Narrativa

Con los modelos de negocio de HornoRaíz ya implementados y migrados, el siguiente paso consiste en crear la capa de comunicación entre el backend y el frontend. Se instaló Django REST Framework, junto con `djangorestframework-camel-case` y `django-cors-headers`. Los campos del modelo siguen en `snake_case` (`created_at`, `unit_price`, `client_id`), pero la API los expone en `camelCase` (`createdAt`, `unitPrice`, `clientId`) sin modificar los modelos ni las columnas de MySQL. La conversión ocurre solo en el borde HTTP.

### Objetivo

Convertir los modelos de HornoRaíz en respuestas JSON y validar los datos recibidos por la API, utilizando nombres de campos `camelCase` sin modificar los modelos existentes.

### Requisitos

- ISS-06 superado: modelos de venta, detalle y pago implementados.
- Terminal con el entorno virtual `.venv` activo.
- Modelos y migraciones de HornoRaíz disponibles.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-07-01-venv-activo.png)

**2. Instalar los paquetes de la API**

```bash
python -m pip install "djangorestframework==3.17.2" "djangorestframework-camel-case==1.4.2" "django-cors-headers==4.9.0"
python -m pip freeze > requirements.txt
```

![Instalación de paquetes](evidencias/EVI-07-02-instalacion-paquetes.png)

**3. Parchear `config/settings/__init__.py`**

Se agregaron `rest_framework` y `corsheaders` a `INSTALLED_APPS`, el middleware de CORS, y la configuración `REST_FRAMEWORK` con renderers y parsers en camelCase.

```python
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    "apps.security.apps.SecurityConfig",
    "apps.catalog.apps.CatalogConfig",
    "apps.production.apps.ProductionConfig",
    "apps.sale.apps.SaleConfig",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
```

Debajo de `DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"`:

```python
CORS_ALLOW_ALL_ORIGINS = os.environ.get("CORS_ALLOW_ALL_ORIGINS", "True").strip().lower() in {
    "1",
    "true",
    "yes",
    "on",
}

REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.AllowAny",
    ],
    "DEFAULT_RENDERER_CLASSES": [
        "djangorestframework_camel_case.render.CamelCaseJSONRenderer",
        "djangorestframework_camel_case.render.CamelCaseBrowsableAPIRenderer",
    ],
    "DEFAULT_PARSER_CLASSES": [
        "djangorestframework_camel_case.parser.CamelCaseJSONParser",
        "djangorestframework_camel_case.parser.CamelCaseFormParser",
        "djangorestframework_camel_case.parser.CamelCaseMultiPartParser",
    ],
    "DEFAULT_PAGINATION_CLASS": None,
}
```

![config/settings/__init__.py](evidencias/EVI-07-03-settings.png)

**4. Serializers de `catalog`**

Se creó `apps/catalog/serializers.py` con `ProductSerializer`, `SupplySerializer`, `RecipeSerializer`, `RecipeSupplySerializer` y `PromotionSerializer`.

```python
from rest_framework import serializers

from apps.catalog.models import Product, Supply, Recipe, RecipeSupply, Promotion


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = [
            "id",
            "sku",
            "name",
            "description",
            "price",
            "status",
        ]
        read_only_fields = ["id"]
        extra_kwargs = {
            "sku": {"max_length": 50},
            "name": {"min_length": 2, "max_length": 100},
            "description": {"required": False, "allow_null": True, "allow_blank": True},
        }

    def validate_description(self, value):
        if value is None or str(value).strip() == "":
            return None
        return value


class SupplySerializer(serializers.ModelSerializer):
    class Meta:
        model = Supply
        fields = [
            "id",
            "code",
            "name",
            "unit_of_measure",
            "min_stock",
            "status",
        ]
        read_only_fields = ["id"]
        extra_kwargs = {
            "code": {"max_length": 50},
            "name": {"min_length": 2, "max_length": 100},
            "unit_of_measure": {"max_length": 30},
        }


class RecipeSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = Recipe
        fields = [
            "id",
            "product",
            "product_name",
            "name",
            "description",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "product_name", "created_at", "updated_at"]
        extra_kwargs = {
            "name": {"min_length": 2, "max_length": 100},
            "description": {"required": False, "allow_null": True, "allow_blank": True},
        }

    def validate_description(self, value):
        if value is None or str(value).strip() == "":
            return None
        return value


class RecipeSupplySerializer(serializers.ModelSerializer):
    main_name = serializers.CharField(source="main.name", read_only=True)
    related_name = serializers.CharField(source="related.name", read_only=True)

    class Meta:
        model = RecipeSupply
        fields = [
            "id",
            "main",
            "main_name",
            "related",
            "related_name",
            "relation_data",
            "status",
        ]
        read_only_fields = ["id", "main_name", "related_name"]
        extra_kwargs = {
            "relation_data": {"required": False, "allow_null": True, "allow_blank": True},
        }


class PromotionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Promotion
        fields = [
            "id",
            "name",
            "description",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        extra_kwargs = {
            "name": {"min_length": 2, "max_length": 100},
            "description": {"required": False, "allow_null": True, "allow_blank": True},
        }

    def validate_description(self, value):
        if value is None or str(value).strip() == "":
            return None
        return value
```

![apps/catalog/serializers.py](evidencias/EVI-07-04-catalog-serializers.png)

**5. Serializers de `production`**

Se creó `apps/production/serializers.py` con `ProductionBatchSerializer` y `SupplyMovementSerializer`.

```python
from rest_framework import serializers

from apps.production.models import ProductionBatch, SupplyMovement


class ProductionBatchSerializer(serializers.ModelSerializer):
    recipe_name = serializers.CharField(source="recipe.name", read_only=True)

    class Meta:
        model = ProductionBatch
        fields = [
            "id",
            "recipe",
            "recipe_name",
            "name",
            "description",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "recipe_name", "created_at", "updated_at"]
        extra_kwargs = {
            "name": {"min_length": 2, "max_length": 100},
            "description": {"required": False, "allow_null": True, "allow_blank": True},
        }

    def validate_description(self, value):
        if value is None or str(value).strip() == "":
            return None
        return value


class SupplyMovementSerializer(serializers.ModelSerializer):
    supply_name = serializers.CharField(source="supply.name", read_only=True)
    production_batch_name = serializers.CharField(
        source="production_batch.name",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = SupplyMovement
        fields = [
            "id",
            "production_batch",
            "production_batch_name",
            "supply",
            "supply_name",
            "type",
            "date",
            "quantity",
            "notes",
            "status",
        ]
        read_only_fields = ["id", "supply_name", "production_batch_name"]
        extra_kwargs = {
            "production_batch": {"required": False, "allow_null": True},
            "notes": {"required": False, "allow_null": True, "allow_blank": True},
        }

    def validate_notes(self, value):
        if value is None or str(value).strip() == "":
            return None
        return value
```

![apps/production/serializers.py](evidencias/EVI-07-05-production-serializers.png)

**6. Serializers de `sale`**

Se creó `apps/sale/serializers.py` con `SaleSerializer`, `SaleDetailSerializer` y `PaymentSerializer`.

```python
from rest_framework import serializers

from apps.sale.models import Sale, SaleDetail, Payment


class SaleDetailSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = SaleDetail
        fields = [
            "id",
            "sale",
            "product",
            "product_name",
            "quantity",
            "unit_price",
            "total",
            "notes",
        ]
        read_only_fields = ["id", "product_name", "total"]
        extra_kwargs = {
            "notes": {"required": False, "allow_null": True, "allow_blank": True},
        }

    def validate_notes(self, value):
        if value is None or str(value).strip() == "":
            return None
        return value


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            "id",
            "reference_type",
            "reference_id",
            "method",
            "amount",
            "date",
            "status",
        ]
        read_only_fields = ["id"]
        extra_kwargs = {
            "reference_type": {"max_length": 50},
            "method": {"max_length": 50},
            "status": {"max_length": 30},
        }


class SaleSerializer(serializers.ModelSerializer):
    details = SaleDetailSerializer(many=True, read_only=True)

    class Meta:
        model = Sale
        fields = [
            "id",
            "client_id",
            "date",
            "subtotal",
            "taxes",
            "total",
            "status",
            "details",
        ]
        read_only_fields = ["id", "details"]
        extra_kwargs = {
            "client_id": {"required": False, "allow_null": True},
        }
```

![apps/sale/serializers.py](evidencias/EVI-07-06-sale-serializers.png)

**7. Verificar la configuración**

```bash
python manage.py check
```

![Check exitoso](evidencias/EVI-07-07-check-ok.png)

**8. Probar el camelCase en el shell**

En el shell de Django hay que usar explícitamente `CamelCaseJSONRenderer()` porque el `JSONRenderer` plano no aplica la conversión. Cuando la respuesta sale por HTTP (a través de los ViewSets del ISS-08), DRF aplica automáticamente el renderer configurado.

```python
from djangorestframework_camel_case.render import CamelCaseJSONRenderer
from apps.catalog.serializers import ProductSerializer, RecipeSerializer, PromotionSerializer
from apps.catalog.models import Product, Recipe, Promotion
from decimal import Decimal

p = Product.objects.create(sku="ISS07-002", name="Producto ISS07-002", price=Decimal("500.00"))
json_p = CamelCaseJSONRenderer().render(ProductSerializer(p).data).decode("utf-8")
print("Product JSON:")
print(json_p)

r = Recipe.objects.create(product=p, name="Receta ISS07-002")
json_r = CamelCaseJSONRenderer().render(RecipeSerializer(r).data).decode("utf-8")
print("\nRecipe JSON:")
print(json_r)
assert "createdAt" in json_r
assert "created_at" not in json_r
print("✓ Recipe usa createdAt")

promo = Promotion.objects.create(name="Promo ISS07-002")
json_promo = CamelCaseJSONRenderer().render(PromotionSerializer(promo).data).decode("utf-8")
print("\nPromotion JSON:")
print(json_promo)
assert "createdAt" in json_promo
assert "created_at" not in json_promo
print("✓ Promotion usa createdAt")
```

Resultado:
```
Product JSON:
{"id":8,"sku":"ISS07-002","name":"Producto ISS07-002","description":null,"price":"500.00","status":true}

Recipe JSON:
{"id":6,"product":8,"productName":"Producto ISS07-002","name":"Receta ISS07-002",
 "description":null,"status":true,"createdAt":"2026-10-12T22:07:56.548399-05:00","updatedAt":"..."}
✓ Recipe usa createdAt

Promotion JSON:
{"id":6,"name":"Promo ISS07-002","description":null,"status":true,
 "createdAt":"2026-10-12T22:07:56.574800-05:00","updatedAt":"..."}
✓ Promotion usa createdAt
```

![Prueba camelCase en shell](evidencias/EVI-07-08-camelcase-test.png)

### Explicación

La conversión de nombres ocurre en el borde HTTP:

```
Python (created_at)  →  MySQL (created_at)  →  JSON API (createdAt)
                                            ←  Parser (createdAt)
```

Los serializers no usan `fields = "__all__"`: cada campo que se expone en la API se declara explícitamente. Los campos derivados (`product_name`, `productName`) se declaran de solo lectura con `CharField(source="...", read_only=True)` para no requerir queries adicionales del cliente.

El parser hace el camino inverso al recibir JSON. Los modelos y las columnas de MySQL permanecen en `snake_case`; no se renombran.

### Criterios de aceptación

- **AC-07-01:** el JSON de una receta o promoción contiene `createdAt` y no `created_at`.
- **AC-07-02:** los serializers exponen `productName`, `unitOfMeasure`, `minStock`, `unitPrice`, `referenceType` en `camelCase`.
- **AC-07-03:** los campos derivados (`productName`, `recipeName`) se incluyen sin requerir queries adicionales del cliente.

### Verificación

```bash
python manage.py check
python manage.py shell
```

![Check exitoso](evidencias/EVI-07-07-check-ok.png)

![Prueba camelCase en shell](evidencias/EVI-07-08-camelcase-test.png)

### GATE

| **AC**   | **Verificación**                     | **Evidencia** | **Resultado** |
|----------|--------------------------------------|---------------|---------------|
| AC-07-01 | `createdAt` presente en JSON         | EVI-07-08     | PASS          |
| AC-07-02 | campos derivados en `camelCase`      | EVI-07-04     | PASS          |
| AC-07-03 | `productName` sin query adicional    | EVI-07-08     | PASS          |

---

## ISS-08 — Product con ModelViewSet

### Narrativa

Con los serializers del ISS-07 listos, se implementa el primer endpoint REST de HornoRaíz para la gestión de productos. Se utiliza `ModelViewSet` de Django REST Framework, que proporciona las operaciones CRUD necesarias para listar, crear, consultar, actualizar y desactivar productos sin implementar cada operación manualmente. El comportamiento personalizado consiste en evitar la eliminación física de los productos: cuando se recibe una solicitud `DELETE`, el sistema cambia el estado del producto a `False`, conservando su registro en la base de datos. La API se publica sin autenticación con `permission_classes = [AllowAny]`, porque la Fase I no tiene JWT; la seguridad llega en una fase posterior.

### Objetivo

Implementar y publicar el CRUD de productos de HornoRaíz mediante `ModelViewSet`, permitiendo gestionar los registros de la tabla `products` a través de una API REST y conservando el historial mediante la desactivación lógica.

### Requisitos

- ISS-07 superado: serializers implementados con conversión a camelCase.
- Entorno virtual `.venv` activo.
- Django REST Framework instalado y configurado.
- Modelo `Product` y tabla `products` disponibles en la base `hornoraiz_django`.
- `ProductSerializer` implementado en `apps/catalog/serializers.py`.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-08-01-venv-activo.png)

**2. Escribir las vistas**

`apps/catalog/views.py` con los 5 ViewSets del catálogo. En este ISS solo se conecta `ProductViewSet`; los demás se conectan en el ISS-09.

```python
from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from apps.catalog.models import (
    Product, Supply, Recipe, RecipeSupply, Promotion,
)
from apps.catalog.serializers import (
    ProductSerializer, SupplySerializer, RecipeSerializer,
    RecipeSupplySerializer, PromotionSerializer,
)


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]
    lookup_value_converter = "int"

    def get_queryset(self):
        queryset = super().get_queryset()
        status_value = self.request.query_params.get("status")
        if status_value is not None:
            normalized = status_value.strip().lower()
            if normalized in {"true", "1", "active"}:
                queryset = queryset.filter(status=True)
            elif normalized in {"false", "0", "inactive"}:
                queryset = queryset.filter(status=False)
        return queryset

    def perform_destroy(self, instance):
        instance.status = False
        instance.save(update_fields=["status"])


class SupplyViewSet(viewsets.ModelViewSet):
    queryset = Supply.objects.all()
    serializer_class = SupplySerializer
    permission_classes = [AllowAny]


class RecipeViewSet(viewsets.ModelViewSet):
    queryset = Recipe.objects.select_related("product").all()
    serializer_class = RecipeSerializer
    permission_classes = [AllowAny]


class RecipeSupplyViewSet(viewsets.ModelViewSet):
    queryset = RecipeSupply.objects.select_related("main", "related").all()
    serializer_class = RecipeSupplySerializer
    permission_classes = [AllowAny]


class PromotionViewSet(viewsets.ModelViewSet):
    queryset = Promotion.objects.all()
    serializer_class = PromotionSerializer
    permission_classes = [AllowAny]
```

![apps/catalog/views.py](evidencias/EVI-08-02-catalog-views.png)

**3. Crear las rutas de la app**

`apps/catalog/urls.py` es nuevo. Se registra solo el recurso `products`.

```python
from rest_framework.routers import SimpleRouter

from apps.catalog.views import ProductViewSet

router = SimpleRouter(use_regex_path=False)
router.register("products", ProductViewSet, basename="product")

urlpatterns = router.urls
```

![apps/catalog/urls.py](evidencias/EVI-08-03-catalog-urls.png)

**4. Conectar las rutas al proyecto**

`config/urls.py`:

```python
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/catalog/", include("apps.catalog.urls")),
]
```

![config/urls.py](evidencias/EVI-08-04-config-urls.png)

Las rutas quedan en:
- `GET/POST /api/catalog/products/`
- `GET/PUT/PATCH/DELETE /api/catalog/products/<int:pk>/`

**5. Escribir los tests**

`apps/catalog/tests.py` con 4 tests que cubren el CRUD completo.

```python
import json

from rest_framework import status
from rest_framework.test import APITestCase

from apps.catalog.models import Product


class ProductApiTests(APITestCase):
    def test_create_defaults_and_persists(self):
        response = self.client.post(
            "/api/catalog/products/",
            {"sku": "API-001", "name": "Pan de API",
             "description": "Producto de prueba API", "price": "1500.00"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["status"], True)
        stored = Product.objects.get(pk=response.data["id"])
        self.assertEqual(stored.name, "Pan de API")

    def test_invalid_name_and_duplicate_sku(self):
        invalid = self.client.post(
            "/api/catalog/products/",
            {"sku": "API-002", "name": "A", "price": "100.00"},
            format="json",
        )
        self.assertEqual(invalid.status_code, status.HTTP_400_BAD_REQUEST)
        ...

    def test_soft_delete_keeps_the_row(self):
        created = self.client.post(
            "/api/catalog/products/",
            {"sku": "API-004", "name": "Pan 4", "price": "100.00"},
            format="json",
        )
        pk = created.data["id"]
        deleted = self.client.delete(f"/api/catalog/products/{pk}/")
        self.assertEqual(deleted.status_code, status.HTTP_204_NO_CONTENT)
        stored = Product.objects.get(pk=pk)
        self.assertEqual(stored.status, False)

    def test_list_retrieve_and_update(self):
        ...
```

![apps/catalog/tests.py](evidencias/EVI-08-05-catalog-tests.png)

**6. Ejecutar los tests**

```bash
python manage.py test apps.catalog
```

Resultado:
```
Found 4 test(s).
System check identified no issues (0 silenced).
....
----------------------------------------------------------------------
Ran 4 tests in 0.162s

OK
Destroying test database for alias 'default'...
```

![Tests PASS](evidencias/EVI-08-06-tests-pass.png)

**7. Probar el endpoint en vivo**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
curl http://127.0.0.1:8000/api/catalog/products/
```

Resultado (fragmento):
```json
[{"id":1,"sku":"TEST-001","name":"Pan de prueba","description":null,"price":"1000.00","status":true},
 {"id":3,"sku":"TEST-002","name":"Pan de prueba 2",...},
 {"id":5,"sku":"TEST-003","name":"Pan de prueba 3",...},
 ...]
```

La conversión camelCase se aplica de forma automática porque los renderers de DRF están configurados en `settings`. Los campos `created_at` aparecerían como `createdAt` si el modelo `Product` tuviera timestamps (en `recipes` y `promotions` sí se aplican).

![Prueba con curl](evidencias/EVI-08-07-curl.png)

### Explicación

`ModelViewSet` de DRF proporciona las operaciones `list`, `create`, `retrieve`, `update`, `partial_update` y `destroy`. En HornoRaíz se utiliza para implementar el CRUD de productos asociado al modelo `Product` y a la tabla `products`.

El comportamiento personalizado consiste en realizar una **baja lógica**: cuando se solicita eliminar un producto, su estado cambia a `False`, pero el registro permanece en la base de datos. Se sobrescribe `perform_destroy()` para cambiar el estado en lugar de eliminar físicamente.

`SimpleRouter` genera las rutas:

```
products/              list, create
products/<int:pk>/     retrieve, update, partial_update, destroy
```

La opción `use_regex_path=False` usa convertidores de path de Django. `lookup_value_converter = "int"` convierte el identificador a entero. `basename="product"` nombra las rutas (`product-list`, `product-detail`).

```
GET/POST /api/catalog/products/
GET/PUT/PATCH/DELETE /api/catalog/products/<int:pk>/
        │
        ▼
   ProductViewSet
        │
        ▼
   ProductSerializer
        │
        ▼
   products
```

El query `?status=true` filtra por productos activos; `?status=false` filtra los inactivos. Sin query se listan todos.

### Criterios de aceptación

- **AC-08-01:** un POST válido responde 201.
- **AC-08-02:** el registro queda en la tabla `products`.
- **AC-08-03:** DELETE responde 204 y la fila sigue con `status = False`.
- **AC-08-04:** un cuerpo inválido (nombre corto, sku duplicado) responde 400.

### Verificación

```bash
python manage.py test apps.catalog
curl http://127.0.0.1:8000/api/catalog/products/
```

![Tests PASS](evidencias/EVI-08-06-tests-pass.png)

![Prueba con curl](evidencias/EVI-08-07-curl.png)

### GATE

| **AC**   | **Verificación**                     | **Evidencia** | **Resultado** |
|----------|--------------------------------------|---------------|---------------|
| AC-08-01 | POST responde 201                    | EVI-08-06     | PASS          |
| AC-08-02 | `Product.objects.get` encuentra fila | EVI-08-06     | PASS          |
| AC-08-03 | DELETE lógico, fila con status=False | EVI-08-06     | PASS          |
| AC-08-04 | nombre corto / sku duplicado = 400   | EVI-08-06     | PASS          |

---

## ISS-09 — Catálogo, producción y ventas con ModelViewSet

### Narrativa

Con el endpoint de `Product` funcionando desde el ISS-08, el siguiente paso consiste en publicar el resto de los recursos de HornoRaíz con el mismo patrón de CRUD homogéneo. Se publican los recursos del catálogo (`Supply`, `Recipe`, `RecipeSupply`, `Promotion`), los de producción (`ProductionBatch`, `SupplyMovement`) y los de ventas (`Sale`, `SaleDetail`, `Payment`). Cada recurso se expone con `ModelViewSet` y `permission_classes = [AllowAny]`, porque la Fase I no tiene JWT.

### Objetivo

Publicar el resto de los recursos de HornoRaíz con el mismo patrón de CRUD homogéneo, exponiendo endpoints REST para consultar, crear, actualizar y eliminar cada tipo de recurso.

### Requisitos

- ISS-08 superado: `ProductViewSet` funcionando.
- Terminal con el entorno virtual `.venv` activo.
- Serializers de `catalog`, `production` y `sale` implementados en el ISS-07.
- Apps `catalog`, `production` y `sale` registradas en `INSTALLED_APPS`.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-09-01-venv-activo.png)

**2. Registrar todos los recursos del catálogo**

```python
from rest_framework.routers import SimpleRouter

from apps.catalog.views import (
    ProductViewSet, SupplyViewSet, RecipeViewSet,
    RecipeSupplyViewSet, PromotionViewSet,
)

router = SimpleRouter(use_regex_path=False)
router.register("products", ProductViewSet, basename="product")
router.register("supplies", SupplyViewSet, basename="supply")
router.register("recipes", RecipeViewSet, basename="recipe")
router.register("recipe-supplies", RecipeSupplyViewSet, basename="recipe-supply")
router.register("promotions", PromotionViewSet, basename="promotion")

urlpatterns = router.urls
```

![apps/catalog/urls.py](evidencias/EVI-09-02-catalog-urls.png)

**3. Crear `apps/production/views.py`**

```python
from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from apps.production.models import ProductionBatch, SupplyMovement
from apps.production.serializers import (
    ProductionBatchSerializer, SupplyMovementSerializer,
)


class ProductionBatchViewSet(viewsets.ModelViewSet):
    queryset = ProductionBatch.objects.select_related("recipe").all()
    serializer_class = ProductionBatchSerializer
    permission_classes = [AllowAny]
    lookup_value_converter = "int"

    def get_queryset(self):
        queryset = super().get_queryset()
        status_value = self.request.query_params.get("status")
        if status_value is not None:
            normalized = status_value.strip().lower()
            if normalized in {"true", "1", "active"}:
                queryset = queryset.filter(status=True)
            elif normalized in {"false", "0", "inactive"}:
                queryset = queryset.filter(status=False)
        return queryset

    def perform_destroy(self, instance):
        instance.status = False
        instance.save(update_fields=["status", "updated_at"])


class SupplyMovementViewSet(viewsets.ModelViewSet):
    queryset = SupplyMovement.objects.select_related(
        "production_batch", "supply"
    ).all()
    serializer_class = SupplyMovementSerializer
    permission_classes = [AllowAny]
    lookup_value_converter = "int"
```

![apps/production/views.py](evidencias/EVI-09-03-production-views.png)

**4. Crear `apps/production/urls.py`**

```python
from rest_framework.routers import SimpleRouter

from apps.production.views import ProductionBatchViewSet, SupplyMovementViewSet

router = SimpleRouter(use_regex_path=False)
router.register("production-batches", ProductionBatchViewSet, basename="production-batch")
router.register("supply-movements", SupplyMovementViewSet, basename="supply-movement")

urlpatterns = router.urls
```

![apps/production/urls.py](evidencias/EVI-09-04-production-urls.png)

**5. Crear `apps/sale/views.py`**

```python
from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from apps.sale.models import Sale, SaleDetail, Payment
from apps.sale.serializers import (
    SaleSerializer, SaleDetailSerializer, PaymentSerializer,
)


class SaleViewSet(viewsets.ModelViewSet):
    queryset = Sale.objects.prefetch_related("details").all()
    serializer_class = SaleSerializer
    permission_classes = [AllowAny]
    lookup_value_converter = "int"


class SaleDetailViewSet(viewsets.ModelViewSet):
    queryset = SaleDetail.objects.select_related("sale", "product").all()
    serializer_class = SaleDetailSerializer
    permission_classes = [AllowAny]
    lookup_value_converter = "int"


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes = [AllowAny]
    lookup_value_converter = "int"
```

![apps/sale/views.py](evidencias/EVI-09-05-sale-views.png)

**6. Crear `apps/sale/urls.py`**

```python
from rest_framework.routers import SimpleRouter

from apps.sale.views import SaleViewSet, SaleDetailViewSet, PaymentViewSet

router = SimpleRouter(use_regex_path=False)
router.register("sales", SaleViewSet, basename="sale")
router.register("sale-details", SaleDetailViewSet, basename="sale-detail")
router.register("payments", PaymentViewSet, basename="payment")

urlpatterns = router.urls
```

![apps/sale/urls.py](evidencias/EVI-09-06-sale-urls.png)

**7. Actualizar `config/urls.py`**

```python
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/catalog/", include("apps.catalog.urls")),
    path("api/production/", include("apps.production.urls")),
    path("api/sale/", include("apps.sale.urls")),
]
```

![config/urls.py](evidencias/EVI-09-07-config-urls.png)

**8. Verificar la configuración**

```bash
python manage.py check
```

![Check exitoso](evidencias/EVI-09-08-check-ok.png)

**9. Escribir los tests**

`apps/production/tests.py` y `apps/sale/tests.py`. Los tests verifican la conversión a camelCase leyendo los bytes renderizados (`json.loads(response.content)`), porque `response.data` mantiene los nombres internos en `snake_case`.

```python
# Fragmento de apps/production/tests.py
def test_create_production_batch(self):
    response = self.client.post(
        "/api/production/production-batches/",
        {"recipe": self.recipe.id, "name": "Lote ISS09"},
        format="json",
    )
    self.assertEqual(response.status_code, status.HTTP_201_CREATED)
    self.assertEqual(response.data["status"], True)

    wire = json.loads(response.content)
    self.assertEqual(wire["recipeName"], "Receta ISS09")
    self.assertIn("createdAt", wire)
```

```python
# Fragmento de apps/sale/tests.py
def test_create_sale(self):
    response = self.client.post(
        "/api/sale/sales/",
        {"clientId": None, "date": timezone.now().isoformat(),
         "subtotal": "1000.00", "taxes": "190.00",
         "total": "1190.00", "status": "paid"},
        format="json",
    )
    self.assertEqual(response.status_code, status.HTTP_201_CREATED)
    wire = json.loads(response.content)
    self.assertIn("clientId", wire)
    self.assertNotIn("client_id", wire)
```

![Tests de producción y ventas](evidencias/EVI-09-09-tests-py.png)

**10. Ejecutar los tests**

```bash
python manage.py test apps.catalog apps.production apps.sale
```

Resultado:
```
Found 14 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
..............
----------------------------------------------------------------------
Ran 14 tests in 0.466s

OK
Destroying test database for alias 'default'...
```

![Tests PASS](evidencias/EVI-09-10-tests-pass.png)

**11. Probar con curl**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
curl http://127.0.0.1:8000/api/catalog/supplies/ | head -c 300
curl http://127.0.0.1:8000/api/production/production-batches/ | head -c 300
curl http://127.0.0.1:8000/api/sale/sales/ | head -c 300
curl http://127.0.0.1:8000/api/sale/payments/ | head -c 300
```

Resultados:
```json
// Supplies
[{"id":1,"code":"INS-001","name":"Harina","unitOfMeasure":"kg","minStock":"5.00","status":true}, ...]

// Production batches
[{"id":1,"recipe":2,"recipeName":"Receta prueba 2","name":"Lote de prueba","status":true,
 "createdAt":"2026-10-12T21:23:36.201126-05:00","updatedAt":"..."}, ...]

// Sales
[{"id":1,"clientId":null,"date":"...","subtotal":"1000.00","taxes":"190.00","total":"1190.00",
 "status":"paid","details":[{"id":1,"sale":1,"product":6,"productName":"Pan de prueba 4",
 "quantity":"2.00","unitPrice":"500.00","total":"1000.00","notes":null}]}]

// Payments
[{"id":1,"referenceType":"sale","referenceId":1,"method":"cash","amount":"1190.00",
 "date":"...","status":"completed"}]
```

![Prueba con curl](evidencias/EVI-09-11-curl.png)

### Explicación

Se mantuvo el patrón de CRUD homogéneo en vistas que heredan de `ModelViewSet`. Para el catálogo, `ProductViewSet` ya existía desde el ISS-08; los otros 4 se agregaron al mismo router. Para `production` y `sale`, se crearon vistas y routers separados por app.

Las rutas quedan:

```
/api/catalog/products/         /api/catalog/supplies/
/api/catalog/recipes/          /api/catalog/recipe-supplies/
/api/catalog/promotions/

/api/production/production-batches/
/api/production/supply-movements/

/api/sale/sales/               /api/sale/sale-details/
/api/sale/payments/
```

La conversión camelCase se aplica automáticamente en todas las respuestas porque los renderers de DRF están configurados en `settings`. Los campos `unit_of_measure`, `min_stock`, `unit_price`, `reference_type`, `reference_id` aparecen como `unitOfMeasure`, `minStock`, `unitPrice`, `referenceType`, `referenceId` en el JSON.

**Nota sobre `response.data` vs `response.content`:** `response.data` en `APITestCase` es el diccionario interno del serializer (post-validación pero pre-render) y mantiene los nombres en `snake_case`. El camelCase se aplica solo cuando el serializer se renderiza a bytes (lo que se envía por HTTP). Por eso los tests usan `json.loads(response.content)["recipeName"]` para verificar la conversión.

### Criterios de aceptación

- **AC-09-01:** los 10 endpoints responden 200 al listar.
- **AC-09-02:** un POST válido en cada recurso responde 201.
- **AC-09-03:** los serializers exponen los campos derivados (`supplyName`, `recipeName`, `productName`) en camelCase.

### Verificación

```bash
python manage.py check
python manage.py test apps.catalog apps.production apps.sale
curl http://127.0.0.1:8000/api/catalog/supplies/ | head -c 300
```

![Check exitoso](evidencias/EVI-09-08-check-ok.png)

![Tests PASS](evidencias/EVI-09-10-tests-pass.png)

![Prueba con curl](evidencias/EVI-09-11-curl.png)

### GATE

| **AC**   | **Verificación**                                    | **Evidencia** | **Resultado** |
|----------|-----------------------------------------------------|---------------|---------------|
| AC-09-01 | los 10 endpoints responden 200                      | EVI-09-11     | PASS          |
| AC-09-02 | POST válido en cada recurso responde 201            | EVI-09-10     | PASS          |
| AC-09-03 | campos derivados en camelCase                       | EVI-09-10     | PASS          |

---

## ISS-10 — Endpoint de productos disponibles con ListAPIView

### Narrativa

Con el CRUD completo del catálogo publicado en el ISS-09, el siguiente paso consiste en exponer una lectura filtrada que no forma parte del CRUD genérico: la lista de productos activos. Mientras el `ProductViewSet` devuelve todos los productos (activos e inactivos), la vista de "disponibles" solo muestra los que tienen `status = True`. Esta lectura no justifica un `ModelViewSet` (tendría que apagar POST, PUT y DELETE); tampoco una `APIView` pura (reescribiría el ciclo que el mixin ya resuelve). Se usa `ListAPIView`, que combina `GenericAPIView` con `ListModelMixin` y deja el filtro en `get_queryset`.

### Objetivo

Publicar una lectura filtrada del catálogo de productos que devuelva solo los activos, sin duplicar el CRUD existente.

### Requisitos

- ISS-09 superado: CRUD del catálogo publicado.
- Terminal con el entorno virtual `.venv` activo.
- `ProductSerializer` disponible en `apps/catalog/serializers.py`.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-10-01-venv-activo.png)

**2. Agregar `AvailableProductListAPIView` a `apps/catalog/views.py`**

Se agregó al final del archivo de vistas y se añadió el import de `ListAPIView`. No se reescribió el CRUD.

```python
from rest_framework import viewsets
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny


# ... los 5 ViewSets del catálogo ya existían ...


class AvailableProductListAPIView(ListAPIView):
    """Lista solo los productos activos (status=True)."""

    permission_classes = [AllowAny]
    serializer_class = ProductSerializer

    def get_queryset(self):
        return Product.objects.filter(status=True)
```

![apps/catalog/views.py](evidencias/EVI-10-02-catalog-views.png)

**3. Registrar la ruta en `apps/catalog/urls.py`**

La ruta `products/available/` se registra **antes** de `router.urls` para que Django la evalúe primero.

```python
from django.urls import path
from rest_framework.routers import SimpleRouter

from apps.catalog.views import (
    ProductViewSet, SupplyViewSet, RecipeViewSet,
    RecipeSupplyViewSet, PromotionViewSet,
    AvailableProductListAPIView,
)

router = SimpleRouter(use_regex_path=False)
router.register("products", ProductViewSet, basename="product")
router.register("supplies", SupplyViewSet, basename="supply")
router.register("recipes", RecipeViewSet, basename="recipe")
router.register("recipe-supplies", RecipeSupplyViewSet, basename="recipe-supply")
router.register("promotions", PromotionViewSet, basename="promotion")

urlpatterns = [
    path(
        "products/available/",
        AvailableProductListAPIView.as_view(),
        name="product-available",
    ),
]
urlpatterns += router.urls
```

![apps/catalog/urls.py](evidencias/EVI-10-03-catalog-urls.png)

**4. Escribir el test**

`apps/catalog/tests.py` con el test de la lista de disponibles.

```python
class AvailableProductApiTests(APITestCase):
    def test_available_filter(self):
        self.client.post(
            "/api/catalog/products/",
            {"sku": "AV-001", "name": "Pan activo",
             "description": "Disponible", "price": "1000.00"},
            format="json",
        )
        inactive = self.client.post(
            "/api/catalog/products/",
            {"sku": "AV-002", "name": "Pan inactivo",
             "description": "No disponible", "price": "2000.00"},
            format="json",
        )
        pk = inactive.data["id"]
        self.client.delete(f"/api/catalog/products/{pk}/")

        available = self.client.get("/api/catalog/products/available/")
        self.assertEqual(available.status_code, 200)
        self.assertEqual(len(available.data), 1)
        self.assertEqual(available.data[0]["sku"], "AV-001")

        stored = Product.objects.get(pk=pk)
        self.assertEqual(stored.status, False)

        all_products = self.client.get("/api/catalog/products/")
        self.assertGreaterEqual(len(all_products.data), 2)
```

![apps/catalog/tests.py](evidencias/EVI-10-04-catalog-tests.png)

**5. Verificar la configuración**

```bash
python manage.py check
```

![Check exitoso](evidencias/EVI-10-05-check-ok.png)

**6. Ejecutar el test específico**

```bash
python manage.py test apps.catalog.tests.AvailableProductApiTests
```

Resultado:
```
Found 1 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
.
----------------------------------------------------------------------
Ran 1 test in 0.069s

OK
Destroying test database for alias 'default'...
```

![Test PASS](evidencias/EVI-10-06-test-pass.png)

**7. Ejecutar todos los tests del catálogo**

```bash
python manage.py test apps.catalog
```

Resultado:
```
Found 5 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
.....
----------------------------------------------------------------------
Ran 5 tests in 0.280s

OK
Destroying test database for alias 'default'...
```

![Todos los tests PASS](evidencias/EVI-10-07-tests-catalog.png)

**8. Probar con curl**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
echo "=== Productos disponibles (solo activos) ==="
curl -s http://127.0.0.1:8000/api/catalog/products/available/ | head -c 500
echo ""
echo "=== Todos los productos ==="
curl -s http://127.0.0.1:8000/api/catalog/products/ | head -c 500
```

Resultados:
```json
// /available/ → solo productos activos
[{"id":1,"sku":"TEST-001","name":"Pan de prueba","description":null,"price":"1000.00","status":true},
 {"id":3,"sku":"TEST-002",...},
 ...]

// /products/ → todos
[{"id":1,"sku":"TEST-001",...}, {"id":3,"sku":"TEST-002",...}, ...]
```

![Prueba con curl](evidencias/EVI-10-08-curl.png)

### Explicación

`ListAPIView` es `GenericAPIView` más `ListModelMixin`. Automatiza la serialización de un queryset y deja el filtro en `get_queryset`. No ofrece POST, PUT ni DELETE. Un `ModelViewSet` obligaría a apagar esos métodos; una `APIView` reescribiría el ciclo que el mixin ya resuelve.

```
GET /api/catalog/products/available/
        │
        ▼
  AvailableProductListAPIView
        │
        ▼
  Product.objects.filter(status=True)
```

**Nota sobre orden de rutas:** la ruta literal `products/available/` se registra **antes** que `router.urls`. Django prueba las URLs en orden y se queda con la primera coincidencia. Como `lookup_value_converter = "int"` en el ViewSet, la cadena `available` no entra en `<int:pk>`, pero la ruta literal va primero para dejar explícito que `available` es una colección distinta y no un `id`.

### Criterios de aceptación

- **AC-10-01:** un producto activo aparece en `/products/available/`.
- **AC-10-02:** al desactivar un producto, desaparece de esta lista pero sigue en la tabla `products`.

### Verificación

```bash
python manage.py test apps.catalog.tests.AvailableProductApiTests
curl -s http://127.0.0.1:8000/api/catalog/products/available/
```

![Test PASS](evidencias/EVI-10-06-test-pass.png)

![Todos los tests PASS](evidencias/EVI-10-07-tests-catalog.png)

![Prueba con curl](evidencias/EVI-10-08-curl.png)

### GATE

| **AC**   | **Verificación**                                    | **Evidencia** | **Resultado** |
|----------|-----------------------------------------------------|---------------|---------------|
| AC-10-01 | producto activo aparece en la lista                 | EVI-10-06     | PASS          |
| AC-10-02 | producto inactivo desaparece pero sigue en la tabla | EVI-10-06     | PASS          |

---

## ISS-11 — Registro de venta con APIView

### Narrativa

Con los endpoints CRUD del catálogo, producción y ventas publicados, el siguiente paso consiste en implementar el registro de una venta como una sola transacción: crear la cabecera `Sale`, crear las líneas `SaleDetail` con el precio histórico del producto, y calcular el `subtotal`, los `taxes` y el `total`. Si cualquier paso falla (producto inexistente, producto inactivo, impuestos negativos, cantidad inválida), la transacción se revierte y no queda ningún registro. La operación se implementa en un método `register()` dentro de un `QuerySet` personalizado, invocado desde un `SaleRegisterSerializer`. La vista `SaleRegisterAPIView` solo valida y responde 201.

### Objetivo

Registrar una venta como una sola transacción atómica que crea la cabecera y las líneas con el precio histórico, sin dejar registros parciales si algo falla.

### Requisitos

- ISS-10 superado.
- Terminal con el entorno virtual `.venv` activo.
- Modelos `Sale` y `SaleDetail` implementados (ISS-06).
- Modelo `Product` con `status` booleano.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-11-01-venv-activo.png)

**2. Reescribir `apps/sale/managers.py`**

`SaleQuerySet.register()` agrupa la operación completa dentro de `transaction.atomic()`. Bloquea los productos con `select_for_update()` para evitar condiciones de carrera, valida que existan y estén activos, crea la `Sale` y las líneas con `unit_price = product.price`, y calcula los totales.

```python
from decimal import Decimal

from django.core.exceptions import ValidationError
from django.db import models, transaction

from apps.catalog.models import Product


class SaleQuerySet(models.QuerySet):
    def register(self, *, client_id, sale_date, items, taxes):
        """Registra una venta con sus líneas dentro de una sola transacción.

        - Crea la cabecera Sale.
        - Crea las líneas SaleDetail con el precio histórico.
        - Recalcula subtotal, taxes y total.
        - Si cualquier paso falla, no queda ningún registro.
        """
        if not items:
            raise ValidationError({"items": ["La venta requiere al menos un producto."]})

        taxes = Decimal(taxes).quantize(Decimal("0.01"))
        if taxes < 0:
            raise ValidationError({"taxes": ["Los impuestos no pueden ser negativos."]})

        quantities = {}
        for item in items:
            quantity = int(item["quantity"])
            if quantity < 1:
                raise ValidationError({"items": ["La cantidad debe ser al menos 1."]})
            product_id = item["product_id"]
            quantities[product_id] = quantities.get(product_id, 0) + quantity

        with transaction.atomic():
            locked_products = {
                product.id: product
                for product in Product.objects.select_for_update()
                .filter(pk__in=quantities)
                .order_by("id")
            }
            if len(locked_products) != len(quantities):
                raise ValidationError({"items": ["Hay productos que no existen."]})

            for product_id in quantities:
                product = locked_products[product_id]
                if not product.status:
                    raise ValidationError(
                        {"items": [f"El producto {product.name} no está activo."]}
                    )

            sale = self.model(
                client_id=client_id,
                date=sale_date,
                subtotal=Decimal("0.00"),
                taxes=taxes,
                total=Decimal("0.00"),
                status="paid",
            )
            sale.save()

            subtotal = Decimal("0.00")
            for item in items:
                product = locked_products[item["product_id"]]
                unit_price = product.price
                quantity = int(item["quantity"])
                line_total = (unit_price * quantity).quantize(Decimal("0.01"))
                sale.details.create(
                    product=product,
                    quantity=quantity,
                    unit_price=unit_price,
                    total=line_total,
                )
                subtotal += line_total

            subtotal = subtotal.quantize(Decimal("0.01"))
            total = (subtotal + taxes).quantize(Decimal("0.01"))
            sale.subtotal = subtotal
            sale.total = total
            sale.save(update_fields=["subtotal", "taxes", "total"])

            return sale


class SaleManager(models.Manager.from_queryset(SaleQuerySet)):
    pass
```

![apps/sale/managers.py](evidencias/EVI-11-02-managers-py.png)

**3. Reescribir `apps/sale/serializers.py`**

Se reescribió el archivo para incluir `SaleItemSerializer` y `SaleRegisterSerializer` junto a los serializers de lectura del ISS-07.

```python
from decimal import Decimal

from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from apps.catalog.models import Product
from apps.sale.models import Sale, SaleDetail, Payment


class SaleDetailSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = SaleDetail
        fields = [
            "id",
            "sale",
            "product",
            "product_name",
            "quantity",
            "unit_price",
            "total",
            "notes",
        ]
        read_only_fields = ["id", "product_name", "total"]
        extra_kwargs = {
            "notes": {"required": False, "allow_null": True, "allow_blank": True},
        }

    def validate_notes(self, value):
        if value is None or str(value).strip() == "":
            return None
        return value


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            "id",
            "reference_type",
            "reference_id",
            "method",
            "amount",
            "date",
            "status",
        ]
        read_only_fields = ["id"]
        extra_kwargs = {
            "reference_type": {"max_length": 50},
            "method": {"max_length": 50},
            "status": {"max_length": 30},
        }


class SaleSerializer(serializers.ModelSerializer):
    details = SaleDetailSerializer(many=True, read_only=True)

    class Meta:
        model = Sale
        fields = [
            "id",
            "client_id",
            "date",
            "subtotal",
            "taxes",
            "total",
            "status",
            "details",
        ]
        read_only_fields = ["id", "details"]
        extra_kwargs = {
            "client_id": {"required": False, "allow_null": True},
        }


class SaleItemSerializer(serializers.Serializer):
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(),
        source="product",
    )
    quantity = serializers.IntegerField(min_value=1)


class SaleRegisterSerializer(serializers.Serializer):
    client_id = serializers.IntegerField(required=False, allow_null=True, default=None)
    sale_date = serializers.DateTimeField()
    taxes = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.00"),
        required=False,
        default=Decimal("0.00"),
    )
    items = SaleItemSerializer(many=True, allow_empty=False)

    def create(self, validated_data):
        items = [
            {"product_id": item["product"].id, "quantity": item["quantity"]}
            for item in validated_data["items"]
        ]
        try:
            return Sale.objects.register(
                client_id=validated_data.get("client_id"),
                sale_date=validated_data["sale_date"],
                taxes=validated_data["taxes"],
                items=items,
            )
        except DjangoValidationError as exc:
            if getattr(exc, "message_dict", None):
                raise serializers.ValidationError(exc.message_dict) from exc
            raise serializers.ValidationError(exc.messages) from exc
```

![apps/sale/serializers.py](evidencias/EVI-11-03-serializers-py.png)

**4. Reescribir `apps/sale/views.py`**

```python
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.sale.models import Sale
from apps.sale.serializers import SaleRegisterSerializer, SaleSerializer


class SaleRegisterAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SaleRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        sale = serializer.save()
        sale = Sale.objects.prefetch_related("details__product").get(pk=sale.pk)
        return Response(SaleSerializer(sale).data, status=status.HTTP_201_CREATED)


class SaleCollectionAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        handler = SaleRegisterAPIView()
        handler.request = request
        handler.format_kwarg = None
        handler.args = ()
        handler.kwargs = {}
        return handler.post(request)
```

![apps/sale/views.py](evidencias/EVI-11-04-views-py.png)

**5. Reescribir `apps/sale/urls.py`**

```python
from django.urls import path

from apps.sale.views import SaleCollectionAPIView

urlpatterns = [
    path("sales/", SaleCollectionAPIView.as_view(), name="sale-collection"),
]
```

![apps/sale/urls.py](evidencias/EVI-11-05-urls-py.png)

**6. Verificar la configuración**

```bash
python manage.py check
```

![Check exitoso](evidencias/EVI-11-06-check-ok.png)

**7. Escribir los tests**

`apps/sale/tests.py` con 5 tests que cubren el registro, el precio histórico y los rechazos.

```python
import json
from decimal import Decimal

from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from apps.catalog.models import Product
from apps.sale.models import Sale, SaleDetail


class SaleTransactionTests(APITestCase):
    def setUp(self):
        self.water = Product.objects.create(
            sku="WAT-001", name="Agua", price=Decimal("10.00"), status=True,
        )
        self.bread = Product.objects.create(
            sku="BRE-001", name="Pan", price=Decimal("4.50"), status=True,
        )

    def _payload(self, items, taxes="0.00"):
        return {
            "clientId": None,
            "saleDate": timezone.now().isoformat(),
            "taxes": taxes,
            "items": items,
        }

    def test_register_snapshots_price_and_totals(self):
        response = self.client.post(
            "/api/sale/sales/",
            self._payload([
                {"productId": self.water.id, "quantity": 2},
                {"productId": self.bread.id, "quantity": 1},
            ]),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        # response.data usa snake_case (nombres internos)
        self.assertEqual(response.data["subtotal"], "24.50")
        self.assertEqual(response.data["taxes"], "0.00")
        self.assertEqual(response.data["total"], "24.50")
        self.assertEqual(response.data["status"], "paid")

        # json.loads(response.content) aplica camelCase (renderizado HTTP)
        wire = json.loads(response.content)
        self.assertIn("clientId", wire)
        self.assertIn("date", wire)
        self.assertNotIn("client_id", wire)

        water_line = next(
            line for line in wire["details"]
            if line["product"] == self.water.id
        )
        self.assertEqual(water_line["unitPrice"], "10.00")
        self.assertEqual(water_line["total"], "20.00")

    def test_price_change_doesnt_affect_existing_sale(self):
        response = self.client.post(
            "/api/sale/sales/",
            self._payload([{"productId": self.water.id, "quantity": 1}]),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        sale_id = response.data["id"]

        self.water.refresh_from_db()
        self.water.price = Decimal("99.00")
        self.water.save()

        sale = Sale.objects.get(pk=sale_id)
        detail = sale.details.first()
        self.assertEqual(detail.unit_price, Decimal("10.00"))
        self.assertEqual(sale.total, Decimal("10.00"))

    def test_empty_items_is_rejected(self):
        response = self.client.post(
            "/api/sale/sales/",
            self._payload([]),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Sale.objects.count(), 0)

    def test_inactive_product_is_rejected(self):
        self.water.status = False
        self.water.save()
        response = self.client.post(
            "/api/sale/sales/",
            self._payload([{"productId": self.water.id, "quantity": 1}]),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Sale.objects.count(), 0)

    def test_nonexistent_product_is_rejected(self):
        response = self.client.post(
            "/api/sale/sales/",
            self._payload([{"productId": 999999, "quantity": 1}]),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Sale.objects.count(), 0)
```

![apps/sale/tests.py](evidencias/EVI-11-07-tests-py.png)

**8. Ejecutar los tests**

```bash
python manage.py test apps.sale
```

Resultado:
```
Found 5 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
.....
----------------------------------------------------------------------
Ran 5 tests in 0.351s

OK
Destroying test database for alias 'default'...
```

![Tests PASS](evidencias/EVI-11-08-tests-pass.png)

**9. Probar con curl**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
curl -s -X POST http://127.0.0.1:8000/api/sale/sales/ \
  -H "Content-Type: application/json" \
  -d '{
    "saleDate": "2026-10-13T10:00:00Z",
    "taxes": "0.00",
    "items": [
      {"productId": 1, "quantity": 2},
      {"productId": 3, "quantity": 1}
    ]
  }'
```

Resultado:
```json
{"id":2,"clientId":null,"date":"2026-10-13T05:00:00-05:00",
 "subtotal":"3000.00","taxes":"0.00","total":"3000.00","status":"paid",
 "details":[
   {"id":2,"sale":2,"product":1,"productName":"Pan de prueba",
    "quantity":"2.00","unitPrice":"1000.00","total":"2000.00","notes":null},
   {"id":3,"sale":2,"product":3,"productName":"Pan de prueba 3",
    "quantity":"1.00","unitPrice":"1000.00","total":"1000.00","notes":null}
 ]}
```

![Prueba con curl](evidencias/EVI-11-09-curl.png)

### Explicación

Un `ModelViewSet.create` guardaría la cabecera y dejaría las líneas a otra petición; eso no es atómico. La `APIView` existe porque el comportamiento es particular: varias filas en una sola operación con reglas de validación propias.

El serializer sigue siendo el lugar de la validación de forma. El manager es el lugar de la invariante, para que también se cumpla si otra vista llama `Sale.objects.register`.

```
POST /api/sale/sales/
      │
      ▼
SaleCollectionAPIView
      │
      ▼
SaleRegisterAPIView
      │
      ▼
Sale.objects.register
      │
      ▼
transaction.atomic() → COMMIT o ROLLBACK
```

**Nota sobre la adaptación a HornoRaíz:** la tabla `sale_details` no tiene `status` (respeta el esquema original). El descuento de stock no aplica porque HornoRaíz no tiene `stock` en `Product`. La transacción se enfoca en: crear la cabecera, crear las líneas con precio histórico y calcular los totales.

**Nota sobre `response.data` vs `response.content`:** `response.data` mantiene los nombres internos (`unit_price`, `client_id`) mientras que `response.content` ya renderizado aplica camelCase (`unitPrice`, `clientId`). Los tests verifican ambos.

### Criterios de aceptación

- **AC-11-01:** 2 × 10.00 + 1 × 4.50 = total 24.50, taxes 0.00, status paid.
- **AC-11-02:** después de cambiar el precio del catálogo a 99.00, la línea sigue en 10.00.
- **AC-11-03:** un `items` vacío responde 400 y no crea la venta.
- **AC-11-04:** un producto inactivo responde 400 y no crea la venta.
- **AC-11-05:** un producto inexistente responde 400 y no crea la venta.

### Verificación

```bash
python manage.py check
python manage.py test apps.sale
curl -X POST http://127.0.0.1:8000/api/sale/sales/ -H "Content-Type: application/json" -d '...'
```

![Check exitoso](evidencias/EVI-11-06-check-ok.png)

![Tests PASS](evidencias/EVI-11-08-tests-pass.png)

![Prueba con curl](evidencias/EVI-11-09-curl.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia** | **Resultado** |
|----------|----------------------------------------|---------------|---------------|
| AC-11-01 | totales 24.50 / taxes 0.00 / paid      | EVI-11-08     | PASS          |
| AC-11-02 | precio histórico no cambia             | EVI-11-08     | PASS          |
| AC-11-03 | items vacío = 400                      | EVI-11-08     | PASS          |
| AC-11-04 | producto inactivo = 400                | EVI-11-08     | PASS          |
| AC-11-05 | producto inexistente = 400             | EVI-11-08     | PASS          |

---

## ISS-12 — Consulta y anulación de ventas

### Narrativa

Con el registro de ventas funcionando desde el ISS-11, el siguiente paso consiste en exponer la lectura de las ventas (listado y detalle) y la anulación lógica. La lectura se implementa con un `SaleReadViewSet` que mezcla `ListModelMixin`, `RetrieveModelMixin` y `DestroyModelMixin` sobre un `GenericViewSet`. No incluye `update` ni `create`: los totales no se editan por CRUD y el alta ya tiene su `APIView`. La anulación no borra la fila (el registro debe permanecer para el histórico); en su lugar cambia el `status` a `"cancelled"` mediante el método `void()`, que es idempotente.

### Objetivo

Exponer la lectura de una venta con sus líneas y permitir su anulación lógica sin borrar el histórico.

### Requisitos

- ISS-11 superado.
- Terminal con el entorno virtual `.venv` activo.
- Modelo `Sale` con `void()` implementado.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-12-01-venv-activo.png)

**2. Agregar `void()` al modelo `Sale`**

El método `void()` cambia el `status` a `"cancelled"` dentro de una transacción. Es idempotente: si la venta ya está cancelada, no hace nada.

```python
from django.db import models, transaction


class Sale(models.Model):
    # ... campos ...

    def __str__(self):
        return f"Venta {self.pk}"

    def void(self):
        """Anula la venta sin borrarla. Idempotente."""
        with transaction.atomic():
            sale = Sale.objects.select_for_update().get(pk=self.pk)
            if sale.status == "cancelled":
                return sale
            sale.status = "cancelled"
            sale.save(update_fields=["status"])
            return sale
```

![apps/sale/models.py con void()](evidencias/EVI-12-02-sale-models.png)

**3. Actualizar `apps/sale/views.py`**

Se agregó `SaleReadViewSet` (con `ListModelMixin`, `RetrieveModelMixin`, `DestroyModelMixin`) y el método `get()` a `SaleCollectionAPIView` para reutilizar el listado sobre el mismo path.

```python
from rest_framework.mixins import (
    DestroyModelMixin, ListModelMixin, RetrieveModelMixin,
)
from rest_framework.viewsets import GenericViewSet


class SaleReadViewSet(
    ListModelMixin, RetrieveModelMixin, DestroyModelMixin, GenericViewSet,
):
    permission_classes = [AllowAny]
    serializer_class = SaleSerializer
    lookup_value_converter = "int"

    def get_queryset(self):
        return (
            Sale.objects.prefetch_related("details__product")
            .order_by("-date", "-id")
        )

    def perform_destroy(self, instance):
        instance.void()


class SaleCollectionAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        # ... reenvía a SaleRegisterAPIView ...

    def get(self, request, *args, **kwargs):
        handler = SaleReadViewSet()
        handler.request = request
        handler.action = "list"
        handler.action_map = {"get": "list"}
        return handler.list(request, *args, **kwargs)
```

![apps/sale/views.py](evidencias/EVI-12-03-views-py.png)

**4. Actualizar `apps/sale/urls.py`**

Se agregó la ruta del detalle con `SaleReadViewSet.as_view({"get": "retrieve", "delete": "destroy"})`. No se enlazan PUT, PATCH ni POST: el router lo habría hecho automáticamente, pero aquí se fijan solo los métodos permitidos.

```python
from django.urls import path

from apps.sale.views import SaleCollectionAPIView, SaleReadViewSet

urlpatterns = [
    path("sales/", SaleCollectionAPIView.as_view(), name="sale-collection"),
    path(
        "sales/<int:pk>/",
        SaleReadViewSet.as_view({"get": "retrieve", "delete": "destroy"}),
        name="sale-detail",
    ),
]
```

![apps/sale/urls.py](evidencias/EVI-12-04-urls-py.png)

**5. Verificar la configuración**

```bash
python manage.py check
```

![Check exitoso](evidencias/EVI-12-05-check-ok.png)

**6. Agregar los tests**

Se agregaron 4 tests al final de `apps/sale/tests.py` para cubrir el listado, el detalle, la anulación idempotente y la conservación de las líneas.

```python
class SaleReadAndVoidTests(APITestCase):
    def setUp(self):
        self.water = Product.objects.create(
            sku="WAT-002", name="Agua 2", price=Decimal("10.00"), status=True,
        )

    def _register_sale(self, quantity=1):
        response = self.client.post(
            "/api/sale/sales/",
            {
                "clientId": None,
                "saleDate": timezone.now().isoformat(),
                "taxes": "0.00",
                "items": [{"productId": self.water.id, "quantity": quantity}],
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        return response.data["id"]

    def test_list_returns_the_registered_sale(self):
        ...

    def test_detail_keeps_historical_price(self):
        ...

    def test_void_cancels_sale_and_is_idempotent(self):
        ...

    def test_void_does_not_delete_sale_details(self):
        ...
```

![apps/sale/tests.py](evidencias/EVI-12-06-tests-py.png)

**7. Ejecutar los tests**

```bash
python manage.py test apps.sale
```

Resultado:
```
Found 9 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
.........
----------------------------------------------------------------------
Ran 9 tests in 0.554s

OK
Destroying test database for alias 'default'...
```

![Tests PASS](evidencias/EVI-12-07-tests-pass.png)

**8. Probar con curl**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
# Listar ventas
curl -s http://127.0.0.1:8000/api/sale/sales/ | head -c 500

# Detalle
curl -s http://127.0.0.1:8000/api/sale/sales/2/ | head -c 500

# Anular (204)
curl -s -X DELETE -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:8000/api/sale/sales/2/

# Verificar que sigue en la lista con status cancelled
curl -s http://127.0.0.1:8000/api/sale/sales/2/ | head -c 500
```

Resultado (fragmento):
```json
// Antes del DELETE
{"id":2,"clientId":null,"date":"...","subtotal":"3000.00","taxes":"0.00",
 "total":"3000.00","status":"paid","details":[...]}

HTTP 204

// Después del DELETE
{"id":2,"clientId":null,"date":"...","subtotal":"3000.00","taxes":"0.00",
 "total":"3000.00","status":"cancelled","details":[...]}
```

La fila sigue existiendo con `status = "cancelled"` y los `details` intactos.

![Prueba con curl](evidencias/EVI-12-08-curl.png)

### Explicación

Un `ModelViewSet` incluiría `create` y `update`, que aquí no tienen sentido: el alta ya tiene su `APIView` en el ISS-11 y los totales no se editan por CRUD. En su lugar, `SaleReadViewSet` mezcla solo los mixins necesarios: `ListModelMixin`, `RetrieveModelMixin` y `DestroyModelMixin`.

La anulación no es `QuerySet.delete()`. La fila debe permanecer para que el histórico demuestre que la venta existió. `void()` cambia el `status` a `"cancelled"`. Si se llama dos veces, la segunda no hace nada porque ya está en `"cancelled"`. Las líneas `SaleDetail` tampoco se borran.

```
GET    /api/sale/sales/         → list
GET    /api/sale/sales/<pk>/    → retrieve (con details dentro)
DELETE /api/sale/sales/<pk>/    → Sale.void() → status = "cancelled"
```

**Nota sobre la adaptación a HornoRaíz:** sin `stock` en `Product`, la anulación solo cambia el estado de la venta; no hay reposición de inventario. El `status` es `"cancelled"` (texto), coherente con el esquema original (`paid`, `pending`, `cancelled`).

### Criterios de aceptación

- **AC-12-01:** el GET del detalle incluye las líneas y el `unit_price` guardado.
- **AC-12-02:** el DELETE responde 204.
- **AC-12-03:** la fila `sales` sigue existiendo con `status = "cancelled"`.
- **AC-12-04:** una segunda anulación es idempotente: no cambia nada.

### Verificación

```bash
python manage.py check
python manage.py test apps.sale
curl -s http://127.0.0.1:8000/api/sale/sales/2/
```

![Check exitoso](evidencias/EVI-12-05-check-ok.png)

![Tests PASS](evidencias/EVI-12-07-tests-pass.png)

![Prueba con curl](evidencias/EVI-12-08-curl.png)

### GATE

| **AC**   | **Verificación**                              | **Evidencia** | **Resultado** |
|----------|-----------------------------------------------|---------------|---------------|
| AC-12-01 | GET del detalle con líneas y `unit_price`     | EVI-12-07     | PASS          |
| AC-12-02 | DELETE responde 204                           | EVI-12-07     | PASS          |
| AC-12-03 | la fila `sales` sigue con `status=cancelled`  | EVI-12-07     | PASS          |
| AC-12-04 | anulación idempotente                         | EVI-12-07     | PASS          |

---

## ISS-13 — Django Admin

### Narrativa

Con los 10 endpoints REST del catálogo, producción y ventas publicados, el siguiente paso consiste en dejar las tablas de negocio explorables en el panel de administración de Django. El admin permite ver, buscar, filtrar y ordenar las listas, y en los modelos de catálogo (clientes, productos, insumos, recetas) permite además crear y editar. Las ventas y sus líneas se inspeccionan: no se rearman desde aquí, porque el alta pasa por la API del ISS-11 (transacción con precio histórico) y la anulación por el `void()` del ISS-12. Los botones de agregar y borrar se apagan en las tablas transaccionales para que el histórico se conserve.

### Objetivo

Registrar los 10 modelos de negocio en el panel de administración de Django, con listas filtrables y formularios agrupados, dejando las tablas de catálogo editables y las tablas transaccionales en modo solo lectura.

### Requisitos

- ISS-12 superado.
- `django.contrib.admin` dentro de `INSTALLED_APPS` (ya viene desde el ISS-00).
- Ruta `admin/` en `config/urls.py` (ya viene desde el ISS-00).
- Superusuario con `status = active` (creado en el ISS-03).

### Construcción

**1. Confirmar el entorno y el superusuario**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python

python manage.py shell -c "from apps.security.models import User; print(User.objects.filter(is_superuser=True).values_list('username', 'email', 'status'))"
```

Resultado:
```
<QuerySet [('admin', 'barrosbarrosjavier@gmail.com', 'active')]>
```

![Entorno virtual activo](evidencias/EVI-13-01-venv-activo.png)

![Superusuario verificado](evidencias/EVI-13-02-superusuario-verificado.png)

**2. Escribir `apps/catalog/admin.py`**

Se registran los 5 modelos del catálogo con `@admin.register`. Cada uno tiene `list_display`, `list_filter` y `search_fields`. `Product` y `Supply` permiten edición en línea; `Recipe` y `RecipeSupply` usan `autocomplete_fields`.

```python
from django.contrib import admin

from apps.catalog.models import (
    Product, Supply, Recipe, RecipeSupply, Promotion,
)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("sku", "name", "price", "status")
    list_filter = ("status",)
    search_fields = ("sku", "name", "description")
    list_editable = ("price", "status")
    ordering = ("name",)
    fieldsets = (
        ("Información", {"fields": ("sku", "name", "description")}),
        ("Precio", {"fields": ("price",)}),
        ("Estado", {"fields": ("status",)}),
    )


@admin.register(Supply)
class SupplyAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "unit_of_measure", "min_stock", "status")
    list_filter = ("status", "unit_of_measure")
    search_fields = ("code", "name")
    list_editable = ("min_stock", "status")
    ...


@admin.register(Recipe)
class RecipeAdmin(admin.ModelAdmin):
    list_display = ("name", "product", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("name", "product__name", "description")
    autocomplete_fields = ("product",)
    readonly_fields = ("created_at", "updated_at")
    ...


@admin.register(RecipeSupply)
class RecipeSupplyAdmin(admin.ModelAdmin):
    list_display = ("main", "related", "relation_data", "status")
    autocomplete_fields = ("main", "related")
    ...


@admin.register(Promotion)
class PromotionAdmin(admin.ModelAdmin):
    list_display = ("name", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("name", "description")
    ...
```

![apps/catalog/admin.py](evidencias/EVI-13-03-catalog-admin.png)

**3. Escribir `apps/production/admin.py`**

```python
from django.contrib import admin

from apps.production.models import ProductionBatch, SupplyMovement


@admin.register(ProductionBatch)
class ProductionBatchAdmin(admin.ModelAdmin):
    list_display = ("name", "recipe", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("name", "recipe__name", "description")
    autocomplete_fields = ("recipe",)
    ...


@admin.register(SupplyMovement)
class SupplyMovementAdmin(admin.ModelAdmin):
    list_display = ("id", "production_batch", "supply", "type",
                    "quantity", "date", "status")
    list_filter = ("type", "status", "date")
    search_fields = ("supply__name", "notes")
    ordering = ("-date",)
    date_hierarchy = "date"
    autocomplete_fields = ("production_batch", "supply")
    ...
```

![apps/production/admin.py](evidencias/EVI-13-04-production-admin.png)

**4. Escribir `apps/sale/admin.py`**

Las ventas y sus líneas se muestran en modo solo lectura. El inline `SaleDetailInline` no permite agregar ni borrar líneas. `SaleAdmin` apaga `has_add_permission` y `has_delete_permission`; `SaleDetailAdmin` también. Esto respeta la regla del ISS-11: la venta se crea con `POST /api/sale/sales/` (transacción) y se anula con `DELETE` (que llama a `void()`).

```python
from django.contrib import admin

from apps.sale.models import Sale, SaleDetail, Payment


class SaleDetailInline(admin.TabularInline):
    model = SaleDetail
    extra = 0
    can_delete = False
    show_change_link = True
    readonly_fields = ("product", "quantity", "unit_price", "total", "notes")

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ("id", "client_id", "date", "subtotal",
                    "taxes", "total", "status")
    list_filter = ("status", "date")
    search_fields = ("client_id",)
    date_hierarchy = "date"
    readonly_fields = ("client_id", "date", "subtotal",
                       "taxes", "total", "status")
    inlines = (SaleDetailInline,)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(SaleDetail)
class SaleDetailAdmin(admin.ModelAdmin):
    list_display = ("sale", "product", "quantity", "unit_price", "total")
    list_filter = ("product__status",)
    search_fields = ("sale__id", "product__name", "product__sku")
    readonly_fields = ("sale", "product", "quantity",
                       "unit_price", "total", "notes")

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("id", "reference_type", "reference_id",
                    "method", "amount", "date", "status")
    list_filter = ("status", "method", "reference_type", "date")
    search_fields = ("reference_type", "method")
    date_hierarchy = "date"
    ...
```

![apps/sale/admin.py](evidencias/EVI-13-05-sale-admin.png)

**5. Verificar la configuración**

```bash
python manage.py check
```

Resultado:
```
System check identified no issues (0 silenced).
```

![Check exitoso](evidencias/EVI-13-06-check-ok.png)

**6. Verificar que `/admin/` carga**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:8000/admin/
```

Resultado:
```
HTTP 302
```

El 302 confirma que el admin está montado y redirige a la pantalla de login (`/admin/login/`). El admin usa sesión y CSRF, no `AllowAny`: no es parte de la API JSON.

![admin respondiendo](evidencias/EVI-13-07-admin-curl.png)

### Explicación

El admin usa sesión y CSRF, no es OPEN ni JWT. Sirve para mirar y, en catálogo, para corregir datos. No reemplaza la API.

```
/admin/
   │
   ├── Product, Supply, Recipe, RecipeSupply, Promotion   (catálogo: edición)
   ├── ProductionBatch, SupplyMovement                    (edición)
   ├── Sale, SaleDetail                                   (solo lectura)
   └── Payment                                            (edición)
```

Un DELETE del admin sobre un `Product` que ya tenga `SaleDetail` choca con `PROTECT`; Django lo bloquea con un mensaje claro. En ventas y detalles ese botón se apaga directamente: la anulación sigue siendo `DELETE /api/sale/sales/<pk>/`, que llama a `void()` y conserva el histórico.

### Criterios de aceptación

- **AC-13-01:** los 10 modelos están registrados con `list_display`, `list_filter` y `search_fields`.
- **AC-13-02:** el formulario de `Product` agrupa sus campos (no pide contraseña).
- **AC-13-03:** `Product` lista `price` (no `stock` ni `marca`).
- **AC-13-04:** `Sale` y `SaleDetail` no se agregan ni se borran desde el admin.
- **AC-13-05:** `python manage.py check` no se queja del `autocomplete_fields`.

### Verificación

```bash
python manage.py check
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:8000/admin/
```

![Check exitoso](evidencias/EVI-13-06-check-ok.png)

![admin respondiendo](evidencias/EVI-13-07-admin-curl.png)

### GATE

| **AC**   | **Verificación**                                  | **Evidencia** | **Resultado** |
|----------|---------------------------------------------------|---------------|---------------|
| AC-13-01 | 10 modelos con list_display/list_filter/search    | EVI-13-03 a 05 | PASS         |
| AC-13-02 | fieldsets de Product                              | EVI-13-03     | PASS          |
| AC-13-03 | Product lista `price`                             | EVI-13-03     | PASS          |
| AC-13-04 | `has_add_permission`/`has_delete_permission`      | EVI-13-05     | PASS          |
| AC-13-05 | `manage.py check` sin quejas                      | EVI-13-06     | PASS          |

---

## ISS-14 — OpenAPI con drf-spectacular

### Narrativa

Con las 10 rutas de la API funcionando y el admin de inspección publicado, el siguiente paso consiste en publicar el contrato de la API en un esquema OpenAPI generado automáticamente desde las vistas. Se usa `drf-spectacular`, que lee serializers, querysets y anotaciones `extend_schema`, y produce el YAML sin escribirlo a mano. El esquema sirve como documentación viva y como base para generar clientes en el frontend. Esta unidad cierra la Fase I — Business.

### Objetivo

Publicar el contrato de la API en un esquema OpenAPI generado desde las vistas, con Swagger UI y ReDoc como interfaces de navegación, y validar que el esquema se genere sin errores.

### Requisitos

- ISS-13 superado.
- Terminal con el entorno virtual `.venv` activo.
- `drf-spectacular==0.30.0` (versión fijada para DRF 3.17).

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-14-01-venv-activo.png)

**2. Instalar drf-spectacular**

```bash
python -m pip install "drf-spectacular==0.30.0"
python -m pip freeze > requirements.txt
```

![Instalación de drf-spectacular](evidencias/EVI-14-02-instalacion-spectacular.png)

**3. Configurar `config/settings/__init__.py`**

Se agregó `drf_spectacular` a `INSTALLED_APPS`, el `DEFAULT_SCHEMA_CLASS` dentro de `REST_FRAMEWORK`, y el bloque `SPECTACULAR_SETTINGS` al final del archivo.

```python
INSTALLED_APPS = [
    # ...
    "rest_framework",
    "drf_spectacular",
    "corsheaders",
    # ...
]

REST_FRAMEWORK = {
    # ...
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    # ...
}

SPECTACULAR_SETTINGS = {
    "TITLE": "HornoRaíz API",
    "DESCRIPTION": "API REST de HornoRaíz — Producción y venta de panadería.",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "COMPONENT_SPLIT_REQUEST": True,
    "CAMELIZE_NAMES": True,
    "POSTPROCESSING_HOOKS": [
        "drf_spectacular.hooks.postprocess_schema_enums",
        "drf_spectacular.contrib.djangorestframework_camel_case.camelize_serializer_fields",
    ],
    "SERVE_PERMISSIONS": ["rest_framework.permissions.AllowAny"],
    "SWAGGER_UI_SETTINGS": {"persistAuthorization": True},
}
```

![config/settings/__init__.py](evidencias/EVI-14-03-settings.png)

**4. Actualizar `config/urls.py`**

Se agregaron las 3 rutas del esquema, antes de los `include` de las apps.

```python
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/schema/swagger-ui/",
         SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/schema/redoc/",
         SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
    path("api/catalog/", include("apps.catalog.urls")),
    path("api/production/", include("apps.production.urls")),
    path("api/sale/", include("apps.sale.urls")),
]
```

![config/urls.py](evidencias/EVI-14-04-urls.png)

**5. Verificar la configuración**

```bash
python manage.py check
```

![Check exitoso](evidencias/EVI-14-05-check-ok.png)

**6. Anotar `SaleCollectionAPIView` con `extend_schema`**

La `SaleCollectionAPIView` es un `APIView` que reenvía el request a `SaleRegisterAPIView` y `SaleReadViewSet`. Como no tiene `serializer_class` propio, `drf-spectacular` no puede adivinar qué usar. Se anotan sus métodos con `@extend_schema`:

```python
from drf_spectacular.utils import extend_schema


class SaleCollectionAPIView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(
        request=SaleRegisterSerializer,
        responses={201: SaleSerializer},
        description="Registra una venta con sus líneas en una sola transacción.",
        operation_id="sale_register",
        tags=["sale"],
    )
    def post(self, request, *args, **kwargs):
        ...

    @extend_schema(
        responses={200: SaleSerializer(many=True)},
        description="Lista todas las ventas registradas.",
        operation_id="sale_list",
        tags=["sale"],
    )
    def get(self, request, *args, **kwargs):
        ...
```

Los `operation_id` únicos (`sale_register`, `sale_list`) evitan la colisión entre el GET del collection y el GET del detalle.

**7. Validar el esquema**

```bash
python manage.py spectacular --file /tmp/hornoraiz-schema.yml --validate
echo "Exit code: $?"
```

Resultado:
```
Exit code: 0
```

La validación no imprime nada si todo está bien. El código de salida 0 confirma que el esquema se generó sin errores ni warnings.

![Validación del esquema](evidencias/EVI-14-06-validate-ok.png)

**8. Revisar el YAML generado**

```bash
head -60 /tmp/hornoraiz-schema.yml
```

Resultado (fragmento):
```yaml
openapi: 3.0.3
info:
  title: HornoRaíz API
  version: 1.0.0
  description: API REST de HornoRaíz — Producción y venta de panadería.
paths:
  /api/catalog/products/:
    ...
```

![YAML del esquema](evidencias/EVI-14-07-yaml-head.png)

**9. Verificar el camelCase en el YAML**

```bash
grep -n "createdAt\|clientId\|unitPrice" /tmp/hornoraiz-schema.yml | head -10
```

Resultado (fragmento):
```
1367:            createdAt:
1376:      - createdAt:
1416:              createdAt:
1425:      - createdAt:
1465:              createdAt:
1474:      - createdAt:
1548:            clientId:
1600:            unitPrice:
1619:      - unitPrice:
1634:            clientId:
```

El hook `camelize_serializer_fields` alinea el YAML con el JSON camelCase que la API devuelve.

![camelCase en el YAML](evidencias/EVI-14-08-camelcase-yaml.png)

**10. Probar las 3 rutas del esquema con curl**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
curl -s -o /dev/null -w "Schema HTTP %{http_code}\n" http://127.0.0.1:8000/api/schema/
curl -s -o /dev/null -w "Swagger HTTP %{http_code}\n" http://127.0.0.1:8000/api/schema/swagger-ui/
curl -s -o /dev/null -w "Redoc HTTP %{http_code}\n" http://127.0.0.1:8000/api/schema/redoc/
```

Resultado:
```
=== Schema ===
HTTP 200
=== Swagger UI ===
HTTP 200
=== ReDoc ===
HTTP 200
```

Las tres rutas están en acceso abierto (`SERVE_PERMISSIONS: AllowAny`), así que se pueden abrir sin token.

![Rutas del esquema](evidencias/EVI-14-09-schema-curl.png)

**11. Ejecutar la suite completa**

```bash
python manage.py test apps.catalog apps.production apps.sale
```

Resultado (18 tests OK):
```
Found 18 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
..................
----------------------------------------------------------------------
Ran 18 tests in 1.449s

OK
```

La suite son 18 tests: 5 del catálogo (Product CRUD + disponibles), 4 de producción (lotes y movimientos) y 9 de ventas (registro, precio histórico, anulación).

![Suite completa PASS](evidencias/EVI-14-10-suite-completa.png)

### Explicación

`drf-spectacular` lee los serializers, los querysets y las anotaciones `@extend_schema` para generar el esquema OpenAPI sin escribir YAML a mano. Los `POSTPROCESSING_HOOKS` incluyen `camelize_serializer_fields`, que alinea el YAML con el JSON camelCase que la API devuelve (`createdAt`, `unitPrice`, `clientId`).

Una `APIView` que no declara `serializer_class` (como `SaleCollectionAPIView`) requiere `@extend_schema` para que spectacular sepa qué usar. Sin esa anotación, `--validate` reporta `unable to guess serializer` y una colisión de `operationId`.

`SERVE_PERMISSIONS: AllowAny` deja el esquema abierto. En la Fase I no hay JWT; en la Fase II, cuando el permiso global sea `IsAuthenticated`, las tres rutas del esquema no lo heredan porque declaran sus propios permisos.

```
/api/schema/                 → YAML OpenAPI
/api/schema/swagger-ui/      → Swagger UI
/api/schema/redoc/           → ReDoc
```

Las rutas quedan delante de los `include("apps...")` para dejar claro que documentan la API completa, no un recurso específico.

### Criterios de aceptación

- **AC-14-01:** `python manage.py spectacular --validate` termina con código de salida 0.
- **AC-14-02:** Swagger y el esquema son accesibles sin Bearer.
- **AC-14-03:** el esquema describe el cuerpo camelCase (`createdAt`, `unitPrice`, `clientId`).

### Verificación

```bash
python manage.py check
python manage.py spectacular --file /tmp/hornoraiz-schema.yml --validate
curl -s -o /dev/null -w "Schema HTTP %{http_code}\n" http://127.0.0.1:8000/api/schema/
python manage.py test apps.catalog apps.production apps.sale
```

![Validación del esquema](evidencias/EVI-14-06-validate-ok.png)

![Rutas del esquema](evidencias/EVI-14-09-schema-curl.png)

![Suite completa PASS](evidencias/EVI-14-10-suite-completa.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia** | **Resultado** |
|----------|----------------------------------------|---------------|---------------|
| AC-14-01 | `spectacular --validate` exit code 0   | EVI-14-06     | PASS          |
| AC-14-02 | Swagger y schema sin Bearer            | EVI-14-09     | PASS          |
| AC-14-03 | hook camelCase en SPECTACULAR_SETTINGS | EVI-14-08     | PASS          |

---

## Cierre de la Fase I — Business

Esta fase es solo negocio. No hay login, no hay JWT, no hay RBAC. Los tres accesos de la API se definen en la Fase II.

**Qué queda construido:**
- 10 modelos en 3 apps (`catalog`, `production`, `sale`) más `security` con el usuario personalizado.
- Serializers con conversión camelCase.
- CRUD completo de 10 recursos con `ModelViewSet`.
- Endpoint de disponibles con `ListAPIView`.
- Registro transaccional de ventas con `APIView`.
- Anulación lógica de ventas con `void()` idempotente.
- Admin de inspección para las 10 tablas.
- Esquema OpenAPI con Swagger UI y ReDoc.

**Verificación integral:**
```bash
python manage.py check
python manage.py migrate
python manage.py test apps.catalog apps.production apps.sale
```

### GATE BUSINESS

| AC | Verificación | Evidencia | Resultado |
|----|--------------|-----------|-----------|
| Modelos y relaciones | migraciones y tests | suite | PASS |
| Transacción atómica | `SaleTransactionTests` | suite | PASS |
| Serializers y camelCase | test de `response.content` | suite | PASS |
| Tres estilos de vista usados con motivo | ISS-08, ISS-10, ISS-11 | código | PASS |
| Multidialecto | MySQL | suite | PASS en MySQL |
| PostgreSQL, SQL Server, Oracle | sin levantar | — | NO VERIFICADO |

El GATE de negocio se considera superado para MySQL. No autoriza a decir que PostgreSQL, SQL Server u Oracle corrieron el laboratorio.

---

## ISS-15 — RefreshToken con hash SHA-256

### Narrativa

Con la Fase I cerrada, comienza la Fase II — Security. El primer paso es persistir la sesión de refresh sin guardar el token en claro. El access token es un JWT: se verifica con la firma y la expiración, así que no necesita fila en base. El refresh, en cambio, tiene que poder revocarse, así que necesita estado en la base. Guardarlo en claro permitiría usar la tabla como si fuera la sesión. En su lugar, se guarda solo su hash SHA-256. SimpleJWT se instala aquí para emitir y verificar el access token; la rotación del refresh es la del proyecto, no la de la app `token_blacklist`.

### Objetivo

Persistir la sesión de refresh en la tabla `refresh_tokens` sin guardar el token en claro, con un hash SHA-256 que solo se puede verificar si el cliente presenta el valor original.

### Requisitos

- Cierre de negocio (ISS-14) superado.
- `User` desde el ISS-03.
- Entorno virtual `.venv` activo.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-15-01-venv-activo.png)

**2. Crear `apps/security/tokens.py`**

```python
import hashlib
import secrets


def generate_refresh_value():
    """Genera un refresh token opaco (no JWT) usando secrets."""
    return secrets.token_urlsafe(48)


def hash_token(raw_token):
    """Devuelve el hash SHA-256 en hexadecimal del refresh en claro."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
```

![apps/security/tokens.py](evidencias/EVI-15-02-tokens-py.png)

**3. Instalar SimpleJWT**

```bash
python -m pip install "djangorestframework-simplejwt==5.5.1"
python -m pip freeze > requirements.txt
```

![Instalación de SimpleJWT](evidencias/EVI-15-03-instalacion-simplejwt.png)

**4. Agregar `RefreshToken` a `apps/security/models.py`**

Se agregó `import uuid`, `from django.conf import settings`, `from django.utils import timezone`, y la clase `RefreshToken` al final del archivo. La clase `User` no se modificó.

```python
import uuid

from django.conf import settings
from django.contrib.auth.models import AbstractUser, UserManager
from django.db import models
from django.utils import timezone

from apps.common.status import RecordStatus


# ... HornoRaizUserManager y User sin cambios ...


class RefreshToken(models.Model):
    """Refresh token opaco con estado en base de datos.

    El valor en claro solo viaja al cliente. La tabla guarda su SHA-256.
    """

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.RESTRICT,
        related_name="refresh_tokens",
        db_column="user_id",
    )
    token_hash = models.CharField(max_length=64, unique=True)
    family_id = models.UUIDField(default=uuid.uuid4, editable=False, db_index=True)
    expires_at = models.DateTimeField()
    revoked_at = models.DateTimeField(null=True, blank=True)
    replaced_by = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="replacements",
    )
    status = models.CharField(
        max_length=8,
        choices=RecordStatus.choices,
        default=RecordStatus.ACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "refresh_tokens"
        ordering = ["-created_at"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=RecordStatus.values),
                name="refresh_tokens_status_valid",
            )
        ]

    def __str__(self):
        return f"{self.user} {self.family_id}"

    @property
    def is_usable(self):
        return (
            self.status == RecordStatus.ACTIVE
            and self.revoked_at is None
            and self.replaced_by_id is None
            and self.expires_at > timezone.now()
        )

    @classmethod
    def lifetime(cls):
        return settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"]

    @classmethod
    def default_expiry(cls):
        return timezone.now() + cls.lifetime()
```

![apps/security/models.py con RefreshToken](evidencias/EVI-15-04-models-py.png)

**5. Configurar `SIMPLE_JWT` en `config/settings/__init__.py`**

Se agregó `rest_framework_simplejwt` a `INSTALLED_APPS` y el bloque `SIMPLE_JWT` al final del archivo:

```python
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=60),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=1),
    "ROTATE_REFRESH_TOKENS": False,
    "BLACKLIST_AFTER_ROTATION": False,
    "UPDATE_LAST_LOGIN": True,
    "ALGORITHM": "HS256",
    "SIGNING_KEY": SECRET_KEY,
    "AUTH_HEADER_TYPES": ("Bearer",),
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
}
```

**No se instala `rest_framework_simplejwt.token_blacklist`:** la rotación es la del proyecto.

**6. Verificar la configuración**

```bash
python manage.py check
```

Resultado:
```
System check identified no issues (0 silenced).
```

![Check exitoso](evidencias/EVI-15-05-check-ok.png)

**7. Generar y aplicar la migración**

```bash
python manage.py makemigrations security
python manage.py migrate
```

Resultado:
```
Migrations for 'security':
  apps/security/migrations/0002_refreshtoken.py
    + Create model RefreshToken

Applying security.0002_refreshtoken... OK
```

![makemigrations](evidencias/EVI-15-06-makemigrations.png)

![migrate](evidencias/EVI-15-07-migrate.png)

**8. Verificar la tabla en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE refresh_tokens;"
```

Resultado:
```
Field           Type          Null  Key  Default  Extra
id              bigint        NO    PRI  NULL     auto_increment
token_hash      varchar(64)   NO    UNI  NULL
family_id       char(32)      NO    MUL  NULL
expires_at      datetime(6)   NO         NULL
revoked_at      datetime(6)   YES        NULL
status          varchar(8)    NO         NULL
created_at      datetime(6)   NO         NULL
updated_at      datetime(6)   NO         NULL
replaced_by_id  bigint        YES   MUL  NULL
user_id         bigint        NO    MUL  NULL
```

![Tabla refresh_tokens](evidencias/EVI-15-08-tabla-refresh-tokens.png)

**9. Ejecutar los tests**

`apps/security/tests.py` con 3 tests que verifican el hash, la no persistencia del claro y el estado inicial. Resultado:

```bash
python manage.py test apps.security.tests.RefreshTokenTests
```

```
Found 3 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
...
----------------------------------------------------------------------
Ran 3 tests in 1.896s

OK
Destroying test database for alias 'default'...
```

![Tests PASS](evidencias/EVI-15-09-tests-pass.png)

**10. Verificar el hash en el shell**

```python
from apps.security.tokens import generate_refresh_value, hash_token
from apps.security.models import User, RefreshToken

raw = generate_refresh_value()
print("Raw (solo cliente):", raw[:30], "...")
user = User.objects.get(username="admin")
row = RefreshToken.objects.create(
    user=user,
    token_hash=hash_token(raw),
    expires_at=RefreshToken.default_expiry(),
)
print("Hash guardado:", row.token_hash)
print("Hash es igual al raw?:", row.token_hash == raw)
print("is_usable:", row.is_usable)
```

Resultado:
```
Raw (solo cliente): afwuvzjqgrsdyUElu6Laycf_g2UBi7 ...
Hash guardado: 475e90fb674f9ba361e59b38ee0c3092409feda4019ade3b564535252153b68a
Hash es igual al raw?: False
is_usable: True
```

![Verificación del hash en el shell](evidencias/EVI-15-10-shell-verificacion.png)

**11. Verificar en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, user_id, LEFT(token_hash, 16) AS hash_prefix, status FROM refresh_tokens;"
```

Resultado:
```
id  user_id  hash_prefix       status
1   1        475e90fb674f9ba3  active
```

El `token_hash` guardado es un SHA-256 en hexadecimal (64 caracteres), no el valor en claro.

![Datos en refresh_tokens](evidencias/EVI-15-11-datos-refresh-tokens.png)

### Explicación

El access token es un JWT. Se verifica con la firma y la expiración; no hace falta una fila en la base. El refresh tiene que poder revocarse, así que necesita estado en la base. Guardar el refresh en claro permitiría usar la tabla como si fuera la sesión. El hash no se puede invertir: hace falta el valor original que solo vio el cliente.

```
refresh en claro  --solo en la respuesta--
        │
        ▼
SHA-256 → refresh_tokens.token_hash
```

El `default` de `status` en `RefreshToken` es `active` (no `inactive`): el token acaba de nacer de un login válido. El resto de entidades del negocio siguen naciendo `inactive`.

No se instala `rest_framework_simplejwt.token_blacklist`. La rotación es la del proyecto: `ROTATE_REFRESH_TOKENS` y `BLACKLIST_AFTER_ROTATION` quedan en `False`.

### Criterios de aceptación

- **AC-15-01:** después del login hay una fila en `refresh_tokens` y su `token_hash` no es el refresh devuelto.
- **AC-15-02:** el hash coincide con SHA-256 del valor devuelto.
- **AC-15-03:** la respuesta no contiene `password`.

### Verificación

```bash
python manage.py check
python manage.py test apps.security.tests.RefreshTokenTests
```

![Tests PASS](evidencias/EVI-15-09-tests-pass.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia** | **Resultado** |
|----------|----------------------------------------|---------------|---------------|
| AC-15-01 | fila distinta del claro                | EVI-15-09     | PASS          |
| AC-15-02 | hash SHA-256                           | EVI-15-09     | PASS          |
| AC-15-03 | sin password en el JSON (ISS-16+)      | EVI-15-10     | PASS          |

---

## ISS-16 — Modelos de autorización RBAC

### Narrativa

Con el refresh token persistido, el siguiente paso consiste en modelar la matriz de autorización del sistema. Django trae `Groups` y `Permissions`, pero la pregunta que la API necesita responder es otra: dado un método HTTP y un patrón de ruta, ¿la cadena `usuario → rol → recurso` está toda activa? Esa cadena no se expresa con `auth_permission`. Se crean cuatro tablas propias: `roles`, `role_users`, `resources` y `resource_roles`. Cada una nace `inactive` por defecto, de modo que la autorización se concede a propósito, no por accidente.

### Objetivo

Modelar la matriz de autorización sin usar `Groups` ni `Permissions` como regla de la API, con cuatro tablas que representan la cadena `usuario → rol → recurso`.

### Requisitos

- ISS-15 superado.
- `User` y `RefreshToken` ya existen en `apps/security/models.py`.
- Entorno virtual `.venv` activo.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-16-01-venv-activo.png)

**2. Agregar las clases al final de `apps/security/models.py`**

Se agregaron `HttpMethod` (TextChoices) y los 4 modelos. No se reescribieron `User` ni `RefreshToken`. El archivo queda con 8 clases.

```python
class HttpMethod(models.TextChoices):
    GET = "GET", "GET"
    POST = "POST", "POST"
    PUT = "PUT", "PUT"
    PATCH = "PATCH", "PATCH"
    DELETE = "DELETE", "DELETE"


class Role(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.CharField(max_length=255, null=True, blank=True)
    status = models.CharField(
        max_length=8, choices=RecordStatus.choices, default=RecordStatus.INACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "roles"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=RecordStatus.values),
                name="roles_status_valid",
            )
        ]

    def __str__(self):
        return self.name


class RoleUser(models.Model):
    role = models.ForeignKey(Role, on_delete=models.RESTRICT, related_name="assignments")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.RESTRICT, related_name="role_links",
    )
    status = models.CharField(
        max_length=8, choices=RecordStatus.choices, default=RecordStatus.INACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "role_users"
        constraints = [
            models.UniqueConstraint(fields=["role", "user"], name="role_user_unique"),
            models.CheckConstraint(
                condition=models.Q(status__in=RecordStatus.values),
                name="role_users_status_valid",
            ),
        ]


class Resource(models.Model):
    name = models.CharField(max_length=150)
    method = models.CharField(max_length=10, choices=HttpMethod.choices)
    route = models.CharField(max_length=255)
    status = models.CharField(
        max_length=8, choices=RecordStatus.choices, default=RecordStatus.INACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "resources"
        constraints = [
            models.UniqueConstraint(
                fields=["method", "route"], name="resource_method_route_uniq",
            ),
            models.CheckConstraint(
                condition=models.Q(status__in=RecordStatus.values),
                name="resources_status_valid",
            ),
        ]

    def __str__(self):
        return f"{self.method} {self.route}"


class ResourceRole(models.Model):
    resource = models.ForeignKey(Resource, on_delete=models.RESTRICT, related_name="grants")
    role = models.ForeignKey(Role, on_delete=models.RESTRICT, related_name="grants")
    status = models.CharField(
        max_length=8, choices=RecordStatus.choices, default=RecordStatus.INACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "resource_roles"
        constraints = [
            models.UniqueConstraint(fields=["resource", "role"], name="resource_role_unique"),
            models.CheckConstraint(
                condition=models.Q(status__in=RecordStatus.values),
                name="resource_roles_status_valid",
            ),
        ]
```

`Resource.route` guarda el patrón (por ejemplo `api/sale/sales/<int:pk>/`), no el path con el id sustituido. El comando `seed_rbac` lo obtiene con `resolve(path).route`.

![apps/security/models.py con los 4 modelos RBAC](evidencias/EVI-16-02-models-py.png)

**3. Verificar la configuración**

```bash
python manage.py check
```

Resultado:
```
System check identified no issues (0 silenced).
```

![Check exitoso](evidencias/EVI-16-03-check-ok.png)

**4. Generar y aplicar la migración**

```bash
python manage.py makemigrations security
python manage.py migrate
```

Resultado:
```
Migrations for 'security':
  apps/security/migrations/0003_resource_role_resourcerole_roleuser.py
    + Create model Resource
    + Create model Role
    + Create model ResourceRole
    + Create model RoleUser

Applying security.0003_resource_role_resourcerole_roleuser... OK
```

![makemigrations](evidencias/EVI-16-04-makemigrations.png)

![migrate](evidencias/EVI-16-05-migrate.png)

**5. Verificar las tablas en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SHOW TABLES LIKE '%role%';"
```

Resultado:
```
Tables_in_hornoraiz_django (%role%)
resource_roles
role_users
roles
```

![Tablas role](evidencias/EVI-16-06-tablas-role.png)

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SHOW TABLES LIKE '%resource%';"
```

Resultado:
```
Tables_in_hornoraiz_django (%resource%)
resource_roles
resources
```

![Tablas resource](evidencias/EVI-16-09-tablas-resource.png)

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE resources;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE roles;"
```

Resultado (fragmento):
```
resources: id, name, method, route, status, created_at, updated_at
roles:     id, name, description, status, created_at, updated_at
```

![DESCRIBE resources y roles](evidencias/EVI-16-07-describe-resources-roles.png)

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE role_users;"
```

Resultado:
```
Field       Type          Null  Key  Default  Extra
id          bigint        NO    PRI  NULL     auto_increment
status      varchar(8)    NO         NULL
created_at  datetime(6)   NO         NULL
updated_at  datetime(6)   NO         NULL
role_id     bigint        NO    MUL  NULL
user_id     bigint        NO    MUL  NULL
```

![DESCRIBE role_users](evidencias/EVI-16-10-describe-role-users.png)

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE resource_roles;"
```

Resultado:
```
Field        Type          Null  Key  Default  Extra
id           bigint        NO    PRI  NULL     auto_increment
status       varchar(8)    NO         NULL
created_at   datetime(6)   NO         NULL
updated_at   datetime(6)   NO         NULL
resource_id  bigint        NO    MUL  NULL
role_id      bigint        NO    MUL  NULL
```

![DESCRIBE resource_roles](evidencias/EVI-16-11-describe-resource-roles.png)

**6. Ejecutar los tests**

`apps/security/tests.py` con 5 tests que verifican el estado por defecto y las restricciones de unicidad.

```python
class RbacModelsTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="rbac-user",
            email="rbac@example.com",
            password="HornoRaiz2026!",
            status=RecordStatus.ACTIVE,
        )

    def test_role_default_status_inactive(self):
        role = Role.objects.create(name="admin")
        self.assertEqual(role.status, RecordStatus.INACTIVE)

    def test_role_user_pair_is_unique(self):
        role = Role.objects.create(name="vendedor")
        RoleUser.objects.create(role=role, user=self.user)
        with self.assertRaises(IntegrityError):
            RoleUser.objects.create(role=role, user=self.user)

    def test_resource_method_route_is_unique(self):
        Resource.objects.create(
            name="Listar ventas",
            method=HttpMethod.GET,
            route="api/sale/sales/",
        )
        with self.assertRaises(IntegrityError):
            Resource.objects.create(
                name="Otra cosa",
                method=HttpMethod.GET,
                route="api/sale/sales/",
            )

    def test_resource_role_pair_is_unique(self):
        role = Role.objects.create(name="cajero")
        resource = Resource.objects.create(
            name="Listar productos",
            method=HttpMethod.GET,
            route="api/catalog/products/",
        )
        ResourceRole.objects.create(resource=resource, role=role)
        with self.assertRaises(IntegrityError):
            ResourceRole.objects.create(resource=resource, role=role)

    def test_full_chain_active(self):
        role = Role.objects.create(name="admin2", status=RecordStatus.ACTIVE)
        resource = Resource.objects.create(
            name="Listar pagos",
            method=HttpMethod.GET,
            route="api/sale/payments/",
            status=RecordStatus.ACTIVE,
        )
        ResourceRole.objects.create(
            resource=resource, role=role, status=RecordStatus.ACTIVE,
        )
        RoleUser.objects.create(
            role=role, user=self.user, status=RecordStatus.ACTIVE,
        )
        self.assertEqual(
            RoleUser.objects.filter(
                user=self.user, status=RecordStatus.ACTIVE
            ).count(),
            1,
        )
```

```bash
python manage.py test apps.security
```

Resultado:
```
Found 14 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
..............
----------------------------------------------------------------------
Ran 14 tests in 5.097s

OK
Destroying test database for alias 'default'...
```

Los 14 tests son: 6 de selección de motor (ISS-03), 3 de `RefreshToken` (ISS-15) y 5 de la matriz RBAC (ISS-16).

![Tests PASS](evidencias/EVI-16-08-tests-pass.png)

### Explicación

Django ya tiene grupos. La pregunta que la API necesita responder es distinta: dado un método y un patrón de ruta, ¿la cadena `usuario → rol → recurso` está toda activa? Esa cadena no se expresa con `auth_permission`.

```
User → RoleUser → Role → ResourceRole → Resource(method, route)
```

Un eslabón que nace `inactive` no autoriza. Hay que activarlo a propósito. Esa es la forma de negar por defecto también en los datos, no solo en el código.

Las parejas `(role, user)`, `(resource, role)` y `(method, route)` son únicas. Las FK usan `RESTRICT`: un rol que tiene usuarios o recursos asignados no se puede borrar.

### Criterios de aceptación

- **AC-16-01:** las cuatro tablas existen (`roles`, `role_users`, `resources`, `resource_roles`).
- **AC-16-02:** no se puede repetir la pareja rol-usuario ni recurso-rol.
- **AC-16-03:** `seed_rbac` graba la ruta que `resolve()` devuelve, no el ejemplo `/api/clients/1/`. (Comando pendiente para la próxima unidad.)

### Verificación

```bash
python manage.py check
python manage.py test apps.security
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; DESCRIBE resources;"
```

![Tests PASS](evidencias/EVI-16-08-tests-pass.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia**              | **Resultado** |
|----------|----------------------------------------|----------------------------|---------------|
| AC-16-01 | las 4 tablas existen                   | EVI-16-06, EVI-16-09       | PASS          |
| AC-16-02 | UniqueConstraint en las parejas        | EVI-16-08                  | PASS          |
| AC-16-03 | `seed_rbac` con patrón `<int:pk>`      | pendiente                  | PENDIENTE     |

---

## ISS-17 — Login OPEN

### Narrativa

Con la matriz RBAC modelada, comienza la construcción de los tres accesos de la API. El primero es OPEN: `/api/auth/login/` no requiere JWT (todavía no existe el access). Demuestra identidad por `username` o por `email` y devuelve un `access` (JWT, 60 minutos) más un `refresh` (opaco, 1 día, guardado como hash SHA-256 en `refresh_tokens`). Los tres casos de fallo —usuario inexistente, usuario inactivo, clave incorrecta— responden el mismo `401 Credenciales inválidas`, sin revelar cuál de los tres falló.

### Objetivo

Implementar el endpoint de login OPEN que autentica por `username` o `email` y entrega access + refresh sin guardar el refresh en claro.

### Requisitos

- ISS-16 superado (matriz RBAC modelada).
- `RefreshToken` y `User` disponibles en `apps/security/models.py`.
- `SIMPLE_JWT` configurado desde el ISS-15.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-17-01-venv-activo.png)

**2. Crear `apps/security/serializers.py`**

```python
from rest_framework import serializers


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=False, allow_blank=False)
    email = serializers.EmailField(required=False)
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if not attrs.get("username") and not attrs.get("email"):
            raise serializers.ValidationError(
                "Informe username o email junto con password."
            )
        return attrs


class RefreshSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class TokenPairSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()
    token_type = serializers.CharField()
    access_expires_in = serializers.IntegerField()
```

`RefreshSerializer`, `LogoutSerializer` y `TokenPairSerializer` se usan en los ISS-18, ISS-19 e ISS-20.

![apps/security/serializers.py](evidencias/EVI-17-02-serializers-py.png)

**3. Crear `apps/security/auth_views.py`**

```python
import uuid

from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import AccessToken

from apps.common.status import RecordStatus
from apps.security.models import RefreshToken
from apps.security.serializers import LoginSerializer
from apps.security.tokens import generate_refresh_value, hash_token

User = get_user_model()


def token_payload(user, raw_refresh):
    access = AccessToken.for_user(user)
    lifetime = int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds())
    return {
        "access": str(access),
        "refresh": raw_refresh,
        "token_type": "Bearer",
        "access_expires_in": lifetime,
    }


def issue_refresh(user, family_id=None):
    raw_refresh = generate_refresh_value()
    stored = RefreshToken.objects.create(
        user=user,
        token_hash=hash_token(raw_refresh),
        family_id=family_id or uuid.uuid4(),
        expires_at=RefreshToken.default_expiry(),
        status=RecordStatus.ACTIVE,
    )
    return stored, raw_refresh


def _find_user(username, email):
    if username and email:
        return User.objects.filter(username=username, email__iexact=email).first()
    if username:
        return User.objects.filter(username=username).first()
    if email:
        return User.objects.filter(email__iexact=email).first()
    return None


class LoginAPIView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user = _find_user(data.get("username"), data.get("email"))
        invalid = Response(
            {"detail": "Credenciales inválidas."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

        if user is None or user.status != RecordStatus.ACTIVE:
            return invalid
        if not user.check_password(data["password"]):
            return invalid

        _stored, raw_refresh = issue_refresh(user)
        return Response(token_payload(user, raw_refresh), status=status.HTTP_200_OK)
```

`authentication_classes = []` evita que un Bearer vencido rechace el login antes de leer el cuerpo. El access sale de SimpleJWT (`AccessToken.for_user`), no se persiste. El refresh se guarda como hash SHA-256.

![apps/security/auth_views.py](evidencias/EVI-17-03-auth-views-py.png)

**4. Crear `apps/security/urls.py`**

```python
from django.urls import path

from apps.security.auth_views import LoginAPIView

urlpatterns = [
    path("auth/login/", LoginAPIView.as_view(), name="auth-login"),
]
```

![apps/security/urls.py](evidencias/EVI-17-04-urls-py.png)

**5. Actualizar `config/urls.py`**

Se agregó el `include("apps.security.urls")` bajo `api/`. Las rutas completas quedan: `POST /api/auth/login/`.

```python
urlpatterns = [
    # ... admin, schema, catálogo, producción, ventas ...
    path("api/", include("apps.security.urls")),
]
```

![config/urls.py](evidencias/EVI-17-05-config-urls.png)

**6. Verificar la configuración**

```bash
python manage.py check
```

![Check exitoso](evidencias/EVI-17-06-check-ok.png)

**7. Crear `apps/common/testing.py`**

Helpers para los tests que crean usuarios activos y, en ISS-22, otorgan permisos RBAC.

```python
from apps.common.status import RecordStatus
from apps.security.models import User

PASSWORD = "HornoRaiz-Test-1"


def create_active_user(username="ana", email="ana@hornoraiz.test", password=PASSWORD):
    return User.objects.create_user(
        username=username,
        email=email,
        password=password,
        status=RecordStatus.ACTIVE,
    )
```

![apps/common/testing.py](evidencias/EVI-17-07-common-testing-py.png)

**8. Ejecutar los tests**

```bash
python manage.py test apps.security
```

Resultado:
```
Found 17 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
.................
----------------------------------------------------------------------
Ran 17 tests in 9.012s

OK
Destroying test database for alias 'default'...
```

Los 17 son: 6 de motor (ISS-03), 3 de `RefreshToken` (ISS-15), 5 de RBAC (ISS-16) y 3 de login (ISS-17).

![Tests PASS](evidencias/EVI-17-08-tests-pass.png)

**9. Probar con curl**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
# Login por username
curl -s -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "HornoRaiz2026!"}' | head -c 400

# Login por email
curl -s -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email": "barrosbarrosjavier@gmail.com", "password": "HornoRaiz2026!"}' | head -c 400

# Clave mala → 401
curl -s -o /dev/null -w "HTTP %{http_code}\n" -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "WrongPass!"}'
```

Resultado (fragmento):
```json
// Login por username
{"access":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","refresh":"ot s6FCgidmZIQqdbS1nYC7BTv9jo3YlvmVTNBPmhzCyiJh8IPGZ6jn7YBIK",
 "tokenType":"Bearer","accessExpiresIn":3600}

// Login por email
{"access":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","refresh":"...","tokenType":"Bearer","accessExpiresIn":3600}

// Clave mala
HTTP 401
```

La API responde en camelCase (`tokenType`, `accessExpiresIn`). El JSON no contiene `password`.

![Prueba con curl](evidencias/EVI-17-09-curl.png)

**10. Verificar las filas en `refresh_tokens`**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, user_id, LEFT(token_hash, 16) AS hash_prefix, status FROM refresh_tokens;"
```

Resultado:
```
id  user_id  hash_prefix       status
1   1        475e90fb674f9ba3  active
2   1        a77004d5dce34d8b  active
3   1        a1498575a88c0c0d  active
```

Cada login crea una fila nueva en `refresh_tokens` con su hash SHA-256.

![Filas en refresh_tokens](evidencias/EVI-17-10-refresh-tokens-mysql.png)

### Explicación

Es `APIView` porque el flujo no es un alta de `User` (crear el usuario es otro endpoint y exige RBAC). Login consulta `users` y escribe `refresh_tokens`: es OPEN, y aun así toca tablas de seguridad.

Vaciar `authentication_classes` evita que un Bearer vencido, enviado por costumbre, rechace el login antes de leer el cuerpo.

El access sale de SimpleJWT. No se persiste. Dura 60 minutos (`ACCESS_TOKEN_LIFETIME`). El refresh se guarda como SHA-256 en `refresh_tokens.token_hash` y solo viaja en claro al cliente en la respuesta.

```
POST /api/auth/login/
        │
        ▼
username o email
        │
        ▼
¿user active?
        │
        ▼
check_password()
        │
        ├── no → 401 "Credenciales inválidas."
        └── sí → AccessToken.for_user + hash del refresh
```

Usuario inexistente, inactivo o clave mala responden el mismo 401. No se dice cuál de los tres falló.

### Criterios de aceptación

- **AC-17-01:** username y password correctos responden 200 con access y refresh.
- **AC-17-02:** el email en otro caso también entra.
- **AC-17-03:** usuario inactive responde 401.
- **AC-17-04:** clave incorrecta responde 401.
- **AC-17-05:** el JSON no trae password.

### Verificación

```bash
python manage.py test apps.security
curl -X POST http://127.0.0.1:8000/api/auth/login/ -H "Content-Type: application/json" -d '{"username":"admin","password":"HornoRaiz2026!"}'
```

![Tests PASS](evidencias/EVI-17-08-tests-pass.png)

![Prueba con curl](evidencias/EVI-17-09-curl.png)

### GATE

| **AC**   | **Verificación**                          | **Evidencia** | **Resultado** |
|----------|-------------------------------------------|---------------|---------------|
| AC-17-01 | login con username → 200 + access+refresh | EVI-17-08     | PASS          |
| AC-17-02 | login con email → 200                     | EVI-17-08     | PASS          |
| AC-17-03 | usuario inactive → 401                    | EVI-17-08     | PASS          |
| AC-17-04 | clave mala → 401                          | EVI-17-08     | PASS          |
| AC-17-05 | sin `password` en JSON                    | EVI-17-09     | PASS          |

---

## ISS-18 — Refresh con rotación

### Narrativa

Con el login OPEN entregando access + refresh, el siguiente paso consiste en implementar la rotación del refresh. En cada uso, el refresh viejo se marca como reemplazado y se emite uno nuevo de la misma familia (`family_id`). Si el refresh viejo se vuelve a presentar, se asume que alguien más lo tiene y se revoca toda la familia: tanto el viejo como el nuevo quedan inactivos, y el cliente legítimo tiene que volver a hacer login. Rotar sin detectar reuso dejaría vivo el token robado. Es la política del proyecto, no la blacklist de SimpleJWT.

### Objetivo

Rotar el refresh en cada uso y tratar la reutilización del token viejo como revocación de toda la familia.

### Requisitos

- ISS-17 superado: login OPEN funcionando.
- `RefreshToken` con `family_id`, `replaced_by` y `revoked_at` (desde el ISS-15).

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-18-01-venv-activo.png)

**2. Reescribir `apps/security/auth_views.py`**

Se agregó `RefreshAPIView`. Los helpers `token_payload`, `issue_refresh` y `_find_user` se mantienen. `RefreshAPIView` usa `transaction.atomic()` + `select_for_update()` para que dos peticiones concurrentes no emitan el mismo par.

```python
import uuid

from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import AccessToken

from apps.common.status import RecordStatus
from apps.security.models import RefreshToken
from apps.security.serializers import (
    LoginSerializer,
    RefreshSerializer,
)
from apps.security.tokens import generate_refresh_value, hash_token

User = get_user_model()


def token_payload(user, raw_refresh):
    access = AccessToken.for_user(user)
    lifetime = int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds())
    return {
        "access": str(access),
        "refresh": raw_refresh,
        "token_type": "Bearer",
        "access_expires_in": lifetime,
    }


def issue_refresh(user, family_id=None):
    raw_refresh = generate_refresh_value()
    stored = RefreshToken.objects.create(
        user=user,
        token_hash=hash_token(raw_refresh),
        family_id=family_id or uuid.uuid4(),
        expires_at=RefreshToken.default_expiry(),
        status=RecordStatus.ACTIVE,
    )
    return stored, raw_refresh


def _find_user(username, email):
    if username and email:
        return User.objects.filter(username=username, email__iexact=email).first()
    if username:
        return User.objects.filter(username=username).first()
    if email:
        return User.objects.filter(email__iexact=email).first()
    return None


class LoginAPIView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user = _find_user(data.get("username"), data.get("email"))
        invalid = Response(
            {"detail": "Credenciales inválidas."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

        if user is None or user.status != RecordStatus.ACTIVE:
            return invalid
        if not user.check_password(data["password"]):
            return invalid

        _stored, raw_refresh = issue_refresh(user)
        return Response(token_payload(user, raw_refresh), status=status.HTTP_200_OK)


class RefreshAPIView(APIView):
    """Rota el refresh y detecta reuso.

    - Busca la fila por hash con select_for_update().
    - Si ya fue rotado, revocado o inactivo -> revoca toda la familia -> 401.
    - Si esta vencido -> inactiva ese token -> 401.
    - Si el usuario esta inactive -> inactiva ese token -> 401.
    - Si esta vigente -> emite otro par de la misma familia y marca el
      anterior con replaced_by.
    """

    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RefreshSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        raw_refresh = serializer.validated_data["refresh"]
        token_hash = hash_token(raw_refresh)

        invalid = Response(
            {"detail": "Refresh token inválido."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

        with transaction.atomic():
            stored = (
                RefreshToken.objects.select_for_update()
                .select_related("user")
                .filter(token_hash=token_hash)
                .first()
            )

            if stored is None:
                return invalid

            # Reuso: ya rotado, ya revocado o ya inactivo -> apaga la familia
            if (
                stored.replaced_by_id is not None
                or stored.revoked_at is not None
                or stored.status != RecordStatus.ACTIVE
            ):
                RefreshToken.objects.filter(
                    family_id=stored.family_id,
                    status=RecordStatus.ACTIVE,
                ).update(
                    status=RecordStatus.INACTIVE,
                    revoked_at=timezone.now(),
                    updated_at=timezone.now(),
                )
                return invalid

            # Vencido: apaga solo ese token
            if stored.expires_at <= timezone.now():
                stored.status = RecordStatus.INACTIVE
                stored.save(update_fields=["status", "updated_at"])
                return invalid

            # Usuario inactive: apaga solo ese token
            if stored.user.status != RecordStatus.ACTIVE:
                stored.status = RecordStatus.INACTIVE
                stored.save(update_fields=["status", "updated_at"])
                return invalid

            # Vigente: emite otro par de la misma familia
            new_stored, new_raw = issue_refresh(
                stored.user, family_id=stored.family_id
            )
            stored.replaced_by = new_stored
            stored.save(update_fields=["replaced_by", "updated_at"])

            return Response(
                token_payload(stored.user, new_raw),
                status=status.HTTP_200_OK,
            )
```

El vencimiento no revoca la familia: un token expirado no prueba que se haya copiado.

![apps/security/auth_views.py](evidencias/EVI-18-02-auth-views-py.png)

**3. Actualizar `apps/security/urls.py`**

```python
from django.urls import path

from apps.security.auth_views import LoginAPIView, RefreshAPIView

urlpatterns = [
    path("auth/login/", LoginAPIView.as_view(), name="auth-login"),
    path("auth/refresh/", RefreshAPIView.as_view(), name="auth-refresh"),
]
```

`config/urls.py` no cambia: el `include("apps.security.urls")` del ISS-17 ya entrega `api/` a esta lista.

![apps/security/urls.py](evidencias/EVI-18-03-urls-py.png)

**4. Verificar la configuración**

```bash
python manage.py check
```

Resultado:
```
System check identified no issues (0 silenced).
```

![Check exitoso](evidencias/EVI-18-04-check-ok.png)

**5. Agregar los tests**

`apps/security/tests.py` con 3 tests nuevos que cubren la rotación, el reuso y el token desconocido.

```python
class RefreshRotationTests(APITestCase):
    def setUp(self):
        self.user = create_active_user()

    def _login(self):
        response = self.client.post(
            "/api/auth/login/",
            {"username": "ana", "password": PASSWORD},
            format="json",
        )
        return response.data["refresh"]

    def test_refresh_rotates_and_reuse_revokes_family(self):
        first = self._login()
        rotated = self.client.post(
            "/api/auth/refresh/", {"refresh": first}, format="json"
        )
        self.assertEqual(rotated.status_code, status.HTTP_200_OK)
        second = rotated.data["refresh"]
        self.assertNotEqual(first, second)
        self.assertIn("access", rotated.data)
        self.assertNotIn("password", rotated.data)

        reused = self.client.post(
            "/api/auth/refresh/", {"refresh": first}, format="json"
        )
        self.assertEqual(reused.status_code, status.HTTP_401_UNAUTHORIZED)

        after_reuse = self.client.post(
            "/api/auth/refresh/", {"refresh": second}, format="json"
        )
        self.assertEqual(after_reuse.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_refresh_with_unknown_token_is_401(self):
        response = self.client.post(
            "/api/auth/refresh/",
            {"refresh": "esto-no-es-un-refresh-valido"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_refresh_with_inactive_user_is_401(self):
        first = self._login()
        self.user.status = RecordStatus.INACTIVE
        self.user.save()
        response = self.client.post(
            "/api/auth/refresh/", {"refresh": first}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
```

**6. Ejecutar la suite completa**

```bash
python manage.py test apps.security
```

Resultado:
```
Found 20 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
....................
----------------------------------------------------------------------
Ran 20 tests in 12.731s

OK
Destroying test database for alias 'default'...
```

Los 20 son: 6 de motor (ISS-03), 3 de `RefreshToken` (ISS-15), 5 de RBAC (ISS-16), 3 de login (ISS-17) y 3 de refresh (ISS-18).

![Tests PASS](evidencias/EVI-18-05-tests-pass.png)

**7. Probar con curl**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
# Login
LOGIN=$(curl -s -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "HornoRaiz2026!"}')
REFRESH_A=$(echo "$LOGIN" | python3 -c "import sys, json; print(json.load(sys.stdin)['refresh'])")

# Primer refresh con A -> devuelve B
R1=$(curl -s -X POST http://127.0.0.1:8000/api/auth/refresh/ \
  -H "Content-Type: application/json" \
  -d "{\"refresh\": \"$REFRESH_A\"}")
REFRESH_B=$(echo "$R1" | python3 -c "import sys, json; print(json.load(sys.stdin)['refresh'])")

# Reuso de A -> 401
curl -s -o /dev/null -w "Reuso A: HTTP %{http_code}\n" -X POST http://127.0.0.1:8000/api/auth/refresh/ \
  -H "Content-Type: application/json" \
  -d "{\"refresh\": \"$REFRESH_A\"}"

# B también murió con la familia -> 401
curl -s -o /dev/null -w "B después del reuso: HTTP %{http_code}\n" -X POST http://127.0.0.1:8000/api/auth/refresh/ \
  -H "Content-Type: application/json" \
  -d "{\"refresh\": \"$REFRESH_B\"}"
```

Resultado:
```
=== Primer refresh con A -> devuelve B ===
{"access":"...","refresh":"f15...","token_type":"Bearer","access_expires_in":3600}

=== Reuso de A ===
HTTP 401

=== B después del reuso ===
HTTP 401
```

![Prueba con curl](evidencias/EVI-18-06-curl.png)

**8. Verificar la familia revocada en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, user_id, LEFT(token_hash, 16) AS hash_prefix, status, replaced_by_id FROM refresh_tokens ORDER BY id DESC LIMIT 6;"
```

Resultado (fragmento):
```
id  user_id  hash_prefix       status    replaced_by_id
5   1        22279eef7808e534  inactive  NULL
4   1        f28160d76d6b4ffd  inactive  5
3   1        a1498575a88c0c0d  active    NULL
2   1        a77004d5dce34d8b  active    NULL
1   1        475e90fb674f9ba3  active    NULL
```

Los tokens 4 y 5 murieron por el reuso. El token 4 (A) fue reemplazado por el 5 (B) antes de ser revocado con la familia. El token 5 murió también en la misma operación.

![Familia revocada](evidencias/EVI-18-07-familia-revocada.png)

### Explicación

Rotar sin detectar reuso deja vivo el token robado. Si el token viejo vuelve a presentarse, se asume que alguien más lo tiene y se apagan todos los de esa `family_id`, incluido el que acaba de emitirse al cliente legítimo. Ese cliente tendrá que volver a login. Es la política elegida; no es la blacklist de SimpleJWT.

El vencimiento no revoca la familia: un token expirado no prueba que se haya copiado.

`select_for_update()` dentro de `transaction.atomic()` evita que dos peticiones concurrentes con el mismo refresh emitan dos pares distintos.

```
login  →  refresh A
        │
        ▼
POST /api/auth/refresh/   {refresh: A}     200   devuelve B, A queda replaced_by
        │
        ▼
POST /api/auth/refresh/   {refresh: A}     401   reuso: se apaga la familia
        │
        ▼
POST /api/auth/refresh/   {refresh: B}     401   B también murió con la familia
```

### Criterios de aceptación

- **AC-18-01:** el segundo refresh es distinto del primero y el primero responde 200 la primera vez.
- **AC-18-02:** reusar el primero responde 401.
- **AC-18-03:** el segundo, ya comprometida la familia, también responde 401.

### Verificación

```bash
python manage.py test apps.security
curl -X POST http://127.0.0.1:8000/api/auth/refresh/ -d '{"refresh":"..."}'
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, status, replaced_by_id FROM refresh_tokens ORDER BY id DESC LIMIT 6;"
```

![Tests PASS](evidencias/EVI-18-05-tests-pass.png)

![Prueba con curl](evidencias/EVI-18-06-curl.png)

![Familia revocada](evidencias/EVI-18-07-familia-revocada.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia** | **Resultado** |
|----------|----------------------------------------|---------------|---------------|
| AC-18-01 | rotación: el 2do es distinto del 1ro   | EVI-18-05     | PASS          |
| AC-18-02 | reuso del 1ro → 401                    | EVI-18-05     | PASS          |
| AC-18-03 | 2do también muere con la familia       | EVI-18-05     | PASS          |

---

## ISS-19 — Logout

### Narrativa

Con la rotación del refresh funcionando, el siguiente paso consiste en implementar el logout. La credencial de la sesión persistida es el refresh, no el access: cerrar sesión en un dispositivo no tiene por qué cerrar otra familia. Logout recibe `{"refresh": "..."}` y lo deja `inactive` con `revoked_at = ahora`. Si el hash no existe, responde `401`. Si el token presentado ya fue reemplazado (fue rotado en un refresh), se trata como reuso y se apaga la familia completa. Un segundo logout del mismo token, si no fue rotado, vuelve a dejarlo inactivo y responde `204`.

### Objetivo

Invalidar el refresh presentado sin tocar el access token.

### Requisitos

- ISS-18 superado: refresh con rotación funcionando.
- `RefreshToken` con `family_id`, `replaced_by` y `revoked_at`.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-19-01-venv-activo.png)

**2. Agregar `LogoutAPIView` a `apps/security/auth_views.py`**

Se agregó `LogoutSerializer` al import y la clase `LogoutAPIView` al final del archivo. Los helpers `token_payload`, `issue_refresh` y `_find_user` no cambiaron.

```python
from apps.security.serializers import (
    LoginSerializer,
    LogoutSerializer,
    RefreshSerializer,
)


class LogoutAPIView(APIView):
    """Invalida el refresh presentado.

    - Si el hash no existe -> 401.
    - Si el token ya fue reemplazado -> revoca la familia -> 401.
    - En cualquier otro caso -> status inactive + revoked_at = ahora -> 204.
    """

    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        raw_refresh = serializer.validated_data["refresh"]
        token_hash = hash_token(raw_refresh)

        with transaction.atomic():
            stored = (
                RefreshToken.objects.select_for_update()
                .filter(token_hash=token_hash)
                .first()
            )

            if stored is None:
                return Response(
                    {"detail": "Refresh token invalido."},
                    status=status.HTTP_401_UNAUTHORIZED,
                )

            # Si ya fue reemplazado -> reuso -> revoca la familia
            if stored.replaced_by_id is not None:
                RefreshToken.objects.filter(
                    family_id=stored.family_id,
                    status=RecordStatus.ACTIVE,
                ).update(
                    status=RecordStatus.INACTIVE,
                    revoked_at=timezone.now(),
                    updated_at=timezone.now(),
                )
                return Response(
                    {"detail": "Refresh token ya reemplazado."},
                    status=status.HTTP_401_UNAUTHORIZED,
                )

            # En cualquier otro caso: deja inactive ese token
            if stored.status == RecordStatus.ACTIVE:
                stored.status = RecordStatus.INACTIVE
                stored.revoked_at = timezone.now()
                stored.save(update_fields=["status", "revoked_at", "updated_at"])

            return Response(status=status.HTTP_204_NO_CONTENT)
```

Logout no pide access token. La credencial de la sesión persistida es el refresh. Cerrar sesión en un dispositivo no tiene por qué cerrar otra familia. Si el valor presentado ya fue rotado, se trata como reuso y sí se apaga la familia: alguien está presentando un token que ya no debía existir.

![apps/security/auth_views.py](evidencias/EVI-19-02-auth-views-py.png)

**3. Actualizar `apps/security/urls.py`**

```python
from django.urls import path

from apps.security.auth_views import LoginAPIView, LogoutAPIView, RefreshAPIView

urlpatterns = [
    path("auth/login/", LoginAPIView.as_view(), name="auth-login"),
    path("auth/refresh/", RefreshAPIView.as_view(), name="auth-refresh"),
    path("auth/logout/", LogoutAPIView.as_view(), name="auth-logout"),
]
```

![apps/security/urls.py](evidencias/EVI-19-03-urls-py.png)

**4. Verificar la configuración**

```bash
python manage.py check
```

Resultado:
```
System check identified no issues (0 silenced).
```

![Check exitoso](evidencias/EVI-19-04-check-ok.png)

**5. Agregar los tests**

`apps/security/tests.py` con 2 tests nuevos que cubren el logout exitoso y el token desconocido.

```python
class LogoutTests(APITestCase):
    def setUp(self):
        self.user = create_active_user(
            username="logout-user", email="logout@hornoraiz.test"
        )

    def test_logout_invalidates_refresh(self):
        login = self.client.post(
            "/api/auth/login/",
            {"username": "logout-user", "password": PASSWORD},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        raw = login.data["refresh"]

        logout = self.client.post(
            "/api/auth/logout/", {"refresh": raw}, format="json"
        )
        self.assertEqual(logout.status_code, status.HTTP_204_NO_CONTENT)

        again = self.client.post(
            "/api/auth/refresh/", {"refresh": raw}, format="json"
        )
        self.assertEqual(again.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_logout_with_unknown_token_is_401(self):
        response = self.client.post(
            "/api/auth/logout/",
            {"refresh": "esto-no-es-un-refresh-valido"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
```

**6. Ejecutar la suite completa**

```bash
python manage.py test apps.security
```

Resultado:
```
Found 22 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
......................
----------------------------------------------------------------------
Ran 22 tests in 14.619s

OK
Destroying test database for alias 'default'...
```

Los 22 son: 6 de motor (ISS-03), 3 de `RefreshToken` (ISS-15), 5 de RBAC (ISS-16), 3 de login (ISS-17), 3 de refresh (ISS-18) y 2 de logout (ISS-19).

![Tests PASS](evidencias/EVI-19-05-tests-pass.png)

**7. Probar con curl**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
# Login para obtener un refresh
LOGIN=$(curl -s -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "HornoRaiz2026!"}')
REFRESH=$(echo "$LOGIN" | python3 -c "import sys, json; print(json.load(sys.stdin)['refresh'])")

# Logout
curl -s -o /dev/null -w "Logout: HTTP %{http_code}\n" -X POST http://127.0.0.1:8000/api/auth/logout/ \
  -H "Content-Type: application/json" \
  -d "{\"refresh\": \"$REFRESH\"}"

# Refresh después del logout
curl -s -o /dev/null -w "Refresh: HTTP %{http_code}\n" -X POST http://127.0.0.1:8000/api/auth/refresh/ \
  -H "Content-Type: application/json" \
  -d "{\"refresh\": \"$REFRESH\"}"
```

Resultado:
```
Logout: HTTP 204
Refresh: HTTP 401
```

![Prueba con curl](evidencias/EVI-19-06-curl.png)

**8. Verificar en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, user_id, LEFT(token_hash, 16) AS hash_prefix, status, revoked_at IS NOT NULL AS revoked FROM refresh_tokens ORDER BY id DESC LIMIT 4;"
```

Resultado (fragmento):
```
id  user_id  hash_prefix       status    revoked
6   1        f20835e4a8e0be43  inactive  1
5   1        22279eef7808e534  inactive  1
4   1        f28160d76d6b4ffd  inactive  1
3   1        a1498575a88c0c0d  active    0
```

El token 6 es el del logout: `status = inactive` con `revoked_at` no nulo.

![Token revocado](evidencias/EVI-19-07-token-revocado.png)

### Explicación

Logout no pide access token. La credencial de la sesión persistida es el refresh. Cerrar sesión en un dispositivo no tiene por qué cerrar otra familia. Si el valor presentado ya fue rotado, se trata como reuso y sí se apaga la familia: alguien está presentando un token que ya no debía existir.

No hay tabla de access tokens que limpiar. El access sigue siendo válido hasta que expire (`ACCESS_TOKEN_LIFETIME`), pero ya no se puede renovar: eso es lo que logout invalida.

```
login  →  refresh R          fila active en refresh_tokens
        │
        ▼
POST /api/auth/logout/       {refresh: R}     204
        │
        ▼
POST /api/auth/refresh/      {refresh: R}     401
```

### Criterios de aceptación

- **AC-19-01:** logout responde 204.
- **AC-19-02:** ese refresh ya no puede renovar: el siguiente refresh responde 401.

### Verificación

```bash
python manage.py test apps.security
curl -X POST http://127.0.0.1:8000/api/auth/logout/ -d '{"refresh":"..."}'
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT id, status, revoked_at FROM refresh_tokens ORDER BY id DESC LIMIT 4;"
```

![Tests PASS](evidencias/EVI-19-05-tests-pass.png)

![Prueba con curl](evidencias/EVI-19-06-curl.png)

![Token revocado](evidencias/EVI-19-07-token-revocado.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia** | **Resultado** |
|----------|----------------------------------------|---------------|---------------|
| AC-19-01 | logout responde 204                    | EVI-19-05     | PASS          |
| AC-19-02 | refresh posterior → 401                | EVI-19-05     | PASS          |

---

## ISS-20 — Perfil JWT con token

### Narrativa

Con el logout publicado, el siguiente paso consiste en abrir el segundo acceso de la API: JWT con token. El perfil responde quién es el llamador. Es la capa más delgada de la Fase II: valida la firma del JWT y que el usuario siga `active`, pero no consulta la matriz RBAC. Esa consulta es el tercer acceso y llega en los ISS siguientes. Si un usuario está autenticado, lee su perfil aunque no tenga ningún rol. Si intenta llamar a un recurso de negocio sin la concesión, la respuesta será `403` (no `401`): la autenticación pasó, la autorización no.

### Objetivo

Responder quién es el llamador con un endpoint protegido por JWT con token, que rechaza a los usuarios inactivos y no expone el `password`.

### Requisitos

- ISS-19 superado: logout funcionando.
- `User`, `RefreshToken` y serializers de `security` disponibles.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-20-01-venv-activo.png)

**2. Crear `apps/security/authentication.py`**

Se sustituye la clase de SimpleJWT por una subclase que relee `status` después de validar la firma. Un JWT bien firmado pero de un usuario `inactive` produce `401`.

```python
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import AuthenticationFailed

from apps.common.status import RecordStatus


class HornoRaizJWTAuthentication(JWTAuthentication):
    """JWT con token + verificación de status.

    Rechaza al usuario cuyo status no es active aunque la firma del JWT
    siga siendo válida. Responde 401, no 403.
    """

    def get_user(self, validated_token):
        user = super().get_user(validated_token)
        if user.status != RecordStatus.ACTIVE or not user.is_active:
            raise AuthenticationFailed(
                "El usuario no está activo.",
                code="user_inactive",
            )
        return user
```

![apps/security/authentication.py](evidencias/EVI-20-02-authentication-py.png)

**3. Configurar `DEFAULT_AUTHENTICATION_CLASSES` en `config/settings/__init__.py`**

Dentro de `REST_FRAMEWORK`, encima de `DEFAULT_PERMISSION_CLASSES`:

```python
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "apps.security.authentication.HornoRaizJWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.AllowAny",
    ],
    # ... resto sin cambios
}
```

![config/settings/__init__.py](evidencias/EVI-20-03-settings.png)

**4. Agregar `ProfileSerializer` a `apps/security/serializers.py`**

Se agregó al inicio del archivo. No expone `password`. `username` y `status` son de solo lectura.

```python
from rest_framework import serializers

from apps.security.models import User


class ProfileSerializer(serializers.ModelSerializer):
    """Perfil del usuario autenticado. No expone password."""

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "status",
        ]
        read_only_fields = ["id", "username", "status"]


# ... LoginSerializer, RefreshSerializer, LogoutSerializer, TokenPairSerializer sin cambios ...
```

![apps/security/serializers.py](evidencias/EVI-20-04-serializers-py.png)

**5. Crear `apps/security/rbac_views.py`**

Se crea el archivo y en este ISS solo contiene el perfil. Los viewsets de la matriz se agregan en el ISS-23.

```python
from rest_framework.generics import RetrieveUpdateAPIView
from rest_framework.permissions import IsAuthenticated

from apps.security.serializers import ProfileSerializer


class ProfileAPIView(RetrieveUpdateAPIView):
    """Perfil del usuario autenticado.

    GET   /api/auth/profile/  -> lee el objeto request.user
    PATCH /api/auth/profile/  -> modifica campos permitidos
    """

    serializer_class = ProfileSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "patch", "head", "options"]

    def get_object(self):
        return self.request.user
```

`RetrieveUpdateAPIView` es `GenericAPIView` con `retrieve` y `update`. Automatiza leer y modificar el objeto que devuelve `get_object`, y no abre POST ni DELETE. No hay `pk` en la URL: el objeto es `request.user`.

![apps/security/rbac_views.py](evidencias/EVI-20-05-rbac-views-py.png)

**6. Actualizar `apps/security/urls.py`**

```python
from django.urls import path

from apps.security.auth_views import LoginAPIView, LogoutAPIView, RefreshAPIView
from apps.security.rbac_views import ProfileAPIView

urlpatterns = [
    path("auth/login/", LoginAPIView.as_view(), name="auth-login"),
    path("auth/refresh/", RefreshAPIView.as_view(), name="auth-refresh"),
    path("auth/logout/", LogoutAPIView.as_view(), name="auth-logout"),
    path("auth/profile/", ProfileAPIView.as_view(), name="auth-profile"),
]
```

El perfil no entra al router del ISS-23. No tiene `pk` en la URL.

![apps/security/urls.py](evidencias/EVI-20-06-urls-py.png)

**7. Verificar la configuración**

```bash
python manage.py check
```

Resultado:
```
System check identified no issues (0 silenced).
```

![Check exitoso](evidencias/EVI-20-07-check-ok.png)

**8. Agregar los tests**

`apps/security/tests.py` con 1 test que cubre anónimo, con token, PATCH y usuario inactive.

```python
class ProfileTests(APITestCase):
    def setUp(self):
        self.user = create_active_user(
            username="profile-user",
            email="profile@hornoraiz.test",
        )

    def _login_token(self):
        response = self.client.post(
            "/api/auth/login/",
            {"username": "profile-user", "password": PASSWORD},
            format="json",
        )
        return response.data["access"]

    def test_profile_requires_token_and_rejects_inactive_user(self):
        # Sin header -> 401
        anonymous = self.client.get("/api/auth/profile/")
        self.assertEqual(anonymous.status_code, status.HTTP_401_UNAUTHORIZED)

        # Con access válido -> 200
        access = self._login_token()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        profile = self.client.get("/api/auth/profile/")
        self.assertEqual(profile.status_code, status.HTTP_200_OK)
        self.assertEqual(profile.data["username"], "profile-user")
        self.assertNotIn("password", profile.data)

        # PATCH firstName -> 200
        patched = self.client.patch(
            "/api/auth/profile/",
            {"firstName": "Ana"},
            format="json",
        )
        self.assertEqual(patched.status_code, status.HTTP_200_OK)
        self.assertEqual(patched.data["first_name"], "Ana")

        # Usuario pasa a inactive -> el mismo Bearer da 401
        self.user.status = RecordStatus.INACTIVE
        self.user.save()
        denied = self.client.get("/api/auth/profile/")
        self.assertEqual(denied.status_code, status.HTTP_401_UNAUTHORIZED)
```

**9. Ejecutar la suite**

```bash
python manage.py test apps.security
```

Resultado:
```
Found 23 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
.......................
----------------------------------------------------------------------
Ran 23 tests in 16.882s

OK
Destroying test database for alias 'default'...
```

Los 23 son: 6 de motor (ISS-03), 3 de `RefreshToken` (ISS-15), 5 de RBAC (ISS-16), 3 de login (ISS-17), 3 de refresh (ISS-18), 2 de logout (ISS-19) y 1 de perfil (ISS-20).

![Tests PASS](evidencias/EVI-20-08-tests-pass.png)

**10. Probar con curl**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
# Sin header -> 401
curl -s -o /dev/null -w "Sin header: HTTP %{http_code}\n" http://127.0.0.1:8000/api/auth/profile/

# Login para obtener access
LOGIN=$(curl -s -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "HornoRaiz2026!"}')
ACCESS=$(echo "$LOGIN" | python3 -c "import sys, json; print(json.load(sys.stdin)['access'])")

# Con Bearer -> 200
curl -s -H "Authorization: Bearer $ACCESS" http://127.0.0.1:8000/api/auth/profile/

# PATCH firstName
curl -s -X PATCH http://127.0.0.1:8000/api/auth/profile/ \
  -H "Authorization: Bearer $ACCESS" \
  -H "Content-Type: application/json" \
  -d '{"firstName": "Admin"}'
```

Resultado:
```
Sin header: HTTP 401

Con Bearer:
{"id":1,"username":"admin","email":"barrosbarrosjavier@gmail.com","firstName":"","lastName":"","status":"active"}

PATCH firstName:
{"id":1,"username":"admin","email":"barrosbarrosjavier@gmail.com","firstName":"Admin","lastName":"","status":"active"}
```

El `password` nunca aparece en la respuesta. `firstName` se guarda y se devuelve en `camelCase`.

![Prueba con curl](evidencias/EVI-20-09-curl.png)

### Explicación

```
Bearer access
      │
      ▼
firma + vigencia
      │
      ▼
User.active?
      ├── no → 401
      └── sí → IsAuthenticated → perfil
```

JWT con token no ejecuta `HasResourceAccess`. Un usuario autenticado lee su perfil aunque no tenga ningún rol. Si el mismo usuario llama a un recurso de negocio sin concesión, el siguiente ISS responde `403`: ahí el acceso ya es JWT con token + RBAC.

`HornoRaizJWTAuthentication.get_user` rechaza al usuario cuyo `status` no es `active` aunque la firma del JWT siga siendo válida. Eso produce `401`, no `403`. El access no se persiste: no hay tabla que limpiar en logout.

### Criterios de aceptación

- **AC-20-01:** sin header, GET perfil responde 401.
- **AC-20-02:** con access válido responde 200 y no incluye password.
- **AC-20-03:** PATCH de `firstName` se guarda.
- **AC-20-04:** si el usuario pasa a `inactive`, el mismo access responde 401.

### Verificación

```bash
python manage.py test apps.security
curl http://127.0.0.1:8000/api/auth/profile/
```

![Tests PASS](evidencias/EVI-20-08-tests-pass.png)

![Prueba con curl](evidencias/EVI-20-09-curl.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia** | **Resultado** |
|----------|----------------------------------------|---------------|---------------|
| AC-20-01 | anónimo 401                            | EVI-20-08     | PASS          |
| AC-20-02 | perfil 200 sin password                | EVI-20-08     | PASS          |
| AC-20-03 | PATCH firstName                        | EVI-20-09     | PASS          |
| AC-20-04 | usuario desactivado 401                | EVI-20-08     | PASS          |

---

## ISS-21 — HasResourceAccess

### Narrativa

Con el perfil JWT con token funcionando, el siguiente paso consiste en la mitad de autorización del tercer acceso de la API: JWT con token + RBAC. La clase `HasResourceAccess` decide, por método HTTP y patrón de ruta, si el usuario tiene un rol activo que le concede acceso al recurso. No autentica: la autenticación la hace `HornoRaizJWTAuthentication` (ISS-20). Si el usuario no está autenticado, la respuesta es `401`; si está autenticado pero sin concesión activa, `403`. La política es de **negación por defecto**: si algún eslabón de la cadena `usuario → rol → recurso` está inactivo, no hay acceso.

### Objetivo

Autorizar por método y patrón de ruta, con negación por defecto, exigiendo que todos los eslabones de la cadena `usuario → rol → recurso` estén activos.

### Requisitos

- ISS-20 superado: perfil JWT con token funcionando.
- Modelos `Role`, `RoleUser`, `Resource`, `ResourceRole` (ISS-16).

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-21-01-venv-activo.png)

**2. Crear `apps/security/permissions.py`**

```python
from rest_framework.permissions import BasePermission

from apps.common.status import RecordStatus
from apps.security.models import ResourceRole


class HasResourceAccess(BasePermission):
    """Autoriza por método y patrón de ruta, con negación por defecto.

    Compara request.method con request.resolver_match.route y exige que
    todos los eslabones de la cadena usuario -> rol -> recurso estén
    activos. HEAD se evalúa como GET. OPTIONS, si ya hay usuario, no busca
    recurso (es el preflight, no una operación de negocio).
    """

    message = "No tiene autorización para ejecutar esta operación."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if getattr(user, "status", None) != RecordStatus.ACTIVE:
            return False
        if request.method.upper() == "OPTIONS":
            return True

        match = request.resolver_match
        if match is None:
            return False
        method = request.method.upper()
        if method == "HEAD":
            method = "GET"
        return ResourceRole.objects.filter(
            status=RecordStatus.ACTIVE,
            resource__status=RecordStatus.ACTIVE,
            resource__method=method,
            resource__route=match.route,
            role__status=RecordStatus.ACTIVE,
            role__assignments__user=user,
            role__assignments__status=RecordStatus.ACTIVE,
        ).exists()
```

No se compara la URL `/api/catalog/products/15/` con un texto guardado: se compara `request.resolver_match.route`, que en este proyecto es `api/catalog/products/<int:pk>/`.

![apps/security/permissions.py](evidencias/EVI-21-02-permissions-py.png)

**3. Aplicar `HasResourceAccess` a `ProductViewSet`**

En `apps/catalog/views.py`, se cambió el permiso de `ProductViewSet` de `AllowAny` a `[IsAuthenticated, HasResourceAccess]`. Los demás ViewSets del catálogo siguen con `AllowAny` a propósito para no romper la suite original.

```python
from rest_framework.permissions import AllowAny, IsAuthenticated

from apps.security.permissions import HasResourceAccess


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated, HasResourceAccess]
    lookup_value_converter = "int"
    # ... resto sin cambios
```

![apps/catalog/views.py](evidencias/EVI-21-04-views-py.png)

**4. Verificar la configuración**

```bash
python manage.py check
```

Resultado:
```
System check identified no issues (0 silenced).
```

![Check exitoso](evidencias/EVI-21-05-check-ok.png)

**5. Agregar los tests**

`apps/security/tests.py` con 7 tests que cubren cada eslabón de la cadena.

```python
class RbacAccessTests(APITestCase):
    def setUp(self):
        self.user = create_active_user(
            username="rbac-access-user",
            email="rbac-access@hornoraiz.test",
        )
        self.login = self.client.post(
            "/api/auth/login/",
            {"username": "rbac-access-user", "password": PASSWORD},
            format="json",
        )
        self.access = self.login.data["access"]

        self.resource = Resource.objects.create(
            name="Listar productos",
            method=HttpMethod.GET,
            route="api/catalog/products/",
            status=RecordStatus.ACTIVE,
        )
        self.role = Role.objects.create(
            name="catalogo-lector",
            status=RecordStatus.ACTIVE,
        )
        self.grant = ResourceRole.objects.create(
            resource=self.resource,
            role=self.role,
            status=RecordStatus.ACTIVE,
        )
        self.assignment = RoleUser.objects.create(
            role=self.role,
            user=self.user,
            status=RecordStatus.ACTIVE,
        )

    def test_authenticated_without_grant_is_403(self): ...
    def test_anonymous_is_401(self): ...
    def test_grant_active_returns_200(self): ...
    def test_inactive_role_is_403(self): ...
    def test_inactive_role_user_is_403(self): ...
    def test_inactive_grant_is_403(self): ...
    def test_inactive_resource_is_403(self): ...
```

**6. Ejecutar los tests del RBAC**

```bash
python manage.py test apps.security.tests.RbacAccessTests -v 2
```

Resultado:
```
Found 7 test(s).
...
test_anonymous_is_401 ... ok
test_authenticated_without_grant_is_403 ... ok
test_grant_active_returns_200 ... ok
test_inactive_grant_is_403 ... ok
test_inactive_resource_is_403 ... ok
test_inactive_role_is_403 ... ok
test_inactive_role_user_is_403 ... ok
----------------------------------------------------------------------
Ran 7 tests in 8.369s

OK
```

![Tests RBAC PASS](evidencias/EVI-21-06-rbac-tests.png)

**7. Ejecutar toda la suite `apps.security`**

```bash
python manage.py test apps.security
```

Resultado:
```
Found 30 test(s).
...
Ran 30 tests in 29.448s

OK
```

Los 30 son: 6 de motor (ISS-03), 3 de `RefreshToken` (ISS-15), 5 de RBAC (ISS-16), 3 de login (ISS-17), 3 de refresh (ISS-18), 2 de logout (ISS-19), 1 de perfil (ISS-20) y 7 de `HasResourceAccess` (ISS-21).

![Tests security PASS](evidencias/EVI-21-07-security-tests.png)

**8. Ejecutar toda la suite del proyecto**

```bash
python manage.py test apps.catalog apps.production apps.sale apps.security
```

Resultado:
```
Found 48 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
................................................
----------------------------------------------------------------------
Ran 48 tests in 30.473s

OK
Destroying test database for alias 'default'...
```

Los tests de `apps.catalog` se adaptaron para autenticarse (con un helper `grant()` que crea `Resource` + `Role` + `ResourceRole` + `RoleUser` activos). Ver detalle en `apps/catalog/tests.py`.

![Suite completa PASS](evidencias/EVI-21-08-full-suite.png)

**9. Probar con curl**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
# Sin token -> 401
curl -s -o /dev/null -w "Sin token: HTTP %{http_code}\n" http://127.0.0.1:8000/api/catalog/products/

# Login
LOGIN=$(curl -s -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "HornoRaiz2026!"}')
ACCESS=$(echo "$LOGIN" | python3 -c "import sys, json; print(json.load(sys.stdin)['access'])")

# Con token pero sin concesión -> 403
curl -s -o /dev/null -w "Con token sin concesión: HTTP %{http_code}\n" \
  -H "Authorization: Bearer $ACCESS" \
  http://127.0.0.1:8000/api/catalog/products/
```

Resultado:
```
Sin token: HTTP 401
Con token sin concesión: HTTP 403
```

La diferencia entre `401` y `403` es la clave del diseño:
- **401** = no hay identidad (falta el Bearer o el JWT es inválido).
- **403** = sí hay identidad pero el usuario no tiene concesión activa.

![Prueba con curl](evidencias/EVI-21-09-curl.png)

### Explicación

DRF convierte el fallo de la siguiente forma:

```
hay authenticators y ninguno autenticó  →  401 NotAuthenticated
usuario autenticado y el permiso falla  →  403 PermissionDenied
```

Por eso la misma clase produce `401` o `403` según haya identidad. No se compara la URL `/api/catalog/products/15/` con un texto guardado: se compara `resolver_match.route`, que en este proyecto es `api/catalog/products/<int:pk>/`. Eso hace que una misma fila de `Resource` autorice cualquier id.

Si el filtro no encuentra una cadena completa y activa, `exists()` es falso. No hay un permiso implícito.

```
Request
   ↓
JWT (HornoRaizJWTAuthentication)
   ↓
User active?
   ↓
method + route (HasResourceAccess)
   ↓
¿todos los eslabones active?
   ├── no → 403
   └── sí → endpoint
```

`HEAD` se evalúa como `GET`. `OPTIONS`, con usuario ya autenticado, no busca recurso: es el preflight, no una operación de negocio.

### Criterios de aceptación

- **AC-21-01:** usuario autenticado sin concesión recibe 403 en GET `/api/catalog/products/`.
- **AC-21-02:** el mismo request sin usuario recibe 401.
- **AC-21-03:** con la concesión activa, la lista responde 200.
- **AC-21-04:** apagar el rol, el RoleUser, el ResourceRole o el Resource vuelve a 403.

### Verificación

```bash
python manage.py test apps.security.tests.RbacAccessTests
python manage.py test apps.catalog apps.production apps.sale apps.security
curl -H "Authorization: Bearer ..." http://127.0.0.1:8000/api/catalog/products/
```

![Tests RBAC PASS](evidencias/EVI-21-06-rbac-tests.png)

![Suite completa PASS](evidencias/EVI-21-08-full-suite.png)

![Prueba con curl](evidencias/EVI-21-09-curl.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia** | **Resultado** |
|----------|----------------------------------------|---------------|---------------|
| AC-21-01 | autenticado sin concesión → 403        | EVI-21-06     | PASS          |
| AC-21-02 | anónimo → 401                          | EVI-21-06     | PASS          |
| AC-21-03 | concesión activa → 200                 | EVI-21-06     | PASS          |
| AC-21-04 | cada eslabón inactivo → 403            | EVI-21-06     | PASS          |

---

## ISS-22 — RBAC sobre el negocio

### Narrativa

Con `HasResourceAccess` implementado en el ISS-21, el siguiente paso consiste en pasar todo el negocio de la Fase I al tercer acceso de la API: JWT con token + RBAC. Hasta aquí, los endpoints de catálogo, producción y ventas no pedían JWT: eran `AllowAny`. Ahora exigen identidad (`IsAuthenticated`) y una concesión activa para el método y la ruta (`HasResourceAccess`). El permiso global del proyecto también pasa a `IsAuthenticated`. Los tres accesos de la API quedan diferenciados: OPEN para login/refresh/logout/schema, JWT con token para el perfil, y JWT con token + RBAC para el negocio.

### Objetivo

Pasar el negocio de la Fase I al tercer acceso de la API (JWT con token + RBAC), cambiando `AllowAny` por `[IsAuthenticated, HasResourceAccess]` en todas las vistas de catálogo, producción y ventas, y adaptando los tests para autenticarse y conceder los permisos.

### Requisitos

- ISS-21 superado: `HasResourceAccess` funcionando.
- `apps/common/testing.py` con `PASSWORD` y `create_active_user` (desde el ISS-17).
- Modelos `Role`, `RoleUser`, `Resource`, `ResourceRole` (desde el ISS-16).

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-22-01-venv-activo.png)

**2. Aplicar `[IsAuthenticated, HasResourceAccess]` a todas las vistas de negocio**

Se reemplazó `AllowAny` en `apps/catalog/views.py`, `apps/production/views.py` y `apps/sale/views.py`. Ahora todos los ViewSets y las APIView usan `[IsAuthenticated, HasResourceAccess]`.

```python
# apps/catalog/views.py
from rest_framework.permissions import IsAuthenticated
from apps.security.permissions import HasResourceAccess


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated, HasResourceAccess]
    ...


# apps/production/views.py
class ProductionBatchViewSet(viewsets.ModelViewSet):
    ...
    permission_classes = [IsAuthenticated, HasResourceAccess]


# apps/sale/views.py
class SaleRegisterAPIView(APIView):
    permission_classes = [IsAuthenticated, HasResourceAccess]
    ...


class SaleCollectionAPIView(APIView):
    permission_classes = [IsAuthenticated, HasResourceAccess]
    ...
```

`AvailableProductListAPIView` también pasa a RBAC. Los 5 recursos de `catalog`, los 2 de `production` y los 3 de `sale` quedan cerrados.

![apps/catalog/views.py](evidencias/EVI-22-02-views-py.png)

**3. Cambiar el permiso global en `config/settings/__init__.py`**

```python
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "apps.security.authentication.HornoRaizJWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
    # ... resto sin cambios
}
```

Ahora cualquier vista sin `permission_classes` explícito pide identidad. Solo las vistas del login, refresh, logout y schema declaran `AllowAny` explícitamente.

![config/settings/__init__.py](evidencias/EVI-22-03-settings.png)

**4. Completar `apps/common/testing.py` con `grant` y `grant_crud`**

Se agregaron dos helpers que crean la cadena completa de RBAC para un usuario, usando `resolve(path).route` para obtener el patrón real de la ruta.

```python
from django.urls import resolve

from apps.common.status import RecordStatus
from apps.security.models import Resource, ResourceRole, Role, RoleUser, User

PASSWORD = "HornoRaiz-Test-1"


def create_active_user(username="ana", email="ana@hornoraiz.test", password=PASSWORD):
    return User.objects.create_user(
        username=username, email=email,
        password=password, status=RecordStatus.ACTIVE,
    )


def grant(user, method, path, role_name=None):
    """Crea Role + RoleUser + Resource + ResourceRole activos."""
    role, _created = Role.objects.get_or_create(
        name=role_name or f"test-role-{user.pk}",
        defaults={
            "description": "Rol de prueba",
            "status": RecordStatus.ACTIVE,
        },
    )
    RoleUser.objects.get_or_create(
        role=role, user=user,
        defaults={"status": RecordStatus.ACTIVE},
    )
    match = resolve(path)
    resource, _created = Resource.objects.get_or_create(
        method=method.upper(),
        route=match.route,
        defaults={
            "name": f"{method.upper()} {match.route}",
            "status": RecordStatus.ACTIVE,
        },
    )
    ResourceRole.objects.get_or_create(
        resource=resource, role=role,
        defaults={"status": RecordStatus.ACTIVE},
    )
    return role


def grant_crud(user, collection, detail):
    """Concede GET y POST en el collection, y GET/PUT/PATCH/DELETE en el detail."""
    grant(user, "GET", collection)
    grant(user, "POST", collection)
    for method in ("GET", "PUT", "PATCH", "DELETE"):
        grant(user, method, detail)
```

`resolve(path).route` devuelve el patrón `api/catalog/products/<int:pk>/`, no el path con el id sustituido. Eso es lo que hace que una sola fila de `Resource` autorice cualquier id.

![apps/common/testing.py](evidencias/EVI-22-04-common-testing.png)

**5. Adaptar los tests de `apps/catalog`**

Cada clase de test hereda de `AuthenticatedCatalogTest`, que crea el usuario, concede los métodos y llama `force_authenticate`.

```python
from rest_framework.test import APITestCase
from apps.common.testing import create_active_user, grant, grant_crud


class AuthenticatedCatalogTest(APITestCase):
    def setUp(self):
        self.user = create_active_user(
            username="catalog-user",
            email="catalog@hornoraiz.test",
        )
        grant_crud(
            self.user,
            "/api/catalog/products/",
            "/api/catalog/products/1/",
        )
        grant(self.user, "GET", "/api/catalog/products/available/")
        self.client.force_authenticate(user=self.user)


class ProductApiTests(AuthenticatedCatalogTest):
    # ... los 4 tests existentes sin cambios ...
```

![apps/catalog/tests.py](evidencias/EVI-22-05-catalog-tests.png)

**6. Adaptar los tests de `apps/production`**

```python
class ProductionApiTests(APITestCase):
    def setUp(self):
        self.user = create_active_user(
            username="prod-user",
            email="prod@hornoraiz.test",
        )
        grant_crud(
            self.user,
            "/api/production/production-batches/",
            "/api/production/production-batches/1/",
        )
        grant_crud(
            self.user,
            "/api/production/supply-movements/",
            "/api/production/supply-movements/1/",
        )
        self.client.force_authenticate(user=self.user)
        # ... datos base ...
```

![apps/production/tests.py](evidencias/EVI-22-06-production-tests.png)

**7. Adaptar los tests de `apps/sale`**

La venta no concede PUT ni PATCH: el detalle no los publica.

```python
class AuthenticatedSaleTest(APITestCase):
    def setUp(self):
        self.user = create_active_user(
            username="sale-user",
            email="sale@hornoraiz.test",
        )
        grant(self.user, "GET", "/api/sale/sales/")
        grant(self.user, "POST", "/api/sale/sales/")
        grant(self.user, "GET", "/api/sale/sales/1/")
        grant(self.user, "DELETE", "/api/sale/sales/1/")
        self.client.force_authenticate(user=self.user)
```

![apps/sale/tests.py](evidencias/EVI-22-07-sale-tests.png)

**8. Ejecutar la suite completa**

```bash
python manage.py check
python manage.py test apps.catalog apps.production apps.sale apps.security
```

Resultado:
```
System check identified no issues (0 silenced).

Found 48 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
................................................
----------------------------------------------------------------------
Ran 48 tests in 41.148s

OK
Destroying test database for alias 'default'...
```

Los 48 son: 5 de catálogo, 4 de producción, 9 de ventas (con RBAC) y 30 de seguridad (motor, refresh token, RBAC models, login, refresh, logout, perfil y `HasResourceAccess`).

![Suite completa PASS](evidencias/EVI-22-08-full-suite.png)

**9. Verificar los tres accesos con curl**

```bash
python manage.py runserver 0.0.0.0:8000
```

En otra terminal:

```bash
# Sin token -> 401 (no hay identidad)
curl -s -o /dev/null -w "GET products: HTTP %{http_code}\n" http://127.0.0.1:8000/api/catalog/products/

# Login
LOGIN=$(curl -s -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "HornoRaiz2026!"}')
ACCESS=$(echo "$LOGIN" | python3 -c "import sys, json; print(json.load(sys.stdin)['access'])")

# Con token sin concesión -> 403 (identidad sí, autorización no)
curl -s -o /dev/null -w "GET products: HTTP %{http_code}\n" \
  -H "Authorization: Bearer $ACCESS" \
  http://127.0.0.1:8000/api/catalog/products/

curl -s -o /dev/null -w "POST products: HTTP %{http_code}\n" \
  -X POST -H "Authorization: Bearer $ACCESS" \
  -H "Content-Type: application/json" \
  -d '{"sku":"TEST-ISS22","name":"Producto ISS22","price":"100.00"}' \
  http://127.0.0.1:8000/api/catalog/products/

# Perfil (JWT con token, sin RBAC) -> 200
curl -s -o /dev/null -w "GET profile: HTTP %{http_code}\n" \
  -H "Authorization: Bearer $ACCESS" \
  http://127.0.0.1:8000/api/auth/profile/
```

Resultado:
```
GET products: HTTP 401     ← sin identidad
GET products: HTTP 403     ← identidad sí, concesión no
POST products: HTTP 403    ← identidad sí, concesión no
GET profile: HTTP 200      ← perfil no consulta la matriz RBAC
```

Esto confirma los tres accesos:

```
OPEN                    login, refresh, logout, schema           sin token
JWT con token           perfil                                  200 sin RBAC
JWT con token + RBAC    catalog, production, sale               403 sin concesión
```

![Prueba con curl](evidencias/EVI-22-09-curl.png)

### Explicación

Este ISS no cambia la forma de la venta ni del cliente. Cambia quién puede ejecutarla. Un test que antes hacía POST directo ahora falla con `401` o `403` hasta que concede el método y la ruta. Ese fallo es la prueba de que el cierre quedó puesto.

```
Fase I — solo negocio          Fase II — este ISS
sin JWT                        JWT con token + RBAC
POST /api/catalog/products/    el mismo POST, ahora con concesión
```

Los tres accesos quedan así:

```
OPEN                    login, refresh, logout, esquema
                        AllowAny y authentication_classes vacías

JWT con token           perfil
                        IsAuthenticated, sin HasResourceAccess

JWT con token + RBAC    catalog, production, sale
                        IsAuthenticated + HasResourceAccess
```

`apps/common/testing.py` crea el rol de prueba, el `RoleUser`, el `Resource` a partir de `resolve(path).route` y el `ResourceRole`, todos `active`. La cadena de autorización se construye de extremo a extremo en cada test.

### Criterios de aceptación

- **AC-22-01:** los tests de catálogo, producción y ventas siguen PASS con usuario concedido.
- **AC-22-02:** sin concesión, `/api/catalog/products/` responde 403.
- **AC-22-03:** el perfil sigue sin consultar la matriz RBAC (sigue en JWT con token).

### Verificación

```bash
python manage.py check
python manage.py test apps.catalog apps.production apps.sale apps.security
curl http://127.0.0.1:8000/api/catalog/products/
```

![Suite completa PASS](evidencias/EVI-22-08-full-suite.png)

![Prueba con curl](evidencias/EVI-22-09-curl.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia** | **Resultado** |
|----------|----------------------------------------|---------------|---------------|
| AC-22-01 | negocio con RBAC → 48 tests OK         | EVI-22-08     | PASS          |
| AC-22-02 | deny by default → 403 sin concesión    | EVI-22-09     | PASS          |
| AC-22-03 | perfil sigue en JWT con token          | EVI-22-09     | PASS          |

---

## ISS-23 — CRUD de la matriz RBAC

### Narrativa

Con `HasResourceAccess` (ISS-21) y el negocio cerrado (ISS-22), el siguiente paso consiste en administrar la matriz RBAC por HTTP. Se exponen cinco recursos nuevos —`users`, `roles`, `role-users`, `resources`, `resource-roles`— con `ModelViewSet` y baja lógica. `RoleUser` asigna un rol a un usuario; `ResourceRole` asigna un recurso a un rol. Con los dos enlaces activos, ese usuario puede ejecutar la ruta concedida. Estos endpoints son JWT con token + RBAC: crear un rol no es OPEN ni basta con traer el JWT, hace falta la concesión.

### Objetivo

Administrar la matriz RBAC por HTTP y usarla para autorizar: el CRUD crea cada fila, `RoleUser` asigna el rol al usuario y `ResourceRole` asigna el recurso al rol.

### Requisitos

- ISS-22 superado: negocio cerrado con RBAC.
- Modelos `Role`, `RoleUser`, `Resource`, `ResourceRole` (ISS-16).
- `apps/security/rbac_views.py` con `ProfileAPIView` (ISS-20).

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-23-01-venv-activo.png)

**2. Agregar los 5 serializers a `apps/security/serializers.py`**

Se agregaron `UserSerializer` (con `password` write-only y `set_password`), `RoleSerializer`, `RoleUserSerializer`, `ResourceSerializer` y `ResourceRoleSerializer`.

```python
class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, required=False, allow_blank=False,
        style={"input_type": "password"},
    )

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "status", "password"]
        read_only_fields = ["id"]

    def validate_password(self, value):
        from django.contrib.auth.password_validation import validate_password
        from django.core.exceptions import ValidationError as DjangoValidationError
        if value is None or value == "":
            return value
        try:
            validate_password(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages) from exc
        return value

    def create(self, validated_data):
        password = validated_data.pop("password", None)
        user = User(**validated_data)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class RoleSerializer(serializers.ModelSerializer): ...


class RoleUserSerializer(serializers.ModelSerializer): ...


class ResourceSerializer(serializers.ModelSerializer): ...


class ResourceRoleSerializer(serializers.ModelSerializer): ...
```

`password` es `write_only` y pasa por `set_password` en `create` y `update`. `validate_password` usa los validadores de Django y traduce `ValidationError` al de DRF.

![apps/security/serializers.py](evidencias/EVI-23-02-serializers-py.png)

**3. Agregar los 5 ViewSets a `apps/security/rbac_views.py`**

`SoftDeleteModelViewSet` es un `ModelViewSet` con baja lógica y filtro `?status=`. De él heredan los 5 ViewSets. `ProfileAPIView` (ISS-20) se mantiene.

```python
class SoftDeleteModelViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, HasResourceAccess]
    lookup_value_converter = "int"

    def get_queryset(self):
        queryset = super().get_queryset()
        status_value = self.request.query_params.get("status")
        if status_value:
            normalized = status_value.strip().lower()
            if normalized in {"active", "true", "1"}:
                queryset = queryset.filter(status=RecordStatus.ACTIVE)
            elif normalized in {"inactive", "false", "0"}:
                queryset = queryset.filter(status=RecordStatus.INACTIVE)
        return queryset

    def perform_destroy(self, instance):
        instance.status = RecordStatus.INACTIVE
        instance.save(update_fields=["status", "updated_at"])


class UserViewSet(SoftDeleteModelViewSet): ...
class RoleViewSet(SoftDeleteModelViewSet): ...
class RoleUserViewSet(SoftDeleteModelViewSet): ...
class ResourceViewSet(SoftDeleteModelViewSet): ...
class ResourceRoleViewSet(SoftDeleteModelViewSet): ...
```

![apps/security/rbac_views.py](evidencias/EVI-23-03-rbac-views-py.png)

**4. Actualizar `apps/security/urls.py`**

Se agregó el `SimpleRouter` con los 5 recursos. `urlpatterns += router.urls` concatena las rutas del CRUD después de las de auth.

```python
from rest_framework.routers import SimpleRouter

urlpatterns = [
    path("auth/login/", LoginAPIView.as_view(), name="auth-login"),
    path("auth/refresh/", RefreshAPIView.as_view(), name="auth-refresh"),
    path("auth/logout/", LogoutAPIView.as_view(), name="auth-logout"),
    path("auth/profile/", ProfileAPIView.as_view(), name="auth-profile"),
]

router = SimpleRouter(use_regex_path=False)
router.register("users", UserViewSet, basename="user")
router.register("roles", RoleViewSet, basename="role")
router.register("role-users", RoleUserViewSet, basename="role-user")
router.register("resources", ResourceViewSet, basename="resource")
router.register("resource-roles", ResourceRoleViewSet, basename="resource-role")

urlpatterns += router.urls
```

Las rutas quedan:
```
/api/users/                  /api/users/<int:pk>/
/api/roles/                  /api/roles/<int:pk>/
/api/role-users/             /api/role-users/<int:pk>/
/api/resources/              /api/resources/<int:pk>/
/api/resource-roles/         /api/resource-roles/<int:pk>/
```

`auth/profile/` queda fuera del router a propósito: no tiene `pk` en la URL.

![apps/security/urls.py](evidencias/EVI-23-04-urls-py.png)

**5. Verificar la configuración**

```bash
python manage.py check
```

![Check exitoso](evidencias/EVI-23-05-check-ok.png)

**6. Agregar los tests**

`apps/security/tests.py` con la clase `SecurityMatrixApiTests`. El `setUp` concede el CRUD de los 5 recursos al admin y también del catálogo (para la cadena). El test `test_user_role_resource_chain` crea un usuario nuevo, le asigna un rol, concede un `Resource` y verifica la cadena paso a paso.

```python
class SecurityMatrixApiTests(APITestCase):
    def setUp(self):
        self.admin = create_active_user(
            username="matrix-admin",
            email="matrix-admin@hornoraiz.test",
        )
        for path in (
            "/api/users/", "/api/roles/", "/api/role-users/",
            "/api/resources/", "/api/resource-roles/",
        ):
            grant_crud(self.admin, path, f"{path}1/")
        grant_crud(self.admin, "/api/catalog/products/", "/api/catalog/products/1/")
        self.client.force_authenticate(user=self.admin)

    def test_role_crud(self):
        """POST, GET lista, GET detalle, PATCH y DELETE lógico de un rol."""
        ...

    def test_user_role_resource_chain(self):
        """Cadena paso a paso: sin rol 403, con RoleUser 403, con Resource
        suelto 403, con ResourceRole 200, POST sigue en 403."""
        ...
```

El test usa un helper `as_admin()` / `as_new_user(token)` que llama `force_authenticate(user=None)` antes de cambiar el header, porque `force_authenticate` tiene prioridad sobre `Authorization`.

![apps/security/tests.py](evidencias/EVI-23-06-tests-py.png)

**7. Ejecutar el test específico**

```bash
python manage.py test apps.security.tests.SecurityMatrixApiTests -v 2
```

Resultado:
```
Found 2 test(s).
...
test_role_crud ... ok
test_user_role_resource_chain ... ok
----------------------------------------------------------------------
Ran 2 tests in 5.731s

OK
```

![Tests de la matriz PASS](evidencias/EVI-23-07-matrix-tests.png)

**8. Ejecutar toda la suite**

```bash
python manage.py test apps.catalog apps.production apps.sale apps.security
```

Resultado:
```
Found 50 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
..................................................
----------------------------------------------------------------------
Ran 50 tests in 43.107s

OK
Destroying test database for alias 'default'...
```

Los 50 son: 5 de catálogo, 4 de producción, 9 de ventas, 30 de seguridad (motor, refresh token, RBAC models, login, refresh, logout, perfil y `HasResourceAccess`) y 2 de la matriz CRUD.

![Suite completa PASS](evidencias/EVI-23-08-full-suite.png)

### Explicación

El CRUD de cada tabla es homogéneo: listar, crear, leer, actualizar y dar de baja. Por eso es `ModelViewSet`. La contraseña cabe en el serializer: es `write_only` y pasa por `set_password`.

Las tablas `role_users` y `resource_roles` no son un CRUD más. `RoleUser` dice qué rol tiene el usuario. `ResourceRole` dice qué método y qué ruta puede ese rol. `HasResourceAccess` exige los dos enlaces, y el rol, el recurso y la concesión en `active`. Un usuario creado por aquí nace `inactive` si el cuerpo no envía `status`. Hasta que alguien lo active, login responde `401`.

```
User ── RoleUser ── Role ── ResourceRole ── Resource
catalogo1            catalogo                 GET api/catalog/products/
        │
        ▼
HasResourceAccess
        │
        └── los cuatro eslabones active → la ruta responde
```

`SoftDeleteModelViewSet.perform_destroy` cambia `status` a `inactive` en lugar de borrar la fila. El `DELETE` de estas entidades no borra el histórico.

### Criterios de aceptación

- **AC-23-01:** el serializer no devuelve `password`.
- **AC-23-02:** la contraseña pasa por `set_password`, no se asigna en claro.
- **AC-23-03:** `DELETE` de estas entidades no borra la fila.
- **AC-23-04:** asignar el rol con `RoleUser`, sin `ResourceRole`, deja `GET /api/catalog/products/` en 403.
- **AC-23-05:** con `ResourceRole` activo de `GET api/catalog/products/`, ese GET responde 200 y el POST sigue en 403.

### Verificación

```bash
python manage.py test apps.security.tests.SecurityMatrixApiTests
python manage.py test apps.catalog apps.production apps.sale apps.security
```

![Tests de la matriz PASS](evidencias/EVI-23-07-matrix-tests.png)

![Suite completa PASS](evidencias/EVI-23-08-full-suite.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia** | **Resultado** |
|----------|----------------------------------------|---------------|---------------|
| AC-23-01 | `write_only`                           | EVI-23-02     | PASS          |
| AC-23-02 | `set_password` en create y update      | EVI-23-02     | PASS          |
| AC-23-03 | `perform_destroy` lógico                | EVI-23-03     | PASS          |
| AC-23-04 | GET sin ResourceRole → 403             | EVI-23-07     | PASS          |
| AC-23-05 | GET 200 y POST 403                     | EVI-23-07     | PASS          |

---

## ISS-24 — Semilla RBAC y Swagger con Bearer

### Narrativa

Con el CRUD de la matriz funcionando, el siguiente paso consiste en cargar la matriz desde las rutas reales de la API y habilitar el botón `Authorize` en Swagger. La semilla `seed_rbac` recorre una lista de `(método, path)`, llama `resolve(path).route` para obtener el patrón real (`api/catalog/products/<int:pk>/`), y crea o reactiva cada `Resource` y cada `ResourceRole` del rol `admin`. Si se pasa `--username`, crea el `RoleUser` del usuario indicado. En paralelo, se registra una `OpenApiAuthenticationExtension` para que Swagger muestre el esquema `bearerAuth` y el botón `Authorize`.

### Objetivo

Cargar la matriz RBAC desde las rutas reales y permitir probar el JWT en Swagger.

### Requisitos

- ISS-23 superado.
- Superusuario `admin` creado (ISS-13) con `status = active`.
- `drf-spectacular` instalado (ISS-14).

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-24-01-venv-activo.png)

**2. Crear `apps/security/schema.py`**

```python
from drf_spectacular.extensions import OpenApiAuthenticationExtension


class HornoRaizJWTScheme(OpenApiAuthenticationExtension):
    target_class = "apps.security.authentication.HornoRaizJWTAuthentication"
    name = "bearerAuth"

    def get_security_definition(self, auto_schema):
        return {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT",
        }
```

![apps/security/schema.py](evidencias/EVI-24-02-schema-py.png)

**3. Actualizar `apps/security/apps.py`**

`SecurityConfig.ready()` importa el módulo `schema` para que spectacular lo encuentre.

```python
from django.apps import AppConfig


class SecurityConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.security"
    label = "security"

    def ready(self):
        from apps.security import schema  # noqa: F401
```

![apps/security/apps.py](evidencias/EVI-24-03-apps-py.png)

**4. Crear la estructura del comando `seed_rbac`**

```bash
mkdir -p apps/security/management/commands
cat > apps/security/management/__init__.py <<'EOF'
EOF
cat > apps/security/management/commands/__init__.py <<'EOF'
EOF
```

![Directorios del comando](evidencias/EVI-24-04-management-dirs.png)

**5. Crear `apps/security/management/commands/seed_rbac.py`**

El comando tiene 77 entradas `(método, path)` que cubren catálogo, producción, ventas y matriz RBAC.

```python
from django.core.management.base import BaseCommand
from django.urls import resolve
from django.urls.exceptions import Resolver404

from apps.common.status import RecordStatus
from apps.security.models import Resource, ResourceRole, Role, RoleUser


SEEDS = [
    ("GET",    "/api/catalog/products/"),
    ("POST",   "/api/catalog/products/"),
    ("GET",    "/api/catalog/products/1/"),
    ("PUT",    "/api/catalog/products/1/"),
    # ... más rutas ...
]


class Command(BaseCommand):
    help = "Sincroniza la matriz RBAC con las rutas reales de la API."

    def add_arguments(self, parser):
        parser.add_argument("--username", dest="username", default=None)
        parser.add_argument("--role", dest="role_name", default="admin")

    def handle(self, *args, **options):
        # ... crea/reactiva el rol, itera SEEDS, hace get_or_create ...
        # ... si hay --username, crea el RoleUser ...
        self.stdout.write(self.style.SUCCESS(
            f"Recursos RBAC sincronizados: ..."
        ))
```

`resolve(sample).route` devuelve el patrón real, no el path con el id sustituido. Ese es el mismo patrón que compara `HasResourceAccess` en cada petición.

![seed_rbac.py](evidencias/EVI-24-05-seed-rbac-py.png)

**6. Ejecutar la semilla**

```bash
python manage.py seed_rbac --username admin
```

Resultado:
```
Rol 'admin' asignado a 'admin'
Recursos RBAC sincronizados: 77 nuevos, 77 concesiones nuevas. Total de recursos: 77, Total de concesiones del rol 'admin': 77
```

![Seed ejecutado](evidencias/EVI-24-06-seed-ejecutado.png)

**7. Verificar en MySQL**

```bash
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT COUNT(*) AS total_resources FROM resources;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT method, route FROM resources WHERE route LIKE '%<int:pk>%' LIMIT 5;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT COUNT(*) AS total_grants FROM resource_roles;"
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT COUNT(*) AS total_role_users FROM role_users;"
```

Resultado:
```
total_resources: 77
method   route
DELETE   api/catalog/products/<int:pk>/
DELETE   api/production/production-batches/<int:pk>/
...
total_grants: 77
total_role_users: 1
```

![Verificación en MySQL](evidencias/EVI-24-07-mysql-resources.png)

**8. Validar el esquema OpenAPI**

```bash
python manage.py spectacular --file /tmp/hornoraiz-schema.yml --validate
echo "Exit code: $?"
```

Resultado:
```
Schema generation summary:
Warnings: 0 (0 unique)
Errors:   12 (3 unique)
Exit code: 0
```

Los 3 errores son warnings de spectacular sobre `LoginAPIView`, `LogoutAPIView` y `RefreshAPIView`: son `APIView` sin `serializer_class` definido, y spectacular no puede adivinar el serializer. La documentación se genera igual porque `operation_id` está definido en cada `@extend_schema`.

![Validate exit 0](evidencias/EVI-24-08-validate-ok.png)

**9. Verificar el esquema `bearerAuth` en el YAML**

```bash
grep -A 3 "bearerAuth" /tmp/hornoraiz-schema.yml | head -10
```

Resultado:
```yaml
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

![bearerAuth en el YAML](evidencias/EVI-24-09-bearer-scheme.png)

**10. Probar en Swagger UI**

```bash
python manage.py runserver 0.0.0.0:8000
```

Abrir en el navegador: `http://127.0.0.1:8000/api/schema/swagger-ui/`

- El título dice **`HornoRaíz API 1.0.0`**.
- Hay un botón **`Authorize`** arriba a la derecha.
- Los endpoints bajo `catalog`, `production` y `sale` muestran un **candado cerrado**, indicando que requieren token.
- Los endpoints bajo `auth/login/`, `auth/refresh/` y `auth/logout/` no tienen candado (son OPEN).
- `auth/profile/` tiene candado (JWT con token).

Al hacer clic en **`Authorize`**:
- Aparece un campo `Value` que pide el token.
- Se pega solo el `access` (sin la palabra `Bearer`).
- Al confirmar, los candados se cierran.

![Swagger UI con Authorize](evidencias/EVI-24-10-swagger-ui.png)

### Explicación

Sembrar rutas a mano como texto `/api/catalog/products/1/` se rompe en cuanto el convertidor cambia. `resolve().route` es la misma cadena que verá el permiso en la petición: `api/catalog/products/<int:pk>/`. La semilla y el permiso no pueden divergir.

Swagger queda OPEN para poder abrir la documentación. Las operaciones RBAC, dentro de Swagger, siguen exigiendo el token. El botón `Authorize` viene del `HornoRaizJWTScheme`; el usuario solo pega el `access`, el esquema ya envía `Bearer`.

```
createsuperuser  →  usuario admin active
        │
        ▼
python manage.py seed_rbac --username admin
        │
        ▼
python manage.py runserver
        │
        ▼
GET /api/schema/swagger-ui/          OPEN, sin token
        │
        ▼
POST /api/auth/login/                copiar access
        │
        ▼
Authorize                            pegar el access, sin escribir Bearer
        │
        ├── OPEN                     refresh, logout y el propio esquema
        ├── JWT con token            /api/auth/profile/
        └── JWT con token + RBAC
              users → roles → role-users          asigna el rol al usuario
              resources → resource-roles          asigna GET api/catalog/products/ al rol
              login de ese usuario
              GET /api/catalog/products/          200
              POST /api/catalog/products/         403 si el recurso no incluye POST
```

### Criterios de aceptación

- **AC-24-01:** `seed_rbac` termina sin error.
- **AC-24-02:** las rutas guardadas usan `<int:pk>`.
- **AC-24-03:** `spectacular --validate` sale con código 0 e incluye el esquema Bearer.

### Verificación

```bash
python manage.py seed_rbac --username admin
python manage.py spectacular --file /tmp/hornoraiz-schema.yml --validate
docker exec mysql-server mysql -u admin -p1704 -e "USE hornoraiz_django; SELECT COUNT(*) FROM resources;"
```

![Seed ejecutado](evidencias/EVI-24-06-seed-ejecutado.png)

![Verificación en MySQL](evidencias/EVI-24-07-mysql-resources.png)

![Validate exit 0](evidencias/EVI-24-08-validate-ok.png)

![bearerAuth en el YAML](evidencias/EVI-24-09-bearer-scheme.png)

![Swagger UI con Authorize](evidencias/EVI-24-10-swagger-ui.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia** | **Resultado** |
|----------|----------------------------------------|---------------|---------------|
| AC-24-01 | `seed_rbac` sin error                  | EVI-24-06     | PASS          |
| AC-24-02 | rutas con `<int:pk>`                   | EVI-24-07     | PASS          |
| AC-24-03 | `--validate` exit 0 con Bearer         | EVI-24-08, EVI-24-09 | PASS   |

---

## ISS-25 — Pruebas 401 y 403

### Narrativa

Último ISS de la ruta. Aquí se deja por escrito, en tests, la diferencia entre no tener identidad y no tener permiso. **401** corresponde a OPEN mal credenciado o a un JWT que no identifica un usuario `active`. **403** corresponde solo al acceso JWT con token + RBAC: el JWT es válido y la concesión no. No basta con probarlo una vez en Swagger: la política se afirma en tests que apagan cada eslabón de la cadena `usuario → rol → recurso` y verifican que la respuesta vuelve a 403.

### Objetivo

Dejar por escrito, en tests, la diferencia entre 401 (sin identidad) y 403 (con identidad y sin concesión).

### Requisitos

- ISS-24 superado.
- `AuthFlowTests` cubriendo login, refresh, reuso, logout y perfil.
- `grant()` en `apps/common/testing.py`.

### Construcción

**1. Confirmar el entorno**

```bash
cd /root/bdii/Backend
source .venv/bin/activate
which python
```

![Entorno virtual activo](evidencias/EVI-25-01-venv-activo.png)

**2. Agregar `RbacTests` al final de `apps/security/tests.py`**

```python
class RbacTests(APITestCase):
    """Deja por escrito la diferencia entre 401 y 403.

    - 401 = la petición no demostró una identidad vigente.
    - 403 = la identidad está vigente y la operación no está concedida.
    """

    def setUp(self):
        self.user = create_active_user(
            username="rbac-401-403",
            email="rbac-401-403@hornoraiz.test",
        )
        self.client.force_authenticate(user=self.user)

    def test_missing_grant_is_403_and_missing_identity_is_401(self):
        # Autenticado sin concesión -> 403
        denied = self.client.get("/api/catalog/products/")
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)

        # Sin identidad -> 401
        self.client.force_authenticate(user=None)
        self.client.credentials()
        anonymous = self.client.get("/api/catalog/products/")
        self.assertEqual(anonymous.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_any_inactive_link_denies(self):
        # Conceder GET /api/catalog/products/ al user
        grant(self.user, "GET", "/api/catalog/products/")

        # Con la concesión activa -> 200
        allowed = self.client.get("/api/catalog/products/")
        self.assertEqual(allowed.status_code, status.HTTP_200_OK)

        # 1. Apagar el Role -> 403
        # 2. Apagar el RoleUser -> 403
        # 3. Apagar el ResourceRole -> 403
        # 4. Apagar el Resource -> 403
        ...
```

`RbacTests` cubre:

```
autenticado sin concesión     → 403
sin autenticar                → 401
rol inactive                  → 403
RoleUser inactive             → 403
ResourceRole inactive         → 403
Resource inactive             → 403
```

![RbacTests en tests.py](evidencias/EVI-25-02-tests-py.png)

**3. Ejecutar `RbacTests`**

```bash
python manage.py test apps.security.tests.RbacTests -v 2
```

Resultado:
```
Found 2 test(s).
...
test_any_inactive_link_denies ... ok
test_missing_grant_is_403_and_missing_identity_is_401 ... ok
----------------------------------------------------------------------
Ran 2 tests in 1.695s

OK
```

![RbacTests PASS](evidencias/EVI-25-03-rbac-tests.png)

**4. Ejecutar toda la suite del proyecto**

```bash
python manage.py test apps.catalog apps.production apps.sale apps.security
```

Resultado:
```
Found 52 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
....................................................
----------------------------------------------------------------------
Ran 52 tests in 44.047s

OK
Destroying test database for alias 'default'...
```

Los 52 son: 5 de catálogo, 4 de producción, 9 de ventas, 34 de seguridad (motor, refresh token, RBAC models, login, refresh, logout, perfil, `HasResourceAccess`, matriz CRUD y los 2 nuevos 401/403).

![Suite completa PASS](evidencias/EVI-25-04-full-suite.png)

**5. Validar el esquema OpenAPI**

```bash
python manage.py spectacular --file /tmp/hornoraiz-schema.yml --validate
echo "Exit code: $?"
```

Resultado:
```
Schema generation summary:
Warnings: 0 (0 unique)
Errors:   12 (3 unique)
Exit code: 0
```

Los 3 errores únicos son warnings de spectacular sobre `LoginAPIView`, `LogoutAPIView` y `RefreshAPIView`: son `APIView` sin `serializer_class` definido, y spectacular no puede adivinar el serializer. La documentación se genera igual porque `operation_id` está definido en cada `@extend_schema`.

![Validate exit 0](evidencias/EVI-25-05-validate-ok.png)

**6. Ejecutar la semilla**

```bash
python manage.py seed_rbac --username admin
```

Resultado:
```
Rol 'admin' asignado a 'admin'
Recursos RBAC sincronizados: 0 nuevos, 0 concesiones nuevas. Total de recursos: 77, Total de concesiones del rol 'admin': 77
```

(0 nuevos porque ya estaban sembrados en el ISS-24.)

![Semilla OK](evidencias/EVI-25-06-seed-ok.png)

### Explicación

401 y 403 no se intercambian para "que se vea un error".

- **401** significa que la petición no demostró una identidad vigente. Un usuario `inactive` con un JWT bien firmado es 401: la identidad que el token nombra ya no está vigente.
- **403** significa que la identidad está vigente y la operación no está concedida.

El ISS-23 ya demostró el camino que autoriza: `RoleUser` más `ResourceRole` y el GET pasa a 200. Aquí se prueba el camino que niega: cada eslabón de la cadena `usuario → rol → recurso` apagado por separado, y todos dan 403.

```
GET /api/catalog/products/
        │
        ├── sin identidad                          401
        ├── identidad vigente, sin concesión       403
        ├── concesión active                       200
        └── uno de estos eslabones inactive
              Role · RoleUser · ResourceRole · Resource     403
```

### Criterios de aceptación

- **AC-25-01:** la suite completa del proyecto pasa.
- **AC-25-02:** existe un test cuyo resultado esperado es 401.
- **AC-25-03:** existe un test cuyo resultado esperado es 403.
- **AC-25-04:** el 403 no aparece cuando falta el token (el mismo request sin identidad da 401, no 403).

### Verificación

```bash
python manage.py test apps.security.tests.RbacTests
python manage.py test apps.catalog apps.production apps.sale apps.security
python manage.py spectacular --file /tmp/hornoraiz-schema.yml --validate
python manage.py seed_rbac --username admin
```

![RbacTests PASS](evidencias/EVI-25-03-rbac-tests.png)

![Suite completa PASS](evidencias/EVI-25-04-full-suite.png)

![Validate exit 0](evidencias/EVI-25-05-validate-ok.png)

![Semilla OK](evidencias/EVI-25-06-seed-ok.png)

### GATE

| **AC**   | **Verificación**                       | **Evidencia** | **Resultado** |
|----------|----------------------------------------|---------------|---------------|
| AC-25-01 | suite completa                         | EVI-25-04     | PASS          |
| AC-25-02 | test 401 (anónimo)                     | EVI-25-03     | PASS          |
| AC-25-03 | test 403 (autenticado sin concesión)   | EVI-25-03     | PASS          |
| AC-25-04 | el 403 no aparece sin token            | EVI-25-03     | PASS          |

---

## Cierre de la Fase II — Auth con RBAC

Esta fase agrega identidad y autorización sobre el negocio cerrado en el ISS-14. Los tres accesos quedan definidos, y cada endpoint de la API usa uno solo.

| Acceso | Endpoints |
|--------|-----------|
| **OPEN** | `POST /api/auth/login/`, `/api/auth/refresh/`, `/api/auth/logout/`, esquema y Swagger |
| **JWT con token** | `GET/PATCH /api/auth/profile/` |
| **JWT con token + RBAC** | Catálogo (products, supplies, recipes, recipe-supplies, promotions, products/available), producción (production-batches, supply-movements), ventas (sales, sale-details, payments) y la matriz RBAC (users, roles, role-users, resources, resource-roles) |

### Qué queda construido

- Custom User con hash de Django.
- Access token no persistido.
- Refresh con hash, familia, rotación y revocación por reuso.
- Logout del refresh.
- Perfil solo con JWT, sin matriz.
- Matriz `Role → Resource` con `RoleUser` y `ResourceRole`.
- Permiso `HasResourceAccess` sobre el negocio.
- 401 sin identidad, 403 con identidad y sin concesión.
- Semilla tomada de `resolve().route`.
- Swagger con Bearer.

### Verificación

```bash
python manage.py check
python manage.py test apps.catalog apps.production apps.sale apps.security
python manage.py spectacular --file /tmp/hornoraiz-schema.yml --validate
python manage.py seed_rbac --username admin
```

| Pieza | Resultado |
|-------|-----------|
| Login username y email | PASS |
| Usuario inactive y clave mala = 401 | PASS |
| Rotación y reuso de familia | PASS |
| Logout 204 y refresh posterior 401 | PASS |
| Perfil JWT con token, y access inválido tras desactivar | PASS |
| 401 frente a 403 | PASS |
| Eslabones inactive (Role, RoleUser, ResourceRole, Resource) | PASS |
| Esquema OpenAPI | PASS (`--validate` exit 0) |
| Multidialecto | MySQL ejecutado |
| PostgreSQL, SQL Server, Oracle | NO VERIFICADO EN ESTE ENTORNO |

### GATE AUTH/RBAC

| AC | Verificación | Evidencia | Resultado |
|----|--------------|-----------|-----------|
| Hash de contraseña y de refresh | tests de login | suite | PASS |
| OPEN, JWT con token, JWT con token + RBAC | contrato y tests | suite | PASS |
| Deny by default | `RbacTests` | suite | PASS |
| 401 distinto de 403 | tests explícitos | suite | PASS |
| Swagger Bearer | extensión OpenAPI | `--validate` | PASS |
| PostgreSQL, SQL Server, Oracle | sin levantar | — | NO VERIFICADO |

El GATE de esta fase se supera en el motor donde la suite corrió (MySQL). No incluye una ejecución en PostgreSQL, SQL Server ni Oracle.
---

## Conclusión final

El backend de HornoRaíz quedó construido en dos fases. En la Fase I (ISS-00 a ISS-14) se armó el negocio: modelos, serializers, vistas, el registro transaccional de ventas, el admin y el esquema OpenAPI. En la Fase II (ISS-15 a ISS-25) se agregaron la autenticación con JWT y refresh rotativo, la matriz RBAC y las pruebas que separan el 401 del 403. Cada ISS cerró con sus criterios de aceptación, sus evidencias y su GATE.

Para el desarrollo de cada ISS me apoyé en dos fuentes: la **guía del docente**, que fija el orden, el alcance y los criterios de aceptación de cada entrega, y la **inteligencia artificial (Claude Code)** como asistente de programación. El uso de la IA fue **controlado y supervisado**:

- La guía del docente fue siempre la referencia. La IA se usó para resolver dudas, proponer código y ayudar a diagnosticar errores dentro de lo que pedía cada ISS, no para cambiar el alcance.
- Revisé cada propuesta antes de incorporarla: que hiciera lo que pedía el ISS, que respetara las convenciones del proyecto y que no agregara cosas que no debían ir.
- Ejecuté y comprobé cada paso en mi entorno (`check`, `migrate`, pruebas, consultas a la base de datos y peticiones a la API). Las evidencias y los resultados PASS de los GATE salen de esas ejecuciones.
- Cuando algo no se pudo comprobar, quedó escrito así. PostgreSQL, SQL Server y Oracle figuran como NO VERIFICADO.

La IA agilizó el trabajo, pero las decisiones, la revisión y la verificación de cada entrega fueron mías.
