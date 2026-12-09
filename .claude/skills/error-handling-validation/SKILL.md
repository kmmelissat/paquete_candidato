---
name: error-handling-validation
description: Patrones de validación y manejo de errores coherentes entre API NestJS y front Next.js (400/401/403/404/409/500, mensajes por campo). Úsala al implementar endpoints, formularios o manejo de errores.
---

# Validación y errores

## API
| Caso | Código | Detalle |
|---|---|---|
| DTO inválido / campo obligatorio faltante | 400 | Lista qué campo falla |
| Sin token / token inválido | 401 | Distinguir "usuario no existe" vs "contraseña incorrecta" en login (lo pide el enunciado) |
| Rol sin permiso | 403 | Aplicado por guard en la API |
| Recurso inexistente | 404 | Mensaje claro con el id |
| UPC duplicado | 409 (o 400) | "El código UPC ya existe"; también captura `23505` de Postgres |
| Error inesperado | 500 | Filtro global; incluir mensaje técnico completo (el enunciado lo pide, HU-02 #10) |

- Un solo `ExceptionFilter` global con formato `{ statusCode, message, error, detail? }`.
- Validar relación: la subcategoría debe pertenecer a la categoría indicada.

## Front
- Validar con Zod/RHF **antes** de enviar y mostrar el error bajo cada campo.
- Mapear respuestas de la API a mensajes legibles; 401 → limpiar sesión y volver a login.
- Estados de carga/vacío/error en la tabla de productos.
- Confirmar antes de eliminar; mostrar confirmación tras guardar.
