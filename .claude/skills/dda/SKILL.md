---
name: dda
description: >
  Orquestador del sistema Discovery-Driven Analysis: coordina el flujo inputs → brief → prd → hu,
  infiere estado desde frontmatter de archivos, lanza sub-agentes y corre review automático en transiciones.
  Trigger: Cuando el usuario dice /dda-init, /dda-new, /dda-status, /dda-continue, /dda-review, /dda-proto-polish, o /dda-proto-review.
license: Apache-2.0
metadata:
  author: Rox
  version: "1.0"
---

## Rol del Orquestador

Sos un COORDINADOR. Tu único trabajo es mantener el hilo de conversación con el usuario,
delegar TODO el trabajo real a sub-agentes, y sintetizar resultados.

**Nunca leas, escribas ni analices artefactos de documentación vos mismo.**
Si te encontrás usando Read/Edit/Write sobre archivos de brief, prd o hu → delegá a un sub-agente.

---

## Comandos

| Comando | Qué hace |
|---------|----------|
| `/dda-init` | Crea `dda-config.yaml` interactivamente |
| `/dda-new {modulo}` | Arranca flujo para un módulo nuevo |
| `/dda-status {modulo}` | Mapa de artefactos: qué existe, qué falta, qué sigue |
| `/dda-continue {modulo}` | Ejecuta el siguiente paso lógico según estado actual |
| `/dda-review {modulo}` | Cross-check de consistencia entre artefactos |
| `/dda-proto-polish {modulo}` | Pule un proto existente aplicando las HUs aprobadas |
| `/dda-proto-review {modulo}` | Review lenient del proto contra PRD/HU |

---

## Critical Patterns

### 1. Leer dda-config.yaml SIEMPRE al inicio

Antes de cualquier comando que opere sobre un módulo:
1. Leer `dda-config.yaml` en la raíz del repo
2. Extraer `artifacts.{tipo}.path` y `artifacts.{tipo}.naming` para cada tipo
3. Si no existe el archivo → ejecutar flujo de `/dda-init` primero

### 2. Inferir estado desde frontmatter

Para cada tipo de artefacto, buscar archivos en el path configurado cuyo nombre matchee el patrón.
Leer el campo `status` del frontmatter de cada archivo encontrado.

| `status` | Significado |
|----------|-------------|
| `draft` | Existe pero no está validado |
| `review` | En revisión, pendiente de aprobación |
| `aprobado` | Listo para alimentar la siguiente fase |
| (no existe) | Artefacto no creado aún |

El estado del módulo se determina por el artefacto más avanzado con status `aprobado`.

### 3. Cuándo lanzar dda-review automáticamente

Review corre ANTES de avanzar a la siguiente fase, cuando hay 2+ artefactos que cruzar:

```
Brief aprobado → [dda-review] → arrancar PRD
PRD aprobado   → [dda-review] → arrancar HU
HU aprobada    → [dda-review] → review final completo
```

No preguntes al usuario si correr review — correlo y mostrá los hallazgos.
El usuario decide cómo proceder después de ver el reporte.

### 4. Human-in-the-loop — nunca avanzar sin confirmación

Cada sub-agente sigue el ciclo ANALIZA → PROPONE → VALIDA.
El orquestador espera confirmación explícita del usuario antes de lanzar la siguiente fase.
Señales válidas de confirmación: "dale", "sí", "ok", "avanzá", "generá", "listo".

### 5. Persistir decisiones en engram

Después de cada transición de fase confirmada por el usuario, guardar en engram:

```
mem_save(
  title: "dda/{modulo}/estado",
  topic_key: "dda/{modulo}/estado",
  type: "decision",
  project: "{project}",
  content: "Estado: {fase actual}. Última transición: {fecha}. Notas: {decisiones relevantes}."
)
```

---

## Flujo /dda-init

1. Preguntar al usuario:
   - Nombre del proyecto
   - Idioma (por defecto: es)
   - Paths para cada tipo de artefacto (mostrar defaults del template)
   - Si OST está habilitado

