---
id: brief-ia-pram-v1
type: brief-ia
modulo: pram
proyecto: SIMP-PRAM
version: 1.0
status: draft
date: 2026-06-25
origin: [brief-pram-001, PRD-Pram-v1.0]
engram: ../../ENGRAM.md
---

# Brief IA — PRAM (Gestión de Programas Preventivos)

## Problema

El módulo ROAM existente en SIMP no implementa el ciclo normativo del PRAM (Res. SRT 1392/2005): sin activación automática desde SAS, sin plazos calculados, sin sección 10 del formulario SRT, y sin gestión de establecimientos similares — el BO opera fuera del sistema con riesgo de incumplimiento ante auditorías SRT.

## Solución propuesta

Módulo nuevo "Gestión de Programas Preventivos" con PRAM como primer handler (arquitectura escalable a PESE y futuros programas), que cubre el ciclo completo desde la activación automática por sync con SAS hasta el egreso normativo, con 6 tipos de visita predefinidos, formulario SRT con sección 10 habilitada, gestión de establecimientos similares, documentación clasificada por tipo de visita y semáforo de completitud.

## Actores

| Actor | Login en SIMP | Permisos clave |
|-------|:---:|----------------|
| BO (Backoffice) | ✓ | Gestión completa: activar, transicionar estados, asignar preventores, completar formulario SRT, medidas, establecimientos similares, generar PDFs SRT, egresar |
| Preventor | ✓ | Ver visitas asignadas, registrar resultado, subir PDFs de documentación requerida, completar secciones del formulario en su visita |
| Empleador | ✗ | Firma documentos físicos (DJ establecimientos similares, acta de instauración) |
| Trabajador / Delegado gremial | ✗ | Firma constancias de visita y formulario de investigación |
| SRT | ✗ | Recibe PDFs generados por SIMP (incumplimiento, egreso, ausencia de firma) |

## Entidades principales

### PRAM

```yaml
pram_id: string (ej: "PRAM-2026-0045")
siniestro_id: string (FK a SAS — readonly)
fecha_0: date (fecha_ocurrencia del siniestro — punto de referencia de todos los plazos)
estado: activado | en_investigacion | en_seguimiento | egreso
preventor_asignado: string
formulario_srt: { seccion_01_a_08: status, seccion_09: status, seccion_10: status }
establecimientos_similares: { aplica: boolean, lista: [] }
```

**Transiciones de estado:**
`activado` → `en_investigacion` (BO inicia) → `en_seguimiento` (BO cierra investigación) → `egreso` (tras T6 con medidas permanentes, mínimo 1 año)

### Visita

```yaml
visita_id: string
pram_id: FK
tipo: T1 | T2 | T3 | T4 | T5 | T6
estado: pendiente | asignada | completada | vencida
preventor_asignado: string
fecha_limite: date (calculada automáticamente)
resultado: cumplimiento | incumplimiento | null
establecimiento: string (solo T4/T5/T6 similares)
```

**6 tipos de visita:**

| Tipo | Nombre | Cuándo | Fecha límite |
|------|--------|--------|-------------|
| T1 | INVESTIGACIÓN PRAM | inicio investigación | fecha_0 + 72hs (CABA/GBA) o +7 días (resto) |
| T2 | INVESTIGACIÓN PRAM adicional | a criterio del BO | libre |
| T3 | SEGUIMIENTO PRAM | transición a seguimiento | fin_plazo_medidas + 3 días HÁBILES |
| T4 | SEGUIMIENTO - ESTABLECIMIENTO SIMILAR / STRO | solo si hay similares | fin_plazo_medidas + 7 días HÁBILES |
| T5 | SEGUIMIENTO PRAM 6 MESES | en seguimiento | fecha_0 + 6 meses (ventana ±15 días) |
| T6 | SEGUIMIENTO PRAM 12 MESES | en seguimiento | fecha_0 + 12 meses (ventana ±15 días) |

### Medida correctiva (sección 09)

```yaml
medida_id: string
pram_id: FK
descripcion: string
fecha_limite: date (plazo acordado — opciones estándar 30/60/90 días desde fecha_0 o datepicker libre)
origen: pram_id (para medidas replicadas en similares)
establecimiento: string (solo para medidas de establecimientos similares)
```

### Establecimiento similar

