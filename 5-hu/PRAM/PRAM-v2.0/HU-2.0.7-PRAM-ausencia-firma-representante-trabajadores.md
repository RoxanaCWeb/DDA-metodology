---
id: HU-2.0.7-PRAM-ausencia-firma-representante-trabajadores
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.7-PRAM — Ausencia de firma del representante de trabajadores

## Narrativa Principal

**Como** BO,
**quiero** registrar el estado de firma del representante de trabajadores en el formulario de investigación y generar el reporte PDF de ausencia a la SRT cuando vence el plazo normativo,
**para** cumplir con el requisito de la Res. SRT 1392/2005 sin que la firma sea una condición bloqueante para continuar el proceso PRAM.

## Contexto de Dominio

- **Representante de trabajadores:** Actor externo que debe firmar el formulario de investigación PRAM como testigo del proceso. La norma exige su firma, pero si no firma o no está disponible, la ART debe notificar a la SRT dentro de los 5 días hábiles desde la primera visita (T1).
- **RN-19:** Plazo de 5 días hábiles desde la fecha de la visita T1 para notificar la ausencia a la SRT.
- **No bloqueante:** La ausencia de firma no impide cerrar la investigación, registrar medidas, ni gestionar el egreso. Solo genera una obligación de notificación a SRT.

## Criterios de Aceptación

### Happy Path

#### Escenario A: Representante firmó el formulario
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"` y la visita T1 fue completada,
**Cuando** el BO accede a la sección "Firma del representante de trabajadores" en Tab Investigación (sección 12 o sección dedicada)
Y marca `estado_firma: "Firmado"` con `fecha_firma: "2026-06-20"`,
**Entonces** el sistema guarda `estado_firma: "Firmado"` y `fecha_firma: "2026-06-20"`
Y no genera alerta ni acción adicional
Y registra en historial: `"Firma del representante de trabajadores registrada por {usuario_bo}. Fecha: 2026-06-20."`

---

#### Escenario B: Representante no firmó — BO registra ausencia dentro del plazo
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `estado: "en_investigacion"` y la visita T1 fue completada con `fecha_t1: "2026-06-19"`,
**Cuando** el BO accede a la sección de firma y marca `estado_firma: "Ausente"` con `motivo: "El delegado no concurrió a la visita"`,
**Entonces** el sistema registra `estado_firma: "Ausente"` y `fecha_registro_ausencia: "2026-06-19"`
Y calcula `fecha_limite_notificacion_srt: "2026-06-26"` (fecha_t1 + 5 días hábiles)
Y genera alerta al BO: `"Debe notificar la ausencia de firma a la SRT antes del 2026-06-26."`
Y el proceso PRAM puede continuar sin bloquearse

---

#### Escenario C: BO genera PDF de ausencia cuando vence el plazo
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `estado_firma: "Ausente"` y `fecha_limite_notificacion_srt: "2026-06-26"`
Y la fecha actual es `"2026-06-26"` (plazo vencido),
**Cuando** el BO hace clic en "Generar PDF — Ausencia de firma" desde la sección de firma o desde Tab Seguimiento,
**Entonces** el sistema genera un PDF con:
- Datos del PRAM (nro siniestro, trabajador, empleador)
- Fecha de la visita T1
- Motivo registrado de ausencia
- Fecha de notificación a SRT
Y el PDF queda asociado al PRAM en la sección de gestión documental
Y registra en historial: `"PDF de ausencia de firma generado por {usuario_bo} el 2026-06-26."`

---

### Escenarios de Error / Edge Cases

#### Escenario: Representante no existe en el establecimiento
**Dado que** el empleador no tiene delegado sindical ni representante de trabajadores designado,
**Cuando** el BO selecciona `estado_firma: "No aplica — sin representante en el establecimiento"` y completa la observación obligatoria: `"Empresa sin representante sindical designado. Se notificó al empleador el 2026-06-18."`,
**Entonces** el sistema guarda con `estado_firma: "no_aplica"` y `observacion: "Empresa sin representante..."`
Y no genera alerta de vencimiento
Y no requiere PDF de ausencia

---

