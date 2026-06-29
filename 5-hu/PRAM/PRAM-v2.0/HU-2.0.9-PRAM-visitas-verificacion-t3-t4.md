---
id: HU-2.0.9-PRAM-visitas-verificacion-t3-t4
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.9-PRAM — Visitas de verificación post-medidas: T3 y T4 en establecimientos similares

## Narrativa Principal

**Como** BO,
**quiero** que las visitas de verificación T3 (post-medidas en el establecimiento principal) y T4 (en cada establecimiento similar) se creen automáticamente con sus fechas calculadas, y poder registrar el resultado de cada una desde la ventanilla correspondiente,
**para** asegurar que la implementación de medidas sea verificada dentro de los plazos normativos y generar las notificaciones a SRT cuando corresponda.

## Contexto de Dominio

- **T3 — SEGUIMIENTO PRAM:** Visita de verificación que confirma si las medidas correctivas de sección 09 fueron implementadas en el establecimiento principal. Se crea automáticamente al cerrar la investigación, solo si hay medidas registradas.
- **T4 — SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR (STRO):** Visita de verificación en cada establecimiento similar. Se crea automáticamente cuando se registra la DJ con similares (HU-2.0.11). Una T4 por similar.
- **fecha_limite_medidas:** Fecha hasta la cual el empleador debe implementar las medidas correctivas (configurada en sección 09). Es el punto de referencia para calcular T3 y T4.
- **Incumplimiento:** Resultado de visita = "Medidas no implementadas". Obliga al BO a notificar a la SRT dentro de 24hs (RN-15).

## Criterios de Aceptación

### Happy Path

#### Escenario A: Sistema crea T3 automáticamente al cerrar investigación con medidas
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"`
Y la sección 09 tiene `fecha_limite_medidas: "2026-08-17"` (2 medidas registradas),
**Cuando** el BO hace clic en "Cerrar investigación" y el sistema valida los prerrequisitos (HU-2.0.3),
**Entonces** el sistema crea automáticamente la visita:
```
tipo: "T3"
nombre_dropdown: "SEGUIMIENTO PRAM"
fecha_limite: "2026-08-21" (2026-08-17 + 3 días hábiles)
estado: "Pendiente"
establecimiento: "principal"
pram_id: "PRAM-2026-0045"
```
Y muestra en Tab Visitas la nueva visita T3 con badge "Pendiente"
Y registra en historial: `"Visita T3 creada automáticamente. Fecha límite: 2026-08-21."`

---

#### Escenario B: Sistema crea T4 por cada similar al registrar establecimientos similares
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_seguimiento"`
Y `fecha_limite_medidas: "2026-08-17"`
Y el BO registra 2 establecimientos similares en HU-2.0.11 (Establecimiento A y Establecimiento B),
**Cuando** el BO confirma la DJ con la lista de similares,
**Entonces** el sistema crea automáticamente 2 visitas T4:
```
visita_1: { tipo: "T4", nombre_dropdown: "SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR (STRO)",
            fecha_limite: "2026-08-24" (2026-08-17 + 7 días),
            establecimiento: "Establecimiento A", estado: "Pendiente" }
visita_2: { tipo: "T4", nombre_dropdown: "SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR (STRO)",
            fecha_limite: "2026-08-24",
            establecimiento: "Establecimiento B", estado: "Pendiente" }
```
Y muestra ambas visitas en Tab Visitas con sus establecimientos identificados
Y registra en historial: `"2 visitas T4 creadas automáticamente (1 por establecimiento similar). Fecha límite: 2026-08-24."`

---

#### Escenario C: Preventor registra resultado T3 "Medidas implementadas"
**Dado que** la visita T3 de `"PRAM-2026-0045"` tiene `estado: "Pendiente"` y está asignada al preventor `"preventor_id: P-021"`,
**Cuando** el preventor accede a la visita en su ventanilla
Y registra: `{ resultado: "Medidas implementadas", observaciones: "Todas las medidas fueron ejecutadas según el plan.", fecha_visita: "2026-08-19" }`
Y sube constancia PDF de verificación post-medidas,
**Entonces** el sistema actualiza la visita a `estado: "Completada"`
Y notifica al BO: `"Visita T3 completada. Resultado: Medidas implementadas."`
Y registra en historial del PRAM: `"Visita T3 completada por P-021 el 2026-08-19. Resultado: Medidas implementadas."`

---

