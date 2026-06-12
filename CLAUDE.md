# CLAUDE.md

Este archivo guía a Claude Code cuando trabaja en este repositorio.

## Qué es este proyecto

**Template DDA** — repositorio base para proyectos que usan la metodología
Discovery-Driven Analysis (DDA) para producir documentación de producto estructurada.

Reemplazá este bloque con la descripción de tu proyecto real.

## Estructura del repo

```
1-inputs/          # Inputs crudos del cliente: mails, PDFs, capturas, notas
2-brief/           # Briefs por módulo
3-proto/           # Prototipo funcional (si aplica)
4-prd/             # Product Requirements Documents
5-hu/              # Historias de Usuario en Gherkin
6-docu-general/    # Documentación general: glosario, actores, arquitectura
7-discovery/       # Brief ejecutivo y Canvas de problema (opcional)
8-diagrams/        # Diagramas Mermaid: BPMN, flujo, secuencia, UML, DER
9-artifacts/       # Artefactos adicionales: OST, JTBD, casos de prueba, specs
10-export/         # Exports SDD y documentos consolidados
dda-config.yaml    # Configuración del flujo DDA para este proyecto
ENGRAM.md          # Memoria persistente del proyecto
log-modulos.md     # Estado de todos los módulos
```

## Flujo de trabajo

```
[Opcional] /dda-learn-from-repo → aprende contexto del proyecto existente
           /dda-learn-from-app  → aprende contexto navegando la app
                                     ↓
[Opcional] Texto crudo del cliente → /dda-suggest → scope + funcionalidades
                                     ↓
[Opcional]                          /dda-discovery → brief ejecutivo + canvas
                                     ↓
Inputs → Brief → [dda-review] → PRD → [dda-review] → HU → [dda-review final]
                                     ↓
[Opcional]                     /dda-artifacts → OST, JTBD, casos de prueba
[Opcional]                     /dda-diagrams  → BPMN, flujo, secuencia, UML
[Opcional]   Proto (input) → proto-polish → proto-review
                                     ↓
[Opcional]                     /dda-qa-review → revisión estática HUs vs PRD
                                               CSV para Google Sheets
[Opcional]                     /dda-doc    → documento consolidado legible
                               /dda-export → ZIP SDD listo para desarrollo
```

El dda-review corre automáticamente en cada transición de fase.
Los pasos marcados [Opcional] se usan según la complejidad del módulo.

## Configuración DDA

Antes de arrancar, editar `dda-config.yaml` en la raíz con:
- `project`: nombre del proyecto
- Ajustar `path` de cada artefacto si se usa una estructura distinta a la default

## Skills disponibles

### Flujo principal

| Comando | Qué hace |
|---------|----------|
| `/dda-init` | Crea o actualiza `dda-config.yaml` interactivamente |
| `/dda-new {modulo}` | Arranca el flujo DDA para un módulo nuevo |
| `/dda-status {modulo}` | Mapa de artefactos del módulo |
| `/dda-continue {modulo}` | Ejecuta el siguiente paso lógico automáticamente |
| `/dda-review {modulo}` | Cross-check de consistencia — corre automático en transiciones |

### Inicio de proyecto (nuevos)

| Comando | Qué hace |
|---------|----------|
| `/dda-suggest` | Analiza texto crudo del cliente y propone scope + funcionalidades |
| `/dda-from-meeting` | Flujo específico para transcripciones Tactiq / Google Meet |
| `/dda-learn-from-repo {path}` | Aprende el contexto de un proyecto existente leyendo su repositorio |
| `/dda-learn-from-app {url}` | Aprende el contexto de un proyecto existente navegando la app desplegada |

### Discovery (nuevo — opcional)

| Comando | Qué hace |
|---------|----------|
| `/dda-discovery {modulo}` | Genera Brief ejecutivo + Canvas de problema antes del PRD |

### Prototipo

