# Prompt 04: modelo y carga del CSV (HU-01)

**Herramienta:** Claude Code

**Prompts / decisiones del desarrollador:**
- "revisa y analiza el CSV, hay filas con errores" → la IA expuso el conflicto del enunciado: "cargar todas las filas tal como vienen" vs UPC único, numérico, de 12 dígitos y obligatorio.
- "¿cuáles son todas las que están en cuarentena o salieron y por qué?" → la IA consultó la tabla `rejected_rows` en la base y respondió con la lista real.
- "pegué otro [CSV], revisa si trae esos mismos errores" → se comparó con `cmp`: era idéntico byte a byte a `data/productos.csv`.

**Resultado verificado (ejecutado contra PostgreSQL):** 120 filas = 113 en catálogo + 6 en cuarentena + 1 repetida omitida (5 categorías y 17 subcategorías, tras corregir el Id 108; ver plan 02). Segunda ejecución: 0 insertados (idempotente). `POST /load` devuelve el mismo resumen. Usuarios `admin@prueba.local` y `manager@prueba.local` creados.

**Revisión humana:** el desarrollador eligió la política y pidió la lista completa de filas afuera; se comprobó cada una contra las líneas del CSV (ver plan 02).
