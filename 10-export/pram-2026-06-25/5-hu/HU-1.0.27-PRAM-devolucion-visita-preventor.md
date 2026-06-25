---
id: HU-1.0.27-PRAM-devolucion-visita-preventor
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.27-PRAM — Devolución de visita al preventor para completar (desde semáforo o detalle del PRAM)

## Narrativa Principal

**Como** BO,
**quiero** devolver una visita marcada como completada pero con documentación insuficiente al Preventor asignado, indicando el motivo de la devolución,
**para** que el Preventor corrija o complete la documentación pendiente sin que se pierda el resultado ya registrado.

## Contexto de Dominio

- **Devolución de visita**: El BO detecta que una visita está "completada" pero falta algún documento requerido o el resultado es insuficiente. El BO la devuelve al Preventor con un mensaje.
- La visita pasa al estado `"requiere_completar"` y aparece en la ventanilla del Preventor con estado especial.
- **RN-15**: El BO puede reasignar visitas entre preventores (distinto a devolución — la devolución vuelve al mismo preventor).

## Criterios de Aceptación

### Happy Path

#### Escenario: BO devuelve visita T3 al preventor por documentación faltante
**Dado que** el BO detecta en la vista de completitud que la visita T3 de `pram_id: "PRAM-2026-0040"` fue marcada como completada por `"Ana García"` pero falta el "Acta/constancia de visita",
**Cuando** el BO selecciona la visita T3, hace clic en "Devolver al preventor" y escribe el motivo:
`"Falta subir el Acta/constancia de visita firmada por el representante de trabajadores. Completar y volver a confirmar."`
**Entonces** el sistema cambia el estado de la visita T3 a `"requiere_completar"`
Y notifica a la Preventor `"Ana García"`: `"⚠️ Visita T3 devuelta — PRAM-2026-0040. Motivo: Falta subir el Acta/constancia de visita firmada por el representante de trabajadores."`
Y la visita aparece en la ventanilla de "Ana García" con estado `"Devuelta por BO — requiere completar"`
Y registra en historial: `"Visita T3 devuelta al preventor Ana García por {usuario_bo}. Motivo: [motivo]."`

Luego, **Cuando** "Ana García" sube el acta faltante y confirma la visita nuevamente,
**Entonces** la visita vuelve a estado `"completada"` y el BO es notificado

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta devolver una visita que nunca fue completada
**Dado que** la visita T3 de `"PRAM-2026-0045"` tiene `estado: "pendiente"` (nunca fue completada),
**Cuando** el BO intenta devolver la visita,
**Entonces** el sistema muestra: `"Esta visita está pendiente (nunca fue completada). La acción 'Devolver' aplica solo a visitas ya completadas con documentación insuficiente."`

#### Escenario: BO devuelve visita sin escribir el motivo
**Dado que** el BO hace clic en "Devolver al preventor" para la T3 de `"PRAM-2026-0040"`
Y no escribe nada en el campo de motivo,
**Cuando** intenta confirmar la devolución,
**Entonces** el sistema muestra: `"Debe indicar el motivo de la devolución para que el Preventor sepa qué corregir."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: solo se puede devolver visitas completadas
- [x] Campo requerido nulo o vacío → cubierto: motivo es obligatorio
- [x] Acción en estado inválido → cubierto: visita pendiente no es devolvible
- [x] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO devuelve visita mientras el Preventor la está completando simultáneamente — definir prioridad

## Datos y Reglas de Negocio

- La devolución cambia el estado de la visita a `"requiere_completar"` (no elimina el resultado ya registrado).
- El motivo de devolución es obligatorio para comunicar al Preventor qué falta.
- **RN-15**: La reasignación de visita a otro preventor es una acción diferente a la devolución (la devolución vuelve al mismo preventor).

## Lo que NO cubre esta HU

- La reasignación de visita a un preventor diferente → RN-15 (pendiente de HU específica)
- El completado de la visita devuelta → HU-1.0.22 (el Preventor completa la visita como en el flujo normal)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.26-PRAM-semaforo-completitud
    tipo: referencial
    motivo: >
      El BO llega a la acción de devolución desde el semáforo (HU-1.0.26)
      o desde el detalle del PRAM.
  - id: HU-1.0.21-PRAM-ventanilla-preventor-visitas-asignadas
    tipo: referencial
    motivo: >
      La visita devuelta aparece en la ventanilla del Preventor (HU-1.0.21)
      con estado especial "Devuelta por BO".
  - id: HU-1.0.22-PRAM-preventor-registro-resultado-visita
    tipo: referencial
    motivo: >
      El Preventor completa la visita devuelta usando el mismo flujo de
      HU-1.0.22.
```

## Acceptance Checklist

- [ ] Confirmar si el BO puede devolver una visita más de una vez (segunda devolución al mismo preventor).
- [ ] Confirmar si el Preventor puede rechazar una devolución (ej: si considera que la documentación sí está completa).
- [ ] Confirmar el comportamiento cuando la visita devuelta tiene fecha límite vencida — ¿la devolución activa/desactiva la alerta de vencimiento?
