# DDA — Discovery-Driven Analysis

Template base para proyectos que usan la metodología **DDA** para producir
documentación de producto estructurada, trazable y lista para desarrollo.

---

## ¿Qué es DDA?

DDA es un flujo de trabajo asistido por IA que transforma inputs crudos
del cliente (mails, docs, notas de reuniones, capturas, transcripciones)
en artefactos de producto bien estructurados:
Inputs crudos → Brief → PRD → Historias de Usuario

Cuando el proyecto incluye un prototipo React, el flujo se extiende:
Inputs crudos → Brief → PRD → HU → Proto Polish → Proto Review

Cada transición dispara un **review automático de consistencia** entre artefactos.
El humano aprueba cada paso antes de avanzar.

---

## Estructura del repositorio
1-inputs/          # Inputs del cliente: mails, PDFs, capturas, notas
2-brief/           # Briefs por módulo
3-proto/           # Prototipo funcional React (ver abajo)
4-prd/             # Product Requirements Documents
5-hu/              # Historias de Usuario en Gherkin
6-docu-general/    # Glosario, actores, arquitectura general
7-discovery/       # Brief ejecutivo y Canvas de problema (opcional)
8-diagrams/        # Diagramas Mermaid: BPMN, flujo, secuencia, UML, DER
9-artifacts/       # Artefactos adicionales: OST, JTBD, casos de prueba, specs
10-export/         # Exports SDD y documentos consolidados
dda-config.yaml    # Configuración del flujo DDA para este proyecto
ENGRAM.md          # Memoria persistente del proyecto
log-modulos.md     # Estado de todos los módulos

---

## Cómo empezar

### 0. Opcional — proyecto con repo existente

Si el cliente ya tiene código, podés pre-poblar el ENGRAM antes de arrancar:
/dda-learn-from-repo {path-al-repo}

El sistema lee el esquema, modelos, servicios y tests, extrae entidades,
reglas de negocio y actores, y los escribe en `ENGRAM.md`.
Los módulos nuevos serán consistentes con lo ya construido desde el primer Brief.

### 1. Configurar el proyecto

Editá `dda-config.yaml` en la raíz:

```yaml
project: nombre-de-tu-proyecto
language: es
```

O usá el comando interactivo:
/dda-init

### 2. Opción A — Tenés texto crudo del cliente

Pegá el email, transcripción o notas en la conversación y ejecutá:
/dda-suggest

El sistema analiza el texto, propone el scope del proyecto y
las funcionalidades priorizadas. Confirmás y arranca solo.

### 3. Opción B — Ya sabés qué módulos crear

Colocá los inputs del cliente en `1-inputs/` y ejecutá:
/dda-new {modulo}

### 4. Continuar donde dejaste
/dda-continue {modulo}

---

## Flujo completo
[Opcional] /dda-learn-from-repo → lee repo existente, puebla ENGRAM.md
                                  ↓
[Opcional] /dda-suggest        → analiza texto crudo, propone scope
                                 y funcionalidades priorizadas
                                 ↓
[Opcional] /dda-discovery      → Brief ejecutivo + Canvas de problema
                                 para validar con el cliente
                                 ↓
/dda-new            → Brief con pain points evidenciados
                      [dda-review automático]
                                 ↓
/dda-continue       → PRD iterativo con preguntas bloqueantes
                      scope con tabla de exclusiones
                      definiciones pendientes con impacto en HUs
                      [dda-review automático]
                                 ↓
/dda-continue       → HUs en Gherkin
                      datos de prueba concretos
                      checklist de escenarios implícitos
                      [dda-review final]
                                 ↓
[Opcional] /dda-artifacts      → OST, JTBD, casos de prueba, specs
[Opcional] /dda-diagrams       → BPMN, flujo, secuencia, UML, DER
[Opcional] /dda-proto-polish   → pula el proto con las HUs aprobadas
[Opcional] /dda-proto-review   → valida el proto contra PRD y HUs
                                 ↓
[Opcional] /dda-doc            → documento consolidado legible
           /dda-export         → export SDD listo para desarrollo

---

## Comandos disponibles

### Flujo principal

| Comando | Qué hace |
|---------|----------|
| `/dda-init` | Crea o actualiza `dda-config.yaml` interactivamente |
| `/dda-new {modulo}` | Arranca el flujo DDA completo para un módulo |
| `/dda-status {modulo}` | Mapa de artefactos y estado actual del módulo |
| `/dda-continue {modulo}` | Ejecuta el siguiente paso lógico pendiente |
| `/dda-review {modulo}` | Cross-check de consistencia — automático en transiciones |

### Inicio de proyecto

| Comando | Qué hace |
|---------|----------|
| `/dda-suggest` | Analiza texto crudo y propone scope + funcionalidades |
| `/dda-from-meeting` | Flujo específico para transcripciones Tactiq / Google Meet |

### Discovery (opcional)

| Comando | Qué hace |
|---------|----------|
| `/dda-discovery {modulo}` | Brief ejecutivo + Canvas de problema antes del PRD |

### Prototipo

| Comando | Qué hace |
|---------|----------|
| `/dda-proto-polish {modulo}` | Pula el proto aplicando las HUs aprobadas |
| `/dda-proto-review {modulo}` | Valida el proto contra PRD y HUs |