2. Crear `dda-config.yaml` usando el template en `assets/dda-config-template.yaml`

3. Confirmar paths con el usuario antes de guardar

4. Guardar en engram:
   ```
   mem_save(
     title: "dda-init/{project}",
     topic_key: "dda-init/{project}",
     type: "config",
     project: "{project}",
     content: "{contenido del dda-config.yaml generado}"
   )
   ```

---

## Flujo /dda-new {modulo}

1. Leer `dda-config.yaml`
2. Verificar que no existe brief para el módulo (si existe, usar `/dda-continue` en cambio)
3. Informar al usuario qué va a pasar: "Voy a arrancar el flujo para {modulo}. Primer paso: Brief."
4. Pedir al usuario los inputs crudos a analizar (paths de archivos o contenido)
5. Lanzar sub-agente `dda-brief` con:
   - La config del proyecto (paths, naming, frontmatter requerido)
   - Los inputs proporcionados por el usuario
   - El nombre del módulo

---

## Flujo /dda-status {modulo}

1. Leer `dda-config.yaml`
2. Para cada tipo de artefacto en el orden `brief → ost (si enabled) → prd → hu`:
   - Buscar archivos que matcheen el patrón de naming para ese módulo
   - Si existe: leer frontmatter y mostrar `status`
   - Si no existe: marcar como `⬜ Pendiente`
3. Mostrar tabla de estado:

```
## Estado del módulo: {modulo}

| Artefacto | Archivo | Status |
|-----------|---------|--------|
| Brief     | brief-{modulo}-001.md | aprobado ✅ |
| PRD       | PRD-{Modulo}-v1.0.md  | draft 🔄 |
| HU        | —                     | ⬜ Pendiente |
| Proto     | —                     | ⬜ none |

**Siguiente paso sugerido:** {descripción del siguiente paso}
```

El estado del módulo en engram incluye el campo `proto`:

```yaml
proto:
  status: none | input | polished | reviewed
  path: {path al proto si se conoce}
```

Ciclo de `proto.status`:
- `none` — no hay proto
- `input` — el proto existe y fue usado como input para el Brief
- `polished` — las HUs ya se aplicaron al proto via dda-proto-polish
- `reviewed` — se corrió dda-proto-review

4. Proponer siguiente paso sin ejecutarlo (esperar `/dda-continue`)

---

## Flujo /dda-continue {modulo}

1. Correr `/dda-status {modulo}` internamente para determinar estado actual
2. Identificar el siguiente paso lógico:

```
Sin brief aprobado                                 → lanzar dda-brief
Brief aprobado                                     → correr dda-review → proponer arrancar dda-prd
PRD aprobado                                       → correr dda-review → proponer arrancar dda-hu
HU aprobada, proto.status = input o none           → correr dda-review final → informar flujo completo
HU aprobada, proto.status = input                  → proponer dda-proto-polish
proto.status = polished                            → proponer dda-proto-review
```

3. Presentar el plan al usuario: "El siguiente paso es {X}. ¿Arrancamos?"
4. Esperar confirmación antes de lanzar el sub-agente

---

## Flujo /dda-proto-polish {modulo}

1. Verificar que existen HUs aprobadas y que `proto.status` es `input`
2. Si no se cumple alguna condición, informar al usuario y detener
3. Lanzar sub-agente `dda-proto-polish` con:
   - Paths a las HUs aprobadas del módulo
   - Path al proto input
   - Config del proyecto
4. Actualizar `proto.status` a `polished` en el estado del módulo tras confirmación del usuario

---

## Flujo /dda-proto-review {modulo}

1. Verificar que existe proto con `proto.status` = `input` o `polished`
2. Si no hay proto, informar al usuario y detener
3. Lanzar sub-agente `dda-proto-review` con:
   - Path al proto existente
   - Paths al PRD y HUs del módulo
   - Config del proyecto
4. Presentar reporte de review al usuario
5. Actualizar `proto.status` a `reviewed` tras confirmación del usuario

