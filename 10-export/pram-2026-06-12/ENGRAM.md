# ENGRAM — Contexto del proyecto: módulo PRAM

> Extracto filtrado del ENGRAM del proyecto para el módulo PRAM.
> Incluye decisiones, términos de dominio y contexto relevante para el desarrollo.

---

## Decisiones de arquitectura

**DEC-001:** Módulo nuevo desde cero — no es una reformulación del ROAM existente. El módulo ROAM queda descartado completamente.

**DEC-002:** Arquitectura multi-programa — el PRAM es el primer tipo de programa preventivo. El diseño debe permitir incorporar PESE y otros programas sin rediseño estructural.

**DEC-003:** Notificaciones a SRT se resuelven con generación de PDF. No hay integración directa con sistemas de la SRT en v1.

---

## Términos del dominio

| Término | Definición |
|---------|-----------|
| **PRAM** | Programa para la Reducción de Accidentes Mortales. Obligatorio para ART ante accidente mortal. Normativa: Res. SRT 1392/2005. |
| **PESE** | Programa para la Eliminación o Sustitución de Exposiciones. Fuera de scope v1. |
| **Siniestro** | Caso de accidente laboral registrado en SAS. El siniestro con Patología Trazadora "Muerte" activa el PRAM. |
| **Patología Trazadora "Muerte"** | Clasificación en SAS equivalente al "accidente mortal" de la Res. 1392/2005. Criterio que dispara la creación de un caso PRAM. |
| **Hito** | Punto de control con plazo regulatorio dentro del ciclo PRAM. Tres hitos: Visita inicial, Verificación 6 meses, Verificación 12 meses. |
| **Exclusión** | Cierre formal del caso PRAM cuando el empleador cumplió con todas las medidas preventivas de forma permanente y la ART lo comunica a la SRT. |
| **Medidas correctivas** | Acciones que la ART indica al empleador para evitar nuevos accidentes similares. Campos: N° causa, Medida correctiva, Hecho, Fecha de ejecución, Fecha de verificación. Lista dinámica. |
| **Ventanilla del preventor** | Vista personalizada del sistema donde el Preventor visualiza sus visitas asignadas y carga el resultado de cada una. |
| **BO (Backoffice)** | Usuario interno de la ART. Gestiona el ciclo completo del caso PRAM: apertura, investigación, medidas, asignación de visitas, cierre. |
| **Preventor** | Usuario de la ART que realiza visitas de verificación en campo. Solo accede a su ventanilla. |
| **Árbol de Causas** | Metodología de investigación de accidentes aprobada por SRT (Circular G.P. y C. Nº 001/2004). Obligatoria para la investigación del accidente mortal en el PRAM. |
| **Empleador** | Empresa en cuyo establecimiento ocurrió el accidente mortal. Objeto de las medidas correctivas y las visitas. |
| **NRO ROAM** | Identificador único del caso PRAM en el módulo — proviene de SAS. |

---

## Plazos regulatorios — Res. SRT 1392/2005

| Hito | Plazo | Tolerancia |
|------|-------|-----------|
| Visita inicial | 3 días desde el vencimiento del plazo de las medidas correctivas | — |
| Verificación 6 meses | 6 meses desde la Fecha de Ocurrencia del accidente | ±15 días |
| Verificación 12 meses | 12 meses desde la Fecha de Ocurrencia del accidente | ±15 días |
| Notificación de exclusión a SRT | 72 hs desde la visita de cierre | — |
| Alerta previa | 15 días antes de cada vencimiento | — |

---

## Contexto no obvio

**CTX-001:** BO y Preventor tienen vistas distintas. El BO gestiona el ciclo completo; el Preventor solo ve sus visitas asignadas. No son roles intercambiables.

**CTX-002:** La integración con SAS ya está resuelta a nivel de infraestructura. Este módulo solo agrega la lógica de filtrado: identificar siniestros con Patología Trazadora "Muerte" para activar el flujo PRAM.

**CTX-003:** Los plazos del PRAM son regulatorios (Res. 1392/2005), no configurables. El sistema debe calcularlos automáticamente desde la fecha del accidente y alertar antes del vencimiento.

**CTX-004:** El incumplimiento de plazos PRAM por parte de la ART tiene consecuencias normativas directas. El control de hitos no es una feature de comodidad — es un requisito de compliance.

**CTX-005:** SIMP es el sistema en curso del que este módulo forma parte. La integración con SAS es la única integración externa definida. El sistema de notificaciones de SIMP ya está construido — solo requiere parametrización de las nuevas alertas PRAM.

---

## Correcciones (supuestos que resultaron falsos)

**COR-001:** Scope inicial era reformular ROAM para PESE y PRAM. Corregido: módulo nuevo desde cero, solo PRAM en v1. ROAM y PESE descartados.

---

## Fuera de scope v1

- PESE y otros programas preventivos — se incorporarán en versiones futuras
- Gestión del empresario principal/contratista (Res. 1392 Art. 1) — v2
- Integración directa con SRT — reemplazada por generación de PDF
- Escritura de vuelta a SAS — solo integración de entrada
- Módulo ROAM existente — descartado completamente

---

*Extracto generado: 2026-06-12 — dda-export*
