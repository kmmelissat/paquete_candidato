# Prompt 09: revisión contra el PDF, README, `/health` y filas con error

**Herramienta:** Claude Code


## 09a: auditoría de cumplimiento

> Revisa cómo está el repositorio ahora con base en los requerimientos del PDF.

**Respuesta de la IA:** HU-01 a HU-04 casi completas. Faltaban el README del proyecto, parte de HU-02 #7 (el formulario no mostraba los campos de auditoría que enviaba), `/health` y un archivo enlazado en `ia/`.

## 09b: README, criterio 7 y enlace roto

> Haz el README, corrige lo del criterio 7 

**Resultado:** README nuevo; la sección de auditoría se muestra al crear y editar con los mismos valores que se envían. 

##

## 09c: filas del CSV con error (idea del desarrollador)

> Revisa el criterio de aceptación 3. Creo que para cumplirlo habría que hacer que, al subir el CSV, aparezcan las líneas con error y yo pueda editar o eliminar ese producto.

**Resultado:** aviso en la pantalla de productos, lista con el motivo, **Corregir** (formulario prellenado) y **Descartar**; solo el admin resuelve.
