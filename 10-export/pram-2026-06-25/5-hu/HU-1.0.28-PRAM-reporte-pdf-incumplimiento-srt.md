---
id: HU-1.0.28-PRAM-reporte-pdf-incumplimiento-srt
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.28-PRAM — Generación de reporte PDF de incumplimiento para la SRT

## Narrativa Principal

**Como** BO,
**quiero** generar el reporte PDF de incumplimiento para enviar a la SRT cuando una visita de verificación (T3, T4, T5 o T6) detecta que las medidas no fueron implementadas o no son permanentes,
**para** cumplir el plazo normativo de notificación a la SRT y mantener el registro de auditoría.

## Contexto de Dominio

- **Incumplimiento**: Una visita de verificación registra que las medidas correctivas NO fueron implementadas (T3, T4) o que las medidas NO son permanentes (T5, T6).
- Al detectarse el incumplimiento, el sistema activa una alerta al BO con el plazo de notificación.
- El PDF de incumplimiento se genera desde el sistema; no hay integración directa con la SRT (el BO descarga y envía físicamente).
- El BO confirma el envío en el sistema registrando la fecha de envío.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO genera PDF de incumplimiento dentro del plazo
**Dado que** el Preventor registró incumplimiento en la visita T3 del PRAM `pram_id: "PRAM-2026-0045"` el `"2026-07-22T10:30"`
Y el sistema activó la alerta al BO: `"Incumplimiento T3. Plazo SRT: 24hs (vence 2026-07-23T10:30)"`,
**Cuando** el BO accede al PRAM, ve la alerta activa y hace clic en "Generar PDF incumplimiento",
**Entonces** el sistema genera el PDF con el siguiente contenido:
- Datos del PRAM (ID, empleador, siniestro)
- Datos del trabajador fallecido (readonly desde SAS)
- Tipo de visita donde se detectó el incumplimiento: T3
- Fecha de la visita: 2026-07-22
- Detalle del incumplimiento: `"Medida M-002 no implementada: Capacitación no realizada. Empleador informó reprogramación para 2026-08-10."`
- Datos del BO firmante
Y el BO descarga el PDF
Y el BO confirma el envío registrando `fecha_envio_srt: "2026-07-22T15:00"` y `medio_envio: "Email a ATL SRT"`
Y el sistema desactiva la alerta de incumplimiento
Y registra en historial: `"PDF de incumplimiento T3 generado y enviado a SRT el 2026-07-22T15:00 por {usuario_bo}."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta generar PDF sin incumplimiento activo
**Dado que** el PRAM `"PRAM-2026-0040"` no tiene incumplimientos activos,
**Cuando** el BO busca la acción "Generar PDF incumplimiento",
**Entonces** la acción no está disponible
Y el sistema muestra: `"No hay incumplimientos pendientes de notificación en este PRAM."`

#### Escenario: BO genera PDF DESPUÉS de vencido el plazo de 24hs
**Dado que** el incumplimiento de `"PRAM-2026-0045"` fue registrado el `"2026-07-22T10:30"` y ahora son las `"2026-07-24T08:00"` (más de 24hs después),
**Cuando** el BO genera el PDF,
**Entonces** el sistema lo permite pero muestra advertencia prominente: `"⚠️ El plazo de notificación de 24hs venció el 2026-07-23T10:30. Al confirmar, se registrará el vencimiento en el log de auditoría del PRAM."`

#### Escenario: BO genera el PDF pero no confirma el envío a SRT
**Dado que** el BO descargó el PDF del incumplimiento de T3 de `"PRAM-2026-0045"` pero no registró el envío,
**Cuando** el sistema evalúa las alertas al día siguiente,
**Entonces** la alerta de incumplimiento sigue activa: `"⚠️ PDF de incumplimiento T3 generado pero envío a SRT no confirmado. Confirmar envío."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: PDF no disponible sin incumplimiento activo
- [x] Campo requerido nulo o vacío → cubierto: fecha_envio requerida para confirmar
- [x] Acción en estado inválido → advertencia cuando el plazo ya venció
- [x] Registro modificado concurrentemente → ~~no aplica — el BO es el único que puede generar el PDF~~

## Datos y Reglas de Negocio

> ⚠️ **RN-12 — DISCREPANCIA DOCUMENTADA**: El plazo de notificación de incumplimiento a SRT es **24 horas** según la guía del cliente (valor que prevalece). La Res. SRT 1392/2005 indica **72 horas**. El sistema parametriza este valor. El **default de producción debe validarse con el cliente antes del go-live**.

- Los incumplimientos son detectados en visitas T3 (medidas no implementadas), T4 (idem), T5 (medidas no permanentes) y T6 (medidas no permanentes).
- El PDF se genera desde el sistema; la ART envía a la SRT físicamente (email, correo, presencialmente).
- El BO debe confirmar el envío en el sistema para desactivar la alerta.
- Los PRAMs en egreso también pueden tener PDFs de incumplimiento en su historial.

## Lo que NO cubre esta HU

- El PDF de egreso para la SRT → HU-1.0.29
- El PDF de ausencia de firma de representante de trabajadores → HU-1.0.30
- La alerta de incumplimiento en sí → HU-1.0.32

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.14-PRAM-verificacion-post-medidas-t3
    tipo: referencial
    motivo: >
      T3 con resultado incumplimiento activa el flujo de esta HU.
  - id: HU-1.0.16-PRAM-seguimiento-6-meses-t5
    tipo: referencial
    motivo: >
      T5 con medidas_permanentes=false activa el flujo de esta HU.
  - id: HU-1.0.17-PRAM-seguimiento-12-meses-visita-final-t6
    tipo: referencial
    motivo: >
      T6 con medidas_permanentes=false activa el flujo de esta HU.
  - id: HU-1.0.32-PRAM-alertas-notificaciones-srt-pendientes
    tipo: referencial
    motivo: >
      La alerta de incumplimiento que esta HU resuelve es gestionada
      por HU-1.0.32 en el panel de alertas.
```

## Acceptance Checklist

- [ ] **Confirmar con el cliente el default de producción para el plazo de notificación (24hs vs 72hs — RN-12 DISCREPANCIA)** — antes del go-live.
- [ ] Confirmar el contenido exacto del PDF de incumplimiento (qué campos, qué formato, si hay logo de la ART, etc.).
- [ ] Confirmar el flujo de confirmación de envío — ¿es solo registrar la fecha o requiere subir el acuse de recibo de la SRT?
