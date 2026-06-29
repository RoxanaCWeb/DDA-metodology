---
id: HU-2.0.6-PRAM-medidas-correctivas-seccion-09-y-seguimiento-seccion-10
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.6-PRAM — Medidas correctivas (sección 09) y seguimiento de implementación (sección 10)

## Narrativa Principal

**Como** BO,
**quiero** registrar las medidas correctivas con presets de plazo estándar (30/60/90 días) en la sección 09 del formulario SRT y visualizar el seguimiento de su implementación en la sección 10,
**para** gestionar el cumplimiento de las medidas, que el sistema calcule automáticamente las fechas de las visitas T3 y T4, y mantener trazabilidad del avance de implementación.

## Contexto de Dominio

- **Sección 09 — Medidas correctivas:** Sección del formulario SRT donde el BO registra las medidas de control a implementar. Ya existe en ROAM pero sin presets de plazo. El **delta PRAM** es agregar presets de 30/60/90 días desde Fecha 0 como punto de partida para calcular `fecha_limite_medidas`. El BO puede ajustar esa fecha con un datepicker.
- **fecha_limite_medidas:** Fecha acordada hasta la cual el empleador debe implementar las medidas. Es la base de cálculo de T3 (fecha_limite + 3 días hábiles) y T4 (fecha_limite + 7 días).
- **Sección 10 — Seguimiento de la implementación:** Sección que ya existe en ROAM. Se habilita automáticamente cuando hay medidas registradas en sección 09. Permite registrar el estado de implementación de cada medida individual.
- **PD-03:** Los valores del dropdown "Resultado" en sección 10 están pendientes de confirmación con el cliente.

> **Nota:** Los datos de secciones 09 y 10 pueden venir parcialmente pre-cargados desde la actividad T1 completada por el preventor. El BO puede ver y editar esos datos en Tab Investigación.

## Criterios de Aceptación

### Happy Path

#### Escenario A: BO registra medidas con preset de 60 días
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"` y `fecha_0: "2026-06-18"`,
**Cuando** el BO selecciona el preset `60 días` y registra las medidas:
- `medida_1: { descripcion: "Instalar resguardo fijo en zona de cierre de prensa PH-04", responsable: "Jefe de mantenimiento" }`
- `medida_2: { descripcion: "Elaborar y difundir procedimiento escrito de retiro de piezas en prensas", responsable: "RRHH" }`

Y hace clic en "Guardar sección 09",
**Entonces** el sistema calcula `fecha_limite_medidas: "2026-08-17"` (Fecha 0 + 60 días)
Y guarda ambas medidas con `estado: "pendiente"`
Y habilita automáticamente la sección 10 en Tab Seguimiento
Y registra en historial: `"Sección 09 actualizada por {usuario_bo}. 2 medidas registradas. Fecha límite: 2026-08-17."`

---

#### Escenario B: BO ajusta la fecha con datepicker
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `fecha_0: "2026-06-18"` y el BO seleccionó preset `30 días` (fecha calculada: `"2026-07-18"`),
**Cuando** el BO ajusta la fecha con el datepicker a `"2026-07-25"` (acordada con el empleador),
**Entonces** el sistema guarda `fecha_limite_medidas: "2026-07-25"`
Y muestra indicación visual: `"Fecha ajustada manualmente. Fecha estándar 30 días: 2026-07-18. Fecha acordada: 2026-07-25."`
Y recalcula T3 y T4 sobre la nueva fecha

---

#### Escenario C: BO registra seguimiento en sección 10
**Dado que** el PRAM `"PRAM-2026-0045"` tiene medidas en sección 09 con `fecha_limite_medidas: "2026-08-17"`
Y la sección 10 está habilitada (visible en Tab Seguimiento),
**Cuando** el BO accede a la sección 10 y para la `medida_1` registra:
- `fecha_verificacion: "2026-08-10"`
- `resultado: "Implementada"` (valor del dropdown)
Y guarda,
**Entonces** el sistema guarda el seguimiento de `medida_1` con esos valores
Y registra en historial: `"Seguimiento sección 10 actualizado por {usuario_bo}. Medida 'Instalar resguardo fijo...' → Implementada (2026-08-10)."`

---

#### Escenario D: BO registra "Sin medidas" con observaciones
**Dado que** el PRAM `"PRAM-2026-0046"` tiene `estado: "en_investigacion"` y el accidente fue de tipo administrativo,
**Cuando** el BO selecciona la opción `"Sin medidas técnicas"` en sección 09
Y completa `observaciones (sección 11): "El accidente ocurrió por falla en el sistema de protección colectiva ya desmontado. No se identificaron condiciones de trabajo modificables en planta. Derivado a sector legal."`,
**Entonces** el sistema guarda sección 09 con `medidas: []` y `sin_medidas: true`
Y no calcula `fecha_limite_medidas` (no hay plazo de ejecución)
Y la sección 10 permanece deshabilitada (sin medidas, no hay seguimiento)
Y no se generarán visitas T3 ni T4 al cerrar investigación

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta guardar sección 09 sin medidas y sin observaciones
**Dado que** el PRAM `"PRAM-2026-0047"` tiene `estado: "en_investigacion"`,
**Cuando** el BO hace clic en "Guardar sección 09" con `medidas: []` y `observaciones: ""`,
**Entonces** el sistema no guarda
Y muestra: `"Debe registrar medidas correctivas o, si no corresponden, indicar el motivo en el campo de observaciones (sección 11)."`