#### Escenario D: Preventor registra resultado T3 "Medidas no implementadas" → alerta al BO
**Dado que** la visita T3 de `"PRAM-2026-0045"` tiene `estado: "Pendiente"`,
**Cuando** el preventor registra `{ resultado: "Medidas no implementadas", observaciones: "El empleador no instaló el resguardo en prensa PH-04. Manifestó falta de presupuesto." }`
Y confirma el resultado,
**Entonces** el sistema actualiza la visita a `estado: "Completada con incumplimiento"`
Y genera alerta al BO: `"⚠️ T3 con incumplimiento en PRAM-2026-0045. Plazo para notificar a SRT: 24hs. Vence: 2026-08-20 09:00."`
Y el badge de alerta aparece en la grilla principal del PRAM
Y registra en historial: `"Visita T3 con incumplimiento. Alerta de notificación SRT creada. Vence 2026-08-20 09:00."`

---

#### Escenario E: Preventor registra T4 en un similar — las demás T4 no se afectan
**Dado que** existen 2 visitas T4 para `"PRAM-2026-0045"` (una para Establecimiento A, una para Establecimiento B), ambas en estado "Pendiente",
**Cuando** el preventor asignado a la T4 de Establecimiento A registra `{ resultado: "Medidas implementadas" }`,
**Entonces** la T4 de Establecimiento A cambia a `estado: "Completada"`
Y la T4 de Establecimiento B permanece en `estado: "Pendiente"` sin modificaciones
Y el BO puede visualizar el estado de cada T4 por establecimiento en Tab Visitas

---

### Escenarios de Error / Edge Cases

#### Escenario: Al cerrar investigación sin medidas → T3 no se crea
**Dado que** el PRAM `"PRAM-2026-0046"` tiene sección 09 con `medidas: []` y `sin_medidas: true` (se registraron observaciones en lugar de medidas),
**Cuando** el BO cierra la investigación,
**Entonces** el sistema NO crea visita T3
Y el sistema crea T5 y T6 normalmente
Y registra en historial: `"T3 no creada: investigación cerrada sin medidas correctivas en sección 09."`

---

#### Escenario: T3 vence sin completar → alerta al BO
**Dado que** la visita T3 de `"PRAM-2026-0045"` tiene `fecha_limite: "2026-08-21"` y `estado: "Pendiente"`
Y hoy es `"2026-08-22"` (un día después del vencimiento),
**Cuando** el sistema evalúa visitas vencidas (job diario),
**Entonces** el sistema genera alerta al BO: `"⚠️ Visita T3 vencida en PRAM-2026-0045. Fecha límite: 2026-08-21."`
Y el badge "Alerta" aparece en la columna Alerta de la grilla del PRAM
Y la visita muestra estado `"Pendiente (vencida)"` en Tab Visitas

---

#### Escenario: Preventor completa T4 con resultado "Medidas no implementadas" en establecimiento similar
**Dado que** existe la visita `visita_t4: { id: "VIS-T4-002", tipo: "T4", establecimiento_similar_id: "SIM-001", estado: "Pendiente" }` asociada al PRAM `pram_id: "PRAM-2026-0045"`,
**Cuando** el preventor registra el resultado de la T4 con `resultado: "Medidas no implementadas"` y `observaciones: "El establecimiento no implementó las medidas correctivas pese al plazo acordado"`,
**Entonces** el sistema guarda la visita con `estado: "Completada con incumplimiento"` y `resultado: "Medidas no implementadas"`
Y genera una alerta urgente al BO: `"⚠️ T4 con incumplimiento en establecimiento similar SIM-001 del PRAM PRAM-2026-0045. Plazo para notificar a SRT: 24hs. Vence: {fecha_t4_completada + 24hs}."`
Y el BO tiene 24 horas para generar el PDF de incumplimiento para este similar (ver HU-2.0.15)
Y registra en historial: `"Visita T4 PRAM-2026-0045 completada con incumplimiento en SIM-001. Alerta SRT generada."`

---

