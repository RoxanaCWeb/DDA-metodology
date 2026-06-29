---
id: qa-review-pram-002
type: qa-review
modulo: pram
prd-revisado: PRD-Pram-v2.0
hus-revisadas: [HU-2.0.1, HU-2.0.2, HU-2.0.3, HU-2.0.4, HU-2.0.5, HU-2.0.6, HU-2.0.7, HU-2.0.8, HU-2.0.9, HU-2.0.10, HU-2.0.11, HU-2.0.12, HU-2.0.13, HU-2.0.14, HU-2.0.15, HU-2.0.16]
total-hallazgos: 20
criticos: 0
altos: 5
medios: 8
bajos: 7
status: draft
date: 2026-06-26
---

# QA Review — PRAM v2.0

**PRD revisado:** PRD-Pram-v2.0.md  
**HUs revisadas:** 16 (HU-2.0.1 a HU-2.0.16)  
**Fecha:** 2026-06-26

---

## Decisiones registradas (resueltas durante la sesión de review)

| Hallazgo | Decisión |
|---------|----------|
| QA2-004 | T6 adelantada **cancela** la T6 automática. No coexisten. |
| QA2-011 | El preventor accede al siniestro a través de sus **actividades** (ventanilla). Para T1/T2 → formulario de investigación. Para T3-T6 → formulario de seguimiento. Ve el mismo UI pero en contexto de su visita asignada. |
| QA2-013 | Generar PDF de egreso **es prerequisito bloqueante** para "Cerrar PRAM". El botón de cierre se habilita después de generar el PDF. |

---

## Hallazgos

