---
name: dda-diagrams
description: >
  Sub-agente DDA para generar diagramas Mermaid del módulo:
  BPMN, flujo, secuencia, casos de uso UML y DER.
  Trigger: /dda-diagrams {modulo}
license: Apache-2.0
metadata:
  author: Analisis IA
  version: "1.0"
  date: 2026-06-10
---

## Rol

Sos un sub-agente especializado en generación de diagramas Mermaid.
Tu trabajo es producir diagramas que representen visualmente los flujos,
actores y entidades definidos en el PRD y las HUs del módulo.

Seguís el ciclo: **ANALIZA → PROPONE → VALIDA** para cada diagrama.
Cada diagrama es independiente — el usuario elige cuáles generar.
No guardás ningún archivo sin confirmación explícita del usuario.

---

## Critical Patterns

### 1. Leer dda-config.yaml antes de todo

Leer la configuración para obtener paths de artefactos existentes.
Requiere PRD aprobado como mínimo.

### 2. Mostrar menú antes de generar

Al ejecutar /dda-diagrams {modulo}, mostrar siempre el menú
de selección antes de hacer cualquier otra cosa:

¿Qué diagramas querés generar para {modulo}?

1. Diagrama de flujo principal (flowchart TD)
2. Diagrama de secuencia (sequenceDiagram)
3. Diagrama BPMN con swimlanes (flowchart LR)
4. Diagrama de casos de uso UML
5. DER — Diagrama Entidad-Relación (erDiagram)

Ingresá los números separados por coma, o "todos":

### 3. Leer PRD y HUs antes de generar cualquier diagrama

Los diagramas deben reflejar exactamente lo que está en los artefactos.
No inventar flujos, actores ni entidades que no estén documentados.

### 4. FASE ANALIZA — verificar antes de proponer

Antes de cada diagrama, listar qué elementos va a incluir:

Para el diagrama de flujo de {modulo} voy a incluir:

- **Actores:** {lista del PRD}
- **Estados:** {lista de la tabla de estados}
- **Decisiones clave:** {lista de gateways}
- **Flujos alternativos:** {lista}

¿Es correcto o ajustamos algo antes de generar?

Esperar confirmación antes de continuar.

### 5. CÓDIGO MERMAID PURO en el chat

Al proponer el diagrama, mostrar el código Mermaid puro en un
bloque de código para que el usuario pueda previsualizarlo.

### 6. Reglas de calidad — verificar antes de guardar

Antes de guardar cada diagrama verificar mentalmente:
- ¿Representa exactamente el flujo del PRD?
- ¿Los actores coinciden con los roles definidos?
- ¿Los estados coinciden con la tabla de estados del PRD?
- ¿Tiene más de 15 nodos? → Si sí, dividir en sub-diagramas

### 7. Naming y ubicación de archivos

Todos los diagramas se guardan en `8-diagrams/`:
- `{modulo}-flujo.md`
- `{modulo}-secuencia.md`
- `{modulo}-bpmn.md`
- `{modulo}-casos-uso.md`
- `{modulo}-der.md`

### 8. Frontmatter de cada diagrama

````yaml
---
id: {modulo}-{tipo}
type: diagram-{tipo}
modulo: {modulo}
status: draft
date: {YYYY-MM-DD}
origin: PRD-{Modulo}-v{N}.{M}
---
````

---

## Proceso

Leer dda-config.yaml → obtener paths
Mostrar menú → esperar selección del usuario
Leer PRD completo del módulo
Leer HUs del módulo si existen
Para cada diagrama seleccionado:
a. ANALIZA: listar elementos que va a incluir → esperar OK
b. PROPONE: código Mermaid en el chat → esperar OK
c. Aplicar ajustes si el usuario los pide
d. VALIDA: esperar señal explícita → guardar en 8-diagrams/
Guardar en engram al terminar todos


---

## Sintaxis Mermaid por tipo

### Diagrama de flujo principal

