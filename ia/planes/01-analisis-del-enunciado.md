# Plan 01: análisis del enunciado y orden de trabajo

## Orden propuesto
1. `.env`, puerto 3000 y conexión a PostgreSQL.
2. HU-01: modelo (Categoría → SubCategoría → Producto, `upcCode` bigint único) y carga idempotente con resumen.
3. HU-03 / HU-04: login JWT HS256 con `X-Jwt-Secret`, guard de roles.
4. HU-02: CRUD de productos y consulta de categorías/subcategorías.
5. Front: login, listado, formulario, detalle, eliminación con confirmación.
6. README, `ia/` y extras (Jest, `/health`, selects dependientes).

## Política propuesta para el CSV (pendiente de confirmar)
- Normalizar lo seguro: espacios en UPC, fecha `15/03/2026 10:00`, coma extra en la fila 118.
- Rechazar y **reportar** en el resumen de la carga lo irrecuperable: UPC inválido o duplicado, códigos vacíos.
- Documentar la decisión en el README.