#### Escenario: Similares agregados después de cerrar investigación → T4 creada retroactivamente
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `estado: "en_seguimiento"` y NO tenía similares al cerrar la investigación
Y `fecha_limite_medidas: "2026-08-17"`,
**Cuando** el BO agrega un establecimiento similar en Tab Seguimiento (DJ retroactiva),
**Entonces** el sistema crea 1 visita T4 con `fecha_limite: "2026-08-24"` (fecha_limite_medidas + 7 días)
Y si la fecha límite ya pasó → la visita se crea con estado `"Pendiente (vencida)"` e incluye badge de alerta
Y registra en historial: `"T4 creada retroactivamente para Establecimiento C. Fecha límite: 2026-08-24."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido — T3 no se crea sin medidas → cubierto: Escenario (cerrar sin medidas)
- [x] T4 sin similares → cubierto: RN-09 — T4 solo si hay DJ con similares confirmados
- [x] Resultado de incumplimiento → cubierto: Escenario D (T3 incumplimiento), Escenario (T4 incumplimiento en similar), Escenario E (T4 por similar independientes)
- [x] Acción en estado inválido → cubierto: T3 se crea solo en estado "en_seguimiento"; preventor no puede editar resultado ya registrado
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos usuarios registrando resultado en la misma visita simultáneamente

## Datos y Reglas de Negocio

- **RN-09:** T4 solo se genera si existen establecimientos similares confirmados con DJ cargada (HU-2.0.11). Sin DJ, no hay T4.
- **RN-15:** Resultado "Medidas no implementadas" en T3 o T4 → BO debe notificar a SRT dentro de 24hs.
- T3 se calcula: `fecha_limite_medidas + 3 días hábiles` (excluye sábados, domingos y feriados nacionales).
- T4 se calcula: `fecha_limite_medidas + 7 días corridos`.
- Una T4 por establecimiento similar. N similares → N visitas T4 independientes.
- T3 solo se crea si hay medidas registradas en sección 09. Si solo hay observaciones (sin medidas), T3 no aplica.
- Las visitas T3 y T4 son independientes entre sí: el resultado de una T4 no afecta el estado de las otras T4 ni de la T3.

## Lo que NO cubre esta HU

- Creación automática de T5 y T6 → HU-2.0.10
- Registro de establecimientos similares y DJ → HU-2.0.11
- Cierre de investigación (transición de estado que dispara la creación de T3) → HU-2.0.3
- Generación del PDF de incumplimiento a SRT cuando T3/T4 detectan incumplimiento → HU-2.0.15
- Subida y clasificación de documentos de la visita (constancias, fotos) → HU-2.0.13
- Semáforo de completitud que evalúa documentos de T3/T4 → HU-2.0.14
- Alertas de vencimiento de T3/T4 (lógica general de alertas) → HU-2.0.16

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.3-PRAM-ciclo-inicio-cierre-investigacion
    tipo: bloqueante
    motivo: >
      La creación automática de T3 ocurre al cerrar la investigación.
      HU-2.0.3 define ese evento disparador.

  - id: HU-2.0.6-PRAM-medidas-correctivas-seccion09-seguimiento-seccion10
    tipo: bloqueante
    motivo: >
      fecha_limite_medidas (sección 09) es la base de cálculo para T3 y T4.
      Sin ese valor no es posible calcular las fechas límite de las visitas.

  - id: HU-2.0.11-PRAM-establecimientos-similares-dj-replicacion
    tipo: referencial
    motivo: >
      El registro de la DJ con similares es el evento que dispara la
      creación automática de las visitas T4 (una por similar).

  - id: HU-2.0.12-PRAM-ventanilla-preventor
    tipo: referencial
    motivo: >
      El preventor registra el resultado de T3 y T4 desde su ventanilla.
      HU-2.0.12 define esa pantalla y el flujo de registro de resultado.

  - id: HU-1.0.14-PRAM-verificacion-post-medidas-t3
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza HU-1.0.14 (T3) y HU-1.0.15 (T4) de v1.0, fusionando
      ambas visitas de verificación en una sola HU v2.0.
```

## Acceptance Checklist

- [ ] Confirmar si el cálculo de "3 días hábiles" para T3 usa un calendario de feriados nacional o si hay una lista configurable de feriados en el sistema.
- [x] T4 con incumplimiento genera la misma alerta de 24hs que T3 — **confirmado** (QA2-008 resuelto). Ver Escenario (T4 incumplimiento en establecimiento similar).
- [ ] Confirmar qué sucede si el empleador implementa las medidas parcialmente (ej: solo 1 de 3 medidas). ¿El resultado es binario (implementadas / no implementadas) o admite "parcialmente implementadas"?
- [ ] Confirmar si el BO puede reasignar el preventor de una T4 de un similar específico desde Tab Visitas, de forma independiente a las demás T4.
