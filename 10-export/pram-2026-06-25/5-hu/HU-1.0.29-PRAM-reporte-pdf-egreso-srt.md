---
id: HU-1.0.29-PRAM-reporte-pdf-egreso-srt
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.29-PRAM — Generación de reporte PDF de egreso para la SRT

## Narrativa Principal

**Como** BO,
**quiero** generar el reporte PDF de egreso para comunicar a la SRT que el PRAM fue cerrado exitosamente con medidas permanentes, dentro de las 72hs de la visita final,
**para** cumplir el plazo normativo de comunicación de egreso.

## Contexto de Dominio

- El PDF de egreso se genera tras la visita T6 con `medidas_permanentes: true` y cumplido el año mínimo desde Fecha 0.
- Plazo de comunicación a SRT: 72hs desde la visita final (plazo normativo).
- El BO descarga el PDF y lo envía a la SRT físicamente (no hay integración directa).
- Tras confirmar el envío, el BO puede proceder a cerrar el PRAM (HU-1.0.6).

## Criterios de Aceptación

### Happy Path

#### Escenario: BO genera PDF de egreso dentro del plazo de 72hs
**Dado que** el PRAM `pram_id: "PRAM-2026-0045"` tiene:
- La visita T6 completada el `"2027-06-20"` con `medidas_permanentes: true`
- El año mínimo cumplido (Fecha 0: 2026-06-18 → más de 12 meses transcurridos)
- El sistema habilitó la acción "Generar PDF de egreso"
**Cuando** el BO hace clic en "Generar PDF de egreso",
**Entonces** el sistema genera el PDF con:
- Datos del PRAM (ID, empleador, siniestro, Fecha 0)
- Datos del trabajador fallecido (readonly desde SAS)
- Fecha de la visita final (T6): 2027-06-20
- Confirmación de medidas permanentes
- Historial de visitas del ciclo PRAM (resumen)
- Datos del BO firmante
Y el BO descarga el PDF
Y el BO confirma el envío registrando `fecha_envio_srt: "2027-06-21"` y `medio_envio: "Email a ATL SRT"`
Y el sistema registra en historial: `"PDF de egreso generado y enviado a SRT el 2027-06-21 por {usuario_bo}."`
Y habilita al BO la acción de cierre formal del PRAM (HU-1.0.6)

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta generar PDF de egreso con medidas_permanentes=false en T6
**Dado que** la visita T6 de `"PRAM-2026-0045"` fue completada con `medidas_permanentes: false`,
**Cuando** el BO intenta generar el PDF de egreso,
**Entonces** la acción no está disponible
Y el sistema muestra: `"No es posible generar el reporte de egreso. La visita T6 verificó que las medidas no son permanentes. Generar en cambio el reporte de incumplimiento (ver alerta activa)."`

#### Escenario: BO genera PDF de egreso pero no confirma el envío dentro de las 72hs
**Dado que** el BO descargó el PDF el `"2027-06-20"` pero no confirmó el envío
Y hoy es `"2027-06-23T10:30"` (más de 72hs después),
**Cuando** el sistema evalúa las alertas,
**Entonces** muestra alerta roja al BO: `"🔴 PDF de egreso generado pero envío a SRT no confirmado. El plazo de 72hs venció el 2027-06-23. Confirmar envío."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: acción no disponible sin T6 con permanentes + año mínimo
- [x] Campo requerido nulo o vacío → cubierto: fecha_envio requerida para confirmar
- [x] Acción en estado inválido → cubierto: bloqueado si medidas no permanentes
- [x] Registro modificado concurrentemente → ~~no aplica~~

## Datos y Reglas de Negocio

- El PDF de egreso solo puede generarse si: (1) T6 completada con `medidas_permanentes: true`, (2) cumplido el año mínimo desde Fecha 0.
- Plazo de comunicación a SRT: **72hs** desde la visita final (este plazo no tiene discrepancia con la normativa).
- Tras confirmar el envío, el BO puede cerrar el PRAM (HU-1.0.6).

## Lo que NO cubre esta HU

- La transición de estado a "egreso" → HU-1.0.6
- La visita T6 en sí → HU-1.0.17
- El PDF de incumplimiento → HU-1.0.28
- La alerta de vencimiento del plazo de 72hs → HU-1.0.32

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.17-PRAM-seguimiento-12-meses-visita-final-t6
    tipo: bloqueante
    motivo: >
      T6 completada con medidas_permanentes=true es prerequisito para
      generar el PDF de egreso.
  - id: HU-1.0.6-PRAM-egreso-normativo
    tipo: referencial
    motivo: >
      Tras confirmar el envío del PDF de egreso, el BO puede cerrar
      el PRAM (transición a estado "egreso" de HU-1.0.6).
```

## Acceptance Checklist

- [ ] Confirmar el contenido exacto del PDF de egreso — qué campos, qué formato.
- [ ] Confirmar si la generación del PDF de egreso y el cierre del PRAM (HU-1.0.6) son pasos separados o si la confirmación del envío cierra automáticamente el PRAM.
- [ ] Confirmar si hay un plazo de vencimiento para el PDF (ej: si el BO no confirma el envío en X días, el PRAM no puede cerrarse).
