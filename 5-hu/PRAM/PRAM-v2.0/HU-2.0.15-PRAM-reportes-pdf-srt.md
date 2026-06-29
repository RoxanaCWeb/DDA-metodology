---
id: HU-2.0.15-PRAM-reportes-pdf-srt
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.15-PRAM — Reportes PDF a SRT: incumplimiento, egreso y ausencia de firma

## Narrativa Principal

**Como** BO,
**quiero** generar los reportes PDF de notificación a la SRT en los tres eventos normativamente requeridos — incumplimiento de medidas, egreso del programa y ausencia de firma del representante de trabajadores —,
**para** cumplir las obligaciones de comunicación a la SRT dentro de los plazos establecidos y mantener el registro de la notificación asociado al PRAM.

## Contexto de Dominio

- **Reportes normativos a SRT:** La Res. SRT 1392/2005 exige comunicación formal ante ciertos eventos del PRAM. En SIMP v2.0 estas comunicaciones son PDFs generados por el sistema y descargados por el BO para envío manual a la SRT. No hay integración directa con API SRT.
- **Plazo de incumplimiento:** 24hs desde el resultado de visita con incumplimiento (RN-15). Este criterio fue confirmado por el cliente (prevalece sobre las 72hs del texto normativo).
- **Plazo de egreso:** 72hs desde la visita T6 completada con medidas permanentes (RN-13).
- **Plazo de ausencia de firma:** 5 días hábiles desde la visita T1 (RN-19).
- **Incumplimiento en T5/T6:** Si en T5 o T6 las medidas no son permanentes, también se genera PDF de notificación a SRT (mismo mecanismo que T3/T4).

## Criterios de Aceptación

### Happy Path

#### Escenario A: BO genera PDF de incumplimiento después de T3 con medidas no implementadas
**Dado que** la visita T3 del PRAM `"PRAM-2026-0045"` fue completada por el preventor con resultado `"Medidas no implementadas"` el `"2026-07-15T16:00:00"`
Y han transcurrido 6 horas (plazo de 24hs aún no vencido),
**Cuando** el BO accede al PRAM → Tab Seguimiento → sección "Notificaciones SRT" → hace clic en "Generar PDF de incumplimiento" para la visita T3,
**Entonces** el sistema genera un PDF con:
  - Datos del siniestro (Nro Siniestro, empleado, empleador, Fecha 0)
  - Tipo de visita: T3 — SEGUIMIENTO PRAM
  - Fecha de visita: 2026-07-15
  - Resultado: Medidas no implementadas
  - Lista de medidas incumplidas con sus fechas límite originales
  - Fecha de generación del reporte
Y el PDF es descargable desde el sistema
Y el PDF queda asociado al PRAM como documento de gestión con `tipo_documento: "Notificación de incumplimiento a SRT"`
Y la alerta de "PDF de incumplimiento pendiente" del PRAM `"PRAM-2026-0045"` se desactiva
Y el historial registra: `"PDF de incumplimiento (T3) generado por {usuario_bo} el 2026-07-15."`

#### Escenario B: BO genera PDF de egreso después de T6 con medidas permanentes
**Dado que** la visita T6 del PRAM `"PRAM-2026-0045"` fue completada con `resultado: "Medidas permanentes implementadas"` el `"2026-12-18T11:00:00"`
Y han transcurrido 24hs (dentro del plazo de 72hs)
Y `fecha_actual >= fecha_0 + 12 meses` (condición de egreso normativo cumplida),
**Cuando** el BO accede al PRAM → Tab Seguimiento → hace clic en "Generar PDF de egreso",
**Entonces** el sistema genera un PDF con:
  - Datos del siniestro y del programa
  - Fecha de la visita T6: 2026-12-18
  - Resultado de T6: Medidas permanentes implementadas
  - Confirmación de cumplimiento del período mínimo (Fecha 0 + 12 meses)
  - Fecha de generación del reporte
Y el PDF es descargable
Y el PDF queda asociado al PRAM con `tipo_documento: "Comunicación de egreso a SRT"`
Y el botón "Cerrar PRAM" se habilita (estaba deshabilitado hasta este momento — prerequisito bloqueante, ver HU-2.0.4)
Y el historial registra: `"PDF de egreso generado por {usuario_bo} el 2026-12-18."`

