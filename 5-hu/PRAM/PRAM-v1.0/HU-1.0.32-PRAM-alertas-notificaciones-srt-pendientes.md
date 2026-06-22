---
id: HU-1.0.32-PRAM-alertas-notificaciones-srt-pendientes
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.32-PRAM — Alertas de notificaciones a SRT pendientes (incumplimiento, egreso, ausencia de firma)

## Narrativa Principal

**Como** sistema,
**quiero** generar alertas automáticas al BO cuando hay notificaciones a la SRT pendientes de envío (incumplimiento no notificado dentro del plazo, egreso pendiente, ausencia de firma vencida) con el tiempo restante visible,
**para** que el BO actúe dentro del plazo normativo y no genere incumplimientos por omisión.

## Contexto de Dominio

- Existen 3 tipos de notificaciones a SRT pendientes que generan alertas:
  1. **Incumplimiento**: medidas no implementadas (T3/T4) o no permanentes (T5/T6). Plazo: 24hs (DISCREPANCIA: normativa dice 72hs).
  2. **Egreso**: PDF de egreso generado pero envío no confirmado. Plazo: 72hs desde visita T6.
  3. **Ausencia de firma**: plazo de 5 días hábiles vencido sin firma del representante de trabajadores.
- Las alertas desaparecen cuando el BO confirma el envío del PDF correspondiente.

## Criterios de Aceptación

### Happy Path

#### Escenario: Sistema genera alerta de incumplimiento en T3 con countdown de 24hs
**Dado que** el Preventor registró incumplimiento en T3 de `pram_id: "PRAM-2026-0045"` el `"2026-07-22T10:30"`,
**Cuando** el sistema detecta el incumplimiento,
**Entonces** inmediatamente genera alerta al BO:
`"🔴 Incumplimiento en T3 — PRAM-2026-0045 (Metalúrgica SA). Medida 'Capacitación operarios' no implementada. Plazo para notificar a SRT: hasta 2026-07-23T10:30 (22hs restantes). [Generar PDF →]"`
Y la alerta se actualiza en tiempo real (las horas restantes van disminuyendo)
Y desaparece cuando el BO confirma el envío del PDF de incumplimiento (HU-1.0.28)

#### Escenario: Sistema genera alerta de egreso pendiente de envío
**Dado que** el BO generó el PDF de egreso de `"PRAM-2026-0045"` el `"2027-06-20T14:00"` pero no confirmó el envío,
**Cuando** hoy es `"2027-06-22T14:00"` (48hs después),
**Entonces** el sistema muestra alerta:
`"⚠️ Egreso PRAM-2026-0045 — PDF generado el 2027-06-20. Plazo de envío a SRT: hasta 2027-06-23T14:00 (24hs restantes). [Confirmar envío →]"`

#### Escenario: Múltiples notificaciones SRT activas
**Dado que** el BO tiene activas: 2 alertas de incumplimiento (PRAM-0045 T3 y PRAM-0040 T4) y 1 de ausencia de firma (PRAM-0038),
**Cuando** el BO accede al panel de alertas,
**Entonces** el sistema muestra la lista ordenada por vencimiento más próximo:
1. 🔴 Incumplimiento T3 — PRAM-2026-0045 — vence en 2hs
2. 🔴 Incumplimiento T4 — PRAM-2026-0040 — vence en 8hs
3. 🔴 Ausencia de firma — PRAM-2026-0038 — venció hace 1 día (se muestra como vencida)

---

### Escenarios de Error / Edge Cases

#### Escenario: Alerta de incumplimiento vencida — PDF no generado
**Dado que** el plazo de 24hs para notificar el incumplimiento T3 de `"PRAM-2026-0045"` ya venció
Y el BO aún no generó el PDF,
**Cuando** el sistema evalúa las alertas,
**Entonces** la alerta pasa a estado `"vencida"` con indicación especial: `"🔴 VENCIDA — Incumplimiento T3 — PRAM-2026-0045. Plazo vencido: 2026-07-23T10:30. Generar PDF con registro de vencimiento."`
Y el sistema registra en el log de auditoría: `"Alerta de incumplimiento T3 vencida sin acción del BO."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → ~~no aplica — alertas generadas automáticamente~~
- [x] Campo requerido nulo o vacío → ~~no aplica~~
- [x] Acción en estado inválido → cubierto: alerta vencida se registra en auditoría
- [x] Registro modificado concurrentemente → ~~no aplica — alertas son evaluación del sistema~~

## Datos y Reglas de Negocio

> ⚠️ **RN-12 — DISCREPANCIA DOCUMENTADA**: El plazo de notificación de incumplimiento a SRT es **24 horas** según la guía del cliente (prevalece). La Res. SRT 1392/2005 indica **72 horas**. El sistema parametriza este valor. El **default de producción debe validarse con el cliente antes del go-live**.

- **RN-18**: Las alertas son notificaciones internas. Email/SMS son futuras.
- Las alertas de incumplimiento se generan inmediatamente al registrar el incumplimiento en la visita.
- Las alertas de egreso se generan al generar el PDF sin confirmar el envío después de 24hs (o al acercarse al plazo de 72hs).
- Las alertas de ausencia de firma se generan al vencer los 5 días hábiles sin firma (HU-1.0.11).
- Las alertas desaparecen del panel activo cuando el BO confirma el envío del PDF correspondiente (quedan en historial de auditoría).

## Lo que NO cubre esta HU

- La generación de los PDFs de notificación → HU-1.0.28, HU-1.0.29, HU-1.0.30
- Alertas de vencimiento de visitas (no es SRT, es planificación interna) → HU-1.0.31
- La alerta de ausencia de firma (la lógica de los 5 días hábiles) → HU-1.0.11

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.28-PRAM-reporte-pdf-incumplimiento-srt
    tipo: referencial
    motivo: >
      El incumplimiento detectado en las visitas genera las alertas
      que esta HU muestra. El BO resuelve la alerta generando el PDF
      de HU-1.0.28.
  - id: HU-1.0.29-PRAM-reporte-pdf-egreso-srt
    tipo: referencial
    motivo: >
      El PDF de egreso generado pero no confirmado genera la alerta
      de esta HU.
  - id: HU-1.0.30-PRAM-reporte-pdf-ausencia-firma-trabajadores
    tipo: referencial
    motivo: >
      La ausencia de firma vencida genera la alerta de esta HU. El BO
      resuelve generando el PDF de HU-1.0.30.
```

## Acceptance Checklist

- [ ] **Confirmar el default de producción para el plazo de notificación de incumplimiento (24hs vs 72hs — RN-12 DISCREPANCIA)** — antes del go-live.
- [ ] Confirmar si las alertas de incumplimiento se generan en tiempo real (al registrar la visita) o en un proceso nocturno.
- [ ] Confirmar si las alertas vencidas se mueven automáticamente a un panel de "auditoría/incumplimientos" separado o permanecen en el panel activo.
