---
id: HU-1.0.6-PRAM-generacion-automatica-visitas
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.6-PRAM — Generación automática de las 3 visitas con fechas calculadas

## Narrativa Principal

**Como** Sistema,
**quiero** generar automáticamente las 3 visitas de verificación con sus fechas calculadas en el momento en que el caso pasa a estado Activo,
**para** que los hitos regulatorios queden preestablecidos desde la apertura y el BO tenga visibilidad completa del calendario del caso.

## Contexto de Dominio

- **Hito**: punto de control con plazo regulatorio dentro del ciclo PRAM (Res. SRT 1392/2005).
- **Visita inicial**: primera verificación de las medidas correctivas — 3 días después del vencimiento del plazo de las medidas.
- **Verificación 6 meses**: segunda verificación — 6 meses desde la Fecha de Ocurrencia del accidente (±15 días de tolerancia).
- **Verificación 12 meses**: tercera verificación — 12 meses desde la Fecha de Ocurrencia (±15 días de tolerancia).
- **Fecha de Ocurrencia**: fecha del accidente mortal, pre-cargada de SAS.

## Criterios de Aceptación

### Happy Path

#### Escenario: Sistema genera las 3 visitas al confirmar la apertura del caso
**Dado que** el caso PRAM con NRO ROAM = "1355490/0" acaba de transicionar a estado Activo con:
- Fecha de Ocurrencia del accidente = "2026-03-01"
- Medida 1: Fecha de ejecución = "2026-04-01"
- Medida 2: Fecha de ejecución = "2026-04-15"

**Cuando** el sistema procesa la transición Pendiente → Activo,
**Entonces** se crean automáticamente 3 visitas asociadas al caso:

| Visita | Tipo | Fecha calculada | Observación |
|--------|------|-----------------|-------------|
| 1 | Visita inicial | 2026-04-18 | MAX(Fecha Ejec.) + 3 días: MAX("2026-04-01", "2026-04-15") + 3 = "2026-04-18" |
| 2 | Verificación 6 meses | 2026-09-01 | Fecha Ocurrencia + 6 meses (±15 días) |
| 3 | Verificación 12 meses | 2027-03-01 | Fecha Ocurrencia + 12 meses (±15 días) |

Cada visita tiene estado = **Pendiente** (sin preventor asignado aún).

> 💡 [SUGERENCIA] — Fecha Visita Inicial = MAX(Fecha de Ejecución de todas las medidas) + 3 días calendario. Confirmar si es correcto o si "plazo de las medidas correctivas" refiere a otro campo.

#### Escenario: Las visitas aparecen en la sección de visitas del detalle del caso
**Dado que** se generaron las 3 visitas automáticamente,
**Cuando** el BO consulta el detalle del caso,
**Entonces** la sección de visitas muestra las 3 visitas con su tipo, fecha calculada y estado Pendiente.

---

### Escenarios de Error / Edge Cases

#### Escenario: Una visita calculada cae en el pasado
**Dado que** la Fecha de Ocurrencia es muy anterior a la fecha de apertura del caso en SIMP,
**Cuando** el sistema calcula la fecha de la Visita inicial y el resultado cae antes de la fecha actual,
**Entonces**:
> 💡 [SUGERENCIA] — el sistema crea la visita con la fecha calculada (aunque sea pasada) y genera una alerta al BO indicando que la visita está vencida. Confirmar si este escenario es posible y cómo debe manejarse.

#### Escenario: Solo hay una medida correctiva
**Dado que** el caso fue abierto con una sola medida con Fecha de ejecución = "2026-05-10",
**Cuando** el sistema calcula la fecha de la Visita inicial,
**Entonces** la fecha = "2026-05-13" (MAX de una sola fecha + 3 días) y las otras 2 visitas se calculan normalmente desde Fecha de Ocurrencia.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → ~~no aplica — esta HU es disparada por el sistema al confirmar apertura~~
- [x] Campo requerido nulo o vacío → ⚠️ pendiente: si Fecha de Ocurrencia llega nula de SAS → la generación no puede calcularse para verificaciones de 6 y 12 meses
- [x] Acción en estado inválido → ~~no aplica — las visitas solo se generan una vez al pasar a Activo~~
- [x] Registro modificado concurrentemente → ~~no aplica — la generación es parte de la transición atómica a Activo~~

## Datos y Reglas de Negocio

**Cálculo de fechas (Res. SRT 1392/2005):**
- **Visita inicial**: MAX(Fecha de Ejecución de todas las medidas) + 3 días `[SUGERENCIA]`
- **Verificación 6 meses**: Fecha de Ocurrencia + 6 meses (ventana de ±15 días)
- **Verificación 12 meses**: Fecha de Ocurrencia + 12 meses (ventana de ±15 días)

Las fechas son fijas por normativa — no son configurables por el BO.

## Lo que NO cubre esta HU

- La asignación de visitas a preventores (→ HU-1.0.7-PRAM-asignacion-visita-preventor)
- Las alertas de vencimiento de cada visita (→ HU-1.0.13-PRAM-alertas-vencimiento-visita)
- La modificación de fechas de visita por el BO (fuera de alcance v1 — fechas son regulatorias)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.5-PRAM-carga-medidas-correctivas
    tipo: bloqueante
    motivo: >
      La generación de visitas se dispara cuando el caso pasa a Activo,
      lo cual ocurre al confirmar la apertura con las medidas cargadas.
      Se necesitan las Fechas de Ejecución de las medidas para calcular
      la fecha de la Visita inicial.
```

## Acceptance Checklist

- [ ] Verificar que siempre se crean exactamente 3 visitas al pasar a Activo
- [ ] Verificar que las fechas se calculan correctamente con los ejemplos del Escenario 1
- [ ] Resolver [SUGERENCIA]: confirmar fórmula de Fecha Visita Inicial
- [ ] Resolver [SUGERENCIA]: manejo de visita calculada en el pasado
- [ ] Verificar que las visitas creadas tienen estado Pendiente (sin preventor asignado)
