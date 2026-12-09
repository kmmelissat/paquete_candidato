# Prompt 03: configuración y conexión a PostgreSQL

**Herramienta:** Claude Code

**Prompt (usuario):**
> Paso 1: configuración y conexión a PostgreSQL. Crear el .env (copia del .env.example, que el enunciado pide incluir en el repo). Fijar la API en el puerto 3000, con CORS abierto. Instalar TypeORM, pg, @nestjs/config (validando las variables) y class-validator. Conectar la API a PostgreSQL. **Revisa bien lo que piden los enunciados.**

**Correcciones del desarrollador durante el paso:**
- "ese env dentro de la api" → la IA lo había dejado en la raíz; se movieron `.env`, `.env.example` y `docker-compose.yml` a `api/`.
- Aprobó quitar `JWT_EXPIRES_IN` y mantener `JWT_SECRET` solo como referencia.
- Aprobó ignorar `*.tsbuildinfo`.


**Resultado verificado:** la API arranca en :3000, valida variables al iniciar, se conecta a PostgreSQL, y el preflight CORS permite `Authorization`, `Content-Type` y `X-Jwt-Secret`.

**Revisión:** al principio la conexión falló por un permiso de macOS sobre `~/Downloads` (ver tabla en `../README.md`), no por el código; la API validó las variables y reintentó la conexión, lo que confirmó que la configuración era correcta.
