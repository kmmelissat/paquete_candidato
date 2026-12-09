# Plan 02: política de carga del CSV

## Modelo
`categories (code PK)` 1:N `subcategories (code PK, category_code FK)` 1:N `products (id, source_id, upc_code bigint UNIQUE, …, sub_category_code FK)`. Más `users` y `rejected_rows` (cuarentena). El esquema lo crea TypeORM (`synchronize`), sin archivos de migración. El UPC se guarda como `bigint` y se expone con ceros a la izquierda.

## Política (opción A)
Se normaliza solo lo que se puede corregir sin adivinar; el resto va a cuarentena con su motivo y la línea original. Ninguna fila se pierde: todas quedan contabilizadas.

| Línea | Id | Tratamiento | Motivo |
|---|---|---|---|
| 17 | 2 | Omitida (repetida) | Idéntica a la línea 3 (mismo Id y mismo UPC) |
| 54 | 107 | Cargada, normalizada | Espacios en el UPC |
| 76 | 111 | Cargada | Descripción vacía (no es obligatoria en el enunciado) |
| 86 | 113 | Cargada, normalizada | CategoryCode vacío; se deduce `LIM` desde la subcategoría `LIM-PAP` |
| 106 | 116 | Cargada, normalizada | Fecha `15/03/2026 10:00` → `2026-03-15T10:00:00Z` (se asume dd/MM/yyyy en UTC) |
| 116 | 118 | Cargada, normalizada | Descripción con coma sin comillas, se vuelve a unir |
| 62 | 108 | Cargada, normalizada | Códigos en minúsculas (`lac`, `lac-yog`): se pasan a mayúsculas (`LAC`, `LAC-YOG`) |
| 11 | 101 | Cuarentena | UPC duplicado: ya lo usa el Id 9 |
| 32 | 103 | Cuarentena | UPC de 11 dígitos |
| 39 | 104 | Cuarentena | UPC en notación científica (`4.24E+11`) |
| 45 | 105 | Cuarentena | UPC con letra O (`32871O122691`) |
| 81 | 112 | Cuarentena | La subcategoría `LAC-LEC` pertenece a `LAC`, no a `BEB` |
| 91 | 114 | Cuarentena | SubCategoryCode vacío |

## Idempotencia
Categorías, subcategorías y productos usan `ON CONFLICT DO NOTHING`. Usuarios: upsert por `username`. La cuarentena se reemplaza completa en cada carga. Todo en una transacción.

## Ejecución
`cd api && npm run load` o `POST /load` (sin token, permitido por el enunciado).

## Resultado actual
120 filas = **113** en el catálogo (5 categorías, 17 subcategorías) + **6** en cuarentena + **1** repetida omitida. La segunda carga inserta 0.

> Corrección: una versión anterior de este plan y de la carga no normalizaba mayúsculas y creó una categoría `lac` y una subcategoría `lac-yog` fantasma (6 categorías, 18 subcategorías). Ver el hallazgo del Id 108 en `../README.md`.
