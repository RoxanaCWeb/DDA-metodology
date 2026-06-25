---
epic: PRAM
roles: BO, Preventor
status: aprobado
---

# PRD: PRAM — Gestión del Programa para la Reducción de Accidentes Mortales

**Versión:** 1.0
**Módulo:** Gestión de Programas Preventivos — handler PRAM
**Normativa:** Resolución SRT 1392/2005 (modifica Res. 1721/2004)
**Fecha:** 2026-06-17
**Origin:** brief-pram-001.md v1.2

---

## 1. Visión General

### 1.1 Problema

La normativa SRT obliga a las ART a gestionar el PRAM en forma completa y
auditada por cada accidente mortal. El módulo ROAM existente en SIMP no
implementa este ciclo: no hay activación automática, los tipos de visita no
están predefinidos, los plazos normativos no se calculan automáticamente, la
sección 10 del formulario SRT (seguimiento de medidas) está deshabilitada, y
no hay gestión de establecimientos similares. El BO opera fuera del sistema
con riesgo de incumplimiento normativo y sin trazabilidad auditada.

### 1.2 Objetivo

Construir el módulo **Gestión de Programas Preventivos** con el handler PRAM
como primera instancia, dentro de una arquitectura escalable a PESE y otros
programas futuros.

El módulo debe permitir al BO gestionar el ciclo completo PRAM desde la
activación por siniestro mortal importado de SAS hasta el egreso normativo
del empleador, con cálculo automático de plazos, gestión de 6 tipos de visita,
formulario SRT con sección 10 habilitada, establecimientos similares,
documentación clasificada y semáforo de completitud.

### 1.3 Alcance

**Incluido en v1:**

| Feature | Descripción |
|---------|-------------|
| F-01 | Activación automática PRAM desde SAS (sync cada 4 horas) |
| F-02 | Gestión del ciclo PRAM por BO (estados, transiciones, egreso) |
| F-03 | Formulario de investigación SRT con sección 10 habilitada |
| F-04 | Gestión de visitas (6 tipos predefinidos con fechas automáticas) |
| F-05 | Ventanilla del preventor |
| F-06 | Gestión documental por siniestro (PDF upload clasificado) |
| F-07 | Vista BO de completitud (semáforo) |
| F-08 | Establecimientos similares (declaración jurada + verificación) |
| F-10 | Alertas de vencimiento al BO y preventor |

**Excluido en v1:**

| Item excluido | Motivo | Origen |
|---------------|--------|--------|
| F-09: Indicadores y métricas | Could; no justificado en alcance v1 | Priorización — defer a v2 |
| F-11: Generación TXT para SRT | Formato específico PRAM no definido. Pendiente con Horizonte. | Equipo — "Dudas pendientes con Horizonte" (brief) |
| F-12: Integración directa con SRT | Sin API SRT disponible. Notificaciones como PDF. | Cliente — "No integración directa con la SRT en v1" |
| F-13: Asignación automática de preventores | Automatización por zona geográfica es futura. | Cliente — "Asignación manual en v1; coordinación a cargo de Cristian" |
| F-14: PESE y otros programas preventivos | Fuera de scope explícito en v1. | Cliente — "Solo PRAM en v1" |
| Formularios nativos digitales | Primera iteración con PDFs. | Cliente — "Primera iteración documental con PDFs" |
| Gestión del empleador contratista (Art. 4°) | Complejidad de diseño; fuera de alcance v1. | Equipo — descartado para v1 |

### 1.4 Supuestos

