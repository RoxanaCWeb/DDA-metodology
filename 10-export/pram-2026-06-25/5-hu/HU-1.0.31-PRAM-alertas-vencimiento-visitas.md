---
id: HU-1.0.31-PRAM-alertas-vencimiento-visitas
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.31-PRAM — Alertas de vencimiento próximo de visitas al BO y Preventor

## Narrativa Principal

**Como** sistema,
**quiero** generar alertas automáticas al BO y al Preventor asignado cuando una visita está próxima a vencer o ya venció sin ser completada,
**para** que los responsables puedan actuar a tiempo y prevenir incumplimientos normativos.

## Contexto de Dominio

- **Alertas internas**: Las alertas se muestran como notificaciones en el sistema (no email/SMS — futuro).
- **RN-18**: Las alertas se muestran como notificaciones internas.
- **RN-19**: El umbral de días antes del vencimiento que activa la alerta temprana es parametrizable por tipo de visita.
- Las alertas aplican a visitas con fecha límite fija (T1, T3, T4) y a visitas con ventana (T5, T6 — la alerta aplica a la `fecha_hasta` de la ventana).

## Criterios de Aceptación

### Happy Path

#### Escenario: Sistema genera alerta temprana (amarilla) cuando visita está próxima a vencer
**Dado que** hoy es `"2026-07-18"` y la visita T3 de `pram_id: "PRAM-2026-0045"` tiene `fecha_limite: "2026-07-20"` (faltan 2 días)
Y el umbral configurado para T3 es `alerta_amarilla: 3 días antes del vencimiento`,
**Cuando** el sistema evalúa las visitas en el proceso nocturno (o en tiempo real),
**Entonces** el sistema genera alerta amarilla para:
- BO del PRAM: `"⚠️ Visita T3 — PRAM-2026-0045 vence en 2 días (2026-07-20). Preventor: Ana García. Empleador: Metalúrgica SA."`
- Preventor "Ana García": `"⚠️ Visita T3 — PRAM-2026-0045 vence en 2 días (2026-07-20). Establecimiento: Principal."`
Y la alerta aparece en el panel de ambos usuarios

#### Escenario: Sistema genera alerta roja cuando visita vence sin completar
**Dado que** hoy es `"2026-07-21"` y la visita T3 de `"PRAM-2026-0045"` tiene `fecha_limite: "2026-07-20"` (venció ayer) y está en estado `"pendiente"`,
**Cuando** el sistema evalúa las visitas,
**Entonces** el sistema genera alerta roja:
- BO: `"🔴 Visita T3 — PRAM-2026-0045 VENCIDA. Fecha límite: 2026-07-20. Sin completar."`
- Preventor "Ana García": `"🔴 Visita T3 — PRAM-2026-0045 VENCIDA. Fecha límite: 2026-07-20. Sin completar."`
Y el semáforo del PRAM pasa a rojo

#### Escenario: Alerta se desactiva al completar la visita
**Dado que** las alertas de T3 de `"PRAM-2026-0045"` están activas (amarilla → roja),
**Cuando** el Preventor "Ana García" completa la visita T3,
**Entonces** las alertas de T3 se desactivan
Y desaparecen del panel de ambos usuarios

---

### Escenarios de Error / Edge Cases

#### Escenario: Múltiples visitas vencidas en el mismo PRAM
**Dado que** en el PRAM `"PRAM-2026-0040"` hay T3 y T5 vencidas simultáneamente,
**Cuando** el sistema evalúa las visitas,
**Entonces** genera alertas separadas para cada visita
Y ambas aparecen en el panel del BO y el preventor asignado

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → ~~no aplica — el sistema genera alertas automáticamente~~
- [x] Campo requerido nulo o vacío → ~~no aplica — las alertas son evaluación automática~~
- [x] Acción en estado inválido → ~~no aplica — el sistema evalúa sin acción del usuario~~
- [x] Registro modificado concurrentemente → ~~no aplica~~

## Datos y Reglas de Negocio

- **RN-18**: Las alertas son notificaciones internas. Email/SMS son funcionalidades futuras.
- **RN-19**: El umbral de días para la alerta temprana (amarilla) es parametrizable por tipo de visita.
- Las alertas de vencimiento aplican a T1, T2 (si tiene fecha pactada), T3, T4, y a la `fecha_hasta` de T5 y T6.
- La visita vencida sigue siendo completable (en estado "vencida") — el Preventor o BO puede completarla y se registra el vencimiento.

## Lo que NO cubre esta HU

- Alertas de notificaciones SRT pendientes (incumplimiento, egreso, ausencia de firma) → HU-1.0.32
- La alerta de ausencia de firma del representante de trabajadores (plazo 5 días hábiles) → HU-1.0.11
- El semáforo de completitud que usa estas alertas → HU-1.0.26

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.12-PRAM-primera-visita-investigacion-t1
    tipo: referencial
    motivo: >
      Las visitas T1-T6 tienen fechas límite que esta HU monitorea.
  - id: HU-1.0.26-PRAM-semaforo-completitud
    tipo: referencial
    motivo: >
      Las visitas vencidas activan el color rojo en el semáforo de
      completitud (HU-1.0.26).
```

## Acceptance Checklist

- [ ] Confirmar el umbral default de días para la alerta amarilla por tipo de visita (RN-19 — parametrizable).
- [ ] Confirmar si las alertas se generan en tiempo real o en un proceso nocturno (batch).
- [ ] Confirmar si una visita T2 (sin plazo normativo fijo) también genera alertas cuando tiene fecha pactada.