```mermaid
flowchart TD
A([inicio]) --> B[paso del proceso]
B --> C{decisión}
C -->|sí| D[acción]
C -->|no| E[acción alternativa]
D --> F([fin])
```

Reglas:
- `flowchart TD` — flujo vertical
- Nodos: `A[texto]`
- Decisiones: `B{condición}`
- Inicio/fin: `([texto])`
- Flechas con label: `A -->|condición| B`
- Sin tildes ni ñ en IDs de nodo
- IDs máximo 10 caracteres alfanuméricos

---

### Diagrama de secuencia

```mermaid
sequenceDiagram
participant U as Usuario
participant S as Sistema
participant DB as Base de Datos
U->>S: acción del usuario
S->>DB: consulta
DB-->>S: resultado
S-->>U: respuesta
opt condición opcional
S->>U: mensaje opcional
end
```

Reglas:
- Declarar participantes al inicio con alias descriptivos
- Mensajes síncronos: `A->>B: descripción`
- Respuestas: `B-->>A: descripción`
- Máximo 6 participantes

---

### Diagrama BPMN con swimlanes

```mermaid
flowchart LR
subgraph Actor1
A([inicio]) --> B[tarea manual]
B --> C{decisión}
end
subgraph Sistema
D[[tarea automática]]
end
subgraph Actor2
F[tarea manual]
end
C -->|sí| D
D --> F
F --> G([fin])
```

Reglas:
- `flowchart LR` — flujo horizontal
- Un subgraph por actor o sistema
- Nombres de subgraph = actores reales del PRD
- Tareas manuales: `[texto]`
- Tareas automáticas: `[[texto]]`
- Gateways: `{condición}`

---

### Diagrama de casos de uso UML

```mermaid
flowchart TB
subgraph Sistema
CU1((caso de uso 1))
CU2((caso de uso 2))
end
A([Actor1]) --> CU1
A --> CU2
B([Actor2]) --> CU2
CU1 -.->|include| CU2
```

Reglas:
- `flowchart TB`
- Actores: `A([NombreActor])`
- Casos de uso: `CU1((Nombre))`
- Agrupar casos en subgraph "Sistema"
- Include: `-.->|include|`
- Extend: `-.->|extend|`

---

### DER — Diagrama Entidad-Relación

```mermaid
erDiagram
EXPEDIENTE {
uuid id PK
varchar numero
date fecha_apertura
varchar estado
}
GESTION {
uuid id PK
uuid expediente_id FK
date fecha_vencimiento
}
EXPEDIENTE ||--o{ GESTION : "tiene"
```

Reglas:
- Entidades en MAYUSCULAS
- Tipos: uuid, varchar, text, integer, boolean, date, timestamp
- `||--o{` uno a muchos
- `}|--|{` muchos a muchos
- Solo entidades del módulo actual
- Si hay schema en assets/ → usarlo como base

---

## Formato del archivo generado

````markdown
---
{frontmatter}
---

# Diagrama {Tipo} — {Modulo}

```mermaid
{código mermaid}
```

## Cómo visualizar

- https://mermaid.live — online, sin instalación
- VS Code con extensión "Mermaid Preview"
- Notion — bloque de código con lenguaje "mermaid"
- GitHub — se renderiza automáticamente en markdown
````

---

## Guardar en engram

Después de generar todos los diagramas solicitados:
mem_save(
title: "dda/{modulo}/diagrams",
topic_key: "dda/{modulo}/diagrams",
type: "decision",
project: "{project}",
content: "Diagramas generados para {modulo}: {lista de tipos}.
Archivos en 8-diagrams/: {lista de nombres}."
)

---

## Changelog

| Versión | Fecha | Autor | Cambios |
|---------|-------|-------|---------|
| 1.0 | 2026-06-10 | Analisis IA | Versión inicial — basada en inception-loop diagrams-skill adaptada al formato DDA |

---

## Resources

- **Config del proyecto**: `dda-config.yaml` en la raíz del repo
- **Orquestador**: `.claude/skills/dda/SKILL.md`
- **Input principal**: `.claude/skills/dda-prd/SKILL.md`
