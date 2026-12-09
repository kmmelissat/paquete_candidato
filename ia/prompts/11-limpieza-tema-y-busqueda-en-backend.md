# Prompt 11: limpieza, modo claro/oscuro y búsqueda en el backend

**Herramienta:** Claude Code

> Los mensajes del desarrollador tienen la redacción y la ortografía corregidas; el contenido no cambia. Los briefs largos están resumidos (…).

## 11a: auditoría de estructura y limpieza

> ¿Está bien la estructura de ambas carpetas? ¿Sigue buenas prácticas, DRY y modularidad?

> Aplica los pasos 1 y 2 de tu plan (…). NO dividas products-screen.tsx. Cuando termines, corre lint y build, y prueba en el navegador. Sin commits todavía.

**Resultado:** se quitó el scaffold y código sin uso; `Badge`, `useRequireSession` y constantes unificadas. La prueba en navegador encontró que los avisos de campo obligatorio no se quitaban al elegir de la lista.

## 11b: modo claro/oscuro

> Mejora el modo claro/oscuro: que cambie TODO el layout, incluida la sidebar, y que la transición se sienta pulida (tokens, View Transitions desde el botón, botón sol/luna, atajo D, carga sin parpadeo…).

> Siento que le falta padding a la sidebar; está muy pegada a los bordes.

**Resultado:** tokens por tema, transición circular con fallback y más espacio en la sidebar. La IA informó que los colores de borde pedidos no alcanzan 3:1; se mantuvieron los valores del desarrollador.

## 11c: búsqueda, filtros y paginación

> ¿Queda alguna búsqueda, filtro o paginación en el front? Todo eso debe ser backend.

> ¿Siempre con buenas prácticas?

**Resultado:** `GET /products` y `GET /categories` aceptan parámetros. Tras la autocrítica se añadieron pruebas, un DTO de categorías, el escape de comodines compartido y menos peticiones.
