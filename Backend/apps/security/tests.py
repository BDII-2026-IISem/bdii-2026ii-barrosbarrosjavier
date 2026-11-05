import hashlib

from django.core.exceptions import ImproperlyConfigured
from django.db import IntegrityError
from django.test import SimpleTestCase, TestCase

from apps.common.status import RecordStatus
from apps.security.models import (
    HttpMethod,
    RefreshToken,
    Resource,
    ResourceRole,
    Role,
    RoleUser,
    User,
)
from apps.security.tokens import generate_refresh_value, hash_token
from config.database import database_from_environ


# ----------------- ISS-03: selección del motor -----------------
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


# ----------------- ISS-15: RefreshToken -----------------
class RefreshTokenTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="rt-user",
            email="rt@example.com",
            password="HornoRaiz2026!",
        )

    def test_hash_matches_sha256(self):
        raw = generate_refresh_value()
        expected = hashlib.sha256(raw.encode("utf-8")).hexdigest()
        self.assertEqual(hash_token(raw), expected)
        self.assertEqual(len(hash_token(raw)), 64)

    def test_refresh_row_does_not_store_raw_token(self):
        raw = generate_refresh_value()
        token_hash = hash_token(raw)
        row = RefreshToken.objects.create(
            user=self.user,
            token_hash=token_hash,
            expires_at=RefreshToken.default_expiry(),
        )
        self.assertNotEqual(row.token_hash, raw)
        self.assertEqual(row.token_hash, token_hash)
        self.assertEqual(row.status, RecordStatus.ACTIVE)

    def test_refresh_returns_active_by_default(self):
        raw = generate_refresh_value()
        row = RefreshToken.objects.create(
            user=self.user,
            token_hash=hash_token(raw),
            expires_at=RefreshToken.default_expiry(),
        )
        self.assertTrue(row.is_usable)
        self.assertEqual(row.user, self.user)


# ----------------- ISS-16: matriz RBAC -----------------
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


# ----------------- ISS-17: Login OPEN -----------------
from rest_framework import status
from rest_framework.test import APITestCase

from apps.common.testing import PASSWORD, create_active_user, grant_crud, grant


