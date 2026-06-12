---
id: HU-1.0.4-PRAM-desestimacion-caso
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.4-PRAM — Desestimación del caso con motivo obligatorio

## Narrativa Principal

**Como** BO,
**quiero** desestimar un caso PRAM con un motivo obligatorio,
**para** descartar siniestros que no correspondan al programa y cerrar el caso definitivamente.

## Contexto de Dominio

- **Estado Desestimado**: estado terminal — el caso no puede reabrirse una vez desestimado.
- **Motivo de desestimación**: campo obligatorio de texto libre que justifica por qué el caso no aplica al programa PRAM.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO desestima un caso Pendiente con motivo
**Dado que** el caso PRAM con NRO ROAM = "1355490/0" está en estado Pendiente,
**Cuando** el BO selecciona la acción "Desestimar" e ingresa el motivo = "El trabajador no estaba en relación de dependencia al momento del accidente",
**Entonces**:
- El caso pasa al estado **Desestimado**
- El motivo queda registrado y visible en el detalle del caso
- El caso desaparece de la bandeja de casos activos del BO
> 💡 [SUGERENCIA] — El caso desestimado debería poder consultarse desde un filtro "Desestimados" en la bandeja. Confirmar si se requiere o si queda fuera del alcance v1.

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta desestimar sin ingresar motivo
**Dado que** el caso con NRO ROAM = "1355490/0" está en estado Pendiente,
**Cuando** el BO selecciona "Desestimar" y deja el campo motivo vacío (""),
**Entonces** el sistema muestra un error: el motivo es obligatorio y no procesa la desestimación.

#### Escenario: BO intenta desestimar un caso en estado Activo
**Dado que** el caso con NRO ROAM = "1355490/0" está en estado Activo,
**Cuando** el BO intenta ejecutar la acción "Desestimar",
**Entonces** el sistema no muestra la opción de desestimación — solo está disponible desde estado Pendiente.

#### Escenario: BO intenta reabrir un caso Desestimado
**Dado que** el caso con NRO ROAM = "1355490/0" está en estado Desestimado,
**Cuando** el BO intenta ejecutar cualquier acción de edición o reapertura sobre el caso,
**Entonces** el sistema no permite ninguna acción — el estado Desestimado es terminal.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: caso no en estado Pendiente → desestimación no disponible
- [x] Campo requerido nulo o vacío → cubierto: motivo vacío → error de validación
- [x] Acción en estado inválido → cubierto: caso en Activo o Desestimado → acción no disponible
- [x] Registro modificado concurrentemente → ~~no aplica en este caso — la desestimación es una acción atómica~~

## Datos y Reglas de Negocio

- La acción "Desestimar" solo está disponible desde estado **Pendiente**.
- El campo motivo es de texto libre y es **obligatorio** — no puede guardarse vacío.
- El estado Desestimado es **terminal** — no puede reabrirse por ningún actor.

## Lo que NO cubre esta HU

- La apertura del caso (→ HU-1.0.3-PRAM-apertura-investigacion-arbol-causas)
- La reactivación desde Incumplimiento (→ HU-1.0.12-PRAM-reactivacion-incumplimiento) — ese flujo es distinto y aplica a otro estado
- El cierre del caso con cumplimiento (→ HU-1.0.11-PRAM-decision-bo-cerrar-continuar)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.2-PRAM-bandeja-bo-visualizacion-casos
    tipo: bloqueante
    motivo: >
      El BO ejecuta la desestimación desde el detalle del caso,
      al que accede a través de la bandeja.
```

## Acceptance Checklist

- [ ] Verificar que el estado Desestimado no permite ninguna acción posterior
- [ ] Verificar que el motivo queda registrado en el detalle del caso
- [ ] Confirmar si los casos desestimados son consultables desde la bandeja con filtro específico