1. La integración con SAS está resuelta. El proceso de sync de 4 horas ya existe para otros módulos.
2. Los campos de cabecera del siniestro (RAR, SVCC, datos del trabajador, empleador) llegan readonly desde SAS y no se modifican desde SIMP.
3. El formulario SRT de 12 secciones existe en ROAM. La sección 10 está deshabilitada; debe habilitarse (no construirse desde cero).
4. La asignación de preventores es manual. El BO elige el preventor en cada PRAM.
5. Las notificaciones a la SRT se generan como reportes PDF. No hay integración directa.
6. Todos los plazos normativos son parametrizables; los valores por defecto son los normativos.
7. El módulo está diseñado como motor genérico de programas; PRAM es el primer handler.
8. Las exclusiones del PRAM (in itinere, robo/asalto con armas) se determinan desde campos del siniestro disponibles en SAS.

### 1.5 Criterios de Éxito

1. El BO puede gestionar el ciclo PRAM completo dentro del sistema para un siniestro mortal, desde la activación hasta el egreso, sin herramientas externas.
2. Las fechas límite de todas las visitas se calculan automáticamente desde la fecha del accidente.
3. El semáforo de completitud permite al BO identificar siniestros con documentos o visitas pendientes en menos de 30 segundos.
4. Los reportes PDF de notificación a SRT (incumplimiento, egreso, ausencia de firma de trabajadores) se generan desde el sistema.
5. El sistema provee trazabilidad suficiente para demostrar cumplimiento normativo ante una auditoría SRT.

---

## 2. Conceptos Clave

| Término | Definición |
|---------|------------|
| PRAM | Programa para la Reducción de Accidentes Mortales. Regulado por Res. SRT 1392/2005. Se activa ante accidentes mortales laborales. |
| Fecha 0 | Fecha de ocurrencia del accidente. Es el punto de referencia de todos los plazos del PRAM. |
| Patología trazadora | Campo en SAS que identifica el tipo de siniestro. Para PRAM: valor "Muerte". |
| Árbol de Causas | Metodología de investigación obligatoria del PRAM. Enfoque multicausal. Excluye "distracción" y "acto inseguro" como causas. |
| FPA | Factor Potencial de Accidente. Disfunción sistémica detectada en la investigación que trasciende el accidente puntual. Se replica en establecimientos similares. |
| Establecimientos similares | Puestos/sectores/establecimientos con condiciones iguales o similares a las que causaron el accidente. El empleador los declara en una declaración jurada (Art. 4.3 Res. 1392/2005). |
| Sección 10 | Sección del formulario SRT "Seguimiento de implementación de medidas". Núcleo del seguimiento PRAM. Deshabilitada en ROAM; se habilita en este módulo. |
| Egreso | Cierre formal del PRAM. Se habilita tras la visita final de 12 meses. La ART comunica a la SRT dentro de las 72hs. |
| ATL | Área Técnica Legal de la SRT. Recibe derivaciones por incumplimientos. Flujo interno a la SRT, sin interfaz con SIMP. |

---

## 3. Roles de Usuario

| Rol | Descripción | Permisos en este módulo |
|-----|-------------|------------------------|
| BO (Backoffice) | Gestor del ciclo completo del PRAM | Activar PRAM, transicionar estados, asignar preventores, completar formulario SRT, registrar medidas y establecimientos similares, generar reportes PDF, cerrar programa (egreso), acceder al semáforo de completitud |
| Preventor | Profesional que ejecuta visitas en terreno | Ver sus visitas asignadas, registrar resultado de visita, subir PDFs de documentación requerida, completar secciones del formulario en su visita |
| Empleador | Actor externo (sin login en SIMP) | Firma documentos físicos: declaración jurada de establecimientos similares, acta de instauración de PRAM |
| Trabajador / Delegado gremial | Actor externo (sin login en SIMP) | Firma el formulario de investigación y las constancias de visita |
| SRT | Organismo regulador externo (sin login en SIMP) | Recibe reportes PDF generados por SIMP: notificaciones de incumplimiento, egreso, ausencia de firma |

---

## 4. Capacidades Afectadas

### Nuevas capacidades

