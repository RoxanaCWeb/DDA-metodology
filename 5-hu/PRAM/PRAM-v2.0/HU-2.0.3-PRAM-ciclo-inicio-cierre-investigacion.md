---
id: HU-2.0.3-PRAM-ciclo-inicio-cierre-investigacion
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.3-PRAM — Ciclo PRAM: inicio de investigación y cierre a En seguimiento

## Narrativa Principal

**Como** BO,
**quiero** iniciar la investigación de un PRAM asignando un preventor y cerrarlo formalmente cuando la investigación esté completa,
**para** controlar las transiciones de estado Pendiente → En investigación → En seguimiento y habilitar la creación automática de visitas de seguimiento.

## Contexto de Dominio

- **Estado Pendiente:** PRAM creado automáticamente desde SAS. Aún no gestionado.
- **Estado En investigación:** El BO inició la gestión, asignó un preventor y el formulario SRT está habilitado para edición.
- **Estado En seguimiento:** Investigación cerrada. El sistema creó automáticamente las visitas T3-T6.
- **Fecha 0:** Fecha de ocurrencia del accidente. Base de cálculo de todos los plazos.
- **RN-04:** Plazo visita T1 depende del campo Provincia (sección 04 del formulario): CABA/GBA = 72hs; resto del país = 7 días.
- **RN-06:** El formulario SRT admite guardado parcial. La validación de campos requeridos ocurre solo al intentar cerrar.

## Criterios de Aceptación

### Happy Path

#### Escenario A: BO inicia la investigación y el sistema crea la visita T1
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con:
- `estado: "Pendiente"`
- `fecha_0: "2026-06-20"`
Y el formulario SRT sección 04 ya tiene `provincia: "Santa Fe"` (resto del país),
**Cuando** el BO selecciona preventor `"García, Juan"` y hace clic en "Iniciar investigación",
**Entonces** el sistema cambia `estado` a `"En investigación"`
Y registra `preventor_asignado: "García, Juan"` y `fecha_inicio_investigacion: {fecha_actual}`
Y crea automáticamente la visita T1 con:
- `tipo: "INVESTIGACIÓN PRAM"`
- `preventor: "García, Juan"`
- `fecha_limite: "2026-06-27"` (fecha_0 + 7 días — provincia fuera de CABA/GBA)
- `estado_visita: "Pendiente"`
Y registra en historial: `"Investigación iniciada por {usuario_bo}. Preventor asignado: García, Juan. Visita T1 creada con fecha límite 2026-06-27."`

#### Escenario B: Plazo T1 de 72hs para CABA/GBA
**Dado que** existe el PRAM `"PRAM-2026-0046"` con `fecha_0: "2026-06-25T09:00"`
Y el formulario SRT sección 04 tiene `provincia: "Buenos Aires (CABA)"`,
**Cuando** el BO inicia la investigación,
**Entonces** el sistema crea visita T1 con `fecha_limite: "2026-06-28T09:00"` (fecha_0 + 72 horas)

#### Escenario C: Plazo T1 calculado con provincia aún no completada
**Dado que** existe el PRAM `"PRAM-2026-0047"` con `fecha_0: "2026-06-25"`
Y el formulario SRT aún no tiene campo Provincia completado en sección 04,
**Cuando** el BO inicia la investigación,
**Entonces** el sistema crea visita T1 usando el plazo más conservador: `fecha_limite: "2026-07-02"` (fecha_0 + 7 días)
Y muestra mensaje informativo: `"Provincia no completada — se usó el plazo de 7 días. La fecha límite de T1 se actualizará si se completa el campo Provincia (sección 04) con CABA o GBA."`