| Comando | Qué hace |
|---------|----------|
| `/dda-proto-polish {modulo}` | Pule el proto aplicando las HUs aprobadas |
| `/dda-proto-review {modulo}` | Review del proto contra PRD y HUs |

### Artefactos adicionales (nuevos — opcionales)

| Comando | Qué hace |
|---------|----------|
| `/dda-artifacts {modulo}` | OST, JTBD, casos de prueba, specs técnicas, brief IA |
| `/dda-diagrams {modulo}` | Diagramas Mermaid: BPMN, flujo, secuencia, casos de uso, DER |

### Cierre (nuevos — opcionales)

| Comando | Qué hace |
|---------|----------|
| `/dda-doc {modulo}` | Documento Markdown consolidado y legible del módulo |
| `/dda-export {modulo}` | Export SDD completo listo para el pipeline de desarrollo |

### Calidad (nuevo)

| Comando | Qué hace |
|---------|----------|
| `/dda-qa-review {modulo}` | Revisión estática de HUs contra PRD — detecta ambigüedades, omisiones, contradicciones y problemas de trazabilidad |

### Dominio (nuevo — interno)

| Comando | Qué hace |
|---------|----------|
| `/dda-domain {pregunta}` | Consulta el subagente de dominio sobre entidades y reglas del proyecto |

### Contexto de repo (nuevo — opcional)

| Comando | Qué hace |
|---------|----------|
| `/dda-learn-from-repo {path}` | Lee un repo existente y puebla ENGRAM.md con entidades, reglas, actores y decisiones técnicas |

## Estándar de documentos

### Briefs

```yaml
---
id: disc-{modulo}-{NNN}
type: brief
modulo: {modulo}
version: 1.0
status: draft | review | aprobado
date: YYYY-MM-DD
origin: {fuentes usadas}
---
```

Naming: `brief-{modulo}-{n}.md` — ej: `brief-facturacion-001.md`

### PRDs

```yaml
---
epic: {Módulo}
roles: RolA, RolB
status: draft | en-revision | aprobado
---
```

Naming: `PRD-{Modulo}-v{N}.{M}.md` — ej: `PRD-Facturacion-v1.0.md`

### Historias de Usuario

```yaml
---
id: HU-1.0.1-{MODULO}-{descripcion-kebab}
type: hu
epic: {MODULO}
modulo: {modulo}
version: "1.0"
status: draft | review | aprobado
date: YYYY-MM-DD
origin: PRD-{Modulo}-v1.0
---
```

Las HUs se agrupan en subcarpetas: `5-hu/{EPIC}/{Epic-version}/`

---

## ENGRAM — Memoria del proyecto

El archivo `ENGRAM.md` en la raíz persiste el conocimiento
acumulado del proyecto entre sesiones de trabajo.

Al iniciar cada sesión Claude Code lee automáticamente:
- `ENGRAM.md` — decisiones, términos, correcciones
- `log-modulos.md` — estado actual de todos los módulos
- `dda-config.yaml` — configuración del proyecto

El agente nunca redefine entidades ni contradice reglas
que ya están documentadas en el ENGRAM o en artefactos aprobados.

---

## Changelog

| Versión | Fecha | Autor | Cambios |
|---------|-------|-------|---------|
| 1.3 | 2026-06-10 | Analisis IA | Skills nuevas: dda-learn-from-repo y dda-learn-from-app — aprendizaje de contexto desde proyectos existentes |
| 1.2 | 2026-06-10 | Analisis IA | Skill nueva: dda-qa-review — revisión estática QA de HUs contra PRD |
| 1.1 | 2026-06-10 | Analisis IA | Skills nuevas: suggest, from-meeting, discovery, domain, artifacts, diagrams, doc, export. Carpetas nuevas: 7-discovery, 8-diagrams, 9-artifacts, 10-export. Sección ENGRAM. |
| 1.0 | — | Rox | Versión inicial DDA |
