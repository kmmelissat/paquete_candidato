---
name: ia-log
description: Cómo documentar el uso de IA en la carpeta ia/ (prompts, planes, qué se aceptó/modificó/descartó). Úsala al terminar cada hito o cuando se genere un plan.
---

# Documentación de IA (`ia/`)

Estructura obligatoria:
```
ia/
  README.md     # herramientas usadas y cómo; resumen de decisiones
  prompts/      # un .md por prompt relevante (NN-tema.md)
  planes/       # planes/diseños generados (NN-tema.md)
```

`ia/README.md` debe incluir:
1. **Herramientas**: Claude Code (modelo), etc.
2. **Flujo**: cómo se planificó y revisó.
3. Tabla **Aceptado / Modificado / Descartado** con el *porqué* de cada decisión (esto es lo que se evalúa: criterio, no solo uso).
4. Ejemplos de correcciones hechas a lo generado.

Reglas:
- Registrar el prompt real y un extracto de la respuesta, no resúmenes inventados.
- Registrar hallazgos de revisión (p. ej. datos sucios del CSV, requisitos inseguros del enunciado y cómo se trataron).
- Actualizar tras cada hito y commitear con `docs(ia): ...`.
