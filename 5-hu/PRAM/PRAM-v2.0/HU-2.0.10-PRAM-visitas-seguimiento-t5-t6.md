---
id: HU-2.0.10-PRAM-visitas-seguimiento-t5-t6
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.10-PRAM — Visitas de seguimiento: T5 (6 meses) y T6 (12 meses / adelantada para Obras)

## Narrativa Principal

**Como** BO,
**quiero** que las visitas de seguimiento T5 (6 meses) y T6 (12 meses) se creen automáticamente al cerrar la investigación con N+1 instancias cuando hay establecimientos similares, y poder generar una T6 adelantada para establecimientos tipo Obra cuando corresponda,
**para** garantizar el seguimiento longitudinal del programa y habilitar el egreso normativo o anticipado en base al resultado de la visita T6.

## Contexto de Dominio

- **T5 — SEGUIMIENTO PRAM 6 MESES:** Visita de seguimiento a los 6 meses desde Fecha 0. Evalúa permanencia de las medidas implementadas. Ventana de realización: Fecha 0 + 165 días a Fecha 0 + 195 días (±15 días).
- **T6 — SEGUIMIENTO PRAM 12 MESES:** Visita de seguimiento a los 12 meses. Si resultado = "Medidas permanentes" → habilita el egreso normativo. Ventana: Fecha 0 + 350 días a Fecha 0 + 380 días (±15 días).
- **T6 adelantada:** Misma visita T6 (mismo tipo de dropdown), generada antes de los 12 meses cuando el Tipo de establecimiento en sección 04 = Obra / tarea temporal / estacional. Habilita el egreso anticipado (HU-2.0.4).
- **N+1 instancias:** Si el PRAM tiene N establecimientos similares, se crean N+1 visitas T5 y N+1 visitas T6 (una por establecimiento similar + una para el establecimiento principal).

## Criterios de Aceptación

### Happy Path

#### Escenario A: Sistema crea T5 y T6 automáticamente al cerrar investigación (sin similares)
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `fecha_0: "2026-06-18"` y sin establecimientos similares,
**Cuando** el BO cierra la investigación (HU-2.0.3) y el sistema valida los prerrequisitos,
**Entonces** el sistema crea automáticamente:
```
visita_T5: {
  tipo: "T5",
  nombre_dropdown: "SEGUIMIENTO PRAM 6 MESES",
  fecha_desde: "2026-12-01" (Fecha 0 + 165 días),
  fecha_hasta: "2026-12-31" (Fecha 0 + 195 días),
  estado: "Pendiente",
  establecimiento: "principal"
}
visita_T6: {
  tipo: "T6",
  nombre_dropdown: "SEGUIMIENTO PRAM 12 MESES",
  fecha_desde: "2027-05-29" (Fecha 0 + 350 días),
  fecha_hasta: "2027-06-28" (Fecha 0 + 380 días),
  estado: "Pendiente",
  establecimiento: "principal"
}
```
Y registra en historial: `"Visitas T5 y T6 creadas automáticamente. T5 ventana: 2026-12-01 al 2026-12-31. T6 ventana: 2027-05-29 al 2027-06-28."`

---

#### Escenario B: Sistema crea N+1 instancias de T5 y T6 cuando hay 2 similares
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `fecha_0: "2026-06-18"` y 2 establecimientos similares (Establecimiento A, Establecimiento B),
**Cuando** el BO cierra la investigación,
**Entonces** el sistema crea 6 visitas en total:
- 3 visitas T5: 1 para establecimiento principal + 1 para Establecimiento A + 1 para Establecimiento B (todas con la misma ventana de fechas)
- 3 visitas T6: ídem
Y en Tab Visitas cada visita muestra su establecimiento asociado
Y registra en historial: `"Visitas T5 (3) y T6 (3) creadas automáticamente (1 principal + 2 establecimientos similares)."`

---

#### Escenario C: Preventor realiza T5 dentro de la ventana de ±15 días
**Dado que** la visita T5 de `"PRAM-2026-0045"` tiene `fecha_desde: "2026-12-01"` y `fecha_hasta: "2026-12-31"`,
**Cuando** el preventor registra la visita con `fecha_visita: "2026-12-15"` (dentro de la ventana) y resultado = `"Medidas permanentes"`,
**Entonces** el sistema acepta la fecha sin advertencia
Y actualiza la visita a `estado: "Completada"`
Y notifica al BO: `"Visita T5 completada. Resultado: Medidas permanentes."`

---

#### Escenario D: Preventor realiza T5 fuera de la ventana — advertencia, no bloqueo
**Dado que** la visita T5 tiene `fecha_desde: "2026-12-01"` y `fecha_hasta: "2026-12-31"`,
**Cuando** el preventor registra la visita con `fecha_visita: "2027-01-10"` (fuera de ventana),
**Entonces** el sistema muestra advertencia: `"La fecha ingresada (2027-01-10) está fuera de la ventana de realización de T5 (2026-12-01 al 2026-12-31). La visita se registrará con la fecha real. ¿Confirmar?"`
Y si el preventor confirma, el sistema registra la visita con la fecha real y estado `"Completada (fuera de ventana)"`