class AuthFlowTests(APITestCase):
    def setUp(self):
        self.user = create_active_user()

    def test_login_with_username_and_email(self):
        # Login por username
        by_username = self.client.post(
            "/api/auth/login/",
            {"username": "ana", "password": PASSWORD},
            format="json",
        )
        self.assertEqual(by_username.status_code, status.HTTP_200_OK)
        self.assertIn("access", by_username.data)
        self.assertIn("refresh", by_username.data)
        self.assertNotIn("password", by_username.data)
        self.assertEqual(by_username.data["token_type"], "Bearer")
        self.assertIn("access_expires_in", by_username.data)

        # El hash del refresh está guardado
        stored = RefreshToken.objects.get()
        self.assertEqual(
            stored.token_hash,
            hash_token(by_username.data["refresh"]),
        )

        # Login por email (case-insensitive)
        by_email = self.client.post(
            "/api/auth/login/",
            {"email": "ANA@hornoraiz.test", "password": PASSWORD},
            format="json",
        )
        self.assertEqual(by_email.status_code, status.HTTP_200_OK)

    def test_inactive_user_and_bad_password_are_401(self):
        # Usuario inactive
        self.user.status = RecordStatus.INACTIVE
        self.user.save()
        inactive = self.client.post(
            "/api/auth/login/",
            {"username": "ana", "password": PASSWORD},
            format="json",
        )
        self.assertEqual(inactive.status_code, status.HTTP_401_UNAUTHORIZED)

        # Usuario activo + clave mala
        self.user.status = RecordStatus.ACTIVE
        self.user.save()
        bad_password = self.client.post(
            "/api/auth/login/",
            {"username": "ana", "password": "WrongPassword-123!"},
            format="json",
        )
        self.assertEqual(bad_password.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_requires_username_or_email(self):
        # Sin username ni email
        response = self.client.post(
            "/api/auth/login/",
            {"password": PASSWORD},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)



class RefreshRotationTests(APITestCase):
    def setUp(self):
        self.user = create_active_user()

    def _login(self):
        response = self.client.post(
            "/api/auth/login/",
            {"username": "ana", "password": PASSWORD},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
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



class LogoutTests(APITestCase):
    def setUp(self):
        self.user = create_active_user(username="logout-user", email="logout@hornoraiz.test")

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
        self.assertEqual(response.status_code, status.HTTP_200_OK)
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



# ----------------- ISS-21: HasResourceAccess -----------------
from apps.security.models import (
    HttpMethod,
    Resource,
    ResourceRole,
    Role,
    RoleUser,
)
from apps.security.permissions import HasResourceAccess


class RbacAccessTests(APITestCase):
    """Cubre HasResourceAccess sobre el recurso /api/catalog/products/."""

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

        # Recurso real: GET /api/catalog/products/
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

    def _get_products(self):
        return self.client.get("/api/catalog/products/")

    def test_authenticated_without_grant_is_403(self):
        # Sin concesión: 403
        self.grant.status = RecordStatus.INACTIVE
        self.grant.save()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.access}")
        response = self._get_products()
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_anonymous_is_401(self):
        # Sin header -> 401
        response = self._get_products()
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_grant_active_returns_200(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.access}")
        response = self._get_products()
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_inactive_role_is_403(self):
        self.role.status = RecordStatus.INACTIVE
        self.role.save()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.access}")
        response = self._get_products()
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_inactive_role_user_is_403(self):
        self.assignment.status = RecordStatus.INACTIVE
        self.assignment.save()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.access}")
        response = self._get_products()
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_inactive_grant_is_403(self):
        self.grant.status = RecordStatus.INACTIVE
        self.grant.save()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.access}")
        response = self._get_products()
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_inactive_resource_is_403(self):
        self.resource.status = RecordStatus.INACTIVE
        self.resource.save()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.access}")
        response = self._get_products()
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)



