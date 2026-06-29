---
id: HU-2.0.8-PRAM-visitas-investigacion-t1-t2
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.8-PRAM — Visitas de investigación: T1 con fecha calculada y T2 adicionales

## Narrativa Principal

**Como** BO,
**quiero** que la primera visita de investigación (T1) se cree automáticamente con su fecha límite calculada desde la Fecha 0 al iniciar la investigación, y poder crear visitas adicionales de investigación (T2) manualmente cuando el proceso lo requiere,
**para** gestionar el ciclo de investigación PRAM dentro de los plazos normativos sin tener que calcular fechas manualmente.

## Contexto de Dominio

- **T1 — INVESTIGACIÓN PRAM:** Primera visita presencial al lugar del accidente. Se crea automáticamente al iniciar la investigación. La fecha límite se calcula según la provincia del establecimiento (campo de sección 04 del formulario SRT). Si el campo Provincia no está completado al momento de iniciar, se usa el plazo más conservador (7 días).
- **T2 — INVESTIGACIÓN PRAM adicional:** Visita de investigación complementaria, creada manualmente por el BO cuando la investigación requiere más de una visita. El tipo T2 no existe actualmente en el dropdown de ROAM — debe agregarse.
- **RN-04:** T1: Provincia CABA/GBA = Fecha 0 + 72 horas; resto del país = Fecha 0 + 7 días.
- **RN-16:** El preventor ve solo las visitas que tiene asignadas. No ve las de otros preventores.
- **RN-17:** El preventor no puede cambiar el estado del PRAM ni de ninguna entidad que no sea su visita.

## Criterios de Aceptación

### Happy Path

#### Escenario A: T1 creada automáticamente — establecimiento en GBA
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "pendiente"`, `fecha_0: "2026-06-18"` y el sección 04 campo Provincia = `"Buenos Aires (GBA)"`,
**Cuando** el BO cambia el estado a `"En investigación"` y asigna `preventor: "Martinez, Carlos"`,
**Entonces** el sistema crea automáticamente la visita T1:
- `tipo: "INVESTIGACIÓN PRAM"`
- `fecha_limite: "2026-06-19 09:30"` (Fecha 0 + 72 horas)
- `preventor: "Martinez, Carlos"`
- `estado_visita: "Pendiente"`

Y la visita T1 aparece en Tab Visitas del siniestro
Y la visita T1 aparece en la ventanilla del preventor Martinez
Y registra en historial: `"Visita T1 creada automáticamente. Fecha límite: 2026-06-19 09:30. Preventor: Martinez, Carlos."`

---

#### Escenario B: T1 creada automáticamente — establecimiento en Mendoza
**Dado que** el PRAM `"PRAM-2026-0046"` tiene `fecha_0: "2026-06-18"` y Provincia = `"Mendoza"`,
**Cuando** el BO inicia la investigación,
**Entonces** el sistema crea T1 con `fecha_limite: "2026-06-25"` (Fecha 0 + 7 días)

---

#### Escenario C: T1 con Provincia no completada — usa plazo conservador
**Dado que** el PRAM `"PRAM-2026-0047"` tiene `fecha_0: "2026-06-18"` y la sección 04 campo Provincia no fue completado aún,
**Cuando** el BO inicia la investigación,
**Entonces** el sistema crea T1 con `fecha_limite: "2026-06-25"` (Fecha 0 + 7 días, plazo más conservador)
Y agrega nota en la visita: `"Fecha calculada con plazo estándar de 7 días. Actualizar cuando se complete el campo Provincia en sección 04."`

---

#### Escenario D: BO crea visita T2 adicional manualmente
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `estado: "en_investigacion"` y la T1 fue completada pero se requiere una visita adicional,
**Cuando** el BO hace clic en `"+ Nueva Visita"` en Tab Visitas
Y selecciona `tipo: "INVESTIGACIÓN PRAM adicional"` (T2) en el dropdown
Y asigna `preventor: "Lopez, Ana"`
Y establece `fecha: "2026-06-27"`,
**Entonces** el sistema crea la visita T2 con esos datos y `estado_visita: "Pendiente"`
Y la visita aparece en Tab Visitas del PRAM
Y aparece en la ventanilla de la preventora Lopez

---

#### Escenario E: Múltiples T2 para el mismo PRAM
**Dado que** el PRAM `"PRAM-2026-0045"` ya tiene una T2 creada,
**Cuando** el BO crea una segunda visita T2,
**Entonces** el sistema crea una segunda instancia T2 independiente (T2a, T2b o numeración secuencial)
Y ambas T2 aparecen en Tab Visitas como registros separados

---

#### Escenario F: T1 crea actividad en la ventanilla del preventor
**Dado que** la visita T1 fue creada automáticamente para el PRAM `"PRAM-2026-0045"` con `preventor: "Martinez, Carlos"`,
**Cuando** Martinez accede a su ventanilla de actividades,
**Entonces** ve la actividad: `"Completar formulario de investigación — PRAM-2026-0045 — Planta Sur"`
Y al abrir la actividad, el sistema muestra el formulario de investigación (secciones 01-10 del formulario SRT)
Y el formulario puede tener datos pre-cargados si el BO ya completó alguna sección en Tab Investigación
Y NOT ve las visitas asignadas a otros preventores

---

#### Escenario G: Datos del preventor se pre-populan en Tab Investigación del BO
**Dado que** el preventor Martinez completó el formulario de investigación desde su ventanilla para la T1 del PRAM `"PRAM-2026-0045"` (árbol de causas, medidas correctivas, datos del empleado),
**Cuando** el BO accede al Tab Investigación del PRAM `"PRAM-2026-0045"`,
**Entonces** los campos completados por el preventor aparecen pre-cargados en el Tab Investigación
Y el BO puede ver y editar esos datos
Y el BO recibe notificación: `"El preventor Martinez completó el formulario de investigación de T1 el {fecha}."`
Y el historial registra: `"Formulario de investigación T1 completado por preventor Martinez, Carlos."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta crear T1 manualmente (la T1 ya existe automática)
**Dado que** el PRAM `"PRAM-2026-0045"` ya tiene una visita T1 creada automáticamente,
**Cuando** el BO hace clic en `"+ Nueva Visita"` y selecciona tipo `"INVESTIGACIÓN PRAM"` (T1),
**Entonces** el sistema muestra advertencia: `"La visita T1 fue creada automáticamente el 2026-06-18. Solo puede haber una visita T1 por PRAM. ¿Deseas crear una visita T2 (INVESTIGACIÓN PRAM adicional) en su lugar?"`
Y si el BO acepta, el dropdown cambia a T2
Y si el BO cancela, no se crea ninguna visita

