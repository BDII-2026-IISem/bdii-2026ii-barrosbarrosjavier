#!/usr/bin/env bash
# Publica la versión actual de /root/bdii en https://hornoraiz.62-146-229-169.sslip.io
# Uso: sudo bash deploy/deploy.sh
set -euo pipefail

REPO=/root/bdii
APP=/opt/hornoraiz
WEB=/var/www/hornoraiz

echo "==> Frontend: build de producción"
cd "$REPO/Frontend"
npx ng build --configuration production
mkdir -p "$WEB"
rsync -a --delete dist/hornoraiz-frontend/browser/ "$WEB/"
chown -R www-data:www-data "$WEB"

echo "==> Backend: copia, dependencias y migraciones"
id hornoraiz >/dev/null 2>&1 || useradd --system --home "$APP" --shell /usr/sbin/nologin hornoraiz
mkdir -p "$APP/backend"
rsync -a --delete --exclude .venv --exclude __pycache__ "$REPO/Backend/" "$APP/backend/"
[ -x "$APP/backend/.venv/bin/python" ] || python3 -m venv "$APP/backend/.venv"
"$APP/backend/.venv/bin/pip" install -q -r "$APP/backend/requirements.txt" gunicorn
chown -R hornoraiz:hornoraiz "$APP"
chmod 600 "$APP/backend/.env"
cd "$APP/backend"
sudo -u hornoraiz .venv/bin/python manage.py migrate --noinput
sudo -u hornoraiz DJANGO_DEBUG=False .venv/bin/python manage.py check --deploy --fail-level ERROR

echo "==> Servicios"
install -m 644 "$REPO/deploy/hornoraiz-api.service" /etc/systemd/system/hornoraiz-api.service
systemctl daemon-reload
systemctl enable --now hornoraiz-api
systemctl restart hornoraiz-api
install -m 644 "$REPO/deploy/nginx-hornoraiz-headers.conf" /etc/nginx/snippets/hornoraiz-headers.conf
# El sitio se instala una sola vez: después certbot le agrega el bloque HTTPS
if [ ! -e /etc/nginx/sites-available/hornoraiz ]; then
  install -m 644 "$REPO/deploy/nginx-hornoraiz.conf" /etc/nginx/sites-available/hornoraiz
  ln -s /etc/nginx/sites-available/hornoraiz /etc/nginx/sites-enabled/hornoraiz
fi
nginx -t && systemctl reload nginx

echo "==> Listo: https://hornoraiz.62-146-229-169.sslip.io"
