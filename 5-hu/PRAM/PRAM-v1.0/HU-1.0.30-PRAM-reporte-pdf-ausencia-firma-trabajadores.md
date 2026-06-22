---
id: HU-1.0.30-PRAM-reporte-pdf-ausencia-firma-trabajadores
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.30-PRAM — Generación de reporte PDF por ausencia de firma del representante de trabajadores

## Narrativa Principal

**Como** BO,
**quiero** generar el reporte PDF de notificación a la SRT cuando ha vencido el plazo de 5 días hábiles sin que el representante de trabajadores haya firmado el acta de la visita,
**para** cumplir el plazo normativo de notificación a la SRT (RN-06).

## Contexto de Dominio

- **Plazo de firma**: El representante de trabajadores tiene 5 días hábiles desde la primera verificación para firmar el acta. Si no firma, la ART notifica a la SRT.
- El sistema habilitó la alerta en HU-1.0.11. Esta HU cubre la generación del PDF una vez vencido el plazo.
- No hay integración directa con la SRT; el BO descarga y envía el PDF físicamente.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO genera PDF de ausencia de firma dentro del plazo (plazo ya vencido)
**Dado que** la visita T3 de `pram_id: "PRAM-2026-0045"` fue completada el `"2026-07-21"`
Y el representante de trabajadores no firmó el acta
Y hoy es `"2026-07-29"` (plazo de 5 días hábiles vencido el 2026-07-28),
**Cuando** el BO accede al PRAM y ve la alerta `"🔴 Ausencia de firma vencida — habilitar PDF"`
Y hace clic en "Generar PDF ausencia de firma",
**Entonces** el sistema genera el PDF con:
- Datos del PRAM (ID, empleador, siniestro)
- Visita donde se constató la ausencia: T3 — fecha 2026-07-21
- Fecha de vencimiento del plazo: 2026-07-28
- Datos del BO firmante
Y el BO descarga el PDF
Y el BO confirma el envío registrando `fecha_envio_srt: "2026-07-29"`
Y el sistema desactiva la alerta de ausencia de firma
Y registra: `"PDF ausencia de firma generado y enviado a SRT el 2026-07-29 por {usuario_bo}."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta generar PDF antes de que venzan los 5 días hábiles
**Dado que** la alerta está activa con `fecha_vencimiento: "2026-07-28"` y hoy es `"2026-07-25"`,
**Cuando** el BO intenta generar el PDF,
**Entonces** la acción no está habilitada
Y el sistema muestra: `"El plazo de 5 días hábiles para registrar la firma no ha vencido. El reporte estará disponible a partir del 2026-07-28 si el representante no firma."`

#### Escenario: Representante firma antes del vencimiento — PDF cancelado
**Dado que** la alerta está activa y el BO registra `firma_representante: true` el `"2026-07-24"` (dentro del plazo),
**Cuando** el sistema procesa la firma,
**Entonces** la alerta se desactiva (HU-1.0.11)
Y la acción "Generar PDF ausencia de firma" queda bloqueada
Y muestra: `"El representante firmó el acta el 2026-07-24. No aplica la notificación a SRT."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: PDF no disponible antes del vencimiento
- [x] Campo requerido nulo o vacío → cubierto: fecha_envio requerida para confirmar
- [x] Acción en estado inválido → cubierto: firma registrada cancela el flujo
- [x] Registro modificado concurrentemente → ~~no aplica~~

## Datos y Reglas de Negocio

- **RN-06**: Plazo de 5 días hábiles desde la primera verificación para registrar la firma. Si vence → notificación a SRT.
- Los 5 días son hábiles (no corridos).
- El PDF se genera y envía a la SRT físicamente — no hay integración directa.

## Lo que NO cubre esta HU

- La alerta de los 5 días hábiles → HU-1.0.11
- El PDF de incumplimiento de medidas → HU-1.0.28
- El PDF de egreso → HU-1.0.29

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.11-PRAM-ausencia-firma-representante-trabajadores
    tipo: bloqueante
    motivo: >
      HU-1.0.11 gestiona la alerta de los 5 días hábiles y habilita
      la acción de generar el PDF cuando el plazo vence.
  - id: HU-1.0.32-PRAM-alertas-notificaciones-srt-pendientes
    tipo: referencial
    motivo: >
      La alerta de ausencia de firma vencida es gestionada en el panel
      de alertas de HU-1.0.32.
```

## Acceptance Checklist

- [ ] Confirmar el contenido exacto del PDF de ausencia de firma.
- [ ] Confirmar si aplica solo a la primera verificación (T3) o a cualquier visita donde el representante no haya firmado.
