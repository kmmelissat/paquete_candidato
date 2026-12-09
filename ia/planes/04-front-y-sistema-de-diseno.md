# Plan 04: arquitectura del front y sistema de diseño

## Decisiones de diseño
- **Tokens como variables CSS con `light-dark()`:** por defecto sigue la preferencia del sistema; `data-theme="light|dark"` en `<html>` la sobrescribe (para el interruptor manual). Evita duplicar los valores oscuros.
- **Nombres de color propios en Tailwind** (`bg-page`, `text-fg`, `text-fg-muted`, `border-line`, `bg-brand`…) en vez de `text-text-primary`, que resultaba confuso. Las variables CSS conservan los nombres del sistema de diseño.
- **Texto sobre marca y peligro:** tokens `on-brand` y `on-danger` (blanco en claro, oscuro en modo oscuro) para mantener contraste AA, porque en oscuro el color de marca es un azul claro.
- **Ocre solo decorativo:** como texto sobre blanco no cumple contraste AA.
- **Panel de marca con colores fijos** (no tokens), para que no cambie en modo oscuro, como pedía el brief.
- **Animaciones:** transiciones de botones (160 ms, `scale(0.97)` al presionar, curva ease-out fuerte, sin `transition: all`) y entrada suave de errores con `@starting-style`. Criterio tomado de las guías de `emilkowalski/skills`, leídas a través de un resumen; el plugin no se instaló.
- **Layout principal y pantalla de Productos (brief del desarrollador, "Productos / Lista v3" de Figma):** marco navy con el menú directamente encima y el contenido en un panel flotante (esquinas de 20 px, scroll solo dentro del panel). Componentes: `AppShell`, `Sidebar`, `TopBar`, `StatCard`, `ProductsTable`, `RowMenu` y `FilterChip`.
  - **Datos reales en las tarjetas:** total, categorías distintas y actualizados en 7 días, calculados con el listado. Sin los porcentajes del diseño de ejemplo. Con los datos actuales "Actualizados (7 días)" da 0 porque las fechas del CSV son de 2025 y 2026.
  - **"Cargar CSV" no existía en el front** aunque el brief decía que "sigue funcionando": se añadió `api.loadCsv()` sobre `POST /load` (sin token, como permite el enunciado), solo visible para admin.
  - **Menú de fila con `position: fixed`:** la tarjeta de la tabla tiene `overflow: hidden` (lo pide el brief) y recortaba un menú absoluto en las últimas filas.
  - **Colores:** se usaron los tokens del sistema de diseño (claro/oscuro); solo el marco navy y el menú llevan colores fijos. Desviaciones: el UPC usa `text-fg/85` en vez de `#3C434F`, y el borde del botón "Cargar CSV" usa `#C3C8D0` fijo.
  - **Logo claro:** se creó `public/logo-light.svg` a partir del logo del desarrollador, cambiando solo los colores; el original no se tocó.
  - **Pendiente:** los diálogos (detalle, formulario, eliminar) 
  - **No verificado:** el cambio automático cuando el sistema cambia de tema mientras la página está abierta (el código escucha el evento, pero no lo probé).
- **Vista temporal `/design`** para revisar los tokens paso a paso; se eliminará al terminar el rediseño.

## Proceso
Un paso por vez, revisado por el desarrollador antes de continuar; la IA no hace commits. Pasos hechos: 1 (tokens y tipografía) y el login. Pendientes: primitivas (Button, Input, Badge), cabecera con interruptor de tema, listado, diálogos y revisión de contraste y modo oscuro.

- **Tarjetas de resumen eliminadas (08h):** la pantalla de Productos ya no tiene `StatCard`; el conteo útil queda en "Mostrando X de N". Lo propuso y decidió el desarrollador.
