---
id: HU-1.0.14-PRAM-verificacion-post-medidas-t3
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.14-PRAM — Verificación post-medidas (T3): fecha límite y registro de cumplimiento/incumplimiento

## Narrativa Principal

**Como** Preventor,
**quiero** registrar el resultado de la visita de verificación post-medidas (T3) indicando si las medidas correctivas fueron implementadas en el plazo acordado,
**para** que el BO pueda actuar (notificación a SRT si hay incumplimiento) y el sistema actualice el semáforo de completitud.

## Contexto de Dominio

- **Tipo de visita en sistema:** SEGUIMIENTO PRAM
- **Visita SEGUIMIENTO PRAM (T3)**: Verificación post-medidas. Se crea automáticamente al cerrar la investigación (HU-1.0.5).
- **Fecha límite SEGUIMIENTO PRAM (T3)**: `fin_plazo_acordado_medidas + 3 días HÁBILES` (calculada desde la fecha de plazo de sección 09).
- **Cumplimiento**: Las medidas fueron implementadas → constancia de cumplimiento.
- **Incumplimiento**: Una o más medidas no fueron implementadas → alerta al BO → PDF a SRT dentro de 24hs (DISCREPANCIA: Res. 1392/2005 dice 72hs; prevalece criterio cliente de 24hs — parametrizable).
- Documentos requeridos para SEGUIMIENTO PRAM (T3): Constancia verificación post-medidas, Acta/constancia de visita (firmante: Rep. trabajadores), Fotos/anexos.

## Criterios de Aceptación

### Happy Path

#### Escenario: Preventor verifica cumplimiento de medidas en SEGUIMIENTO PRAM (T3)
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_seguimiento"`
Y la visita SEGUIMIENTO PRAM (T3) tiene `fecha_limite: "2026-07-23"` (fin_plazo_medidas "2026-07-18" + 3 días hábiles)
Y la visita SEGUIMIENTO PRAM (T3) está asignada al Preventor `"Ana García"`,
**Cuando** el Preventor `"Ana García"` completa la visita SEGUIMIENTO PRAM (T3) el `"2026-07-21"` con:
- `fecha_visita: "2026-07-21"`
- `resultado: "cumplimiento"`
- `observaciones: "Todas las medidas correctivas fueron implementadas. El protector de zona peligrosa fue instalado en prensa PH-04 y el personal fue capacitado en el nuevo procedimiento."`
Y sube: "constancia-verificacion-t3-PRAM-0045.pdf" (tipo: Constancia verificación post-medidas), "acta-visita-t3.pdf" (tipo: Acta/constancia de visita)
Y confirma la visita,
**Entonces** el sistema marca la visita SEGUIMIENTO PRAM (T3) como `estado: "completada"` con `resultado: "cumplimiento"`
Y actualiza el semáforo de completitud del PRAM
Y notifica al BO: `"Visita SEGUIMIENTO PRAM (T3) completada — cumplimiento verificado. PRAM-2026-0045 (Ana García, 2026-07-21)."`

#### Escenario: Preventor detecta incumplimiento en SEGUIMIENTO PRAM (T3)
**Dado que** las mismas condiciones del escenario anterior,
**Cuando** el Preventor verifica el `"2026-07-22"` y encuentra que la medida `"Capacitar operarios"` NO fue implementada:
- `resultado: "incumplimiento"`
- `medidas_incumplidas: [{ medida_id: "M-002", descripcion: "Capacitación no realizada", detalle: "El empleador informó que el proveedor externo de capacitación reprogramó para el 2026-08-10." }]`
Y sube la constancia y el acta,
**Entonces** el sistema marca la visita SEGUIMIENTO PRAM (T3) como `estado: "completada"` con `resultado: "incumplimiento"`
Y activa alerta al BO: `"🔴 Incumplimiento en SEGUIMIENTO PRAM (T3) — PRAM-2026-0045. Medida no implementada: 'Capacitación operarios'. Plazo para notificar a SRT: 24hs (vence: 2026-07-23T[hora]+24hs)."`
Y registra `fecha_incumplimiento_t3: "2026-07-22"` y `fecha_limite_notif_srt: "2026-07-23T[hora]+24hs"`

---

### Escenarios de Error / Edge Cases

