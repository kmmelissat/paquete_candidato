# Catálogo de Productos UPC

Aplicación full-stack para administrar un catálogo de productos identificados por código UPC.

| Capa | Tecnología | URL |
|---|---|---|
| API | NestJS + TypeORM | http://localhost:3000 |
| Front | Next.js (App Router) | http://localhost:3001 |
| Base de datos | PostgreSQL 16 (Docker) | `localhost:5432` |

Enunciado: [PruebaTecnica_Productos_UPC.pdf](PruebaTecnica_Productos_UPC.pdf). Uso de IA: [ia/](ia/README.md).

## Requisitos

- Node.js 22 LTS y npm
- Docker con Compose v2
- Puertos libres: 5432, 3000 y 3001

## Cómo levantar el proyecto

Los archivos `.env` ya están en el repositorio; no hay que configurar nada.

### 1. Base de datos

```bash
cd api
docker compose up -d
docker compose ps        # "db" debe aparecer como (healthy)
```

### 2. Carga inicial y API

```bash
# dentro de api/
npm ci
npm run load             # crea las tablas, carga el CSV y los usuarios
npm run start:dev
```

### 3. Front

En otra terminal, desde la raíz:

```bash
cd web
npm ci
npm run dev
```

Abre http://localhost:3001.

## Estado de la API

`GET /health` responde `200` con `{"status":"ok","api":"up","database":"up"}`, o `503` si la base no responde.

Para correr la API en Docker, con `/health` como healthcheck (en lugar de `npm run start:dev`):

```bash
cd api
docker compose --profile api up -d --build
docker compose --profile api ps      # "api" debe aparecer como (healthy)
```

## Carga inicial

`npm run load` (en `api/`) lee `data/productos.csv` e imprime un resumen: categorías, subcategorías, productos, filas rechazadas con su motivo y correcciones aplicadas. Se puede ejecutar varias veces sin duplicar datos.

Con la API en ejecución también se puede usar `curl -X POST http://localhost:3000/load` (sin token) o el botón **Cargar CSV** del Front.

Sobre el CSV entregado, el catálogo queda con **5 categorías, 17 subcategorías y 113 productos**.

## Credenciales de prueba

| Usuario | Contraseña | Rol | Permisos |
|---|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin | Consultar, crear, editar y eliminar |
| `manager@prueba.local` | `Manager123!` | manager | Solo consultar |

## Ejemplo de login

```bash
curl -G http://localhost:3000/auth/login \
  -H "X-Jwt-Secret: cambia-este-secreto" \
  --data-urlencode "username=admin@prueba.local" \
  --data-urlencode "password=Admin123!"
# → { "accessToken": "eyJ..." }
```

Usar el token (el secreto debe ser el mismo del login):

```bash
curl http://localhost:3000/products \
  -H "X-Jwt-Secret: cambia-este-secreto" \
  -H "Authorization: Bearer <accessToken>"
```

## Endpoints

| Método | Ruta | Token | Rol |
|---|---|---|---|
| GET | `/auth/login?username=&password=` | No | — |
| GET | `/products`, `/products/:id` | Bearer | admin, manager |
| GET | `/products?search=&categoryCode=&subCategoryCode=&addedWithinDays=&sort=&dir=&page=&pageSize=` | Bearer | admin, manager |
| POST | `/products` | `token` en el body | admin |
| PUT / PATCH | `/products/:id` | `token` en el body | admin |
| GET | `/products/:id/delete` | Bearer | admin |
| DELETE | `/products/:id` | `token` en el body (o Bearer) | admin |
| GET | `/categories`, `/categories/:categoryCode/subcategories` | Bearer | admin, manager |
| POST | `/load` | No | — |
| GET | `/health` | No | — |
| GET | `/load/rejected` | Bearer | admin, manager |
| PATCH | `/load/rejected/:line` | `token` en el body | admin |

Todas las peticiones protegidas y el login llevan el header `X-Jwt-Secret`.

## Variables de entorno

**`api/.env`**