#### Escenario: BO intenta generar PDF de ausencia antes de que venza el plazo
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `fecha_limite_notificacion_srt: "2026-06-26"` y la fecha actual es `"2026-06-23"`,
**Cuando** el BO hace clic en "Generar PDF — Ausencia de firma",
**Entonces** el sistema muestra advertencia: `"El plazo de 5 días hábiles para notificar a la SRT aún no venció (vence el 2026-06-26). ¿Deseas generar el PDF antes del vencimiento?"`
Y si el BO confirma, genera el PDF
Y si el BO cancela, no genera el PDF

---

#### Escenario: BO intenta registrar ausencia sin indicar el estado de firma de T1
**Dado que** la visita T1 fue completada pero el BO no registró el estado de firma,
**Cuando** el BO intenta cerrar la investigación,
**Entonces** el sistema muestra advertencia no bloqueante: `"No se registró el estado de firma del representante de trabajadores. Si el representante no firmó, debe notificarse a la SRT dentro de los 5 días hábiles desde la visita T1 (2026-06-19 — vence 2026-06-26). ¿Continuar sin registrar firma?"`
Y si el BO confirma, puede continuar cerrando la investigación

---

#### Escenario: Alerta automática próxima al vencimiento
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `estado_firma: "Ausente"` y `fecha_limite_notificacion_srt: "2026-06-26"`
Y la fecha actual es `"2026-06-24"` (2 días antes del vencimiento, dentro del umbral de alerta de 3 días),
**Cuando** el BO accede al sistema,
**Entonces** el sistema muestra alerta: `"PRAM-2026-0045: El plazo para notificar ausencia de firma vence en 2 días (2026-06-26)."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → ~~la firma se puede registrar desde cualquier estado activo del PRAM~~
- [x] Campo requerido nulo o vacío → cubierto: estado "No aplica" requiere observación obligatoria
- [x] Acción en estado inválido → cubierto: alerta si cierre de investigación sin estado de firma registrado (advertencia no bloqueante)
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: probabilidad baja (solo el BO registra firma).

## Datos y Reglas de Negocio

- **RN-19:** Plazo de notificación a SRT por ausencia de firma: 5 días hábiles desde la fecha de la visita T1.
- La ausencia de firma NO bloquea el proceso PRAM (no impide cerrar investigación, registrar egreso, etc.).
- Estados posibles para el campo firma: `Firmado` / `Ausente` / `No aplica — sin representante`.
- El PDF de ausencia puede generarse antes del vencimiento del plazo (con advertencia).
- El PDF generado queda asociado al PRAM en la gestión documental.
- **RN-20:** La alerta de vencimiento de firma se genera cuando quedan ≤ N días hábiles (N parametrizable, default 3 días).

## Lo que NO cubre esta HU

- Generación de reportes PDF a SRT por incumplimiento de medidas o egreso → HU-2.0.15
- Gestión documental general (subida de PDFs) → HU-2.0.13
- Alertas de vencimiento de visitas (diferente de alertas de firma) → HU-2.0.16
- Completitud del formulario SRT secciones 01-12 → ya existe en ROAM

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.8-PRAM-visitas-investigacion-t1-t2
    tipo: bloqueante
    motivo: >
      El plazo de 5 días hábiles se calcula desde la fecha de la visita T1.
      Sin T1 completada no hay fecha de referencia para el plazo de firma.
  - id: HU-2.0.15-PRAM-reportes-pdf-srt
    tipo: referencial
    motivo: >
      El PDF de ausencia de firma es uno de los reportes PDF a SRT.
      Comparte la infraestructura de generación de PDFs.
  - id: HU-1.0.11-PRAM-ausencia-firma-representante
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza y simplifica HU-1.0.11 de v1.0.
```

## Acceptance Checklist

- [ ] Confirmar en qué sección del formulario SRT se ubica el campo de firma del representante (¿sección 12 de responsables, o sección dedicada?).
- [ ] Confirmar si la alerta de vencimiento de firma se muestra también al preventor asignado a T1 o solo al BO.
- [ ] Confirmar si el PDF de ausencia tiene un template fijo o si el BO puede agregar texto libre adicional.
- [ ] Confirmar si "Ausente" y "No aplica" se deben distinguir en el reporte a SRT o se tratan igual.
