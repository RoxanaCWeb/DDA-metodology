---
id: HU-1.0.10-PRAM-seccion-10-seguimiento-implementacion
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.10-PRAM — Completar sección 10 — seguimiento de implementación de medidas

## Narrativa Principal

**Como** BO o Preventor,
**quiero** completar la sección 10 del formulario SRT registrando, por cada medida de la sección 09, si fue implementada, la fecha real de verificación y los efectos observados (o las razones de no aplicación),
**para** dar cumplimiento normativo al seguimiento de implementación de medidas y mantener trazabilidad auditada del estado de cada medida.

## Contexto de Dominio

- **Relación con sección 09**: La sección 09 tiene un checkbox "Hecho" por medida para verificación rápida. La sección 10 es el seguimiento detallado: fecha real de implementación, evidencia y evaluación de efectividad. Ambas son independientes — completar una no modifica la otra.
- **Sección 10**: "Seguimiento de implementación de medidas". Deshabilitada en ROAM; se habilita en este módulo.
- Por cada medida registrada en sección 09, la sección 10 permite registrar:
  - `implementada`: sí / no
  - `fecha_verificacion_real`: fecha en que se verificó el estado de la medida
  - `efectos_observados`: si implementada=true — qué efectos concretos se observaron
  - `razones_no_aplicacion`: si implementada=false — por qué no se aplicó
- Esta sección es el núcleo del seguimiento del PRAM. Corresponde a la Planilla III del Árbol de Causas.

> ⚠️ **PD-03**: Los campos de la sección 10 son una propuesta del equipo de análisis basada en la Planilla III del Árbol de Causas. Pendiente de validación con el cliente antes del inicio de HU-10. Sin validación, existe riesgo normativo ante una auditoría SRT.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO registra sección 10 — medida implementada con efectos observados
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"` o `"en_seguimiento"`
Y la sección 09 tiene 2 medidas:
- `medida_id: "M-001"` — `"Instalar protector en prensa PH-04"` — `plazo: "2026-08-17"`
- `medida_id: "M-002"` — `"Capacitar operarios en procedimiento de retiro de piezas"` — `plazo: "2026-08-17"`
**Cuando** el BO accede a la sección 10 y para `"M-001"` registra:
`implementada: true`, `fecha_verificacion_real: "2026-08-15"`, `efectos_observados: "Se instaló protector de zona peligrosa tipo barrera física en prensa PH-04. Se verificó que todos los operarios del turno conocen el dispositivo y el procedimiento de bloqueo."`
**Entonces** el sistema guarda el registro de `M-001` en sección 10
Y muestra el estado de la medida como `"Implementada — verificada el 2026-08-15"`
Y registra en historial: `"Sección 10 actualizada para medida M-001 por {usuario_bo}."`