# ----------------- ISS-23: CRUD de la matriz RBAC -----------------
class SecurityMatrixApiTests(APITestCase):
    """Cubre el CRUD de la matriz y la cadena usuario -> rol -> recurso."""

    def setUp(self):
        # El usuario admin de pruebas: tiene CRUD completo en la matriz
        self.admin = create_active_user(
            username="matrix-admin",
            email="matrix-admin@hornoraiz.test",
        )
        for path in (
            "/api/users/",
            "/api/roles/",
            "/api/role-users/",
            "/api/resources/",
            "/api/resource-roles/",
        ):
            grant_crud(self.admin, path, f"{path}1/")
        # También CRUD en productos, para la cadena
        grant_crud(
            self.admin,
            "/api/catalog/products/",
            "/api/catalog/products/1/",
        )
        self.client.force_authenticate(user=self.admin)

    def test_role_crud(self):
        # POST
        created = self.client.post(
            "/api/roles/",
            {"name": "bodega", "description": "Bodega"},
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        self.assertEqual(created.data["status"], RecordStatus.INACTIVE)
        pk = created.data["id"]

        # GET lista
        listed = self.client.get("/api/roles/")
        self.assertEqual(listed.status_code, status.HTTP_200_OK)

        # GET detalle
        detail = self.client.get(f"/api/roles/{pk}/")
        self.assertEqual(detail.status_code, status.HTTP_200_OK)
        self.assertEqual(detail.data["name"], "bodega")

        # PATCH
        patched = self.client.patch(
            f"/api/roles/{pk}/",
            {"status": RecordStatus.ACTIVE},
            format="json",
        )
        self.assertEqual(patched.status_code, status.HTTP_200_OK)
        self.assertEqual(patched.data["status"], RecordStatus.ACTIVE)

        # DELETE lógico
        deleted = self.client.delete(f"/api/roles/{pk}/")
        self.assertEqual(deleted.status_code, status.HTTP_204_NO_CONTENT)
        stored = Role.objects.get(pk=pk)
        self.assertEqual(stored.status, RecordStatus.INACTIVE)

    def test_user_role_resource_chain(self):
        # Helper: autenticar como admin (limpia todo)
        def as_admin():
            self.client.credentials()
            self.client.force_authenticate(user=self.admin)

        # Helper: autenticar con Bearer del user nuevo (limpia todo)
        def as_new_user(token):
            self.client.force_authenticate(user=None)
            self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        # 1. Crear rol activo
        as_admin()
        role = self.client.post(
            "/api/roles/",
            {"name": "catalogo", "status": RecordStatus.ACTIVE},
            format="json",
        )
        self.assertEqual(role.status_code, status.HTTP_201_CREATED)
        role_id = role.data["id"]

        # 2. Crear usuario activo
        user = self.client.post(
            "/api/users/",
            {
                "username": "catalogo1",
                "email": "catalogo1@hornoraiz.test",
                "password": "HornoRaiz-2026-X",
                "status": RecordStatus.ACTIVE,
            },
            format="json",
        )
        self.assertEqual(user.status_code, status.HTTP_201_CREATED)
        self.assertNotIn("password", user.data)
        user_id = user.data["id"]

        # 3. Login como el usuario nuevo
        self.client.force_authenticate(user=None)
        self.client.credentials()
        login_new = self.client.post(
            "/api/auth/login/",
            {"username": "catalogo1", "password": "HornoRaiz-2026-X"},
            format="json",
        )
        self.assertEqual(login_new.status_code, status.HTTP_200_OK)
        access_new = login_new.data["access"]

        # 3b. Sin rol -> 403
        as_new_user(access_new)
        denied_no_role = self.client.get("/api/catalog/products/")
        self.assertEqual(denied_no_role.status_code, status.HTTP_403_FORBIDDEN)

        # 4. Asignar RoleUser
        as_admin()
        assignment = self.client.post(
            "/api/role-users/",
            {"role": role_id, "user": user_id, "status": RecordStatus.ACTIVE},
            format="json",
        )
        self.assertEqual(assignment.status_code, status.HTTP_201_CREATED)

        # 4b. Sin ResourceRole -> 403 todavía
        as_new_user(access_new)
        denied_no_resource = self.client.get("/api/catalog/products/")
        self.assertEqual(denied_no_resource.status_code, status.HTTP_403_FORBIDDEN)

        # 5. Reutilizar el Resource ya existente para GET /api/catalog/products/
        #    (creado por grant_crud en setUp). El UniqueConstraint (method, route)
        #    impide crear otro idéntico.
        from apps.security.models import Resource
        resource_obj = Resource.objects.get(
            method="GET", route="api/catalog/products/"
        )
        resource_id = resource_obj.id

        # 5b. Sin ResourceRole todavía -> 403
        as_new_user(access_new)
        denied_no_grant = self.client.get("/api/catalog/products/")
        self.assertEqual(denied_no_grant.status_code, status.HTTP_403_FORBIDDEN)

        # 6. Crear ResourceRole
        as_admin()
        grant_ok = self.client.post(
            "/api/resource-roles/",
            {
                "resource": resource_id,
                "role": role_id,
                "status": RecordStatus.ACTIVE,
            },
            format="json",
        )
        self.assertEqual(grant_ok.status_code, status.HTTP_201_CREATED)

        # 6b. Con ResourceRole activo -> 200
        as_new_user(access_new)
        allowed = self.client.get("/api/catalog/products/")
        self.assertEqual(allowed.status_code, status.HTTP_200_OK)

        # 7. POST sigue en 403
        denied_post = self.client.post(
            "/api/catalog/products/",
            {"sku": "X-ISS23", "name": "Test", "price": "1.00"},
            format="json",
        )
        self.assertEqual(denied_post.status_code, status.HTTP_403_FORBIDDEN)



# ----------------- ISS-25: pruebas 401 y 403 -----------------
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
        role = Role.objects.filter(
            assignments__user=self.user,
            grants__resource__method="GET",
            grants__resource__route="api/catalog/products/",
        ).first()
        self.assertIsNotNone(role)
        role.status = RecordStatus.INACTIVE
        role.save(update_fields=["status", "updated_at"])
        denied = self.client.get("/api/catalog/products/")
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)

        # Reactivar el rol
        role.status = RecordStatus.ACTIVE
        role.save(update_fields=["status", "updated_at"])

        # 2. Apagar el RoleUser -> 403
        role_user = RoleUser.objects.get(role=role, user=self.user)
        role_user.status = RecordStatus.INACTIVE
        role_user.save(update_fields=["status", "updated_at"])
        denied = self.client.get("/api/catalog/products/")
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)

        # Reactivar el RoleUser
        role_user.status = RecordStatus.ACTIVE
        role_user.save(update_fields=["status", "updated_at"])

        # 3. Apagar el ResourceRole -> 403
        resource_role = ResourceRole.objects.get(
            role=role,
            resource__method="GET",
            resource__route="api/catalog/products/",
        )
        resource_role.status = RecordStatus.INACTIVE
        resource_role.save(update_fields=["status", "updated_at"])
        denied = self.client.get("/api/catalog/products/")
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)

        # Reactivar el ResourceRole
        resource_role.status = RecordStatus.ACTIVE
        resource_role.save(update_fields=["status", "updated_at"])

        # 4. Apagar el Resource -> 403
        resource = resource_role.resource
        resource.status = RecordStatus.INACTIVE
        resource.save(update_fields=["status", "updated_at"])
        denied = self.client.get("/api/catalog/products/")
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)


