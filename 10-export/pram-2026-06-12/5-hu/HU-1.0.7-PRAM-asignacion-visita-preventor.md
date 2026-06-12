---
id: HU-1.0.7-PRAM-asignacion-visita-preventor
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.7-PRAM — Asignación de visita a preventor

## Narrativa Principal

**Como** BO,
**quiero** asignar una visita de verificación a un preventor desde un caso en estado Activo,
**para** derivar la verificación de campo y avanzar el caso a estado En proceso.

## Contexto de Dominio

- **Preventor**: profesional de campo que realiza la verificación presencial de las medidas correctivas en el lugar de trabajo del empleador.
- **Cardinalidad**: un único preventor por visita — no se puede asignar la misma visita a múltiples preventores.
- **Estado En proceso**: indica que hay una visita activa asignada a un preventor, en espera del resultado.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO asigna una visita pendiente a un preventor
**Dado que** el caso PRAM con NRO ROAM = "1355490/0" está en estado Activo con la Visita inicial en estado Pendiente (sin preventor),
**Cuando** el BO selecciona la Visita inicial y asigna al Preventor "Juan García",
**Entonces**:
- La visita queda con preventor = "Juan García" y estado = **Asignada**
- El caso pasa al estado **En proceso**
- El Preventor "Juan García" puede ver la visita en su ventanilla (→ HU-1.0.8)

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta asignar una visita desde un caso que no está en Activo
**Dado que** el caso con NRO ROAM = "1355490/0" está en estado En proceso (ya tiene una visita asignada),
**Cuando** el BO intenta asignar la siguiente visita,
**Entonces** el sistema no permite la asignación — solo se puede asignar una visita cuando el caso está en estado Activo.

#### Escenario: BO intenta asignar sin seleccionar preventor
**Dado que** el BO seleccionó la visita a asignar pero dejó el campo preventor vacío,
**Cuando** confirma la asignación,
**Entonces** el sistema muestra un error: el preventor es obligatorio para asignar una visita.

#### Escenario: BO reasigna una visita ya asignada a otro preventor
**Dado que** la Visita inicial ya está asignada al Preventor "Juan García" y el caso está En proceso,
**Cuando** el BO intenta cambiar el preventor a "María López",
**Entonces**:
> 💡 [SUGERENCIA] — el sistema permite la reasignación mientras el preventor aún no haya cargado resultado. "Juan García" pierde visibilidad de la visita y "María López" la recibe en su ventanilla. Confirmar si la reasignación está dentro del alcance v1.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: caso no en Activo → asignación no disponible
- [x] Campo requerido nulo o vacío → cubierto: preventor no seleccionado → error de validación
- [x] Acción en estado inválido → cubierto: caso En proceso → nueva asignación no disponible
- [x] Registro modificado concurrentemente → ⚠️ pendiente: [SUGERENCIA] si dos BOs intentan asignar la misma visita simultáneamente, solo uno debe poder confirmar.

## Datos y Reglas de Negocio

- Solo se puede asignar una visita cuando el caso está en estado **Activo**.
- Un único preventor por visita.
- Al asignar, el caso transiciona automáticamente a **En proceso**.
- La asignación activa la visibilidad de la visita en la ventanilla del Preventor.

## Lo que NO cubre esta HU

- La ventanilla del Preventor ni la carga del resultado de la visita (→ HU-1.0.8, HU-1.0.9)
- La reasignación de preventor después de cargar resultado
- La asignación simultánea de múltiples visitas (cardinalidad 1:1 por diseño)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.6-PRAM-generacion-automatica-visitas
    tipo: bloqueante
    motivo: >
      Solo pueden asignarse las visitas que el sistema generó automáticamente
      al abrir el caso. Sin visitas generadas no hay nada que asignar.
```

## Acceptance Checklist

- [ ] Verificar que el caso pasa a "En proceso" inmediatamente al confirmar la asignación
- [ ] Verificar que el preventor asignado puede ver la visita en su ventanilla
- [ ] Resolver [SUGERENCIA]: si la reasignación está en alcance v1
- [ ] Resolver [SUGERENCIA]: manejo de asignación concurrente de la misma visita por dos BOs
