# Prompt 02: skills de buenas prácticas

**Herramienta:** Claude Code

**Prompt (usuario):**
> DESDE YA, necesito que me hagas dos skills una para buenas practicas en nest js … y las que creas convenientes y para nextjs … y mas que creas convenientes
> *(se pegaron dos guías: NestJS + PostgreSQL y Next.js App Router)*

**Resultado:** 6 skills en `.claude/skills/`: `nestjs-best-practices`, `nextjs-best-practices`, `error-handling-validation`, `prueba-upc-spec`, `conventional-commits`, `ia-log`.

**Decisión de criterio:** el enunciado exige cosas contrarias a las buenas prácticas (token en body, secreto del cliente, contraseñas sin hash). La skill `prueba-upc-spec` indica implementarlas tal cual y documentarlas en el README como decisiones del enunciado.
