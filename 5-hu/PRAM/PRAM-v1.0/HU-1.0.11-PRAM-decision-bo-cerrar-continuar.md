---
id: HU-1.0.11-PRAM-decision-bo-cerrar-continuar
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.11-PRAM — Decisión del BO post-visita: Cerrar o Continuar

## Narrativa Principal

**Como** BO,
**quiero** decidir si cierro el caso o continúo el ciclo después de que el Preventor reporta cumplimiento total en todas las medidas,
**para** gestionar el avance del programa según el estado real de cada caso.

## Contexto de Dominio

- Esta decisión solo está disponible cuando el resultado de la visita es **Cumplimiento total** (todas las medidas = Sí).
- **Cerrar**: el empleador implementó todas las medidas, el caso se cierra definitivamente. Genera PDF.
- **Continuar**: hay visitas de verificación pendientes (6 meses, 12 meses) — el caso vuelve a Activo para la próxima asignación.
- **Estado Cerrado**: estado terminal — el caso no puede reabrirse.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO decide Cerrar el caso con cumplimiento confirmado
**Dado que** el caso NRO ROAM = "1355490/0" está en estado En proceso y el Preventor confirmó cumplimiento total en la última visita,
**Cuando** el BO selecciona la acción "Cerrar",
**Entonces**:
- El caso pasa al estado **Cerrado** (terminal)
- El sistema genera el PDF del caso (→ HU-1.0.14)
- El caso desaparece de la bandeja de casos activos del BO

#### Escenario: BO decide Continuar el ciclo
**Dado que** el caso NRO ROAM = "1355490/0" está En proceso con cumplimiento total reportado pero hay visitas pendientes,
**Cuando** el BO selecciona la acción "Continuar",
**Entonces**:
- El caso vuelve al estado **Activo**
- El BO puede asignar la siguiente visita pendiente (→ HU-1.0.7)

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta Cerrar o Continuar desde un caso que no está En proceso
**Dado que** el caso NRO ROAM = "1355490/0" está en estado Activo (sin visita en curso),
**Cuando** el BO intenta ejecutar las acciones "Cerrar" o "Continuar",
**Entonces** el sistema no muestra esas opciones — solo están disponibles cuando el caso está En proceso con resultado = Cumplimiento total.

#### Escenario: BO intenta tomar decisión sobre un caso en Incumplimiento
**Dado que** el caso está en estado Incumplimiento (resultado con al menos un No),
**Cuando** el BO accede al caso,
**Entonces** las opciones disponibles son "Generar PDF de incumplimiento" y "Reactivar" — no aparecen "Cerrar" ni "Continuar".

#### Escenario: BO intenta reabrir un caso Cerrado
**Dado que** el caso NRO ROAM = "1355490/0" está en estado Cerrado,
**Cuando** el BO intenta ejecutar cualquier acción de edición o reapertura,
**Entonces** el sistema no permite ninguna acción — el estado Cerrado es terminal.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: caso no En proceso con cumplimiento → opciones no disponibles
- [x] Campo requerido nulo o vacío → ~~no aplica — la decisión es un botón, no un campo~~
- [x] Acción en estado inválido → cubierto: caso Cerrado → no hay acciones disponibles
- [x] Registro modificado concurrentemente → ⚠️ pendiente: [SUGERENCIA] si dos BOs intentan tomar la decisión simultáneamente sobre el mismo caso, solo uno debe poder confirmar.

## Datos y Reglas de Negocio

- Las acciones "Cerrar" y "Continuar" solo están disponibles cuando:
  - El caso está en estado **En proceso**
  - El resultado de la última visita es **Cumplimiento total** (todas las medidas = Sí)
- Al **Cerrar**: el estado pasa a Cerrado (terminal) y se genera el PDF del caso.
- Al **Continuar**: el estado vuelve a Activo para asignar la siguiente visita.
- El estado **Cerrado** es terminal — no puede reabrirse.

## Lo que NO cubre esta HU

- La generación del PDF del caso (→ HU-1.0.14-PRAM-generacion-pdf-caso) — se dispara al cerrar
- La transición automática a Incumplimiento cuando el resultado tiene algún No (→ HU-1.0.10)
- La reactivación desde Incumplimiento (→ HU-1.0.12)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.9-PRAM-carga-resultado-visita
    tipo: bloqueante
    motivo: >
      La decisión Cerrar/Continuar solo está disponible después de que
      el Preventor confirmó cumplimiento total en la visita. Sin el
      resultado de la visita no hay decisión que tomar.
```

## Acceptance Checklist

- [ ] Verificar que "Cerrar" y "Continuar" solo aparecen cuando el resultado de la visita es Cumplimiento total
- [ ] Verificar que el estado Cerrado es terminal (ninguna acción disponible)
- [ ] Verificar que "Continuar" devuelve el caso a Activo correctamente
- [ ] Resolver [SUGERENCIA]: manejo de decisión concurrente por dos BOs
