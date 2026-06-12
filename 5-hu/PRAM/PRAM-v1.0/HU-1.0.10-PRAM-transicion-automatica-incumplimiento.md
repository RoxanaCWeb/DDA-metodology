---
id: HU-1.0.10-PRAM-transicion-automatica-incumplimiento
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.10-PRAM — Transición automática a estado Incumplimiento

## Narrativa Principal

**Como** Sistema,
**quiero** cambiar automáticamente el estado del caso a Incumplimiento cuando el Preventor reporta incumplimiento en al menos una medida,
**para** alertar al BO sin demora y que pueda actuar dentro de los plazos regulatorios.

## Contexto de Dominio

- **Estado Incumplimiento**: indica que el empleador no cumplió con al menos una medida correctiva en la visita más reciente. El BO debe generar el PDF de incumplimiento para notificar a SRT/ATL y puede reactivar el caso.
- La transición a Incumplimiento es **automática** — no requiere acción del BO.

## Criterios de Aceptación

### Happy Path

#### Escenario: Sistema transiciona a Incumplimiento al confirmar resultado con al menos un No
**Dado que** el Preventor "Juan García" confirmó el resultado de la visita del caso NRO ROAM = "1355490/0" con al menos una medida con Cumplimiento = No,
**Cuando** el sistema procesa el resultado confirmado,
**Entonces**:
- El caso pasa al estado **Incumplimiento**
- El caso aparece en la bandeja del BO con un indicador de alerta visible
- El BO recibe una notificación por el sistema de alertas de SIMP

#### Escenario: Caso en Incumplimiento es visible en la bandeja del BO con alerta
**Dado que** el caso NRO ROAM = "1355490/0" pasó a estado Incumplimiento,
**Cuando** el BO accede a su bandeja,
**Entonces** el caso aparece con estado = "Incumplimiento" y con un indicador visual de alerta diferenciado del resto de los estados.

---

### Escenarios de Error / Edge Cases

#### Escenario: Resultado de la visita es Cumplimiento total — no hay transición a Incumplimiento
**Dado que** el Preventor confirmó el resultado con TODAS las medidas con Cumplimiento = Sí,
**Cuando** el sistema procesa el resultado,
**Entonces** el caso NO transiciona a Incumplimiento — queda en estado En proceso hasta que el BO decida Cerrar o Continuar.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → ~~no aplica — esta HU es disparada por el sistema al procesar el resultado de la visita~~
- [x] Campo requerido nulo o vacío → ~~no aplica — el resultado ya fue validado en HU-1.0.9 antes de llegar aquí~~
- [x] Acción en estado inválido → cubierto: resultado con todas Sí → no transiciona a Incumplimiento
- [x] Registro modificado concurrentemente → ~~no aplica — la transición es atómica al confirmar el resultado~~

## Datos y Reglas de Negocio

- La transición a Incumplimiento ocurre automáticamente cuando el resultado confirmado de la visita tiene al menos una medida con Cumplimiento = No. `[SUGERENCIA]`
- El sistema usa el mecanismo de notificaciones ya desarrollado en SIMP — solo requiere parametrización.
- Desde Incumplimiento, el BO puede:
  1. Generar el PDF de incumplimiento para SRT/ATL (→ HU-1.0.15)
  2. Reactivar el caso → vuelve a Activo (→ HU-1.0.12)

## Lo que NO cubre esta HU

- La generación del PDF de incumplimiento (→ HU-1.0.15-PRAM-pdf-incumplimiento-srt-atl)
- La reactivación del caso desde Incumplimiento (→ HU-1.0.12-PRAM-reactivacion-incumplimiento)
- El contenido de la notificación al BO (cubierto por el sistema de notificaciones de SIMP)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.9-PRAM-carga-resultado-visita
    tipo: bloqueante
    motivo: >
      La transición a Incumplimiento se dispara cuando el Preventor
      confirma el resultado de la visita con al menos una medida No.
      Sin HU-1.0.9 no hay evento que active esta lógica.
```

## Acceptance Checklist

- [ ] Verificar que la transición a Incumplimiento es automática (sin acción del BO)
- [ ] Verificar que el caso aparece en la bandeja con indicador de alerta diferenciado
- [ ] Verificar que el BO recibe la notificación por el sistema de alertas de SIMP
- [ ] Resolver [SUGERENCIA]: confirmar regla — ¿"al menos una No" o regla diferente?