---

#### Escenario: BO crea T2 sin fecha
**Dado que** el BO está creando una visita T2 y no ingresó fecha,
**Cuando** hace clic en "Confirmar",
**Entonces** el sistema no crea la visita y muestra: `"La fecha de la visita es obligatoria."`

---

#### Escenario: Fecha de T2 anterior a Fecha 0
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `fecha_0: "2026-06-18"`,
**Cuando** el BO crea T2 con `fecha: "2026-06-15"` (anterior a Fecha 0),
**Entonces** el sistema muestra advertencia: `"La fecha de la visita (2026-06-15) es anterior a la Fecha 0 del accidente (2026-06-18). ¿Confirmar?"`
Y si el BO confirma, crea la visita con esa fecha

---

#### Escenario: Preventor no asignado a una visita no puede verla
**Dado que** el PRAM `"PRAM-2026-0045"` tiene T1 asignada a "Martinez, Carlos",
**Cuando** la preventora `"Lopez, Ana"` accede a su ventanilla,
**Entonces** Lopez NO ve la T1 del PRAM `"PRAM-2026-0045"` (no es su visita)
Y Lopez solo ve sus visitas propias asignadas

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: T1 se crea al iniciar investigación (estado "en_investigacion"). En estado "pendiente" no existe T1.
- [x] Campo requerido nulo o vacío → cubierto: T2 sin fecha → error de validación
- [x] Acción en estado inválido → cubierto: T1 única por PRAM → advertencia si BO intenta crear T1 duplicada
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO reasignando preventor mientras preventor registra resultado de visita.

## Datos y Reglas de Negocio

- **RN-04:** Plazo T1: CABA/GBA = Fecha 0 + 72 horas; resto del país = Fecha 0 + 7 días.
- **RN-16:** El preventor ve solo sus visitas asignadas.
- **RN-17:** El preventor no puede cambiar estado del PRAM.
- Solo puede haber una visita T1 por PRAM.
- Pueden existir múltiples visitas T2 para un mismo PRAM.
- T1 se crea automáticamente al iniciar la investigación. T2 se crea manualmente.
- El tipo "INVESTIGACIÓN PRAM adicional" (T2) debe agregarse al dropdown de tipos de visita en ROAM.
- Si Provincia no está completada al crear T1, se usa el plazo de 7 días (más conservador) con nota.

## Lo que NO cubre esta HU

- Visitas de verificación post-medidas T3 y T4 → HU-2.0.9
- Visitas de seguimiento T5 y T6 → HU-2.0.10
- Flujo del preventor al completar el formulario de investigación desde T1 (ventanilla de actividades, tipos de formulario por visita) → HU-2.0.12
- Subida de PDFs a una visita → HU-2.0.13
- Inicio de investigación (transición de estado) → HU-2.0.3

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.3-PRAM-ciclo-inicio-cierre-investigacion
    tipo: bloqueante
    motivo: >
      La visita T1 se crea automáticamente cuando HU-2.0.3 transiciona
      el estado a "En investigación". Sin esa transición, no hay T1.
  - id: HU-2.0.12-PRAM-ventanilla-preventor
    tipo: referencial
    motivo: >
      Las visitas T1 y T2 creadas aquí son las que el preventor ve
      y gestiona desde su ventanilla (HU-2.0.12).
  - id: HU-1.0.12-PRAM-visita-investigacion-t1
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza HU-1.0.12 y HU-1.0.13 de v1.0, fusionando
      T1 automática y T2 manual en una sola HU.
```

## Acceptance Checklist

- [ ] Confirmar si el tipo "INVESTIGACIÓN PRAM adicional" (T2) existe o debe crearse en la tabla de tipos de visita de ROAM.
- [ ] Confirmar si la recalculación de fecha de T1 es automática cuando el BO completa el campo Provincia en sección 04 después de iniciar la investigación.
- [ ] Confirmar si el BO puede reasignar el preventor de una T1 ya creada (y si el preventor original pierde acceso a esa visita).
- [ ] Confirmar si hay restricción de fecha máxima para T2 (ej: no puede ser posterior al cierre de investigación).