- Ciclo de vida del PRAM con estados y transiciones
- Activación automática desde sync SAS
- Gestión de 6 tipos de visita predefinidos con fechas calculadas
- Gestión de establecimientos similares (declaración jurada + visitas acopladas)
- Sección 10 del formulario SRT habilitada y operativa
- Alertas de vencimiento normativo
- Ventanilla del preventor
- Semáforo de completitud por siniestro

### Capacidades reformuladas desde ROAM

| Capacidad | Origen | Qué cambia | Riesgo |
|-----------|--------|-----------|--------|
| Formulario SRT (secciones 01-09, 11, 12) | ROAM | Se mantiene; se habilita sección 10 | ALTER TABLE probable (sección 10 deshabilitada en BD) |
| Grilla de siniestros con filtros | ROAM | Se reconstruye para el ciclo PRAM (estados PRAM, alertas, semáforo) | Sin riesgo — nueva implementación |
| Cabecera del siniestro (datos SAS) | ROAM | Se mantiene readonly desde SAS | Sin riesgo |

---

## 5. Pantallas del Módulo

| Pantalla | Acceso | Descripción |
|----------|--------|-------------|
| Grilla de PRAM activos | BO | Lista de siniestros PRAM con estado, fechas clave, alertas de vencimiento y semáforo de completitud |
| Detalle del PRAM | BO | Vista completa: datos del siniestro, formulario SRT, visitas, documentos, establecimientos similares, acciones disponibles |
| Formulario SRT (12 secciones) | BO / Preventor | Formulario de investigación con todas las secciones incluyendo sección 10 habilitada |
| Gestión de visitas | BO | 6 visitas del ciclo con fechas calculadas, estado y preventor asignado |
| Establecimientos similares | BO | Declaración jurada y listado de establecimientos con medidas y verificaciones |
| Ventanilla del preventor | Preventor | Visitas asignadas pendientes + historial; acceso a carga de resultados y documentos |
| Vista BO de completitud | BO | Semáforo global con detalle de qué falta por siniestro |

---

## 6. Tabla de Estados del PRAM

| Estado | Descripción | Transición entrante | Transición saliente |
|--------|-------------|---------------------|---------------------|
| `activado` | Siniestro mortal detectado por sync SAS. PRAM creado automáticamente. El BO no inició la gestión. | — (creación automática) | → `en investigación` (BO inicia la investigación) |
| `en investigación` | BO gestiona la investigación: formulario SRT, medidas correctivas (sección 09), establecimientos similares. | `activado` | → `en seguimiento` (BO cierra la investigación) |
| `en seguimiento` | Investigación cerrada. Se ejecutan las visitas de verificación: post-medidas, localizaciones similares, 6 meses, 12 meses. | `en investigación` | → `egreso` (tras visita final de 12 meses, cumpliendo 1 año mínimo) |
| `egreso` | Programa cerrado formalmente. ART comunicó a la SRT dentro de las 72hs de la visita final. | `en seguimiento` | — (estado terminal) |

**Nota — Egreso anticipado (PD-02 resuelto 2026-06-25):**
Aplica cuando el campo "Tipo de establecimiento" del formulario SRT indica tarea temporal, estacional u obra. El BO puede iniciar el flujo de egreso anticipado sin esperar los 12 meses. Prerequisito: "auditoría final previa" cargada en el sistema. ⚠️ Pendiente de confirmación: qué tipo de visita es la auditoría final (¿T6 adelantada o proceso separado?) y quién la autoriza (HU-07 en draft).

---

## 7. Flujos del Sistema

### Flujo 1: Activación automática del PRAM (F-01)

```
1. El sync SAS se ejecuta automáticamente cada 4 horas.
2. Consulta SAS por siniestros con patología trazadora = "Muerte".
   Exclusiones — no activan PRAM:
   - Accidentes in itinere
   - Accidentes por robo/asalto con armas
3. Por cada siniestro nuevo calificado:
   a. Crea registro PRAM en estado "activado"
   b. Registra la fecha de ocurrencia como Fecha 0
   c. Copia los datos del siniestro readonly desde SAS
   d. Notifica al BO (alerta en sistema)
4. Detección de siniestro existente que cambia a mortal:
   a. El sync detecta que la patología trazadora cambió a "Muerte"
   b. Activa el PRAM sobre el siniestro existente
   c. Recalcula los plazos desde la Fecha 0 original
   d. Conserva el histórico de la investigación anterior
```

