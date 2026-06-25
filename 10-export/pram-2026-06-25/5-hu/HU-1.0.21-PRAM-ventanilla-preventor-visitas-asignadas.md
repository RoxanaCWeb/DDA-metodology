---
id: HU-1.0.21-PRAM-ventanilla-preventor-visitas-asignadas
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.21-PRAM — Vista de visitas asignadas al preventor (pendientes + historial)

## Narrativa Principal

**Como** Preventor,
**quiero** ver en mi ventanilla todas mis visitas pendientes con su estado de urgencia y mi historial de visitas completadas,
**para** organizar mi trabajo y saber qué visitas debo completar y en qué plazos.

## Contexto de Dominio

- **Ventanilla del preventor**: Vista exclusiva del Preventor donde ve solo las visitas que le están asignadas.
- **RN-13**: El Preventor solo ve sus visitas asignadas — no las de otros preventores.
- **RN-14**: El Preventor no puede cambiar el estado del PRAM; solo registra resultados de visitas.
- Las visitas se ordenan por urgencia: vencidas primero (rojo), luego próximas a vencer (amarillo), luego resto.
- El Preventor puede ver el historial de visitas completadas.

## Criterios de Aceptación

### Happy Path

#### Escenario: Preventor ve su panel de visitas pendientes
**Dado que** el Preventor `"Ana García"` inicia sesión en su ventanilla
Y tiene asignadas las siguientes visitas:
- T1 de PRAM-2026-0045 (Est. Principal), `fecha_limite: "2026-06-20"` (hoy es 2026-06-19, faltan 1 día)
- T3 de PRAM-2026-0040 (Est. Principal), `fecha_limite: "2026-07-05"` (faltan 16 días)
- T5 de PRAM-2026-0038 (Est. Principal), `fecha_desde: "2026-12-03"`, `fecha_hasta: "2027-01-02"` (aún no iniciada)
**Cuando** "Ana García" accede a la pantalla principal de su ventanilla,
**Entonces** el sistema muestra:

**Visitas pendientes:**
| Tipo | PRAM | Establecimiento | Plazo | Estado |
|------|------|----------------|-------|--------|
| T1 | PRAM-2026-0045 | Est. Principal | 2026-06-20 | 🔴 Urgente (1 día) |
| T3 | PRAM-2026-0040 | Est. Principal | 2026-07-05 | 🟡 Próxima |
| T5 | PRAM-2026-0038 | Est. Principal | 01/12/2026 – 02/01/2027 | ⬜ Futura |

Y puede hacer clic en cualquier visita para acceder al detalle y completarla

#### Escenario: Preventor ve su historial
**Dado que** "Ana García" completó 5 visitas en los últimos 90 días,
**Cuando** selecciona la pestaña "Historial",
**Entonces** el sistema muestra las visitas completadas con: PRAM, tipo, establecimiento, fecha completada, resultado (cumplimiento / incumplimiento)

---

### Escenarios de Error / Edge Cases

#### Escenario: Preventor sin visitas asignadas
**Dado que** el Preventor `"Carlos López"` no tiene visitas pendientes,
**Cuando** "Carlos López" accede a su ventanilla,
**Entonces** el sistema muestra: `"No tenés visitas pendientes en este momento."`

#### Escenario: Preventor con visita vencida
**Dado que** la T3 de PRAM-2026-0039 tenía `fecha_limite: "2026-07-01"` y hoy es `"2026-07-02"` (vencida),
**Cuando** "Ana García" accede a su ventanilla,
**Entonces** la visita T3 aparece con estado `"🔴 VENCIDA (desde 2026-07-01)"` al principio de la lista

#### Escenario: Preventor intenta ver visitas de otro preventor
**Dado que** el Preventor "Carlos López" tiene id `preventor_id: "P-002"`,
**Cuando** "Carlos López" accede a la ventanilla,
**Entonces** el sistema muestra SOLO las visitas con `preventor_asignado: "P-002"` (RN-13)
Y no muestra visitas de "Ana García" ni de ningún otro preventor

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → ~~no aplica — la ventanilla siempre está disponible para el Preventor~~
- [x] Campo requerido nulo o vacío → ~~no aplica — es una vista de solo lectura~~
- [x] Acción en estado inválido → cubierto: preventor sin visitas ve pantalla vacía
- [x] Registro modificado concurrentemente → ~~no aplica — es una vista de lectura~~

## Datos y Reglas de Negocio

- **RN-13**: El Preventor solo ve sus visitas asignadas.
- **RN-14**: El Preventor no puede cambiar el estado del PRAM.
- Las visitas devueltas por el BO (HU-1.0.27) aparecen con estado `"Devuelta — requiere completar"`.
- Las visitas vencidas se mantienen visibles en el panel (no se eliminan de pendientes).

## Lo que NO cubre esta HU

- La ejecución/completado de una visita → HU-1.0.22
- La carga de documentos → HU-1.0.23
- La reasignación de visitas (acción del BO) → RN-15
- La devolución de visitas por el BO → HU-1.0.27

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.12-PRAM-primera-visita-investigacion-t1
    tipo: referencial
    motivo: >
      Las visitas T1-T6 creadas por las HUs de visitas son las que el
      preventor ve en su ventanilla.
  - id: HU-1.0.27-PRAM-devolucion-visita-preventor
    tipo: referencial
    motivo: >
      Las visitas devueltas por el BO aparecen en la ventanilla del
      preventor con estado especial.
```

## Acceptance Checklist

- [ ] Confirmar el criterio de colores para el indicador de urgencia — ¿cuántos días antes del vencimiento activa el amarillo?
- [ ] Confirmar si el historial muestra solo las últimas N visitas o todas (con paginación).
- [ ] Confirmar si el preventor puede filtrar sus visitas por PRAM o tipo de visita.
