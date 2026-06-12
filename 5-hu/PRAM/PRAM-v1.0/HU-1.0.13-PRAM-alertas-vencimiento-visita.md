---
id: HU-1.0.13-PRAM-alertas-vencimiento-visita
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.13-PRAM — Alertas de vencimiento de visita al BO

## Narrativa Principal

**Como** Sistema,
**quiero** notificar al BO 15 días antes del vencimiento de cada visita de verificación,
**para** que la ART pueda asignar al preventor con anticipación y evitar incumplir los plazos regulatorios de Res. SRT 1392/2005.

## Contexto de Dominio

- El sistema de notificaciones de SIMP ya está desarrollado. Esta HU solo requiere la parametrización de las nuevas alertas PRAM.
- **Plazo de alerta**: 15 días antes de la fecha calculada de cada visita.
- Las 3 visitas tienen plazos con tolerancias distintas — la alerta se calcula sobre la fecha exacta calculada (no sobre el límite de tolerancia).

## Criterios de Aceptación

### Happy Path

#### Escenario: Sistema notifica al BO 15 días antes del vencimiento de la Visita inicial
**Dado que** el caso NRO ROAM = "1355490/0" tiene la Visita inicial programada para el "2026-04-18" y está en estado Pendiente (sin preventor asignado),
**Cuando** la fecha actual es "2026-04-03" (15 días antes),
**Entonces** el sistema envía una notificación al BO por el mecanismo de alertas de SIMP indicando que la Visita inicial del caso NRO ROAM = "1355490/0" vence el "2026-04-18".

#### Escenario: Sistema notifica al BO 15 días antes de la Verificación de 6 meses
**Dado que** la Verificación 6 meses está programada para "2026-09-01",
**Cuando** la fecha actual es "2026-08-17",
**Entonces** el sistema envía la notificación correspondiente.

#### Escenario: Sistema notifica al BO 15 días antes de la Verificación de 12 meses
**Dado que** la Verificación 12 meses está programada para "2027-03-01",
**Cuando** la fecha actual es "2027-02-14",
**Entonces** el sistema envía la notificación correspondiente.

---

### Escenarios de Error / Edge Cases

#### Escenario: Visita ya realizada — no se emite alerta
**Dado que** la Visita inicial del caso ya tiene estado Realizada,
**Cuando** llega el momento de enviar la alerta (15 días antes de la fecha),
**Entonces**:
> 💡 [SUGERENCIA] — el sistema no envía la alerta si la visita ya fue realizada. Confirmar si el sistema debe también omitir la alerta si la visita fue asignada pero aún no realizada, o si la alerta se envía siempre hasta que la visita esté Realizada.

#### Escenario: Caso en estado Desestimado o Cerrado — no se emiten alertas
**Dado que** el caso está en estado Cerrado o Desestimado,
**Cuando** llega el momento de enviar cualquier alerta pendiente,
**Entonces** el sistema no envía alertas para casos en estados terminales.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: caso Cerrado/Desestimado → sin alertas
- [x] Campo requerido nulo o vacío → ~~no aplica — las fechas de visita se calculan en HU-1.0.6~~
- [x] Acción en estado inválido → cubierto: visita ya realizada → [SUGERENCIA] no alertar
- [x] Registro modificado concurrentemente → ~~no aplica — las alertas son generadas por el scheduler del sistema~~

## Datos y Reglas de Negocio

- **Anticipación**: 15 días antes de la fecha calculada de cada visita (resuelto — PD-01 del PRD).
- El sistema de notificaciones de SIMP ya está construido — solo se parametrizan las nuevas reglas de alerta PRAM.
- Se emiten alertas para las 3 visitas de cada caso Activo o En proceso.
- No se emiten alertas para casos en estados **Cerrado** o **Desestimado**.

## Lo que NO cubre esta HU

- La generación de la infraestructura de notificaciones (ya existe en SIMP)
- Alertas por otros eventos del caso (ej: nuevo incumplimiento) — cubierto por HU-1.0.10
- La notificación de cierre de 72hs para la SRT (fuera de alcance v1 — la notificación a SRT se hace vía PDF manual)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.6-PRAM-generacion-automatica-visitas
    tipo: bloqueante
    motivo: >
      Las alertas se calculan sobre las fechas de las visitas generadas
      automáticamente al abrir el caso. Sin esas fechas no hay base
      para calcular cuándo disparar cada alerta.
```

## Acceptance Checklist

- [ ] Verificar que se generan 3 alertas por caso (una por cada visita)
- [ ] Verificar que las alertas se disparan exactamente 15 días antes de la fecha de cada visita
- [ ] Verificar que las alertas no se disparan para casos Cerrados o Desestimados
- [ ] Resolver [SUGERENCIA]: comportamiento de la alerta cuando la visita ya fue realizada
