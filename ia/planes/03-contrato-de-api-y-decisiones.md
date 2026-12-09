# Plan 03: contrato de la API y decisiones sobre el enunciado

El enunciado fue escrito por una persona no técnica. Se implementa lo que pide y se documenta lo que un técnico cuestionaría.

## Se implementa tal cual (requisito explícito) y se documenta el riesgo
| Requisito | Riesgo que se documenta | Qué haría un sistema real |
|---|---|---|
| Contraseñas legibles en la base de datos | Una filtración de la base expone todas las contraseñas | Hash con bcrypt o argon2 |
| El Front envía el secreto JWT (`X-Jwt-Secret`) y la API lo usa | Quien conozca ese secreto puede firmar un token de admin | Secreto solo en el servidor |
| Token que no expira | Un token robado sirve para siempre | Expiración corta y refresco |
| Login por GET con usuario y contraseña en la URL | Quedan en logs e historial | POST con body |
| `GET /products/:id/delete` | Un prefetch o un enlace puede borrar datos | `DELETE /products/:id` |
| Error 500 con el detalle técnico completo | Filtra información interna | Mensaje genérico en producción |

## Mejoras compatibles (no rompen el enunciado)
1. `Authorization: Bearer` también se acepta en crear, editar y eliminar (el `token` del body sigue funcionando). Es necesario porque un GET no tiene body.
2. Se agrega `DELETE /products/:id` junto al `GET /products/:id/delete`.
3. El detalle técnico de los errores 500 se puede apagar con `EXPOSE_ERROR_DETAILS=false` (por defecto está encendido, como pide el enunciado).

## Decisiones de diseño
- Sin `JWT_SECRET` ni `JWT_EXPIRES_IN` en el `.env`: el secreto llega en cada request y el token no expira.
- Si falta `X-Jwt-Secret`: 400 en el login y 401 en las rutas protegidas.
- Roles aplicados en la API (guards), no solo en el Front: `admin` hace todo, `manager` solo consulta.
- La API devuelve DTOs, nunca entidades. Fechas en ISO 8601 UTC sin milisegundos.
- El UPC se guarda como `bigint` único y se devuelve con ceros a la izquierda (12 dígitos).
- `upcCode`, `categoryCode` y `subCategoryCode` obligatorios al crear y al editar; la subcategoría debe pertenecer a la categoría (400); UPC repetido: 409; id inexistente: 404.
