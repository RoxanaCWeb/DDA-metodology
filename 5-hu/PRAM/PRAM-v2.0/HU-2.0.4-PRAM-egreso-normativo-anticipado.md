---
id: HU-2.0.4-PRAM-egreso-normativo-anticipado
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.4-PRAM — Egreso del PRAM (normativo y anticipado)

## Narrativa Principal

**Como** BO,
**quiero** registrar el egreso del PRAM en las modalidades normativa (T6 completada con medidas permanentes + 12 meses desde Fecha 0) y anticipada (T6 adelantada en establecimientos del tipo Obra/tarea temporal),
**para** cerrar formalmente el programa, comunicar el egreso a la SRT mediante reporte PDF y registrar el cumplimiento normativo.

## Contexto de Dominio

- **Egreso normativo:** Cierre tras visita T6 con medidas permanentes y al menos 12 meses desde Fecha 0.
- **Egreso anticipado:** Cierre antes del año cuando el establecimiento es una Obra o tarea temporal/estacional. Se instrumenta mediante una visita T6 adelantada (mismo tipo de visita SEGUIMIENTO PRAM 12 MESES, generada antes de los 12 meses).
- **T6 adelantada:** Visita del tipo SEGUIMIENTO PRAM 12 MESES creada manualmente por el BO cuando aplica egreso anticipado. No es un tipo nuevo de visita.
- **Medidas permanentes:** Resultado de la visita T6 que habilita el egreso. Si el resultado es "medidas no permanentes", el BO debe notificar incumplimiento a SRT.
- **RN-13:** El PDF de egreso debe generarse dentro de las 72hs de completar la visita T6.
- **RN-14:** Solo el BO puede cambiar el estado a "Cerrado".

## Criterios de Aceptación

### Happy Path

#### Escenario A: Egreso normativo — T6 completada con medidas permanentes y 12 meses cumplidos
**Dado que** existe `"PRAM-2026-0045"` con:
- `estado: "En seguimiento"`
- `fecha_0: "2026-01-15"`
- Visita T6 completada con `resultado: "Medidas permanentes implementadas"` el `"2027-02-10"` (fecha > Fecha 0 + 12 meses = "2027-01-15")
**Cuando** el BO accede al PRAM el `"2027-02-10"`,
**Entonces** el sistema habilita la opción "Registrar egreso"
Y al hacer clic el BO ve el formulario de egreso pre-completado con los datos del PRAM
Y el BO genera el PDF de comunicación de egreso a SRT
Y el BO hace clic en "Confirmar egreso"
**Entonces** el sistema cambia `estado` a `"Cerrado"`
Y registra `fecha_egreso: "2027-02-10"` y `modalidad_egreso: "normativo"`
Y el PDF de egreso queda asociado al PRAM como documento de gestión
Y registra en historial: `"PRAM cerrado por {usuario_bo}. Egreso normativo. PDF de egreso generado el 2027-02-10."`

#### Escenario B: Egreso anticipado — Establecimiento tipo Obra, T6 adelantada completada
**Dado que** existe `"PRAM-2026-0060"` con:
- `estado: "En seguimiento"`
- `fecha_0: "2026-05-10"`
- Formulario SRT sección 04: `tipo_establecimiento: "Obra"`
- No hay visita T6 programada aún a los 12 meses (la obra termina antes)
**Cuando** el BO accede al PRAM y hace clic en "+ Nueva Visita" → selecciona tipo `"SEGUIMIENTO PRAM 12 MESES"` (T6 adelantada),
**Entonces** el sistema crea la visita T6 con `fecha_realizada: {fecha_actual}` y la marca como adelantada
Y el preventor asignado completa la visita con `resultado: "Medidas permanentes implementadas"`
Y el BO genera el PDF de comunicación de egreso
Y el BO confirma el egreso
**Entonces** el sistema cambia `estado` a `"Cerrado"`
Y registra `modalidad_egreso: "anticipado"` y `motivo_anticipado: "Tipo de establecimiento: Obra"`

#### Escenario C: BO genera PDF de egreso dentro de las 72hs
**Dado que** la visita T6 de `"PRAM-2026-0045"` fue completada el `"2027-02-10T14:00"`
**Cuando** el BO genera el PDF de egreso el `"2027-02-12T10:00"` (dentro de 72hs),
**Entonces** el sistema genera el PDF con los datos del PRAM y la fecha de generación
Y el PDF queda disponible para descarga y asociado al PRAM

