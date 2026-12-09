---
name: prueba-upc-spec
description: Requisitos y trampas de la prueba técnica Catálogo UPC (auth con X-Jwt-Secret, token en body, roles, CSV sucio, carga idempotente). Úsala antes de implementar cualquier historia de usuario.
---

# Prueba técnica Catálogo UPC: reglas del enunciado

Fuente: `PruebaTecnica_Productos_UPC.pdf`. Stack fijo: NestJS (API :3000), Next.js (web :3001), PostgreSQL (docker-compose). Entrega: repo público antes de las 22:00 (El Salvador).

## Contrato que se implementa tal cual (aunque no sea lo ideal; documentar en README → "Supuestos y decisiones")
- `GET /auth/login?username=&password=` con header `X-Jwt-Secret`; devuelve `{ accessToken }` JWT **HS256**, con rol, **sin expiración**, firmado con el secreto recibido en el request.
- Todas las requests llevan `X-Jwt-Secret`. GET: `Authorization: Bearer`. POST/PUT/PATCH y delete: token en el **body** (`token`).
- Eliminar: `GET /products/:id/delete`.
- Roles: `admin` CRUD; `manager` solo GET (403 en el resto, aplicado en la API).
- Contraseñas legibles en BD (sin hash) para soporte; usuarios `admin@prueba.local / Admin123!`, `manager@prueba.local / Manager123!`.
- CORS abierto. 500 con mensaje técnico completo.
- Fechas: ISO 8601 UTC `YYYY-MM-DDTHH:mm:ssZ`. Campo: `upcDescription`.
- Front: token en `localStorage`; `NEXT_PUBLIC_JWT_SECRET`; envía `DateAdded, AddedBy, UpdatedDate, ModifiedBy` al guardar; verifica UPC duplicado contra el listado completo antes de enviar.
- `.env` se incluye en el repo.

## Reglas de negocio
- `upcCode`, `categoryCode`, `subCategoryCode` obligatorios (create y edit); 400 en API y validación en Front.
- `upcCode` único, numérico de 12 dígitos (bigint).
- La subcategoría debe pertenecer a la categoría.
- Carga inicial idempotente, con resumen (categorías, subcategorías, productos) y crea usuarios.

## CSV (`data/productos.csv`, 120 filas con datos sucios)
Duplicados de UPC (Id 2 repetido; Id 9 vs 101), UPC de 11 dígitos (103), notación científica (104), letra O (105), espacios (107), descripción vacía (111), CategoryCode vacío (113), SubCategoryCode vacío (114), fecha `15/03/2026 10:00` (116), fila con coma extra (118).
Política: normalizar lo seguro (espacios, fecha, coma), rechazar y **reportar** en el resumen lo irrecuperable. Documentar la decisión en README e `ia/`.

## Prioridad
HU-01 a HU-04 primero; luego extras: HU-E1 (Jest; el scaffold trae Vitest, ajustar), HU-E2 (`/health`), HU-E3 (selects dependientes).