#### Escenario D: BO cierra la investigación y el sistema crea visitas de seguimiento
**Dado que** existe `"PRAM-2026-0045"` con `estado: "En investigación"`
Y el árbol de causas tiene al menos una causa raíz registrada
Y la sección 09 tiene 2 medidas con `fecha_limite_medidas: "2026-08-20"`
Y la sección 12 tiene al menos un responsable del informe
Y `FPA.replica_en_similares: false`
Y `fecha_0: "2026-06-25"`,
**Cuando** el BO hace clic en "Cerrar investigación" y confirma,
**Entonces** el sistema cambia `estado` a `"En seguimiento"`
Y crea automáticamente las visitas:
- T3: `fecha_limite: "2026-08-25"` (fecha_limite_medidas + 3 días hábiles = 2026-08-20 + 3 días)
- T5: `fecha_desde: "2026-12-07"` / `fecha_hasta: "2027-01-06"` (fecha_0 + 6 meses ±15 días)
- T6: `fecha_desde: "2027-06-10"` / `fecha_hasta: "2027-07-10"` (fecha_0 + 12 meses ±15 días)
Y NO crea T4 (porque `FPA.replica_en_similares: false`)
Y registra en historial: `"Investigación cerrada por {usuario_bo}. Visitas creadas: T3 (2026-08-25), T5, T6."`

#### Escenario E: Con establecimientos similares — N+1 visitas T5 y T6
**Dado que** existe `"PRAM-2026-0050"` con `FPA.replica_en_similares: true`
Y hay 2 establecimientos similares registrados en Tab Seguimiento
Y se cierran los prerrequisitos de cierre,
**Cuando** el BO cierra la investigación,
**Entonces** el sistema crea:
- 1 visita T3 (establecimiento principal)
- 3 visitas T5 (1 principal + 2 similares) — cada una con ventana ±15 días desde Fecha 0 + 6 meses
- 3 visitas T6 (1 principal + 2 similares)
- T4 fue creada cuando se registraron los similares (HU-2.0.11)

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta iniciar investigación sin asignar preventor
**Dado que** existe `"PRAM-2026-0048"` con `estado: "Pendiente"`,
**Cuando** el BO hace clic en "Iniciar investigación" sin seleccionar preventor,
**Entonces** el sistema no ejecuta la transición y muestra: `"Debe asignar un preventor antes de iniciar la investigación."`

#### Escenario: BO intenta cerrar investigación sin árbol de causas
**Dado que** existe `"PRAM-2026-0045"` con `estado: "En investigación"` y el árbol de causas está vacío,
**Cuando** el BO hace clic en "Cerrar investigación",
**Entonces** el sistema muestra: `"No es posible cerrar la investigación. Prerrequisito incompleto: Árbol de causas — debe registrarse al menos una causa raíz."`
Y el estado permanece en `"En investigación"`

#### Escenario: BO intenta cerrar investigación sin medidas y sin observaciones
**Dado que** existe `"PRAM-2026-0045"` con sección 09 vacía (`medidas: []`) y sección 11 vacía (`observaciones: ""`),
**Cuando** el BO hace clic en "Cerrar investigación",
**Entonces** el sistema muestra: `"No es posible cerrar la investigación. Prerrequisito incompleto: Debe registrar medidas correctivas o completar el campo de observaciones (sección 09/11)."`

#### Escenario: BO intenta cerrar investigación sin responsable en sección 12
**Dado que** existe `"PRAM-2026-0049"` con árbol de causas completo, medidas completas y sección 12 vacía (`responsables: []`),
**Cuando** el BO hace clic en "Cerrar investigación",
**Entonces** el sistema muestra: `"No es posible cerrar la investigación. Prerrequisito incompleto: Debe registrar al menos un responsable del informe (sección 12)."`

#### Escenario: Múltiples prerrequisitos incompletos al intentar cerrar
**Dado que** `"PRAM-2026-0051"` tiene árbol de causas vacío, sección 09 vacía, sección 11 vacía y sección 12 vacía,
**Cuando** el BO hace clic en "Cerrar investigación",
**Entonces** el sistema muestra todos los prerrequisitos incompletos en una lista:
- `"Árbol de causas: debe registrarse al menos una causa raíz"`
- `"Sección 09/11: debe registrar medidas o completar observaciones"`
- `"Sección 12: debe registrar al menos un responsable"`

