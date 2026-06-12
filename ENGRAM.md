# ENGRAM — Memoria del proyecto

> Este archivo persiste el conocimiento acumulado del proyecto entre sesiones.
> El agente lo lee al iniciar y lo actualiza al aprobar cada artefacto.
> No borrarlo — es la memoria del proyecto.

---

## Decisiones de arquitectura

DEC-001: Módulo nuevo desde cero — no es una reformulación del ROAM existente. El módulo ROAM queda descartado completamente. — 2026-06-11 — dda-suggest

DEC-002: Arquitectura multi-programa — el PRAM es el primer tipo de programa preventivo. El diseño debe permitir incorporar PESE y otros programas sin rediseño estructural. — 2026-06-11 — dda-suggest

DEC-003: Notificaciones a SRT se resuelven con generación de PDF. No hay integración directa con sistemas de la SRT en v1. — 2026-06-11 — dda-suggest

---

## Términos del dominio

TRM-001: PRAM — Programa para la Reducción de Accidentes Mortales. Programa obligatorio que activa la ART ante un accidente mortal. Normativa: Res. SRT 1392/2005 (modifica Res. 1721/2004).

TRM-002: PESE — Programa para la Eliminación o Sustitución de Exposiciones. Fuera de scope v1. Se incorporará en versiones futuras.

TRM-003: Siniestro — caso de accidente laboral registrado en SAS. El siniestro con causa "Muerte" activa el PRAM.

TRM-004: Causa Muerte — clasificación en SAS equivalente al "accidente mortal" de la Res. 1392/2005. Es el criterio que dispara la creación de un caso PRAM.

TRM-005: Hito — cada punto de control con plazo regulatorio dentro del ciclo PRAM.
  Hitos definidos por Res. 1392/2005:
  - Visita inicial: dentro de los 3 días de vencido el plazo de las medidas correctivas
  - Verificación 6 meses: a los 6 meses del accidente (±15 días)
  - Verificación 12 meses: a los 12 meses del accidente (±15 días)
  - Exclusión: comunicada a SRT dentro de las 72 hs de la visita final

TRM-006: Exclusión — cierre formal del caso PRAM cuando el empleador cumplió con todas las medidas preventivas de forma permanente y la ART lo comunica a la SRT.

TRM-007: Medidas correctivas — acciones que la ART indica al empleador para evitar nuevos accidentes similares al investigado. Deben surgir de la investigación y la evaluación de riesgos.

TRM-008: Ventanilla del preventor — vista personalizada del sistema donde el preventor visualiza sus visitas asignadas y carga el resultado de cada una.

TRM-009: BO (Backoffice) — usuario interno de la ART que opera el sistema. Gestiona el ciclo completo del caso PRAM: apertura, investigación, medidas, asignación de visitas, exclusión.

TRM-010: Preventor — usuario de la ART que realiza las visitas de verificación en campo. Accede al sistema únicamente a través de su ventanilla para ver asignaciones y cargar resultados.

TRM-011: Árbol de Causas — metodología de investigación de accidentes aprobada por la SRT (Circular G.P. y C. Nº 001/2004). Obligatoria para la investigación del accidente mortal en el PRAM.

TRM-012: Empleador — empresa en cuyo establecimiento ocurrió el accidente mortal. Es el objeto de las medidas correctivas y las visitas de verificación del PRAM.

---

## Correcciones (supuestos que resultaron falsos)

COR-001: Scope inicial era reformular ROAM para PESE y PRAM. Corregido: módulo nuevo desde cero, solo PRAM en v1. ROAM y PESE descartados. — 2026-06-11

---

## Contexto no obvio

CTX-001: BO y Preventor tienen vistas distintas. El BO gestiona el ciclo completo; el Preventor solo ve sus visitas asignadas. No son roles intercambiables.

CTX-002: La integración con SAS ya está resuelta a nivel de infraestructura. Este módulo solo agrega la lógica de filtrado: identificar siniestros con causa "Muerte" para activar el flujo PRAM.

CTX-003: Los plazos del PRAM son regulatorios (Res. 1392/2005), no configurables. El sistema debe calcularlos automáticamente desde la fecha del accidente y alertar antes del vencimiento.

CTX-004: El incumplimiento de plazos PRAM por parte de la ART tiene consecuencias normativas. El control de hitos no es una feature de comodidad — es un requisito de compliance.

CTX-005: SIMP es el sistema en curso del que este módulo forma parte. La integración con SAS es la única integración externa definida hasta ahora.

---

## Inferencias rechazadas

INF-001: Se asumió que el caso de empresario principal/contratista (Res. 1392 Art. 1) era parte del scope v1. El cliente lo excluyó explícitamente. Se registra como NST para v2.

---

## Próximos pasos pendientes

NST-001: PRAM — módulo confirmado para v1. Próximo paso: /dda-new pram

NST-002: Gestión de empresario principal/contratista en PRAM (Res. 1392 Art. 1) — excluido de v1. Incorporar en v2.

NST-003: PESE — excluido de v1. Cuando se incorpore, relevar resolución normativa específica y definir flujo propio.

---

---

## Brief generado

BRF-001: brief-pram-001.md — 2026-06-11 — status: draft
  Pain points: PP-01 (no existe flujo PRAM), PP-02 (sin control de plazos),
  PP-03 (sin identificación automática desde SAS).
  Features confirmadas: 10 — identificación, apertura, investigación,
  medidas, asignación visitas, ventanilla preventor, alertas, PDF por visita,
  incumplimiento, exclusión.
  Todas las inferencias resueltas. Sin dudas pendientes.

---

## PRD generado

PRD-001: PRD-Pram-v1.0.md — 2026-06-11 — status: draft
  6 estados: Pendiente, Activo, En proceso, Incumplimiento, Cerrado, Desestimado.
  15 HUs sugeridas. 1 definición pendiente (PD-01: días de anticipación alertas).
  PD-02/03/04 resueltos. Desestimado es terminal. PDF contiene info completa del caso.
  Capacidades afectadas: notificaciones (config) + integración SAS (filtrado).

TRM-013: Medida correctiva (estructura) — campos: N° causa, Medida correctiva
  (texto libre o catálogo parametrizable), Hecho, Fecha de ejecución,
  Fecha de verificación. Lista dinámica. Fuente: medidas_correctivas.png [observado en UI]

*Última actualización: 2026-06-11 — dda-prd*
