---
id: HU-1.0.9-PRAM-carga-resultado-visita
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.9-PRAM — Carga del resultado de visita por medida correctiva

## Narrativa Principal

**Como** Preventor,
**quiero** registrar el resultado de cada medida correctiva durante mi visita (cumplimiento, fecha efectiva, evidencia y seguimiento),
**para** que el BO pueda tomar las decisiones correspondientes sobre el estado del caso.

## Contexto de Dominio

- **Cumplimiento por medida**: cada medida tiene su propio resultado: Sí (implementada) o No (no implementada).
- **Seguimiento**: campo de texto libre por medida donde el Preventor registra observaciones sobre el estado de la implementación.
- **Evidencia**: adjunto por medida (foto, documento) que respalda el resultado.

## Criterios de Aceptación

### Happy Path

#### Escenario: Preventor registra todas las medidas con cumplimiento Sí
**Dado que** el Preventor "Juan García" está en el formulario de resultado de la Visita inicial del caso NRO ROAM = "1355490/0" con 2 medidas,
**Cuando** completa los campos de cada medida:
- Medida 1: Cumplimiento = Sí, Fecha de cumplimiento efectiva = "2026-04-10", Evidencia = foto_medida1.jpg, Seguimiento = "EPP entregado y en uso"
- Medida 2: Cumplimiento = Sí, Fecha de cumplimiento efectiva = "2026-04-12", Evidencia = null, Seguimiento = "Señalización instalada"

y confirma el resultado,
**Entonces**:
- La visita queda con estado = **Realizada** y resultado = Cumplimiento
- El BO recibe una notificación para decidir si Cierra o Continúa el caso (→ HU-1.0.11)
- El caso queda en estado En proceso hasta que el BO tome la decisión

#### Escenario: Preventor registra una medida con cumplimiento No
**Dado que** el Preventor "Juan García" completa el formulario con:
- Medida 1: Cumplimiento = Sí, Fecha de cumplimiento efectiva = "2026-04-10"
- Medida 2: Cumplimiento = **No**, Fecha de cumplimiento efectiva = null, Seguimiento = "El empleador aún no implementó la señalización"

**Cuando** confirma el resultado,
**Entonces**:
- La visita queda con estado = **Realizada** y resultado = Incumplimiento
- El sistema transiciona el caso automáticamente a estado **Incumplimiento** (→ HU-1.0.10)

> 💡 [SUGERENCIA] — La regla de cumplimiento general de la visita: si AL MENOS UNA medida tiene Cumplimiento = No → el resultado de la visita es Incumplimiento → el caso pasa a estado Incumplimiento automáticamente. Confirmar si es correcto o si la regla es diferente (ej: mayoría, o solo si TODAS son No).

---

### Escenarios de Error / Edge Cases

#### Escenario: Preventor intenta confirmar sin completar todas las medidas
**Dado que** el formulario tiene 3 medidas y el Preventor completó solo 2 (la medida 3 tiene Cumplimiento = null),
**Cuando** intenta confirmar el resultado,
**Entonces** el sistema muestra un error indicando que la Medida 3 no tiene resultado registrado y no procesa la confirmación.

#### Escenario: Preventor marca Cumplimiento = Sí sin ingresar Fecha de cumplimiento efectiva
**Dado que** el Preventor marca la Medida 1 con Cumplimiento = Sí pero Fecha de cumplimiento efectiva = null,
**Cuando** intenta confirmar el resultado,
**Entonces** el sistema muestra un error: la Fecha de cumplimiento efectiva es obligatoria cuando Cumplimiento = Sí.

#### Escenario: Preventor intenta cargar resultado de una visita ya realizada
**Dado que** la Visita inicial del caso ya tiene estado Realizada (resultado ya cargado),
**Cuando** el Preventor intenta acceder al formulario de resultado de esa visita,
**Entonces** el sistema muestra el resultado en modo solo lectura — no permite modificar un resultado ya confirmado.

#### Escenario: Preventor intenta cargar resultado de una visita no asignada a él
**Dado que** la visita del caso NRO ROAM = "9999999/0" está asignada al Preventor "Ana Pérez",
**Cuando** el Preventor "Juan García" intenta acceder al formulario de resultado de esa visita,
**Entonces** el sistema deniega el acceso.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: visita no asignada → acceso denegado; visita ya realizada → solo lectura
- [x] Campo requerido nulo o vacío → cubierto: medida sin resultado → error de validación; Cumplimiento = Sí sin fecha → error
- [x] Acción en estado inválido → cubierto: visita ya realizada → no puede modificarse
- [x] Registro modificado concurrentemente → ~~no aplica — solo el preventor asignado puede cargar el resultado~~

## Datos y Reglas de Negocio

**Campos por medida en el formulario de resultado:**
- Cumplimiento (Sí / No) — **obligatorio**
- Fecha de cumplimiento efectiva (fecha) — **obligatoria cuando Cumplimiento = Sí**
- Evidencia (adjunto: foto, documento) — opcional
- Seguimiento (texto libre) — opcional

**Regla de resultado general de la visita `[SUGERENCIA]`:**
- Si TODAS las medidas tienen Cumplimiento = Sí → resultado = Cumplimiento → BO puede Cerrar o Continuar
- Si AL MENOS UNA medida tiene Cumplimiento = No → resultado = Incumplimiento → caso pasa a Incumplimiento automáticamente

**Restricción:** Una vez confirmado, el resultado de la visita no puede modificarse.

## Lo que NO cubre esta HU

- La transición automática a estado Incumplimiento (→ HU-1.0.10-PRAM-transicion-automatica-incumplimiento)
- La decisión del BO de Cerrar o Continuar cuando el resultado es Cumplimiento (→ HU-1.0.11)
- La generación del PDF del caso (→ HU-1.0.14)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.8-PRAM-ventanilla-preventor
    tipo: bloqueante
    motivo: >
      El Preventor accede al formulario de carga de resultado desde
      el detalle de la visita en su ventanilla.
```

## Acceptance Checklist

- [ ] Verificar que no se puede confirmar el resultado con alguna medida sin Cumplimiento registrado
- [ ] Verificar que Fecha de cumplimiento efectiva es obligatoria cuando Cumplimiento = Sí
- [ ] Verificar que el resultado confirmado queda en solo lectura (no modificable)
- [ ] Resolver [SUGERENCIA]: confirmar regla de cumplimiento general (cualquier No = Incumplimiento total)
