---
id: HU-1.0.17-PRAM-seguimiento-12-meses-visita-final-t6
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.17-PRAM — Seguimiento 12 meses / visita final (T6)

## Narrativa Principal

**Como** Preventor,
**quiero** registrar el resultado de la visita final de 12 meses (T6) indicando si las medidas son permanentes,
**para** que el BO pueda habilitar el egreso normativo del PRAM (si las medidas son permanentes y se cumplió el año mínimo) o generar la notificación a SRT (si no lo son).

## Contexto de Dominio

- **Tipo de visita en sistema:** SEGUIMIENTO PRAM 12 MESES
- **Visita SEGUIMIENTO PRAM 12 MESES (T6)**: Seguimiento a los 12 meses. Visita final del ciclo normativo. Se crea automáticamente al cerrar la investigación.
- **Cantidad de visitas SEGUIMIENTO PRAM 12 MESES (T6)**: 1 por establecimiento principal + 1 por cada establecimiento similar (igual que SEGUIMIENTO PRAM 6 MESES - T5).
- **Fecha**: Fecha 0 + 12 meses. Ventana de ±15 días → `fecha_desde` y `fecha_hasta`.
- **Medidas permanentes → egreso**: Si el Preventor confirma `medidas_permanentes: true`, el BO puede iniciar el proceso de egreso (HU-1.0.6) siempre que se haya cumplido el año mínimo desde la Fecha 0.
- **Medidas no permanentes**: `medidas_permanentes: false` → alerta al BO → PDF a SRT dentro de 24hs. El PRAM continúa en seguimiento (PD-02: comportamiento posterior pendiente de definición).

## Criterios de Aceptación

### Happy Path

#### Escenario: Preventor completa SEGUIMIENTO PRAM 12 MESES (T6) — medidas permanentes — habilita egreso
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_seguimiento"` y `fecha_0: "2026-06-18"`
Y el sistema calculó `fecha_desde_t6: "2027-06-03"` y `fecha_hasta_t6: "2027-07-03"` (Fecha 0 + 12 meses ± 15 días)
Y han transcurrido más de 12 meses desde Fecha 0 (año mínimo cumplido),
**Cuando** el Preventor `"Ana García"` realiza la visita SEGUIMIENTO PRAM 12 MESES (T6) el `"2027-06-20"` y registra:
- `fecha_visita: "2027-06-20"`
- `medidas_permanentes: true`
- `observaciones: "La protección de la prensa PH-04 se mantiene vigente tras 12 meses. El procedimiento de retiro de piezas está documentado y se aplica consistentemente."`
Y sube la constancia de verificación 12 meses y el acta de visita,
**Entonces** el sistema marca la visita SEGUIMIENTO PRAM 12 MESES (T6) como `estado: "completada"` con `medidas_permanentes: true`
Y habilita al BO la acción `"Generar egreso"`
Y muestra: `"Visita SEGUIMIENTO PRAM 12 MESES (T6) completada con medidas permanentes. El PRAM está listo para el egreso normativo. Plazo para notificar a SRT: 72hs (hasta 2027-06-23)."`

#### Escenario: PRAM con establecimientos similares — SEGUIMIENTO PRAM 12 MESES (T6) genera múltiples instancias
**Dado que** el PRAM `"PRAM-2026-0045"` tiene 2 establecimientos similares,
**Cuando** el sistema crea las visitas SEGUIMIENTO PRAM 12 MESES (T6),
**Entonces** crea 3 instancias: T6-A (establecimiento principal), T6-B (Planta Quilmes), T6-C (Planta La Plata)
Y el egreso solo se habilita cuando TODAS las instancias de SEGUIMIENTO PRAM 12 MESES (T6) están completadas con `medidas_permanentes: true`

