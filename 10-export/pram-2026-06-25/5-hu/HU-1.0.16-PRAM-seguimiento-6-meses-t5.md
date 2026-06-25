---
id: HU-1.0.16-PRAM-seguimiento-6-meses-t5
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.16-PRAM — Seguimiento 6 meses (T5): visitas por establecimiento principal y similares

## Narrativa Principal

**Como** Preventor,
**quiero** registrar el resultado de la visita de seguimiento de 6 meses (T5) indicando si las medidas implementadas son permanentes,
**para** que el BO pueda verificar el estado del programa y actuar (notificación a SRT si las medidas no son permanentes).

## Contexto de Dominio

- **Tipo de visita en sistema:** SEGUIMIENTO PRAM 6 MESES
- **Visita SEGUIMIENTO PRAM 6 MESES (T5)**: Seguimiento a los 6 meses. Se crea automáticamente al cerrar la investigación (HU-1.0.5).
- **Cantidad de visitas SEGUIMIENTO PRAM 6 MESES (T5)**: 1 por establecimiento principal + 1 por cada establecimiento similar registrado (RN-09).
- **Fecha**: Fecha 0 + 6 meses. Ventana de ±15 días → `fecha_desde` y `fecha_hasta`.
- **Medidas permanentes**: Si todas las medidas son permanentes (implementadas para siempre), se registra `medidas_permanentes: true`. Si alguna fue revertida o no es permanente, `medidas_permanentes: false` → alerta al BO → PDF a SRT dentro de 24hs.
- **RN-11**: Los seguimientos de 6 y 12 meses tienen ventana ±15 días. El sistema expone `fecha_desde` y `fecha_hasta`.

## Criterios de Aceptación

### Happy Path

#### Escenario: Preventor completa SEGUIMIENTO PRAM 6 MESES (T5) del establecimiento principal — medidas permanentes
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_seguimiento"` y `fecha_0: "2026-06-18"`
Y el sistema calculó `fecha_desde_t5: "2026-12-03"` y `fecha_hasta_t5: "2027-01-02"` (Fecha 0 + 6 meses ± 15 días)
Y la visita SEGUIMIENTO PRAM 6 MESES (T5) (establecimiento principal) está asignada al Preventor `"Ana García"`,
**Cuando** el Preventor `"Ana García"` realiza la visita el `"2026-12-15"` (dentro de la ventana) y registra:
- `fecha_visita: "2026-12-15"`
- `medidas_permanentes: true`
- `observaciones: "Todas las medidas implementadas se mantienen vigentes. La protección de la prensa PH-04 está en óptimas condiciones. La capacitación fue incorporada al onboarding de nuevos operarios."`
Y sube la constancia de verificación 6 meses y el acta de visita,
**Entonces** el sistema marca la visita SEGUIMIENTO PRAM 6 MESES (T5) (establecimiento principal) como `estado: "completada"` con `medidas_permanentes: true`
Y registra en historial: `"SEGUIMIENTO PRAM 6 MESES (T5) completada — Ana García, 2026-12-15. Medidas permanentes: sí."`

#### Escenario: PRAM con 2 establecimientos similares — SEGUIMIENTO PRAM 6 MESES (T5) genera 3 visitas
**Dado que** el PRAM `"PRAM-2026-0045"` tiene 2 establecimientos similares: "Planta Quilmes" y "Planta La Plata",
**Cuando** se cierra la investigación y se crean las visitas SEGUIMIENTO PRAM 6 MESES (T5),
**Entonces** el sistema crea 3 instancias de visita SEGUIMIENTO PRAM 6 MESES (T5):
- T5-A: Establecimiento principal (CABA)
- T5-B: Planta Quilmes
- T5-C: Planta La Plata
Y todas tienen el mismo rango `fecha_desde: "2026-12-03"` / `fecha_hasta: "2027-01-02"`
Y el BO puede asignar distintos preventores a cada instancia

#### Escenario: Preventor detecta medidas no permanentes en SEGUIMIENTO PRAM 6 MESES (T5)
**Dado que** el Preventor `"Carlos López"` realiza la visita SEGUIMIENTO PRAM 6 MESES (T5) de `"PRAM-2026-0045"` el `"2026-12-20"`,
**Cuando** el Preventor registra que la medida `"Protección en prensa PH-04"` fue removida permanentemente:
`medidas_permanentes: false`, `detalle_no_permanencia: "El empleador retiró la protección el 2026-12-01 para adaptar la prensa a un nuevo proceso productivo. Según el encargado de planta, la protección no fue repuesta por incompatibilidad con el nuevo molde."`,
**Entonces** el sistema marca la visita SEGUIMIENTO PRAM 6 MESES (T5) como `estado: "completada"` con `medidas_permanentes: false`
Y activa alerta al BO: `"🔴 Medidas no permanentes en SEGUIMIENTO PRAM 6 MESES (T5) — PRAM-2026-0045. Plazo para notificar a SRT: 24hs (vence: 2026-12-21T[hora]+24hs)."`

