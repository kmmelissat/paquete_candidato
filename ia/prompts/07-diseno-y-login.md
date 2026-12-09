# Prompt 07: sistema de diseño y rediseño del login

**Herramienta:** Claude Code

## Prompt 07a: brief del sistema de diseño (pegado por el desarrollador)

> Antes de escribir código: hazme un plan corto y las preguntas que tengas. 
>
> DISEÑO: el design system está en Figma (enlace al archivo). Usa estos valores: fuente Plus Jakarta Sans (next/font/google), escala Display 40/44, H1 26/32, H2 20/28, body 14/20, label 12/16, caption 12/16; colores claro/oscuro (bg-page, bg-surface, bg-subtle, text-primary, text-secondary, border, brand-primary #1E3A5F / #8FA9C9, brand-hover, brand-subtle, brand-on-subtle, accent ocre #C58B3C, success, danger) como variables CSS mapeadas en Tailwind; radios 8, 10, 14, 18; espaciado 4 a 48; componentes Button, Input y Badge; logo en public/; estilo sobrio, sin degradados ni sombras exageradas.

**Respuesta de la IA:** plan de 8 pasos y 4 preguntas (commits por paso, qué hacer con el front sin commitear, modo oscuro, revisión visual). Sin acceso al MCP de Figma, se usaron los valores pegados.

**Correcciones del desarrollador (mensaje real):**
> No hagas commits, ni todo de un solo, yo voy a ir revisando paso por paso.

→ Efecto: la IA no hace commits; se avanza un paso por vez; modo oscuro con interruptor manual y preferencia del sistema por defecto. Se hizo solo el paso 1 (tokens y tipografía) y se detuvo para revisión.

## Prompt 07b: rediseño del Login (pegado por el desarrollador)

> Rediseña la pantalla de Login. Tiene que verse como la de un producto real (tipo Linear, Stripe o Notion), usando el design system del proyecto […] Pantalla dividida en dos mitades: izquierda con formulario (logo, título "Bienvenida de vuelta", campos Usuario y Contraseña con mostrar/ocultar, botón con estado de carga, errores en línea por campo, pie "© 2026 Catálogo UPC"); derecha, panel de marca navy sólido con tres tarjetas flotantes (producto, código de barras en SVG, estado "Activo"), patrón de puntos al 6 %, caja del logo asomando por una esquina y la frase "Todo tu catálogo, en un solo lugar." […] En menos de 1024 px se oculta el panel derecho. Mantén la lógica actual […] Haz el componente en pocos archivos: LoginPage, LoginForm y BrandPanel. 

**Aporte posterior del desarrollador:** colocó su propio `public/logo.svg` (caja ocre con carita y etiqueta de código de barras) mientras la IA trabajaba; se sustituyó el placeholder.

## Prompt 07c: rediseño solo del panel derecho (pegado por el desarrollador)

> Rediseña SOLO el panel derecho del login (BrandPanel). Escena ilustrada, SVG inline hecho en código, ancho aprox. 60% del panel, una pila ordenada de 3 cajas de cartón sobre una tarima de madera (2 abajo y 1 arriba, centradas), estilo plano y geométrico. 

**Resultado:** `BoxesIllustration` (SVG con ejes isométricos calculados en código) y `BrandPanel` simplificado; se eliminaron las tarjetas, la caja con carita y su animación. 

## Prompt 07d: el panel pasa a ser una foto (mensaje real del desarrollador)

> mejor no,panel con 16px de margen alrededor y esquinas de 18px):
> - Imagen de fondo: public/login-warehouse.jpg, object-fit cover, centrada.
> - Abajo a la izquierda, con 48px de padding: titular en dos líneas "Todo tu catálogo," / "en un solo lugar." en blanco, 40px, bold, letter-spacing -2%; línea de apoyo "Consulta, registra y administra productos por código UPC." en #D5E1EF, 14px.

**Decisión del desarrollador:** descartar la ilustración de cajas ("mejor no") y usar una foto de bodega. La IA borró `boxes-illustration.tsx` y la animación asociada.
