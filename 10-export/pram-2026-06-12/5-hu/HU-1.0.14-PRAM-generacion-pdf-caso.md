---
id: HU-1.0.14-PRAM-generacion-pdf-caso
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.14-PRAM — Generación del PDF del caso

## Narrativa Principal

**Como** BO,
**quiero** generar el PDF con el estado completo del caso después de cada visita realizada,
**para** contar con la documentación del seguimiento del programa disponible para la SRT.

## Contexto de Dominio

- **PDF del caso**: documento que consolida toda la información del caso PRAM — datos del siniestro, investigación, medidas correctivas y resultados de visitas.
- El contenido del PDF fue definido en PD-04 del PRD: datos del siniestro (pre-cargados de SAS), medidas correctivas (N° causa, descripción, hecho, fechas), fechas de visitas programadas, resultados de cada visita (cumplimiento, fecha efectiva, evidencia, seguimiento por medida).

## Criterios de Aceptación

### Happy Path

#### Escenario: BO genera el PDF del caso al cerrar el caso
**Dado que** el caso NRO ROAM = "1355490/0" pasó a estado Cerrado (el BO confirmó el cierre en HU-1.0.11),
**Cuando** el sistema procesa el cierre,
**Entonces**:
- Se genera automáticamente el PDF del caso con el contenido completo:
  - Datos del siniestro (pre-cargados de SAS, solo lectura)
  - Datos de la investigación: datos del accidente, hechos, causas, responsables
  - Medidas correctivas: N° causa, descripción, hecho, Fecha de ejecución, Fecha de verificación
  - Fechas de visitas programadas
  - Resultados de cada visita realizada: Cumplimiento por medida, Fecha de cumplimiento efectiva, Seguimiento
- El PDF queda disponible para descarga desde el detalle del caso

#### Escenario: BO descarga el PDF desde el detalle del caso
**Dado que** el PDF del caso fue generado,
**Cuando** el BO hace clic en "Descargar PDF",
**Entonces** el archivo se descarga al equipo del BO.

> 💡 [SUGERENCIA] — El PDF es un documento acumulativo que se regenera con cada nueva visita realizada. Al momento del cierre, el PDF contiene el historial completo de todas las visitas. Confirmar si:
> - Opción A: Se genera UN PDF acumulativo que se actualiza/regenera después de cada visita.
> - Opción B: Se genera UN PDF separado por cada visita realizada.
> El brief original indica "Un PDF por visita realizada" — el usuario sugirió que podría ser un documento acumulativo. Confirmar cuál aplica.

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta descargar el PDF de un caso que aún no lo tiene generado
**Dado que** el caso NRO ROAM = "1355490/0" está en estado Activo (ninguna visita realizada aún),
**Cuando** el BO busca la opción de descarga del PDF,
**Entonces** la opción de descarga no está disponible — el PDF solo existe después de la primera visita realizada.

> 💡 [SUGERENCIA] — Confirmar a partir de qué evento se genera por primera vez el PDF: ¿solo al cerrar el caso, o también después de cada visita realizada con cumplimiento Sí?

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: sin visitas realizadas → PDF no disponible
- [x] Campo requerido nulo o vacío → ~~no aplica — el PDF usa datos ya guardados en el caso~~
- [x] Acción en estado inválido → cubierto: PDF no disponible hasta que existan visitas realizadas
- [x] Registro modificado concurrentemente → ~~no aplica — el PDF se genera en base a datos ya confirmados~~

## Datos y Reglas de Negocio

**Contenido del PDF (PD-04 resuelto):**
- Datos del siniestro (pre-cargados de SAS)
- Datos de la investigación del accidente
- Medidas correctivas: N° causa, descripción, hecho, Fecha de ejecución, Fecha de verificación
- Fechas de visitas programadas (las 3)
- Resultados de visitas realizadas: Cumplimiento por medida, Fecha de cumplimiento efectiva, Seguimiento por medida

**Momento de generación `[SUGERENCIA]`:** Se dispara automáticamente al cerrar el caso. Pendiente confirmar si también se genera/actualiza después de cada visita realizada.

## Lo que NO cubre esta HU

- El PDF de incumplimiento para SRT/ATL (→ HU-1.0.15-PRAM-pdf-incumplimiento-srt-atl) — es un documento distinto
- El envío automático del PDF a la SRT (fuera de alcance v1 — la notificación a SRT es manual)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.11-PRAM-decision-bo-cerrar-continuar
    tipo: bloqueante
    motivo: >
      El PDF del caso se genera al menos cuando el BO decide cerrar
      el caso. Sin la acción de cierre no hay momento de generación definido.
  - id: HU-1.0.9-PRAM-carga-resultado-visita
    tipo: referencial
    motivo: >
      El contenido del PDF incluye los resultados de visitas cargados
      por el Preventor. Puede implementarse el generador sin HU-1.0.9
      pero no puede probarse con datos reales.
```

## Acceptance Checklist

- [ ] Verificar que el PDF incluye todos los campos definidos en PD-04
- [ ] Resolver [SUGERENCIA]: confirmar si el PDF es acumulativo o uno por visita
- [ ] Resolver [SUGERENCIA]: confirmar en qué momento se genera/regenera el PDF
- [ ] Verificar que el PDF no está disponible para descarga antes de que exista al menos una visita realizada
