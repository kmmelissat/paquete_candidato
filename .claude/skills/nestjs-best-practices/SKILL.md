---
name: nestjs-best-practices
description: Buenas prácticas de NestJS + PostgreSQL (arquitectura por dominio, DTOs, validación, TypeORM/Prisma, transacciones, pooling, producción). Úsala al crear o modificar código en api/.
---

# NestJS + PostgreSQL: buenas prácticas

## Arquitectura
- Organiza por **dominio/feature**: `src/products/{products.controller,products.service,products.module}.ts`, `dto/`, `entities/`. No por tipo de archivo.
- `tsconfig` con `"strict": true`. Sin `any` salvo justificación.
- `@Global()` solo para config, logging o utilidades transversales.
- Controladores delgados (HTTP, DTOs); la lógica de negocio vive en servicios.
- Inyección de dependencias siempre; nada de `new Service()`.

## DTOs y datos
- **Nunca** devolver entidades directamente: mapea a DTOs de respuesta (evita filtrar contraseñas, columnas internas, acople al esquema).
- `ValidationPipe` global en `main.ts`: `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`.
- `class-validator` + `class-transformer` en DTOs. `ClassSerializerInterceptor` + `@Exclude()` para campos sensibles.
- Fechas en la API: ISO 8601 UTC (`toISOString()`), sin milisegundos si el contrato lo pide.

## Base de datos
- `synchronize: false` fuera de desarrollo. Cambios de esquema vía migraciones versionadas (o mecanismo reproducible equivalente).
- **Transacciones** (`dataSource.transaction` / `QueryRunner` / `prisma.$transaction`) para operaciones multi-tabla, p. ej. la carga inicial.
- Evita N+1: sin `eager: true`; usa `relations` explícitas, `QueryBuilder` o `select` específicos.
- Índices (`@Index`) en columnas de WHERE/JOIN/ORDER BY y llaves foráneas; restricciones `UNIQUE` en BD, no solo en código.
- Upserts idempotentes (`ON CONFLICT`) para cargas repetibles.
- Pool de conexiones acotado (`extra: { max: 20 }`) según el límite de Postgres.
- Atrapa violaciones de unicidad (código `23505`) y mapéalas a 409/400 con mensaje claro.

## Producción
- `@nestjs/config` con validación (Joi/Zod) de `DATABASE_URL`, puertos, secretos: falla al arrancar si faltan.
- `app.enableShutdownHooks()` en `main.ts`.
- Logger de Nest, sin `console.log`. Filtros de excepción globales (`ExceptionFilter`) para formato de error uniforme.
- Guards para autenticación/roles (`@Roles()` + `RolesGuard`), no `if` sueltos en controladores.
- Endpoint `/health` (`@nestjs/terminus`) para API y BD.
- Tests: unitarios en servicios/guards con dependencias mockeadas; e2e para flujos críticos.

## Checklist antes de commitear
- [ ] `npm run build` y `npm run lint` pasan
- [ ] DTO validado para cada entrada; ninguna entidad expuesta
- [ ] Sin secretos hardcodeados fuera de `.env`
- [ ] Tests de la regla de negocio tocada
