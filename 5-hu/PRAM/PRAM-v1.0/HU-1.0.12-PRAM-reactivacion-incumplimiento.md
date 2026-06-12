---
id: HU-1.0.12-PRAM-reactivacion-incumplimiento
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.12-PRAM — Reactivación del caso desde estado Incumplimiento

## Narrativa Principal

**Como** BO,
**quiero** reactivar un caso en estado Incumplimiento,
**para** asignar una nueva visita de verificación y continuar el seguimiento del programa con el empleador.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO reactiva un caso en Incumplimiento
**Dado que** el caso PRAM con NRO ROAM = "1355490/0" está en estado Incumplimiento,
**Cuando** el BO ejecuta la acción "Reactivar",
**Entonces**:
- El caso pasa al estado **Activo**
- El BO puede asignar una nueva visita de verificación (→ HU-1.0.7)

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta reactivar un caso que no está en Incumplimiento
**Dado que** el caso con NRO ROAM = "1355490/0" está en estado Activo,
**Cuando** el BO intenta ejecutar la acción "Reactivar",
**Entonces** el sistema no muestra la opción de reactivación — solo está disponible desde estado Incumplimiento.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: caso no en Incumplimiento → opción no disponible
- [x] Campo requerido nulo o vacío → ~~no aplica — la reactivación es una acción directa sin campos~~
- [x] Acción en estado inválido → cubierto: estado != Incumplimiento → acción no disponible
- [x] Registro modificado concurrentemente → ~~no aplica — la reactivación es atómica~~

## Datos y Reglas de Negocio

- La reactivación solo está disponible desde estado **Incumplimiento**.
- Al reactivar, el caso vuelve a **Activo** — el BO puede asignar una nueva visita.
- No hay límite explícito de reactivaciones por caso en la normativa (Res. 1392/2005).

## Lo que NO cubre esta HU

- La generación del PDF de incumplimiento antes de reactivar (→ HU-1.0.15) — son acciones independientes
- La asignación de la nueva visita después de reactivar (→ HU-1.0.7)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.10-PRAM-transicion-automatica-incumplimiento
    tipo: bloqueante
    motivo: >
      La reactivación solo es posible desde el estado Incumplimiento,
      que se origina en la transición automática de HU-1.0.10.
```

## Acceptance Checklist

- [ ] Verificar que el caso queda en estado Activo después de la reactivación
- [ ] Verificar que la opción "Reactivar" no aparece en casos con estado distinto a Incumplimiento
