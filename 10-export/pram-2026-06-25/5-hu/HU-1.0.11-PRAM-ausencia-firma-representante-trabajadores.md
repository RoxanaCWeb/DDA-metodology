---
id: HU-1.0.11-PRAM-ausencia-firma-representante-trabajadores
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.11-PRAM — Alerta y reporte PDF a SRT por ausencia de firma del representante de trabajadores

## Narrativa Principal

**Como** sistema,
**quiero** detectar automáticamente cuando el representante de trabajadores no firmó el acta de la primera visita de verificación, generar una alerta al BO y habilitar el reporte PDF para la SRT una vez vencido el plazo de 5 días hábiles,
**para** dar cumplimiento al plazo normativo de notificación a la SRT en caso de ausencia de firma.

## Contexto de Dominio

- **Firma del representante de trabajadores**: El acta de cada visita debe ser firmada por el representante de trabajadores. Es un requisito normativo del PRAM.
- **Plazo de 5 días hábiles**: Si el representante no firma en la primera verificación, el empleador (o la ART) tiene 5 días hábiles para registrar la firma. Si no se registra en ese plazo, la ART debe notificar a la SRT.
- **RN-06**: La firma tiene plazo de 5 días hábiles desde la primera verificación. Si no se registra, se activa el flujo de notificación a SRT.
- La firma aplica **exclusivamente en visitas de verificación** (T3, T4, T5, T6). Las visitas de investigación (T1, T2) no requieren esta firma. La "primera verificación" es **T3** — la primera visita de seguimiento post-investigación.

## Criterios de Aceptación

### Happy Path

#### Escenario: Representante no firma en T3 — el sistema activa alerta y habilita PDF
**Dado que** la visita T3 de `pram_id: "PRAM-2026-0045"` fue completada el `"2026-07-21"`
Y el campo `firma_representante_trabajadores: false` en el acta de la visita T3,
**Cuando** el sistema detecta la ausencia de firma,
**Entonces** el sistema activa alerta al BO: `"⚠️ El representante de trabajadores no firmó el acta de la visita T3 (PRAM-2026-0045, fecha: 2026-07-21). Plazo para notificar a SRT: 5 días hábiles (vence: 2026-07-28)."`
Y registra `fecha_vencimiento_firma: "2026-07-28"` (5 días hábiles desde 2026-07-21)

#### Escenario: Representante firma antes de vencer el plazo — alerta cancelada
**Dado que** la alerta de ausencia de firma está activa para `"PRAM-2026-0045"` con `fecha_vencimiento: "2026-07-28"`
Y hoy es `"2026-07-24"` (dentro del plazo),
**Cuando** el BO registra que el representante firmó el acta: `firma_representante_trabajadores: true`, `fecha_firma: "2026-07-24"`,
**Entonces** el sistema desactiva la alerta de ausencia de firma
Y registra en historial: `"Firma del representante de trabajadores registrada el 2026-07-24. Alerta cancelada."`
Y no habilita el PDF de notificación a SRT

#### Escenario: Plazo de 5 días hábiles vencido — BO genera PDF para SRT
**Dado que** la alerta de ausencia de firma está activa para `"PRAM-2026-0045"`
Y hoy es `"2026-07-29"` (un día después del vencimiento)
Y el representante aún no firmó,
**Cuando** el BO accede al PRAM,
**Entonces** el sistema muestra la alerta en estado rojo: `"🔴 VENCIDO: El representante de trabajadores no firmó el acta de visita T3 (PRAM-2026-0045). El plazo de 5 días hábiles venció el 2026-07-28. Generar PDF de notificación a SRT."`
Y la acción "Generar PDF ausencia de firma" está habilitada
Y el BO genera el PDF (ver HU-1.0.30)

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta generar el PDF antes de que venzan los 5 días hábiles
**Dado que** la alerta está activa con `fecha_vencimiento: "2026-07-28"` y hoy es `"2026-07-25"`,
**Cuando** el BO intenta generar el PDF de notificación,
**Entonces** el sistema no habilita la acción y muestra: `"El plazo de 5 días hábiles aún no ha vencido. La generación del reporte estará disponible desde el 2026-07-28 si el representante no firma."`

#### Escenario: Múltiples visitas con firma pendiente en el mismo PRAM
**Dado que** en el PRAM `"PRAM-2026-0045"` tanto la visita T3 como T5 tienen `firma_representante: false`,
**Cuando** el sistema evalúa las alertas,
**Entonces** genera una alerta separada por cada visita con firma pendiente
Y las muestra como alertas independientes con plazos propios

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: el PDF no se puede generar antes del vencimiento del plazo
- [x] Campo requerido nulo o vacío → ~~no aplica — el sistema detecta la ausencia automáticamente~~
- [x] Acción en estado inválido → cubierto: firma registrada antes del vencimiento cancela el flujo
- [x] Registro modificado concurrentemente → ~~no aplica para la alerta — es evaluación automática~~

## Datos y Reglas de Negocio

- **RN-06**: Plazo de 5 días hábiles desde la primera verificación para registrar la firma del representante de trabajadores.
- Los 5 días son hábiles (no corridos). El sistema calcula la fecha de vencimiento correctamente.
- Si el representante firma antes del vencimiento, la alerta se cancela y no se genera el PDF.
- Si el plazo vence, se habilita la generación del PDF de notificación a SRT (HU-1.0.30).
- La alerta se muestra tanto al BO como en el sistema de alertas general (HU-1.0.32).

## Lo que NO cubre esta HU

- La generación del PDF de ausencia de firma en sí → HU-1.0.30
- Alertas de vencimiento de visitas → HU-1.0.31
- Alertas de incumplimiento de medidas → HU-1.0.32
- La firma del empleador en el acta de instauración del PRAM (distinto documento y distinto firmante)
- La firma del formulario SRT por el responsable del empleador (sección 12) — confirmar si es el mismo flujo

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.14-PRAM-verificacion-post-medidas-t3
    tipo: referencial
    motivo: >
      La primera visita de verificación (T3) es el punto donde normalmente
      aplica este plazo de 5 días hábiles para la firma del representante.
  - id: HU-1.0.30-PRAM-reporte-pdf-ausencia-firma-trabajadores
    tipo: referencial
    motivo: >
      Esta HU activa y gestiona la alerta. HU-1.0.30 es la que genera
      el PDF de notificación a SRT cuando el plazo vence.
  - id: HU-1.0.32-PRAM-alertas-notificaciones-srt-pendientes
    tipo: referencial
    motivo: >
      La alerta de ausencia de firma vencida es un tipo de alerta de
      notificación SRT pendiente que HU-1.0.32 gestiona en el panel.
```

## Acceptance Checklist

- [ ] Confirmar en qué visitas aplica el plazo de firma del representante de trabajadores (¿solo T3 o en todas: T3, T4, T5, T6?).
- [ ] Confirmar si el BO puede registrar la firma del representante directamente en el sistema o solo en el acta física, y luego marcar en el sistema que fue firmada.
- [ ] Confirmar si la "primera verificación" se refiere específicamente a T3 o a cualquier visita completada.
