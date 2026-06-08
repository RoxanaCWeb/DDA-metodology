# DDA — Discovery-Driven Analysis Template

Template base para proyectos que usan la metodología **DDA** para producir documentación de producto estructurada, trazable y lista para desarrollo.

---

## ¿Qué es DDA?

DDA es un flujo de trabajo asistido por IA que transforma inputs crudos del cliente (mails, docs, notas de reuniones, capturas) en artefactos de producto bien estructurados:

```
Inputs crudos → Brief → PRD → Historias de Usuario
```

Cuando el proyecto incluye un prototipo React, el flujo se extiende:

```
Inputs crudos → Brief → PRD → HU → Proto Polish → Proto Review
```

Cada transición dispara un **review automático de consistencia** entre artefactos.

---

## Estructura del repositorio

```
1-inputs/          # Inputs del cliente: mails, PDFs, capturas, notas
2-brief/           # Briefs por módulo (uno por módulo)
3-proto/           # Prototipo funcional React (ver abajo)
4-prd/             # Product Requirements Documents
5-hu/              # Historias de Usuario en Gherkin
6-docu-general/    # Glosario, actores, arquitectura general
dda-config.yaml    # Configuración del flujo DDA para este proyecto
```

---

## Cómo empezar

### 1. Configurar el proyecto

Editá `dda-config.yaml` en la raíz:

```yaml
project: nombre-de-tu-proyecto
language: es
```

O usá el comando interactivo:

```
/dda-init
```

### 2. Arrancar un módulo nuevo

Colocá los inputs del cliente en `1-inputs/` y ejecutá:

```
/dda-new {modulo}
```

El orquestador detecta el estado actual y arranca el siguiente paso lógico.

### 3. Continuar donde dejaste

```
/dda-continue {modulo}
```

---

## Comandos disponibles

| Comando | Qué hace |
|---|---|
| `/dda-init` | Crea o actualiza `dda-config.yaml` interactivamente |
| `/dda-new {modulo}` | Arranca el flujo DDA completo para un módulo |
| `/dda-status {modulo}` | Mapa de artefactos y estado actual del módulo |
| `/dda-continue {modulo}` | Ejecuta el siguiente paso lógico pendiente |
| `/dda-review {modulo}` | Cross-check de consistencia entre Brief, PRD y HUs |
| `/dda-proto-polish {modulo}` | Pule el proto aplicando las HUs aprobadas |
| `/dda-proto-review {modulo}` | Valida el proto contra PRD y HUs |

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

```yaml
---
epic: {Módulo}
roles: RolA, RolB
status: draft | en-revision | aprobado
---
```

### Historias de Usuario (`5-hu/`)

Naming: `hu-{modulo}-001.md` — agrupadas en subcarpetas por épica.

```yaml
---
id: HU-1.0.1-{MODULO}-{descripcion-kebab}
type: hu
modulo: {modulo}
version: "1.0"
status: draft | review | aprobado
date: YYYY-MM-DD
origin: PRD-{Modulo}-v1.0
---
```

---

## El prototipo React (`3-proto/`)

El directorio `3-proto/` contiene un boilerplate React listo para prototipado rápido. No es el producto final — es una herramienta de validación visual con el cliente.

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
2. Una vez aprobadas las HUs, `/dda-proto-polish` ajusta layout, estilos y navegación del proto para que refleje las historias aprobadas.
3. `/dda-proto-review` hace un review lenient del proto contra PRD y HUs, clasificando gaps por severidad visual.

> El proto valida UX y flujos — no es código de producción ni reemplaza el desarrollo real.

Más detalles en [`3-proto/README.md`](./3-proto/README.md) y [`3-proto/ARCHITECTURE.md`](./3-proto/ARCHITECTURE.md).

---

## Flujo completo de ejemplo

```
1. Colocar inputs en 1-inputs/
2. /dda-new facturacion       → genera Brief
3. (revisar y aprobar Brief)
4. /dda-continue facturacion  → genera PRD
5. (revisar y aprobar PRD)
6. /dda-continue facturacion  → genera HUs
7. (revisar y aprobar HUs)
8. /dda-proto-polish          → ajusta el proto
9. /dda-proto-review          → valida alineación visual
```

---

## Requisitos

- [Claude Code](https://claude.ai/code) con acceso al skill `dda`
- Node.js 20+ (solo para el prototipo React)
