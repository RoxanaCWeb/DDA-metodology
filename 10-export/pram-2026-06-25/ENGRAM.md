# ENGRAM — Contexto del módulo PRAM

> Extracto filtrado del ENGRAM general del proyecto.
> Contiene solo las entradas relevantes para el módulo PRAM.

**Proyecto:** SIMP — Sistema de Medicina Preventiva
**Módulo:** PRAM (Programa de Reducción de Accidentes Mortales)
**Normativa:** Resolución SRT 1392/2005

---

## Decisiones de arquitectura

- **DEC-001**: Motor de programas genérico — PRAM es el primer handler; arquitectura diseñada para escalar a PESE y otros programas en versiones futuras.
- **DEC-002**: Módulo nuevo desde cero — ROAM existente descartado; PESE descartado de v1.
- **DEC-003**: Notificaciones a SRT como PDF — No integración directa con la SRT; se generan reportes PDF.
- **DEC-004**: Medidas correctivas no obligatorias — Campo no obligatorio + campo de observaciones en txt. Justificación: hay accidentes administrativos o policiales sin recomendaciones.
- **DEC-005**: Primera iteración documental con PDFs — No formularios nativos en v1; preventores suben PDFs.

## Términos del dominio

- **TRM-001: PRAM** — Programa para la Reducción de Accidentes Mortales. Regulado por Res. SRT 1392/2005. Se activa ante siniestros con causa "Muerte".
- **TRM-002: SAS** — Sistema de origen del que se importan los siniestros. Integración ya resuelta. Causa "Fatal" en SAS = causa "Muerte" = accidente mortal del PRAM.
- **TRM-003: Preventor** — Actor que realiza las visitas en terreno. Ve sus visitas asignadas y carga resultados en su ventanilla.
- **TRM-004: BO (Backoffice)** — Actor que gestiona el ciclo completo del programa: activación, investigación, medidas, seguimientos, egreso.
- **TRM-005: Árbol de Causas** — Método de investigación obligatorio del PRAM. Enfoque multicausal; excluye "distracción" y "acto inseguro" como causas válidas.
- **TRM-006: FPA (Factor Potencial de Accidente)** — Disfunción sistémica detectada en la investigación que trasciende el accidente puntual. Se replica en establecimientos similares.
- **TRM-007: Establecimientos similares** — Puestos/sectores/establecimientos con condiciones iguales o similares a las que causaron el accidente. El empleador los declara en una declaración jurada obligatoria (Art. 4.3 Res. 1392/2005).
- **TRM-008: Patología trazadora** — Campo ya presente en ROAM. Identifica el tipo de siniestro. Para PRAM: causa "Muerte".
- **TRM-009: Egreso del programa** — Cierre formal del PRAM. Se habilita tras la visita final (12 meses). La ART comunica a la SRT dentro de las 72 horas de la visita final.
- **TRM-012: ATE** — Tipo de investigación para siniestros graves (no mortales). Un siniestro ATE puede evolucionar a PRAM si cambia a mortal.

## Correcciones importantes

- **COR-001**: "Fatal" en SAS ≠ definición propia — "Fatal" en SAS equivale a causa "Muerte" del PRAM (Res. 1392/2005). No confundir terminología SAS con terminología normativa SRT.

## Contexto no obvio

- **CTX-001**: Sección 10 del formulario SRT existe pero está **deshabilitada en ROAM** — No construir desde cero, habilitar y extender. Probable ALTER TABLE en BD.
- **CTX-002**: Siniestro grave puede evolucionar a mortal — Si ocurre, se activa el PRAM con `fecha_0` = `fecha_ocurrencia` original y se conserva el histórico ATE en solo lectura.
- **CTX-003**: Asignación de preventores es manual — Coordinación a cargo de Cristian. Sin automatización en v1.
- **CTX-005**: Plazos normativos clave (desde fecha_0):
  - T1: 72hs (CABA/GBA ≤100km km0) o 7 días (resto del país)
  - T3: fin_plazo_medidas + 3 días HÁBILES
  - T4: fin_plazo_medidas + 7 días HÁBILES
  - T5: fecha_0 + 6 meses (ventana ±15 días)
  - T6: fecha_0 + 12 meses (ventana ±15 días)
  - Notificación incumplimiento a SRT: 24hs (cliente prevalece; norma dice 72hs — parametrizable)
  - Egreso a SRT: 72hs de la visita final
  - Ausencia firma trabajadores: 5 días hábiles desde T3

## Definiciones pendientes activas

| # | Estado | Descripción | Impacto |
|---|--------|-------------|---------|
| PD-03 | **Pendiente** | Campos sección 10 pendiente validación con cliente | Riesgo normativo en auditoría SRT. No bloquea desarrollo. |
| PD-02 (parcial) | **Resuelto con confirmación pendiente** | Egreso anticipado: tipo de visita auditoría final y quién autoriza | HU-07 en draft |

## Próximos pasos pendientes

- **NST-001**: Guido envía listado completo de documentos requeridos por tipo de visita
- **NST-002**: Guido envía documento con plazos y cadencias de seguimientos
- **NST-004**: Horizonte define modalidad de integración SRT para PRAM y autoasegurados
- **NST-005**: Confirmar alcance del caso empleador contratista (Art. 4° Res. 1392) en v1