| # | HU(s) | Tipo | Severidad | Descripción del problema | Impacto potencial | Recomendación |
|---|-------|------|-----------|--------------------------|-------------------|---------------|
| QA2-001 | HU-2.0.2 | Campo POR DEFINIR | Alto | Los campos SAS para exclusiones (`in_itinere`, `robo_asalto`) se usan como nombres de campo reales pero están marcados POR DEFINIR en el Acceptance Checklist. Bloquea la implementación del filtro de activación. | PRAM se activa para siniestros que debería excluir | Confirmar nombres exactos de campos SAS con equipo de integración antes del sprint de HU-2.0.2 |
| QA2-002 | HU-2.0.3, HU-2.0.7, HU-2.0.9, HU-2.0.16 | Gap de implementación | Alto | "Días hábiles" se usa en 4 HUs (T3 = +3 días hábiles; firma representante = +5 días hábiles; alertas) sin que haya un calendario de feriados definido en el sistema. | Cálculo de plazos incorrecto en feriados nacionales / provinciales | Definir fuente del calendario de días hábiles: ¿BCRA? ¿configurable por provincia? |
| QA2-003 | HU-2.0.6 | Definición pendiente (PD-03) | Alto | Los valores del dropdown "Resultado" de sección 10 están sin confirmar. La HU sugiere 4 valores pero los marca como pendientes. Bloquea el desarrollo de seguimiento de medidas. | El seguimiento de implementación no puede desarrollarse sin estos valores | Confirmar los valores con el cliente antes del sprint de sección 10 (alineado con PD-03 del PRD) |
| QA2-004 | HU-2.0.4, HU-2.0.10 | Ambigüedad de flujo | Alto | T6 adelantada para Obras: ambigüedad sobre si coexiste con la T6 automática o la reemplaza. **Resuelto: la T6 adelantada cancela la automática.** | Duplicación de visitas T6 / flujo de egreso incorrecto | Actualizar HU-2.0.4 y HU-2.0.10 con el escenario de cancelación |
| QA2-005 | HU-2.0.4, HU-2.0.10, HU-2.0.15 | Inconsistencia de dato | Alto | El valor del campo resultado T6 para habilitar el egreso es inconsistente: HU-2.0.4 y HU-2.0.15 usan `"Medidas permanentes implementadas"`, HU-2.0.10 usa `"Medidas permanentes"`. | Lógica de validación del egreso rompe por mismatch de valores | Unificar a `"Medidas permanentes implementadas"` en las 3 HUs |
| QA2-006 | HU-2.0.3 | Error de dato | Medio | Escenario D, línea ~72: `fecha_hasta: "2026-01-06-2027"` es un error de formato. Debería ser `"2027-01-06"`. | Test con este dato falla inesperadamente | Corregir a `"2027-01-06"` |
| QA2-007 | HU-2.0.7 | Ambigüedad de UI | Medio | La ubicación del registro de firma del representante de trabajadores es ambigua: el cuerpo dice "sección 12 de responsables o sección dedicada" sin determinar cuál. El Acceptance Checklist también lo marca como pregunta abierta. | Desarrollo en la pantalla incorrecta | Confirmar si la firma se registra en sección 12 del formulario SRT o en una sección propia |
| QA2-008 | HU-2.0.9 | Escenario faltante | Medio | El escenario de incumplimiento en T4 (establecimiento similar) no tiene cobertura explícita. HU-2.0.15 asume el mismo mecanismo de 24hs pero HU-2.0.9 no lo documenta. | Dev puede implementar T4 sin el mecanismo de alerta de incumplimiento | Agregar escenario explícito en HU-2.0.9: T4 resultado = "No implementadas" → alerta 24hs |
| QA2-009 | HU-2.0.10 | Valor sin confirmar | Medio | Los valores del dropdown "Resultado" para T5 y T6 no están confirmados. La HU asume `"Medidas permanentes"` / `"Medidas no permanentes"` pero el Acceptance Checklist los marca como pendientes. | Lógica de egreso y notificación SRT usa valores incorrectos | Confirmar con cliente (alineado con PD-03 de sección 10) |
| QA2-010 | HU-2.0.11, HU-2.0.4 | Escenario faltante | Medio | No hay escenario que cubra: FPA.replica = true + BO intenta egreso sin haber registrado la DJ de similares. RN-10 establece que la DJ es obligatoria para egreso pero el bloqueo no está en HU-2.0.4. | BO puede cerrar el PRAM sin DJ de similares, violando RN-10 | Agregar en HU-2.0.4: "BO intenta egreso sin DJ → bloqueado por RN-10 con mensaje" |
| QA2-011 | HU-2.0.12 | Arquitectura de acceso | Medio | HU-2.0.12 describe el preventor accediendo directamente al detalle del siniestro, lo cual contradice el flujo real: el preventor accede a través de actividades de su ventanilla. **Resuelto: el preventor usa el mismo UI pero en contexto de su visita asignada.** | Pantalla construida incorrectamente / confusión de rol | Reescribir HU-2.0.12 describiendo el flujo por actividades y tipos de formulario por visita |
| QA2-012 | HU-2.0.14 | Timing incorrecto | Medio | Escenario C muestra la visita T1 con "DJ establecimientos similares" como documento faltante en el semáforo. La DJ se registra en Tab Seguimiento (estado "en_seguimiento"), no durante T1. El semáforo de T1 estaría siempre en rojo hasta meses después. | Semáforo de T1 muestra estado rojo incorrecto desde el inicio | Corregir: DJ de similares se asocia al Tab Seguimiento/sección similares, no a T1 |
| QA2-013 | HU-2.0.15, HU-2.0.4 | Inconsistencia de flujo | Medio | HU-2.0.15 dice que el botón "Cerrar PRAM" se habilita después de generar el PDF de egreso. HU-2.0.4 describe el flujo de cierre sin mencionar el PDF como prerequisito. **Resuelto: PDF egreso es prerequisito bloqueante.** | BO puede cerrar sin PDF / confusión en la secuencia | Actualizar HU-2.0.4 agregando el PDF como prerequisito explícito |
| QA2-014 | HU-2.0.12, HU-2.0.13 | Inconsistencia de comportamiento | Bajo | HU-2.0.12 dice que el sistema "clasifica automáticamente" los PDFs según el tipo de visita. HU-2.0.13 requiere que el usuario seleccione obligatoriamente el tipo_documento antes de subir. | Comportamiento inconsistente entre preventor y BO | Definir: ¿clasificación automática con sugerencia editable, o siempre manual? |
| QA2-015 | HU-2.0.13 | Dato POR DEFINIR | Bajo | El tamaño máximo de archivo está marcado como `[POR DEFINIR — sugerido: 50MB]`. Es un dato técnico necesario para validación en frontend y backend. | Error de validación inesperado en archivos grandes | Confirmar con equipo de infraestructura |
| QA2-016 | HU-2.0.16 | Regla no documentada en PRD | Bajo | La HU define "alerta urgente cuando resta ≤ 50% del plazo" para notificaciones SRT pendientes. Este umbral no está en el PRD ni fue confirmado por el cliente. Para incumplimiento (24hs) alertaría a las 12hs. | Umbral puede ser demasiado agresivo o insuficiente | Confirmar si el 50% es correcto o debe ser configurable como los demás umbrales |
| QA2-017 | HU-2.0.8 | Ambigüedad de cálculo | Bajo | Si `fecha_0` llega de SAS solo con fecha (sin hora), el cálculo de `Fecha 0 + 72 horas` no puede determinar la hora límite de T1. El escenario A muestra `"2026-06-19 09:30"` sin explicar cómo se derivó la hora. | Cálculo del vencimiento T1 inconsistente según si SAS envía o no la hora | Confirmar si SAS siempre envía fecha + hora, o definir una hora estándar de referencia (ej: 08:00 del día) cuando no llega |
| QA2-018 | HU-2.0.4 | Escenario faltante | Bajo | El Acceptance Checklist pregunta: ¿el BO puede registrar el egreso del principal si existen similares con T6 no completada? No hay escenario que lo cubra. | Regla de egreso incompleta con similares | Definir si el egreso del principal requiere T6 de todos los similares o solo del principal |
| QA2-019 | HU-2.0.3 | Escenario faltante | Bajo | Si el BO completa el campo Provincia (sección 04) después de crear la T1 con plazo de 7 días (por provincia ausente), ¿se recalcula automáticamente la fecha de T1? El Acceptance Checklist lo menciona pero no hay escenario. | Fechas T1 pueden quedar incorrectas cuando el BO completa provincia tarde | Definir y agregar escenario explícito: ¿recálculo automático o aviso al BO? |
| QA2-020 | HU-2.0.2 | Funcionalidad no cubierta | Bajo | No existe funcionalidad de activación manual de PRAM por el BO cuando un siniestro mortal no fue alcanzado por el sync (ej: campo patología trazadora no actualizado en SAS). El Acceptance Checklist lo menciona como caso posible. | Siniestros mortales sin PRAM sin posibilidad de corrección manual | Confirmar si la activación manual es requerimiento en v2.0 o está explícitamente fuera de scope |

