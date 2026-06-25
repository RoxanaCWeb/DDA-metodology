---
id: HU-1.0.5-PRAM-cierre-investigacion-transicion-seguimiento
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.5-PRAM — Cierre de investigación y transición a "en seguimiento"

## Narrativa Principal

**Como** BO,
**quiero** cerrar formalmente la investigación de un PRAM,
**para** que el sistema transite a "en seguimiento" y calcule automáticamente las fechas de todas las visitas de verificación.

## Contexto de Dominio

- **Estado "en seguimiento"**: Investigación cerrada. El ciclo de visitas de verificación está activo (T3, T4, T5, T6).
- Al cerrar la investigación el sistema crea automáticamente las visitas T3 (post-medidas), T4 (localizaciones similares — si corresponde), T5 (6 meses) y T6 (12 meses).

## Criterios de Aceptación

### Happy Path

#### Escenario: BO cierra investigación con medidas correctivas registradas
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"`
Y el formulario SRT secciones 01-09 está completo
Y hay medidas correctivas registradas en sección 09 con `fecha_plazo_acordado: "2026-07-18"`,
**Cuando** el BO confirma el cierre de la investigación,
**Entonces** el PRAM pasa a `estado: "en_seguimiento"`
Y el sistema crea automáticamente:
- Visita T3: `fecha_limite: "2026-07-18" + 3 días hábiles`
- Visita T4: `fecha_limite: "2026-07-18" + 7 días` (solo si hay establecimientos similares registrados)
- Visita T5: `fecha_desde: fecha_0 + 6 meses - 15 días` / `fecha_hasta: fecha_0 + 6 meses + 15 días`
- Visita T6: `fecha_desde: fecha_0 + 12 meses - 15 días` / `fecha_hasta: fecha_0 + 12 meses + 15 días`
Y registra en historial: `"Investigación cerrada por {usuario_bo}. Visitas T3/T4/T5/T6 programadas."`

#### Escenario: BO cierra investigación sin medidas correctivas (solo observaciones)
**Dado que** existe el PRAM `"PRAM-2026-0046"` con `estado: "en_investigacion"`
Y la sección 09 tiene `medidas: []` y `observaciones: "Accidente de carácter administrativo, sin recomendaciones técnicas"`
**Cuando** el BO confirma el cierre,
**Entonces** el PRAM pasa a `estado: "en_seguimiento"`
Y el sistema crea visitas T5 y T6 (no crea T3 ni T4 porque no hay fecha de plazo acordado)

> 💡 [SUGERENCIA] — Cuando no hay medidas correctivas no se generan T3 ni T4 (no hay plazo de ejecución de medidas). Confirmar si este es el comportamiento esperado.

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta cerrar investigación con sección 09 incompleta (ni medidas ni observaciones)
**Dado que** existe el PRAM `"PRAM-2026-0047"` con `estado: "en_investigacion"`
Y la sección 09 tiene `medidas: []` y `observaciones: ""`,
**Cuando** el BO intenta cerrar la investigación,
**Entonces** el sistema no realiza la transición
Y muestra: `"Para cerrar la investigación debe registrar medidas correctivas o, si no corresponden, completar el campo de observaciones (sección 09)."`

#### Escenario: BO intenta cerrar investigación en PRAM que no está "en investigación"
**Dado que** existe el PRAM `"PRAM-2026-0045"` con `estado: "en_seguimiento"`,
**Cuando** el BO intenta cerrar la investigación,
**Entonces** el sistema no realiza la acción
Y muestra: `"No es posible cerrar la investigación. El PRAM se encuentra en estado: en seguimiento."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto por escenario "estado inválido"
- [x] Campo requerido nulo o vacío → cubierto por escenario "sección 09 incompleta"
- [x] Acción en estado inválido → cubierto
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos BO cerrando el mismo PRAM simultáneamente. Confirmar manejo.

## Datos y Reglas de Negocio

- **RN-05**: Si no hay medidas, el campo de observaciones es obligatorio para poder cerrar.
- **RN-10**: Las fechas de visita se calculan automáticamente y son parametrizables.
- **RN-11**: T5 y T6 exponen `fecha_desde` y `fecha_hasta` (ventana ±15 días).
- La visita T4 solo se crea si hay establecimientos similares registrados (HU-1.0.18).

## Lo que NO cubre esta HU

- El llenado del formulario SRT → HU-1.0.8, HU-1.0.9, HU-1.0.10
- El registro de establecimientos similares → HU-1.0.18
- La gestión y ejecución de las visitas creadas → HU-1.0.14, HU-1.0.15, HU-1.0.16, HU-1.0.17
- El egreso del PRAM → HU-1.0.6

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.4-PRAM-inicio-investigacion-asignacion-preventor
    tipo: bloqueante
    motivo: >
      El PRAM debe estar en "en investigación" para poder cerrarlo.
      HU-1.0.4 es quien produce ese estado.
  - id: HU-1.0.9-PRAM-medidas-correctivas-seccion-09
    tipo: referencial
    motivo: >
      La fecha del plazo acordado de las medidas (sección 09) es el punto de
      partida para calcular las fechas de T3 y T4.
```

## Acceptance Checklist

- [ ] Confirmar comportamiento cuando no hay medidas: ¿se crean T3 y T4? (ver [SUGERENCIA])
- [ ] Confirmar si se requiere validación mínima del formulario SRT (secciones 01-08) antes de permitir el cierre.
