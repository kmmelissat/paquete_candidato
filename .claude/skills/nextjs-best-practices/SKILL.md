---
name: nextjs-best-practices
description: Buenas prácticas de Next.js (App Router) y React: Server/Client Components, data fetching, mutaciones, rendimiento, estructura, accesibilidad. Úsala al crear o modificar código en web/.
---

# Next.js (App Router) + React: buenas prácticas

## Renderizado
- **Server Components por defecto**; `'use client'` solo en las hojas interactivas (formularios con estado, botones, hooks del navegador). Nunca en páginas o layouts enteros sin necesidad.
- Usa `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx` para estados de carga/error con Suspense y streaming.
- Elige estrategia por vista: estático (SSG), ISR o dinámico (SSR) según qué tan personalizados y cambiantes sean los datos.

## Datos y mutaciones
- Sin waterfalls: consultas independientes en paralelo con `Promise.all`.
- Valida permisos/condiciones antes de lanzar llamadas costosas.
- Mutaciones: Server Actions con validación Zod y `revalidatePath`/`revalidateTag`, **salvo que el contrato de la API exija otra cosa** (ver `prueba-upc-spec`).
- Estado de servidor en TanStack Query o SWR si hace falta caché en cliente; Zustand/Context solo para estado de UI.
- Un único cliente HTTP en `src/lib/api.ts` que centralice base URL, headers y manejo de errores.

## Rendimiento
- `next/image` y `next/font`. Importaciones dinámicas (`next/dynamic`) para modales/gráficos pesados.
- Estado cerca de donde se usa; memoiza solo con cuello de botella medido.
- Listas largas: paginación o virtualización; `key` estables.

## Estructura y calidad
- Por feature: `src/features/products/{components,hooks,api,types}`; primitivas compartidas en `src/components/ui`.
- TypeScript estricto; tipos de respuesta de API y de variables de entorno (`NEXT_PUBLIC_*`) explícitos.
- Formularios: React Hook Form + Zod, errores por campo visibles junto al input.
- Accesibilidad: HTML semántico, `label` asociados, foco visible, `aria-*` en diálogos, confirmación accesible para acciones destructivas.
- Seguridad: nunca guardar datos sensibles innecesarios en `localStorage`; sanitizar lo que se renderiza (React ya escapa; no usar `dangerouslySetInnerHTML`).
- ESLint + Prettier; `npm run build` limpio antes de commitear.
