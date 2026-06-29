---
id: HU-2.0.14-PRAM-completitud-semaforo
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.14-PRAM — Completitud y semáforo: documentos faltantes por visita

## Narrativa Principal

**Como** BO,
**quiero** ver el estado de completitud de la documentación de cada visita PRAM mediante un semáforo (Verde/Amarillo/Rojo) con el detalle de documentos faltantes, y poder devolver una visita al preventor cuando la documentación es incorrecta o insuficiente,
**para** identificar rápidamente qué siniestros tienen documentación incompleta antes de que venzan los plazos y mantener la trazabilidad normativa.

## Contexto de Dominio

- **Semáforo de completitud:** Indicador visual de estado documental por visita y por siniestro. Verde = todos los documentos requeridos subidos. Amarillo = documentación incompleta pero dentro del plazo. Rojo = documentación incompleta fuera de plazo o visita vencida sin completar. El umbral del amarillo (cuántos días antes del vencimiento) es parametrizable por tipo de visita.
- **Documentos requeridos por tipo de visita:** Definidos en la tabla PRD sección 8. Cada tipo de visita (T1-T6) tiene su propio conjunto de documentos requeridos.
- **Devolver visita:** Acción del BO que retorna una visita al estado "Pendiente de revisión" cuando el preventor entregó documentación incorrecta o incompleta. Requiere observación del motivo.

## Criterios de Aceptación

### Happy Path

#### Escenario A: Semáforo Verde en grilla — PRAM con documentación completa
**Dado que** el PRAM `pram_id: "PRAM-2026-0045"` tiene todas sus visitas completadas y con todos los documentos requeridos subidos y clasificados correctamente,
**Cuando** el BO visualiza la grilla de PRAMs en el tab "PRAM",
**Entonces** la columna "Alerta" del PRAM muestra un badge Verde
Y al pasar el cursor muestra: `"Documentación completa en todas las visitas."`

#### Escenario B: Semáforo Amarillo — visita T3 incompleta dentro de plazo
**Dado que** el PRAM `"PRAM-2026-0045"` tiene la visita T3 con fecha límite `"2026-07-15"` (hoy es `"2026-07-10"`)
Y a la visita T3 le falta el documento `"Constancia verificación post-medidas"` (faltan 5 días para el vencimiento, dentro del umbral parametrizado de 10 días),
**Cuando** el BO visualiza la grilla,
**Entonces** la columna "Alerta" muestra badge Amarillo
Y al hacer clic en el badge el BO ve un panel con: `"Visita T3 — Faltan: 'Constancia verificación post-medidas'. Vence: 2026-07-15 (5 días)."`

#### Escenario C: Semáforo Rojo — PRAM con DJ de similares pendiente en Tab Seguimiento
**Dado que** el PRAM `"PRAM-2026-0046"` tiene `estado: "en_seguimiento"` con `fpa.replica_en_similares: true`
Y la sección "Establecimientos similares" del Tab Seguimiento no tiene la DJ cargada (hoy es `"2026-06-26"` y el plazo fue `"2026-06-20"`),
**Cuando** el BO visualiza la grilla,
**Entonces** la columna "Alerta" muestra badge Rojo
Y al hacer clic muestra: `"Tab Seguimiento — VENCIDO (6 días). Faltan: 'DJ establecimientos similares' en sección Similares."`

#### Escenario D: Vista de completitud por visita en Tab Seguimiento
**Dado que** el BO accede al detalle del PRAM `"PRAM-2026-0045"` → Tab Seguimiento → sección "Completitud",
**Cuando** el BO visualiza la sección,
**Entonces** el sistema muestra una tabla con:
  - Por cada visita (T1, T2, T3, T4, T5, T6):
    - Tipo de visita
    - Estado de la visita (Pendiente / Completada / Vencida)
    - Lista de documentos requeridos con estado (✓ Subido / ✗ Faltante)
    - Badge de semáforo (Verde / Amarillo / Rojo)
  Ejemplo:
  ```
  T1 — Completada ✓  [Verde]
    ✓ Informe de Investigación
    ✓ Acta de instauración de PRAM
    ✓ Acta/constancia de visita
    ✓ Fotos/anexos
    ✓ Evaluación de riesgos del puesto/sector
    ✓ Medidas de control y fechas límite
    ✓ Relevamiento de localizaciones similares
  T3 — Pendiente  [Amarillo]
    ✓ Acta/constancia de visita
    ✗ Constancia verificación post-medidas — FALTANTE
    ✓ Fotos/anexos
  Tab Seguimiento — Similares  [Rojo]
    ✗ DJ establecimientos similares — FALTANTE (solo aplica si FPA.replica = true)
  ```

#### Escenario E: BO devuelve una visita al preventor
**Dado que** el preventor `"P-07"` subió documentos incorrectos en la visita T1 del PRAM `"PRAM-2026-0045"` (subió fotos de otro siniestro)
Y el BO identificó el error,
**Cuando** el BO hace clic en "Devolver visita" en la visita T1
Y completa el campo observación obligatorio: `"Los archivos de fotos no corresponden a este siniestro. Reemplazar con fotos de la visita del 2026-06-18."`
Y confirma la devolución,
**Entonces** la visita T1 vuelve al estado `"Pendiente de revisión"`
Y el preventor recibe una notificación interna: `"La visita T1 del PRAM PRAM-2026-0045 fue devuelta. Motivo: Los archivos de fotos no corresponden..."`
Y el historial del PRAM registra: `"Visita T1 devuelta por {usuario_bo} el 2026-06-26. Motivo: Los archivos de fotos no corresponden a este siniestro."`