**Reglas de negocio:**
- RN-01: La fecha de ocurrencia es el punto 0 de todos los plazos. No la fecha de denuncia.
- RN-02: Un siniestro puede tener solo un PRAM activo a la vez.
- RN-03: Las exclusiones del PRAM se determinan desde campos del tipo de siniestro en SAS.

---

### Flujo 2: Inicio y cierre de investigación (F-02, F-03)

```
1. BO abre un PRAM en estado "activado".
2. BO asigna preventor responsable (selección manual).
3. BO cambia el estado a "en investigación".
4. El sistema calcula y muestra la fecha límite de investigación:
   - CABA/GBA (≤100km del km0): Fecha 0 + 72 horas
   - Resto del país: Fecha 0 + 7 días
   (Parámetro de región configurable por siniestro.)
5. BO / Preventor completan el formulario SRT:
   Secciones 01-09 — datos del accidente, árbol de causas:
   - Sección 09: medidas correctivas (campo NO obligatorio)
     * Con medidas: selector estándar 30/60/90 días desde Fecha 0
       El sistema precalcula la fecha; el BO puede modificarla con datepicker
     * Sin medidas: campo de observaciones libre (razones admin./policiales) — obligatorio
   - Sección 10: seguimiento de implementación [SUGERENCIA — PD-03]
     Por cada medida de sección 09:
     - Implementada: sí / no
     - Fecha de verificación real
     - Efectos observados (si implementada) o razones de no aplicación
   - Sección 12: responsables
     Si el representante de trabajadores no firma en la primera verificación:
     → El sistema genera alerta al BO
     → Habilita reporte PDF para SRT (plazo: 5 días hábiles)
6. BO sube documentos de investigación (PDFs clasificados).
7. BO registra establecimientos similares (ver Flujo 3).
8. BO cierra la investigación:
   → Estado: "en investigación" → "en seguimiento"
   → El sistema activa el cálculo de plazos de todas las visitas de seguimiento
```

**Reglas de negocio:**
- RN-04: El plazo de investigación depende de la región del siniestro. La región se determina con el campo Provincia de la sección 04 (Lugar del accidente) del formulario SRT. CABA y partidos del GBA → plazo visita INVESTIGACIÓN PRAM (T1) = 72hs. Resto del país → 7 días.
- RN-05: Las medidas correctivas (sección 09) no son obligatorias. Si no hay medidas, el campo de observaciones sí es obligatorio.
- RN-06: La firma del representante de trabajadores tiene plazo de 5 días hábiles desde la primera verificación. Si no se registra, se activa el flujo de notificación a SRT.

---

### Flujo 3: Gestión de establecimientos similares (F-08)

```
1. BO accede a la sección "Establecimientos similares" dentro del PRAM.
2. BO registra la declaración jurada del empleador:
   - Opción A: Hay establecimientos similares
     → BO ingresa la lista de establecimientos declarados
     → Se asocia el PDF de la declaración jurada firmada
   - Opción B: No hay establecimientos similares
     → BO registra la constancia de "no aplica"
3. Si hay establecimientos similares:
   a. Por cada establecimiento se replican las medidas correctivas de sección 09
      (mismas medidas, mismo plazo que el establecimiento principal)
   b. Se programa la visita tipo 4 "Verificación localizaciones similares"
      Fecha límite: Fin plazo acordado + 7 días HÁBILES
   c. El seguimiento de 6 meses generará una visita por cada establecimiento
      similar además de la del establecimiento principal
```

