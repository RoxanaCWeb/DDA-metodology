---
id: HU-1.0.22-PRAM-preventor-registro-resultado-visita
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.22-PRAM — Registro del resultado de una visita por el Preventor

## Narrativa Principal

**Como** Preventor,
**quiero** registrar el resultado de una visita pendiente asignada a mí (observaciones, campos específicos del tipo de visita y documentos),
**para** completar la visita y que el BO y el sistema tengan información actualizada del estado del PRAM.

## Contexto de Dominio

- El Preventor accede a sus visitas desde la ventanilla (HU-1.0.21) y completa el resultado.
- Cada tipo de visita tiene campos específicos según el nombre en sistema:
  - SEGUIMIENTO PRAM (T3) y SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4): `resultado: cumplimiento/incumplimiento`
  - SEGUIMIENTO PRAM 6 MESES (T5) y SEGUIMIENTO PRAM 12 MESES (T6): `medidas_permanentes: true/false`
  - INVESTIGACIÓN PRAM (T1) e INVESTIGACIÓN PRAM adicional (T2): observaciones libres, más abiertas
- **RN-13**: El Preventor solo puede completar sus visitas asignadas.
- **RN-14**: El Preventor no puede cambiar el estado del PRAM.
- Al completar una visita, el sistema notifica al BO.

## Criterios de Aceptación

### Happy Path

#### Escenario: Preventor completa la visita SEGUIMIENTO PRAM (T3) (resultado: cumplimiento)
**Dado que** el Preventor `"Ana García"` tiene asignada la visita SEGUIMIENTO PRAM (T3) de `pram_id: "PRAM-2026-0040"` con `fecha_limite: "2026-07-05"`,
**Cuando** "Ana García" accede a la visita desde su ventanilla el `"2026-07-03"` y completa:
- `fecha_visita: "2026-07-03"`
- `resultado: "cumplimiento"`
- `observaciones: "Todas las medidas correctivas fueron implementadas. La barrera física de protección fue instalada y el personal recibió capacitación el 2026-07-01."`
Y sube los documentos requeridos para SEGUIMIENTO PRAM (T3) (constancia + acta + fotos)
Y hace clic en "Confirmar visita",
**Entonces** el sistema marca la visita SEGUIMIENTO PRAM (T3) de `"PRAM-2026-0040"` como `estado: "completada"` con `resultado: "cumplimiento"` y `fecha_completada: "2026-07-03"`
Y notifica al BO: `"SEGUIMIENTO PRAM (T3) completada — PRAM-2026-0040 (Ana García, 2026-07-03). Resultado: cumplimiento."`
Y la visita desaparece de la lista de pendientes de "Ana García"

#### Escenario: Preventor completa visita INVESTIGACIÓN PRAM (T1) (formulario más abierto)
**Dado que** el Preventor `"Carlos López"` tiene asignada la visita INVESTIGACIÓN PRAM (T1) de `"PRAM-2026-0049"`,
**Cuando** "Carlos López" completa:
- `fecha_visita: "2026-06-20"`
- `observaciones: "Investigación inicial completada. Se identificaron 3 factores causales. El empleador fue notificado y firmó el acta de instauración."`
Y sube los documentos requeridos para INVESTIGACIÓN PRAM (T1),
**Entonces** el sistema marca la visita INVESTIGACIÓN PRAM (T1) como `estado: "completada"`

---

### Escenarios de Error / Edge Cases

#### Escenario: Preventor intenta completar visita asignada a otro preventor
**Dado que** la visita SEGUIMIENTO PRAM (T3) de `"PRAM-2026-0040"` está asignada a `preventor_id: "P-001"` (Ana García)
Y el Preventor `"Carlos López"` (`preventor_id: "P-002"`) intenta completarla,
**Cuando** "Carlos López" accede a la visita,
**Entonces** el sistema muestra: `"Esta visita está asignada a Ana García. No tenés permiso para registrar el resultado."` (RN-13)

#### Escenario: Preventor intenta confirmar visita sin registrar fecha de visita
**Dado que** "Ana García" completó los campos de resultado de T3 pero dejó `fecha_visita` vacía,
**Cuando** intenta confirmar,
**Entonces** el sistema muestra: `"Debe registrar la fecha en que se realizó la visita."`

#### Escenario: Preventor intenta registrar fecha_visita en el futuro
**Dado que** hoy es `"2026-07-03"` y "Ana García" ingresa `fecha_visita: "2026-07-10"`,
**Cuando** intenta confirmar,
**Entonces** el sistema muestra: `"La fecha de la visita no puede ser en el futuro."`

#### Escenario: Preventor intenta cambiar el estado del PRAM desde la ventanilla
**Dado que** "Ana García" está en la vista de la visita T3,
**Cuando** intenta acceder o interactuar con el control de estado del PRAM,
**Entonces** el control de estado no está disponible en la ventanilla del Preventor (RN-14)

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: solo el preventor asignado puede completar
- [x] Campo requerido nulo o vacío → cubierto: fecha_visita obligatoria
- [x] Acción en estado inválido → cubierto: estado del PRAM no modificable
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO devuelve la visita al mismo tiempo que el Preventor la completa

## Datos y Reglas de Negocio

- **RN-13**: Solo el Preventor asignado puede registrar el resultado.
- **RN-14**: El Preventor no puede cambiar el estado del PRAM.
- Los campos específicos varían por tipo de visita: SEGUIMIENTO PRAM (T3) y SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4) tienen `resultado` (cumplimiento/incumplimiento), SEGUIMIENTO PRAM 6 MESES (T5) y SEGUIMIENTO PRAM 12 MESES (T6) tienen `medidas_permanentes`, INVESTIGACIÓN PRAM (T1) e INVESTIGACIÓN PRAM adicional (T2) son observaciones libres.

## Lo que NO cubre esta HU

- La carga de documentos PDF (es parte del flujo pero está en HU-1.0.23)
- La vista de visitas asignadas → HU-1.0.21
- La devolución de visita por el BO → HU-1.0.27

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.21-PRAM-ventanilla-preventor-visitas-asignadas
    tipo: referencial
    motivo: >
      El preventor llega a la pantalla de completado de visita desde
      su ventanilla (HU-1.0.21).
  - id: HU-1.0.23-PRAM-carga-documentacion-pdfs-por-tipo-visita
    tipo: referencial
    motivo: >
      La carga de documentos es parte del flujo de completado de visita.
```

## Acceptance Checklist

- [ ] Confirmar los campos específicos requeridos por tipo de visita (los campos de T3/T4/T5/T6 ya están documentados; confirmar si T1/T2 tienen campos adicionales además de observaciones libres).
- [ ] Confirmar si el preventor puede editar el resultado de una visita ya completada (antes de que el BO la apruebe) o queda bloqueada.
