---
id: qa-review-pram-001
type: qa-review
modulo: pram
prd-revisado: PRD-Pram-v1.0
hus-revisadas: [HU-1.0.1, HU-1.0.2, HU-1.0.3, HU-1.0.4, HU-1.0.5, HU-1.0.6, HU-1.0.8, HU-1.0.9, HU-1.0.10, HU-1.0.11, HU-1.0.12, HU-1.0.13, HU-1.0.14, HU-1.0.16, HU-1.0.17, HU-1.0.18, HU-1.0.19, HU-1.0.20, HU-1.0.21, HU-1.0.22, HU-1.0.23, HU-1.0.24, HU-1.0.25, HU-1.0.26, HU-1.0.27, HU-1.0.28, HU-1.0.29, HU-1.0.30, HU-1.0.31, HU-1.0.32, HU-1.0.33]
hus-bloqueadas-excluidas: [HU-1.0.7, HU-1.0.15]
total-hallazgos: 40
criticos: 0
altos: 7
medios: 23
bajos: 10
falsos-positivos: 2
status: draft
date: 2026-06-22
---

# QA Review — PRAM

**PRD revisado:** PRD-Pram-v1.0.md (status: draft)
**HUs analizadas:** 31 (2 bloqueadas excluidas del análisis: HU-1.0.7 por PD-02, HU-1.0.15 por PD-01)
**Total hallazgos:** 40 — 0 críticos · 7 altos · 23 medios · 10 bajos
**Falsos positivos resueltos:** 2 (QA-038, QA-041 — RN-15 cubierta por módulo de visitas existente)

---

## Top 5 hallazgos prioritarios

1. **QA-005** — PD-04 bloquea HU-1.0.3: campos SAS exactos para "in itinere" y "robo/asalto con armas" sin confirmar con equipo de integración.
2. **QA-020** — "Primera verificación" para firma del representante de trabajadores no está definida. Afecta HU-1.0.11 y HU-1.0.30.
3. **QA-028** — Solapamiento HU-1.0.15 (bloqueada) / HU-1.0.20 (draft): al desbloquear PD-01 habrá que refactorizar alcances.
5. **QA-013** — Secciones 04/06/07/08 del formulario SRT sin valores de ejemplo — bloquea UAT de HU-1.0.8.

---

## Tabla de hallazgos

