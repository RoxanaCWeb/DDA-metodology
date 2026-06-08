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
dda-config.yaml    # Configuración del flujo DDA para este proyecto
```

## Flujo de trabajo

```
Inputs → Brief → PRD → HU
             ↓
          [dda-review automático en cada transición]
```

Opcionalmente, si existe un prototipo React:

```
Proto (input) → Brief → PRD → HU → proto-polish → proto-review
```

## Configuración DDA

Antes de arrancar, editar `dda-config.yaml` en la raíz con:
- `project`: nombre del proyecto
- Ajustar `path` de cada artefacto si se usa una estructura distinta a la default

## Skills disponibles

| Comando | Qué hace |
|---------|----------|
| `/dda-init` | Crea o actualiza `dda-config.yaml` interactivamente |
| `/dda-new {modulo}` | Arranca el flujo DDA para un módulo nuevo |
| `/dda-status {modulo}` | Mapa de artefactos del módulo |
| `/dda-continue {modulo}` | Ejecuta el siguiente paso lógico |
| `/dda-review {modulo}` | Cross-check de consistencia entre artefactos |
| `/dda-proto-polish {modulo}` | Pule el proto aplicando las HUs aprobadas |
| `/dda-proto-review {modulo}` | Review del proto contra PRD y HUs |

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
