# ENGRAM — Memoria del proyecto

> Este archivo persiste el conocimiento acumulado del proyecto entre sesiones.
> El agente lo lee al iniciar y lo actualiza al aprobar cada artefacto.
> No borrarlo — es la memoria del proyecto.

**Proyecto:** SIMP — Sistema de Medicina Preventiva
**Módulo inicial:** PRAM (Programa de Reducción de Accidentes Mortales)
**Fecha de inicio:** 2026-06-17

---

## Decisiones de arquitectura

- DEC-001: Motor de programas genérico — PRAM es el primer handler; arquitectura diseñada para escalar a PESE y otros programas en versiones futuras. — 2026-06-11 — cliente
- DEC-002: Módulo nuevo desde cero — ROAM existente descartado; PESE descartado de v1. — 2026-06-11 — cliente
- DEC-003: Notificaciones a SRT como PDF — No integración directa con la SRT; se generan reportes PDF. — 2026-06-11 — cliente
- DEC-004: Medidas correctivas no obligatorias — Campo no obligatorio + campo de observaciones en txt. Justificación: hay accidentes administrativos o policiales sin recomendaciones. — 2026-06-16 — reunión cliente
- DEC-005: Primera iteración documental con PDFs — No formularios nativos en v1; preventores suben PDFs. — 2026-06-16 — reunión cliente

## Términos del dominio

- TRM-001: PRAM — Programa para la Reducción de Accidentes Mortales. Regulado por Res. SRT 1392/2005. Se activa ante siniestros con causa "Muerte".
- TRM-002: SAS — Sistema de origen del que se importan los siniestros. Integración ya resuelta. Causa "Fatal" en SAS = causa "Muerte" = accidente mortal del PRAM.
- TRM-003: Preventor — Actor que realiza las visitas en terreno. Ve sus visitas asignadas y carga resultados en su ventanilla.
- TRM-004: BO (Backoffice) — Actor que gestiona el ciclo completo del programa: activación, investigación, medidas, seguimientos, egreso.
- TRM-005: Árbol de Causas — Método de investigación obligatorio del PRAM. Enfoque multicausal; excluye "distracción" y "acto inseguro" como causas válidas.
- TRM-006: FPA (Factor Potencial de Accidente) — Disfunción sistémica detectada en la investigación que trasciende el accidente puntual. Se replica en establecimientos similares.
- TRM-007: Establecimientos similares — Puestos/sectores/establecimientos con condiciones iguales o similares a las que causaron el accidente. El empleador los declara en una declaración jurada obligatoria (Art. 4.3 Res. 1392/2005).
- TRM-008: Patología trazadora — Campo ya presente en ROAM. Identifica el tipo de siniestro. Para PRAM: causa "Muerte".
- TRM-009: Egreso del programa — Cierre formal del PRAM. Se habilita tras la visita final (12 meses). La ART comunica a la SRT dentro de las 72 horas de la visita final.
- TRM-010: RAR / SVCC — Campos ya presentes en la cabecera del siniestro en SIMP.
- TRM-011: ATL — Área Técnica Legal de la SRT. Recibe derivaciones por incumplimientos.
- TRM-012: ATE — Tipo de investigación para siniestros graves (no mortales).

## Correcciones

- COR-001: "Fatal" en SAS ≠ definición propia — "Fatal" en SAS equivale a causa "Muerte" del PRAM (Res. 1392/2005). No confundir terminología SAS con terminología normativa SRT. — 2026-06-11

## Contexto no obvio

- CTX-001: Sección 10 del formulario SRT existe pero está deshabilitada en ROAM — Es el corazón del seguimiento de medidas en PRAM. No hay que construirla desde cero — hay que habilitarla y completarla. Impacto directo en estimación de esfuerzo. — 2026-06-17
- CTX-002: Siniestro grave puede evolucionar a mortal — Si ocurre, debe activarse el PRAM, ajustarse los plazos y conservarse el histórico de la investigación anterior. El sistema no puede perder datos al cambiar de programa. — 2026-06-16
- CTX-003: Asignación de preventores es manual — Coordinación a cargo de Cristian. La automatización por zona geográfica es futura; no incluir en v1. — 2026-06-16
- CTX-004: Empleador contratista activa PRAM al empresario principal — Si el empleador incluido en PRAM trabaja como contratista, el empresario principal entra al PRAM de pleno derecho para esas localizaciones (Art. 4° Res. 1392/2005). Requiere confirmación de alcance en v1.
- CTX-005: Plazos normativos clave (todos desde fecha del accidente mortal) — Investigación: 72hs (CABA/GBA ≤100km del km0) o 7 días (resto del país). Verificación post-medidas: +3 días hábiles de vencido el plazo acordado. Verificación localizaciones similares: +7 días de vencido el plazo acordado. Seguimiento 1: 6 meses ±15 días. Seguimiento 2 / final: 12 meses ±15 días. Notificación incumplimiento a SRT: 24hs (prevalece criterio cliente; Res. 1392/2005 dice 72hs — valor parametrizable). Egreso a SRT: 72hs. Ausencia de firma trabajadores: 5 días hábiles. [Corregido 2026-06-18 — input 06 y PRD v1.0]

## Inferencias rechazadas

- INF-001: PESE incluido en v1 — Descartado explícitamente por el cliente. "ROAM existente y PESE descartados. Solo PRAM en v1." — 2026-06-11

## Próximos pasos pendientes

- NST-001: Guido envía listado completo de documentos requeridos por tipo de visita — Impacta: secciones de carga documental y semáforo de completitud.
- NST-002: Guido envía documento con plazos y cadencias de seguimientos — Impacta: cálculo de fechas de verificación (30/60/90 días a confirmar).
- NST-003: Ignacio reporta resultado de prueba de carga sin medidas correctivas (TXT) — Impacta: campo de observaciones para accidentes sin recomendaciones.
- NST-004: Horizonte define modalidad de integración SRT para PRAM y autoasegurados — Impacta: alcance real de F-11 (Generación TXT) y F-01 (Activación PRAM) para autoasegurados.
- NST-005: Confirmar alcance del caso empleador contratista (Art. 4° Res. 1392) en v1 — Impacta: F-01 y F-02.
- NST-006: Próxima reunión: PC y enfermedades profesionales — No incluir en scope PRAM.