| # | HU | Tipo | Severidad | Descripción del problema | Impacto potencial | Recomendación |
|---|-----|------|-----------|--------------------------|-------------------|---------------|
| QA-001 | HU-1.0.1 | Omisión | Medio | Escenario "siniestro con PRAM en egreso detectado de nuevo" queda como pendiente sin escenario Gherkin ni comportamiento definido | Comportamiento indeterminado al redetectar siniestro con PRAM cerrado | Definir comportamiento (ignorar vs crear nuevo PRAM) y escribir escenario Gherkin |
| QA-002 | HU-1.0.1 | Omisión | Medio | `patologia_trazadora: null` desde SAS solo está en acceptance checklist — falta escenario Gherkin | El sync puede comportarse inesperadamente con valores nulos | Agregar escenario de error con `patologia_trazadora: null` |
| QA-003 | HU-1.0.2 | Ambigüedad | Alto | "La alerta incluye días transcurridos desde la ocurrencia" no es testable: no define campo, formato ni fuente del cálculo | El dev puede implementar el cálculo de forma distinta a la esperada | Especificar campo, formato y fórmula: ej. `dias_transcurridos = today - fecha_0` |
| QA-004 | HU-1.0.2 | Omisión | Medio | No define qué datos del siniestro previo se "conservan" al activar PRAM sobre siniestro existente | Puede haber pérdida de datos de investigación previa (riesgo R-04 del PRD) | Listar campos específicos que quedan en solo lectura vs los que se pueden modificar |
| QA-005 | HU-1.0.3 | Ambigüedad | Alto | Campos SAS exactos para "in itinere" y "robo/asalto con armas" desconocidos (PD-04) — la lógica de exclusión no puede codificarse | El filtro de exclusiones no puede implementarse hasta resolver PD-04 | Resolver PD-04 con equipo de integración antes de iniciar HU-1.0.3 |
| QA-006 | HU-1.0.3 | Omisión | Bajo | `tipo_siniestro: null` solo en checklist, sin escenario Gherkin | Comportamiento indeterminado con tipo nulo en SAS | Agregar escenario de error con `tipo_siniestro: null` |
| QA-007 | HU-1.0.4 | No testable | Medio | Happy path calcula fecha con placeholder no concreto — no es un valor de prueba real | No verificable en UAT sin fecha concreta | Reemplazar con valor concreto: ej. `fecha_limite_investigacion: "2026-06-21T09:30"` |
| QA-008 | HU-1.0.4 | Trazabilidad | Medio | RN-15 (reasignación de preventor) mencionada en "Lo que NO cubre" pero sin HU asignada en todo el set | Gap silencioso de cobertura de regla de negocio | Crear HU-1.0.34-PRAM-reasignacion-visita-preventor |
| QA-009 | HU-1.0.5 | Ambigüedad | Medio | Precondición del happy path dice "secciones 01-09 completas" pero HU-1.0.8 deja abierto cuáles secciones son obligatorias | El BO puede cerrar la investigación con secciones críticas incompletas | Alinear con HU-1.0.8 qué secciones son obligatorias para el cierre |
| QA-010 | HU-1.0.5 | Omisión | Medio | No hay escenario de cierre con sección 10 incompleta — ¿el BO puede cerrar sin completar sección 10? | Si sección 10 es obligatoria para el cierre, falta el escenario de bloqueo | Definir si sección 10 es prerequisito para cerrar investigación |
| QA-011 | HU-1.0.5 | Ambigüedad | Bajo | No define qué pasa si la DJ de similares no fue registrada al cerrar — ¿se crea T4 retroactivamente al registrarla después? | El comportamiento del sistema al registrar similares post-cierre es indeterminado | Aclarar si DJ de similares puede registrarse después del cierre y cuándo se genera T4 |
| QA-012 | HU-1.0.6 | Omisión | Medio | No hay escenario de intento de egreso desde estados "activado" o "en investigación" | BO puede intentar egresar antes de tiempo sin recibir error claro | Agregar escenarios de error para egreso en estado inválido |
| QA-013 | HU-1.0.8 | No testable | Alto | Secciones 04, 06, 07, 08 del formulario SRT no tienen valores de ejemplo — no verificables en UAT | Imposible ejecutar UAT del formulario sin datos de prueba | Agregar valores de ejemplo concretos para cada sección del formulario SRT |
| QA-014 | HU-1.0.8 | Omisión | Medio | La narrativa dice "BO y Preventor" pero solo hay happy path desde BO. Falta escenario del Preventor editando el formulario | El rol del Preventor en el formulario queda sin especificar | Agregar escenario con Preventor como actor completando secciones del formulario |
| QA-015 | HU-1.0.8 | Terminología | Bajo | Menciona "12 secciones" del formulario pero el PRD lista 01-09, 11, 12 — la cuenta resulta confusa | Confusión sobre qué secciones existen | Aclarar que las secciones son 01-09, 11 y 12 (sección 10 habilitada como nueva) |
| QA-016 | HU-1.0.9 | Ambigüedad | Medio | Plazos estándar 30/60/90 días desde Fecha 0 — no documenta comportamiento cuando el plazo ya está vencido al registrar | El dev puede bloquear el selector o mostrar advertencia sin definición | Definir qué hace el sistema cuando los plazos estándar ya vencieron |
| QA-017 | HU-1.0.9 | Omisión | Bajo | No hay escenario de modificación de medidas después de cerrar la investigación | No queda claro si las medidas son editables en estado "en seguimiento" | Aclarar si medidas son editables post-cierre y cuáles son las restricciones |
| QA-018 | HU-1.0.10 | Ambigüedad | Alto | No hay escenario del BO completando sección 10 de forma independiente — ¿en qué estados del PRAM es editable? | El dev puede restringir o permitir edición en estados incorrectos | Definir en qué estados del PRAM (investigación/seguimiento) la sección 10 es editable |
| QA-019 | HU-1.0.10 | Omisión | Medio | No hay escenario de sección 10 con establecimientos similares — ¿la sección 10 es global o por establecimiento? | Si es por establecimiento, la implementación requiere múltiples instancias | Aclarar si sección 10 es única por PRAM o tiene una instancia por establecimiento |
| QA-020 | HU-1.0.11 | Ambigüedad | Alto | "Primera verificación" no resuelto: ¿aplica en T1, solo T3, o en todas las visitas? No resuelto en HU ni en PRD | El trigger de notificación a SRT puede activarse en momentos incorrectos | Definir en qué tipo de visita aplica el control de firma del representante de trabajadores |
| QA-021 | HU-1.0.11 | Omisión | Medio | No hay escenario de múltiples visitas con firma pendiente simultánea | Puede haber duplicación de alertas o PDFs sin control | Aclarar comportamiento cuando hay múltiples visitas sin firma en simultáneo |
| QA-022 | HU-1.0.12 | Omisión | Medio | Solo hay happy path para CABA/GBA — falta happy path para "resto del país" (7 días) | La lógica de cálculo para la región "resto del país" no está validada | Agregar happy path con región "resto del país" y `fecha_limite_investigacion = fecha_0 + 7 días` |
| QA-023 | HU-1.0.12 | No testable | Bajo | Happy path muestra "3/8 documentos subidos para T1" sin indicar cuáles son los 5 faltantes | No verificable en UAT sin saber cuáles son los documentos faltantes | Especificar qué documentos están subidos y qué muestra el sistema para los faltantes |
| QA-024 | HU-1.0.16 | Ambigüedad | Medio | Asimetría no justificada: antes de `fecha_desde` bloquea; después de `fecha_hasta` permite con advertencia | La lógica de ventana temporal es inconsistente sin justificación normativa | Documentar el fundamento normativo o de negocio para esta asimetría |
| QA-025 | HU-1.0.17 | Omisión | Medio | No hay escenario de egreso con T6 de establecimiento principal permanentes=true pero instancias de similares pendientes | El BO puede egresar el PRAM con similares sin verificar | Definir si el egreso requiere que T6 de TODOS los similares esté completa |
| QA-026 | HU-1.0.19 | Ambigüedad | Alto | Descripción de medida replicada tiene `[equivalente]` como placeholder — no está definido si es copia exacta o requiere adaptación | Si el dev implementa adaptación manual, la replicación automática no funciona | Definir si la replicación es copia textual exacta o permite edición por establecimiento |
| QA-027 | HU-1.0.19 | Contradicción | Medio | Happy path "sin medidas" dice "replicación manual"; escenario de error posterior muestra replicación automática con confirmación — contradicción interna | El comportamiento de replicación cuando no hay medidas es contradictorio | Resolver: ¿es manual o automática con confirmación cuando no hay medidas? |
| QA-028 | HU-1.0.20 | Trazabilidad | Alto | HU-1.0.20 (draft) y HU-1.0.15 (bloqueada) se solapan: HU-1.0.20 ya documenta `fecha_limite` T4 con PD-01 | Al desbloquear PD-01, habrá solapamiento de alcances entre ambas HUs | Al resolver PD-01, refactorizar: HU-1.0.15 = fechas T4, HU-1.0.20 = resultado de verificación |
| QA-029 | HU-1.0.21 | Datos | Bajo | Formato de fecha inconsistente: `"01/12/2026 – 02/01/2027"` (DD/MM/YYYY) vs YYYY-MM-DD del resto del proyecto | Inconsistencia de formato puede generar errores de parsing | Estandarizar formato de fechas a YYYY-MM-DD en todos los escenarios |
| QA-030 | HU-1.0.23 | Datos | Bajo | Tamaño máximo de archivo `[definir — sugerido 50MB]` — placeholder sin confirmar | Si el límite es incorrecto puede generar rechazo de archivos válidos o aceptación incorrecta | Confirmar con cliente el tamaño máximo de archivo para PDFs |
| QA-031 | HU-1.0.24 | Datos | Bajo | Idem QA-030 — mismo placeholder de tamaño máximo sin valor confirmado | Idem QA-030 | Confirmar con cliente el tamaño máximo de archivo |
| QA-032 | HU-1.0.26 | Ambigüedad | Medio | No hay escenario de PRAM mixto (T3 completada, T5 próxima, T4 vencida) para validar qué color asigna el semáforo | El dev puede implementar lógica de priorización de colores diferente a la esperada | Agregar escenario con múltiples visitas en estados distintos y definir regla de priorización |
| QA-033 | HU-1.0.28 | Ambigüedad | Medio | "Datos del BO firmante" en el PDF no especifica qué campos (¿nombre, cargo, legajo, firma digital?) | El PDF puede generarse con información insuficiente para validez ante SRT | Especificar los campos exactos del BO que deben aparecer en el PDF de incumplimiento |
| QA-034 | HU-1.0.29 | Trazabilidad | Medio | HU-1.0.6 trata generación PDF + cierre de egreso como un solo paso; HU-1.0.29 los separa — inconsistencia en la secuencia | El dev puede implementar el flujo de egreso en secuencia incorrecta | Aclarar si el PDF se genera antes o después del cambio de estado a "egreso" y en cuál HU |
| QA-035 | HU-1.0.30 | Trazabilidad | Medio | HU-1.0.30 y HU-1.0.11 ambas dejan abierto si el flujo de ausencia de firma aplica solo a T3 o a todas las visitas | El control de firma puede no activarse en las visitas correctas | Resolver en conjunto HU-1.0.11 y HU-1.0.30: definir en cuáles tipos de visita aplica |
| QA-036 | HU-1.0.32 | Ambigüedad | Medio | Trigger de alerta de egreso pendiente no claro: ¿al generar el PDF? ¿a las 24hs? ¿cuando quedan 24hs para el vencimiento de 72hs? | La alerta puede dispararse en el momento incorrecto | Definir el trigger exacto: cuándo y bajo qué condición se activa la alerta de egreso pendiente |
| QA-037 | HU-1.0.32 | Contradicción | Bajo | HU-1.0.29 y HU-1.0.32 tienen triggers diferentes para la alerta de egreso pendiente | Doble implementación o implementación incorrecta del trigger | Alinear el trigger entre HU-1.0.29 y HU-1.0.32 |
| ~~QA-038~~ | HU — todas | ~~Trazabilidad~~ | ~~Alto~~ | ~~RN-15 (reasignación de visitas entre preventores) no tiene HU asignada~~ | ~~La funcionalidad de reasignación no se implementará si no tiene HU~~ | **RESUELTO** — RN-15 cubierta por módulo de visitas existente. Agregar referencia de dependencia en PRD PRAM. |
| QA-039 | HU-1.0.5 | Contradicción | Medio | PRD Flujo 2 requiere "secciones 01-09 completas" para cerrar; HU-1.0.8 deja abierto cuáles son obligatorias | El BO puede cerrar con secciones críticas incompletas y el sistema no sabrá si bloquear | Definir en HU-1.0.8 y HU-1.0.5 exactamente qué campos son obligatorios para el cierre |
| QA-040 | HU-1.0.11 | Ambigüedad | Medio | PRD y HU-1.0.11 dejan abierto si la firma del representante aplica en T1 o desde T3 | El control de firma puede activarse en tipo de visita incorrecto | Resolver: ¿en cuál tipo de visita se requiere y controla la firma del representante? |
| ~~QA-041~~ | HU — todas | ~~Trazabilidad~~ | ~~Bajo~~ | ~~RN-15 no solo falta HU — tampoco aparece en backlog del PRD sección 12~~ | ~~Puede perderse en futuros sprints~~ | **RESUELTO** — RN-15 cubierta por módulo de visitas existente. No aplica crear HU-1.0.34. |

