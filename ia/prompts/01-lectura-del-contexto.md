# Prompt 01: leer el contexto de la prueba

**Herramienta:** Claude Code

**Prompt (usuario):**
> leete el contexto
> *(se pegó el correo de la prueba: stack obligatorio, carpeta `ia/`, commits incrementales, entrega 10:00 p. m. El Salvador)*

**Qué hizo la IA:** leyó README, docker-compose, `.env.example`, el PDF de 11 páginas y analizó `data/productos.csv`.

**Resultado relevante (extracto):**
- Historias obligatorias HU-01 a HU-04; extras HU-E1 a HU-E3.
- Requisitos poco convencionales: login por GET, `X-Jwt-Secret` desde el Front, token sin expiración, token en el body para POST/PUT/DELETE, delete por GET, contraseñas legibles en BD.
- CSV con 120 filas: UPC duplicados (Id 2; Id 9 y 101), UPC inválidos (Id 103, 104, 105, 107), campos vacíos (111, 113, 114), fecha en otro formato (116) y una fila con columna extra (118).

**Revisión humana:** el análisis se contrastó con el PDF; el conflicto "cargar todo tal cual" vs "UPC único de 12 dígitos" queda marcado para decidir.
