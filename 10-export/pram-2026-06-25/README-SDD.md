---
id: readme-sdd-pram
type: readme-sdd
modulo: pram
proyecto: SIMP-PRAM
date: 2026-06-25
---

# PRAM — Documentación lista para SDD

**Proyecto:** SIMP — Sistema de Medicina Preventiva
**Módulo:** PRAM — Gestión del Programa para la Reducción de Accidentes Mortales
**Normativa:** Resolución SRT 1392/2005
**Fecha de export:** 2026-06-25
**Estado del módulo:** PRD aprobado · 34 HUs en draft · QA Review completado

---

## Qué hay en este directorio

| Archivo | Qué es |
|---------|--------|
| `ENGRAM.md` | Contexto del proyecto, decisiones arquitectónicas, términos del dominio y definiciones pendientes |
| `2-brief/brief-pram-001.md` | Brief de discovery: pain points, actores, features solicitadas y restricciones |
| `4-prd/PRD-Pram-v1.0.md` | Definición completa del módulo: flujos, reglas de negocio, estados, alertas, documentos requeridos |
| `5-hu/*.md` | 34 Historias de Usuario en Gherkin con criterios de aceptación, escenarios de error y reglas de negocio |
| `8-diagrams/pram-bpmn.md` | Diagrama BPMN del flujo principal PRAM |
| `8-diagrams/pram-estados.md` | Diagrama de estados del ciclo PRAM |
| `8-diagrams/pram-secuencia.md` | Diagrama de secuencia de activación y sync SAS |
| `9-artifacts/brief-ia-pram-v1.md` | **Brief para Claude Code** — punto de entrada para el pipeline SDD |
| `9-artifacts/qa-review-pram-001.md` | QA Review estático: 40 hallazgos (0 críticos · 7 altos · 23 medios · 10 bajos) |

---

## Orden de lectura recomendado

1. **`ENGRAM.md`** — contexto del proyecto y decisiones ya tomadas (leer primero, siempre)
2. **`9-artifacts/brief-ia-pram-v1.md`** — resumen ejecutivo del módulo + orden de implementación + ambigüedades pendientes
3. **`4-prd/PRD-Pram-v1.0.md`** — definición completa con flujos, reglas y tabla de documentos
4. **`9-artifacts/qa-review-pram-001.md`** — leer antes de implementar cada HU
5. **`5-hu/`** — las HUs en el orden del brief IA
6. **`8-diagrams/`** — flujos visuales como referencia

---

## Cómo usar este export

### Con Claude Code directamente

```
1. Abrí una sesión de Claude Code
2. Pegá el contenido de 9-artifacts/brief-ia-pram-v1.md como contexto inicial
3. Indicá el bloque de implementación a iniciar (ej: "Bloque 1 — Activación")
4. Antes de cada HU, consultá qa-review-pram-001.md para los hallazgos de esa HU
```

### Con el pipeline SDD

```
/sdd-explore pram
→ Input: brief-ia-pram-v1.md
→ Empezar por Bloque 1 (HU-01 a HU-06 + HU-33)
```

### Con DDA en otro repo

```
cp -r . tu-repo/
/dda-continue pram
```

---

## Definiciones pendientes activas

| # | Descripción | HUs afectadas | Impacto en desarrollo |
|---|-------------|---------------|----------------------|
| PD-03 | Campos de sección 10 pendientes de validación con cliente | HU-10 | No bloquea desarrollo, sí la certificación normativa ante SRT. Validar antes de iniciar HU-10. |
| PD-02 (parcial) | Tipo de visita para auditoría final en egreso anticipado y quién autoriza | HU-07 | HU-07 en draft. No bloquea el resto del módulo. |
| QA-005 | Campos SAS exactos para excluir in_itinere y robo/asalto | HU-03 | HU-03 no puede implementarse hasta confirmación con equipo de integración. |

---

## Riesgos a resolver antes del go-live

| # | Riesgo | Acción |
|---|--------|--------|
| R-01 | Sección 10 puede requerir ALTER TABLE en BD de ROAM | Revisar esquema de BD antes de estimar HU-10 |
| R-03 | Default 24hs vs 72hs para notificación de incumplimiento | Confirmar con cliente antes del go-live |

---

## Próximos pasos del proyecto

- NST-001: Guido envía listado completo de documentos requeridos por tipo de visita
- NST-002: Guido envía documento con plazos y cadencias de seguimientos
- NST-004: Horizonte define modalidad de integración SRT para PRAM y autoasegurados

---

## Resumen de HUs por bloque

| Bloque | HUs | Estado |
|--------|-----|--------|
| 1 — Activación y ciclo base | HU-01, HU-02, HU-03, HU-04, HU-05, HU-06, HU-33 | draft (HU-03 bloqueada por QA-005) |
| 2 — Formulario SRT | HU-08, HU-09, HU-10, HU-11 | draft (HU-10 pendiente PD-03) |
| 3 — Visitas | HU-12, HU-13, HU-14, HU-15, HU-16, HU-17, HU-20 | draft |
| 4 — Establecimientos similares | HU-18, HU-19 | draft |
| 5 — Preventor y documentación | HU-21, HU-22, HU-23, HU-24, HU-25, HU-26, HU-27 | draft |
| 6 — Reportes PDF y alertas | HU-28, HU-29, HU-30, HU-31, HU-32, HU-34 | draft |
| Deferred | HU-07 | draft (pendiente PD-02) |

**Total: 34 HUs** · 0 bloqueadas · 1 deferred · 33 implementables

---

*Generado por DDA — 2026-06-25*
