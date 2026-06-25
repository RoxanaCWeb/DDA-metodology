---
id: HU-1.0.13-PRAM-visitas-adicionales-investigacion-t2
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.13-PRAM — Registro de visitas adicionales de investigación INVESTIGACIÓN PRAM adicional (T2)

## Narrativa Principal

**Como** BO,
**quiero** crear visitas adicionales de investigación INVESTIGACIÓN PRAM adicional (T2) durante el estado "en investigación" del PRAM,
**para** que el Preventor pueda documentar visitas complementarias al establecimiento sin las restricciones de plazo y cantidad que aplican a las visitas predefinidas.

## Contexto de Dominio

- **Tipo de visita en sistema:** INVESTIGACIÓN PRAM adicional
- **Visita INVESTIGACIÓN PRAM adicional (T2)**: Visita adicional de investigación. Se crea manualmente por el BO durante el estado "en investigación". Sin cantidad máxima ni plazo fijo — cada visita tiene fecha propia.
- A diferencia de INVESTIGACIÓN PRAM (T1) (plazo normativo automático) y T3-T6 (fechas calculadas al cerrar investigación), las visitas INVESTIGACIÓN PRAM adicional (T2) son discrecionales del BO.
- Documentos requeridos para INVESTIGACIÓN PRAM adicional (T2): Informe de Investigación, Acta/constancia de visita (firmante: Rep. trabajadores), Fotos/anexos.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO crea una visita INVESTIGACIÓN PRAM adicional (T2) y el preventor la completa
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"`,
**Cuando** el BO crea una visita INVESTIGACIÓN PRAM adicional (T2) con:
- `fecha_programada: "2026-06-25"`
- `motivo: "Segunda visita para verificar condiciones del sector de estampado adyacente al accidente"`
- `preventor_asignado: "Carlos López"`
**Entonces** el sistema crea la visita INVESTIGACIÓN PRAM adicional (T2) con `estado: "pendiente"`
Y la visita aparece en la ventanilla del Preventor "Carlos López" (HU-1.0.21)
Y registra en historial: `"Visita INVESTIGACIÓN PRAM adicional (T2) creada por {usuario_bo}. Fecha: 2026-06-25. Preventor: Carlos López."`

Luego, **Cuando** el Preventor "Carlos López" completa la visita INVESTIGACIÓN PRAM adicional (T2) el `"2026-06-25"` con `resultado: "Se identificó factor de riesgo adicional en prensa hidráulica PH-06, idéntica al mecanismo del accidente."`,
**Entonces** el sistema marca la visita INVESTIGACIÓN PRAM adicional (T2) como `estado: "completada"` con `fecha_completada: "2026-06-25"`
Y notifica al BO que la visita fue completada

#### Escenario: BO crea múltiples visitas INVESTIGACIÓN PRAM adicional (T2) en el mismo PRAM
**Dado que** el PRAM `"PRAM-2026-0045"` ya tiene una visita INVESTIGACIÓN PRAM adicional (T2) completada,
**Cuando** el BO crea una segunda INVESTIGACIÓN PRAM adicional (T2) con `fecha_programada: "2026-06-28"` y `motivo: "Visita con representante del sindicato"`,
**Entonces** el sistema crea la segunda visita INVESTIGACIÓN PRAM adicional (T2) sin restricciones (no hay límite de cantidad)
Y ambas visitas aparecen en el historial del PRAM

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta crear INVESTIGACIÓN PRAM adicional (T2) en PRAM que no está "en investigación"
**Dado que** existe el PRAM `"PRAM-2026-0045"` con `estado: "en_seguimiento"`,
**Cuando** el BO intenta crear una visita INVESTIGACIÓN PRAM adicional (T2),
**Entonces** el sistema no crea la visita y muestra: `"Las visitas INVESTIGACIÓN PRAM adicional (T2) solo pueden crearse mientras el PRAM está en estado 'en investigación'. Estado actual: en seguimiento."`

#### Escenario: BO intenta crear INVESTIGACIÓN PRAM adicional (T2) sin asignar preventor ni fecha
**Dado que** el BO accede al formulario de nueva visita INVESTIGACIÓN PRAM adicional (T2) para `"PRAM-2026-0045"`,
**Cuando** el BO intenta guardar sin completar `fecha_programada` ni `preventor_asignado`,
**Entonces** el sistema muestra: `"Debe indicar la fecha programada de la visita y el preventor asignado."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: T2 no disponible fuera del estado "en investigación"
- [x] Campo requerido nulo o vacío → cubierto: fecha y preventor son obligatorios
- [x] Acción en estado inválido → cubierto: solo disponible en "en_investigacion"
- [x] Registro modificado concurrentemente → ~~no aplica — la creación es una acción puntual del BO~~

## Datos y Reglas de Negocio

- Las visitas INVESTIGACIÓN PRAM adicional (T2) son discrecionales. No tienen cantidad máxima ni plazo normativo predefinido.
- El BO asigna la fecha y el preventor manualmente en cada visita INVESTIGACIÓN PRAM adicional (T2).
- Los documentos requeridos para INVESTIGACIÓN PRAM adicional (T2) son: Informe de Investigación, Acta/constancia de visita, Fotos/anexos.
- RN-15: el BO puede reasignar visitas INVESTIGACIÓN PRAM adicional (T2) entre preventores.

## Lo que NO cubre esta HU

- La primera visita de investigación INVESTIGACIÓN PRAM (T1) (plazo automático por región) → HU-1.0.12
- Las visitas de seguimiento SEGUIMIENTO PRAM (T3)-SEGUIMIENTO PRAM 12 MESES (T6) (fechas calculadas al cerrar investigación) → HU-1.0.14 a HU-1.0.17
- La carga de documentos PDF para INVESTIGACIÓN PRAM adicional (T2) → HU-1.0.23

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.4-PRAM-inicio-investigacion-asignacion-preventor
    tipo: bloqueante
    motivo: >
      El PRAM debe estar en "en_investigacion" para crear visitas T2.
  - id: HU-1.0.22-PRAM-preventor-registro-resultado-visita
    tipo: referencial
    motivo: >
      El preventor asignado completa el resultado de la T2 desde su ventanilla.
```

## Acceptance Checklist

- [ ] Confirmar si la visita T2 puede crearse también por el Preventor o solo por el BO.
- [ ] Confirmar si el motivo de la T2 es un campo libre o debe seleccionarse de una lista predefinida.
