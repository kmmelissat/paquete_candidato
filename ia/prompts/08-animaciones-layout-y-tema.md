# Prompt 08: animaciones, orden de commits, layout de la aplicación y tema

**Herramienta:** Claude Code (Sonnet 5.5). Mensajes del desarrollador copiados tal como los escribió; las respuestas de la IA van resumidas.

## 08a: animaciones de botones y errores

> mm necesito que los botones tengan hover y animacion al click, y que la transicion de cuando aparece el error sea suave podes usar skills https://github.com/emilkowalski/skills

**Respuesta de la IA:** leyó las guías del repositorio a través de un agente de lectura de páginas (llegaron parafraseadas, no los archivos originales) y aplicó el criterio: transición solo de las propiedades que cambian, `scale(0.97)` al presionar, curva ease-out fuerte, entrada de errores con `@starting-style`, y `prefers-reduced-motion`. **No instaló el plugin.** No pudo ver el movimiento, solo comprobar el CSS generado.

## 08b: brief del layout y la pantalla de Productos (pegado por el desarrollador)

> Rediseña el layout principal y la pantalla de Productos para que queden igual al diseño de Figma. Frame "Productos / Lista v3" (página Products): https://www.figma.com/design/VADiFCJvUe6udgqrRY0Sr8?node-id=22-27
>
> CONCEPTO DEL LAYOUT: Un marco navy #1E3A5F que "abraza" todo: la sidebar vive directamente sobre ese fondo (sin caja blanca ni borde) y el contenido es un panel flotante con esquinas de 20px, fondo #F5F6F8, con 12px de margen arriba, abajo y a la derecha. Pantalla completa, sin scroll del marco: solo hace scroll el contenido dentro del panel.
>
> SIDEBAR (248px, texto claro sobre navy): logo horizontal arriba a la izquierda en su versión clara (caja en tonos #D5E1EF / #8FA9C9 / #5E7FA8, "Catálogo" blanco y "UPC" #A9BDD6); ítems con ícono de línea de 20px: Dashboard, Productos, Categorías, Inventario; sección "Gestión" (12px, #8FA9C9): Proveedores, Reportes, Usuarios. Ítem inactivo: texto #D5E1EF, ícono #A9BDD6, 14px Medium; hover: fondo blanco al 8%. Ítem activo: fondo blanco al 14%, texto y ícono blancos, 14px SemiBold, radio 10px. Abajo, separado por una línea blanca al 14%: Configuración y Ayuda; y debajo la tarjeta de usuario (fondo blanco al 8%, radio 12px): avatar circular #8FA9C9 de 32px, email en blanco 12px, rol en #8FA9C9 12px, y botón de cerrar sesión a la derecha. 
>
> PANEL DE CONTENIDO: top bar de 68px con borde inferior #DDE0E5, breadcrumb "Catálogo / Productos", buscador de 340px (fondo #F5F6F8, radio 12px, placeholder "Buscar productos o UPC…", chip "⌘K") y campana con punto. Contenido con padding 40px: título "Productos" (26px Bold) con subtítulo "Administra el catálogo de productos y sus códigos UPC."; botones "Cargar CSV" y "Nuevo producto" (el rol manager no ve botones de crear, cargar, editar ni eliminar); tres tarjetas de resumen con datos reales (Total de productos, Categorías, Actualizados (7 días)), sin los porcentajes del diseño; chips de filtro (Categoría, Subcategoría, Fecha de alta) conectados al filtrado actual si ya existe, y "Mostrando X de N"; tabla en tarjeta blanca (Producto, UPC, Categoría, Alta, Modificado), badge de categoría, fechas "26 nov 2025" en es-SV, menú ••• por fila con Ver, Editar y Eliminar (rojo, con confirmación), y pie con "Página X de Y" y paginación numérica.
>
> ESTILO: Plus Jakarta Sans, sin degradados ni sombras fuertes, un solo acento (navy), transiciones de 150ms. RESPONSIVE: debajo de 1024px la sidebar se oculta detrás de un botón de menú y el panel ocupa todo el ancho. Organiza en componentes: AppShell, Sidebar, TopBar, StatCard, ProductsTable, RowMenu.

**Respuesta de la IA:** implementó los seis componentes y añadió `FilterChip`. **

## 08e: logo 

> cambie el logo

**Respuesta de la IA:** el desarrollador reemplazó los archivos del logo (`logo_horixontal.svg` y `logo_favicon.svg`); la IA los conectó al componente `Logo` y al favicon, y quitó el `favicon.ico` por defecto.

## 08f: formulario, dropdowns y capa de animaciones 

**Trozo 1 (dependencias):

>DEPENDENCIAS (únicas nuevas permitidas)
> - Radix UI para accesibilidad: @radix-ui/react-dialog, @radix-ui/react-select, @radix-ui/react-dropdown-menu (y @radix-ui/react-alert-dialog para confirmar eliminar). Si el proyecto ya usa shadcn/ui, úsalo.
> - motion (motion/react) SOLO para entrada/salida de filas y animación de layout. Todo lo demás (hover, press, focus, dropdowns, modal) con CSS transitions/keyframes.

**Respuesta de la IA:** instaló solo `react-dialog`, `react-alert-dialog` y `react-select` (faltan `react-dropdown-menu` y `motion`) 

**Trozo 2 (tokens de movimiento y botones):**

> TOKENS DE MOVIMIENTO (defínelos como variables CSS en globals.css y úsalos en todo): --ease-out: cubic-bezier(0.23, 1, 0.32, 1); --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1); --dur-press: 120ms; --dur-fast: 150ms; --dur-base: 200ms; --dur-slow: 280ms. Reglas: nada por encima de 300ms en la UI. Las salidas son más rápidas que las entradas (~70% de la duración). Nunca uses ease-in para entradas ni "linear" salvo spinners. Anima solo transform y opacity (nada de width/height/top/left salvo el colapso de fila al eliminar).
>
> BOTONES: Press: al :active, scale(0.97) con transition transform var(--dur-press) var(--ease-out). Hover: solo dentro de @media (hover: hover) and (pointer: fine), cambio de fondo en var(--dur-fast), sin mover el botón. Primario "Nuevo producto" y "Crear producto": navy #1E3A5F (hoy se ve casi negro), hover #172F4D. Estado de carga: el botón NO cambia de ancho; reemplaza el texto por un spinner (fade 150ms) y desactívalo; al terminar, un check breve (200ms) antes de cerrar el modal. Focus visible: anillo navy de 2px con offset 2px, que aparece con transition.