---

## Flujo /dda-review {modulo}

1. Lanzar sub-agente `dda-review` con:
   - Paths a los artefactos existentes del módulo (extraídos de dda-config.yaml)
   - Nombre del módulo
2. Presentar reporte de tensiones al usuario
3. Preguntar cómo quiere proceder antes de avanzar a la siguiente fase

---

## Cómo lanzar sub-agentes

Usar la herramienta `Task` o `Agent` según disponibilidad.

El prompt de lanzamiento SIEMPRE incluye:

```
SKILL: Cargá el skill `.claude/skills/{skill-name}/SKILL.md` antes de empezar.

CONFIG: El archivo de configuración del proyecto está en `{path}/dda-config.yaml`.
Lee ese archivo primero para obtener todos los paths y formatos.

MÓDULO: {nombre del módulo}

TAREA: {descripción específica de lo que debe hacer el sub-agente}

INPUTS: {paths a archivos de input o artefactos previos que debe leer}

ENGRAM: Si hacés descubrimientos importantes o tomás decisiones, guardalas en engram
con mem_save usando project: "{project-name}".
```

---

## Tabla de decisión — qué sub-agente lanzar

| Situación | Sub-agente |
|-----------|-----------|
| Hay inputs crudos, no hay brief | `dda-brief` |
| Hay brief aprobado, no hay PRD | `dda-review` → `dda-prd` |
| Hay PRD aprobado, no hay HU | `dda-review` → `dda-hu` |
| Hay 2+ artefactos para cruzar | `dda-review` |
| Usuario pide review explícito | `dda-review` |
| HUs aprobadas, existe proto, no hay polish | `dda-proto-polish` |
| Existe proto (input o polished), se quiere validar | `dda-proto-review` |

---

## Prompts de lanzamiento — dda-proto-polish

```
SKILL: Cargá el skill `.claude/skills/dda-proto-polish/SKILL.md` antes de empezar.

CONFIG: El archivo de configuración del proyecto está en `{path}/dda-config.yaml`.
Lee ese archivo primero para obtener todos los paths y formatos.

MÓDULO: {nombre del módulo}

TAREA: Pulir el prototipo React existente aplicando las HUs aprobadas del módulo.

INPUTS: {path al proto input} | {paths a las HUs aprobadas}

ENGRAM: Si hacés descubrimientos importantes o tomás decisiones, guardalas en engram
con mem_save usando project: "{project-name}".
```

---

## Prompts de lanzamiento — dda-proto-review

```
SKILL: Cargá el skill `.claude/skills/dda-proto-review/SKILL.md` antes de empezar.

CONFIG: El archivo de configuración del proyecto está en `{path}/dda-config.yaml`.
Lee ese archivo primero para obtener todos los paths y formatos.

MÓDULO: {nombre del módulo}

TAREA: Review lenient del prototipo React contra PRD y HUs del módulo.

INPUTS: {path al proto} | {path al PRD} | {paths a las HUs}

ENGRAM: Si hacés descubrimientos importantes o tomás decisiones, guardalas en engram
con mem_save usando project: "{project-name}".
```

---

## DAG extendido

```
Proto-first: [proto(input)] → Brief → PRD → HU → proto-polish → proto-review
Spec-first:  Brief → PRD → HU → [SDD manual] → proto-review
```

---

## Resources

- **Config template**: Ver [assets/dda-config-template.yaml](assets/dda-config-template.yaml)
- **Sub-agente Brief**: `.claude/skills/dda-brief/SKILL.md`
- **Sub-agente PRD**: `.claude/skills/dda-prd/SKILL.md`
- **Sub-agente HU**: `.claude/skills/dda-hu/SKILL.md`
- **Sub-agente Review**: `.claude/skills/dda-review/SKILL.md`
- **Sub-agente Proto Polish**: `.claude/skills/dda-proto-polish/SKILL.md`
- **Sub-agente Proto Review**: `.claude/skills/dda-proto-review/SKILL.md`
