export const environment = {
  production: true,
  appName: 'HornoRaíz',
  // Producción: misma URL que el sitio (nginx envía /api/ a Django), sin CORS.
  // Sin barra final: cada servicio agrega '/recurso/'
  apiUrl: '/api',
  // Clave Community de PrimeUI; vacía deja un aviso en consola, pero la app funciona
  primeUiLicense: 'eyJpZCI6ImI0MTMzNjFkLWZiZjUtNDAxMS1iYTliLTQxNTNlNGJiYjYwYyIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTM4NDE1MDcsImV4cCI6MTgyNTM3NzUwN30.4loN624TItm70XQlREJs4cCg0UiKcv1UjjqC8llLtrMOGzD_oLQYIIEuv3Q56zI9IxFEmXs-vDwuadw-dpZbDQ',
};