---

#### Escenario: fecha_limite_medidas anterior a Fecha 0
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `fecha_0: "2026-06-18"`,
**Cuando** el BO usa el datepicker para seleccionar `fecha_limite_medidas: "2026-06-10"`,
**Entonces** el sistema no acepta la fecha y muestra: `"La fecha límite de implementación no puede ser anterior a la Fecha 0 (2026-06-18)."`

---

#### Escenario: fecha_limite_medidas ya pasó al momento de registrar
**Dado que** la fecha actual es `"2026-09-01"` y el PRAM `"PRAM-2026-0040"` tiene `fecha_0: "2026-06-01"`,
**Cuando** el BO selecciona con datepicker `fecha_limite_medidas: "2026-08-25"` (ya pasada),
**Entonces** el sistema acepta la fecha pero muestra advertencia: `"La fecha límite seleccionada (2026-08-25) ya pasó. Las visitas T3 y T4 quedarán vencidas inmediatamente. ¿Confirmar?"`
Y si el BO confirma, guarda la fecha y crea T3/T4 como vencidas

---

#### Escenario: BO modifica medidas después de que T3/T4 ya fueron creadas
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `estado: "en_seguimiento"` y ya existen visitas T3 y T4 creadas,
**Cuando** el BO intenta editar `fecha_limite_medidas` en sección 09,
**Entonces** el sistema muestra advertencia: `"Modificar la fecha límite de medidas recalculará las fechas de las visitas T3 y T4. Las visitas ya completadas no se modificarán. ¿Confirmar?"`
Y si el BO confirma, actualiza las visitas T3/T4 pendientes con las nuevas fechas

---

#### Escenario: Sección 10 sin medidas en sección 09
**Dado que** el PRAM `"PRAM-2026-0048"` tiene `sin_medidas: true` en sección 09,
**Cuando** el BO accede a Tab Seguimiento,
**Entonces** la sección 10 aparece como deshabilitada con nota: `"La sección 10 se habilita cuando hay medidas registradas en sección 09."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: sección 09 solo editable en estado "en_investigacion" o "en_seguimiento" (si se permite modificar)
- [x] Campo requerido nulo o vacío → cubierto: sin medidas + sin observaciones → error
- [x] Acción en estado inválido → ~~sección 09 se puede editar durante "en_investigacion"; en "en_seguimiento" solo con advertencia~~
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos usuarios editando sección 09 simultáneamente. Confirmar manejo.

## Datos y Reglas de Negocio

- **RN-05:** Las medidas correctivas no son obligatorias. Sin medidas → observaciones (sección 11) obligatorio.
- Presets disponibles: 30, 60, 90 días desde Fecha 0. El BO puede ajustar con datepicker.
- `fecha_limite_medidas` no puede ser anterior a Fecha 0.
- `fecha_limite_medidas` es la base de cálculo de:
  - T3: fecha_limite + 3 días hábiles
  - T4: fecha_limite + 7 días (solo si hay establecimientos similares)
- Sin medidas en sección 09: sección 10 permanece deshabilitada.
- Sección 10: los campos son dropdown "medida" (vinculado a sección 09) + fecha_prevista + fecha_verificacion + resultado.
- **PD-03:** Los valores del dropdown "Resultado" en sección 10 están pendientes de confirmación con el cliente. Valores sugeridos: Implementada / Parcialmente implementada / No implementada / En proceso. **Confirmar antes del desarrollo.**

## Lo que NO cubre esta HU

- Árbol de causas y FPA (que va antes que sección 09 en el formulario) → HU-2.0.5
- Replicación de medidas en establecimientos similares → HU-2.0.11
- Visitas de verificación T3 y T4 → HU-2.0.9
- Cierre de investigación (que valida sección 09 + árbol) → HU-2.0.3
- Ausencia de firma del representante (sección 12) → HU-2.0.7

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.5-PRAM-arbol-de-causas-y-fpa
    tipo: referencial
    motivo: >
      El árbol de causas y FPA se completa antes de las medidas correctivas.
      El FPA determina si habrá establecimientos similares que recibirán
      las medidas replicadas de sección 09.
  - id: HU-2.0.3-PRAM-ciclo-inicio-cierre-investigacion
    tipo: referencial
    motivo: >
      Al cerrar la investigación se valida sección 09 y se calculan
      las fechas de T3 y T4 en base a fecha_limite_medidas.
  - id: HU-2.0.9-PRAM-visitas-verificacion-t3-t4
    tipo: referencial
    motivo: >
      fecha_limite_medidas de sección 09 es el punto de referencia
      para calcular automáticamente las fechas de T3 y T4.
  - id: HU-1.0.9-PRAM-medidas-correctivas-seccion-09
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza HU-1.0.9 (v1.0) agregando los presets y
      fusionando con HU-1.0.10 (sección 10).
```

## Acceptance Checklist

- [ ] **PD-03:** Confirmar valores exactos del dropdown "Resultado" en sección 10 con el cliente antes del desarrollo.
- [ ] Confirmar si el BO puede modificar medidas de sección 09 después de cerrar la investigación (estado "en_seguimiento").
- [ ] Confirmar si las medidas en sección 09 pueden marcarse como "Hecho" con un checkbox independiente de la sección 10, o solo se registra el seguimiento en sección 10.
- [ ] Confirmar si existe un campo "fecha_prevista" en sección 10 que el BO puede modificar, o la fecha prevista es la fecha_limite_medidas de sección 09.