---

## Resumen por tipo y severidad

| Tipo | Alto | Medio | Bajo | Total |
|------|------|-------|------|-------|
| Ambigüedad | 4 | 9 | 1 | **14** |
| Omisión | 1 | 9 | 2 | **12** |
| Trazabilidad | 1 | 2 | 1 | **4** (2 resueltos como falsos positivos) |
| No testable | 1 | 1 | 1 | **3** |
| Contradicción | 0 | 2 | 1 | **3** |
| Datos | 0 | 0 | 3 | **3** |
| Terminología | 0 | 0 | 1 | **1** |
| **Total activos** | **7** | **23** | **10** | **40** |

---

## Cobertura PRD → HU

| Feature / Regla del PRD | HUs que lo cubren | Estado |
|-------------------------|-------------------|--------|
| F-01 Activación automática desde SAS | HU-1.0.1, HU-1.0.2, HU-1.0.3 | ✅ |
| F-02 Ciclo PRAM BO + grilla | HU-1.0.4, HU-1.0.5, HU-1.0.6, HU-1.0.7, HU-1.0.33 | ✅ (HU-1.0.7 bloqueada) |
| F-03 Formulario SRT con sección 10 | HU-1.0.8, HU-1.0.9, HU-1.0.10, HU-1.0.11 | ✅ |
| F-04 Gestión de 6 tipos de visita | HU-1.0.12 a HU-1.0.17 | ✅ (HU-1.0.15 bloqueada) |
| F-05 Ventanilla del preventor | HU-1.0.21, HU-1.0.22 | ✅ |
| F-06 Gestión documental | HU-1.0.23, HU-1.0.24, HU-1.0.25 | ✅ |
| F-07 Vista de completitud | HU-1.0.26, HU-1.0.27 | ✅ |
| F-08 Establecimientos similares | HU-1.0.18, HU-1.0.19, HU-1.0.20 | ✅ |
| F-10 Alertas + Notificaciones SRT | HU-1.0.28, HU-1.0.29, HU-1.0.30, HU-1.0.31, HU-1.0.32 | ✅ |
| **RN-15 Reasignación de visitas entre preventores** | **—** | **⚠️ GAP — sin HU** |