```yaml
establecimiento_id: string
pram_id: FK
nombre: string
aplica: boolean
medidas_replicadas: [] (copia textual exacta de medidas del establecimiento principal)
```

### Documento

```yaml
documento_id: string
pram_id: FK
visita_id: FK (opcional)
tipo: string (según tabla de documentos requeridos por tipo de visita)
archivo_pdf: url
subido_por: bo | preventor
fecha_subida: date
```

## Reglas de negocio críticas

- **RN-01** — `fecha_0` = `fecha_ocurrencia` del siniestro. Nunca la fecha de denuncia ni la de detección del cambio a mortal.
- **RN-02** — Un siniestro puede tener solo un PRAM activo a la vez. Si ya existe PRAM, no crear uno nuevo.
- **RN-04** — Región del siniestro: se determina con el campo Provincia de la sección 04 del formulario SRT. CABA y GBA → T1 = 72hs. Resto del país → T1 = 7 días.
- **RN-05** — Medidas correctivas (sección 09) NO son obligatorias. Si `sin_medidas: true`, el campo de observaciones SÍ es obligatorio.
- **RN-06** — Firma del representante de trabajadores aplica **solo en T3, T4, T5, T6** (visitas de verificación). NO aplica en T1/T2 (investigación). Plazo: 5 días hábiles desde la primera visita de verificación (T3). Si no se registra → alerta + PDF para SRT.
- **RN-07** — DJ de establecimientos similares es obligatoria (Art. 4.3 Res. 1392/2005). Puede resultar en "no aplica", pero siempre debe registrarse.
- **RN-08** — Medidas replicadas en establecimientos similares son **copia textual exacta** del establecimiento principal, mismo plazo. Sin adaptación automática por establecimiento.
- **RN-10/11** — Fechas de visita calculadas automáticamente, parametrizables. T5/T6 tienen ventana ±15 días (fecha desde / fecha hasta).
- **RN-12** — Notificación incumplimiento a SRT: **24hs** (criterio cliente, prevalece). La Res. 1392/2005 indica 72hs. Valor parametrizable — confirmar default de producción con cliente antes del go-live.
- **RN-13** — Preventor solo ve sus visitas asignadas. No puede cambiar estado del PRAM.
- **RN-15** — El BO puede reasignar visitas entre preventores (cubierto por módulo de visitas existente).
- **Árbol de Causas** — "Distracción del trabajador" y "acto inseguro" son normativamente inválidos como causas raíz (Res. SRT 1392/2005). El sistema muestra advertencia (no bloqueo hard).

## Documentos requeridos por tipo de visita

| Documento | T1 | T2 | T3 | T4 | T5 | T6 | Firmante |
|-----------|:--:|:--:|:--:|:--:|:--:|:--:|---------|
| Informe de Investigación (Árbol de Causas) | ✓ | ✓ | — | — | — | — | — |
| Evaluación de riesgos del puesto/sector | ✓ | — | — | — | — | — | — |
| Medidas de control y fechas límite | ✓ | — | — | — | — | — | — |
| Relevamiento de localizaciones similares | ✓ | — | — | — | — | — | — |
| Acta de instauración de PRAM | ✓ | — | — | — | — | — | Empleador |
| DJ establecimientos similares | ✓ | — | — | — | — | — | Empleador + resp. H&S |
| Acta / constancia de visita | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Rep. trabajadores |
| Fotos / anexos | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Constancia verificación post-medidas | — | — | ✓ | — | — | — | — |
| Constancia verificación loc. similares | — | — | — | ✓ | — | — | — |
| Constancia verificación 6 meses | — | — | — | — | ✓ | — | — |
| Constancia verificación 12 meses / egreso | — | — | — | — | — | ✓ | — |

## Semáforo de completitud

| Color | Condición |
|-------|-----------|
| Gris | Estado `activado` — investigación no iniciada |
| Verde | Documentos requeridos subidos + visitas del período completadas |
| Amarillo | Documentos o visitas pendientes, dentro del plazo |
| Rojo | Vencimientos superados o alertas activas |

## Ambigüedades a resolver antes de codear