#### Escenario D: T6 adelantada (Obra) cancela la T6 automática al confirmar
**Dado que** el PRAM `pram_id: "PRAM-2026-0060"` tiene:
- `tipo_establecimiento: "Obra"` (sección 04)
- `estado: "En seguimiento"`
- Visita T6 automática creada con `{ id: "VIS-006", fecha_desde: "2027-05-10", fecha_hasta: "2027-06-09", estado: "Pendiente" }`
**Cuando** el BO accede a Tab Visitas y hace clic en "+ Nueva Visita" → selecciona tipo `"T6"`,
**Entonces** el sistema muestra ConfirmModal: `"Se creará una visita T6 adelantada (SEGUIMIENTO PRAM 12 MESES) para esta Obra. La T6 automática programada para el período 2027-05-10 / 2027-06-09 será cancelada. ¿Confirmar?"`
Y si el BO confirma:
- Se crea `visita_t6_adelantada: { tipo: "T6", nombre_dropdown: "SEGUIMIENTO PRAM 12 MESES", adelantada: true, estado: "Pendiente" }`
- La `visita_t6_automatica` cambia a `estado: "cancelada_por_t6_adelantada"`
Y registra en historial: `"T6 automática (período 2027-05-10 / 2027-06-09) cancelada. T6 adelantada creada por BO para egreso anticipado de Obra."`

---

### Escenarios de Error / Edge Cases

#### Escenario: T6 completada pero no han pasado 12 meses — no habilita egreso normativo
**Dado que** existe `"PRAM-2026-0070"` con:
- `estado: "En seguimiento"`
- `fecha_0: "2026-06-01"`
- Visita T6 completada con `resultado: "Medidas permanentes implementadas"` el `"2026-12-01"` (solo 6 meses desde Fecha 0)
**Cuando** el BO intenta registrar el egreso normativo,
**Entonces** el sistema muestra: `"No es posible registrar el egreso normativo. Deben transcurrir 12 meses desde la Fecha 0 (2026-06-01). Fecha habilitada: 2027-06-01."`
Y el botón "Confirmar egreso" permanece deshabilitado

#### Escenario: T6 completada con resultado "medidas no permanentes" — no habilita egreso
**Dado que** la visita T6 de `"PRAM-2026-0075"` fue completada con `resultado: "Medidas no permanentes"`,
**Cuando** el BO intenta registrar el egreso,
**Entonces** el sistema no habilita la opción de egreso
Y muestra advertencia: `"La visita T6 registró medidas no permanentes. Debe notificar el incumplimiento a la SRT antes de poder registrar el egreso."`
Y redirige al BO al flujo de generación de PDF de incumplimiento (HU-2.0.15)

#### Escenario: BO intenta egreso anticipado en establecimiento que no es Obra
**Dado que** existe `"PRAM-2026-0080"` con sección 04 `tipo_establecimiento: "Establecimiento fijo"`,
**Cuando** el BO intenta crear una visita T6 antes de los 12 meses,
**Entonces** el sistema permite crear la visita T6 (es una acción manual válida)
Pero al intentar registrar el egreso antes de los 12 meses el sistema muestra: `"El egreso anticipado aplica solo cuando el Tipo de establecimiento es Obra, tarea temporal o estacional. Fecha habilitada para egreso normativo: {Fecha 0 + 12 meses}."`

#### Escenario: PRAM en estado "En seguimiento" sin visita T6 completada — botón egreso deshabilitado
**Dado que** existe `"PRAM-2026-0045"` con `estado: "En seguimiento"` y la visita T6 tiene `estado_visita: "Pendiente"`,
**Cuando** el BO accede al PRAM,
**Entonces** el botón "Registrar egreso" aparece pero está deshabilitado
Y al pasar el cursor muestra tooltip: `"Egreso disponible cuando la visita T6 esté completada con resultado 'Medidas permanentes implementadas'."`

#### Escenario: BO intenta generar PDF de egreso pero han pasado más de 72hs desde T6
**Dado que** la visita T6 fue completada el `"2027-02-10T08:00"` y hoy es `"2027-02-13T10:00"` (más de 72hs),
**Cuando** el BO genera el PDF de egreso,
**Entonces** el sistema genera el PDF pero muestra advertencia: `"Atención: Han transcurrido más de 72hs desde la visita T6 (completada el 2027-02-10). El PDF fue generado fuera del plazo normativo (RN-13)."`
Y el PDF se genera igualmente para permitir el cierre del PRAM

#### Escenario: Preventor intenta cambiar estado a "Cerrado"
**Dado que** un Preventor tiene sesión activa y accede al detalle de `"PRAM-2026-0045"`,
**Cuando** el Preventor intenta hacer clic en "Confirmar egreso",
**Entonces** la opción no está disponible para el rol Preventor
Y el sistema no permite la acción (RN-14)

#### Escenario: BO intenta Cerrar PRAM sin haber generado el PDF de egreso (QA2-013)
**Dado que** el PRAM `pram_id: "PRAM-2026-0045"` está en estado `"En seguimiento"`
Y la visita T6 está completada con `resultado: "Medidas permanentes implementadas"`
Y se cumplen los 12 meses desde Fecha 0
Pero `pdf_egreso_generado: false`,
**Cuando** el BO intenta presionar el botón "Confirmar egreso",
**Entonces** el botón "Confirmar egreso" está deshabilitado
Y al pasar el cursor muestra tooltip: `"Debe generar el PDF de egreso antes de cerrar el PRAM. Accedé a la sección Reportes → PDF de egreso."`
Y el PRAM permanece en estado `"En seguimiento"`