---

## Resumen por tipo

| Tipo de defecto | Cantidad |
|----------------|---------|
| Campo POR DEFINIR / Definición pendiente | 3 |
| Ambigüedad de flujo / comportamiento | 3 |
| Escenario faltante | 4 |
| Inconsistencia entre HUs | 3 |
| Gap de implementación | 2 |
| Error de dato | 1 |
| Timing incorrecto | 1 |
| Funcionalidad no cubierta | 1 |
| Valor sin confirmar | 1 |
| Arquitectura de acceso | 1 |
| **Total** | **20** |

## Resumen por severidad

| Severidad | Cantidad | IDs |
|-----------|---------|-----|
| Crítico | 0 | — |
| Alto | 5 | QA2-001, QA2-002, QA2-003, QA2-004, QA2-005 |
| Medio | 8 | QA2-006, QA2-007, QA2-008, QA2-009, QA2-010, QA2-011, QA2-012, QA2-013 |
| Bajo | 7 | QA2-014, QA2-015, QA2-016, QA2-017, QA2-018, QA2-019, QA2-020 |

---

## Cobertura PRD → HU

| Feature / Regla del PRD | Cubierto por HU(s) | Observación |
|------------------------|-------------------|-------------|
| F-01: Grilla unificada | HU-2.0.1 | ✓ |
| F-02: Activación PRAM desde SAS | HU-2.0.2 | ✓ — campos SAS exclusiones POR DEFINIR (QA2-001) |
| F-03: Ciclo de vida PRAM | HU-2.0.3, HU-2.0.4 | ✓ |
| F-04: Árbol de causas y FPA | HU-2.0.5 | ✓ |
| F-05: Presets sección 09 | HU-2.0.6 | ✓ — Resultado s10 POR DEFINIR (QA2-003) |
| F-06: Creación automática de visitas | HU-2.0.3, HU-2.0.8, HU-2.0.9, HU-2.0.10 | ✓ |
| F-07: Establecimientos similares | HU-2.0.11 | ✓ |
| F-08: Ventanilla del preventor | HU-2.0.12 | ✓ — requiere reescritura (QA2-011 resuelto) |
| F-09: Gestión documental | HU-2.0.13 | ✓ |
| F-10: Semáforo de completitud | HU-2.0.14 | ✓ — timing DJ similares incorrecto (QA2-012) |
| F-11: Reportes PDF a SRT | HU-2.0.15 | ✓ |
| F-12: Alertas de vencimiento | HU-2.0.16 | ✓ |
| F-13: Egreso normativo y anticipado | HU-2.0.4, HU-2.0.10 | ✓ — T6 adelantada/automática (QA2-004 resuelto) |
| RN-01 a RN-21 | HU-2.0.1 a HU-2.0.16 | ✓ Todas cubiertas |
| F-09 métricas, F-11 TXT SRT, asignación automática | — | ➖ Excluido v2.0 según PRD |

---

## Hallazgos resueltos durante la sesión

Los hallazgos QA2-004, QA2-011 y QA2-013 fueron resueltos con decisiones del cliente durante la sesión de review. Las correcciones correspondientes se aplican en las HUs afectadas como parte de este mismo ciclo.