**Reglas de negocio:**
- RN-07: La declaración jurada de establecimientos similares es obligatoria (Art. 4.3 Res. 1392/2005). Puede resultar en "no aplica", pero debe registrarse siempre.
- RN-08: Las medidas correctivas para establecimientos similares son idénticas a las del establecimiento principal y deben ejecutarse en el mismo plazo.
- RN-09: El seguimiento de 6 meses genera tantas visitas como establecimientos similares haya, más una para el establecimiento principal.

---

### Flujo 4: Visitas de verificación y seguimiento (F-04)

Al transicionar a "en seguimiento", el sistema crea automáticamente:

```
Visita tipo 3 — Verificación post-medidas
  Fecha límite: Fin plazo acordado + 3 días HÁBILES
  Si incumplimiento: BO genera reporte PDF a SRT dentro de 24hs

Visita tipo 4 — Verificación localizaciones similares
  Fecha límite: Fin plazo acordado + 7 días HÁBILES
  Solo si hay establecimientos similares registrados
  Si incumplimiento: BO genera reporte PDF a SRT dentro de 24hs

Visita tipo 5 — Seguimiento 6 meses
  Fecha límite: Fecha 0 + 6 meses (ventana ±15 días → fecha desde / hasta)
  1 visita por establecimiento principal + 1 por cada establecimiento similar
  Si medidas no son permanentes: reporte PDF a SRT dentro de 24hs

Visita tipo 6 — Seguimiento 12 meses / visita final
  Fecha límite: Fecha 0 + 12 meses (ventana ±15 días → fecha desde / hasta)
  1 visita por establecimiento principal + 1 por cada establecimiento similar (idem T5)
  Regla mínima: ningún empleador puede egresar antes de cumplido 1 año
  Si medidas son permanentes: habilita el egreso; ART comunica a SRT dentro de 72hs
  Si medidas no son permanentes: reporte PDF a SRT dentro de 24hs
```

**Visitas adicionales (tipo 2):**
El BO puede agregar visitas adicionales de investigación durante el estado
"en investigación". Sin cantidad ni plazo fijo; cada una tiene fecha y resultado
propios.

**Reglas de negocio:**
- RN-10: Todas las fechas de visita se calculan automáticamente. Son parametrizables con valores por defecto normativos.
- RN-11: Los seguimientos de 6 y 12 meses tienen ventana ±15 días. El sistema expone fecha desde y fecha hasta.
- RN-12: La notificación de incumplimiento a SRT se genera dentro de las **24 horas** de la visita que detecta el incumplimiento. **DISCREPANCIA DOCUMENTADA:** la Res. 1392/2005 indica 72 horas; la guía del cliente indica 24 horas (prevalece). Valor parametrizable; default de producción a confirmar antes del go-live.

---

### Flujo 5: Ventanilla del preventor (F-05)

```
1. Preventor inicia sesión en su ventanilla.
2. Ve sus visitas asignadas:
   - Pendientes: tipo de visita, siniestro, establecimiento, fecha límite
   - Completadas: historial
3. Por cada visita pendiente:
   a. Carga el resultado: observaciones + campos específicos del tipo de visita
   b. Sube los PDFs requeridos para ese tipo de visita
   c. Marca la visita como completada
4. El BO puede devolver una visita al preventor para completar (ver F-07).
```

**Reglas de negocio:**
- RN-13: El preventor solo ve sus visitas asignadas.
- RN-14: El preventor no puede cambiar el estado del PRAM; solo registra resultados de visitas.
- RN-15: El BO puede reasignar visitas entre preventores.

---

### Flujo 6: Semáforo de completitud (F-07)

```
1. BO accede a la vista de completitud.
2. Ve la grilla de PRAMs con indicador semáforo:
   - Gris: PRAM en estado "activado" — investigación no iniciada aún
   - Verde: documentos requeridos subidos y visitas del período completadas
   - Amarillo: hay documentos o visitas pendientes pero dentro de plazo
   - Rojo: vencimientos superados o alertas activas
3. BO hace clic en un PRAM rojo/amarillo para ver el detalle de qué falta.
4. BO puede devolver una visita al preventor para que la complete.
```