# ----------------- Permisos efectivos para el frontend -----------------
from apps.security.rbac_views import route_to_path


class EffectivePermissionsTests(APITestCase):
    """GET /api/auth/permissions/: concesiones activas del usuario con token."""

    def setUp(self):
        self.user = create_active_user(
            username="perms-user",
            email="perms@hornoraiz.test",
        )
        self.role = Role.objects.create(name="perms-lector", status=RecordStatus.ACTIVE)
        RoleUser.objects.create(role=self.role, user=self.user, status=RecordStatus.ACTIVE)
        self.list_resource = Resource.objects.create(
            name="Listar insumos",
            method=HttpMethod.GET,
            route="api/catalog/supplies/",
            status=RecordStatus.ACTIVE,
        )
        self.detail_resource = Resource.objects.create(
            name="Editar insumo",
            method=HttpMethod.PATCH,
            route="api/catalog/supplies/<str:pk>/",
            status=RecordStatus.ACTIVE,
        )
        ResourceRole.objects.create(
            resource=self.list_resource, role=self.role, status=RecordStatus.ACTIVE
        )
        self.detail_grant = ResourceRole.objects.create(
            resource=self.detail_resource, role=self.role, status=RecordStatus.ACTIVE
        )

    def _authenticate(self):
        login = self.client.post(
            "/api/auth/login/",
            {"username": "perms-user", "password": PASSWORD},
            format="json",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")

    def test_route_to_path(self):
        self.assertEqual(route_to_path("api/catalog/supplies/"), "/api/catalog/supplies")
        self.assertEqual(route_to_path("api/sale/sales/<int:pk>/"), "/api/sale/sales/:id")

    def test_requires_token(self):
        response = self.client.get("/api/auth/permissions/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_lists_active_grants_in_camel_case(self):
        self._authenticate()
        response = self.client.get("/api/auth/permissions/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        body = response.json()
        self.assertEqual(
            body["permissions"],
            [
                {"method": "GET", "path": "/api/catalog/supplies", "roleId": self.role.id, "roleName": "perms-lector"},
                {"method": "PATCH", "path": "/api/catalog/supplies/:id", "roleId": self.role.id, "roleName": "perms-lector"},
            ],
        )

    def test_inactive_grant_is_not_listed(self):
        self.detail_grant.status = RecordStatus.INACTIVE
        self.detail_grant.save()
        self._authenticate()
        paths = [p["path"] for p in self.client.get("/api/auth/permissions/").json()["permissions"]]
        self.assertEqual(paths, ["/api/catalog/supplies"])
