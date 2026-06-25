---
id: HU-1.0.9-PRAM-medidas-correctivas-seccion-09
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.9-PRAM — Registrar medidas correctivas en sección 09 con plazos estándar

## Narrativa Principal

**Como** BO,
**quiero** registrar las medidas correctivas en la sección 09 del formulario SRT seleccionando un plazo estándar (30/60/90 días desde Fecha 0) o indicando que no aplican medidas con el motivo correspondiente,
**para** definir el plazo de implementación que el sistema usará para calcular automáticamente las fechas de las visitas T3 y T4.

## Contexto de Dominio

- **Sección 09**: Medidas correctivas del formulario de investigación SRT. No es obligatorio registrar medidas (pueden no existir en casos administrativos o policiales). Si no hay medidas, el campo de observaciones sí es obligatorio.
- **Plazos estándar**: 30, 60 o 90 días desde Fecha 0. A diferencia del módulo ROAM (donde el datepicker de plazo es libre y sin presets), en PRAM el BO selecciona primero un plazo estándar (30/60/90 días) y luego puede ajustar la fecha precalculada con un datepicker si hay acuerdo con el empleador.
- **Fecha límite de medidas**: Es el punto de referencia para calcular la fecha de las visitas T3 (fin plazo + 3 días hábiles) y T4 (fin plazo + 7 días).
- **Replicación en similares**: Las medidas registradas en sección 09 se replican automáticamente en establecimientos similares (HU-1.0.19).
- **Hecho**: Checkbox por medida en sección 09. El BO lo marca cuando la medida fue implementada. Es una verificación rápida — no reemplaza el seguimiento detallado de sección 10 (HU-1.0.10). Son independientes.

## Criterios de Aceptación

### Happy Path

#### Escenario A: BO registra medidas correctivas con plazo estándar
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"` y `fecha_0: "2026-06-18"`,
**Cuando** el BO selecciona el plazo estándar de `60 días` y registra las siguientes medidas:
- `medida_1: { descripcion: "Instalar protector de zona peligrosa en prensa PH-04", responsable: "Jefe de mantenimiento", plazo_seleccionado: 60 }`
- `medida_2: { descripcion: "Capacitar a los operarios del sector de prensas en el procedimiento de retiro de piezas", responsable: "RRHH", plazo_seleccionado: 60 }`
Y confirma guardar,
**Entonces** el sistema calcula `fecha_limite_medidas: "2026-08-17"` (Fecha 0 + 60 días)
Y guarda las medidas con `estado_implementacion: "pendiente"`
Y actualiza la sección 09 con `fecha_plazo_acordado: "2026-08-17"`
Y registra en historial: `"Sección 09 actualizada. 2 medidas correctivas registradas. Plazo: 2026-08-17."`

#### Escenario B: BO ajusta la fecha con datepicker
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `fecha_0: "2026-06-18"`,
**Cuando** el BO selecciona plazo estándar de 30 días (fecha calculada: "2026-07-18") y luego la ajusta con el datepicker a `"2026-07-25"` (negociación acordada con el empleador),
**Entonces** el sistema guarda `fecha_limite_medidas: "2026-07-25"` (respeta la fecha manual del BO)
Y muestra indicación: `"Fecha ajustada manualmente. Fecha estándar (30 días): 2026-07-18. Fecha acordada: 2026-07-25."`

#### Escenario D: BO marca una medida como "Hecho"
**Dado que** el PRAM `"PRAM-2026-0045"` tiene sección 09 con `medida_1: { descripcion: "Instalar protector de zona peligrosa en prensa PH-04", estado_implementacion: "pendiente" }`,
**Cuando** el BO marca el checkbox "Hecho" de `medida_1`,
**Entonces** el sistema actualiza `medida_1.hecho: true` y `medida_1.fecha_hecho: "2026-08-10"`
Y registra en historial: `"Medida 'Instalar protector de zona peligrosa en prensa PH-04' marcada como Hecho el 2026-08-10."`
Y la sección 10 permanece sin cambios (son independientes)