---

### Escenarios de Error / Edge Cases

#### Escenario: Preventor intenta completar SEGUIMIENTO PRAM 6 MESES (T5) fuera de la ventana (antes de fecha_desde)
**Dado que** la visita SEGUIMIENTO PRAM 6 MESES (T5) de `"PRAM-2026-0045"` tiene `fecha_desde: "2026-12-03"` y hoy es `"2026-11-20"`,
**Cuando** el Preventor intenta registrar el resultado de la visita SEGUIMIENTO PRAM 6 MESES (T5),
**Entonces** el sistema muestra advertencia: `"La visita SEGUIMIENTO PRAM 6 MESES (T5) no puede completarse antes del inicio de la ventana de seguimiento (2026-12-03). Faltan 13 días para la apertura de la ventana."`

#### Escenario: Preventor intenta completar SEGUIMIENTO PRAM 6 MESES (T5) después de fecha_hasta (vencida)
**Dado que** hoy es `"2027-01-10"` y la visita SEGUIMIENTO PRAM 6 MESES (T5) de `"PRAM-2026-0045"` tiene `fecha_hasta: "2027-01-02"` (ya vencida),
**Cuando** el Preventor intenta completar la visita SEGUIMIENTO PRAM 6 MESES (T5),
**Entonces** el sistema permite la acción pero muestra advertencia: `"La ventana de la visita SEGUIMIENTO PRAM 6 MESES (T5) venció el 2027-01-02. Al confirmar, se registrará como visita fuera de plazo."` Y registra `fuera_de_plazo: true`.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: T5 solo en estado "en_seguimiento"
- [x] Campo requerido nulo o vacío → advertencia por documentos faltantes
- [x] Acción en estado inválido → cubierto: ventana de tiempo validada
- [ ] Registro modificado concurrentemente → ⚠️ Preventores completando T5 en establecimientos distintos simultáneamente → no debería ser un conflicto (son instancias separadas)

## Datos y Reglas de Negocio

- **RN-09**: El seguimiento de 6 meses genera tantas visitas SEGUIMIENTO PRAM 6 MESES (T5) como establecimientos similares + 1 para el principal.
- **RN-11**: Ventana ±15 días. Sistema expone `fecha_desde` y `fecha_hasta`.
- **RN-12 — DISCREPANCIA DOCUMENTADA**: Plazo notificación incumplimiento a SRT: **24hs** (cliente, prevalece) vs **72hs** (Res. 1392/2005). Parametrizable.

## Lo que NO cubre esta HU

- La visita SEGUIMIENTO PRAM 12 MESES (T6) (seguimiento 12 meses y visita final) → HU-1.0.17
- La generación del PDF de incumplimiento a SRT cuando medidas no son permanentes → HU-1.0.28
- Las visitas SEGUIMIENTO PRAM 6 MESES (T5) de establecimientos similares son instancias de la misma HU (mismo flujo, distinto establecimiento)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.5-PRAM-cierre-investigacion-transicion-seguimiento
    tipo: bloqueante
    motivo: >
      Las visitas T5 se crean automáticamente al cerrar la investigación.
  - id: HU-1.0.18-PRAM-declaracion-jurada-establecimientos-similares
    tipo: referencial
    motivo: >
      La cantidad de instancias T5 depende de cuántos establecimientos
      similares fueron registrados.
  - id: HU-1.0.28-PRAM-reporte-pdf-incumplimiento-srt
    tipo: referencial
    motivo: >
      Medidas no permanentes en T5 activan el flujo de generación del
      PDF de incumplimiento a SRT.
```

## Acceptance Checklist

- [ ] Confirmar si el sistema debe bloquear el completado de T5 fuera de la ventana (actualmente: advertencia, no bloqueo).
- [ ] Confirmar con el cliente el default de producción para el plazo de notificación (24hs vs 72hs — ver RN-12 DISCREPANCIA).
- [ ] Confirmar qué sucede cuando las medidas no son permanentes en T5: ¿el programa continúa en seguimiento indefinidamente? ¿Hay un límite? (PD-02 relacionado).