### Artefactos adicionales (opcionales)

| Comando | Qué hace |
|---------|----------|
| `/dda-artifacts {modulo}` | OST, JTBD, casos de prueba, specs técnicas, brief IA |
| `/dda-diagrams {modulo}` | Diagramas Mermaid: BPMN, flujo, secuencia, casos de uso, DER |

### Cierre (opcionales)

| Comando | Qué hace |
|---------|----------|
| `/dda-doc {modulo}` | Documento Markdown consolidado y legible |
| `/dda-export {modulo}` | Export SDD completo listo para desarrollo |

### Dominio

| Comando | Qué hace |
|---------|----------|
| `/dda-domain {pregunta}` | Consulta el subagente de dominio sobre entidades y reglas |

### Contexto de repo (opcional)

| Comando | Qué hace |
|---------|----------|
| `/dda-learn-from-repo {path}` | Lee un repo existente y puebla ENGRAM.md con entidades, reglas, actores y decisiones técnicas |

---

## Artefactos y estándares

### Brief (`2-brief/`)

Naming: `brief-{modulo}-001.md`

```yaml
---
id: disc-{modulo}-001
type: brief
modulo: {modulo}
version: 1.0
status: draft | review | aprobado
date: YYYY-MM-DD
origin: "mail cliente, doc alcance"
---
```

### PRD (`4-prd/`)

Naming: `PRD-{Modulo}-v1.0.md`

El PRD incluye:
- Scope con tabla de exclusiones (item | motivo | origen)
- Definiciones pendientes con impacto en HUs afectadas
- Capacidades afectadas con riesgo de migración

```yaml
---
epic: {Módulo}
roles: RolA, RolB
status: draft | en-revision | aprobado
---
```

### Historias de Usuario (`5-hu/`)

Naming: `HU-{version}.{n}-{MODULO}-{descripcion-kebab}.md`
Agrupadas en subcarpetas: `5-hu/{EPIC}/{Epic-version}/`

Las HUs incluyen:
- Datos de prueba concretos en escenarios de error
- Checklist de escenarios implícitos verificados
- Dependencias con motivo explícito y tipo reemplaza

```yaml
---
id: HU-1.0.1-{MODULO}-{descripcion-kebab}
type: hu
modulo: {modulo}
version: "1.0"
status: draft | review | aprobado | blocked
date: YYYY-MM-DD
origin: PRD-{Modulo}-v1.0
---
```

---

## El prototipo React (`3-proto/`)

El directorio `3-proto/` contiene un boilerplate React listo para
prototipado rápido. No es el producto final — es una herramienta
de validación visual con el cliente.

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui · Zustand · React Query

### Setup

```bash
cd 3-proto
npm install
cp .env.example .env
npm run dev
```

El servidor levanta en `http://localhost:5174`.

### Cómo se integra con DDA

1. El prototipo se construye de forma independiente durante el descubrimiento.
2. `/dda-proto-polish` ajusta layout, estilos y navegación para reflejar
   las HUs aprobadas. Solo toca visual — nunca lógica ni datos.
3. `/dda-proto-review` hace un review lenient del proto contra PRD y HUs,
   clasificando gaps por severidad visual en 4 niveles.

> El proto valida UX y flujos — no es código de producción.

---

## Flujo de ejemplo completo

Recibís el email del cliente → /dda-suggest
Confirmás el scope y las funcionalidades propuestas
/dda-new gestion-srt        → genera Brief
(revisás y aprobás el Brief)
/dda-continue gestion-srt   → PRD iterativo con preguntas bloqueantes
(respondés preguntas, aprobás el PRD)
/dda-continue gestion-srt   → HUs con checklist de escenarios
(revisás y aprobás las HUs)
/dda-proto-polish           → ajusta el proto
/dda-proto-review           → valida alineación visual
/dda-export gestion-srt     → export SDD listo para desarrollo


---

## ENGRAM — Memoria del proyecto

El archivo `ENGRAM.md` persiste el conocimiento acumulado
del proyecto entre sesiones de trabajo.

Al iniciar cada sesión Claude Code lee automáticamente:
- `ENGRAM.md` — decisiones, términos, correcciones
- `log-modulos.md` — estado actual de todos los módulos
- `dda-config.yaml` — configuración del proyecto

---

## Requisitos

- [Claude Code](https://claude.ai/code) con acceso al skill `dda`
- Node.js 20+ (solo para el prototipo React)

---

## Changelog

| Versión | Fecha | Autor | Cambios |
|---------|-------|-------|---------|
| 1.2 | 2026-06-11 | Analisis IA | Skill nueva: dda-learn-from-repo — aprende del repo existente y puebla ENGRAM.md. Skill nueva: dda-qa-review — revisión estática QA. |
| 1.1 | 2026-06-10 | Analisis IA | Skills nuevas: suggest, discovery, domain, artifacts, diagrams, doc, export. Carpetas 7-10. ENGRAM.md y log-modulos.md. Mejoras en dda-prd y dda-hu. |
| 1.0 | — | Rox | Versión inicial DDA |
