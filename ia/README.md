# Uso de IA en esta prueba

## Herramientas
- **Claude Code** (CLI/extensión de VS Code), modelo Claude Sonnet 5.5, en modo agéntico: lee archivos, ejecuta comandos y edita el repo con permiso del usuario.
- No se usaron otras herramientas de IA hasta el momento.

## Flujo de trabajo
1. **Lectura y análisis** del paquete (PDF, CSV, docker-compose) antes de escribir código → [planes/01-analisis-del-enunciado.md](planes/01-analisis-del-enunciado.md).
2. **Scaffold** de NestJS y Next.js, con commits pequeños.
3. **Skills del proyecto** (`.claude/skills/`) con buenas prácticas y reglas de la prueba, para que la IA trabaje con criterios fijados de antemano → [prompts/02-skills-de-buenas-practicas.md](prompts/02-skills-de-buenas-practicas.md).
4. **Revisión humana** de cada hito contra el PDF antes de seguir (auditoría de cumplimiento).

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

> Este documento se actualiza al cerrar cada hito.