---

#### Escenario E: T5 resultado "Medidas no permanentes" → alerta al BO para PDF a SRT
**Dado que** la visita T5 de `"PRAM-2026-0045"` está en estado "Pendiente",
**Cuando** el preventor registra `{ resultado: "Medidas no permanentes", observaciones: "El resguardo de la prensa fue removido temporalmente para mantenimiento. No fue repuesto al momento de la visita." }`,
**Entonces** el sistema actualiza la visita a `estado: "Completada con observación"`
Y genera alerta al BO: `"⚠️ T5 en PRAM-2026-0045: medidas no son permanentes. Plazo para notificar a SRT: 24hs. Vence: 2026-12-16 10:00."`

---

#### Escenario F: T6 resultado "Medidas permanentes" → habilita egreso normativo
**Dado que** la visita T6 de `"PRAM-2026-0045"` tiene `fecha_desde: "2027-05-29"` y `fecha_hasta: "2027-06-28"`
Y `fecha_0: "2026-06-18"` (la fecha actual 2027-06-15 ≥ Fecha 0 + 12 meses),
**Cuando** el preventor registra `{ resultado: "Medidas permanentes implementadas", fecha_visita: "2027-06-15" }`,
**Entonces** el sistema actualiza la visita T6 a `estado: "Completada"`
Y habilita el botón "Registrar egreso" en el PRAM (visible para el BO)
Y notifica al BO: `"Visita T6 completada con medidas permanentes implementadas. El programa está listo para el egreso normativo. Plazo para comunicar a SRT: 72hs."`

---

#### Escenario G: BO genera T6 adelantada para establecimiento tipo Obra (cancela T6 automática)
**Dado que** el PRAM `"PRAM-2026-0050"` tiene `estado: "en_seguimiento"` y `sección_04.tipo_establecimiento: "Obra"`
Y existe una T6 automática con `{ id: "VIS-T6-AUTO", fecha_desde: "2027-05-29", fecha_hasta: "2027-06-28", estado: "Pendiente" }`
Y la fecha actual es `"2026-10-01"` (menos de 12 meses desde Fecha 0 = "2026-06-18"),
**Cuando** el BO accede a Tab Visitas y hace clic en "+ Nueva Visita"
Y selecciona tipo = `"T6"`,
**Entonces** el sistema muestra ConfirmModal: `"Este establecimiento es de tipo Obra. Se creará una visita T6 adelantada (SEGUIMIENTO PRAM 12 MESES) para habilitar el egreso anticipado. La T6 automática programada para el período 2027-05-29 / 2027-06-28 será cancelada. ¿Confirmar?"`
Y si el BO confirma:
- Se crea la visita T6 adelantada con `{ tipo: "T6", nombre_dropdown: "SEGUIMIENTO PRAM 12 MESES", adelantada: true, estado: "Pendiente" }`
- La T6 automática `VIS-T6-AUTO` cambia a `estado: "cancelada_por_t6_adelantada"`
Y registra en historial: `"T6 automática (período 2027-05-29 / 2027-06-28) cancelada. T6 adelantada creada por BO para egreso anticipado de Obra."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta crear T6 anticipada en establecimiento que no es Obra
**Dado que** el PRAM `"PRAM-2026-0051"` tiene `sección_04.tipo_establecimiento: "Establecimiento fijo"`
Y la T6 automática tiene `fecha_desde: "2027-05-29"` (todavía no llegó),
**Cuando** el BO intenta crear una nueva visita de tipo T6 antes de esa fecha,
**Entonces** el sistema muestra advertencia: `"La T6 está programada para el período 2027-05-29 al 2027-06-28. La generación anticipada solo está habilitada para establecimientos tipo Obra, tarea temporal o estacional. El tipo registrado en sección 04 es 'Establecimiento fijo'."`
Y no crea la visita

---

#### Escenario: T5 vence sin completar → alerta y badge en grilla
**Dado que** la visita T5 de `"PRAM-2026-0045"` tiene `fecha_hasta: "2026-12-31"` y `estado: "Pendiente"`
Y hoy es `"2027-01-02"` (vencida),
**Cuando** el sistema evalúa visitas vencidas (job diario),
**Entonces** el sistema genera alerta al BO: `"⚠️ Visita T5 vencida en PRAM-2026-0045. Período de realización: 2026-12-01 al 2026-12-31."`
Y la visita muestra estado `"Pendiente (vencida)"` en Tab Visitas
Y el badge "Alerta" aparece en la columna Alerta de la grilla del PRAM

---

#### Escenario: T6 resultado "Medidas permanentes" pero fecha < Fecha 0 + 12 meses (sin ser Obra)
**Dado que** el PRAM `"PRAM-2026-0052"` tiene `sección_04.tipo_establecimiento: "Establecimiento fijo"` y `fecha_0: "2026-06-18"`
Y hoy es `"2027-04-01"` (menos de 12 meses),
**Cuando** el preventor registra resultado T6 = "Medidas permanentes" en `fecha_visita: "2027-04-01"`,
**Entonces** el sistema completa la visita T6
Y NO habilita el egreso normativo
Y muestra al BO: `"T6 completada, pero el programa aún no cumple el año mínimo. El egreso normativo estará disponible a partir del 2027-06-18."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido — T6 adelantada sin ser Obra → cubierto: Escenario (intentar T6 anticipada en no-Obra)
- [x] Acción en estado inválido — T5/T6 antes de cerrar investigación → el sistema no las crea hasta ese evento
- [x] Resultado fuera de ventana → cubierto: Escenario D (advertencia, no bloqueo)
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: preventor y BO editando la misma visita T5/T6 simultáneamente