1. **PD-03** — Campos de sección 10 pendientes de validación con el cliente (campos propuestos: `implementada`, `fecha_verificacion_real`, `efectos_observados`, `razones_no_aplicacion`). Sin validación hay riesgo normativo en auditoría SRT. Bloquea HU-10.
2. **PD-02 (parcial)** — Egreso anticipado: confirmar qué tipo de visita es la "auditoría final" (¿T6 adelantada o proceso separado?) y quién la autoriza. HU-07 en draft.
3. **QA-005 / R-02** — Campos SAS exactos para excluir `in_itinere` y `robo/asalto con armas` del flujo de activación. Sin confirmar con equipo de integración, F-01 puede activar PRAMs incorrectos. Bloquea HU-03.
4. **RN-12** — Confirmar default de producción para plazo de notificación de incumplimiento (24hs cliente vs 72hs normativa) antes del go-live.
5. **R-01** — Confirmar si la sección 10 requiere ALTER TABLE en la BD de ROAM antes de estimar el esfuerzo de HU-10.

## Orden de implementación sugerido

**Bloque 1 — Activación y ciclo de vida base**
1. HU-01: Activación automática PRAM desde sync SAS
2. HU-02: Activación sobre siniestro existente que cambia a mortal
3. HU-03: Exclusión de siniestros no calificados ⚠️ Bloqueada por QA-005
4. HU-04: Inicio de investigación + asignación de preventor
5. HU-05: Cierre de investigación → transición a seguimiento
6. HU-06: Egreso normativo tras visita final
7. HU-33: Grilla de PRAM activos con filtros

**Bloque 2 — Formulario SRT**
8. HU-08: Secciones 01-08 (datos del accidente + árbol de causas)
9. HU-09: Sección 09 — medidas correctivas
10. HU-11: Alerta por ausencia de firma del representante
11. HU-10: Sección 10 ⚠️ Pendiente validación PD-03 con cliente

**Bloque 3 — Visitas**
12. HU-12: Primera visita investigación T1 (fecha límite por región)
13. HU-13: Visitas adicionales T2
14. HU-14: Verificación post-medidas T3
15. HU-15: Plazo y programación T4 (establecimientos similares)
16. HU-16: Seguimiento 6 meses T5
17. HU-17: Seguimiento 12 meses T6
18. HU-20: Resultado de verificación T4

**Bloque 4 — Establecimientos similares**
19. HU-18: Declaración jurada establecimientos similares
20. HU-19: Replicación de medidas correctivas

**Bloque 5 — Preventor y documentación**
21. HU-21: Ventanilla del preventor (visitas asignadas)
22. HU-22: Registro de resultado de visita
23. HU-23: Carga de documentación PDFs por tipo de visita
24. HU-24: Subida y clasificación PDFs por BO
25. HU-25: Control de documentos faltantes
26. HU-26: Semáforo de completitud
27. HU-27: Devolución de visita al preventor

**Bloque 6 — Reportes PDF y alertas**
28. HU-28: PDF incumplimiento para SRT
29. HU-29: PDF egreso para SRT
30. HU-30: PDF ausencia de firma trabajadores
31. HU-31: Alertas de vencimiento de visitas
32. HU-32: Alertas de notificaciones SRT pendientes
33. HU-34: Cancelación de siniestro

**Deferred**
- HU-07: Egreso anticipado ⚠️ Pendiente confirmación PD-02

## Contexto adicional relevante

- **Sección 10** — Existe en el formulario SRT pero está deshabilitada en ROAM. No construir desde cero: habilitar y extender. Probable ALTER TABLE en BD.
- **Siniestro grave → mortal** — Si un siniestro ATE evoluciona a mortal, el PRAM se activa sobre el registro existente con `fecha_0` = `fecha_ocurrencia` original. El histórico ATE queda en solo lectura.
- **Asignación de preventores** — Manual. Coordinación a cargo de Cristian. Sin automatización por zona geográfica en v1.
- **Integración SAS** — Sync cada 4 horas. Ya existe para otros módulos. Causa "Fatal" en SAS = causa "Muerte" del PRAM.
- **Arquitectura escalable** — PRAM es el primer handler. PESE y otros programas futuros deben poder usarse con la misma base.
- **QA Review disponible** — `9-artifacts/qa-review-pram-001.md` — 40 hallazgos (0 críticos · 7 altos · 23 medios · 10 bajos). Leer antes de implementar cada HU.

## Siguiente paso

```
/sdd-explore pram
→ Leer brief-ia-pram-v1.md como contexto inicial
→ Empezar por Bloque 1 (HU-01 a HU-06 + HU-33)
→ Consultar qa-review-pram-001.md antes de cada HU
```