---

### Escenarios de Error / Edge Cases

#### Escenario: Devolución sin observación obligatoria
**Dado que** el BO hace clic en "Devolver visita" en la visita T3,
**Cuando** el BO intenta confirmar la devolución con el campo observación vacío,
**Entonces** el sistema muestra: `"Debe ingresar el motivo de devolución para continuar."`
Y la devolución no se procesa

#### Escenario: Intento de devolver visita en PRAM cerrado
**Dado que** el PRAM `"PRAM-2026-0030"` está en estado `"cerrado"`,
**Cuando** el BO intenta devolver una visita,
**Entonces** el botón "Devolver visita" no está disponible (el PRAM está en estado terminal)
Y el semáforo es de solo lectura

#### Escenario: Reclasificación actualiza el semáforo automáticamente
**Dado que** la visita T3 tiene badge Amarillo por falta de `"Constancia verificación post-medidas"`
Y el BO reclasifica el documento `DOC-015` de `"Fotos/anexos"` a `"Constancia verificación post-medidas"`,
**Cuando** se completa la reclasificación,
**Entonces** el semáforo de T3 pasa a Verde automáticamente sin necesidad de recargar la página

#### Escenario: Visita T2 con documentos mínimos requeridos
**Dado que** T2 solo requiere `"Informe de Investigación"`, `"Acta/constancia de visita"` y `"Fotos/anexos"` (según tabla PRD)
Y la visita T2 tiene esos 3 documentos subidos,
**Cuando** el sistema evalúa el semáforo de T2,
**Entonces** T2 muestra badge Verde (no evalúa documentos de otros tipos de visita)

#### Escenario: PRAM sin visitas T4 — semáforo no penaliza documentos T4
**Dado que** el FPA del PRAM `"PRAM-2026-0047"` tiene `replica_en_similares: false`
Y no se generaron visitas T4,
**Cuando** el sistema evalúa el semáforo general del PRAM,
**Entonces** la ausencia de documentos de T4 no impacta el semáforo (no hay visitas T4 que evaluar)

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: PRAM cerrado → semáforo solo lectura, sin devolución
- [x] Campo requerido nulo o vacío → cubierto: devolución sin observación → error de validación
- [x] Acción en estado inválido → cubierto: devolver visita en PRAM cerrado → botón no disponible
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO devuelve visita mientras el preventor la está completando

## Datos y Reglas de Negocio

- **RN-21:** Semáforo Verde = todos los documentos requeridos subidos y clasificados. Amarillo = documentación incompleta dentro del umbral de plazo (parametrizable por tipo de visita). Rojo = documentación incompleta fuera del umbral de plazo o visita vencida.
- Los documentos requeridos por tipo de visita son los definidos en la tabla PRD sección 8.
- El semáforo se reevalúa automáticamente ante cualquier cambio documental (subida, reclasificación, eliminación).
- El semáforo a nivel de siniestro (columna "Alerta" en la grilla) refleja el peor estado entre todas sus visitas activas.
- La devolución de visita requiere observación obligatoria del BO.
- La devolución genera notificación interna al preventor asignado a esa visita.
- En PRAM con estado terminal (Cerrado, Cancelado), el semáforo es de solo lectura y no se puede devolver visitas.

## Lo que NO cubre esta HU

- Subida y clasificación de los documentos evaluados por el semáforo → HU-2.0.13
- Alertas de vencimiento al BO y preventor → HU-2.0.16 [el semáforo es indicador visual, las alertas son notificaciones activas]
- Generación de reportes PDF a SRT → HU-2.0.15

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.13-PRAM-gestion-documental-subida-pdfs
    tipo: bloqueante
    motivo: >
      El semáforo evalúa los documentos subidos y clasificados en HU-2.0.13.
      Sin la gestión documental implementada no hay datos para evaluar.
  - id: HU-2.0.8-PRAM-visitas-investigacion-t1-t2
    tipo: referencial
    motivo: >
      El semáforo evalúa las visitas del PRAM. Las visitas deben existir
      para que la evaluación tenga sentido.
  - id: HU-1.0.25-PRAM-documentos-faltantes-por-visita
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza HU-1.0.25, HU-1.0.26 y HU-1.0.27 de v1.0,
      fusionando la evaluación de completitud, el semáforo y la devolución
      de visitas en una sola HU.
```

## Acceptance Checklist

- [ ] Confirmar el umbral de alerta Amarillo por tipo de visita (¿es el mismo para T1/T2/T3/T4/T5/T6 o diferente? ¿Parametrizable?)
- [ ] Confirmar si el semáforo Rojo en cualquier visita activa o en Tab Seguimiento siempre domina sobre el semáforo general del siniestro (se asume que sí)
- [x] DJ de establecimientos similares se asocia al semáforo de **Tab Seguimiento / sección Similares**, no a la visita T1 — **corregido** (QA2-012 resuelto)
- [ ] Confirmar si la "devolución de visita" genera una nueva tarea para el preventor o solo cambia el estado de la visita
- [ ] Confirmar si el BO puede devolver visitas en estado "Completada" (actualmente se asume que sí, como mecanismo de corrección)
- [ ] Confirmar qué pasa con el semáforo de una visita devuelta: ¿vuelve a Amarillo o a Rojo según el plazo restante?