#### Escenario: Preventor detecta medidas no permanentes en SEGUIMIENTO PRAM 12 MESES (T6)
**Dado que** el Preventor `"Carlos López"` realiza la visita SEGUIMIENTO PRAM 12 MESES (T6) de `"PRAM-2026-0045"` el `"2027-06-25"`,
**Cuando** el Preventor registra `medidas_permanentes: false`, `detalle_no_permanencia: "El proveedor externo de la protección de máquina dejó de fabricar el modelo. El empleador no encontró reemplazo equivalente."`,
**Entonces** el sistema marca la visita SEGUIMIENTO PRAM 12 MESES (T6) como `estado: "completada"` con `medidas_permanentes: false`
Y NO habilita el egreso
Y activa alerta al BO: `"🔴 Medidas no permanentes en SEGUIMIENTO PRAM 12 MESES (T6) — PRAM-2026-0045. Plazo para notificar a SRT: 24hs (vence: 2027-06-26T[hora]+24hs). El PRAM continúa en seguimiento. [POR DEFINIR — PD-02]"`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta generar egreso con SEGUIMIENTO PRAM 12 MESES (T6) marcada como medidas no permanentes
**Dado que** la visita SEGUIMIENTO PRAM 12 MESES (T6) de `"PRAM-2026-0045"` fue completada con `medidas_permanentes: false`,
**Cuando** el BO intenta iniciar el proceso de egreso,
**Entonces** el sistema no habilita la acción y muestra: `"No es posible generar el egreso. La visita SEGUIMIENTO PRAM 12 MESES (T6) verificó que las medidas no son permanentes. Se debe notificar a la SRT (ver alerta activa)."`

#### Escenario: BO intenta generar egreso cuando no se cumplió el año mínimo
**Dado que** la visita SEGUIMIENTO PRAM 12 MESES (T6) fue completada con `medidas_permanentes: true` pero `fecha_0: "2026-11-01"` y hoy es `"2027-06-20"` (solo 7 meses transcurridos — no se cumplió el año),
**Cuando** el BO intenta generar el egreso,
**Entonces** el sistema no habilita la acción y muestra: `"No es posible egresar. El empleador debe permanecer en el PRAM al menos 1 año desde la Fecha 0 (2026-11-01). Fecha mínima de egreso: 2027-11-01."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: año mínimo y medidas permanentes son prerrequisitos del egreso
- [x] Campo requerido nulo o vacío → advertencia por documentos faltantes (confirmar si es bloqueo)
- [x] Acción en estado inválido → cubierto: egreso bloqueado con medidas no permanentes o sin año cumplido
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: instancias T6 de distintos establecimientos completadas simultáneamente — confirmar si el sistema evalúa el egreso en tiempo real o al confirmar

## Datos y Reglas de Negocio

- **RN-11**: Ventana ±15 días para T6. El sistema expone `fecha_desde` y `fecha_hasta`.
- El egreso se habilita SOLO cuando TODAS las instancias SEGUIMIENTO PRAM 12 MESES (T6) están completadas con `medidas_permanentes: true` Y se cumplió el año mínimo.
- **RN-12 — DISCREPANCIA DOCUMENTADA**: Plazo notificación incumplimiento a SRT: **24hs** (cliente, prevalece) vs **72hs** (Res. 1392/2005). Parametrizable.
- Plazo de comunicación de egreso a SRT: 72hs desde la visita final (HU-1.0.6 y HU-1.0.29).
- Si medidas no son permanentes, el PRAM continúa en seguimiento — qué ocurre después es **PD-02** (no definido).

## Lo que NO cubre esta HU

- El egreso normativo (transición de estado + PDF a SRT) → HU-1.0.6 y HU-1.0.29
- El egreso anticipado → HU-1.0.7 (bloqueada por PD-02)
- La generación del PDF de incumplimiento por no-permanencia → HU-1.0.28
- La visita SEGUIMIENTO PRAM 6 MESES (T5) (seguimiento de 6 meses) → HU-1.0.16

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.5-PRAM-cierre-investigacion-transicion-seguimiento
    tipo: bloqueante
    motivo: >
      Las visitas T6 se crean automáticamente al cerrar la investigación.
  - id: HU-1.0.6-PRAM-egreso-normativo
    tipo: referencial
    motivo: >
      T6 completada con medidas_permanentes=true y año mínimo cumplido
      habilita el flujo de egreso de HU-1.0.6.
  - id: HU-1.0.28-PRAM-reporte-pdf-incumplimiento-srt
    tipo: referencial
    motivo: >
      Medidas no permanentes en T6 activan el flujo de HU-1.0.28.
```

## Acceptance Checklist

- [ ] Confirmar qué sucede cuando las medidas no son permanentes en T6 (PD-02 — comportamiento posterior no definido).
- [ ] Confirmar si el egreso se habilita cuando TODAS las T6 (incluyendo similares) están completadas con permanentes, o si alcanza con la del establecimiento principal.
- [ ] Confirmar el default de producción para plazo de notificación (24hs vs 72hs — RN-12).