**Respuesta de la IA:** tokens en `:root` y todo el CSS de animación pasado a usarlos (salidas con `calc(var(--dur-base) * 0.7)`), variante `hover` de Tailwind restringida a `(hover: hover) and (pointer: fine)`, anillo de foco siempre presente pero transparente para que solo cambie de color con transición, y un `LoadingButton` que mantiene el texto invisible en su lugar (el ancho no cambia) con spinner y check superpuestos. Se usa en el formulario (con check de ~450 ms antes de cerrar), en la confirmación de eliminar y en "Cargar CSV". **Observación:** el primario ya usaba el token `bg-brand`, que en modo claro es `#1E3A5F`; si se veía casi negro era el estilo anterior (`zinc-900`).

**Trozo 3 (modal):**

> MODAL (Radix Dialog)
> - Overlay: fondo navy #0E1B2E al 40% con backdrop-blur de 2px, fade en var(--dur-fast).
> - Contenido: entra con opacity 0 → 1 y scale(0.96) → 1 + translateY(4px) → 0 en var(--dur-base) var(--ease-out). NUNCA arranques desde scale(0). Sale en 140ms con opacity y scale(0.98).
> - Centrado, ancho 560px, radio 20px, padding 28px, borde #DDE0E5, sin sombra pesada (una sombra muy suave de 0 8px 30px rgba(14,27,46,.12)).
> - Esc y clic fuera cierran; focus trap y devolución de foco al botón que lo abrió (lo da Radix).
> - Si hay cambios sin guardar y el usuario cierra, pide confirmación en un mini diálogo.
> - Respeta prefers-reduced-motion: sin transform, solo fade de 100ms.

