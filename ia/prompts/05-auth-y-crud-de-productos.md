# Prompt 05: autenticación, roles y CRUD de productos (HU-02, HU-03, HU-04)

**Herramienta:** Claude Code

**Prompts / decisiones del desarrollador:**
- "cambia de vitest a Jest para pruebas" → migración de Vitest a Jest (ESM con ts-jest).
- "limpia los dos avisos de lint" → se eliminaron dos avisos de lint.

**Resultado verificado con peticiones reales (curl) contra la API y PostgreSQL:**
- Login: 200 con `{ accessToken }` (JWT HS256, con rol y sin `exp`); 400 sin header; 401 distinguiendo usuario inexistente y contraseña incorrecta.
- Rutas protegidas: 401 sin token, con token inválido, sin `X-Jwt-Secret` o con otro secreto.
- Roles: el manager consulta (113 productos) pero recibe 403 al crear, editar y eliminar, incluso por `GET /products/:id/delete`.
- Validaciones: 400 por campos obligatorios, UPC que no tiene 12 dígitos, subcategoría de otra categoría y campos no declarados; 409 por UPC duplicado; 404 por id inexistente.
- 43 pruebas unitarias en Jest (reglas de negocio de productos, login, guards y política de carga).

**Revisión humana / lo que la IA no pudo comprobar:** el filtro de errores 500 con detalle técnico se probó con tests y revisión de código, pero no se disparó con una petición real porque no se encontró un caso natural de error inesperado.