#### Escenario: Preventor registra sección 10 durante una visita — medida no implementada
**Dado que** el Preventor `"Ana García"` está completando la visita T3 de `"PRAM-2026-0045"`
Y debe registrar el estado de implementación de `"M-002"` en sección 10,
**Cuando** el Preventor registra: `implementada: false`, `fecha_verificacion_real: "2026-08-20"`, `razones_no_aplicacion: "La capacitación estaba programada para el 2026-08-19 pero fue suspendida por el empleador. Se reprogramó para el 2026-09-05."`,
**Entonces** el sistema guarda `M-002` con `estado: "no_implementada"`
Y activa alerta al BO: `"La medida M-002 de PRAM-2026-0045 no fue implementada. Verificar si aplica notificación a SRT."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta guardar medida marcada como "no implementada" sin razones
**Dado que** el BO accede a la sección 10 de `"PRAM-2026-0045"`,
**Cuando** el BO registra `M-001` con `implementada: false` y `razones_no_aplicacion: ""`,
**Entonces** el sistema no guarda y muestra: `"Debe completar el campo 'Razones de no aplicación' cuando una medida no fue implementada."`

#### Escenario: BO intenta acceder a sección 10 en un PRAM sin medidas en sección 09
**Dado que** el PRAM `"PRAM-2026-0046"` tiene sección 09 con `sin_medidas: true` y `medidas: []`,
**Cuando** el BO intenta acceder a la sección 10,
**Entonces** el sistema muestra: `"La sección 10 no está disponible porque no se registraron medidas correctivas en la sección 09."`

#### Escenario: BO intenta registrar fecha_verificacion_real anterior a fecha_0
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `fecha_0: "2026-06-18"`,
**Cuando** el BO intenta registrar `fecha_verificacion_real: "2026-06-10"`,
**Entonces** el sistema rechaza la fecha y muestra: `"La fecha de verificación no puede ser anterior a la Fecha 0 (2026-06-18)."`

#### Escenario: BO intenta acceder a sección 10 en PRAM en estado "activado"
**Dado que** el PRAM `"PRAM-2026-0049"` tiene `estado: "activado"`,
**Cuando** el BO intenta acceder a la sección 10,
**Entonces** el sistema muestra la sección en modo solo lectura
Y muestra: `"La sección 10 estará disponible para edición una vez iniciada la investigación (HU-1.0.4)."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: no accesible sin medidas en sección 09
- [x] Campo requerido nulo o vacío → cubierto: razones requeridas si implementada=false
- [x] Acción en estado inválido → cubierto: sección 10 bloqueada si el PRAM está en "activado"
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO y Preventor actualizando la misma medida en sección 10 simultáneamente

## Datos y Reglas de Negocio

> ⚠️ **PD-03 — Pendiente validación con cliente**: Los siguientes campos de la sección 10 son propuesta del equipo de análisis, basada en la Planilla III del Árbol de Causas. No bloquean el desarrollo pero sí la certificación normativa. Validar con el cliente antes de iniciar desarrollo de esta HU.
>
> Campos propuestos por medida:
> - `implementada`: boolean (sí/no)
> - `fecha_verificacion_real`: date
> - `efectos_observados`: texto libre (requerido si implementada=true)
> - `razones_no_aplicacion`: texto libre (requerido si implementada=false)

- La sección 10 es editable en estados `en_investigacion` y `en_seguimiento`. En estados `activado` y `egreso` es solo lectura.
- La sección 10 existe una vez por medida registrada en sección 09.
- Puede completarse tanto por el BO de forma independiente como por el Preventor durante las visitas.
- Una medida no implementada debe generar una verificación de si aplica notificación a SRT.

## Lo que NO cubre esta HU

- El registro de medidas correctivas (sección 09) → HU-1.0.9
- Las visitas de verificación que constatan el estado de las medidas en terreno → HU-1.0.14, HU-1.0.16, HU-1.0.17
- La generación del PDF de incumplimiento a SRT cuando una medida no está implementada → HU-1.0.28
- La firma del representante de trabajadores (sección 12) → HU-1.0.11

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.9-PRAM-medidas-correctivas-seccion-09
    tipo: bloqueante
    motivo: >
      La sección 10 es un seguimiento de las medidas definidas en sección 09.
      Sin medidas en sección 09, la sección 10 no tiene contenido.
  - id: HU-1.0.14-PRAM-verificacion-post-medidas-t3
    tipo: referencial
    motivo: >
      Durante la visita T3, el preventor puede actualizar sección 10
      con el estado real de implementación verificado en terreno.
```

## Acceptance Checklist

- [ ] **Resolver PD-03**: validar con el cliente los campos exactos de la sección 10 antes de iniciar el desarrollo. Sin esta validación, existe riesgo de incumplimiento normativo en auditoría SRT.
- [ ] Confirmar si la sección 10 puede completarse solo durante las visitas o también de forma independiente por el BO.
- [ ] Confirmar si una medida "no implementada" debe generar automáticamente el flujo de notificación a SRT o solo una alerta para el BO.