**Respuesta de la IA:** estilos compartidos en `dialog-styles.ts`, keyframes ajustados a los valores pedidos y modo de movimiento reducido con fundido de 100 ms. El formulario avisa a la pantalla si hay cambios sin guardar o un guardado en curso; con cambios sin guardar, Esc, clic fuera, la X y Cancelar abren el mini diálogo "¿Descartar los cambios?" ("Seguir editando" / "Descartar"); mientras guarda, el cierre se ignora. **Decisión de la IA no pedida:** el mini diálogo no vuelve a desenfocar el fondo (si no, el formulario quedaba borroso dos veces).

**Trozo 4 (formulario, dropdowns, menú de filas, tabla, avisos y accesibilidad):**

> FORMULARIO 
> - Encabezado: título "Nuevo producto" / "Editar producto" (20px SemiBold) con un subtítulo gris de una línea, y botón X arriba a la derecha.
> - Etiquetas arriba de cada campo, 13px Medium #3C434F; asterisco rojo #B83A3A para los obligatorios. Unifica la ortografía ("Subcategoría", no "SubCategoría").
> - Inputs: alto 44px, radio 12px, borde #DDE0E5, fondo blanco, texto 14px. Hover: borde #C3C8D0. Focus: borde navy #1E3A5F con anillo de 3px navy al 15%, con transition de borde y box-shadow en var(--dur-fast).
> - UPC: inputMode="numeric", solo dígitos, tabular-nums, font mono ligera. Muestra un contador "7/12" discreto a la derecha si el UPC es de 12 dígitos; valida longitud únicamente si el API ya lo exige.
> - Validación: al blur y al enviar, no mientras escribe. El mensaje de error aparece debajo con fade + translateY(-4px → 0) en 150ms, borde del campo en rojo. Al enviar con errores, lleva el foco al primer campo inválido.
> - Auditoría: en CREAR no muestres el bloque de auditoría (no tiene sentido mostrar fechas que aún no existen). En EDITAR y VER muéstralo como una sección plegable "Auditoría" (cerrada por defecto, chevron que rota 180° en 200ms), con los campos de solo lectura, fechas formateadas en es-SV (por ejemplo "9 dic 2026, 14:43") y el valor UTC original en un tooltip nativo (title).
> - Pie del modal: Cancelar (secundario) y Guardar (primario) alineados a la derecha. Atajo: Cmd/Ctrl+Enter envía.
> - En VER (solo lectura), muestra los mismos campos deshabilitados con estilo de "valor", sin inputs.
>
> DROPDOWNS CUSTOM (Radix Select, nada de <select> nativo)
> - Trigger igual que un input (44px, radio 12px, chevron a la derecha que rota 180° al abrir).
> - Contenido: fondo blanco, borde #DDE0E5, radio 12px, padding 4px, sombra suave, max-height 280px con scroll.
> - Animación de apertura: opacity 0 → 1 y scale(0.95) → 1 en 150ms con var(--ease-out), con transform-origin en el punto del trigger (usa var(--radix-select-content-transform-origin)). Cierre en 100ms.
> - Ítems: alto 36px, radio 8px, hover/teclado con fondo #EAF0F7, seleccionado con check navy a la derecha. Navegación por teclado completa (viene de Radix).
> - Categoría: muestra "BEB · Bebidas" (código en un badge pequeño + nombre si lo tienes; si solo hay código, solo el badge).
> - Subcategoría: DEPENDIENTE. Deshabilitada con placeholder "Primero elige una categoría" hasta que haya categoría. Al cambiar la categoría, limpia la subcategoría y haz un fade de 120ms del trigger para señalar que se reinició. Si hay más de 8 opciones, agrega un campo de búsqueda dentro del dropdown.
> - Los filtros de la tabla (Categoría, Subcategoría, Fecha de alta) usan el mismo componente, en versión chip.
>
> MENÚ DE ACCIONES POR FILA (Radix DropdownMenu)
> - Botón ••• de 32px, radio 8px, fondo #F5F6F8 en hover, press scale(0.95).
> - El menú abre con la misma animación (scale 0.95 → 1, 150ms, origen top-right desde el trigger). Ítems: Ver, Editar, y Eliminar en rojo #B83A3A con separador encima.
> - Eliminar abre un AlertDialog con la misma animación del modal: "¿Eliminar este producto?", el nombre y UPC del producto en negrita, botón destructivo rojo y Cancelar. El destructivo muestra spinner al enviar.
>
> TABLA Y MOVIMIENTO DE FILAS
> - Carga inicial y cambio de página: las filas entran con opacity 0 → 1 y translateY(6px) → 0, en var(--dur-base) var(--ease-out), con stagger de 30ms por fila (máximo 10 filas, o sea 300ms de cola total). NO re-animes todo mientras se filtra o escribe en el buscador: solo anima las filas que aparecen de nuevo.
> - Mientras carga: skeleton de filas con un shimmer muy sutil (gradiente gris claro, 1.4s, ease-in-out). El skeleton tiene la misma altura que las filas reales para que no salte el layout.
> - Hover de fila: fondo #F5F6F8 con transition 120ms (solo con hover: hover). El botón ••• aparece completo en hover; en táctil siempre visible.
> - Crear producto: la fila nueva entra arriba con un resaltado de fondo navy al 8% que se desvanece en 1.2s.
> - Editar: la fila actualizada hace el mismo resaltado.
> - Eliminar: la fila sale con opacity → 0 y translateX(-8px) en 180ms, y luego colapsa su alto en 200ms (var(--ease-in-out)) mientras las demás suben (usa AnimatePresence + layout de motion, con initial={false} para no animar en el primer render).
> - Ordenar por columna: transición de 200ms al reordenar usando layout de motion.
> - Paginación: el contenido cambia con un fade de 120ms, sin saltos de alto (min-height en el contenedor de la tabla).
> - Números con font-variant-numeric: tabular-nums en UPC, fechas y tarjetas de resumen. Las cifras de las tarjetas de resumen cuentan hacia arriba al cargar (400ms, ease-out, solo la primera vez).
> - Badge de categoría y chips: sin animación propia, solo transition de color.
>
> FEEDBACK
> - Toasts (sonner si ya está; si no, uno propio mínimo) abajo a la derecha para: "Producto creado", "Cambios guardados", "Producto eliminado" (con botón "Deshacer" 5s si el API lo permite, si no, sin deshacer), "CSV cargado: N productos". Entran con translateY(8px) + opacity en 200ms, salen en 150ms.
> - Errores del API: toast rojo con mensaje claro en español, y el modal se queda abierto con los datos.
>
> ACCESIBILIDAD Y RENDIMIENTO
> - @media (prefers-reduced-motion: reduce): quita transform y stagger, deja solo fades de 100ms.
> - will-change solo durante la animación, no permanente.
> - Nada de layout shift: reserva alturas.
> - Todo con teclado: Tab, Esc, flechas en dropdowns, Enter para elegir.

