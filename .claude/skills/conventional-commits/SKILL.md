---
name: conventional-commits
description: Convención de commits del repo (Conventional Commits en español, commits pequeños e incrementales, sin atribución de IA). Úsala antes de cada commit.
---

# Commits

- Formato: `tipo(alcance): descripción en infinitivo`. Tipos: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `build`.
- Alcances: `auth`, `products`, `categories`, `load`, `health`, `db`, `front`, `ia`, `docs`.
- Un commit = un cambio lógico (entidad, endpoint, pantalla, test). **No** un commit gigante: el historial se evalúa (15 %).
- Ejemplos: `feat(auth): agregar login con JWT HS256`, `fix(front): mostrar error cuando el UpcCode ya existe`.
- **Sin** líneas `Co-Authored-By` ni "Generated with Claude Code" (regla global del usuario).
- Solo cuentan los commits hechos antes de las 10:00 p. m. (hora El Salvador) del día de entrega.
- Hacer commit solo cuando el usuario lo pida o lo haya autorizado para este flujo; `git status` antes de cada commit; no incluir `node_modules`, `dist`, `.next`.