#### Escenario C: BO genera PDF de ausencia de firma del representante de trabajadores
**Dado que** la visita T1 del PRAM `"PRAM-2026-0046"` fue realizada el `"2026-07-01"`
Y han transcurrido 6 días hábiles sin que el representante de los trabajadores firmara
Y el BO registró previamente el motivo: `"El establecimiento no cuenta con delegado sindical activo"`,
**Cuando** el BO hace clic en "Generar PDF ausencia de firma",
**Entonces** el sistema genera un PDF con:
  - Datos del siniestro
  - Fecha de la visita T1: 2026-07-01
  - Días hábiles transcurridos: 6
  - Motivo registrado: "El establecimiento no cuenta con delegado sindical activo"
  - Fecha de generación
Y el PDF queda asociado al PRAM con `tipo_documento: "Notificación ausencia de firma a SRT"`

#### Escenario D: BO genera el mismo PDF dos veces (versiones)
**Dado que** el BO ya generó un PDF de incumplimiento para la visita T3 de `"PRAM-2026-0045"`,
**Cuando** el BO genera el mismo reporte nuevamente (corrección del envío),
**Entonces** el sistema genera una segunda versión del PDF
Y ambas versiones quedan en la gestión documental del PRAM con timestamps distintos: `"Notificación de incumplimiento a SRT — v1 (2026-07-15T22:00)"` y `"Notificación de incumplimiento a SRT — v2 (2026-07-15T23:30)"`
Y no se elimina la versión anterior

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta generar PDF de egreso sin T6 completada
**Dado que** el PRAM `"PRAM-2026-0047"` está en estado `"en_seguimiento"` pero la visita T6 no fue completada aún,
**Cuando** el BO intenta generar el PDF de egreso,
**Entonces** el botón "Generar PDF de egreso" está deshabilitado
Y el sistema muestra: `"El PDF de egreso solo puede generarse cuando la visita T6 esté completada con resultado 'Medidas permanentes implementadas'."`

#### Escenario: BO intenta generar PDF de egreso cuando no se cumplió el año (egreso normativo)
**Dado que** el PRAM `"PRAM-2026-0048"` tiene la visita T6 completada pero `fecha_actual < fecha_0 + 12 meses`
Y el Tipo de establecimiento NO es Obra/tarea temporal (no aplica egreso anticipado),
**Cuando** el BO intenta generar el PDF de egreso,
**Entonces** el botón "Generar PDF de egreso" está deshabilitado
Y el sistema muestra: `"El egreso normativo requiere que hayan transcurrido al menos 12 meses desde la Fecha 0 (2026-01-10). Fecha mínima de egreso: 2027-01-10."`

#### Escenario: PDF de incumplimiento — plazo de 24hs vencido sin generación
**Dado que** la visita T4 del PRAM `"PRAM-2026-0050"` fue completada con incumplimiento el `"2026-08-01T09:00:00"`
Y han transcurrido 26hs sin que el BO genere el PDF (plazo de 24hs vencido),
**Cuando** el BO accede a la sección de notificaciones SRT,
**Entonces** la alerta de incumplimiento aparece en Rojo con: `"Plazo de notificación vencido. Visita T4 — incumplimiento del 2026-08-01. El plazo de 24hs venció hace 2hs."`
Y el BO aún puede generar el PDF (el sistema lo permite fuera de plazo pero registra la demora)

#### Escenario: BO genera PDF en PRAM cancelado
**Dado que** el PRAM `"PRAM-2026-0051"` está en estado `"cancelado"`,
**Cuando** el BO intenta acceder a la sección de notificaciones SRT,
**Entonces** los botones de generación de PDFs están deshabilitados
Y el sistema muestra: `"Las notificaciones a SRT no aplican en PRAMs cancelados."`