**Respuesta de la IA:** instaló `@radix-ui/react-dropdown-menu` y `motion`, y implementó el trozo completo en una sola pasada (formulario nuevo, `Select` con variante chip y buscador, `RowMenu` con DropdownMenu, tabla con filas animadas por `motion`, ordenación por columna, skeleton, resaltado, cifras que cuentan hacia arriba, `Toast` propio, sonner no está instalado).

**Decisiones de la IA que el brief no cerraba (revisar):**
- **Orden por defecto: "Alta" descendente.** El API devuelve por Id ascendente y un producto nuevo quedaría en la última página; para que "la fila nueva entra arriba" se cumpla sin trucos, la lista abre ordenada por fecha de alta, más recientes primero. Al crear se limpian búsqueda y filtros y se vuelve a la página 1.
- **Sin "Deshacer" en eliminar:** el API no tiene restauración; recrear el producto daría otro Id y otras fechas, así que no sería deshacer de verdad.
- **Categoría solo con badge:** el API solo devuelve el código, no el nombre ("BEB · Bebidas" no es posible sin inventarlo).
- **Auditoría al editar muestra lo guardado** (no la nueva fecha de modificación, que se calcula al enviar). En crear no se muestra, pero los campos de auditoría se siguen enviando.
- **Errores 400 del API** se listan en el formulario; el resto (red, 500, categorías que no cargan) sale como aviso rojo y el modal se queda abierto.
- **"Colapso de alto" al eliminar:** en una tabla real no se puede animar la altura de una fila, así que la fila sale (180 ms) y las demás suben con `layout` (200 ms, `ease-in-out`).
- **Paginación:** el cambio de página usa la misma entrada escalonada de las filas, no un fundido aparte.
- **Etiquetas de 13px con `text-fg/85`** en lugar de `#3C434F` fijo (modo oscuro), y botón "Guardar" en lugar de "Crear producto"/"Guardar cambios".

