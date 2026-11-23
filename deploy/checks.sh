# Comprobaciones de la URL pública de HornoRaíz. Uso: bash deploy/checks.sh
echo '$ systemctl is-enabled hornoraiz-api nginx docker'; systemctl is-enabled hornoraiz-api nginx docker
echo '$ systemctl is-active hornoraiz-api'; systemctl is-active hornoraiz-api
echo '$ ss -ltn | grep 8011'; ss -ltn | grep 8011
echo '$ certbot certificates'; certbot certificates 2>/dev/null | grep -A4 'Name: hornoraiz' | grep -E 'Name|Domains|Expiry'
echo '$ curl -I http://hornoraiz.62-146-229-169.sslip.io/insumos'; curl -sI http://hornoraiz.62-146-229-169.sslip.io/insumos | grep -iE '^(HTTP|location)'
echo '$ curl -I https://hornoraiz.62-146-229-169.sslip.io/ventas/4'; curl -sI https://hornoraiz.62-146-229-169.sslip.io/ventas/4 | grep -iE '^(HTTP|strict|x-frame|cache-control)'
echo '$ curl https://hornoraiz.62-146-229-169.sslip.io/api/catalog/products/'; curl -s https://hornoraiz.62-146-229-169.sslip.io/api/catalog/products/; echo
echo '$ 8 intentos de login seguidos con clave mala'
for i in $(seq 1 8); do curl -s -o /dev/null -w '%{http_code} ' -X POST https://hornoraiz.62-146-229-169.sslip.io/api/auth/login/ -H 'Content-Type: application/json' -d '{"username":"nadie","password":"x"}'; done; echo