## Datos y Reglas de Negocio

- **RN-07:** T5 y T6 tienen ventana de realización de ±15 días (Fecha 0 + 6 meses ±15 días para T5; Fecha 0 + 12 meses ±15 días para T6). El preventor puede realizarla en cualquier momento dentro de esa ventana.
- **RN-08:** Con N establecimientos similares → se crean N+1 instancias de T5 y N+1 de T6.
- T5 creación: `fecha_desde = Fecha 0 + 165 días`, `fecha_hasta = Fecha 0 + 195 días`.
- T6 creación: `fecha_desde = Fecha 0 + 350 días`, `fecha_hasta = Fecha 0 + 380 días`.
- T6 adelantada solo aplica cuando `sección_04.tipo_establecimiento` ∈ {Obra, tarea temporal, tarea estacional}.
- Resultado T5 = "Medidas no permanentes" → alerta al BO para PDF a SRT en 24hs.
- Resultado T6 = "Medidas permanentes implementadas" + fecha ≥ Fecha 0 + 12 meses → habilita egreso normativo.
- Resultado T6 adelantada = "Medidas permanentes implementadas" + tipo_establecimiento = Obra → habilita egreso anticipado (independientemente de la fecha).
- Los plazos son parametrizables. Los valores indicados son los defaults normativos.

## Lo que NO cubre esta HU

- Cierre de investigación que dispara la creación automática de T5/T6 → HU-2.0.3
- Egreso normativo y anticipado (el acto de cerrar el PRAM) → HU-2.0.4
- Registro de establecimientos similares que determina la cantidad de instancias T5/T6 → HU-2.0.11
- Generación del PDF de notificación a SRT cuando T5/T6 detecta medidas no permanentes → HU-2.0.15
- Subida y clasificación de documentos de visita → HU-2.0.13
- Alertas de vencimiento (lógica general de alertas) → HU-2.0.16

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.3-PRAM-ciclo-inicio-cierre-investigacion
    tipo: bloqueante
    motivo: >
      La creación automática de T5 y T6 ocurre al cerrar la investigación.
      HU-2.0.3 define ese evento disparador y las condiciones de validación previas.

  - id: HU-2.0.4-PRAM-egreso-normativo-anticipado
    tipo: referencial
    motivo: >
      El resultado de T6 (medidas permanentes) es el prerrequisito para el egreso.
      HU-2.0.4 define el flujo de egreso que se habilita desde esta HU.

  - id: HU-2.0.11-PRAM-establecimientos-similares-dj-replicacion
    tipo: referencial
    motivo: >
      El número de establecimientos similares determina cuántas instancias
      de T5 y T6 se crean (N+1). HU-2.0.11 define el registro de similares.

  - id: HU-2.0.12-PRAM-ventanilla-preventor
    tipo: referencial
    motivo: >
      El preventor registra el resultado de T5 y T6 desde su ventanilla.
      HU-2.0.12 define esa pantalla.

  - id: HU-1.0.16-PRAM-visita-seguimiento-5-meses
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza HU-1.0.16 (T5) y HU-1.0.17 (T6) de v1.0, fusionando
      ambas visitas de seguimiento en una sola HU v2.0.
```

## Acceptance Checklist

- [x] **QA2-004 — RESUELTO:** T6 adelantada para Obra cancela la T6 automática. ConfirmModal explícito. No coexisten (Escenario G).
- [ ] Confirmar si la "ventana de realización" es solo orientativa (el preventor puede realizar la visita fuera de ella con advertencia) o si hay restricción hard.
- [ ] Confirmar los valores exactos del dropdown "Resultado" para T5 y T6. Resultado T6 para egreso normalizado a `"Medidas permanentes implementadas"` (QA2-005). Confirmar si T5 usa el mismo valor o uno diferente. — QA2-009
- [ ] Confirmar si el resultado de T5 de los establecimientos similares también requiere notificación a SRT cuando las medidas no son permanentes.