#### Escenario: PDF de ausencia de firma — representante no existe (constancia diferenciada)
**Dado que** el BO registró en la visita T1 que el establecimiento `"no tiene delegado sindical activo"` (campo específico),
**Cuando** el BO genera el "PDF de ausencia de firma",
**Entonces** el sistema genera una "Constancia de no existencia de delegado sindical" (no una "Notificación de ausencia de firma")
Y el documento queda clasificado como `tipo_documento: "Constancia no existencia delegado sindical"`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: PDF de egreso deshabilitado sin T6 completada / sin año cumplido
- [x] Campo requerido nulo o vacío → ~~no aplica~~ — el sistema genera el PDF con los datos ya registrados
- [x] Acción en estado inválido → cubierto: PRAM cancelado → botones deshabilitados
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos BOs generando el mismo PDF simultáneamente — confirmar si se crea una sola versión o dos

## Datos y Reglas de Negocio

- **RN-15:** Plazo de notificación de incumplimiento a SRT: 24hs desde el resultado de visita con incumplimiento. Parametrizable.
- **RN-13:** Plazo para generar PDF de egreso: 72hs desde la visita T6 completada con medidas permanentes.
- **RN-19:** Plazo de ausencia de firma del representante de trabajadores: 5 días hábiles desde la visita T1.
- Los PDFs se generan desde los datos registrados en el sistema. No se ingresa información adicional en el momento de la generación.
- El BO puede generar múltiples versiones del mismo reporte. Todas quedan asociadas al PRAM con timestamp.
- El PDF generado queda asociado al PRAM como documento de gestión y está disponible en la sección de documentación.
- Fuera del plazo normativo el sistema permite generar el PDF pero registra la demora y mantiene la alerta en Rojo hasta la generación.
- Los PDFs son para envío manual del BO a la SRT. No hay integración directa con API SRT en v2.0.
- Incumplimiento aplica a T3, T4, T5 y T6 (cuando medidas no implementadas o no permanentes).

## Lo que NO cubre esta HU

- Subida de documentos de campo (actas, fotos, constancias) → HU-2.0.13 [los PDFs de esta HU son reportes normativos, no documentos de campo]
- Alertas de vencimiento de los plazos normativos → HU-2.0.16
- Egreso del PRAM (transición de estado a Cerrado) → HU-2.0.4
- Integración directa con SRT → excluido v2.0
- Generación TXT para SRT → excluido v2.0 (formato no definido, pendiente Horizonte)

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.12-PRAM-ventanilla-preventor-visitas-resultado
    tipo: referencial
    motivo: >
      El preventor registra el resultado de la visita (incumplimiento/cumplimiento).
      Ese resultado es lo que dispara la disponibilidad del PDF de incumplimiento.
  - id: HU-2.0.4-PRAM-egreso-normativo-anticipado
    tipo: referencial
    motivo: >
      El PDF de egreso es un prerrequisito para cerrar el PRAM (HU-2.0.4).
      El botón "Cerrar PRAM" se habilita después de que el PDF de egreso fue generado.
  - id: HU-2.0.7-PRAM-ausencia-firma-representante
    tipo: referencial
    motivo: >
      El PDF de ausencia de firma se genera cuando el plazo de HU-2.0.7
      vence sin firma del representante de trabajadores.
  - id: HU-1.0.28-PRAM-pdf-notificacion-incumplimiento-srt
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza HU-1.0.28, HU-1.0.29 y HU-1.0.30 de v1.0,
      fusionando los tres tipos de reporte PDF en una sola HU.
```

## Acceptance Checklist

- [ ] Confirmar el contenido exacto de cada tipo de PDF (campos mínimos requeridos por la SRT para cada reporte)
- [ ] Confirmar si el BO debe registrar manualmente el envío a SRT del PDF o si es suficiente con la generación
- [ ] Confirmar si "incumplimiento" en T5/T6 (medidas no permanentes) genera el mismo PDF que T3/T4 o uno diferente
- [ ] Confirmar el comportamiento exacto al generar PDF de ausencia de firma cuando no hay delegado sindical (¿es el mismo reporte o uno diferenciado?)
- [x] PDF de egreso es **prerequisito bloqueante** para "Cerrar PRAM" — confirmado (QA2-013 resuelto). El botón "Cerrar PRAM" se habilita únicamente después de generar el PDF de egreso. Ver Escenario B y HU-2.0.4.
