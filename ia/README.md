# Uso de IA en esta prueba

## Herramientas
- **Claude Code** (CLI/extensión de VS Code), modelo Claude Sonnet 5.5, en modo agéntico: lee archivos, ejecuta comandos y edita el repo con permiso del usuario.
- No se usaron otras herramientas de IA hasta el momento.

## Flujo de trabajo
1. **Lectura y análisis** del paquete (PDF, CSV, docker-compose) antes de escribir código → [planes/01-analisis-del-enunciado.md](planes/01-analisis-del-enunciado.md).
2. **Scaffold** de NestJS y Next.js, con commits pequeños.
3. **Skills del proyecto** (`.claude/skills/`) con buenas prácticas y reglas de la prueba, para que la IA trabaje con criterios fijados de antemano → [prompts/02-skills-de-buenas-practicas.md](prompts/02-skills-de-buenas-practicas.md).
4. **Revisión humana** de cada hito contra el PDF antes de seguir (auditoría de cumplimiento).
5. **Paso 1: configuración y conexión a PostgreSQL** (variables validadas, CORS, TypeORM) → [prompts/03-configuracion-y-conexion-bd.md](prompts/03-configuracion-y-conexion-bd.md).
6. **Paso 2: modelo y carga del CSV** (HU-01) → [prompts/04-modelo-y-carga-del-csv.md](prompts/04-modelo-y-carga-del-csv.md) y [planes/02-politica-de-carga-del-csv.md](planes/02-politica-de-carga-del-csv.md).

**Regla de trabajo fijada por el desarrollador:** la IA no hace `git commit` ni `git push` sin avisar y recibir confirmación; el historial de commits lo controla el desarrollador.

Prompts en [prompts/](prompts/), planes en [planes/](planes/).

## Qué se aceptó, modificó y descartó

| Qué generó la IA | Decisión | Por qué |
|---|---|---|
| Análisis del PDF con requisitos y riesgos | **Aceptado** | Verificado contra el PDF; el texto se extrajo con `pypdf` porque no había `pdftotext`. |
| Hallazgo de 11 tipos de problemas en `productos.csv` | **Aceptado, verificado** | Se revisó fila por fila con un script; son datos del CSV, no suposiciones. |
| Recomendación de normalizar lo seguro y rechazar lo irrecuperable en la carga | **Pendiente de decisión** | El enunciado dice "cargar todas las filas tal como vienen", pero también exige UPC único de 12 dígitos; hay conflicto. |
| Scaffold de NestJS con Vitest | **Pendiente** | El extra HU-E1 pide Jest; se decidirá si se cambia. |
| `npm i` de la API falló con error de npm (`edgesOut`) | **Modificado** | Se resolvió con `--legacy-peer-deps`; se verificó que `nest build` compila. |
| Skills/carpetas `.claude` y `.agents` que generaron los scaffolds | **Descartado** | Ruido ajeno a la prueba; se añadieron al `.gitignore`. |
| Contenido de las guías de buenas prácticas pegadas por el usuario | **Modificado** | Se adaptaron al proyecto y se marcó que el contrato del enunciado (token en body, secreto desde el cliente, contraseñas legibles, delete por GET) prevalece sobre la práctica ideal, documentándolo como decisión. |
| `.env`, `.env.example` y `docker-compose.yml` en la raíz | **Modificado** | La IA los dejó en la raíz (el compose los lee de ahí). El desarrollador decidió moverlos a `api/` y tener un único `.env` ahí. Se ajustó el montaje del CSV a `../data:/data:ro`. |
| Módulo de telemetría `@nestjs/observe` que trae el scaffold de Nest | **Descartado** | Envía datos a un servicio externo y no es necesario para la prueba. |
| `JWT_EXPIRES_IN=1h` del `.env.example` original | **Descartado** | El enunciado dice que el token no expira; dejarlo confundiría. |
| `JWT_SECRET` en el `.env` de la API | **Descartado** | El enunciado dice que la API firma y valida con el secreto del header `X-Jwt-Secret`. Si el header falta, la API responde error (sin secreto de respaldo), para no permitir firmar ni validar tokens sin que el Front lo envíe. Decisión del desarrollador. |
| `DB_SYNCHRONIZE=true` (TypeORM crea tablas desde las entidades) | **Aceptado** | El enunciado permite "migraciones o mecanismo equivalente del ORM"; el desarrollador no quiere archivos de migración. Se documentará en el README como decisión (no recomendado en producción). |
| `tsconfig.build.tsbuildinfo` rastreado por git | **Modificado** | Es un artefacto de compilación; se ignoró con `*.tsbuildinfo` y se sacó del repo. |
| Primer intento de levantar PostgreSQL | **Falló, resuelto por el desarrollador** | Docker Desktop no podía montar `~/Downloads` (`operation not permitted`, permiso de macOS). El desarrollador dio el permiso a Docker y la base quedó `healthy`; se verificó con `select 1` y que el CSV se ve en `/data`. |
| La IA hizo commits sin avisar | **Corregido** | El desarrollador lo objetó; se guardó la regla de no commitear sin confirmación (memoria de la herramienta y skill `conventional-commits`). Un commit se corrigió con `--amend` (aún sin publicar) porque incluía un archivo que debía estar ignorado. |
| Cargar solo las filas válidas y descartar el resto | **Descartado** | Contradice "no queremos perder ningún registro" (HU-01). Se eligió la opción A: catálogo limpio + tabla de cuarentena `rejected_rows` que conserva la fila original y el motivo. Decisión del desarrollador entre dos alternativas presentadas por la IA. |
| Cargar las 120 filas literalmente (UPC como texto, sin unicidad) | **Descartado** | Rompe tres reglas explícitas: UPC único, numérico de 12 dígitos y obligatorio. |
| Corregir el UPC con letra O (`32871O122691` → `328710122691`) | **Descartado (por ahora)** | Es una conjetura; no se inventan datos. Queda en cuarentena. |
| Rechazar la fila Id 50 por reutilizar un Id de origen | **Error de la IA, corregido** | La carga la rechazó, pero es un producto distinto con UPC válido y único; el enunciado exige UPC único, no Id único. Se quitó la validación y el índice de `source_id` dejó de ser único. Se detectó al leer el resultado de la carga, no por una prueba previa. |
| Fila Id 112 (subcategoría `LAC-LEC` con categoría `BEB`) | **Hallazgo de la validación** | La IA no la había detectado al revisar el CSV a mano; apareció al aplicar la regla "la subcategoría debe pertenecer a la categoría". Va a cuarentena. |
| Cuarentena que acumula filas viejas entre cargas | **Modificado** | La IA usaba upsert por línea y dejaba filas obsoletas (la del Id 50 quedó tras corregir la regla). Ahora la tabla se reemplaza completa en cada carga, dentro de la transacción. |
| Reescribir productos existentes al recargar el CSV | **Descartado** | `ON CONFLICT DO NOTHING`: recargar no duplica ni pisa ediciones hechas desde la API. |
| Segundo `productos.csv` en la raíz (copia para comparar) | **Descartado** | Era idéntico a `data/productos.csv`; el desarrollador lo borró. |

> Este documento se actualiza al cerrar cada hito.