## 08g: ajuste del movimiento de la tabla (mensaje del desarrollador, tal cual)

> Ajusta el movimiento de la tabla de productos: se siente brusco y largo. Es una acción de uso constante, así que el movimiento debe ser mínimo y casi invisible.
>
> CAMBIOS
> 1. Quita el stagger por fila por completo. Nada de delays acumulados.
> 2. Carga inicial: solo un fade de opacity 0 → 1 en todo el cuerpo de la tabla (una sola vez, 150ms, ease-out). Sin translateY ni scale en las filas.
> 3. Cambio de página, ordenar por columna, filtrar y buscar: SIN animación de entrada. El contenido cambia al instante. Solo conserva la altura mínima para que no salte el layout.
> 4. Quita la propiedad layout de las filas en ordenar, filtrar y paginar. Si una fila se reordena, que lo haga al instante.
> 5. Eliminar: la fila hace fade a opacity 0 en 120ms (sin translateX) y, de inmediato, las filas de abajo suben con un layout de 160ms ease-out cubic-bezier(0.23, 1, 0.32, 1). Usa AnimatePresence con mode="popLayout" para que no haya espera entre la salida y la subida.
> 6. Crear y editar: conserva el resaltado de fondo navy al 8% que se desvanece, pero en 800ms en vez de 1.2s. Sin movimiento de la fila.
> 7. Skeleton: mantenlo, pero baja el shimmer a algo apenas perceptible, y desaparece con un fade de 100ms al llegar los datos (sin que las filas "entren").
> 8. Hover de fila: conser  va el fondo con transition de 100ms.
> 9. Las tarjetas de resumen: la cuenta hacia arriba se queda, pero baja a 300ms.
>
> Reglas generales para todo lo de la tabla: ninguna animación de más de 200ms, nada se mueve en el eje horizontal, y con prefers-reduced-motion todo es instantáneo salvo el resaltado.
>
> Muéstrame el resultado y no hagas commit todavía.