#### Escenario C: BO registra "sin medidas" con observaciones
**Dado que** el PRAM `"PRAM-2026-0046"` tiene `estado: "en_investigacion"` y el accidente fue de tipo administrativo,
**Cuando** el BO selecciona la opción "No aplican medidas técnicas" y completa `observaciones: "El accidente fue causado por una distracción durante el cruce de la planta. No se identificaron condiciones de trabajo modificables. El caso fue derivado al sector legal para análisis."`,
**Entonces** el sistema guarda la sección 09 con `medidas: []` y `observaciones: "El accidente fue causado por..."` y `sin_medidas: true`
Y no calcula fecha_limite_medidas (no hay plazo de ejecución de medidas)
Y registra: `"Sección 09 sin medidas. Observaciones registradas."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta guardar sección 09 sin medidas y sin observaciones
**Dado que** el PRAM `"PRAM-2026-0047"` tiene `estado: "en_investigacion"`,
**Cuando** el BO intenta guardar la sección 09 con `medidas: []` y `observaciones: ""`,
**Entonces** el sistema no guarda y muestra: `"Debe registrar medidas correctivas o, si no corresponden, completar el campo de observaciones con el motivo (sección 09)."`

#### Escenario: BO intenta registrar fecha límite anterior a Fecha 0
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `fecha_0: "2026-06-18"`,
**Cuando** el BO utiliza el datepicker para seleccionar `fecha_limite_medidas: "2026-06-10"` (anterior a Fecha 0),
**Entonces** el sistema no acepta la fecha y muestra: `"La fecha límite de implementación de medidas no puede ser anterior a la Fecha 0 (2026-06-18)."`

#### Escenario: BO intenta registrar fecha límite en el pasado respecto a hoy
**Dado que** hoy es "2026-07-01" y el PRAM `"PRAM-2026-0040"` tiene `fecha_0: "2026-06-01"`,
**Cuando** el BO selecciona con el datepicker `fecha_limite_medidas: "2026-06-25"` (pasada),
**Entonces** el sistema acepta la fecha pero muestra advertencia: `"La fecha límite seleccionada (2026-06-25) ya pasó. Las visitas de verificación T3 y T4 quedarán inmediatamente vencidas. ¿Confirmar?"`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: sección 09 solo editable en estado "en_investigacion"
- [x] Campo requerido nulo o vacío → cubierto: sin medidas + sin observaciones → error
- [x] Acción en estado inválido → cubierto: sección bloqueada si no está en investigación
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos usuarios editando sección 09 simultáneamente. Confirmar manejo.

## Datos y Reglas de Negocio

- **RN-05**: Las medidas correctivas no son obligatorias. Si no hay medidas, el campo de observaciones es obligatorio.
- La fecha límite de medidas es la base de cálculo de T3 (fin + 3 días hábiles) y T4 (fin + 7 días [PD-01]).
- Plazos estándar disponibles: 30, 60, 90 días desde Fecha 0. El BO puede ajustar la fecha con datepicker.
- No se puede registrar una fecha anterior a Fecha 0.
- Las medidas de sección 09 se replican automáticamente en establecimientos similares al registrarlos (HU-1.0.19).
- El campo "Hecho" en sección 09 es independiente del seguimiento en sección 10. Marcar "Hecho" no completa ni modifica la sección 10, y viceversa.

## Lo que NO cubre esta HU

- Seguimiento de implementación de medidas (sección 10) → HU-1.0.10
- Replicación de medidas en establecimientos similares → HU-1.0.19
- Verificación post-medidas (visita T3) → HU-1.0.14
- Verificación de localizaciones similares (visita T4) → HU-1.0.15 (bloqueada por PD-01)
- Secciones 01-08 del formulario SRT → HU-1.0.8

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.8-PRAM-formulario-srt-secciones-01-08
    tipo: referencial
    motivo: >
      La sección 09 es parte del mismo formulario SRT. Se completa después
      de las secciones 01-08. Ambas HUs pueden desarrollarse en paralelo
      pero forman parte del mismo formulario.
  - id: HU-1.0.10-PRAM-seccion-10-seguimiento-implementacion
    tipo: referencial
    motivo: >
      La sección 10 registra el seguimiento de implementación de cada medida
      de sección 09. Depende de que existan medidas registradas aquí.
  - id: HU-1.0.19-PRAM-replicacion-medidas-establecimientos-similares
    tipo: referencial
    motivo: >
      Las medidas de sección 09 son la fuente de la replicación en
      establecimientos similares.
  - id: HU-1.0.14-PRAM-verificacion-post-medidas-t3
    tipo: referencial
    motivo: >
      La fecha_limite_medidas de sección 09 es el punto de partida para
      calcular la fecha límite de la visita T3 (fin plazo + 3 días hábiles).
```

## Acceptance Checklist

- [ ] Confirmar si marcar "Hecho" en sección 09 genera alguna notificación o alerta automática, o es solo un registro visual.
- [ ] Confirmar si el BO puede modificar las medidas después de cerrar la investigación o quedan bloqueadas.
- [ ] Confirmar si existe algún campo de "observaciones" obligatorio cuando hay medidas también (o solo cuando no las hay).
- [ ] Confirmar si las medidas registradas por el Preventor durante la investigación también van a sección 09 o a sección 10.
