---
id: HU-1.0.34-PRAM-cancelacion-siniestro
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-25
origin: PRD-Pram-v1.0
---

# HU-1.0.34-PRAM — Cancelación de siniestro PRAM

## Narrativa Principal

**Como** BO,
**quiero** cancelar un PRAM indicando el motivo correspondiente,
**para** dar de baja un programa activado incorrectamente, liberando el siniestro del ciclo PRAM sin posibilidad de reactivación.

## Contexto de Dominio

- **Cancelación de siniestro PRAM**: Acción irreversible que da de baja un PRAM. Solo disponible mientras el PRAM no ha egresado. No se puede reactivar un PRAM cancelado.
- **Motivos de cancelación**: Los motivos disponibles en el sistema son:
  - Siniestro duplicado
  - Error en la carga de datos
  - No corresponde a ART
- La cancelación no elimina el registro — el PRAM queda con estado `cancelado` en historial.
- La cancelación genera trazabilidad en el historial del PRAM con el motivo y el usuario que ejecutó la acción.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO cancela un PRAM por duplicado
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0048"` con `estado: "activado"`
Y el BO detecta que el siniestro `SAS-2026-00110` ya tiene un PRAM activo `"PRAM-2026-0047"`,
**Cuando** el BO selecciona la acción "Cancelar PRAM" en `"PRAM-2026-0048"`
Y selecciona motivo: `"Siniestro duplicado"`
Y confirma la cancelación,
**Entonces** el sistema cambia el estado del PRAM a `estado: "cancelado"`
Y registra en historial: `"PRAM cancelado por {usuario_bo} el 2026-06-25. Motivo: Siniestro duplicado."`
Y el PRAM `"PRAM-2026-0048"` ya no aparece en la grilla de PRAMs activos
Y el PRAM queda disponible en el historial de cancelados

#### Escenario: BO cancela un PRAM por error en la carga de datos
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0050"` con `estado: "en_investigacion"`
Y el BO detecta que el siniestro fue cargado con datos incorrectos (trabajador o empleador equivocados),
**Cuando** el BO selecciona la acción "Cancelar PRAM"
Y selecciona motivo: `"Error en la carga de datos"`
Y confirma la cancelación,
**Entonces** el sistema cambia el estado a `estado: "cancelado"`
Y registra en historial: `"PRAM cancelado por {usuario_bo} el 2026-06-25. Motivo: Error en la carga de datos."`

#### Escenario: BO cancela un PRAM por no correspondencia con la ART
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0051"` activado automáticamente desde SAS
Y el BO verifica que el siniestro no corresponde a la ART (empleador de otra aseguradora),
**Cuando** el BO selecciona motivo: `"No corresponde a ART"`
Y confirma la cancelación,
**Entonces** el sistema cancela el PRAM con el motivo registrado

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta cancelar sin seleccionar motivo
**Dado que** el BO abre el formulario de cancelación de `"PRAM-2026-0048"`,
**Cuando** el BO intenta confirmar sin seleccionar un motivo,
**Entonces** el sistema no procede y muestra: `"Debe seleccionar un motivo de cancelación para continuar."`

#### Escenario: Sistema solicita confirmación explícita antes de cancelar
**Dado que** el BO seleccionó motivo y hace clic en "Confirmar cancelación",
**Cuando** el sistema recibe la acción,
**Entonces** el sistema muestra un diálogo de confirmación: `"¿Confirmar la cancelación de PRAM-2026-0048? Esta acción es irreversible y no se podrá reactivar el programa."`
Y el BO debe confirmar una segunda vez para ejecutar la cancelación

#### Escenario: BO intenta cancelar un PRAM en estado "egreso"
**Dado que** existe el PRAM `"PRAM-2026-0030"` con `estado: "egreso"`,
**Cuando** el BO intenta acceder a la acción "Cancelar PRAM",
**Entonces** el sistema no muestra la opción de cancelación (el PRAM ya tiene estado terminal)

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: PRAM en "egreso" no puede cancelarse
- [x] Campo requerido nulo → cubierto: motivo obligatorio para proceder
- [x] Acción irreversible → cubierto: confirmación en dos pasos
- [x] Trazabilidad → cubierto: historial registra usuario, fecha y motivo

## Datos y Reglas de Negocio

- La cancelación es **irreversible**. Un PRAM cancelado no puede reactivarse.
- La cancelación está disponible en todos los estados previos al egreso: `activado`, `en_investigacion`, `en_seguimiento`.
- Motivos disponibles (selección obligatoria):
  1. Siniestro duplicado
  2. Error en la carga de datos
  3. No corresponde a ART
- La acción requiere confirmación explícita en dos pasos (primero "Cancelar PRAM" → luego "Confirmar").
- El historial del PRAM cancelado permanece accesible en vista de historial.

## Lo que NO cubre esta HU

- El egreso normativo del PRAM → HU-1.0.6
- El egreso anticipado → HU-1.0.7
- La activación manual de un PRAM (si fuera necesaria luego de error) → requiere un nuevo PRAM sobre el siniestro correcto

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.33-PRAM-grilla-activos-filtros-navegacion
    tipo: referencial
    motivo: >
      La acción de cancelación se ejecuta desde el detalle del PRAM,
      accedido via la grilla de PRAMs activos (HU-1.0.33).
  - id: HU-1.0.1-PRAM-activacion-automatica-desde-sas
    tipo: referencial
    motivo: >
      Los PRAMs activados automáticamente por error de sync o duplicados
      son el caso de uso principal para la cancelación.
```

## Acceptance Checklist

- [ ] Confirmar si la cancelación debe notificar a alguien (BO supervisor, SRT) o es solo registro interno.
- [ ] Confirmar si los motivos son fijos o configurables en tabla de parámetros.
- [ ] Confirmar si un PRAM cancelado puede volver a activarse sobre el mismo siniestro (nuevo PRAM) o queda bloqueado.
- [ ] Confirmar si hay restricción de rol para cancelar (solo BO supervisor o cualquier BO).