| Variable | Para qué |
|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT` | Contenedor de PostgreSQL |
| `PORT` | Puerto de la API (3000) |
| `DATABASE_URL` | Conexión a la base |
| `DB_SYNCHRONIZE` | TypeORM crea las tablas desde las entidades |
| `CSV_PATH` | CSV de la carga inicial, relativo a `api/` |
| `EXPOSE_ERROR_DETAILS` | Detalle técnico en los errores 500 |

**`web/.env`**

| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL de la API |
| `NEXT_PUBLIC_JWT_SECRET` | Secreto que el Front envía en `X-Jwt-Secret` |

## Pruebas

```bash
cd api
npm test        # Jest: reglas de productos, autenticación, roles y carga del CSV
```

## Supuestos y decisiones

### Carga del CSV

**Desviación consciente de HU-01 #3.** El enunciado pide cargar todas las filas "tal como vienen". No es posible cumplirlo junto con *"UpcCode es único en todo el catálogo"*, el UPC como número de 12 dígitos guardado en un campo numérico y *"La SubCategoría de un producto debe pertenecer a la Categoría indicada"*.

Priorizamos la integridad del catálogo sin perder información. De 120 filas:

- **113** entran como productos (6 de ellas con correcciones, detalladas en el resumen de carga).
- **6** se conservan con su texto original y el motivo, para corregirlas o descartarlas desde el Front: 1 UPC duplicado, 3 UPC inválidos, 1 subcategoría de otra categoría y 1 sin subcategoría.
- **1** es copia exacta de otra línea y no se vuelve a insertar.

La política es:

- **Normalizar lo que no requiere adivinar:** espacios, mayúsculas en los códigos, fecha `dd/MM/yyyy HH:mm` (se asume UTC), comas sin comillas en la descripción y categoría vacía deducible desde la subcategoría.
- **Rechazar lo irrecuperable sin perderlo:** la fila original y el motivo se guardan en la tabla `rejected_rows`.
- **Resolver desde el Front:** un aviso en la pantalla de productos lista las filas rechazadas; el admin puede corregirlas (entran al catálogo con las validaciones normales) o descartarlas. Quedan marcadas como resueltas y una recarga no las vuelve a mostrar.
- **No inventar datos:** un UPC con la letra O no se corrige.
- **Recargar no duplica ni pisa cambios:** se guarda una huella de cada línea importada (tabla `imported_rows`) y esa línea se salta, aunque el producto se haya editado (incluso su UPC) o eliminado. Una línea modificada en el CSV cuenta como nueva.

Detalle en [ia/planes/02-politica-de-carga-del-csv.md](ia/planes/02-politica-de-carga-del-csv.md).

### Requisitos implementados tal como se piden, con riesgo conocido

| Requisito | Riesgo | En producción |
|---|---|---|
| Contraseñas legibles en la base | Exposición ante una fuga | Hash (bcrypt/argon2) y recuperación de contraseña |
| El Front envía el secreto JWT | Cualquiera puede firmar un token con un secreto propio y el rol que quiera | Secreto solo en el servidor |
| Token sin expiración, en `localStorage` | Un token robado sirve siempre | Expiración, refresh y cookie `httpOnly` |
| Credenciales en la URL del login | Quedan en logs e historial | `POST` con body |
| Mensajes distintos para usuario y contraseña | Permite enumerar usuarios | Mensaje genérico |
| Token en el body | No es la convención | Header `Authorization` |
| Eliminar con `GET` | Un enlace o precarga puede borrar | `DELETE` |
| Error 500 con detalle técnico | Revela información interna | Mensaje genérico y log en el servidor |
| CORS abierto | Cualquier origen puede llamar a la API | Lista de orígenes permitidos |

### Otras decisiones

- Búsqueda, filtros, orden y paginación se resuelven en la API. `GET /products` sin parámetros sigue devolviendo el catálogo completo (lo usa la verificación de UPC repetido que pide HU-02 #5).

- Se agregaron `DELETE /products/:id` y la opción de enviar `Authorization: Bearer` al crear, editar y eliminar, sin quitar lo que pide el enunciado.
- Para eliminar, el Front usa `DELETE /products/:id` con el `token` en el body (sección 7). `GET /products/:id/delete` (sección 9) sigue disponible, pero un `GET` no puede llevar body desde el navegador: su token va en `Authorization: Bearer`.
- `upcCode` se guarda como `bigint` y la API lo devuelve como texto de 12 dígitos, conservando los ceros a la izquierda.
- El esquema se crea con `synchronize` de TypeORM. Para producción se usarían migraciones.