### Qué se hizo y decisiones de la IA
- **Sin stagger ni entrada por fila.** El cuerpo de la tabla se funde una sola vez (150 ms) al llegar los datos; ordenar, filtrar, buscar y paginar son instantáneos y conservan la altura mínima.
- **`layout` solo mientras se elimina.** Las filas solo llevan `layout` cuando hay una eliminación en curso; así ordenar, filtrar y paginar nunca animan posiciones. Con `AnimatePresence mode="popLayout"` la fila sale con opacidad (120 ms, sin movimiento horizontal) y las de abajo suben en 160 ms.
- **Esqueleto como capa superpuesta**, no como filas reales: se desvanece en 100 ms mientras el cuerpo real aparece debajo, de modo que las filas no "entran". Shimmer bajado (gradiente al 30 %).
- **Resaltado de crear/editar a 800 ms**, hover de fila a 100 ms, cuenta de las tarjetas a 300 ms.
- **Decisión de la IA, no pedida:** `popLayout` saca la fila que sale del flujo de la tabla y sus celdas se encogían a su contenido. Se fijaron los anchos de columna (`table-fixed` con `colgroup` y el mismo ancho en cada celda) y el esqueleto usa las mismas columnas. Efecto colateral: el ancho mínimo de la tabla subió de 760 a 960 px (en pantallas estrechas se desplaza en horizontal dentro de su tarjeta).

## 08h: quitar las tarjetas de resumen (mensaje del desarrollador, tal cual)

> Quita las 3 tarjetas de resumen (StatCard) de la pantalla de Productos y elimina el componente si ya no se usa en otro lugar. Se ven genéricas y el dato de "Actualizados (7 días)" no aporta.

- **Qué se hizo:** se quitaron las tres tarjetas, el cálculo de "Actualizados (7 días)" y los imports de íconos que quedaron sin uso. `StatCard` solo se usaba en esa pantalla, así que se eliminó `stat-card.tsx` (queda como borrado sin commitear, porque el archivo ya estaba en un commit anterior).
- **Verificación:** lint y `tsc` limpios, ninguna referencia pendiente y captura real: la pantalla muestra título, filtros y tabla sin hueco. Se conserva el contador "Mostrando X de N".
- **Decisión del desarrollador** (criterio de producto): el resumen "se veía genérico" y uno de sus datos no aportaba; el contador de resultados y el total ya cubren lo útil.

## Comprobaciones de la IA
- El cambio de tema con clic y recarga se comprobó; **no** se comprobó el cambio automático cuando el sistema cambia de tema con la página abierta.
- El menú ••• se vio abierto en una fila central; **no** se probó que se abra hacia arriba en las últimas filas.
- "Cargar CSV": se midió el ancho del botón antes, durante y después de la carga (138,14 px las tres veces) y que se desactiva y se reactiva; `POST /load` responde con CORS correcto.
- Flujo del modal probado en el navegador con eventos reales: Esc sin cambios cierra directo; con cambios abre la confirmación; "Seguir editando" conserva el formulario; "Descartar" cierra ambos.
- Flujo completo con clics y teclado reales (CDP): crear con Cmd+Enter, foco al primer campo inválido, UPC solo dígitos con contador 12/12, selects dependientes, aviso, fila nueva arriba y resaltada, Ver con auditoría plegable y fechas es-SV con el UTC en `title`, buscador dentro del filtro de subcategoría (18 opciones), ordenar por columna, eliminar con confirmación y salida de la fila (el total volvió a 113), y el rol manager (solo "Ver", sin botones de crear ni cargar). El producto de prueba se creó y se eliminó.
- **No verificado:** el anillo de foco animado ni el check de guardado en movimiento (solo capturas fijas y medidas en el DOM); `prefers-reduced-motion`; el skeleton (la API responde demasiado rápido para verlo); el cambio de página con la entrada escalonada; la cuenta hacia arriba de las tarjetas; ni la apertura hacia arriba del menú ••• en las últimas filas.
- **Tabla con movimiento mínimo (08g):** se muestreó con eventos reales una eliminación (producto temporal creado y eliminado): la fila sale con opacidad en ~120 ms, las de abajo suben 57 px en ~145 ms y no hay desplazamiento horizontal; no quedan animaciones CSS ni estilos de entrada en las filas tras la carga y ordenar no aplica ningún `transform`. El esqueleto se vio retrasando solo la petición de productos (50 celdas) y desaparece al llegar los datos.
- **No verificado (08g):** `prefers-reduced-motion`, la cuenta hacia arriba de las tarjetas en movimiento y el cambio de página.