**Reglas de negocio:**
- RN-16: El semáforo evalúa documentos requeridos según la tabla de documentos por tipo de visita (sección 9 de este PRD).
- RN-17: El umbral de días antes del vencimiento que activa el color amarillo es parametrizable por tipo de visita.

---

### Flujo 7: Egreso del PRAM (F-02)

```
1. Visita tipo 6 completada. El preventor confirma medidas permanentes.
2. El BO verifica que se cumplió el año mínimo de permanencia en PRAM.
3. BO genera el reporte PDF de egreso para la SRT (plazo: dentro de 72hs de la visita final).
4. BO cambia el estado a "egreso".
5. El PRAM queda en historial. Estado terminal — no se puede reabrir.

Si las medidas NO son permanentes en la visita final:
1. Preventor registra la no-permanencia.
2. BO genera reporte PDF a SRT dentro de 24 horas.
3. El PRAM continúa en seguimiento hasta que las medidas sean permanentes o se resuelva normativamente.

Egreso anticipado (PD-02 resuelto 2026-06-25):
Aplica cuando "Tipo de establecimiento" en formulario SRT indica tarea temporal, estacional u obra.
Prerrequisito: "auditoría final previa" cargada en el sistema.
⚠️ Pendiente de confirmación: qué tipo de visita es la auditoría final y quién la autoriza.
```

---

### Flujo 8: Alertas de vencimiento (F-10)

```
El sistema genera alertas automáticas al BO y preventor cuando:
- Una visita está próxima a vencer (X días antes — parametrizable)
- El plazo de notificación a SRT (24hs) está por vencer
- El plazo de ausencia de firma (5 días hábiles) está por vencer
- Una visita venció sin completar
- Un incumplimiento detectado aún no fue notificado a SRT
```

**Reglas de negocio:**
- RN-18: Las alertas se muestran como notificaciones internas en el sistema. Email / SMS son futuros.
- RN-19: El umbral de alertas tempranas es parametrizable por tipo de visita.

---

## 8. Alertas y Vencimientos

| Evento | Plazo | Para quién | Acción requerida |
|--------|-------|------------|-----------------|
| Investigación inicial | Fecha 0 + 72hs (CABA/GBA) / +7 días (resto) | BO / Preventor | Completar formulario SRT y documentación |
| Falta firma representante trabajadores | +5 días hábiles desde 1ª verificación | BO | Generar reporte PDF a SRT |
| Verificación post-medidas | Fin plazo acordado + 3 días HÁBILES | BO / Preventor | Completar y documentar visita tipo 3 |
| Incumplimiento post-medidas | Dentro de 24hs de la visita | BO | Generar reporte PDF a SRT |
| Verificación loc. similares | Fin plazo acordado + 7 días HÁBILES | BO / Preventor | Completar y documentar visita tipo 4 |
| Incumplimiento loc. similares | Dentro de 24hs de la visita | BO | Generar reporte PDF a SRT |
| Seguimiento 6 meses | Fecha 0 + 6 meses (ventana ±15 días) | BO / Preventor | Completar visita tipo 5 |
| Seguimiento 12 meses | Fecha 0 + 12 meses (ventana ±15 días) | BO / Preventor | Completar visita tipo 6 |
| Comunicación egreso a SRT | Dentro de 72hs de la visita final | BO | Generar reporte PDF a SRT |

> **DISCREPANCIA DOCUMENTADA — Notificación de incumplimiento:**
> Guía del cliente: **24 horas** (prevalece). Res. 1392/2005: **72 horas**.
> El sistema parametriza este valor. El default de producción debe validarse
> antes del go-live con el cliente.

---

## 9. Documentación Requerida por Tipo de Visita

