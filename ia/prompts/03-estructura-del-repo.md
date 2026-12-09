# Prompt 03: estructura del repo

**Herramienta:** Claude Code

**Prompts (usuario):**
> mmm inicia el repo git con la estructura
> si solo dejame lista la estrcutura

**Resultado:** `git init`, carpetas `api/`, `web/`, `ia/`; scaffold de NestJS y Next.js (puerto 3001), carpetas por módulo en `api/src`.

**Revisión:** `nest build` compila. El primer `npm i` de la API falló sin mostrar error (salida oculta); se detectó al comprobar que faltaba `package-lock.json` y se corrigió con `--legacy-peer-deps`.
