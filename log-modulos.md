# Log de módulos

Estado actual de todos los módulos del proyecto.
Se actualiza automáticamente con cada transición de fase.

| Módulo | Suggest | Brief | Discovery | PRD | HU | Proto | Estado | Última actualización |
|--------|---------|-------|-----------|-----|----|-------|--------|---------------------|
| PRAM | ✓ | ✓ | — | v2.0 draft | 16/16 draft (QA correcciones aplicadas) | — | QA-002 completado — 9 HUs corregidas | 2026-06-26 |

---

## PRAM — Gestión de Programas Preventivos (v1)

**Épica:** Gestión de Programas Preventivos — módulo PRAM
**Origen:** Reformulación de ROAM. Módulo nuevo desde cero.
**Normativa:** Resolución SRT 1392/2005

### Funcionalidades confirmadas

| ID | Nombre | Prioridad | Actor | Estado |
|----|--------|-----------|-------|--------|
| F-01 | Activación PRAM desde SAS | must | Sistema / BO | pendiente |
| F-02 | Gestión del ciclo PRAM (BO) | must | BO | pendiente |
| F-03 | Formulario de investigación SRT | must | BO / Preventor | pendiente |
| F-04 | Gestión de visitas PRAM | must | BO / Preventor | pendiente |
| F-05 | Ventanilla del preventor | must | Preventor | pendiente |
| F-06 | Gestión documental por siniestro | should | BO / Preventor | pendiente |
| F-07 | Vista BO de completitud | should | BO | pendiente |
| F-08 | Establecimientos similares | must | BO | pendiente |
| F-09 | Indicadores y métricas | could | BO / Coordinador | pendiente |
| F-10 | Alertas de vencimiento | could | BO / Preventor | pendiente |
| F-11 | Generación TXT para SRT | could | BO | pendiente |
| F-12 | Integración directa con SRT | wont_v1 | — | descartado |
| F-13 | Asignación automática de preventores | wont_v1 | — | descartado |
| F-14 | PESE | wont_v1 | — | descartado |

---

## Historial de transiciones

| Fecha | Módulo | Transición | Notas |
|-------|--------|-----------|-------|
| 2026-06-17 | PRAM | — → suggest aprobado | 14 funcionalidades definidas. Must: F-01 a F-05, F-08. Should: F-06, F-07. Could: F-09 a F-11. Won't v1: F-12 a F-14. |
| 2026-06-17 | PRAM | suggest → brief aprobado | brief-pram-001.md v1.2. 6 tipos de visita. 12 documentos. Discrepancia 24hs/72hs documentada. F-10 subido a should. |
| 2026-06-17 | PRAM | brief → PRD draft | PRD-Pram-v1.0.md. 8 flujos, 19 RN, 32 HUs sugeridas. 4 definiciones pendientes (PD-01 a PD-04). PD-02 bloqueante HU-07. |
| 2026-06-22 | PRAM | PRD → HUs generadas | 33 HUs en 5-hu/PRAM/PRAM-v1.0/. 31 en status draft. 2 blocked: HU-1.0.7 (PD-02 egreso anticipado), HU-1.0.15 (PD-01 hábiles/corridos T4). Discrepancia 24hs/72hs documentada en HU-1.0.28/HU-1.0.32. Notas PD-03 en HU-1.0.10, PD-04 en HU-1.0.12. |
| 2026-06-22 | PRAM | HUs → QA Review | qa-review-pram-001.md/csv en 9-artifacts/. 42 hallazgos: 0 críticos, 8 altos, 24 medios, 10 bajos. Gap crítico: RN-15 sin HU (QA-038) → pendiente crear HU-1.0.34. |
| 2026-06-26 | PRAM | v1.0 → v2.0 | Arquitectura unificada "Siniestros graves". 4 tabs: Información / Investigación / Visitas / Seguimiento. Árbol de causas nuevo. Establecimientos similares opción simple. PD-02 resuelto (T6 adelantada). De 33 a 16 HUs. PRD-Pram-v2.0.md + 5-hu/PRAM/PRAM-v2.0/ (16 HUs, status draft). |
| 2026-06-26 | PRAM | QA Review v2.0 | qa-review-pram-002.md + .csv en 9-artifacts/. 20 hallazgos: 0 críticos, 5 altos, 8 medios, 7 bajos. 3 resueltos en sesión (QA2-004, QA2-011, QA2-013). 9 HUs corregidas: HU-2.0.3 (fecha), HU-2.0.4 (PDF+DJ+T6), HU-2.0.5/6 (nota pre-carga), HU-2.0.8 (actividad T1→preventor), HU-2.0.9 (T4 incumplimiento), HU-2.0.10 (T6 cancela+valor), HU-2.0.12 (reescritura flujo actividades), HU-2.0.14 (DJ→Tab Seguimiento), HU-2.0.15 (PDF habilita cierre). |