| Documento | T1 | T2 | T3 | T4 | T5 | T6 | Firmante |
|-----------|:--:|:--:|:--:|:--:|:--:|:--:|---------|
| Informe de Investigación (Árbol de Causas) | ✓ | ✓ | — | — | — | — | — |
| Evaluación de riesgos del puesto/sector | ✓ | — | — | — | — | — | — |
| Medidas de control y fechas límite | ✓ | — | — | — | — | — | — |
| Relevamiento de localizaciones similares | ✓ | — | — | — | — | — | — |
| Acta de instauración de PRAM | ✓ | — | — | — | — | — | Empleador |
| Declaración jurada establecimientos similares | ✓ | — | — | — | — | — | Empleador + resp. H&S |
| Acta / constancia de visita | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Representante de trabajadores |
| Fotos / anexos | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Constancia verificación post-medidas | — | — | ✓ | — | — | — | — |
| Constancia verificación loc. similares | — | — | — | ✓ | — | — | — |
| Constancia de verificación 6 meses | — | — | — | — | ✓ | — | — |
| Constancia verificación 12 meses / egreso | — | — | — | — | — | ✓ | — |

*(T1: investigación inicial, T2: adicional investigación, T3: verificación post-medidas,
T4: verificación loc. similares, T5: seguimiento 6 meses, T6: seguimiento 12 meses)*

---

## 10. Riesgos e Incertidumbres

| # | Riesgo | Impacto | Mitigación |
|---|--------|---------|-----------|
| R-01 | La sección 10 puede requerir ALTER TABLE en la BD de ROAM | Estimación de esfuerzo de migración no contemplada | Revisar esquema de BD de ROAM antes de iniciar desarrollo |
| R-02 | Los campos de SAS para filtrar exclusiones (in itinere, robo) no están documentados | F-01 puede activar PRAMs incorrectos | Confirmar campos disponibles con el equipo de integración antes de implementar |
| R-03 | Discrepancia 24hs/72hs en notificación de incumplimiento | Default incorrecto puede generar incumplimiento normativo | Confirmar con cliente antes del go-live; documentado como parámetro |
| R-04 | Siniestro grave que evoluciona a mortal: posible pérdida de datos | Incumplimiento normativo + datos de investigación perdidos | Definir estrategia de migración de datos al activar PRAM sobre siniestro existente |

---

## 11. Definiciones Pendientes

| # | Definición pendiente | HUs afectadas | Impacto si no se resuelve |
|---|---------------------|---------------|--------------------------|
| ~~PD-01~~ | **Resuelto 2026-06-25** — Los 7 días de plazo para la visita SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4) son **HÁBILES**. Fecha límite = `fin_plazo_acordado_medidas + 7 días hábiles`. | ~~HU-15~~ | — |
| ~~PD-02~~ | **Resuelto 2026-06-25** — La condición de elegibilidad para egreso anticipado es el campo "Tipo de establecimiento" en el formulario SRT. Cuando indica tarea temporal, estacional u obra, el BO puede iniciar el flujo de egreso anticipado sin esperar los 12 meses. La "auditoría final previa" (normativa, sección 4.4 Res. 1392/2005) es el prerequisito. ⚠️ Pendiente de confirmación: qué tipo de visita es la auditoría final (¿T6 adelantada o proceso separado?) y quién la autoriza. HU-07 desbloqueada como draft. | ~~HU-07~~ | — |
| PD-03 | **Campos de sección 10 [SUGERENCIA]:** por cada medida de sección 09: implementada (sí/no), fecha verificación real, efectos observados o razones de no aplicación. Basado en Planilla III del Árbol de Causas. Pendiente validación con cliente. | HU-10 | Sección 10 puede no cubrir lo requerido normativamente. Riesgo en auditoría SRT. |
| ~~PD-04~~ | **Resuelto 2026-06-25** — La región del siniestro se determina con el campo Provincia de la sección 04 (Lugar del accidente) del formulario SRT. CABA y partidos del GBA → plazo visita INVESTIGACIÓN PRAM (T1) = 72hs. Resto del país → 7 días. No requiere campo adicional de integración con SAS. | ~~HU-01, HU-12~~ | — |