#### Escenario: BO intenta iniciar investigación en PRAM ya en investigación
**Dado que** existe `"PRAM-2026-0045"` con `estado: "En investigación"`,
**Cuando** el BO intenta hacer clic en "Iniciar investigación",
**Entonces** el sistema no muestra la opción de iniciar (el botón no está disponible en ese estado)

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: sin preventor bloquea inicio; árbol/medidas/responsable bloquean cierre
- [x] Campo requerido nulo o vacío → cubierto en escenarios de error al cerrar
- [x] Acción en estado inválido → cubierto: "Iniciar investigación" no disponible si ya está en investigación
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO A cierra investigación mientras BO B está editando el formulario

## Datos y Reglas de Negocio

- **RN-04:** Plazo T1: Provincia CABA/GBA → Fecha 0 + 72hs. Resto del país → Fecha 0 + 7 días. Si provincia no completada → usar 7 días (más conservador).
- **RN-05:** Medidas no obligatorias. Sin medidas → observaciones (sección 11) obligatorio.
- **RN-06:** Formulario SRT admite guardado parcial. Validación de campos requeridos solo al cerrar investigación.
- **RN-07:** T5 y T6 tienen ventana ±15 días (fecha_desde / fecha_hasta).
- **RN-08:** Con N similares → T5 y T6 generan N+1 instancias.
- **RN-09:** T3 se crea solo si hay medidas en sección 09. T4 se crea al registrar similares (no al cerrar investigación).
- Solo el BO puede ejecutar las transiciones de estado. El Preventor no tiene permiso.

## Lo que NO cubre esta HU

- Completar el formulario SRT (secciones 01-08) → funcionalidad existente en ROAM
- Árbol de causas y FPA → HU-2.0.5
- Medidas correctivas (sección 09) con presets → HU-2.0.6
- Establecimientos similares (que generan T4) → HU-2.0.11
- Detalle de cada tipo de visita (T1-T6) → HU-2.0.8, HU-2.0.9, HU-2.0.10
- Egreso del PRAM (transición a Cerrado) → HU-2.0.4

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.2-PRAM-activacion-automatica-desde-sas
    tipo: bloqueante
    motivo: >
      El PRAM debe existir en estado "Pendiente" para poder
      iniciar la investigación. Es creado por la activación automática.
  - id: HU-2.0.5-PRAM-arbol-causas-fpa
    tipo: referencial
    motivo: >
      El árbol de causas es un prerrequisito para cerrar la investigación.
      Se desarrolla en HU-2.0.5 dentro del mismo Tab Investigación.
  - id: HU-2.0.6-PRAM-medidas-correctivas-seguimiento
    tipo: referencial
    motivo: >
      Las medidas de sección 09 y la fecha_limite_medidas
      son base de cálculo para la fecha de la visita T3.
  - id: HU-2.0.11-PRAM-establecimientos-similares
    tipo: referencial
    motivo: >
      Los establecimientos similares determinan si se crean T4
      y cuántas instancias de T5/T6 se generan (N+1).
  - id: HU-1.0.4-PRAM-inicio-investigacion-asignacion-preventor
    tipo: reemplaza
    motivo: >
      Esta HU fusiona HU-1.0.4 (inicio investigación) y
      HU-1.0.5 (cierre investigación) de v1.0.
```

## Acceptance Checklist

- [ ] Confirmar si la actualización del campo Provincia (sección 04) después de crear la visita T1 recalcula automáticamente la fecha límite de T1 o queda con la fecha original.
- [ ] Confirmar si T3 se crea al cerrar la investigación o al registrar las medidas (el PRD dice al cerrar, pero la fecha_limite_medidas debe existir antes).
- [ ] Confirmar el cálculo exacto de "3 días hábiles" para T3: ¿incluye feriados nacionales? ¿hay un calendario de feriados en el sistema?
- [ ] Confirmar si el BO puede reabrir una investigación ya cerrada (retroactividad) o si el cierre es irreversible.
- [ ] Confirmar si la creación de visitas automáticas al cerrar puede ser editada por el BO (cambiar fechas generadas) o son fijas.
