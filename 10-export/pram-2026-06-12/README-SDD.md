---
id: readme-sdd-pram
type: readme-sdd
modulo: pram
proyecto: Gestión de Programas Preventivos
date: 2026-06-12
---

# PRAM — Documentación lista para desarrollo

**Proyecto:** Gestión de Programas Preventivos (SIMP)
**Módulo:** PRAM — Programa para la Reducción de Accidentes Mortales
**Fecha de export:** 2026-06-12
**Normativa:** Res. SRT 1392/2005

---

## Qué hay en este directorio

| Archivo | Qué es |
|---------|--------|
| `ENGRAM.md` | Contexto del proyecto: decisiones, términos de dominio, plazos regulatorios |
| `2-brief/brief-pram-001.md` | Análisis de pain points, actores y features — aprobado |
| `4-prd/PRD-Pram-v1.0.md` | Definición completa del módulo: flujos, estados, reglas de negocio — aprobado |
| `5-hu/*.md` | 15 Historias de Usuario en Gherkin — draft (ver nota abajo) |

---

## Orden de lectura recomendado

1. **`ENGRAM.md`** — empezá acá. Términos del dominio, plazos regulatorios fijos y decisiones de arquitectura que aplican a todo el módulo.
2. **`2-brief/brief-pram-001.md`** — el problema del cliente, actores y pain points.
3. **`4-prd/PRD-Pram-v1.0.md`** — la definición completa: flujos, máquina de estados, reglas de negocio, alertas y contenido del PDF.
4. **`5-hu/`** — las 15 HUs con criterios de aceptación en Gherkin. Leer en orden numérico (HU-1.0.1 → HU-1.0.15).

---

## Resumen del módulo

El módulo PRAM gestiona el ciclo completo del Programa para la Reducción de Accidentes Mortales dentro de SIMP. Es un módulo **nuevo desde cero** — no es una reformulación del ROAM existente.

**Actores:**
- **BO (Backoffice):** gestión completa del caso — apertura, investigación, medidas, asignación de visitas, cierre.
- **Preventor:** accede solo a su ventanilla — ve visitas asignadas y carga resultados.
- **Sistema:** crea automáticamente el caso al recibir siniestros con Patología Trazadora "Muerte" desde SAS.

**Estados del caso:**
```
Pendiente → Activo → En proceso → Cerrado (terminal)
                  ↘             ↗ (Continuar)
                   En proceso → Incumplimiento → Activo (Reactivar)
Pendiente → Desestimado (terminal)
```

**Flujo resumido:**
1. SAS envía siniestro con Patología Trazadora "Muerte" → Sistema crea caso en estado **Pendiente**
2. BO abre el caso: completa investigación (Árbol de Causas) + carga medidas correctivas → estado **Activo**; sistema genera 3 visitas automáticamente
3. BO asigna visita a Preventor → estado **En proceso**
4. Preventor carga resultado por medida correctiva
   - Todas Sí → BO decide **Cerrar** (terminal) o **Continuar** (vuelve a Activo)
   - Al menos un No → sistema transiciona automáticamente a **Incumplimiento**
5. Desde Incumplimiento: BO genera PDF para SRT/ATL y/o reactiva el caso

---

## Integraciones y sistemas existentes

| Sistema | Tipo | Estado |
|---------|------|--------|
| SAS | Entrada (recepción de siniestros) | Integración ya desarrollada — este módulo agrega solo el filtro por Patología Trazadora "Muerte" |
| Sistema de notificaciones SIMP | Interno | Ya desarrollado — solo requiere parametrización de alertas PRAM |

---

## Plazos regulatorios (Res. SRT 1392/2005) — NO configurables

| Visita | Fecha calculada | Tolerancia |
|--------|----------------|-----------|
| Visita inicial | MAX(Fecha Ejecución medidas) + 3 días `[CONFIRMAR]` | — |
| Verificación 6 meses | Fecha Ocurrencia + 6 meses | ±15 días |
| Verificación 12 meses | Fecha Ocurrencia + 12 meses | ±15 días |
| Alerta previa a cada visita | 15 días antes del vencimiento | — |

---

## Estado de las HUs

Las 15 HUs están en estado `draft`. Contienen `[SUGERENCIA]` que requieren confirmación del cliente antes de pasar a `aprobado`. **El desarrollo puede arrancar** con las HUs en draft — las sugerencias no bloquean la implementación de los flujos principales.

### [SUGERENCIA] pendientes de confirmar

| HU | Sugerencia |
|----|-----------|
| HU-1.0.1 | Comportamiento ante NRO ROAM duplicado y Patología Trazadora nula |
| HU-1.0.2 | Columnas y filtros de la bandeja del BO |
| HU-1.0.3 | Manejo de edición concurrente (dos BOs abren el mismo caso Pendiente simultáneamente) |
| HU-1.0.5 | Submit separado (investigación / medidas) vs. un único submit final |
| HU-1.0.6 | Fórmula exacta de Visita inicial = MAX(Fecha Ejec.) + 3 días; visita calculada en el pasado |
| HU-1.0.7 | Si la reasignación de preventor está en alcance v1 |
| HU-1.0.8 | Si el Preventor puede ver la sección de investigación (Árbol de Causas) o solo denuncia + medidas |
| HU-1.0.9 | Regla de cumplimiento general: ¿"al menos una No" = Incumplimiento de la visita? |
| HU-1.0.11 | Manejo de decisión concurrente (dos BOs deciden Cerrar/Continuar simultáneamente) |
| HU-1.0.13 | Comportamiento de alerta cuando la visita ya fue realizada |
| HU-1.0.14 | PDF acumulativo vs. uno por visita; en qué momento exacto se genera |
| HU-1.0.15 | Contenido exacto del PDF de incumplimiento |

---

## No hay [POR DEFINIR] bloqueantes

Todos los [POR DEFINIR] del PRD (PD-01 a PD-04) están resueltos.

---

## Fuera de scope v1

- PESE y otros programas preventivos
- Gestión del empresario principal/contratista (Res. 1392 Art. 1)
- Integración directa con SRT (reemplazada por generación de PDF)
- Escritura de vuelta a SAS
- ABM del catálogo de medidas correctivas
- Módulo ROAM existente (descartado)

---

## Próximos pasos

- **NST-002:** Gestión de empresario principal/contratista (Res. 1392 Art. 1) — v2
- **NST-003:** PESE — cuando se incorpore, relevar resolución normativa específica

---

*Generado por DDA — 2026-06-12*
