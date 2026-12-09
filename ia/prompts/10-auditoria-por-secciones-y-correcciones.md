# Prompt 10: auditoría por secciones y correcciones

**Herramienta:** Claude Code


## 10a: revisión de criterios y reglas de negocio

> Revisa otra vez los criterios.

> ¿Y el alcance y las reglas de negocio?

**Respuesta de la IA:** probó la API en una base temporal. Encontró 500 con una fecha imposible y con un id fuera de rango, la subcategoría sin encabezado propio y, leyendo el código, que recargar tras editar un UPC duplicaba el producto.

## 10b: correcciones pedidas

> Sí, corrige estos puntos, sin commitear hasta que yo lo revise: (1) fecha imposible: validar que sea real y devolver 400 con mensaje por campo; (2) id fuera de rango al consultar, editar o eliminar: 404, no 500; (3) encabezado de la columna "Categoría / Subcategoría"; (4) Categorías del menú lateral: pantalla real de solo lectura con sus subcategorías, con el mismo estilo de la tabla de productos.

**Resultado:** validador de fecha en el DTO, `ProductIdPipe` y pantalla `/categories`.

## 10c: explicar antes de implementar

> Antes de implementar nada, explícame en 5 líneas qué criterio usarías para reconocer una fila ya cargada, qué pasa con los productos eliminados y editados, y qué cambia respecto a hoy. Espera mi confirmación. Después, revisa en el PDF la redacción exacta sobre cargar todas las filas y dime si dejar 6 en revisión y omitir 1 repetida la cumple, citando la frase. Si no la cumple del todo, propón qué agregar al README.

**Respuesta de la IA:** propuso guardar una huella por línea y concluyó que HU-01 #3 **no** se cumple del todo. El desarrollador pidió primero solo el texto del README y después, al revisar HU-01, aprobó las huellas.

## 10d: token al eliminar

> Revisa la sección 7.

> Sí, mejor usa DELETE.

**Resultado:** el Front elimina con `DELETE /products/:id` y el `token` en el body; `GET /products/:id/delete` sigue en la API.

## 10e: recarga sin duplicar

> Repetir la carga no duplica, pero falla si antes editaste un UPC; eso sí hay que corregirlo.

**Resultado:** tabla `imported_rows`. Verificado en una base temporal: tras cambiar un UPC, eliminar un producto y recargar, entraron 0.