> PD-02 resuelto 2026-06-25 — HU-07 desbloqueada como draft. Confirmación pendiente sobre tipo de visita y autorización.
> PD-03 no bloquea el desarrollo pero sí la certificación normativa; validar con cliente antes del inicio de HU-10.

---

## 12. Sugerencias de Historias de Usuario

### Activación del PRAM (F-01)
- **HU-01:** Activación automática del PRAM desde siniestro mortal detectado en SAS
- **HU-02:** Activación del PRAM sobre siniestro existente que cambia a mortal (recálculo de plazos)
- **HU-03:** Exclusión de PRAMs para accidentes in itinere y por robo/asalto con armas

### Ciclo del programa — BO (F-02)
- **HU-04:** Inicio de investigación: asignación de preventor y transición a "en investigación"
- **HU-05:** Cierre de investigación y transición a "en seguimiento"
- **HU-06:** Egreso normativo del PRAM tras visita final de 12 meses
- **HU-07:** Egreso anticipado del PRAM (tareas temporales/estacionales/obras)

### Formulario de investigación SRT (F-03)
- **HU-08:** Completar formulario SRT secciones 01-08 (datos del accidente, árbol de causas)
- **HU-09:** Registrar medidas correctivas (sección 09) con selector de plazos estándar (30/60/90 días)
- **HU-10:** Completar sección 10 — seguimiento de implementación de medidas ⚠️ Pendiente validación: PD-03
- **HU-11:** Alerta y reporte PDF a SRT por ausencia de firma del representante de trabajadores

### Visitas (F-04)
- **HU-12:** Registro de primera visita-investigación con fecha límite calculada según región (Provincia sección 04)
- **HU-13:** Registro de visitas adicionales de investigación
- **HU-14:** Verificación post-medidas (tipo 3): fecha límite + registro cumplimiento/incumplimiento
- **HU-15:** Verificación de localizaciones similares (tipo 4): fecha límite = fin_plazo + 7 días HÁBILES
- **HU-16:** Seguimiento 6 meses (tipo 5): visitas por establecimiento principal y similares
- **HU-17:** Seguimiento 12 meses / visita final (tipo 6)

### Establecimientos similares (F-08)
- **HU-18:** Registro de declaración jurada de establecimientos similares
- **HU-19:** Replicación de medidas correctivas en establecimientos similares
- **HU-20:** Verificación de medidas en establecimientos similares (visita tipo 4)

### Ventanilla del preventor (F-05)
- **HU-21:** Vista de visitas asignadas al preventor (pendientes + historial)
- **HU-22:** Registro del resultado de una visita por el preventor
- **HU-23:** Carga de documentación (PDFs) por tipo de visita

### Gestión documental (F-06)
- **HU-24:** Subida y clasificación de PDFs por tipo de documento y tipo de visita
- **HU-25:** Control de documentos faltantes por siniestro

### Grilla de PRAM activos (F-02, F-07, F-10)
- **HU-33:** Grilla de PRAM activos con filtros por estado, columnas de fechas clave y alertas de vencimiento, y navegación al detalle del PRAM

### Vista BO de completitud (F-07)
- **HU-26:** Semáforo de completitud por siniestro PRAM
- **HU-27:** Devolución de visita al preventor para completar desde el semáforo

### Notificaciones a SRT
- **HU-28:** Generación de reporte PDF de incumplimiento para la SRT
- **HU-29:** Generación de reporte PDF de egreso para la SRT
- **HU-30:** Generación de reporte PDF por ausencia de firma de trabajadores

### Alertas (F-10)
- **HU-31:** Alertas de vencimiento próximo de visitas al BO y preventor
- **HU-32:** Alertas de notificaciones a SRT pendientes (incumplimiento, egreso, firma)