#### Escenario: BO intenta egreso cuando FPA tiene réplica y no hay DJ registrada (QA2-010)
**Dado que** el PRAM `pram_id: "PRAM-2026-0047"` tiene:
- `estado: "En seguimiento"`
- `fpa.replica_en_similares: true`
- `dj_similares: null` (no fue registrada la Declaración Jurada de similares)
**Cuando** el BO intenta hacer clic en "Registrar egreso",
**Entonces** el sistema bloquea la acción y muestra: `"No es posible registrar el egreso. El FPA de este caso tiene establecimientos similares declarados y la Declaración Jurada correspondiente no fue registrada (RN-10). Ir a Tab Seguimiento → Establecimientos Similares para registrarla."`
Y el PRAM permanece en estado `"En seguimiento"`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: T6 no completada → botón deshabilitado; 12 meses no cumplidos → error con fecha habilitada; PDF egreso no generado → botón deshabilitado (Escenario QA2-013); DJ similares faltante → bloqueado (Escenario QA2-010)
- [x] Campo requerido nulo o vacío → cubierto: resultado T6 "medidas no permanentes" bloquea egreso
- [x] Acción en estado inválido → cubierto: Preventor sin acceso; estado ≠ "En seguimiento" sin opción de egreso
- [x] T6 adelantada (Obra) cancela T6 automática → cubierto: Escenario D con ConfirmModal
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos BO intentan cerrar el mismo PRAM simultáneamente

## Datos y Reglas de Negocio

- **RN-13:** PDF de egreso debe generarse dentro de las 72hs de la visita T6. El sistema genera el PDF fuera de plazo con advertencia pero no bloquea.
- **RN-14:** Solo el BO puede cambiar el estado a "Cerrado".
- **PD-02 resuelto:** Egreso anticipado = T6 adelantada cuando sección 04 `tipo_establecimiento` = Obra / tarea temporal / estacional. No hay requisito de tiempo mínimo para el egreso anticipado.
- Prerrequisitos para egreso normativo: estado "En seguimiento" + T6 completada con resultado "Medidas permanentes implementadas" + fecha_actual ≥ Fecha 0 + 12 meses.
- Prerrequisitos para egreso anticipado: estado "En seguimiento" + tipo_establecimiento = Obra/temporal/estacional + T6 adelantada completada con resultado "Medidas permanentes implementadas".

## Lo que NO cubre esta HU

- Generación del PDF de incumplimiento (T3/T4/T5/T6 con medidas no permanentes) → HU-2.0.15
- Cancelación del PRAM (funcionalidad existente en ROAM) → no requiere desarrollo
- Completar la visita T6 (registro de resultado) → HU-2.0.10
- Creación de visitas T6 adelantadas en el flujo de visitas → HU-2.0.10

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.3-PRAM-ciclo-inicio-cierre-investigacion
    tipo: bloqueante
    motivo: >
      El PRAM debe estar en estado "En seguimiento" para poder
      registrar el egreso. Ese estado se alcanza al cerrar la investigación.
  - id: HU-2.0.10-PRAM-visitas-seguimiento-t5-t6
    tipo: bloqueante
    motivo: >
      La visita T6 debe estar completada con resultado
      "Medidas permanentes" para habilitar el egreso.
  - id: HU-2.0.15-PRAM-reportes-pdf-srt
    tipo: referencial
    motivo: >
      Cuando T6 tiene resultado "Medidas no permanentes",
      el flujo de egreso redirige a HU-2.0.15 para generar
      el PDF de incumplimiento.
  - id: HU-1.0.6-PRAM-egreso-normativo
    tipo: reemplaza
    motivo: >
      Esta HU fusiona HU-1.0.6 (egreso normativo) y
      HU-1.0.7 (egreso anticipado, desbloqueado como PD-02)
      en una única HU con ambas modalidades.
```

## Acceptance Checklist

- [x] **QA2-013 — RESUELTO:** El PDF de egreso es prerequisito bloqueante. El botón "Confirmar egreso" está deshabilitado hasta que el PDF de egreso sea generado (Escenario QA2-013).
- [x] **QA2-010 — RESUELTO:** FPA con réplica + sin DJ de similares bloquea el egreso con mensaje explícito (Escenario QA2-010).
- [x] **QA2-004 — RESUELTO:** T6 adelantada para Obra cancela la T6 automática mediante ConfirmModal (Escenario D).
- [ ] Confirmar si el PDF de egreso se genera automáticamente al completar T6 con medidas permanentes o es siempre una acción manual del BO.
- [ ] Confirmar si el BO puede registrar el egreso del principal si existen establecimientos similares con T6 no completada (¿todos los similares deben tener T6 o solo el principal?). — QA2-018
- [ ] Confirmar los valores exactos de `tipo_establecimiento` en sección 04 que habilitan el egreso anticipado (¿"Obra" / "tarea temporal" / "estacional"? ¿son valores exactos del dropdown o texto libre?).
- [ ] Confirmar si el sistema genera el PDF de egreso con datos específicos del PRAM (nombre del trabajador, empleador, Fecha 0, fecha T6, etc.) o es un PDF estándar.