#### Escenario: Preventor intenta completar SEGUIMIENTO PRAM (T3) sin subir la constancia de verificación
**Dado que** el Preventor `"Ana García"` completó el resultado de la visita SEGUIMIENTO PRAM (T3) con `resultado: "cumplimiento"`
Y no subió la "Constancia verificación post-medidas",
**Cuando** el Preventor intenta confirmar la visita,
**Entonces** el sistema muestra advertencia: `"Documento pendiente: 'Constancia verificación post-medidas'. Podés completar la visita pero quedará marcada como documentación incompleta."` Y permite confirmar.

#### Escenario: Preventor intenta completar SEGUIMIENTO PRAM (T3) que no le pertenece
**Dado que** la visita SEGUIMIENTO PRAM (T3) de `"PRAM-2026-0045"` está asignada al Preventor `"Ana García"`
Y el Preventor `"Carlos López"` intenta acceder a esa visita,
**Cuando** "Carlos López" intenta completar la visita,
**Entonces** el sistema no permite la acción y muestra: `"Esta visita está asignada al preventor Ana García. Solo el preventor asignado puede registrar el resultado."` (RN-13)

#### Escenario: SEGUIMIENTO PRAM (T3) vencida sin completar
**Dado que** hoy es `"2026-07-24"` y la visita SEGUIMIENTO PRAM (T3) de `"PRAM-2026-0045"` tenía `fecha_limite: "2026-07-23"` y no fue completada,
**Cuando** el sistema evalúa el estado de las visitas,
**Entonces** la visita SEGUIMIENTO PRAM (T3) pasa a `estado: "vencida"`
Y el semáforo del PRAM pasa a rojo
Y se activa alerta al BO: `"🔴 Visita SEGUIMIENTO PRAM (T3) — PRAM-2026-0045 VENCIDA. Fecha límite: 2026-07-23. Sin completar."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: T3 solo disponible en "en_seguimiento"
- [x] Campo requerido nulo o vacío → advertencia por documentos faltantes (no bloqueo — confirmar)
- [x] Acción en estado inválido → cubierto: Preventor no asignado no puede completar
- [x] Registro modificado concurrentemente → ~~no aplica — solo el preventor asignado puede completar~~

## Datos y Reglas de Negocio

- La fecha límite SEGUIMIENTO PRAM (T3) = `fin_plazo_acordado_medidas + 3 días HÁBILES`. Parametrizable.
- **RN-12 — DISCREPANCIA DOCUMENTADA**: Plazo de notificación de incumplimiento a SRT: **24hs** (guía del cliente, prevalece). Res. SRT 1392/2005 indica **72hs**. Parametrizable. Confirmar default de producción antes del go-live.
- Si hay incumplimiento, el BO debe generar el PDF de notificación a SRT (HU-1.0.28).
- La visita SEGUIMIENTO PRAM (T3) se crea automáticamente al cerrar la investigación (HU-1.0.5). No se puede crear manualmente.

## Lo que NO cubre esta HU

- La generación del PDF de incumplimiento para la SRT → HU-1.0.28
- La verificación de establecimientos similares SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4) → HU-1.0.15 (bloqueada por PD-01)
- El seguimiento de implementación en sección 10 → HU-1.0.10
- La alerta de vencimiento de SEGUIMIENTO PRAM (T3) → HU-1.0.31

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.5-PRAM-cierre-investigacion-transicion-seguimiento
    tipo: bloqueante
    motivo: >
      La visita T3 se crea automáticamente al cerrar la investigación.
      Sin HU-1.0.5 ejecutada, T3 no existe.
  - id: HU-1.0.28-PRAM-reporte-pdf-incumplimiento-srt
    tipo: referencial
    motivo: >
      Si el resultado es incumplimiento, esta HU activa el flujo de
      generación del PDF de notificación a SRT (HU-1.0.28).
  - id: HU-1.0.9-PRAM-medidas-correctivas-seccion-09
    tipo: referencial
    motivo: >
      La fecha_limite_medidas de sección 09 es el punto de partida para
      calcular la fecha límite de T3 (fin + 3 días hábiles).
```

## Acceptance Checklist

- [ ] Confirmar si el sistema debe bloquear el completado de T3 cuando faltan documentos obligatorios o solo advertir.
- [ ] Confirmar con el cliente el default de producción para el plazo de notificación de incumplimiento (24hs vs 72hs — ver RN-12 DISCREPANCIA).
- [ ] Confirmar si T3 puede completarse después del vencimiento (estado "vencida") o queda bloqueada.
